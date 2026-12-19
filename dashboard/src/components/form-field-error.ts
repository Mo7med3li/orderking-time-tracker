export interface FieldMetaLike {
  isTouched: boolean;
  errors?: unknown[];
}

/** First visible field error. Untouched fields stay quiet. */
export function fieldError(meta: FieldMetaLike): string | undefined {
  const [first] = meta.errors ?? [];
  if (!meta.isTouched || !first) return undefined;
  if (typeof first === "string") return first;
  return (first as { message?: string })?.message ?? "Invalid value";
}
