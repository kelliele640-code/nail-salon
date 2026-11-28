import { layout, para, rows, salonInbox, sendEmail, table } from "@/lib/server/email";
import { supabaseAdmin } from "@/lib/server/supabase";
import { errorResponse, isBot, isEmail, readJson, text } from "@/lib/server/validate";

export async function POST(req: Request) {
  try {
    const body = await readJson(req);
    if (isBot(body)) return Response.json({ ok: true });

    const name = text(body.name, "your name", { max: 100 });
    const contact = text(body.contact, "a phone number or email", { max: 254 });
    const message = text(body.message, "a message", { max: 2000 });

    const { error } = await supabaseAdmin().from("contact_messages").insert({ name, contact, message });
    if (error) throw new Error("Supabase insert into contact_messages failed: " + error.message);

    await sendEmail({
      to: salonInbox(),
      subject: `New message from ${name}`,
      replyTo: isEmail(contact) ? contact : undefined,
      html: layout("New message from the website", table(rows([["Name", name], ["Phone or email", contact], ["Message", message]])) +
        para(isEmail(contact) ? "Reply to this email to answer them directly." : "They left a phone number, so give them a call.")),
    });

    return Response.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
