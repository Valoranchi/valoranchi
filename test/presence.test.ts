import { describe, expect, it } from "vitest";
import { Catalogue } from "../src/catalogue/Catalogue.js";
import { preferredPresence } from "../src/browser.js";
import { decodePresencePrivate, decodeValorantPresence } from "../src/local/Presence.js";

const sampleCatalogueData = {
  weapons: [],
  playerCards: [
    {
      uuid: "card-1",
      displayName: "Card One",
      smallArt: "card-1-sm",
      wideArt: null,
      largeArt: null,
    },
  ],
  playerTitles: [{ uuid: "title-1", displayName: "Title One", titleText: "Text One" }],
  sprays: [],
  buddies: [],
  agents: [],
  contentTiers: [],
  currencies: [],
  bundles: [],
  maps: [
    {
      uuid: "map-1",
      displayName: "Ascent",
      mapUrl: "/Game/Maps/Ascent/Ascent",
      displayIcon: null,
      listViewIcon: null,
    },
  ],
};

describe("decodeValorantPresence", () => {
  it("decodes flat presence keys and resolves card and title when catalogue is present", () => {
    const raw = {
      sessionLoopState: "MENUS",
      partyId: "party-123",
      partySize: 2,
      maxPartySize: 5,
      isPartyOwner: true,
      queueId: "unrated",
      matchMap: "/Game/Maps/Ascent/Ascent",
      competitiveTier: 15,
      leaderboardPosition: 120,
      accountLevel: 75,
      playerCardId: "card-1",
      playerTitleId: "title-1",
      partyOwnerMatchScoreAllyTeam: 5,
      partyOwnerMatchScoreEnemyTeam: 3,
    };
    const b64 = Buffer.from(JSON.stringify(raw)).toString("base64");
    const catalogue = new Catalogue(sampleCatalogueData);

    const result = decodeValorantPresence(b64, catalogue);
    expect(result).toEqual({
      state: "menus",
      idle: null,
      provisioningFlow: null,
      scoreType: null,
      queue: "unrated",
      map: {
        path: "/Game/Maps/Ascent/Ascent",
        name: "Ascent",
      },
      party: {
        id: "party-123",
        size: 2,
        max: 5,
        owner: true,
        state: null,
      },
      custom: null,
      premier: null,
      competitiveTier: 15,
      leaderboardPosition: 120,
      accountLevel: 75,
      card: {
        uuid: "card-1",
        name: "Card One",
        small: "card-1-sm",
      },
      title: {
        uuid: "title-1",
        name: "Title One",
        text: "Text One",
      },
      score: { ally: 5, enemy: 3 },
    });
  });

  it("decodes nested presence keys", () => {
    const raw = {
      matchPresenceData: {
        sessionLoopState: "INGAME",
        queueId: "competitive",
        matchMap: "/Game/Maps/Bonsai/Bonsai",
      },
      partyPresenceData: {
        partyId: "party-nested",
        partySize: 3,
        maxPartySize: 5,
        isPartyOwner: false,
        partyOwnerMatchScoreAllyTeam: 13,
        partyOwnerMatchScoreEnemyTeam: 11,
      },
      playerPresenceData: {
        competitiveTier: 20,
        leaderboardPosition: 10,
        accountLevel: 150,
        playerCardId: "card-unknown",
        playerTitleId: "title-unknown",
      },
    };
    const b64 = Buffer.from(JSON.stringify(raw)).toString("base64");

    const result = decodeValorantPresence(b64);
    expect(result).toEqual({
      state: "ingame",
      idle: null,
      provisioningFlow: null,
      scoreType: null,
      queue: "competitive",
      map: {
        path: "/Game/Maps/Bonsai/Bonsai",
        name: null,
      },
      party: {
        id: "party-nested",
        size: 3,
        max: 5,
        owner: false,
        state: null,
      },
      custom: null,
      premier: null,
      competitiveTier: 20,
      leaderboardPosition: 10,
      accountLevel: 150,
      card: {
        uuid: "card-unknown",
        name: "",
        small: null,
      },
      title: {
        uuid: "title-unknown",
        name: "",
        text: null,
      },
      score: { ally: 13, enemy: 11 },
    });
  });

  it("reads idle, provisioning, score type, party state, custom game and Premier roster from the top level", () => {
    const raw = {
      isIdle: true,
      provisioningFlow: "CustomGame",
      gameScoreType: "Rounds",
      partyState: "MATCHMAKING",
      customGameName: "Scrims",
      premierPresenceData: { rosterName: "Team Alpha" },
    };
    const b64 = Buffer.from(JSON.stringify(raw)).toString("base64");

    expect(decodeValorantPresence(b64)).toMatchObject({
      idle: true,
      provisioningFlow: "CustomGame",
      scoreType: "Rounds",
      party: { state: "MATCHMAKING" },
      custom: { name: "Scrims" },
      premier: { rosterName: "Team Alpha" },
    });
  });

  it("reads the same fields from the presence blocks when the top level is absent", () => {
    const raw = {
      matchPresenceData: { provisioningFlow: "ShootingRange", gameScoreType: "Points" },
      partyPresenceData: { partyState: "DEFAULT", customGameName: "Pickup" },
    };
    const b64 = Buffer.from(JSON.stringify(raw)).toString("base64");

    expect(decodeValorantPresence(b64)).toMatchObject({
      idle: null,
      provisioningFlow: "ShootingRange",
      scoreType: "Points",
      party: { state: "DEFAULT" },
      custom: { name: "Pickup" },
      premier: null,
    });
  });

  it("falls back to the party owner's provisioning flow", () => {
    const raw = { partyPresenceData: { partyOwnerProvisioningFlow: "CustomGame" } };
    const b64 = Buffer.from(JSON.stringify(raw)).toString("base64");

    expect(decodeValorantPresence(b64)?.provisioningFlow).toBe("CustomGame");
  });

  it("prefers flat keys over nested keys", () => {
    const raw = {
      sessionLoopState: "PREGAME",
      matchPresenceData: {
        sessionLoopState: "INGAME",
      },
      partyId: "flat-party",
      partyPresenceData: {
        partyId: "nested-party",
      },
    };
    const b64 = Buffer.from(JSON.stringify(raw)).toString("base64");

    const result = decodeValorantPresence(b64);
    expect(result?.state).toBe("pregame");
    expect(result?.party.id).toBe("flat-party");
  });

  it("returns null for garbage, empty or non-string input", () => {
    expect(decodeValorantPresence(null)).toBeNull();
    expect(decodeValorantPresence(undefined)).toBeNull();
    expect(decodeValorantPresence("")).toBeNull();
    expect(decodeValorantPresence("not-valid-base64-json@@@")).toBeNull();
    expect(decodeValorantPresence(Buffer.from("not json").toString("base64"))).toBeNull();
  });
});

describe("decodePresencePrivate", () => {
  it("decodes VALORANT's base64 JSON", () => {
    const b64 = Buffer.from(JSON.stringify({ sessionLoopState: "MENUS" })).toString("base64");
    expect(decodePresencePrivate("valorant", b64)).toEqual({ sessionLoopState: "MENUS" });
  });

  it("decodes the plain JSON of League and TFT", () => {
    expect(decodePresencePrivate("league_of_legends", '{"gameStatus":"inGame"}')).toEqual({
      gameStatus: "inGame",
    });
    expect(decodePresencePrivate("teamfight_tactics", '{"a":1}')).toEqual({ a: 1 });
  });

  it("returns null for another product, an empty field, garbage or a value that is not an object", () => {
    const b64 = Buffer.from('{"a":1}').toString("base64");
    expect(decodePresencePrivate("riot_client", b64)).toBeNull();
    expect(decodePresencePrivate("valorant", "")).toBeNull();
    expect(decodePresencePrivate("valorant", undefined)).toBeNull();
    expect(decodePresencePrivate("valorant", "not-valid-base64-json@@@")).toBeNull();
    expect(decodePresencePrivate("league_of_legends", "{not json")).toBeNull();
    expect(decodePresencePrivate("league_of_legends", "[1,2]")).toBeNull();
    expect(decodePresencePrivate("league_of_legends", "42")).toBeNull();
  });
});

describe("preferredPresence", () => {
  const client = { product: "riot_client", state: "online" };
  const game = { product: "valorant", state: "ingame" };

  it("picks VALORANT over the Riot Client, and another product over the Riot Client", () => {
    expect(preferredPresence([client, game])).toBe(game);
    const league = { product: "league_of_legends", state: "online" };
    expect(preferredPresence([client, league])).toBe(league);
  });

  it("never picks a mobile presence, even alone", () => {
    const phone = { product: "league_of_legends", state: "mobile" };
    expect(preferredPresence([{ product: "valorant", state: "mobile" }, client])).toBe(client);
    expect(preferredPresence([phone])).toBeUndefined();
  });

  it("takes the later one on a tie", () => {
    const first = { product: "riot_client", state: "online", id: 1 };
    const second = { product: "riot_client", state: "online", id: 2 };
    expect(preferredPresence([first, second])).toBe(second);
  });

  it("returns undefined for an empty list", () => {
    expect(preferredPresence([])).toBeUndefined();
  });
});
