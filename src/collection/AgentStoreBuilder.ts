import type { Catalogue } from "../catalogue/Catalogue.js";
import type { AgentPrice, AgentStore, AgentStoreAgent } from "../model/index.js";
import {
  CURRENCY_UUIDS,
  type RiotAgentStorefrontResponse,
  type RiotStoreOffer,
} from "../riot/types.js";

function costIn(offers: RiotStoreOffer[], currency: string): number | null {
  const offer = offers.find((item) => currency in item.Cost);
  return offer ? offer.Cost[currency] : null;
}

// The starting agents are offered at no cost and never show up as entitlements.
function isFree(offers: RiotStoreOffer[]): boolean {
  return offers.every((offer) => Object.keys(offer.Cost).length === 0);
}

function priceOf(offers: RiotStoreOffer[]): AgentPrice {
  return {
    valorantPoints: costIn(offers, CURRENCY_UUIDS.valorantPoints),
    kingdomCredits: costIn(offers, CURRENCY_UUIDS.kingdomCredits),
    agentTokens: costIn(offers, CURRENCY_UUIDS.agentTokens),
  };
}

export class AgentStoreBuilder {
  static build(
    raw: RiotAgentStorefrontResponse,
    catalogue: Catalogue,
    ownedAgentUuids: ReadonlySet<string>,
  ): AgentStore {
    const { AgentStoreOffers, CurrentFeaturedAgent, NextFeaturedAgent } = raw.AgentStore;
    const agents: AgentStoreAgent[] = AgentStoreOffers.flatMap((entry) => {
      const agent = catalogue.getAgent(entry.AgentID);
      if (!agent) {
        return [];
      }
      const uuid = agent.uuid.toLowerCase();
      return [
        {
          uuid,
          name: agent.displayName,
          role: agent.role?.displayName ?? null,
          icon: agent.displayIcon,
          owned: ownedAgentUuids.has(uuid) || isFree(entry.StoreOffers),
          price: priceOf(entry.StoreOffers),
        },
      ];
    }).sort((a, b) => a.name.localeCompare(b.name));

    const find = (uuid: string) =>
      agents.find((agent) => agent.uuid === uuid.toLowerCase()) ?? null;
    return {
      featured: find(CurrentFeaturedAgent),
      next: find(NextFeaturedAgent),
      agents,
    };
  }
}
