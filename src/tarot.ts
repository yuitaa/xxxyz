import { pick } from "./rand";

// 大アルカナ22枚 [番号, 日本語名, 英語名]
const MAJOR_ARCANA: [string, string, string][] = [
  ["0", "愚者", "The Fool"],
  ["I", "魔術師", "The Magician"],
  ["II", "女教皇", "The High Priestess"],
  ["III", "女帝", "The Empress"],
  ["IV", "皇帝", "The Emperor"],
  ["V", "教皇", "The Hierophant"],
  ["VI", "恋人", "The Lovers"],
  ["VII", "戦車", "The Chariot"],
  ["VIII", "力", "Strength"],
  ["IX", "隠者", "The Hermit"],
  ["X", "運命の輪", "Wheel of Fortune"],
  ["XI", "正義", "Justice"],
  ["XII", "吊るされた男", "The Hanged Man"],
  ["XIII", "死神", "Death"],
  ["XIV", "節制", "Temperance"],
  ["XV", "悪魔", "The Devil"],
  ["XVI", "塔", "The Tower"],
  ["XVII", "星", "The Star"],
  ["XVIII", "月", "The Moon"],
  ["XIX", "太陽", "The Sun"],
  ["XX", "審判", "Judgement"],
  ["XXI", "世界", "The World"],
];

const POSITIONS = ["まえ", "いま", "あと"] as const;

export function getTarotString(): string {
  // 重複なしで3枚引く
  const deck = [...MAJOR_ARCANA];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  return POSITIONS.map((position, i) => {
    const [numeral, nameJa, nameEn] = deck[i];
    const orientation = pick(["正位置", "逆位置"]);
    return `${position}《${numeral}. ${orientation}の${nameJa}》 -${nameEn}-`;
  }).join("\n");
}
