/** Antispam simples do cadastro por e-mail: formato, domínios descartáveis e honeypot. */

const EMAIL_FORMAT = /^[^\s@]{1,64}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*\.[a-z]{2,24}$/i;

/** Lista local e curta dos descartáveis mais comuns. */
export const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com", "guerrillamail.com", "guerrillamail.net", "sharklasers.com", "10minutemail.com", "10minutemail.net",
  "tempmail.com", "temp-mail.org", "temp-mail.io", "tempmail.dev", "tempmailo.com", "yopmail.com", "yopmail.net",
  "throwawaymail.com", "trashmail.com", "getnada.com", "nada.email", "dispostable.com", "maildrop.cc", "mailnesia.com",
  "mintemail.com", "fakeinbox.com", "emailondeck.com", "moakt.com", "mohmal.com", "burnermail.io", "inboxkitten.com",
  "mailpoof.com", "spamgourmet.com", "tmail.ws", "tmpmail.org", "tmpmail.net", "minuteinbox.com", "emailfake.com",
  "generator.email", "1secmail.com", "1secmail.net", "1secmail.org", "mail.tm", "linshiyouxiang.net", "byom.de",
]);

export type SignupCheck = { ok: true; email: string } | { ok: false; reason: "format" | "disposable" | "bot"; message: string };

export function checkSignup(rawEmail: string, honeypot: string): SignupCheck {
  if (honeypot.trim()) return { ok: false, reason: "bot", message: "" };
  const email = rawEmail.trim().toLowerCase();
  if (!EMAIL_FORMAT.test(email) || email.includes("..")) {
    return { ok: false, reason: "format", message: "Confira o e-mail: o formato não parece válido." };
  }
  const domain = email.slice(email.lastIndexOf("@") + 1);
  if (DISPOSABLE_DOMAINS.has(domain)) {
    return { ok: false, reason: "disposable", message: "Use um e-mail pessoal. E-mails temporários não são aceitos." };
  }
  return { ok: true, email };
}
