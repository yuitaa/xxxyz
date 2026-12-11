import { Hono } from "hono";
import { pick, rand } from "./rand";
import { getDateString } from "./date";
import { getGimmickString, getGreetingString } from "./gimmick";
import { getTarotString } from "./tarot";
import { getLuckyColorString } from "./lucky-color";
import sixel from "../sixel.txt?raw";

const app = new Hono();

const omikuji = ["大吉", "中吉", "小吉", "末吉", "凶", "大凶"];

app.get("/", (c) => {
  const date = new Date();
  const userAgent = c.req.header("user-agent") ?? "";
  const isCurl = userAgent.toLowerCase().includes("curl");

  let body = `${getGreetingString(date)}

${getDateString(date)}
${getGimmickString(date, isCurl)}

◸   今日の占い   ◿
おみくじ: ${pick(omikuji)} サイコロ: ${rand(1, 6)}
${getTarotString()}
${getLuckyColorString(isCurl)}
`;
  body += "\n";
  if (isCurl) {
    c.header("X-Image-Copyright", "(c) Aniplex Inc. All rights reserved.");
    body += sixel;
  } else {
    body += pick(["curl me!", "curl me...?"]);
  }
  body += "\n";

  return c.text(body);
});

export default app;
