export const ENTITLEMENT_ITEM_TYPES = {
  skinLevel: "e7c63390-eda7-46e0-bb7a-a6abdacd2433",
  skinChroma: "3ad1b2b2-acdb-4524-852f-954a76ddae0a",
  agent: "01bb38e1-da47-4e6a-9b3d-945fe4655707",
  contract: "f85cb6f7-33e5-4dc8-b609-ec7212301948",
  buddy: "dd3bf334-87f3-40bd-b043-682a57a8dc3a",
  spray: "d5f120f8-ff8c-4aac-92ea-f2b5acbe9475",
  flex: "03a572de-4234-31ed-d344-ababa488f981",
  playerCard: "3f296c07-64c3-494c-923b-fe692a4fa1bd",
  playerTitle: "de7caa6b-adf7-4588-bbd1-143831e786c6",
} as const;

export const CURRENCY_UUIDS = {
  valorantPoints: "85ad13f7-3d1b-5128-9eb2-7cd8ee0b5741",
  radianite: "e59aa87c-4cbf-517a-5983-6e81511be9b7",
  kingdomCredits: "85ca954a-41f2-ce94-9b45-8ca3dd39a00d",
  agentTokens: "f08d4ae3-939c-4576-ab26-09ce1f23bb37",
} as const;

export interface RiotEntitlementItem {
  TypeID: string;
  ItemID: string;
  InstanceID?: string;
}

export interface RiotEntitlementsByType {
  ItemTypeID: string;
  Entitlements: RiotEntitlementItem[];
}

export interface RiotEntitlementsResponse {
  EntitlementsByTypes: RiotEntitlementsByType[];
}

export interface RiotLoadoutGun {
  ID: string;
  SkinID: string;
  SkinLevelID: string;
  ChromaID: string;
  CharmID?: string;
  CharmLevelID?: string;
  CharmInstanceID?: string;
  Attachments?: unknown[];
}

export interface RiotLoadoutSpray {
  EquipSlotID: string;
  SprayID: string;
  SprayLevelID?: string | null;
}

export interface RiotLoadoutIdentity {
  PlayerCardID: string;
  PlayerTitleID: string;
  AccountLevel: number;
  PreferredLevelBorderID?: string;
  HideAccountLevel: boolean;
}

export interface RiotActiveExpression {
  TypeID: string;
  AssetID: string;
}

export interface RiotLoadoutResponse {
  Subject?: string;
  Version?: number;
  Guns: RiotLoadoutGun[];
  ActiveExpressions?: RiotActiveExpression[];
  Sprays?: RiotLoadoutSpray[];
  Identity: RiotLoadoutIdentity;
  Incognito: boolean;
}

export interface RiotAccountXpSource {
  ID: "time-played" | "match-win" | "first-win-of-the-day" | string;
  Amount: number;
}

export interface RiotAccountXpHistoryItem {
  ID: string;
  MatchStart: string;
  StartProgress: { Level: number; XP: number };
  EndProgress: { Level: number; XP: number };
  XPDelta: number;
  XPSources?: RiotAccountXpSource[];
  XPMultipliers?: unknown[];
}

export interface RiotAccountXpResponse {
  Version?: number;
  Subject?: string;
  Progress: { Level: number; XP: number };
  History?: RiotAccountXpHistoryItem[];
  LastTimeGrantedFirstWin?: string;
  NextTimeFirstWinAvailable?: string;
}

export interface RiotWalletResponse {
  Balances: Record<string, number>;
}

export interface RiotNameResponse {
  Subject: string;
  GameName: string;
  TagLine: string;
}

export interface RiotStoreReward {
  ItemTypeID: string;
  ItemID: string;
  Quantity: number;
}

export interface RiotStoreOffer {
  OfferID: string;
  IsDirectPurchase?: boolean;
  StartDate?: string;
  Cost: Record<string, number>;
  Rewards: RiotStoreReward[];
}

export interface RiotSkinsPanelLayout {
  SingleItemOffers?: string[];
  SingleItemStoreOffers?: RiotStoreOffer[];
  SingleItemOffersRemainingDurationInSeconds?: number;
}

export interface RiotBonusStoreOffer {
  BonusOfferID: string;
  Offer: RiotStoreOffer;
  DiscountPercent: number;
  DiscountCosts: Record<string, number>;
  IsSeen: boolean;
}

export interface RiotBonusStore {
  BonusStoreOffers?: RiotBonusStoreOffer[];
  BonusStoreRemainingDurationInSeconds?: number;
}

export interface RiotBundleItem {
  Item: {
    ItemTypeID: string;
    ItemID: string;
    Amount: number;
  };
  BasePrice: number;
  CurrencyID: string;
  DiscountPercent: number;
  DiscountedPrice: number;
  IsPromoItem: boolean;
}

export interface RiotBundle {
  ID: string;
  DataAssetID: string;
  CurrencyID: string;
  Items: RiotBundleItem[];
  TotalBaseCost: Record<string, number> | null;
  TotalDiscountedCost: Record<string, number> | null;
  TotalDiscountPercent: number;
  DurationRemainingInSeconds: number;
  WholesaleOnly: boolean;
}

export interface RiotFeaturedBundle {
  Bundle?: RiotBundle;
  Bundles?: RiotBundle[];
  BundleRemainingDurationInSeconds?: number;
}

export interface RiotAccessoryStoreOffer {
  Offer: RiotStoreOffer;
  ContractID: string;
}

export interface RiotAccessoryStore {
  AccessoryStoreOffers?: RiotAccessoryStoreOffer[];
  AccessoryStoreRemainingDurationInSeconds?: number;
  StorefrontID?: string;
}

export interface RiotUpgradeCurrencyOffer {
  OfferID: string;
  StorefrontItemID: string;
  Offer: RiotStoreOffer;
  DiscountedPercent: number;
}

export interface RiotUpgradeCurrencyStore {
  UpgradeCurrencyOffers?: RiotUpgradeCurrencyOffer[];
}

export interface RiotStorefrontResponse {
  FeaturedBundle?: RiotFeaturedBundle;
  SkinsPanelLayout?: RiotSkinsPanelLayout;
  UpgradeCurrencyStore?: RiotUpgradeCurrencyStore;
  AccessoryStore?: RiotAccessoryStore;
  BonusStore?: RiotBonusStore;
}

export interface RiotAgentStoreEntry {
  AgentID: string;
  StoreOffers: RiotStoreOffer[];
}

export interface RiotAgentStorefrontResponse {
  AgentStore: {
    AgentStoreOffers: RiotAgentStoreEntry[];
    CurrentFeaturedAgent: string;
    NextFeaturedAgent: string;
  };
}

export interface RiotMatchHistoryItem {
  MatchID: string;
  GameStartTime: number;
  QueueID: string;
}

export interface RiotMatchHistoryResponse {
  Subject: string;
  BeginIndex: number;
  EndIndex: number;
  Total: number;
  History: RiotMatchHistoryItem[];
}

export interface RiotMatchInfo {
  matchId: string;
  mapId: string;
  gamePodId?: string;
  gameLoopZone?: string;
  gameServerAddress?: string;
  gameVersion?: string;
  gameLengthMillis: number;
  gameStartMillis: number;
  provisioningFlowID?: string;
  isCompleted: boolean;
  customGameName?: string | null;
  queueID: string;
  gameMode?: string;
  isRanked: boolean;
  seasonId?: string;
  completionState?: string;
  isReplayRecorded?: boolean;
}

export interface RiotPlayerAbilityCasts {
  grenadeCasts?: number;
  ability1Casts?: number;
  ability2Casts?: number;
  ultimateCasts?: number;
}

export interface RiotPlayerStats {
  score: number;
  roundsPlayed: number;
  kills: number;
  deaths: number;
  assists: number;
  playtimeMillis?: number;
  abilityCasts?: RiotPlayerAbilityCasts;
  TempValueA?: number; // total damage
  TempValueB?: number;
  TempValueC?: number;
  TempValueD?: number;
  TempValueE?: number;
}

export interface RiotCombatBreakdown {
  damage?: string;
  killImpact?: string;
  deathImpact?: string;
  trades?: string;
}

export interface RiotSupportBreakdown {
  assists?: string;
  plants?: string;
  defuses?: string;
  utilityUsage?: string;
}

export interface RiotPerformanceRatings {
  TempValueO?: string; // grade
  TempValueM?: string; // combat trend
  TempValueN?: string; // support trend
  TempValueP?: RiotCombatBreakdown;
  TempValueQ?: RiotSupportBreakdown;
}

export interface RiotGradeCutoffs {
  distinction?: number;
  merit?: number;
  pass?: number;
}

export interface RiotPerformanceScale {
  TempValueV?: number; // minimum
  TempValueR?: number; // average
  TempValueU?: number; // maximum
  TempValueS?: RiotGradeCutoffs;
}

export interface RiotPlayerScores {
  TempValueF?: number; // overall score
  TempValueG?: number; // combat sub score
  TempValueH?: number; // support sub score
  TempValueA?: number; // damage per round
  TempValueB?: number;
  TempValueC?: number;
  TempValueD?: number;
  TempValueE?: number;
  TempValueI?: number;
  TempValueJ?: number;
  TempValueK?: number;
  TempValueL?: RiotPerformanceRatings;
  TempValueT?: RiotPerformanceScale;
}

export interface RiotMatchPlayer {
  subject: string;
  gameName: string;
  tagLine: string;
  teamId: string;
  partyId?: string;
  characterId: string;
  stats?: RiotPlayerStats | null;
  scores?: RiotPlayerScores | null;
  competitiveTier?: number;
  playerCard?: string;
  playerTitle?: string;
  accountLevel?: number;
}

export interface RiotMatchTeam {
  teamId: string;
  won: boolean;
  roundsPlayed: number;
  roundsWon: number;
  numPoints?: number;
  mvp?: string;
  tempR?: number; // placement of the team, apparently
}

export interface RiotFinishingDamage {
  damageType: string;
  damageItem: string;
  isSecondaryFireMode?: boolean;
}

export interface RiotKill {
  gameTime?: number;
  roundTime: number;
  killer: string;
  victim: string;
  victimLocation?: { x: number; y: number } | null;
  assistants?: string[];
  finishingDamage?: RiotFinishingDamage;
}

export interface RiotDamage {
  receiver: string;
  damage: number;
  legshots: number;
  bodyshots: number;
  headshots: number;
}

export interface RiotRoundEconomy {
  loadoutValue: number;
  weapon: string;
  armor: string;
  remaining: number;
  spent: number;
}

export interface RiotRoundPlayerStats {
  subject: string;
  kills?: RiotKill[];
  damage?: RiotDamage[];
  score?: number;
  economy?: RiotRoundEconomy | null;
}

export interface RiotRoundResult {
  roundNum: number;
  roundResult: string;
  roundResultCode?: string;
  roundCeremony?: string | null;
  winningTeam: string;
  bombPlanter?: string | null;
  bombDefuser?: string | null;
  plantRoundTime?: number | null;
  plantSite?: string | null;
  defuseRoundTime?: number | null;
  playerStats?: RiotRoundPlayerStats[];
}

export interface RiotMatchDetailsResponse {
  matchInfo: RiotMatchInfo;
  players: RiotMatchPlayer[];
  teams: RiotMatchTeam[] | null;
  roundResults?: RiotRoundResult[] | null;
  matchMvp?: string;
  hasTempValues?: boolean;
}

export interface RiotSeasonalInfo {
  SeasonID?: string;
  NumberOfWins?: number;
  NumberOfWinsWithPlacements?: number;
  NumberOfGames?: number;
  Rank?: number;
  CapstoneWins?: number;
  LeaderboardRank?: number;
  CompetitiveTier?: number;
  RankedRating?: number;
  WinsByTier?: Record<string, number> | null;
  GamesNeededForRating?: number;
  TotalWinsNeededForRank?: number;
}

export interface RiotCompetitiveUpdate {
  MatchID: string;
  MapID: string;
  SeasonID: string;
  MatchStartTime: number;
  TierAfterUpdate: number;
  TierBeforeUpdate: number;
  RankedRatingAfterUpdate: number;
  RankedRatingBeforeUpdate: number;
  RankedRatingEarned: number;
  RankedRatingPerformanceBonus: number;
  CompetitiveMovement: string;
  AFKPenalty: number;
}

export interface RiotQueueSkills {
  TotalGamesNeededForRating?: number;
  TotalGamesNeededForLeaderboard?: number;
  CurrentSeasonGamesNeededForRating?: number;
  SeasonalInfoBySeasonID?: Record<string, RiotSeasonalInfo>;
}

export interface RiotMmrResponse {
  Subject?: string;
  Version?: number;
  QueueSkills?: {
    competitive?: RiotQueueSkills;
    [queue: string]: unknown;
  };
  LatestCompetitiveUpdate?: RiotCompetitiveUpdate | null;
  IsLeaderboardAnonymized?: boolean;
  IsActRankBadgeHidden?: boolean;
}

export interface RiotCompetitiveUpdatesResponse {
  Matches: RiotCompetitiveUpdate[];
}

export interface RiotPregamePlayerResponse {
  Subject: string;
  MatchID: string;
  Version: number;
}

export interface RiotPregamePlayer {
  Subject: string;
  CharacterID: string;
  CharacterSelectionState: string;
  PregamePlayerState?: string;
  CompetitiveTier?: number;
  PlayerIdentity?: {
    Subject?: string;
    PlayerCardID?: string;
    PlayerTitleID?: string;
    AccountLevel?: number;
    Incognito?: boolean;
    HideAccountLevel?: boolean;
  };
}

export interface RiotPregameMatchResponse {
  ID: string;
  AllyTeam?: {
    TeamID: string;
    Players: RiotPregamePlayer[];
  };
  EnemyTeam?: {
    TeamID: string;
    Players: RiotPregamePlayer[];
  } | null;
  EnemyTeamSize?: number;
  EnemyTeamLockCount?: number;
  MapID?: string;
  QueueID?: string;
  Mode?: string;
  IsRanked?: boolean;
  PhaseTimeRemainingNS?: number;
  ProvisioningFlowID?: string;
}

export interface RiotCoreGamePlayerResponse {
  Subject: string;
  MatchID: string;
  Version: number;
}

export interface RiotCoreGamePlayer {
  Subject: string;
  TeamID?: string;
  CharacterID: string;
  PlayerIdentity?: {
    PlayerCardID?: string;
    PlayerTitleID?: string;
    AccountLevel?: number;
    Incognito?: boolean;
    HideAccountLevel?: boolean;
  };
}

export interface RiotCoreGameMatchResponse {
  MatchID: string;
  State?: string;
  MapID?: string;
  ModeID?: string;
  ProvisioningFlow?: string;
  Players: RiotCoreGamePlayer[];
  MatchmakingData?: {
    QueueID?: string;
    IsRanked?: boolean;
  } | null;
}

export interface RiotCoreGameSocketItem {
  ID: string;
  Item?: {
    ID: string;
    TypeID?: string;
  };
}

export interface RiotCoreGameLoadoutItem {
  ID: string;
  TypeID?: string;
  Sockets?: Record<string, RiotCoreGameSocketItem>;
}

export interface RiotCoreGameLoadoutEntry {
  CharacterID?: string;
  Loadout: {
    Subject: string;
    Items: Record<string, RiotCoreGameLoadoutItem>;
  };
}

export interface RiotCoreGameLoadoutsResponse {
  Loadouts: RiotCoreGameLoadoutEntry[];
}

export interface RiotPartyPlayerInvite {
  ID: string;
  PartyID: string;
  RequestedBy?: string;
  CreatedAt?: string;
  [key: string]: unknown;
}

export interface RiotPartyPlayerResponse {
  Subject: string;
  Version?: number;
  CurrentPartyID: string;
  Invites?: RiotPartyPlayerInvite[] | null;
  Requests?: unknown[] | null;
  PlatformInfo?: unknown;
  PingMap?: Record<string, number>;
  [key: string]: unknown;
}

export interface RiotPartyMember {
  Subject: string;
  CompetitiveTier?: number;
  PlayerIdentity?: {
    PlayerCardID?: string;
    PlayerTitleID?: string;
    AccountLevel?: number;
    Incognito?: boolean;
  };
  IsOwner?: boolean;
  IsReady?: boolean;
  IsModerator?: boolean;
  UseBroadcastHUD?: boolean;
}

export interface RiotPartyRequestItem {
  ID: string;
  RequestedBy?: string;
  CreatedAt?: string;
  [key: string]: unknown;
}

export interface RiotPartyCustomGameMembership {
  teamOne?: Array<{ Subject: string }> | null;
  teamTwo?: Array<{ Subject: string }> | null;
  teamSpectate?: Array<{ Subject: string }> | null;
  teamOneCoaches?: Array<{ Subject: string }> | null;
  teamTwoCoaches?: Array<{ Subject: string }> | null;
}

export interface RiotPartyCustomGameData {
  Settings?: {
    Map?: string;
    Mode?: string;
    UseBots?: boolean;
    GamePod?: string;
    GameRules?: Record<string, string>;
  };
  Membership?: RiotPartyCustomGameMembership;
}

export interface RiotQueueIneligibility {
  Subject?: string;
  QueueIDs?: string[];
  Reason?: string;
  Expiry?: string;
}

export interface RiotPartyResponse {
  ID: string;
  State: string;
  Accessibility: "OPEN" | "CLOSED" | string;
  MatchmakingData?: {
    QueueID?: string;
  } | null;
  EligibleQueues?: string[];
  QueueIneligibilities?: RiotQueueIneligibility[];
  InviteCode?: string | null;
  Invites?: unknown[] | null;
  Requests?: RiotPartyRequestItem[] | null;
  CustomGameData?: RiotPartyCustomGameData | null;
  RestrictedSeconds?: number;
  QueueEntryTime?: string | null;
  Members: RiotPartyMember[];
}

export interface RiotContractItem {
  ContractDefinitionID: string;
  ContractProgression?: {
    TotalProgressionEarned?: number;
    TotalProgressionEarnedVersion?: number;
    HighestRewardedLevel?: Record<string, { Amount: number; Version: number }>;
  };
  ProgressionLevelReached: number;
  ProgressionTowardsNextLevel: number;
}

export interface RiotMissionItem {
  ID: string;
  Objectives: Record<string, number>;
  Complete: boolean;
  ExpirationTime: string;
}

export interface RiotContractsResponse {
  Version?: number;
  Subject?: string;
  Contracts: RiotContractItem[];
  ProcessedMatches?: unknown[];
  ActiveSpecialContract: string | null;
  Missions: RiotMissionItem[];
  MissionMetadata?: {
    NPECompleted?: boolean;
    WeeklyCheckpoint?: string;
    WeeklyRefillTime?: string;
  };
}

export interface RiotContractsMatchXpModifier {
  Value: number;
  Name: string;
  BaseOnly: boolean;
}

export interface RiotContractsMatchXpGrants {
  GamePlayed: number;
  GameWon: number;
  RoundPlayed: number;
  RoundWon: number;
  Missions: unknown;
  Modifier: {
    Value: number;
    BaseMultiplierValue: number;
    Modifiers: RiotContractsMatchXpModifier[];
  };
  NumAFKRounds: number;
}

export interface RiotContractsMatchDoughGrants {
  GamePlayed: number;
  RoundPlayed: number;
  RoundWon: number;
}

export interface RiotContractsMatchEntitlementReward {
  ItemTypeID: string;
  ItemID: string;
  Amount: number;
}

export interface RiotContractsMatchRewardGrant {
  EntitlementRewards: RiotContractsMatchEntitlementReward[] | null;
  ItemRewards: unknown[] | null;
  WalletRewards: unknown[] | null;
  CounterRewards: unknown[] | null;
  ProgressionRewards: unknown[] | null;
}

export interface RiotContractsMatchObjectiveDelta {
  ID: string;
  ProgressBefore: number;
  ProgressAfter: number;
}

export interface RiotContractsMatchMissionDelta {
  ID: string;
  Objectives: Record<string, number>;
  ObjectiveDeltas: Record<string, RiotContractsMatchObjectiveDelta>;
}

export interface RiotContractsMatchContractDelta {
  ID: string;
  TotalXPBefore: number;
  TotalXPAfter: number;
}

export interface RiotContractsMatchResponse {
  ID: string;
  CreatedAt: string;
  StartTime: number;
  XPGrants: RiotContractsMatchXpGrants;
  DoughGrants: RiotContractsMatchDoughGrants;
  RewardGrants?: Record<string, RiotContractsMatchRewardGrant>;
  MissionDeltas?: Record<string, RiotContractsMatchMissionDelta>;
  ContractDeltas?: Record<string, RiotContractsMatchContractDelta>;
  CouldProgressMissions: boolean;
  MatchSummary: { RoundsTotal: number; RoundsWon: number };
  XID: string;
}

export interface RiotDailyTicketMilestone {
  Progress: number;
  BonusApplied: boolean;
}

export interface RiotDailyTicketProcessedMatch {
  ID: string;
  CreatedAt: string;
  DailyExpireTime: string;
  PreviousDailyExpireTime?: string;
  ProgressBefore: number;
  ProgressAfter: number;
  XP: number;
  SoftCurrency: number;
  WasPenalized: boolean;
  BonusesApplied: number;
  DailyBonusState: boolean[];
}

export interface RiotDailyTicketResponse {
  Version?: number;
  DailyRewards: {
    RemainingLifetimeSeconds: number;
    BonusMilestonesPending: number;
    Milestones: RiotDailyTicketMilestone[];
  };
  ProcessedMatches?: RiotDailyTicketProcessedMatch[];
}

export interface RiotDailyTicketQueueRule {
  flatProgressPerMatch: number;
  progressPerRoundWin: boolean;
}

export interface RiotDailyTicketQueueConfigResponse {
  default: RiotDailyTicketQueueRule;
  queueOverrides: Record<string, RiotDailyTicketQueueRule>;
}

export interface RiotAgentMasteryFlourish {
  ShortLevel?: number;
  LongLevel?: number;
  Points?: number;
  PointsVersion?: number;
}

export interface RiotAgentMasteryTrack {
  TrackID: string;
  TrackLevel?: number;
}

export interface RiotAgentMasteryItem {
  BonsaiID: string;
  Flourish: RiotAgentMasteryFlourish;
  TrackProgressList: RiotAgentMasteryTrack[];
}

export interface RiotAgentMasteryResponse {
  Subject: string;
  Bonsais: RiotAgentMasteryItem[];
  LongGroupVersion?: number;
}

export interface RiotGoldStarDefinition {
  id: string;
  tempT: number;
}

export type RiotGoldStarsResponse = RiotGoldStarDefinition[];

export interface RiotGoldStarProgress {
  id: string;
  tempC: number;
  tempB: number;
}

export interface RiotGoldStarSeason {
  tempS: string;
  tempA: Record<string, RiotGoldStarProgress>;
}

export interface RiotGoldStarMatchValue {
  id: string;
  tempV: number;
  tempB: boolean;
}

export interface RiotGoldStarMatch {
  id: string;
  tempG: number;
  tempP: Record<string, { tempA: Record<string, RiotGoldStarMatchValue> }>;
}

export interface RiotGoldStarPlayerResponse {
  puuid: string;
  version: number;
  tempS: Record<string, RiotGoldStarSeason>;
  tempM?: RiotGoldStarMatch[];
}

export interface RiotAgentMasteryConfigResponse {
  ProcessedQueues: string[];
  PerformanceScoreQueues: string[];
}

export interface RiotAgentMasteryEarnings {
  SecondsPlayed: number;
  TimePlayedMP: number;
  WinBonusPercent?: number;
  WinBonusMP?: number;
  PerformanceBonusPercent?: number;
  PerformanceBonusMP?: number;
  TotalMPGranted: number;
}

export interface RiotAgentMasteryDelta {
  BonsaiID: string;
  PointsBefore?: number;
  PointsAfter: number;
  ShortLevelBefore?: number;
  LongLevelBefore?: number;
  ShortLevelAfter: number;
  LongLevelAfter: number;
  EarningsBreakdown: RiotAgentMasteryEarnings;
}

export interface RiotAgentMasteryMatchResponse {
  MatchID: string;
  CreatedAt: string;
  ShortID: string;
  PlayedCharacter: string;
  Delta: RiotAgentMasteryDelta;
}

export interface RiotPenaltyInfraction {
  ID: string;
  Name: string;
  RatingName?: string;
}

export interface RiotPenaltyItem {
  ID: string;
  Expiry: string;
  Reason?: string;
  IssuingGameStartUnixMillis?: number;
  IssuingMatchID?: string;
  GamesRemaining?: number;
  ApplyToAllPlatforms?: boolean;
  InfractionID?: string;
  IsAutomatedDetection?: boolean;
  QueueRestrictionEffect?: { QueueIDs: string[] };
  PremierRestrictionEffect?: { RestrictionType: string; SeasonID?: string; Source?: string } | null;
  QueueDelayEffect?: Record<string, unknown>;
  RankedRRPenalizedEffect?: Record<string, unknown>;
  RiotRestrictionEffect?: { RestrictionType: string; RestrictionReason: string };
  WarningEffect?: { WarningType: string; WarningTier: number };
  XPMultiplierEffect?: Record<string, unknown>;
  GameBanEffect?: Record<string, unknown>;
  TextChatMutedEffect?: Record<string, unknown>;
  VoiceChatMutedEffect?: Record<string, unknown>;
}

export interface RiotPenaltiesResponse {
  Subject?: string;
  Penalties: RiotPenaltyItem[];
  Infractions?: RiotPenaltyInfraction[];
  Version?: number;
}

export interface RiotPremierPlayerResponse {
  puuid: string;
  rosterId: string;
}

export interface RiotPremierEligibilityResponse {
  eligible?: boolean;
  IsEligible?: boolean;
  accountVerificationStatus?: boolean;
  rankedPlacementCompletionStatus?: boolean;
  playerRestrictions?: Record<string, unknown> | null;
}

export interface RiotPremierMemberResponse {
  puuid: string;
  role: string;
  createdAt: number;
}

export interface RiotPremierRosterSeasonResponse {
  id: string;
  isEnrolled: boolean;
  conference: string;
  division: number;
  isProvisionalDivision: boolean;
  points: number;
  wins: number;
  gamesPlayed: number;
  seasonMatchRoundWins: number;
  seasonMatchRoundsPlayed: number;
  crest: string;
  plating: string;
}

export interface RiotPremierRosterResponse {
  rosterId: string;
  affinity: string;
  name: string;
  tag: string;
  customization: {
    icon: string;
    primaryColor: string;
    secondaryColor: string;
    tertiaryColor: string;
  };
  members: RiotPremierMemberResponse[];
  season?: RiotPremierRosterSeasonResponse | null;
  minimumRequiredMembersForEnrollment: number;
  matchesSinceReset: number;
  tournamentsSinceReset: number;
}

export interface RiotPremierMatchItem {
  matchId: string;
  startTime: number;
  leaguePointsBefore?: number;
  leaguePointsAfter?: number;
  leaguePointsEarned?: number;
}

export interface RiotPremierMatchHistoryResponse {
  id: string;
  leagueMatchHistory: RiotPremierMatchItem[];
  tournamentMatchHistory: RiotPremierMatchItem[];
  scrimMatchHistory: RiotPremierMatchItem[];
}

export interface RiotPremierCrestSeasonResponse {
  seasonId: string;
  rosterName: string;
  rosterTag: string;
  conference: string;
  division: number;
  points: number;
  crest: string;
  championshipPointRequirement: number;
  gamesPlayedByEventType?: { LEAGUE?: number; TOURNAMENT?: number };
}

export interface RiotPremierCrestsResponse {
  puuid: string;
  seasons: Record<string, RiotPremierCrestSeasonResponse>;
}

export interface RiotPremierMatchLimitsResponse {
  leagueMatchLimit: number;
  tournamentLimit: number;
  timeUntilNextResetSeconds: number;
}

export interface RiotPremierDivisionResponse {
  Division: number;
  DivisionName: string;
  DivisionGroup: string;
}

export interface RiotPremierSeasonResponse {
  ID: string;
  Name: string;
  IsActive: boolean;
  StartTime: string;
  EndTime: string;
  Divisions: RiotPremierDivisionResponse[];
  FlawlessPointRequirement: number;
  ChampionshipPointRequirement: number;
}

export interface RiotPremierSeasonsResponse {
  PremierSeasons: RiotPremierSeasonResponse[];
}

export type RiotPremierConferencesResponse = Record<string, unknown>;

export interface RiotEsportsLeague {
  ID: string;
  Name: string;
  ImageURL: string;
  TournamentIDs: string[];
  TeamIDs: string[];
}

export interface RiotEsportsTournament {
  ID: string;
  Name: string;
  LeagueID: string;
  StartTime: string;
  EndTime: string;
  StageIDs: string[];
  TeamIDs: string[];
}

export interface RiotEsportsTeam {
  ID: string;
  Name: string;
  Code: string;
  BaseImageURL?: string;
  HighResImageURL?: string;
  LowResImageURL?: string;
  HomeLeagueID?: string;
  TeamMemberIDs?: string[];
}

export interface RiotEsportsOverviewResponse {
  Leagues: RiotEsportsLeague[] | null;
  Tournaments: RiotEsportsTournament[] | null;
  Teams: RiotEsportsTeam[] | null;
}

export interface RiotEsportsStream {
  Provider?: string;
  Parameter?: string;
  Locale?: string;
}

export interface RiotEsportsMatchTeam {
  TeamID: string;
  Result?: string;
  GameWins?: number;
  OriginStructuralID?: string;
  OriginType?: string;
  OriginSlot?: number;
}

export interface RiotEsportsMatch {
  ID: string;
  StructuralID?: string;
  LeagueID: string;
  TournamentID: string;
  StageID: string;
  StageName?: string;
  StartTime: string;
  State: string;
  MatchTeams: RiotEsportsMatchTeam[] | null;
  Streams?: RiotEsportsStream[] | null;
}

export interface RiotEsportsMatchesResponse {
  Matches: RiotEsportsMatch[] | null;
}

export interface RiotEsportsStageCell {
  Slug: string;
  Name: string;
  MatchIDs: string[] | null;
}

export interface RiotEsportsStageSection {
  ID: string;
  Name: string;
  Slug: string;
  Type: string;
  Columns: { Cells: RiotEsportsStageCell[] | null }[] | null;
  Standings: { Team: { TeamID: string; TeamRecord?: { Wins: number; Losses: number } } }[] | null;
}

export interface RiotEsportsStage {
  ID: string;
  Name: string;
  Slug: string;
  Sections: RiotEsportsStageSection[] | null;
}

export interface RiotEsportsStagesResponse {
  Stages: RiotEsportsStage[] | null;
}

export interface RiotEsportsTeamMember {
  ID: string;
  Handle: string;
  FirstName?: string;
  LastName?: string;
  ImageURL?: string;
  Positions?: { Name: string; Slug: string }[] | null;
}

export interface RiotEsportsTeamMembersResponse {
  TeamMembers: RiotEsportsTeamMember[] | null;
}

export interface RiotEsportsLiveWindow {
  ID: string;
  StartTimeUTC: string;
  EndTimeUTC: string;
}

export interface RiotEsportsLiveEventTimesResponse {
  Matches: RiotEsportsLiveWindow[] | null;
  Tournaments: RiotEsportsLiveWindow[] | null;
}

export interface RiotFavoriteItem {
  FavoriteID: string;
  ItemID: string;
}

export interface RiotFavoritesResponse {
  Subject?: string;
  FavoritedContent: Record<string, RiotFavoriteItem>;
}

export interface RiotLeaderboardPlayer {
  PlayerCardID?: string;
  TitleID?: string;
  IsBanned: boolean;
  IsAnonymized: boolean;
  puuid: string;
  gameName: string;
  tagLine: string;
  leaderboardRank: number;
  rankedRating: number;
  numberOfWins: number;
  competitiveTier: number;
}

export interface RiotTierDetail {
  rankedRatingThreshold: number;
  startingPage: number;
  startingIndex: number;
}

export interface RiotLeaderboardResponse {
  Deployment?: string;
  QueueID: string;
  SeasonID: string;
  Players: RiotLeaderboardPlayer[];
  totalPlayers: number;
  immortalStartingPage?: number;
  immortalStartingIndex?: number;
  topTierRRThreshold?: number;
  tierDetails?: Record<string, RiotTierDetail>;
  startIndex: number;
  query: string;
}

export interface RiotOffersResponse {
  Offers: RiotStoreOffer[];
  UpgradeCurrencyOffers?: unknown[];
}

export interface RiotOrderResponse {
  ID?: string;
  id?: string;
  Status?: string;
  status?: string;
  ItemTypeID?: string;
  ItemID?: string;
  BundleID?: string;
  Cost?: Record<string, number>;
  CurrencyID?: string;
  CurrencyCost?: number;
  TotalCost?: Record<string, number>;
}

export interface RiotSessionResponse {
  subject: string;
  cxnState?: string;
  clientID?: string;
  clientVersion: string;
  loopState: "MENUS" | "PREGAME" | "INGAME" | string;
  loopStateMetadata?: unknown;
  version?: number;
  lastHeartbeatTime?: string;
  expiredTime?: string;
  heartbeatIntervalMillis?: number;
  playtimeNotification?: unknown;
  playtimeMinutes: number;
  isRestricted: boolean;
  userinfoValidTime?: string;
  restrictionType?: string;
  clientPlatformInfo?: unknown;
}

export interface RiotClientConfigResponse {
  Collapsed?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface RiotContentSeason {
  ID: string;
  Name: string;
  Type: "act" | "episode" | string;
  StartTime: string;
  EndTime: string;
  IsActive: boolean;
}

export interface RiotContentEvent {
  ID: string;
  Name: string;
  StartTime: string;
  EndTime: string;
  IsActive: boolean;
}

export interface RiotContentResponse {
  DisabledIDs?: string[];
  Seasons: RiotContentSeason[];
  Events: RiotContentEvent[];
}

export interface RiotQueueConfigItem {
  QueueID: string;
  Enabled: boolean;
  TeamSize: number;
  NumTeams: number;
  MaxPartySize: number;
  MinPartySize: number;
  Mode: string;
  IsRanked: boolean;
  RequireRoster?: boolean;
  MapPool?: string[];
  MapPickStrategyOverride?: string;
}

export interface RiotQueueConfigsResponse {
  Queues: RiotQueueConfigItem[];
}

export interface RiotCustomGameConfigsResponse {
  Enabled: boolean;
  EnabledMaps: string[];
  EnabledModes: string[];
  Queues: string[];
  GamePodPingServiceInfo: unknown;
}
