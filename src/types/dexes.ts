export interface DexAttributes {
  name: string;
}

export interface DexResource {
  id: string;
  type: string;
  attributes: DexAttributes;
}

export interface DexesList {
  data: DexResource[];
}
