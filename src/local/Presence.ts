import type { Catalogue } from "../catalogue/Catalogue.js";
import type { ValorantPresence } from "../model/index.js";

function parseNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim().length > 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function parseBoolean(value: unknown): boolean | null {
  if (typeof value === "boolean") return value;
  if (value === "true") return true;
  if (value === "false") return false;
  return null;
}

function parseText(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

function parseState(raw: unknown): "menus" | "pregame" | "ingame" | null {
  if (typeof raw !== "string") return null;
  const lower = raw.toLowerCase();
  if (lower === "menus" || lower === "pregame" || lower === "ingame") {
    return lower;
  }
  return null;
}

const PLAIN_JSON_PRODUCTS: readonly string[] = [
  "league_of_legends",
  "wildrift",
  "teamfight_tactics",
];

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asObject(value: unknown): Record<string, unknown> {
  return isPlainObject(value) ? value : {};
}

/**
 * The `private` field of a presence as an object: base64 JSON for VALORANT, plain
 * JSON for the League and TFT clients, null for anything else or when it does not decode.
 */
export function decodePresencePrivate(
  product: string,
  privateField: string | null | undefined,
): Record<string, unknown> | null {
  if (typeof privateField !== "string" || privateField === "") return null;
  if (product !== "valorant" && !PLAIN_JSON_PRODUCTS.includes(product)) return null;
  try {
    const text =
      product === "valorant" ? Buffer.from(privateField, "base64").toString("utf-8") : privateField;
    const decoded: unknown = JSON.parse(text);
    return isPlainObject(decoded) ? decoded : null;
  } catch {
    return null;
  }
}

function readRaw(privateField: string | null | undefined): Record<string, unknown> | null {
  return decodePresencePrivate("valorant", privateField);
}

function resolveCard(catalogue: Catalogue | null | undefined, uuid: unknown) {
  if (typeof uuid !== "string" || uuid.length === 0) return null;
  const entity = catalogue?.getCard(uuid);
  return entity
    ? {
        uuid: entity.uuid.toLowerCase(),
        name: entity.displayName,
        small: entity.smallArt,
      }
    : { uuid: uuid.toLowerCase(), name: "", small: null };
}

function resolveTitle(catalogue: Catalogue | null | undefined, uuid: unknown) {
  if (typeof uuid !== "string" || uuid.length === 0) return null;
  const entity = catalogue?.getTitle(uuid);
  return entity
    ? {
        uuid: entity.uuid.toLowerCase(),
        name: entity.displayName,
        text: entity.titleText,
      }
    : { uuid: uuid.toLowerCase(), name: "", text: null };
}

function resolveMap(catalogue: Catalogue | null | undefined, path: unknown) {
  if (typeof path !== "string" || path.length === 0) return null;
  const entity = catalogue?.getMapByPath(path);
  return {
    path,
    name: entity ? entity.displayName : null,
  };
}

function readState(
  raw: Record<string, unknown>,
  matchData: Record<string, unknown>,
  partyData: Record<string, unknown>,
) {
  return parseState(
    raw.sessionLoopState ?? matchData.sessionLoopState ?? partyData.partyOwnerSessionLoopState,
  );
}

function readParty(raw: Record<string, unknown>, partyData: Record<string, unknown>) {
  const rawPartyId = raw.partyId ?? partyData.partyId;
  return {
    id: parseText(rawPartyId),
    size: parseNumber(raw.partySize ?? partyData.partySize),
    max: parseNumber(raw.maxPartySize ?? partyData.maxPartySize),
    owner: parseBoolean(raw.isPartyOwner ?? partyData.isPartyOwner),
    state: parseText(raw.partyState ?? partyData.partyState),
  };
}

function readCustom(raw: Record<string, unknown>, partyData: Record<string, unknown>) {
  const name = parseText(raw.customGameName ?? partyData.customGameName);
  return name ? { name } : null;
}

function readPremier(premierData: Record<string, unknown>) {
  const rosterName = parseText(premierData.rosterName);
  return rosterName ? { rosterName } : null;
}

function readScore(raw: Record<string, unknown>, partyData: Record<string, unknown>) {
  const ally = parseNumber(
    raw.partyOwnerMatchScoreAllyTeam ?? partyData.partyOwnerMatchScoreAllyTeam,
  );
  const enemy = parseNumber(
    raw.partyOwnerMatchScoreEnemyTeam ?? partyData.partyOwnerMatchScoreEnemyTeam,
  );
  return ally !== null && enemy !== null ? { ally, enemy } : null;
}

function readIdentity(
  raw: Record<string, unknown>,
  playerData: Record<string, unknown>,
  catalogue?: Catalogue | null,
) {
  return {
    competitiveTier: parseNumber(raw.competitiveTier ?? playerData.competitiveTier),
    leaderboardPosition: parseNumber(raw.leaderboardPosition ?? playerData.leaderboardPosition),
    accountLevel: parseNumber(raw.accountLevel ?? playerData.accountLevel),
    card: resolveCard(catalogue, raw.playerCardId ?? playerData.playerCardId),
    title: resolveTitle(catalogue, raw.playerTitleId ?? playerData.playerTitleId),
  };
}

export function decodeValorantPresence(
  privateField: string | null | undefined,
  catalogue?: Catalogue | null,
): ValorantPresence | null {
  const raw = readRaw(privateField);
  if (!raw) return null;

  const matchData = asObject(raw.matchPresenceData);
  const partyData = asObject(raw.partyPresenceData);
  const playerData = asObject(raw.playerPresenceData);
  const premierData = asObject(raw.premierPresenceData);

  const rawQueue = raw.queueId ?? matchData.queueId;
  const rawMap = raw.matchMap ?? matchData.matchMap ?? partyData.partyOwnerMatchMap;

  return {
    state: readState(raw, matchData, partyData),
    idle: parseBoolean(raw.isIdle),
    provisioningFlow: parseText(
      raw.provisioningFlow ?? matchData.provisioningFlow ?? partyData.partyOwnerProvisioningFlow,
    ),
    scoreType: parseText(raw.gameScoreType ?? matchData.gameScoreType),
    queue: parseText(rawQueue),
    map: resolveMap(catalogue, rawMap),
    party: readParty(raw, partyData),
    custom: readCustom(raw, partyData),
    premier: readPremier(premierData),
    score: readScore(raw, partyData),
    ...readIdentity(raw, playerData, catalogue),
  };
}
