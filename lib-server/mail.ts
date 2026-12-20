// 注册验证码邮件：通过 163 SMTP 发送。
// 账号与授权码只从环境变量读取，绝不写进仓库：
//   SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASS / SMTP_FROM_NAME
import nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";
import type { SiteKind } from "./auth";

const BRAND: Record<SiteKind, string> = {
  language: "LinguaVerse 语言站",
  math: "MathVerse 数学站",
};

let transporter: Transporter | null = null;

export function mailConfigured(): boolean {
  return Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
}

function getTransporter(): Transporter | null {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) return null;
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT || 465);
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.163.com",
      port,
      secure: port === 465,
      auth: { user, pass },
    });
  }
  return transporter;
}

export async function sendVerificationCode(
  to: string,
  code: string,
  site: SiteKind
): Promise<{ ok: boolean; error?: string }> {
  const client = getTransporter();
  if (!client) return { ok: false, error: "邮件服务未配置，请联系管理员" };

  const brand = BRAND[site];
  const fromName = process.env.SMTP_FROM_NAME || brand;
  const text = `你正在 ${brand} 注册账号，验证码是 ${code}，10 分钟内有效。如非本人操作请忽略本邮件。`;

  try {
    await client.sendMail({
      from: `"${fromName}" <${process.env.SMTP_USER}>`,
      to,
      subject: `【${brand}】注册验证码 ${code}`,
      text,
      html: `<div style="font-family:system-ui,-apple-system,'PingFang SC',sans-serif;max-width:480px;margin:0 auto;padding:24px">
        <h2 style="margin:0 0 8px;font-size:18px;color:#111">${brand}</h2>
        <p style="margin:0 0 16px;color:#555;font-size:14px">你正在注册账号，请输入下面的验证码完成验证：</p>
        <div style="font-size:32px;font-weight:800;letter-spacing:8px;color:#b45309;background:#fffbeb;border:1px solid #fde68a;border-radius:12px;padding:16px;text-align:center">${code}</div>
        <p style="margin:16px 0 0;color:#888;font-size:12px">验证码 10 分钟内有效，请勿转发给他人。如非本人操作请忽略本邮件。</p>
      </div>`,
    });
    return { ok: true };
  } catch {
    return { ok: false, error: "验证码邮件发送失败，请稍后重试" };
  }
}
