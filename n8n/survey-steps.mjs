// The survey counter's two decisions, as plain functions. They are copied into the workflow's Code nodes
// by build-survey-workflow.mjs, so what is tested here is what would run.

/** Keeps the answer and the Monday of the shop's week. Everything else about the request is dropped here. */
export function accept(request, now) {
  const body = request?.body;
  const answers = ['instagram', 'tiktok', 'facebook', 'friend', 'search', 'other'];
  const ok = body && typeof body === 'object' && !Array.isArray(body)
    && Object.keys(body).length === 1 && answers.includes(body.answer);
  if (!ok) return { httpStatus: 400 };
  const day = new Date(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(now) + 'T00:00:00Z');
  day.setUTCDate(day.getUTCDate() - (day.getUTCDay() + 6) % 7);
  return { httpStatus: 0, week_start: day.toISOString().slice(0, 10), answer: body.answer };
}

/** One more for this week and answer. `rows` is what the table already holds for them: none, or one. */
export function addOne(accepted, rows) {
  const before = rows.map((row) => row.count).filter((n) => Number.isInteger(n) && n > 0);
  return { week_start: accepted.week_start, answer: accepted.answer, count: Math.max(0, ...before) + 1 };
}
