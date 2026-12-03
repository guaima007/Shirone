const account = 'guaima007';
const day = 86_400_000;
const dateLabel = value => new Date(value).toISOString().slice(0, 10);

export function parseContributionCalendar(html) {
  const countsById = new Map();
  for (const [, attributes, content] of html.matchAll(/<tool-tip\b([^>]*)>([^<]*)<\/tool-tip>/g)) {
    const id = /\bfor="([^"]+)"/.exec(attributes)?.[1];
    const count = /^(No|[\d,]+) contributions? on\b/.exec(content.trim())?.[1];
    if (!id || !count) continue;
    countsById.set(id, count === 'No' ? 0 : Number(count.replaceAll(',', '')));
  }

  const calendar = new Map();
  for (const [, attributes] of html.matchAll(/<td\b([^>]*\bdata-date="[0-9-]+"[^>]*)>/g)) {
    const date = /\bdata-date="(\d{4}-\d{2}-\d{2})"/.exec(attributes)?.[1];
    const id = /\bid="([^"]+)"/.exec(attributes)?.[1];
    const count = countsById.get(id);
    if (date && Number.isSafeInteger(count)) calendar.set(date, count);
  }
  return calendar;
}

async function fetchCalendarYear(year) {
  const url = new URL(`https://github.com/users/${account}/contributions`);
  url.search = new URLSearchParams({ from: `${year}-01-01`, to: `${year}-12-31` }).toString();
  const response = await fetch(url, {
    headers: { Accept: 'text/html', 'Accept-Language': 'en-US' },
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw Error(`GitHub returned HTTP ${response.status}`);
  return parseContributionCalendar(await response.text());
}

export function buildContributionSnapshot(calendars, end) {
  const lastDay = Date.parse(end);
  const firstDay = lastDay - 364 * day;
  const activity = new Map(calendars.flatMap(calendar => [...calendar]));
  const counts = {};

  for (let date = firstDay; date <= lastDay; date += day) {
    const label = dateLabel(date);
    const count = activity.get(label);
    if (!Number.isSafeInteger(count) || count < 0) throw Error(`Missing GitHub contribution data for ${label}`);
    if (count > 0) counts[label] = count;
  }
  return { account, start: dateLabel(firstDay), end: dateLabel(lastDay), counts };
}

export async function loadContributionCalendar(fallback) {
  const today = dateLabel(Date.now());
  const start = dateLabel(Date.parse(today) - 364 * day);
  const years = new Set([start.slice(0, 4), today.slice(0, 4)]);
  try {
    const calendars = await Promise.all([...years].map(fetchCalendarYear));
    return buildContributionSnapshot(calendars, today);
  } catch (error) {
    console.warn(`GitHub contribution calendar: ${error.message}. Using the verified snapshot ending ${fallback.end}.`);
    return fallback;
  }
}
