import type { GeckoClient } from "../client.js";
import type { NetworksList } from "../types/networks.js";

export interface GetNetworksOptions {
  page?: number;
}

export async function getNetworks(
  client: GeckoClient,
  options: GetNetworksOptions = {}
): Promise<NetworksList> {
  const { page } = options;
  return client.request<NetworksList>("/networks", {
    ...(page != null && { page: String(page) }),
  });
}
