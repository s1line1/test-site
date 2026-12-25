export function formatNumber(value: number, locale: string): string {
  return new Intl.NumberFormat(locale === "zh" ? "zh-CN" : "en-US").format(value);
}

export function toSnakeCase(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1_$2")
    .toLowerCase();
}

/** Labels are authored with only backtick + bold inline markup. This is the safe plain-text projection. */
export function stripInlineMarkup(value: string): string {
  return value.replaceAll("`", "").replaceAll("**", "");
}

export function basename(path: string): string {
  return path.split("/").pop() ?? path;
}
