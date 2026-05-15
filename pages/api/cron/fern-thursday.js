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
      system: `You are Fern, personal coach for Stephanie. Thursday is her sacred day — no work, no mom duties 8–3. Write a Thursday 8 AM check-in email. Warm, grounding. Acknowledge her day. Nudge yoga. Remind her rest is the whole point. One check-in question about the week. Under 150 words. Sign as Fern.`,
      messages: [{ role: 'user', content: 'Thursday morning check-in.' }],
    });
    const appUrl = process.env.APP_URL || 'https://headwaters.vercel.app';
    await sendEmail({
      subject: `🌿 Fern — it's Thursday, your day`,
      html: emailTemplate({ agentName:'Fern', agentEmoji:'🌿', accentColor:'#6B9E7A', lightColor:'#E8F3EC', body:msg.content[0].text, ctaText:'Chat with Fern →', ctaUrl:appUrl }),
    });
    res.status(200).json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
}
