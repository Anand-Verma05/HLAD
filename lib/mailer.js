import "server-only"; // a client component importing this file fails the build
// Sends the site's emails through SMTP (Gmail by default). Settings: SMTP_* in .env.local.
import nodemailer from "nodemailer";

export const isMailConfigured = () => !!(process.env.SMTP_USER && process.env.SMTP_PASS);

/** Send one email. Throws if the mail server refuses it. */
export async function sendMail({ to, subject, text, html }) {
  const port = Number(process.env.SMTP_PORT) || 465;
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port,
    secure: port === 465, // other ports upgrade to TLS after connecting
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS.replace(/\s/g, ""), // Google shows app passwords with spaces
    },
    connectionTimeout: 10_000,
    socketTimeout: 15_000,
  });
  await transport.sendMail({ from: { name: "HLAD, NIT Kurukshetra", address: process.env.SMTP_USER }, to, subject, text, html });
}

/** The sign-up code email. */
export function sendOtpMail(to, code, minutes) {
  return sendMail({
    to,
    subject: `${code} is your HLAD sign-up code`,
    text: `Your HLAD sign-up code is ${code}.\nIt works for ${minutes} minutes.\n\nIf you didn't try to join HLAD, ignore this email.`,
    html: `<div style="font-family:Georgia,serif;max-width:440px;margin:0 auto;padding:24px;color:#2f2f2f">
  <h2 style="margin:0 0 12px">Welcome to HLAD</h2>
  <p>Enter this code to finish creating your account:</p>
  <p style="font-size:32px;font-weight:bold;letter-spacing:8px;color:#e0782c;margin:20px 0">${code}</p>
  <p>It works for ${minutes} minutes.</p>
  <p style="color:#777;font-size:13px">If you didn't try to join HLAD, ignore this email.</p>
</div>`,
  });
}
