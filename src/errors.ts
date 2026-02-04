/**
 * API error type and helpers.
 */

export interface GeckoErrorItem {
  status?: string;
  title?: string;
}

export interface ErrorsObject {
  errors?: GeckoErrorItem[];
}

export class GeckoApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public title?: string,
    public body?: unknown
  ) {
    super(message);
    this.name = "GeckoApiError";
  }
}

export function throwOnError(
  status: number,
  body: unknown
): asserts status is number {
  if (status >= 200 && status < 300) return;
  const err = body as ErrorsObject | undefined;
  const first = err?.errors?.[0];
  const title = first?.title ?? `HTTP ${status}`;
  throw new GeckoApiError(title, status, first?.title, body);
}
