import { GIFT_CARD_DESIGNS, SALON, addDays, salonNow } from "@/lib/salon";
import { layout, para, rows, salonInbox, sendEmail, table } from "@/lib/server/email";
import { supabaseAdmin } from "@/lib/server/supabase";
import { InputError, email, errorResponse, isBot, isoDate, readJson, text } from "@/lib/server/validate";

export async function POST(req: Request) {
  try {
    const body = await readJson(req);
    if (isBot(body)) return Response.json({ ok: true });

    const design = GIFT_CARD_DESIGNS.find((d) => d === body.design);
    if (!design) throw new InputError("Please choose a design.");
    const amount = Number(body.amount);
    if (!Number.isInteger(amount) || amount < 10 || amount > 500) throw new InputError("Please choose an amount between $10 and $500.");

    const recipientName = text(body.recipientName, "the recipient's name", { max: 100 });
    const recipientEmail = email(body.recipientEmail, "the recipient's email");
    const senderName = text(body.senderName, "your name", { max: 100 });
    const senderEmail = email(body.senderEmail, "your email");
    const message = text(body.message, "your message", { max: 500, required: false });

    const today = salonNow().date;
    const sendOn = body.sendOn ? body.sendOn : today;
    if (!isoDate(sendOn) || sendOn < today || sendOn > addDays(today, 365)) throw new InputError("Please choose a send date from today to a year from now.");

    const { error } = await supabaseAdmin().from("gift_card_requests").insert({
      design, amount, recipient_name: recipientName, recipient_email: recipientEmail,
      sender_name: senderName, sender_email: senderEmail, send_on: sendOn, message: message || null,
    });
    if (error) throw new Error("Supabase insert into gift_card_requests failed: " + error.message);

    const details = rows([
      ["Amount", "$" + amount], ["Design", design[0].toUpperCase() + design.slice(1)],
      ["For", `${recipientName} (${recipientEmail})`], ["From", senderName], ["Send on", sendOn], ["Message", message],
    ]);

    await Promise.all([
      sendEmail({
        to: senderEmail,
        subject: `Your ${SALON.name} gift card request`,
        replyTo: salonInbox(),
        html: layout(`Thanks, ${senderName}.`,
          para("We've received your gift card request. Online payment isn't set up yet, so we'll contact you to take payment, then email the gift card on the date you chose.") +
          table(details) + para(`Questions? Reply to this email or call ${SALON.phoneDisplay}.`)),
      }),
      sendEmail({
        to: salonInbox(),
        subject: `New gift card request: $${amount} from ${senderName}`,
        replyTo: senderEmail,
        html: layout("New gift card request", table(details + rows([["Buyer email", senderEmail]])) +
          para("Take payment from the buyer, then update the status in Supabase (Table Editor → gift_card_requests).")),
      }),
    ]);

    return Response.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
