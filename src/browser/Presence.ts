const presenceRank = (presence: { product: string }): number => {
  if (presence.product === "riot_client") return 1;
  return presence.product === "valorant" ? 3 : 2;
};

// The Riot mobile app reports itself as `league_of_legends`, state `mobile`.
const isPhone = (presence: { state: string }): boolean => presence.state === "mobile";

/**
 * The presence that says what someone is doing, out of one per device or client.
 * A phone is never it, even alone, since Riot can keep listing a platform for
 * somebody who is only there. A tie goes to the later one.
 */
export function preferredPresence<T extends { product: string; state: string }>(
  presences: readonly T[],
): T | undefined {
  let best: T | undefined;
  for (const presence of presences) {
    if (isPhone(presence)) continue;
    if (!best || presenceRank(presence) >= presenceRank(best)) best = presence;
  }
  return best;
}
