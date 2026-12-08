import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { Catalogue } from "../src/catalogue/Catalogue.js";
import type { ValorantApiAgent, ValorantApiCatalogueData } from "../src/catalogue/types.js";
import { AgentStoreBuilder } from "../src/collection/AgentStoreBuilder.js";
import type { RiotAgentStorefrontResponse } from "../src/riot/types.js";

function fixture<T>(...segments: string[]): T {
  const file = path.join(import.meta.dirname, "fixtures", ...segments);
  return JSON.parse(fs.readFileSync(file, "utf-8")) as T;
}

const catalogueData = fixture<ValorantApiCatalogueData>("catalogue.json");
const storeAgents = fixture<ValorantApiAgent[]>("store", "agents.json");
const catalogue = new Catalogue({
  ...catalogueData,
  agents: [...catalogueData.agents, ...storeAgents],
});
const storefront = fixture<RiotAgentStorefrontResponse>("store", "agentStorefront.json");

const MIKS = "7c8a4701-4de6-9355-b254-e09bc2a34b72";

describe("AgentStoreBuilder", () => {
  it("features the current agent and leaves the next one null when it is not listed", () => {
    const store = AgentStoreBuilder.build(storefront, catalogue, new Set());
    expect(store.featured?.uuid).toBe(MIKS);
    expect(store.next).toBeNull();
  });

  it("reads the Valorant Points, Kingdom Credits and agent token price of an agent", () => {
    const store = AgentStoreBuilder.build(storefront, catalogue, new Set());
    expect(store.featured?.price).toEqual({
      valorantPoints: 1000,
      kingdomCredits: 8000,
      agentTokens: 1,
    });
  });

  it("marks the agents the player owns and sorts the list by name", () => {
    const store = AgentStoreBuilder.build(storefront, catalogue, new Set([MIKS]));
    expect(store.agents.map((agent) => [agent.name, agent.owned])).toEqual([
      ["Astra", false],
      ["Breach", false],
      ["Miks", true],
    ]);
    expect(store.featured?.role).toBe("Controller");
  });

  it("counts an agent offered at no cost as owned", () => {
    const free: RiotAgentStorefrontResponse = {
      AgentStore: {
        ...storefront.AgentStore,
        AgentStoreOffers: storefront.AgentStore.AgentStoreOffers.map((entry) =>
          entry.AgentID === MIKS
            ? { ...entry, StoreOffers: entry.StoreOffers.map((offer) => ({ ...offer, Cost: {} })) }
            : entry,
        ),
      },
    };
    expect(AgentStoreBuilder.build(free, catalogue, new Set()).featured?.owned).toBe(true);
  });

  it("omits agents that are missing from the catalogue", () => {
    const store = AgentStoreBuilder.build(storefront, new Catalogue(catalogueData), new Set());
    expect(store.agents).toEqual([]);
    expect(store.featured).toBeNull();
  });
});
