export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

/**
 * 日付をドット区切り形式でフォーマット (例: 2025.10.1)
 * ゼロ埋めなし
 * @deprecated formatDateJST を使用してください
 */
export function formatDateWithDots(dateString: string): string {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${year}.${month}.${day}`;
}

/**
 * 日付を日本時間でスラッシュ区切り形式でフォーマット (例: 2026/02/12)
 * タイムゾーンを Asia/Tokyo に固定してゼロ埋めあり。
 * 解釈できない文字列（例: 和暦表記など）は例外を投げずそのまま返す。
 */
export function formatDateJST(dateString: string): string {
  const trimmed = dateString.trim();
  const jpMatch = trimmed.match(/^(\d{4})年(\d{1,2})月(\d{1,2})日$/);
  if (jpMatch) {
    const [, y, m, d] = jpMatch;
    return `${y}/${m.padStart(2, "0")}/${d.padStart(2, "0")}`;
  }

  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) {
    return dateString;
  }

  const parts = new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const year = parts.find((p) => p.type === "year")?.value ?? "";
  const month = parts.find((p) => p.type === "month")?.value ?? "";
  const day = parts.find((p) => p.type === "day")?.value ?? "";
  return `${year}/${month}/${day}`;
}

/**
 * 日本時間の現在時刻を返す
 */
export function getJapanTime(): Date {
  return new Date(
    new Date().toLocaleString("en-US", { timeZone: "Asia/Tokyo" })
  );
}
