export function normalizePart(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

export function makeDedupeKey(
  empresa: string,
  cargo: string,
  link: string,
): string {
  return `${normalizePart(empresa)}|${normalizePart(cargo)}|${normalizePart(link)}`;
}