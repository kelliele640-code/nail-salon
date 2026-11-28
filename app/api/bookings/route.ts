import { BOOKING_DAYS_AHEAD, SALON, addDays, findService, formatMinutes, formatTime, salonNow, slotsFor, toMin } from "@/lib/salon";
import { layout, para, rows, salonInbox, sendEmail, table } from "@/lib/server/email";
import { supabaseAdmin } from "@/lib/server/supabase";
import { InputError, email, errorResponse, isBot, isoDate, phone, readJson, text } from "@/lib/server/validate";

const longDate = (iso: string) =>
  new Date(iso + "T12:00:00Z").toLocaleDateString("en-CA", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });

export async function POST(req: Request) {
  try {
    const body = await readJson(req);
    if (isBot(body)) return Response.json({ ok: true });

    // Services: prices and times always come from lib/salon.ts, never from the browser.
    const keys = Array.isArray(body.services) ? [...new Set(body.services.filter((k): k is string => typeof k === "string"))] : [];
    if (keys.length === 0) throw new InputError("Please choose at least one service.");
    if (keys.length > 10) throw new InputError("Please choose 10 services or fewer, or call us for a longer visit.");
    const services = keys.map((key) => {
      const it = findService(key);
      if (!it) throw new InputError("One of the services is no longer on the menu. Please choose again.");
      return { key, name: it.name, min: it.min, price: it.price, from: Boolean(it.from) };
    });
    const duration = services.reduce((s, it) => s + it.min, 0);
    const total = services.reduce((s, it) => s + it.price, 0);
    const totalIsFrom = services.some((it) => it.from);

    const technician = typeof body.technician === "string" ? body.technician : "Any";
    if (technician !== "Any" && !SALON.technicians.some((t) => t.name === technician)) throw new InputError("Please choose a technician.");

    // Date and time, in the salon's time zone
    const now = salonNow();
    const date = body.date;
    if (!isoDate(date) || date < now.date || date > addDays(now.date, BOOKING_DAYS_AHEAD)) throw new InputError("Please pick a date.");
    const time = body.time;
    if (typeof time !== "string" || !slotsFor(date, duration).includes(time)) {
      throw new InputError("That time doesn't fit your services before closing. Please pick another time.");
    }
    if (date === now.date && toMin(time) <= now.mins) throw new InputError("That time has already passed. Please pick another time.");

    const firstName = text(body.firstName, "your first name", { max: 60 });
    const lastName = text(body.lastName, "your last name", { max: 60, required: false });
    const phoneNo = phone(body.phone);
    const mail = email(body.email);
    const notes = text(body.notes, "your notes", { max: 1000, required: false });

    const { data, error } = await supabaseAdmin().from("bookings").insert({
      first_name: firstName, last_name: lastName || null, phone: phoneNo, email: mail, notes: notes || null,
      services, technician, appointment_date: date, appointment_time: time,
      duration_min: duration, estimated_total: total, total_is_from: totalIsFrom,
    }).select("id").single();
    if (error) throw new Error("Supabase insert into bookings failed: " + error.message);

    const totalText = (totalIsFrom ? "from $" : "$") + total;
    const details = rows([
      ["Services", services.map((s) => s.name).join("\n")],
      ["Technician", technician === "Any" ? "No preference" : technician],
      ["Date", longDate(date)],
      ["Time", formatTime(time)],
      ["Length", "About " + formatMinutes(duration)],
      ["Estimated total", totalText],
    ]);

    await Promise.all([
      sendEmail({
        to: mail,
        subject: `We've received your booking request · ${longDate(date)}, ${formatTime(time)}`,
        replyTo: salonInbox(),
        html: layout(`Thanks, ${firstName}.`,
          para("We've received your booking request. We'll confirm your appointment shortly; if that time is no longer free, we'll contact you with the closest alternative.") +
          table(details) +
          para(`Need to change or cancel? Reply to this email or call us at ${SALON.phoneDisplay}. Cancellation is free up to 24 hours before.`) +
          para(`You pay at the salon after your appointment. We're at ${SALON.address.join(", ")}.`)),
      }),
      sendEmail({
        to: salonInbox(),
        subject: `New booking request: ${firstName} ${lastName} · ${longDate(date)}, ${formatTime(time)}`,
        replyTo: mail,
        html: layout("New booking request",
          table(details + rows([["Name", `${firstName} ${lastName}`.trim()], ["Phone", phoneNo], ["Email", mail], ["Notes", notes]])) +
          para("Confirm it in Supabase (Table Editor → bookings → status) and let the client know.")),
      }),
    ]);

    return Response.json({ ok: true, id: data.id });
  } catch (e) {
    return errorResponse(e);
  }
}
