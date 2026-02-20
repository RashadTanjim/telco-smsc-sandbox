export const toTextBlock = (value: unknown): string => {
  if (value === undefined) {
    return "";
  }

  return JSON.stringify(value, null, 2);
};

export const formatMaybeJson = (text: string): string => {
  if (!text.trim()) {
    return "";
  }

  try {
    return JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    return text;
  }
};

export const parseHeadersInput = (raw: string): Record<string, string> => {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {};
  }

  const parsed = JSON.parse(trimmed) as unknown;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Headers must be a JSON object.");
  }

  return Object.fromEntries(
    Object.entries(parsed).map(([key, value]) => [key, String(value)]),
  );
};

export const parsePayloadInput = (raw: string): unknown => {
  const trimmed = raw.trim();
  return trimmed ? JSON.parse(trimmed) : {};
};

export const hasHeader = (headers: Record<string, string>, headerName: string): boolean => {
  return Object.keys(headers).some((name) => name.toLowerCase() === headerName.toLowerCase());
};
