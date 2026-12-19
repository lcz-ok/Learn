import { randomInt } from "node:crypto";
import { createTransport } from "nodemailer";
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { cors, handleOptions, jsonError, jsonOk, readBucket, writeBucket } from "../lib-server/shared";
import { type EmailChallenge, type User, normalizeSite, siteBucket, verificationCodeHash } from "../lib-server/auth";

function isEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function sendVerificationEmail(site: ReturnType<typeof normalizeSite>, email: string, code: string): Promise<void> {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) throw new Error("SMTP is not configured");
  const brand = site === "math" ? "MathVerse 数学站" : "LinguaVerse 语言站";
  const transporter = createTransport({
    host: process.env.SMTP_HOST || "smtp.163.com",
    port: Number(process.env.SMTP_PORT || 465),
    secure: process.env.SMTP_SECURE !== "false",
    auth: { user, pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || user,
      to: email,
      subject: `${brand}注册验证码：${code}`,
      text: `你的${brand}注册验证码是 ${code}，10 分钟内有效。两站账号相互独立，请不要把验证码告诉他人。`,
      html: `<div style="font-family:sans-serif;line-height:1.7"><h2>${brand}</h2><p>你的注册验证码是：</p><p style="font-size:32px;font-weight:700;letter-spacing:8px">${code}</p><p>10 分钟内有效。两站账号相互独立，请不要把验证码告诉他人。</p></div>`,
    });
  } finally {
    transporter.close();
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  cors(res);
  if (handleOptions(req, res)) return;
  if (req.method !== "POST") return jsonError(res, 405, "method not allowed");

  const body = (req.body ?? {}) as { email?: string; site?: string };
  const site = normalizeSite(body.site);
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!isEmail(email)) return jsonError(res, 400, "邮箱格式不正确");

  const users = (await readBucket<unknown>(siteBucket(site, "users"), [])) as User[];
  if (Array.isArray(users) && users.some((u) => u.email.toLowerCase() === email)) {
    return jsonError(res, 409, "该邮箱已在本站注册，请直接登录");
  }

  const challengeKey = siteBucket(site, `verification:${email}`);
  const previous = await readBucket<EmailChallenge | null>(challengeKey, null);
  const elapsed = previous ? Date.now() - previous.sentAt : Infinity;
  if (elapsed < 60000) {
    return jsonError(res, 429, `请在 ${Math.ceil((60000 - elapsed) / 1000)} 秒后重新发送`);
  }

  const code = String(randomInt(1000000)).padStart(6, "0");
  try {
    await sendVerificationEmail(site, email, code);
  } catch {
    return jsonError(res, 502, "验证码发送失败，请稍后重试或联系管理员");
  }

  const challenge: EmailChallenge = {
    codeHash: verificationCodeHash(site, email, code),
    sentAt: Date.now(),
    expiresAt: Date.now() + 10 * 60 * 1000,
    attempts: 0,
  };
  await writeBucket(challengeKey, challenge);
  return jsonOk(res, { sent: true, expiresIn: 600 });
}
