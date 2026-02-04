export interface NetworkAttributes {
  name: string;
  coingecko_asset_platform_id?: string;
}

export interface NetworkResource {
  id: string;
  type: string;
  attributes: NetworkAttributes;
}

export interface NetworksList {
  data: NetworkResource[];
}
