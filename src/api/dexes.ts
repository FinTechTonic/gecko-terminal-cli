import type { GeckoClient } from "../client.js";
import type { DexesList } from "../types/dexes.js";

export interface GetDexesOptions {
  page?: number;
}

export async function getDexes(
  client: GeckoClient,
  network: string,
  options: GetDexesOptions = {}
): Promise<DexesList> {
  const { page } = options;
  return client.request<DexesList>(`/networks/${network}/dexes`, {
    ...(page != null && { page: String(page) }),
  });
}
