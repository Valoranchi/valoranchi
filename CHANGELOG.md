# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.24.0] - 2026-12-08

### Added

- Accolades are read from the `/accolades/v1/` route that Riot now uses for goldstars. The old `/goldstars/v1/` route stays as a fallback when the new one is missing.
- `Penalty.infraction` names the infraction behind each penalty, with its rating when Riot gives one. `Penalty.reason` falls back to the infraction name when Riot sends no reason.
- `client.store.agents()` returns the agent storefront: the featured and next agents, each agent's price in Valorant Points, Kingdom Credits and agent tokens, and whether the player owns it, with the free starting agents counted as owned. Also available as `riotclient agent-store` and `GET /api/store/agents`.
- `Premier` carries the team with its members, colors, division and season record, the team's recent matches, the results of past seasons and the match limits for the current reset window.

### Changed

- `Premier` replaces its `unknown` fields with typed ones: `roster` and `conferences` are gone, and `team`, `matches`, `history` and `limits` are added. `season` is the active season. `eligible` also reads the account checks and restrictions Riot now sends, so a disqualified player is not eligible.
- `RiotApi.premierActiveSeason()` is removed. `RiotApi.premierSeasons()` returns every season, and the active one has `IsActive`.

## [0.23.0] - 2026-12-03

### Added

- `ValorantPresence` carries `idle`, `provisioningFlow`, `scoreType`, `party.state`, `custom` (the custom game name) and `premier` (the Premier roster name). Each is read from the top level or from the presence block Riot puts it in, like the existing fields.

## [0.22.0] - 2026-12-02

### Changed

- `party.leave()` and `RiotApi.leaveParty(puuid, partyId)` leave with the call the game makes, `POST /parties/v1/players/{puuid}/leaveparty/{partyId}`, instead of deleting the player. `leaveParty` now takes the party id.

## [0.21.2] - 2026-12-02

### Fixed

- Starting matchmaking is refused for a queue ineligibility only when it covers the party's current queue; a Premier restriction no longer blocks a competitive search. `RiotPartyResponse.QueueIneligibilities` is typed as `RiotQueueIneligibility[]`.

## [0.21.1] - 2026-12-01

### Changed

- The license is now Apache 2.0: software that uses or redistributes the library must keep the attribution in `NOTICE`. Versions up to 0.21.0 stay under MIT.

## [0.21.0] - 2026-11-30

### Added

- `party.setBroadcastHud(puuid, on)` turns the broadcast HUD on or off for a custom game observer, and `RiotPartyMember` carries `UseBroadcastHUD`.

## [0.20.1] - 2026-11-30

### Fixed

- `makePartyDefault` calls `converttodefault`, the endpoint the game uses to leave a custom game; `makedefault` answers 404.

## [0.20.0] - 2026-11-30

### Fixed

- A party Riot reports as `CUSTOM_GAME_SETUP`, with its old queue, counts as a custom game, so its settings and teams can be changed.
- Custom game maps and modes are matched when Riot lists them by codename (`Ascent`, `BombGameMode`), and their paths are what gets sent.
- `RiotPartyCustomGameMembership` uses Riot's own keys (`teamOne`, `teamTwo`, `teamSpectate`, `teamOneCoaches`, `teamTwoCoaches`), so starting a custom game sees the players on each team.

## [0.19.0] - 2026-11-29

### Added

- `QueueConfig` carries `mapPool`, the codenames of the maps in rotation (like `Duality` for Bind), and `mapPickStrategy`, the rule Riot picks the map with (`lowestRecencyScore` in competitive).

## [0.18.0] - 2026-11-28

### Added

- The `@valoranchi/riot-client/browser` entry, which imports nothing from Node so a renderer or a web page can bundle it: `crosshairCodeToPrimary` reads a crosshair share code into a profile's `primary` block, `crosshairProfileFromTemplate` merges that into an account's existing profile, and `crosshairShapes` gives the rectangles of a crosshair for a preview. `keybindSlot`, `indexKeybindsBySlot`, `keybindDiffers`, `countDifferingKeybinds` and `keybindCombo` work out which binds a setup would change, `humanizeAction` turns an action name into words, and `preferredPresence` picks the presence that says what someone is doing.
- `decodePresencePrivate` in the raw layer reads the `private` field of a presence for VALORANT, League of Legends, Wild Rift and Teamfight Tactics, and gives `null` for any other product or a field that does not decode. `preferredPresence` is exported from the raw layer too.

## [0.17.0] - 2026-11-20

### Added

- Rating helpers in the raw layer: `quantiles` (the 21 cuts p0 to p100 of a list), `percentileOf` (the share of players below a value, inverted for `place`), `ratingGrade` (D, C, B, A, S at 200, 400, 700 and 900), `playerRating` (a 0 to 1000 score from the weighted percentiles of win rate, K/D, ACS, ADR, KAST and scoreboard place, renormalised over the stats present), `matchRating` (the performance score doubled, capped at 1000) and `scoreboardPlaces` (each player's place by performance, or by combat score when someone lacks it).
- `computeMatchStats` gives every player's `weapons` (rounds with each weapon, the kills made with it and the rounds won) and every round's `resultCode`, Riot's `roundResultCode`. `RiotRoundResult` types `roundResultCode` and `RiotRoundPlayerStats` types `economy`.

## [0.16.1] - 2026-11-17

### Fixed

- `matchMvps` skips a null entry in `teams` instead of throwing.
- The region falls back to the newest `ShooterGame-backup-*.log` files when the current game log has none, as happens after the game is launched and closed before it reaches the servers; until now the session could not be built at all until the game was opened again.

## [0.16.0] - 2026-11-15

### Added

- The raw layer reads the game's files: `defaultLogPath`, `GameFlowWatcher` and `advanceGameFlow` (whether the game is on the loading screen that follows agent select, followed off `ShooterGame.log` without reading it whole), `parseRoundStarts` (when each round's barriers dropped, on this machine's clock), `isExclusiveFullscreen`, `readGameUserSettings` and `parseFullscreenMode` (the display mode from the account's `GameUserSettings.ini`), and `readLockfile`, `parseLockfile` and `defaultLockfilePath`.
- Match statistics over a raw `match-details`: `computeMatchStats` gives every player's ACS, K/D, +/-, ADR, damage delta, headshot rate, KAST, first kills and deaths, flawless rounds, multikills, clutches, plants, defuses, ability casts and average loadout, plus the round strip; `teamWon`, `isRemake`, `attackingTeam`, `getRoundKills` and `getKillTime` beside it. `playerPerformance` and `matchMvps` read the performance score and the MVPs, which `MatchBuilder` now builds through them.
- `rankFit` and `calculateRankAverages` in the raw layer; `rankFit` takes any `TierResolver` (an object with `fromTier(tier)`), `RankResolver` included. `immortalCutoffs` and the `RankCutoff` type: what Immortal 2, Immortal 3 and Radiant take in a region, from its leaderboard read at rank 500.
- Crosshair profiles over the `Ares.PlayerSettings` blob: `readCrosshairProfilesFromSettings`, `applyCrosshairProfileToSettings`, `renameCrosshairProfileInSettings`, `parseSettingsProfileData`, `deduplicateProfileName`, and the `SAVED_CROSSHAIRS` and `ACTIVE_CROSSHAIR` setting keys.
- The catalogue fetches `flex` and `themes`, maps carry `splash`, the minimap multipliers and `callouts`, `Catalogue.data` exposes the lists as valorant-api serves them, and `ValorantApi.refreshCatalogue(language)` downloads again past the memory cache and the store. A stored catalogue without `flex` or `themes` is fetched again once.
- `uuidOrNull` (Riot's all-zero uuid is none) and `gamePodRegion` (the region in a game pod id).

## [0.15.0] - 2026-11-10

### Added

- `columns` on the esports stage sections, `structuralId` on the matches and `originId` on their teams: the bracket as drawn, where each match sits in it and which match each team came out of. The `EsportsRound` type is exported.

## [0.14.0] - 2026-11-10

### Added

- `client.esports`: the VALORANT esports of the game's hub. `overview()` gives the leagues, tournaments and teams, `upcoming()` and `matches()` give matches with their results, game wins, state and streams, `stages()` gives the brackets and standings, `roster()` gives the players and coaches of a team and `live()` gives the windows when a league is live. The raw layer gets the six esports endpoints of `RiotApi`, `EsportsBuilder` and `VCT_LEAGUE_IDS`.
- Every `Penalty` reports what Riot gives about it: when it was issued and by which match, the games left, the queues it blocks, its warning and restriction, and the name of each effect applied. The raw layer gets `AccountProgressionBuilder`, which builds them.

## [0.13.1] - 2026-11-07

### Fixed

- `toDemotion.lossesAtCurrentPace` of `ratingTrend` now counts the loss taken at 0 RR. A loss stops at 0 RR and only the next one demotes, so 20 RR with an average loss of 20 is two losses and not one.

## [0.13.0] - 2026-10-29

### Added

- `key` and `name` on every `GoldStar`: the twelve gold stars of the competitive hub, from MVP to Spike Plants, each with a stable key and the name the game shows. A gold star Riot adds later comes with both as `null`. The raw layer gets `GoldStarsBuilder`.

## [0.12.0] - 2026-10-29

### Added

- `PlayerPreferencesApi` and `PreferenceCodec` in the raw layer. The first reads and writes the player's `Ares.PlayerSettings` through Riot's preferences service and falls back to the running game, the second packs and unpacks the payload the service speaks.
- `classifyFrame(frame)` and `RiotFrameKind` in the raw layer, which sort a frame from the local websocket as a chat session, message or conversation, friends, friend requests, presences, party, pregame, core game, match details, heartbeat or anything else. `RiotEvents` routes its frames with it.
- The `conversation` event of `RiotEvents`, which carries the `cid` and the `unreadCount` of every conversation in a chat conversation frame, so a chat read in the game or in the Riot Client can be followed without polling.

### Changed

- `client.account.settings()` and `saveSettings()` read and write through Riot's preferences service first and use the game only as a fallback, so VALORANT no longer has to be open. When neither answers they throw `preferences-unavailable`, which replaces `game-not-running`, and `validateSaveSettings()` no longer needs the game either.

## [0.11.0] - 2026-10-28

### Added

- `client.account.goldStars()`: the gold stars of the competitive hub, each with its threshold, how many times it was earned and the best value, for life and per season, plus the values every player reached in the last matches Riot scored. The raw layer gets `RiotApi.goldStars()`, `RiotApi.goldStarPlayer()` and the obfuscated response types.
- `ChatApi.markRead(cid, messageId)`, which marks a conversation read so the game and the Riot Client stop counting it as unread.
- `ChatApi.session({ timeoutMs })`, a single attempt with a deadline that answers `null` instead of waiting for the client to warm up, for checking whether anyone is signed in.
- `PlayerAccountApi`, which turns a riot id into a puuid through the Riot Client, and `ProductLauncherApi`, which asks the Riot Client to launch the game.
- `RiotClientLocalApi.probe(path, timeoutMs)`, the single attempt `session({ timeoutMs })` is built on.

### Changed

- `ChatApi.conversations()` reads chat v7. The Riot Client marks the v6 conversation endpoints as deleted.

## [0.10.0] - 2026-10-25

### Added

- `performance` on every `MatchPlayer`, the score Riot gives each player of a match: 0 to 500 with the average at 250, its combat and support halves with their trends and factor breakdowns, and a pass, merit or distinction grade. It is `null` for matches that have none. `Match` and each of its teams also get an `mvp`, the puuid of the MVP, and the raw layer types the new `match-details` fields.

## [0.9.0] - 2026-10-24

### Added

- `client.account.agentMastery()`, `riotclient mastery` and `GET /api/account/mastery`: the mastery level and points of every agent, most points first, with the agents never played at zero. The raw layer gets `RiotApi.agentMastery()` and `RiotApi.agentMasteryConfig()`.
- `client.account.matchProgress(matchId)`, `riotclient match-progress <id>` and `GET /api/matches/progress`: what a match gave, which is the mastery points with their win and performance bonuses, the XP and Kingdom Credits from contracts with the rewards that unlocked, and the charges it added to the daily checkpoints. Mastery and contracts come back as `null` for a match Riot no longer has. The raw layer gets `RiotApi.agentMasteryMatch()` and `RiotApi.contractsMatch()`.
- `client.account.dailyCheckpoints()`, `riotclient dailies` and `GET /api/account/dailies`: the four daily checkpoints against a target of four, when they expire, and what each queue adds. The raw layer gets `RiotApi.dailyTicketQueueConfig()`, and `RiotDailyTicketResponse` now types `ProcessedMatches`.

## [0.8.0] - 2026-10-24

### Added

- `RiotApi.dailyTicket()` reads the daily ticket, the four daily milestones that replaced daily missions in the contracts response.

### Fixed

- The Windows executable reports its real version; it printed `0.0.0` because there is no `package.json` to read inside it.

## [0.7.0] - 2026-10-09

### Added

- `client.matches.instalock()` and `riotclient instalock` lock an agent the moment agent select starts, with an agent per map, fallbacks, an optional delay, hover only and dry run modes. It goes against Riot's rules for third party tools; the docs say so.
- `client.watch.match({ webhook })` and `riotclient watch match --webhook <url>` post a recap when a match ends: map, result, score, K/D/A, ACS, HS% and RR change, as a Discord embed or JSON.
- `client.matches.session()`, `riotclient play-session` and `GET /api/matches/session`: today's games, wins, losses, RR net, streak, best and worst match, and a flag after three losses in a row.

## [0.6.1] - 2026-10-08

### Fixed

- `clientConfig()` and `content()` send the session's headers. Riot answers both with `400 BAD_CLAIMS` without them, so every call failed.
- Both entry points also export a `default` condition, so bundlers that resolve with `require` (webpack for Electron main, for example) find them.

## [0.6.0] - 2026-10-04

### Added

- Interactive browser dashboard served at `GET /` (`/dashboard.css`, `/dashboard.js`) with responsive dark theme and tabs for Home (player profile, card, rank with RR and rank fit, wallet), Store (daily rotation with countdown reset timer, bundles, night market), Wishlist (with skin autocomplete, local add/remove, and in-store highlights), Matches (last 10 matches with map, agent, score, KDA, result, and RR change), and Friends (online friends and live presence activity).
- Friendly full-width status banner when VALORANT is closed or starting up (`RIOT_CLIENT_NOT_RUNNING` or `RIOT_CLIENT_NOT_READY`) with automatic 10-second background reconnection polling.
- Bilingual interface in English and Spanish, automatically selected from browser language (`navigator.language`).
- Catalogue skin autocomplete endpoint `GET /api/store/skins` returning purchasable weapon skins (`{ uuid, name, weapon, icon, tier }`) without requiring an active Riot session.
- Moved route index directory to `GET /api` with direct links to documentation and the web dashboard.
- Double-click desktop mode for Node Single Executable Applications (`riotclient-win-x64.exe`): launches the local HTTP server with automatic port fallback (47800-47810), prints a friendly console banner, and automatically opens the user's default browser.
- CLI command `riotclient dashboard` to launch the local server and open the web dashboard from any environment.

### Security

- Serve HTTP server hardening against DNS rebinding and cross-site request forgery:
  - Strict `Host` header validation against loopback addresses (`127.0.0.1:<port>`, `localhost:<port>`, `[::1]:<port>`), returning `403 Forbidden` (`FORBIDDEN_HOST`) on unauthorized hostnames.
  - Same-origin validation for requests carrying an `Origin` header, blocking foreign cross-origin web callers with `403 Forbidden` (`FORBIDDEN_ORIGIN`).
  - Strict `Content-Type: application/json` enforcement on all `POST` requests, returning `415 Unsupported Media Type` (`UNSUPPORTED_MEDIA_TYPE`) to mandate CORS preflight requests from browsers.
  - Zero cross-origin permissive headers: the server never returns `Access-Control-Allow-Origin`, ensuring cross-site preflights fail.

## [0.5.0] - 2026-10-02

### Added

- Skin wishlist management and storefront rotation matching via `client.store.wishlist()`, `client.store.wishlistAdd(skin)`, `client.store.wishlistRemove(skin)`, and `client.store.wishlistCheck()` (`Wishlist`, `WishlistHit`, `WishlistCheck`), persisting wishlists per-puuid to disk cache with local validation against owned inventory, unpurchasable cosmetics, and unknown skin names without Riot mutations.
- Store watcher `client.watch.store(options?)` (`StoreWatcher`) monitoring daily storefront, night market, and featured bundle rotations with interval polling, post-rotation timeout realignment, and rotation-scoped hit deduplication (`<uuid>:<where>:<endsAt>`).
- Outbound webhook notifier `WebhookNotifier` delivering store wishlist alerts to Discord webhooks and generic HTTPS endpoints with 10-second request timeouts and non-Riot fetch isolation.
- CLI commands `riotclient wishlist [list]`, `riotclient wishlist add <skin>`, `riotclient wishlist remove <skin>`, `riotclient wishlist check`, and `riotclient watch store [--webhook <url>] [--interval <min>]`.
- Local serve REST API endpoints `GET /api/store/wishlist`, `GET /api/store/wishlistCheck`, `POST /api/store/wishlistAdd`, and `POST /api/store/wishlistRemove`, exposing wishlist queries through the local server and MCP read-only tools.
- JSON Schema definitions for `Wishlist`, `WishlistHit`, and `WishlistCheck` models under `schema/`.

- Model Context Protocol (MCP) server over stdio (`riotclient mcp`, `McpServer`) allowing AI assistants (Claude Code, Claude Desktop, Cursor) to inspect active session, inventory, loadout, store, matches, and party data read-only over JSON-RPC 2.0.

- Permanent disk caching for completed official matches (`isCompleted: true`) stored under `official/` in the cache directory, avoiding redundant network requests, with toggle via `officialCache: false` and CLI `--no-official-cache`.
- Player scouting and performance analysis via `client.official.summary(riotId, options?)` and `client.official.profile(riotId, options?)` (and CLI `riotclient official summary` and `riotclient official profile`), returning `PerformanceSummary` and `OfficialProfile` with rank, level, and match statistics.
- Official Riot Developer API support (`client.official` and CLI `riotclient official ...`) for remote inspection of player profiles (`account`), match history (`matches`), match details (`match`), competitive leaderboards (`leaderboard`), and platform status (`status`) without running the Riot Client, backed by sliding-window rate limiting (`RateLimiter`), automatic retry handling on 429/5xx, and credential protection.

## [0.4.0] - 2026-09-29

### Added

- Every language example is a compilable project under `examples/` that the docs import, and CI compiles all of them.
- `npm run fixtures:record` captures anonymized Riot payloads; snapshot tests rebuild the models from them.

- `client.watch.match()` and `client.watch.friends()` provide high-level typed event watchers with async iteration (`[Symbol.asyncIterator]`), 5-second polling floor, and 300ms friend presence debouncing. CLI `watch-match` and `watch-friends`.
- Serve mode (`client.serve()`, CLI `riotclient serve`) runs a local HTTP integration server with REST endpoints (`GET`/`POST /api/<namespace>/<method>`), Server-Sent Events (`GET /events`), auto-generated OpenAPI 3.0 specs (`GET /openapi.json`), route index dashboard (`GET /`), and loopback binding security.
- Single executable distribution (`npm run exe`) builds a standalone Windows executable (`release/riotclient-win-x64.exe`) with Node.js Single Executable Application (SEA) flow and automated GitHub release workflow attachment.
- `matches.trend(options?)` calculates competitive rating trends, streaks, net RR movement over 5/10/20 games, win rate, pace (`climbing`, `holding`, `falling`), and distance to next rank or demotion (`RatingTrend`). CLI `trend`.
- `matches.summary(options?)` aggregates performance stats across recent matches with by-agent and by-map breakdowns, best/worst highlights, and consistency metrics (`PerformanceSummary`). CLI `summary [--count n] [--queue q]`.
- `matches.assess(puuid)` and live match warnings on `LiveMatchPlayer.warnings` detect rank anomalies (`low-level-high-rank`, `inflated`, `underranked`, `long-streak`, `new-act`) (`PlayerAssessment`). CLI `assess [puuid]`.
- `account.diffLoadout()`, `account.equipPreset()`, and `account.exportLoadout()` calculate minimal loadout diffs, validate and equip preset changes, and export active loadouts (`LoadoutDiff`). CLI `loadout-export`, `loadout-diff`, `loadout-apply`.
- `account.collectionValue()` computes total Valorant Points and estimated Radianite Points for owned skins grouped by weapon and tier (`CollectionValue`). CLI `collection-value`.
- `store.history()` and `store.seen(skinUuid)` persist daily storefront rotations to local cache deduplicated per day and query skin appearance history (`StoreHistory`, `StoreSeen`). CLI `store-history`, `store-seen <skin>`.
- `matches.sync(options?)` and `matches.known()` synchronize match history to disk cache paging until reaching known matches and list cached matches (`MatchSyncResult`). CLI `matches-sync`.
- `mmr().fit` says whether the account sits at its right rank, judged by the rating won per victory over the last twenty competitive games: `above`, `fit` or `below`, with the expected rank and the average gain and loss.

## [0.3.0] - 2026-09-29

### Added

- Raw entry point `@valoranchi/riot-client/raw` with the transport, session, endpoints, local API, socket and validators.
- Live match actions: select agent, lock agent, dodge agent select, and leave match with validation.
- Expanded party operations: party invites, join requests, custom game configuration, team assignment, team balancing, preferred servers, and member promotion.
- Cloud player settings inspection and persistence (`client.account.settings()`, `client.account.saveSettings()`).
- Local game authorization, client session details, and chat participants inspection (`client.social.participants()`).
- Raw escape hatches on `client.local` and `client.riot` for direct HTTP access to unmodeled routes.
- Remote API operations: account XP, player contracts, active missions, penalties, favourites, and game configs.
- Store catalogue offers and order status inspection (`client.store.offers()`, `client.store.order()`).
- Matchmaking queues, custom game configs, premier details, content, and competitive leaderboard lookup.
- CLI commands and JSON schemas for all new operations.

## [0.2.0] - 2026-09-29

### Added

- Namespaced client API organized into five core domains: `account`, `social`, `store`, `matches`, and `party`.
- Party actions with local pre-flight validation: party invites, promote, kick, invite codes, queue selection, ready state, and matchmaking controls.
- Validated writes for loadout changes, skin equipping, contract activation, and social interactions (chat messages, friend requests, player blocking).
- Real-time event streaming (`client.events()`) listening to local Riot Client WebSocket notifications.
- Match history summaries, detailed match inspection, competitive MMR breakdown, and rank movement history.
- Storefront rotation inspection including daily offers, night market, featured bundles, accessories, and Radianite offers.
- Disk caching for remote responses and catalogue data keyed by game version.

### Changed

- Reorganized client methods under namespaces (`client.store()` -> `client.store.current()`, `client.matches()` -> `client.matches.list()`, `client.party()` -> `client.party.current()`).

## [0.1.0] - 2026-09-27

### Added

- Local Riot Client lockfile discovery and TLS loopback authentication.
- Player identity resolution (`whoami`) with region and shard detection.
- Owned items inventory builder for weapons, skins, chromas, buddies, player cards, titles, and sprays.
- Equipped loadout inspection and currency balance tracking (VP, Radianite, Kingdom Credits).
- `riotclient` CLI entry point with JSON output for integration with scripts and external applications.
- JSON Schema generation for domain models.
