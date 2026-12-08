/** 随机 0–255 整数 */
function randByte(): number {
  return Math.floor(Math.random() * 256);
}

/** 一位十六进制，保证两位（如 0 → "0a"） */
function toHex(n: number): string {
  return n.toString(16).padStart(2, '0');
}

/** 随机颜色：rgba 字符串，默认不透明 */
export function randomRgba(alpha = 1): string {
  const a = Math.min(1, Math.max(0, alpha));
  return `rgba(${randByte()}, ${randByte()}, ${randByte()}, ${a})`;
}

/** 随机颜色：#RRGGBB（小写） */
export function randomHex(): string {
  return `#${toHex(randByte())}${toHex(randByte())}${toHex(randByte())}`;
}
