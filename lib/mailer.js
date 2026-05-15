import { Resend } from 'resend';
const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendEmail({ subject, html }) {
  return resend.emails.send({
    from: 'Headwaters <headwaters@resend.dev>',
    to: process.env.RECIPIENT_EMAIL,
    subject,
    html,
  });
}
