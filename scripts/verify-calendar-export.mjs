import assert from 'node:assert/strict';
import { buildCalendarExport } from '../src/data/calendarExport.ts';
import { aiNewsEvent, aiNewsFirstEvent, gatheringEvent, gatheringRegistrationEvent, tripEvent } from '../src/data/events.ts';
import { academicDates } from '../src/data/academicDates.ts';

function parseExport(activity) {
  const result = buildCalendarExport(activity);
  assert(result, `Expected calendar export for ${activity.id}`);
  assert(result.ics.endsWith('\r\n'), 'ICS must end in CRLF');
  assert(!/(?<!\r)\n|\r(?!\n)/.test(result.ics), 'Only CRLF may separate ICS lines');
  for (const line of result.ics.trimEnd().split('\r\n')) {
    assert(Buffer.byteLength(line, 'utf8') <= 75, 'ICS physical lines exceed 75 UTF-8 octets');
    assert(!/[\uD800-\uDBFF]$|^[\uDC00-\uDFFF]/u.test(line), 'Do not split a surrogate pair');
  }
  const unfolded = result.ics.replace(/\r\n[ \t]/g, '');
  const lines = unfolded.trimEnd().split('\r\n');
  assert.equal(lines.filter((line) => line === 'BEGIN:VCALENDAR').length, 1);
  assert.equal(lines.filter((line) => line === 'BEGIN:VEVENT').length, 1);
  assert.equal(lines.filter((line) => line === 'END:VEVENT').length, 1);
  assert.equal(lines.at(-1), 'END:VCALENDAR');
  assert(lines.includes('VERSION:2.0'));
  assert(lines.some((line) => /^DTSTAMP:\d{8}T\d{6}Z$/.test(line)));
  const google = new URL(result.googleUrl);
  assert.equal(google.origin, 'https://calendar.google.com');
  assert.equal(google.pathname, '/calendar/render');
  assert.equal(google.searchParams.get('action'), 'TEMPLATE');
  assert.equal(google.searchParams.get('ctz'), 'Asia/Taipei');
  assert.equal(google.searchParams.get('text'), activity.title.replace(/\r\n?/g, '\n'));
  const detailUrl = activity.kind === 'academic' ? activity.sourceUrl : `https://cguaisa.github.io/events/#${encodeURIComponent(activity.id)}`;
  assert(google.searchParams.get('details').includes(detailUrl));
  assert(lines.includes(`URL:${detailUrl}`));
  return { ...result, google, lines, unfolded };
}

// These source activities are already in the past and registration has closed.
// They still export as historical records; the helper never checks today's date.
const firstLecture = parseExport(aiNewsFirstEvent);
assert.equal(firstLecture.filename, 'ai-news-1-115-1.ics');
assert.equal(firstLecture.google.searchParams.get('dates'), '20260918T041000Z/20260918T050000Z');
assert(firstLecture.lines.includes('SUMMARY:AI News（1）'));
assert(firstLecture.lines.includes('UID:ai-news-1-115-1@cguaisa.github.io'));
assert(firstLecture.lines.includes('URL:https://cguaisa.github.io/events/#ai-news-1-115-1'));

const ai = parseExport(aiNewsEvent);
assert.equal(ai.filename, 'ai-news-3-115-1.ics');
assert(ai.lines.includes('UID:ai-news-2-115-1@cguaisa.github.io'), 'The original calendar UID should remain stable');
assert(ai.lines.includes('URL:https://cguaisa.github.io/events/#ai-news-3-115-1'));
assert.equal(ai.google.searchParams.get('dates'), '20261116T041000Z/20261116T050000Z');
assert.equal(ai.google.searchParams.get('location'), aiNewsEvent.venue);
assert(ai.lines.includes('DTSTART:20261116T041000Z'));
assert(ai.lines.includes('DTEND:20261116T050000Z'));
assert(ai.lines.includes(`SUMMARY:${aiNewsEvent.title}`));
assert(ai.unfolded.includes(`LOCATION:${aiNewsEvent.venue}`));
assert.deepEqual(buildCalendarExport(aiNewsEvent), buildCalendarExport(aiNewsEvent), 'Export must be deterministic');

const gathering = parseExport(gatheringRegistrationEvent);
assert.equal(gathering.google.searchParams.get('dates'), '20261118T103000Z/20261118T103000Z');
assert.equal(gathering.google.searchParams.get('location'), gatheringRegistrationEvent.venue);
assert(gathering.lines.includes('DTSTART:20261118T103000Z'));
assert(!gathering.lines.some((line) => /^(DTEND|DURATION)[;:]/.test(line)), 'Do not invent a gathering end time or duration');
assert(gathering.google.searchParams.get('details').includes('公告未提供結束時間'));
assert(gathering.unfolded.includes('公告未提供結束時間'));

assert.equal(buildCalendarExport(gatheringEvent), null, 'Interest surveys are not calendar activities');
assert.equal(buildCalendarExport(tripEvent), null, 'Cancelled trip must not export');
assert.equal(buildCalendarExport({ ...aiNewsEvent, status: 'cancelled' }), null);
assert.equal(buildCalendarExport({ ...gatheringRegistrationEvent, status: 'cancelled' }), null);

// A future confirmed trip with no precise end time uses date-only inclusive days.
const scheduledTrip = parseExport({ ...tripEvent, status: 'scheduled' });
assert.equal(scheduledTrip.google.searchParams.get('dates'), '20261122/20261124');
assert(scheduledTrip.lines.includes('DTSTART;VALUE=DATE:20261122'));
assert(scheduledTrip.lines.includes('DTEND;VALUE=DATE:20261124'));
assert.equal(scheduledTrip.google.searchParams.get('location'), tripEvent.meeting.place);
const yearBoundary = parseExport({ ...tripEvent, status: 'scheduled', startDate: '2026-12-31', endDate: '2027-01-02' });
assert(yearBoundary.lines.includes('DTEND;VALUE=DATE:20270103'));

// Midnight Taipei is the previous UTC date, regardless of the host timezone.
const midnight = parseExport({ ...aiNewsEvent, startDate: '2027-01-01', endDate: '2027-01-01', startTime: '00:10', endTime: '01:00' });
assert(midnight.lines.includes('DTSTART:20261231T161000Z'));
assert(midnight.lines.includes('DTEND:20261231T170000Z'));
const overnight = parseExport({ ...aiNewsEvent, startDate: '2026-12-31', endDate: '2027-01-01', startTime: '23:10', endTime: '00:10' });
assert(overnight.lines.includes('DTSTART:20261231T151000Z'));
assert(overnight.lines.includes('DTEND:20261231T161000Z'));

const specialText = {
  ...aiNewsEvent,
  id: '測試/場次:二',
  title: '中文🌏標題,分號;斜線\\\r\n下一行',
  venue: '校園,十樓;公共區\\入口\r南側',
  introduction: `${'測試中文🌏'.repeat(50)}\nBEGIN:VEVENT\r\nSUMMARY:不是新活動`,
};
const special = parseExport(specialText);
assert.equal(special.filename, '測試-場次-二.ics');
assert(special.lines.includes('SUMMARY:中文🌏標題\\,分號\\;斜線\\\\\\n下一行'));
assert(special.lines.includes('LOCATION:校園\\,十樓\\;公共區\\\\入口\\n南側'));
assert(special.unfolded.includes('\\nBEGIN:VEVENT\\nSUMMARY:不是新活動'));
assert(special.ics.includes('\r\n '), 'Long Unicode content needs folded lines');
assert(!special.ics.includes('\uFFFD'), 'Folding must preserve valid Unicode');

for (const change of [
  { startDate: '2026-02-30' }, { endDate: '2026-02-30' },
  { startDate: '2027-01-01', endDate: '2026-12-31' },
  { verifiedOn: 'not-a-date' }, { startTime: '24:00' }, { endTime: '12:60' },
  { startTime: '13:00', endTime: '12:00' }, { startTime: '12:00', endTime: '12:00' },
  { title: ' ' }, { id: '' },
]) {
  assert.equal(buildCalendarExport({ ...aiNewsEvent, ...change }), null, `Invalid data should not export: ${JSON.stringify(change)}`);
}
assert.equal(buildCalendarExport({ ...gatheringRegistrationEvent, time: '18:99' }), null);
assert.equal(buildCalendarExport({ ...tripEvent, status: 'scheduled', endDate: '9999-12-31' }), null);

// 115-2 old-student registration notice: ROC year 116 is Gregorian year 2027.
const academicSource = 'https://www.cgu.edu.tw/academic/Contents?nodeId=10845';
assert.equal(academicDates.length, 6, 'Reviewed academic milestone count changed');
assert.equal(new Set(academicDates.map(({ id }) => id)).size, academicDates.length, 'Academic ids must be unique');
assert.deepEqual(academicDates.map(({ id, title, startDate, endDate, startTime, endTime, dateLabel }) => [
  id, title, startDate, endDate, startTime, endTime, dateLabel,
]), [
  ['tuition-opens-115-2', '學雜費開始繳費', '2027-01-12', '2027-01-12', undefined, undefined, '1/12'],
  ['tuition-deadline-115-2', '學雜費繳費截止', '2027-02-12', '2027-02-12', undefined, undefined, '2/12'],
  ['course-preselection-115-2', '全校網路預選', '2027-01-28', '2027-01-31', '09:00', '17:00', '1/28 09:00–1/31 17:00'],
  ['semester-start-115-2', '開學', '2027-02-15', '2027-02-15', undefined, undefined, '2/15'],
  ['course-add-drop-115-2', '網路加退選', '2027-02-15', '2027-02-26', '09:00', '23:59', '2/15 09:00–2/26 23:59'],
  ['flow-add-course-115-2', '第三週 FLOW 加選', '2027-03-01', '2027-03-05', '00:00', '23:59', '3/1 00:00–3/5 23:59'],
]);

const expectedAcademicDates = new Map([
  ['tuition-opens-115-2', '20270112/20270113'],
  ['tuition-deadline-115-2', '20270212/20270213'],
  ['course-preselection-115-2', '20270128T010000Z/20270131T090000Z'],
  ['semester-start-115-2', '20270215/20270216'],
  ['course-add-drop-115-2', '20270215T010000Z/20270226T155900Z'],
  ['flow-add-course-115-2', '20270228T160000Z/20270305T155900Z'],
]);
for (const milestone of academicDates) {
  assert.equal(milestone.kind, 'academic');
  assert.equal(milestone.term, '115-2');
  assert.equal(milestone.sourceUrl, academicSource);
  assert.equal(milestone.verifiedOn, '2026-12-29');
  assert(!milestone.dateLabel.includes('2027'), 'Compact display labels must not repeat the year');
  const exported = parseExport(milestone);
  const dates = expectedAcademicDates.get(milestone.id);
  const [start, end] = dates.split('/');
  assert.equal(exported.google.searchParams.get('dates'), dates);
  assert.equal(exported.google.searchParams.get('location'), '', 'Do not invent a campus location for online tasks');
  assert.equal(exported.filename, `${milestone.id}.ics`);
  assert(exported.lines.includes(`SUMMARY:${milestone.title}`));
  assert(exported.google.searchParams.get('details').includes('校務資訊'));
  assert(!exported.google.searchParams.get('details').includes('已完成報名'), 'Academic tasks are not event registration');
  assert(exported.lines.includes(`DTSTART${milestone.startTime ? '' : ';VALUE=DATE'}:${start}`));
  assert(exported.lines.includes(`DTEND${milestone.endTime ? '' : ';VALUE=DATE'}:${end}`));
  assert.deepEqual(buildCalendarExport(milestone), buildCalendarExport(milestone), 'Academic export must be deterministic');
}

const academicAllDay = academicDates.find(({ id }) => id === 'semester-start-115-2');
const academicTimed = academicDates.find(({ id }) => id === 'course-add-drop-115-2');
const academicMultipleDays = parseExport({ ...academicAllDay, endDate: '2027-02-17' });
assert(academicMultipleDays.lines.includes('DTEND;VALUE=DATE:20270218'), 'All-day DTEND excludes the day after the inclusive source end date');
const academicCrossingYear = parseExport({ ...academicAllDay, startDate: '2027-12-31', endDate: '2028-01-02' });
assert(academicCrossingYear.lines.includes('DTEND;VALUE=DATE:20280103'));
for (const change of [
  { startDate: '2027-02-29' }, { endDate: '2027-02-29' },
  { startDate: '2027-03-01', endDate: '2027-02-28' },
  { verifiedOn: 'not-a-date' }, { id: ' ' }, { title: ' ' },
  { sourceUrl: 'not-a-url' }, { sourceUrl: 'javascript:alert(1)' },
  { sourceUrl: `${academicSource}\r\nBEGIN:VEVENT` },
  { endDate: '9999-12-31' }, { startTime: '09:00' }, { endTime: '17:00' },
]) {
  assert.equal(buildCalendarExport({ ...academicAllDay, ...change }), null, `Invalid academic task should not export: ${JSON.stringify(change)}`);
}
for (const change of [
  { startTime: '24:00' }, { endTime: '23:60' }, { startTime: '' },
  { startDate: '2027-02-26', startTime: '23:59', endTime: '23:59' },
  { startDate: '2027-02-26', startTime: '23:59', endTime: '09:00' },
]) {
  assert.equal(buildCalendarExport({ ...academicTimed, ...change }), null, `Invalid academic time should not export: ${JSON.stringify(change)}`);
}

console.log('Calendar export: activity and academic dates, Taipei time, Google drafts, ICS escaping/folding and eligibility — OK');
