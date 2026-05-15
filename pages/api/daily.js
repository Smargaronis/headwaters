import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  try {
    const now = new Date();
    const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const day = days[now.getDay()];

    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 300,
      system: `You generate a daily inspiration and a #1 ROI business task for Stephanie — founder of Waste Less Shop (sustainable brand), mom of two, living at RiverRanch. She works Mon–Wed only, values intentional living, and wants to grow her business with minimal effort.

Return ONLY valid JSON in this exact format, no markdown, no backticks:
{"inspiration":"one beautiful sentence that feels like a meditation — poetic, grounded, river/nature-adjacent","task":"one specific, actionable business task she can complete in 30 minutes or less that has the highest ROI this week"}`,
      messages: [{ role: 'user', content: `Today is ${day}. Generate the daily card.` }],
    });

    const text = message.content[0].text.trim();
    const parsed = JSON.parse(text);
    res.status(200).json(parsed);
  } catch (err) {
    console.error('Daily API error:', err);
    res.status(500).json({
      inspiration: 'The river finds its way not by force, but by following what is true.',
      task: 'Send one B2B follow-up email to your warmest lead — 15 minutes, real revenue potential.'
    });
  }
}
