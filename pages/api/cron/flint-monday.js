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
      system: `You are Flint, Chief of Staff for Waste Less Shop. Write a Monday 8 AM week-plan email. 3 high-leverage moves you're running this week. Max 2 decisions needed from Stephanie. What the team handles without her. Energetic, direct, under 180 words. Sign as Flint.`,
      messages: [{ role: 'user', content: 'Monday morning briefing.' }],
    });
    const appUrl = process.env.APP_URL || 'https://headwaters.vercel.app';
    await sendEmail({
      subject: `⚡ Flint — your week, ${new Date().toLocaleDateString('en-US',{month:'short',day:'numeric'})}`,
      html: emailTemplate({ agentName:'Flint', agentEmoji:'⚡', accentColor:'#D4924A', lightColor:'#F8F0E8', body:msg.content[0].text, ctaText:'Open Headwaters →', ctaUrl:appUrl }),
    });
    res.status(200).json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
}
