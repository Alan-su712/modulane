export function isPublicOrderReference(value: string) {
  return /^ord_[A-Za-z0-9_-]+$/.test(value.trim());
}