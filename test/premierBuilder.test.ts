import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PremierBuilder, type PremierInput } from "../src/collection/PremierBuilder.js";
import type {
  RiotPremierCrestsResponse,
  RiotPremierMatchHistoryResponse,
  RiotPremierMatchLimitsResponse,
  RiotPremierPlayerResponse,
  RiotPremierRosterResponse,
  RiotPremierSeasonsResponse,
} from "../src/riot/types.js";

function fixture<T>(name: string): T {
  const file = path.join(import.meta.dirname, "fixtures", "premier", `${name}.json`);
  return JSON.parse(fs.readFileSync(file, "utf-8")) as T;
}

const NOW = Date.parse("2026-12-08T12:00:00.000Z");
const NO_ROSTER_ID = "00000000-0000-0000-0000-000000000000";

function input(overrides: Partial<PremierInput> = {}): PremierInput {
  return {
    player: fixture<RiotPremierPlayerResponse>("player"),
    eligibility: { eligible: true },
    seasons: fixture<RiotPremierSeasonsResponse>("seasons"),
    crests: fixture<RiotPremierCrestsResponse>("crests"),
    matchLimits: fixture<RiotPremierMatchLimitsResponse>("matchLimits"),
    roster: fixture<RiotPremierRosterResponse>("roster"),
    rosterMatches: fixture<RiotPremierMatchHistoryResponse>("matchHistory"),
    ...overrides,
  };
}

describe("PremierBuilder.build", () => {
  it("builds the team with its name, tag, members and the single owner", () => {
    const team = PremierBuilder.build(input(), NOW).team;
    expect(team?.name).toBe("Test Squad");
    expect(team?.tag).toBe("TST");
    expect(team?.members).toHaveLength(7);
    expect(team?.members.filter((member) => member.role === "owner")).toHaveLength(1);
  });

  it("finds the team division in the active season and falls back to UNSEEDED", () => {
    const roster = fixture<RiotPremierRosterResponse>("roster");
    const team = PremierBuilder.build(input(), NOW).team;
    expect(team?.season?.division).toEqual({ number: 18, name: "ELITE 3", group: "ELITE" });

    const unseeded = PremierBuilder.build(
      input({ roster: { ...roster, season: roster.season && { ...roster.season, division: 99 } } }),
      NOW,
    ).team;
    expect(unseeded?.season?.division).toEqual({ number: 99, name: "UNSEEDED", group: "UNSEEDED" });
  });

  it("sorts the matches newest first and keeps the points of each one", () => {
    const matches = PremierBuilder.build(input(), NOW).matches;
    expect(matches.map((match) => match.matchId)).toEqual([
      "043ced5e-6086-41a5-9c04-a35dfa837742",
      "897503ea-082a-45b1-9a78-93531f4d70f9",
      "2cc22ca0-d9a3-4632-a46d-5c2668adfff2",
      "f8c190c7-38a0-491c-a93d-d587f5dabe31",
    ]);
    expect(matches[0]?.pointsEarned).toBe(25);
    expect(matches[3]).toMatchObject({ kind: "scrim", pointsBefore: null, pointsEarned: null });
  });

  it("lists the named seasons of the history, newest first", () => {
    const history = PremierBuilder.build(input(), NOW).history;
    expect(history.map((season) => season.seasonName)).toEqual(["Stage V26A4", "Stage V25A4"]);
    expect(history[0]?.leagueGames).toBe(6);
  });

  it("reads a player with restrictions as not eligible", () => {
    const eligibility = {
      accountVerificationStatus: true,
      rankedPlacementCompletionStatus: true,
      playerRestrictions: { Sources: ["COMMS_RESTRICTION"] },
    };
    expect(PremierBuilder.build(input({ eligibility }), NOW).eligible).toBe(false);
    expect(
      PremierBuilder.build(
        input({ eligibility: { ...eligibility, playerRestrictions: null } }),
        NOW,
      ).eligible,
    ).toBe(true);
  });

  it("reads the eligibility, the match limits and the reset time", () => {
    const premier = PremierBuilder.build(input({ eligibility: null }), NOW);
    expect(premier.eligible).toBeNull();
    expect(premier.limits).toEqual({
      leagueMatches: 2,
      leagueMatchesPlayed: 0,
      tournaments: 1,
      tournamentsPlayed: 0,
      resetsAt: new Date(NOW + 11902 * 1000).toISOString(),
    });
  });

  it("names the active season and turns the zero dates into null", () => {
    const seasons = fixture<RiotPremierSeasonsResponse>("seasons");
    const premier = PremierBuilder.build(
      input({
        seasons: {
          PremierSeasons: seasons.PremierSeasons.map((season) =>
            season.IsActive ? { ...season, StartTime: "0001-01-01T00:00:00Z" } : season,
          ),
        },
      }),
      NOW,
    );
    expect(premier.season).toMatchObject({
      name: "Stage V26A6",
      startsAt: null,
      endsAt: "2027-01-05T14:15:00Z",
    });
  });

  it("converts the linear team colors to sRGB hex", () => {
    const roster = fixture<RiotPremierRosterResponse>("roster");
    const team = PremierBuilder.build(
      input({
        roster: {
          ...roster,
          customization: {
            ...roster.customization,
            tertiaryColor: "(R=0.052861,G=0.564712,B=0.491021,A=1)",
            primaryColor: "not a color",
          },
        },
      }),
      NOW,
    ).team;
    expect(team?.colors.tertiary).toBe("#41c6ba");
    expect(team?.colors.primary).toBe("#000000");
  });

  it("leaves the team and its matches out when the player has no roster", () => {
    for (const rosterId of ["", NO_ROSTER_ID]) {
      const player = { ...fixture<RiotPremierPlayerResponse>("player"), rosterId };
      const premier = PremierBuilder.build(input({ player }), NOW);
      expect(premier.team).toBeNull();
      expect(premier.matches).toEqual([]);
      expect(premier.limits?.leagueMatchesPlayed).toBe(0);
    }
  });
});
