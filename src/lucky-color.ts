import { rand } from "./rand";

export function getLuckyColorString(color: boolean): string {
  // 暗いターミナルでも見えるよう、各チャンネルは明るめの範囲でランダム
  const [r, g, b] = [rand(150, 255), rand(150, 255), rand(150, 255)];
  const hex =
    "#" +
    [r, g, b]
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase();
  const square = color ? `\x1b[38;2;${r};${g};${b}m■\x1b[0m ` : "";
  return `ラッキーカラー: ${square}${hex}`;
}
