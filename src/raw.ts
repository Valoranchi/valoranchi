export { SessionManager, type SessionManagerOptions } from "./client/SessionManager.js";
export { Session, type SessionInit } from "./riot/Session.js";
export { HttpGateway, type HttpFetchFn } from "./riot/HttpGateway.js";
export { RiotApi } from "./riot/RiotApi.js";
export {
  RiotClientLocalApi,
  type LocalApiResponse,
  type LocalEntitlementsToken,
  type LocalSessionInfo,
  type LocalApiFetchFn,
} from "./local/RiotClientLocalApi.js";
export { ChatApi } from "./local/ChatApi.js";
export { PlayerAccountApi, type RawAliasLookupEntry } from "./local/PlayerAccountApi.js";
export { ProductLauncherApi } from "./local/ProductLauncherApi.js";
export {
  PlayerPreferencesApi,
  type PlayerPreferencesOptions,
  type PreferenceRead,
  type PreferenceSource,
} from "./local/PlayerPreferencesApi.js";
export { PreferenceCodec, type PreferenceBlob } from "./riot/PreferenceCodec.js";
export { uuidOrNull } from "./riot/Uuid.js";
export {
  RiotSocket,
  parseFrame,
  type RiotCredentialsResolver,
  type RiotEventType,
  type RiotFrame,
  type RiotSocketCredentials,
  type RiotSocketOptions,
  type WebSocketConstructor,
  type WebSocketLike,
} from "./local/RiotSocket.js";
export { classifyFrame, type RiotFrameKind } from "./local/FrameKind.js";
export { ValorantApi, MemoryCatalogueCache } from "./catalogue/ValorantApi.js";
export { Catalogue } from "./catalogue/Catalogue.js";
export {
  FileCatalogueStore,
  defaultCatalogueDir,
  type StoredCatalogue,
} from "./catalogue/CatalogueStore.js";
export { FileResponseCache, defaultResponseCacheDir } from "./riot/ResponseCache.js";
export { decodePresencePrivate, decodeValorantPresence } from "./local/Presence.js";
export { preferredPresence } from "./browser/Presence.js";
export {
  defaultLockfilePath,
  parseLockfile,
  readLockfile,
  type LockfileData,
} from "./local/Lockfile.js";
export {
  advanceGameFlow,
  defaultLogPath,
  GameFlowWatcher,
  NO_GAME_FLOW,
  parseRoundStarts,
  type GameFlow,
} from "./local/GameLog.js";
export {
  EXCLUSIVE_FULLSCREEN,
  isExclusiveFullscreen,
  parseFullscreenMode,
  readGameUserSettings,
} from "./local/GameUserSettings.js";
export { gamePodRegion } from "./local/RegionResolver.js";

export {
  LoadoutValidator,
  type LoadoutChange,
  type LoadoutGunChange,
} from "./client/LoadoutValidator.js";
export { ChatValidator } from "./client/ChatValidator.js";
export {
  PartyValidator,
  type PartyAction,
  type PartyActionRequest,
} from "./client/PartyValidator.js";
export { AccountValidator } from "./client/AccountValidator.js";
export { MatchValidator } from "./client/MatchValidator.js";
export {
  StoreValidator,
  type BuyTarget,
  type BuyValidationResult,
} from "./client/StoreValidator.js";

export { AgentStoreBuilder } from "./collection/AgentStoreBuilder.js";
export { PremierBuilder } from "./collection/PremierBuilder.js";
export { GoldStarsBuilder } from "./collection/GoldStarsBuilder.js";
export { AccountProgressionBuilder } from "./collection/AccountProgressionBuilder.js";
export { EsportsBuilder, VCT_LEAGUE_IDS } from "./collection/EsportsBuilder.js";
export {
  LoadoutWriter,
  type RiotLoadoutGunPut,
  type RiotLoadoutPutBody,
} from "./collection/LoadoutWriter.js";
export {
  attackingTeam,
  computeMatchStats,
  getKillTime,
  getRoundKills,
  isRemake,
  teamWon,
  type ComputedAbilityCasts,
  type ComputedClutches,
  type ComputedMatchStats,
  type ComputedMultiKills,
  type ComputedPlayerStats,
  type ComputedRoundStats,
  type ComputedWeaponStats,
  type RiotDamageSlice,
  type RiotEconomySlice,
  type RiotKillSlice,
  type RiotMatchDetailsSlice,
  type RiotPlayerSlice,
  type RiotRoundPlayerStatsSlice,
  type RiotRoundResultSlice,
} from "./collection/MatchStats.js";
export { matchMvps, playerPerformance } from "./collection/Performance.js";
export {
  matchRating,
  percentileOf,
  playerRating,
  quantiles,
  RATING_STATS,
  RATING_WEIGHTS,
  ratingGrade,
  scoreboardPlaces,
  type PlayerRating,
  type PlayerRatingStats,
  type Quantiles,
  type RatingBenchmarks,
  type RatingGrade,
  type RatingStat,
} from "./collection/Rating.js";
export { calculateRankAverages, rankFit, type TierResolver } from "./collection/RankFit.js";
export { immortalCutoffs } from "./collection/LeaderboardBuilder.js";
export {
  ACTIVE_CROSSHAIR,
  applyCrosshairProfileToSettings,
  deduplicateProfileName,
  parseSettingsProfileData,
  readCrosshairProfilesFromSettings,
  renameCrosshairProfileInSettings,
  SAVED_CROSSHAIRS,
  type CrosshairProfileRaw,
  type ReadCrosshairsResult,
  type SettingsProfileData,
} from "./collection/CrosshairProfiles.js";
export { RateLimiter, type RateLimiterOptions } from "./official/RateLimiter.js";
export { OfficialApi, type OfficialApiOptions } from "./official/OfficialApi.js";
export {
  OfficialMatchAdapter,
  toMatchDetails,
  toLeaderboard,
} from "./official/OfficialMatchAdapter.js";

export * from "./official/types.js";
export * from "./riot/types.js";
export * from "./local/chatTypes.js";
export * from "./catalogue/types.js";
export * from "./errors.js";

export type {
  BlockedPlayer,
  Conversation,
  Cost,
  CustomGameSettings,
  Friend,
  FriendRequest,
  OwnedItems,
  PerformanceGrade,
  PerformanceTrend,
  PlayerPerformance,
  RankCutoff,
  Store,
  StoreItem,
  ValorantPresence,
  Wallet,
} from "./model/index.js";
