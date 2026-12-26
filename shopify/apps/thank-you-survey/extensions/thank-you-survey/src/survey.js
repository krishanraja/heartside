// What the survey offers, and the only thing it ever sends: the key of one answer.
// Tested by tools/readback/thank-you-survey.test.mjs.
export const ANSWERS = ['instagram', 'tiktok', 'facebook', 'friend', 'search', 'other'];
export const ANSWERED = 'survey-answered';

/** The https address to send to, or '' when there is none, which keeps the question hidden. */
export function addressFrom(settings) {
  const text = String(settings?.answer_address ?? '').trim();
  try {
    const url = new URL(text);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch { return ''; }
}

/** Sends one answer. The token only proves the request came from this app's block; it is not stored. */
export async function send(answer, { address, token, fetch }) {
  if (!ANSWERS.includes(answer) || !address) return false;
  try {
    const reply = await fetch(address, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await token()}` },
      body: JSON.stringify({ answer }),
    });
    return reply.ok === true;
  } catch { return false; }
}
