import { Resend } from "resend";
import { SALON } from "@/lib/salon";

export const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/** Sends one email. Never throws: a failed email must not fail a request that was already saved. */
export async function sendEmail(msg: { to: string | undefined; subject: string; html: string; replyTo?: string }) {
  const key = process.env.RESEND_API_KEY;
  if (!key || !msg.to) return false;
  try {
    const { error } = await new Resend(key).emails.send({
      from: process.env.RESEND_FROM || `${SALON.name} <onboarding@resend.dev>`,
      to: msg.to,
      subject: msg.subject,
      html: msg.html,
      replyTo: msg.replyTo,
    });
    if (error) console.error(`Resend failed for "${msg.subject}":`, error.message);
    return !error;
  } catch (e) {
    console.error(`Resend failed for "${msg.subject}":`, e);
    return false;
  }
}

export const salonInbox = () => process.env.SALON_NOTIFY_EMAIL || undefined;

/** Rows of [label, value]; values are escaped here. */
export function rows(items: [string, string | null | undefined][]) {
  return items
    .filter(([, v]) => v)
    .map(([k, v]) =>
      `<tr><td style="padding:8px 16px 8px 0;color:#75665B;font-size:13px;letter-spacing:.08em;text-transform:uppercase;vertical-align:top;white-space:nowrap">${esc(k)}</td>` +
      `<td style="padding:8px 0;color:#2B221D;font-size:15px;white-space:pre-line">${esc(v!)}</td></tr>`)
    .join("");
}

/** Brand email shell. `body` must already be escaped HTML. */
export function layout(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#F6F1E8;font-family:'Helvetica Neue',Arial,sans-serif;color:#75665B">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F6F1E8;padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FBF8F3;border:1px solid #DED3C2">
<tr><td style="padding:28px 32px;border-bottom:1px solid #DED3C2">
<div style="font-family:Georgia,serif;font-size:22px;letter-spacing:.12em;color:#2B221D">PEDI N NAILS</div>
<div style="font-size:10px;letter-spacing:.24em;text-transform:uppercase">Howard · Toronto</div></td></tr>
<tr><td style="padding:32px">
<h1 style="margin:0 0 16px;font-family:Georgia,serif;font-weight:400;font-size:28px;line-height:1.15;color:#2B221D">${esc(title)}</h1>
${body}
</td></tr>
<tr><td style="padding:20px 32px;border-top:1px solid #DED3C2;font-size:12px;line-height:1.6">
${esc(SALON.name)} · ${esc(SALON.address.join(", "))} · ${esc(SALON.phoneDisplay)}</td></tr>
</table></td></tr></table></body></html>`;
}

export const para = (text: string) => `<p style="margin:0 0 16px;font-size:15px;line-height:1.6">${esc(text)}</p>`;
export const table = (rowsHtml: string) => `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 20px">${rowsHtml}</table>`;
