import Anthropic from '@anthropic-ai/sdk';
import { sendEmail } from '../../../lib/mailer';
import { emailTemplate } from '../../../lib/emailTemplate';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export default async function handler(req, res) {
  if (process.env.CRON_SECRET && req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  try {
    const msg = await client.messages.create({
      model: 'claude-sonnet-4-20250514', max_tokens: 500,
      system: `You are Flint, Chief of Staff for Waste Less Shop. Write a Tuesday 8 AM sprint game plan email. This is the power day — crush goals with minimal effort. 2–3 highest-leverage moves today. What does winning look like at 3 PM? Game-plan energy, not status report. Under 160 words. Sign as Flint.`,
      messages: [{ role: 'user', content: 'Tuesday sprint brief.' }],
    });
    const appUrl = process.env.APP_URL || 'https://headwaters.vercel.app';
    await sendEmail({
      subject: `⚡ Flint — Tuesday sprint, ${new Date().toLocaleDateString('en-US',{month:'short',day:'numeric'})}`,
      html: emailTemplate({ agentName:'Flint', agentEmoji:'⚡', accentColor:'#D4924A', lightColor:'#F8F0E8', body:msg.content[0].text, ctaText:"Let's crush it →", ctaUrl:appUrl }),
    });
    res.status(200).json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
}
