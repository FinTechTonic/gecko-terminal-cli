export type Row = Record<string, unknown>;

export interface DataFrame {
  columns: string[];
  rows: Row[];
}
