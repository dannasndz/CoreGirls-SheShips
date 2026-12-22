// Envío de correos con Resend. Sin RESEND_API_KEY y MAIL_FROM el envío está
// apagado y las pantallas lo dicen; no se simula ni se registra el contenido.
export function mailEnabled() {
  return Boolean(process.env.RESEND_API_KEY && process.env.MAIL_FROM && process.env.NEXTAUTH_URL);
}

export async function sendMail(to: string, subject: string, text: string) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from: process.env.MAIL_FROM, to, subject, text }),
  });
  if (!res.ok) throw new Error(`Mail provider answered ${res.status}`);
}
