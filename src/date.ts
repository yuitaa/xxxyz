import { pick } from "./rand";

function getJstParts(date: Date) {
  const formatter = new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  });

  const parts = Object.fromEntries(
    formatter.formatToParts(date).map((p) => [p.type, Number(p.value)]),
  );

  return {
    month: parts.month,
    day: parts.day,
    hour: parts.hour,
    minute: parts.minute,
  };
}

export function getDateString(date: Date): string {
  const { month, day, hour, minute } = getJstParts(date);

  const hour12 = hour === 0 ? 0 : hour > 12 ? hour - 12 : hour;
  const nextHour12 = hour12 === 12 ? 1 : hour12 + 1;

  const intro = pick([
    `今日は${month}月${day}日、時刻は`,
    `本日${month}月${day}日、ただいま`,
    `${month}月${day}日ですね。今は`,
  ]);

  let periodCandidates: string[];
  if (hour >= 0 && hour <= 3) {
    periodCandidates = ["夜中の", "深夜"];
  } else if (hour >= 4 && hour <= 5) {
    periodCandidates = ["明け方の", "早朝", "朝"];
  } else if (hour >= 6 && hour <= 9) {
    periodCandidates = ["朝の", "朝"];
  } else if (hour >= 10 && hour <= 11) {
    periodCandidates = ["午前", "お昼前の"];
  } else if (hour === 12) {
    periodCandidates = ["昼の", "お昼"];
  } else if (hour >= 13 && hour <= 15) {
    periodCandidates = ["昼の", "午後の"];
  } else if (hour >= 16 && hour <= 18) {
    periodCandidates = ["夕方の", "夕方"];
  } else {
    periodCandidates = ["夜の", "夜"];
  }
  const period = pick(periodCandidates);

  let timeTail: string;
  if (hour === 12 && minute === 0) {
    return `${intro}${pick(["正午ちょうどです", "お昼の12時ちょうどです", "昼の12時になりました"])}`;
  }

  if (minute === 0) {
    timeTail = pick(["ちょうどです", "になりました"]);
  } else if (minute < 15) {
    timeTail = pick([
      "をまわりました",
      "を少し過ぎました",
      "を過ぎたところです",
      `${minute}分です`,
    ]);
  } else if (minute === 15) {
    timeTail = pick(["15分です", "15分になりました", "15分ちょうどです"]);
  } else if (minute < 25) {
    timeTail = pick([
      "15分をまわりました",
      "15分を過ぎたところです",
      `${minute}分です`,
    ]);
  } else if (minute < 30) {
    timeTail = pick([
      "15分をまわりました",
      "そろそろ半になります",
      "半近くです",
      `${minute}分です`,
    ]);
  } else if (minute === 30) {
    timeTail = pick(["半です", "半になりました", "30分ちょうどです"]);
  } else if (minute < 45) {
    timeTail = pick([
      "半をまわりました",
      "半を少し過ぎました",
      "半を過ぎたところです",
      `${minute}分です`,
    ]);
  } else if (minute === 45) {
    timeTail = pick(["45分です", "45分になりました", "45分ちょうどです"]);
  } else if (minute < 55) {
    timeTail = pick([
      "45分をまわりました",
      "45分を過ぎたところです",
      `${minute}分です`,
    ]);
  } else {
    timeTail = pick([
      `もうすぐ${nextHour12}時です`,
      `あと少しで${nextHour12}時になります`,
      `そろそろ${nextHour12}時ですね`,
      `${minute}分です`,
    ]);
  }

  return `${intro}${period}${hour12}時${timeTail}`;
}
