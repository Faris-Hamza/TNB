export const normalizeHeader = (value: unknown) =>
  String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "");

export const findHeaderIndex = (
  headers: unknown[],
  aliases: string[],
) => {
  const normalized = headers.map((header) => normalizeHeader(header));
  return normalized.findIndex((header) => aliases.includes(header));
};
