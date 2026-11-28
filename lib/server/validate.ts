/** Thrown for bad input; API routes turn it into a 400 with this message. */
export class InputError extends Error {}

export function text(v: unknown, label: string, { max = 200, required = true } = {}) {
  const s = typeof v === "string" ? v.trim() : "";
  if (required && !s) throw new InputError(`Please enter ${label}.`);
  if (s.length > max) throw new InputError(`${label[0].toUpperCase() + label.slice(1)} is too long (max ${max} characters).`);
  return s;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const isEmail = (s: string) => EMAIL.test(s) && s.length <= 254;

export function email(v: unknown, label = "your email") {
  const s = text(v, label, { max: 254 });
  if (!isEmail(s)) throw new InputError(`Please check ${label}.`);
  return s.toLowerCase();
}

export function phone(v: unknown) {
  const s = text(v, "your mobile phone", { max: 30 });
  const digits = s.replace(/\D/g, "").length;
  if (digits < 10 || digits > 15 || !/^[\d\s()+.-]+$/.test(s)) throw new InputError("Please check your phone number.");
  return s;
}

export const isoDate = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v + "T00:00:00Z"));

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  try {
    const body = await req.json();
    if (body && typeof body === "object" && !Array.isArray(body)) return body;
  } catch {}
  throw new InputError("Invalid request.");
}

export function errorResponse(e: unknown) {
  if (e instanceof InputError) return Response.json({ error: e.message }, { status: 400 });
  console.error(e);
  return Response.json({ error: "Something went wrong on our side. Please try again, or call the salon." }, { status: 500 });
}

/** Honeypot: real people never fill the hidden "website" field. */
export const isBot = (body: Record<string, unknown>) => typeof body.website === "string" && body.website.trim() !== "";
