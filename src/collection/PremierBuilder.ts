import type {
  Premier,
  PremierDivision,
  PremierLimits,
  PremierMatch,
  PremierSeason,
  PremierSeasonResult,
  PremierTeam,
  PremierTeamSeason,
} from "../model/index.js";
import type {
  RiotPremierCrestsResponse,
  RiotPremierEligibilityResponse,
  RiotPremierMatchHistoryResponse,
  RiotPremierMatchItem,
  RiotPremierMatchLimitsResponse,
  RiotPremierPlayerResponse,
  RiotPremierRosterResponse,
  RiotPremierRosterSeasonResponse,
  RiotPremierSeasonResponse,
  RiotPremierSeasonsResponse,
} from "../riot/types.js";

const NO_ROSTER_ID = "00000000-0000-0000-0000-000000000000";
const ZERO_DATE_PREFIX = "0001-01-01";
const UNSEEDED = "UNSEEDED";

export interface PremierInput {
  player: RiotPremierPlayerResponse | null;
  eligibility: RiotPremierEligibilityResponse | null;
  seasons: RiotPremierSeasonsResponse | null;
  crests: RiotPremierCrestsResponse | null;
  matchLimits: RiotPremierMatchLimitsResponse | null;
  roster: RiotPremierRosterResponse | null;
  rosterMatches: RiotPremierMatchHistoryResponse | null;
}

function linearToSrgbByte(linear: number): number {
  const encoded = linear <= 0.0031308 ? 12.92 * linear : 1.055 * linear ** (1 / 2.4) - 0.055;
  return Math.round(Math.min(Math.max(encoded, 0), 1) * 255);
}

function colorToHex(color: string): string {
  const channels = (/\(R=([\d.]+),G=([\d.]+),B=([\d.]+)/.exec(color)?.slice(1) ?? []).map(Number);
  if (channels.length !== 3 || !channels.every(Number.isFinite)) {
    return "#000000";
  }
  return `#${channels.map((channel) => linearToSrgbByte(channel).toString(16).padStart(2, "0")).join("")}`;
}

function divisionOf(
  number: number,
  season: RiotPremierSeasonResponse | undefined,
): PremierDivision {
  const match = season?.Divisions.find((division) => division.Division === number);
  return match
    ? { number, name: match.DivisionName, group: match.DivisionGroup }
    : { number, name: UNSEEDED, group: UNSEEDED };
}

function dateOrNull(value: string): string | null {
  return value.startsWith(ZERO_DATE_PREFIX) ? null : value;
}

function toSeason(season: RiotPremierSeasonResponse): PremierSeason {
  return {
    id: season.ID,
    name: season.Name,
    startsAt: dateOrNull(season.StartTime),
    endsAt: dateOrNull(season.EndTime),
    championshipPointRequirement: season.ChampionshipPointRequirement,
    flawlessPointRequirement: season.FlawlessPointRequirement,
  };
}

function toTeamSeason(
  season: RiotPremierRosterSeasonResponse,
  active: RiotPremierSeasonResponse | undefined,
): PremierTeamSeason {
  return {
    seasonId: season.id,
    enrolled: season.isEnrolled,
    conference: season.conference,
    division: divisionOf(season.division, active),
    provisional: season.isProvisionalDivision,
    points: season.points,
    wins: season.wins,
    gamesPlayed: season.gamesPlayed,
    roundWins: season.seasonMatchRoundWins,
    roundsPlayed: season.seasonMatchRoundsPlayed,
    crest: season.crest,
    plating: season.plating,
  };
}

function toTeam(
  roster: RiotPremierRosterResponse,
  active: RiotPremierSeasonResponse | undefined,
): PremierTeam {
  const { customization } = roster;
  return {
    id: roster.rosterId,
    name: roster.name,
    tag: roster.tag,
    affinity: roster.affinity,
    icon: customization.icon,
    colors: {
      primary: colorToHex(customization.primaryColor),
      secondary: colorToHex(customization.secondaryColor),
      tertiary: colorToHex(customization.tertiaryColor),
    },
    members: roster.members.map((member) => ({
      puuid: member.puuid,
      role: member.role === "OWNER" ? "owner" : "member",
      joinedAt: new Date(member.createdAt * 1000).toISOString(),
    })),
    minimumMembersToEnroll: roster.minimumRequiredMembersForEnrollment,
    season: roster.season ? toTeamSeason(roster.season, active) : null,
  };
}

function toMatches(items: RiotPremierMatchItem[], kind: PremierMatch["kind"]): PremierMatch[] {
  return items.map((item) => ({
    matchId: item.matchId,
    kind,
    startedAt: new Date(item.startTime).toISOString(),
    pointsBefore: item.leaguePointsBefore ?? null,
    pointsAfter: item.leaguePointsAfter ?? null,
    pointsEarned: item.leaguePointsEarned ?? null,
  }));
}

function buildMatches(raw: RiotPremierMatchHistoryResponse): PremierMatch[] {
  return [
    ...toMatches(raw.leagueMatchHistory, "league"),
    ...toMatches(raw.tournamentMatchHistory, "tournament"),
    ...toMatches(raw.scrimMatchHistory, "scrim"),
  ].sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt));
}

function buildHistory(
  crests: RiotPremierCrestsResponse,
  seasons: RiotPremierSeasonsResponse | null,
  active: RiotPremierSeasonResponse | undefined,
): PremierSeasonResult[] {
  const names = new Map((seasons?.PremierSeasons ?? []).map((season) => [season.ID, season.Name]));
  return Object.values(crests.seasons)
    .map((entry) => ({
      seasonId: entry.seasonId,
      seasonName: names.get(entry.seasonId) ?? null,
      teamName: entry.rosterName,
      teamTag: entry.rosterTag,
      conference: entry.conference,
      division: divisionOf(entry.division, active),
      points: entry.points,
      crest: entry.crest,
      championshipPointRequirement: entry.championshipPointRequirement,
      leagueGames: entry.gamesPlayedByEventType?.LEAGUE ?? 0,
      tournamentGames: entry.gamesPlayedByEventType?.TOURNAMENT ?? 0,
    }))
    .sort((a, b) => (b.seasonName ?? "").localeCompare(a.seasonName ?? ""));
}

function buildLimits(
  limits: RiotPremierMatchLimitsResponse,
  roster: RiotPremierRosterResponse | null,
  now: number,
): PremierLimits {
  return {
    leagueMatches: limits.leagueMatchLimit,
    leagueMatchesPlayed: roster?.matchesSinceReset ?? 0,
    tournaments: limits.tournamentLimit,
    tournamentsPlayed: roster?.tournamentsSinceReset ?? 0,
    resetsAt: new Date(now + limits.timeUntilNextResetSeconds * 1000).toISOString(),
  };
}

function isEligible(raw: RiotPremierEligibilityResponse): boolean {
  return (
    raw.eligible ??
    raw.IsEligible ??
    (raw.accountVerificationStatus !== false &&
      raw.rankedPlacementCompletionStatus !== false &&
      !raw.playerRestrictions)
  );
}

export class PremierBuilder {
  static rosterIdOf(player: RiotPremierPlayerResponse | null): string | null {
    const rosterId = player?.rosterId;
    return rosterId && rosterId !== NO_ROSTER_ID ? rosterId : null;
  }

  static build(input: PremierInput, now: number): Premier {
    const active = input.seasons?.PremierSeasons.find((season) => season.IsActive);
    const roster = this.rosterIdOf(input.player) ? input.roster : null;
    const team = roster ? toTeam(roster, active) : null;
    return {
      eligible: input.eligibility ? isEligible(input.eligibility) : null,
      season: active ? toSeason(active) : null,
      team,
      matches: team && input.rosterMatches ? buildMatches(input.rosterMatches) : [],
      history: input.crests ? buildHistory(input.crests, input.seasons, active) : [],
      limits: input.matchLimits ? buildLimits(input.matchLimits, roster, now) : null,
    };
  }
}
