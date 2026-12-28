import assert from 'node:assert/strict';
import { academicDates } from '../src/data/academicDates.ts';
import { departmentNews } from '../src/data/departmentNews.ts';
import {
  activities,
  activityById,
  activityHref,
  activitiesInMonth,
  activitiesOnDate,
  calendarItems,
  activityEndsAt,
  activityDirectory,
  activityStatus,
  currentAnnouncements,
  isArchived,
  nextActivityUpdate,
  taipeiDateKey,
  aiNewsEvent,
  aiNewsFirstEvent,
  aiNewsHref,
  gatheringEvent,
  gatheringHref,
  gatheringRegistrationEvent,
  gatheringRegistrationHref,
  registrationDeadlinePassed,
  tripEvent,
} from '../src/data/events.ts';

const ids = new Set();
const isDateKey = (value) => typeof value === 'string'
  && /^\d{4}-\d{2}-\d{2}$/.test(value)
  && Number.isFinite(Date.parse(`${value}T00:00:00Z`))
  && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;

const newsIds = new Set();
for (const [index, item] of departmentNews.entries()) {
  const link = new URL(item.href);
  assert.equal(link.origin, 'https://www.cgu.edu.tw');
  assert.match(link.pathname, /^\/ai\/Subject\/Detail\/\d+$/);
  assert(!newsIds.has(link.pathname), `Duplicate department article: ${link.pathname}`);
  newsIds.add(link.pathname);
  assert(item.title.trim() && isDateKey(item.publishedOn), 'News must have a title and publication date');
  if (index) assert(departmentNews[index - 1].publishedOn >= item.publishedOn, 'List the newest articles first');
}

for (const activity of activities) {
  assert(activity.id && !ids.has(activity.id), 'Missing or duplicate activity id');
  ids.add(activity.id);
  assert(['trip', 'gathering', 'gathering-registration', 'ai-news'].includes(activity.kind), 'Invalid activity kind');
  assert(['scheduled', 'cancelled'].includes(activity.status), 'Invalid activity status');
  assert(/^\d{3}-[12]$/.test(activity.term), 'Invalid academic term');
  for (const key of ['title', 'dateLabel']) {
    assert(typeof activity[key] === 'string' && activity[key].trim(), `Missing ${key}`);
  }
  assert(isDateKey(activity.startDate) && isDateKey(activity.endDate), 'Invalid activity dates');
  assert(activity.startDate <= activity.endDate, 'Activity dates reversed');
  assert(isDateKey(activity.verifiedOn), 'Missing verification date');
  assert(new URL(activity.formUrl).origin === 'https://forms.gle', 'Unexpected form URL');

  if (activity.kind === 'ai-news') {
    assert(['open', 'closed'].includes(activity.registrationStatus), 'Invalid AI News registration status');
    assert(/^\d{2}:\d{2}$/.test(activity.startTime) && /^\d{2}:\d{2}$/.test(activity.endTime), 'Invalid AI News time');
    assert(activity.startTime < activity.endTime, 'AI News must end after it starts');
    for (const key of ['subtitle', 'weekdayLabel', 'speaker', 'venue', 'feeLabel', 'mealNote', 'capacityNote', 'introduction']) {
      assert(typeof activity[key] === 'string' && activity[key].trim(), `Missing AI News ${key}`);
    }
    if (activity.audienceNote !== undefined) assert(activity.audienceNote.trim());
    continue;
  }

  if (activity.kind === 'gathering-registration') {
    assert(/^\d{2}:\d{2}$/.test(activity.time), 'Invalid registration event time');
    assert(activity.weekdayLabel.trim() && activity.venue.trim(), 'Missing registration event details');
    assert.equal(new URL(activity.mapUrl).origin, 'https://share.google', 'Unexpected venue link');
    assert.equal(activity.formPurpose, 'registration', 'Formal gathering form must be registration');
    assert(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+08:00$/.test(activity.registrationClosesAt), 'Registration deadline must explicitly use Taipei time');
    assert(Number.isFinite(Date.parse(activity.registrationClosesAt)), 'Invalid gathering deadline');
    assert(activity.deadlineLabel.trim() && activity.introduction.trim() && activity.advisorRule.trim(), 'Missing formal announcement details');
    assert.equal(activity.subsidyOptions.length, 4, 'All four subsidy eligibility cases must be present');
    for (const option of activity.subsidyOptions) {
      assert(Number.isInteger(option.amount) && option.amount >= 0, 'Invalid subsidy amount');
      assert.equal(typeof option.mentee, 'boolean');
      assert.equal(typeof option.paidFee, 'boolean');
      assert.equal(typeof option.isMaximum, 'boolean');
      assert(option.detail.trim(), 'Missing subsidy detail');
    }
    assert.equal(activity.rules.length, 3, 'All dining and payment rules must be present');
    for (const rule of activity.rules) assert(rule.title.trim() && rule.description.trim(), 'Missing dining rule');
    continue;
  }

  if (activity.kind === 'gathering') {
    assert(/^\d{2}:\d{2}$/.test(activity.time), 'Invalid gathering time');
    assert(activity.weekdayLabel.trim() && activity.venue.trim(), 'Missing gathering details');
    assert(Number.isInteger(activity.subsidy.amount) && activity.subsidy.amount >= 0, 'Invalid subsidy');
    assert(activity.subsidy.eligibility.trim(), 'Missing subsidy eligibility');
    assert.equal(activity.formPurpose, 'interest-survey', 'Gathering form must be an interest survey');
    assert(activity.surveyNotice.trim(), 'Missing interest survey notice');
    continue;
  }

  for (const key of ['deadlineLabel', 'capacityNote', 'formationNote', 'refundNote']) {
    assert(typeof activity[key] === 'string' && activity[key].trim(), `Missing ${key}`);
  }
  assert(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+08:00$/.test(activity.registrationClosesAt), 'Deadline must explicitly use Taipei time');
  assert(Number.isFinite(Date.parse(activity.registrationClosesAt)), 'Invalid registration deadline');
  assert(activity.meeting.place.trim() && activity.meeting.time.trim(), 'Missing meeting details');
  assert(Array.isArray(activity.fees) && activity.fees.length, 'Missing fees');
  for (const fee of activity.fees) {
    assert(fee.label.trim() && Number.isInteger(fee.amount) && fee.amount >= 0, 'Invalid fee');
  }
  assert(Array.isArray(activity.schedule) && activity.schedule.length, 'Missing schedule');
  for (const day of activity.schedule) {
    assert(day.title.trim() && /^\d{1,2}\/\d{1,2}$/.test(day.dateLabel), 'Invalid schedule day');
    assert(Array.isArray(day.items) && day.items.length, 'Empty schedule day');
    for (const item of day.items) assert(item.time.trim() && item.title.trim(), 'Missing itinerary time or title');
  }
}

assert.deepEqual(activities, [aiNewsEvent, gatheringRegistrationEvent, gatheringEvent, tripEvent, aiNewsFirstEvent]);
assert.equal(activityById('ai-news-1-115-1'), aiNewsFirstEvent);
assert.equal(aiNewsFirstEvent.title, 'AI News（1）');
assert.equal(aiNewsFirstEvent.subtitle, '機器人運動會 × AI 最新發展趨勢');
assert.equal(aiNewsFirstEvent.sourceUrl, 'https://www.cgu.edu.tw/ai/Subject/Detail/84158?nodeId=14743');
assert.equal(aiNewsFirstEvent.speaker, '楊智淵助理教授');
assert.equal(aiNewsFirstEvent.venue, '管理學院 10 樓公共空間');
assert.equal(aiNewsFirstEvent.registrationStatus, 'closed');
assert.equal(aiNewsFirstEvent.dateLabel, '9/18（五）12:10–13:00');
assert.equal(activityStatus(aiNewsFirstEvent, new Date('2026-09-18T13:00:00+08:00')), '已結束');
assert.deepEqual(activitiesOnDate('2026-09-14'), [], 'The announcement date is not the event date');
assert.deepEqual(activitiesOnDate('2026-09-18'), [aiNewsFirstEvent]);
assert.deepEqual(activitiesInMonth(2026, 8), [aiNewsFirstEvent]);
assert.equal(aiNewsHref, '/events/#ai-news-3-115-1');
assert.equal(activityById('ai-news-3-115-1'), aiNewsEvent);
assert.equal(activityById('ai-news-2-115-1'), aiNewsEvent, 'Previously shared links should open the corrected lecture');
assert(!ids.has('ai-news-2-115-1'), 'The old number must not create a second activity');
assert.deepEqual(aiNewsEvent, {
  kind: 'ai-news',
  registrationStatus: 'closed',
  id: 'ai-news-3-115-1',
  previousId: 'ai-news-2-115-1',
  status: 'scheduled',
  term: '115-1',
  title: 'AI News（3）',
  subtitle: '掌握 AI 最新趨勢',
  startDate: '2026-11-16',
  endDate: '2026-11-16',
  dateLabel: '11/16（一）12:10–13:00',
  weekdayLabel: '一',
  startTime: '12:10',
  endTime: '13:00',
  speaker: '蔡承恩講師',
  venue: '管理學院 10 樓公共空間',
  feeLabel: '完全免費',
  mealNote: '現場提供便當',
  capacityNote: '名額有限，額滿即停止報名。',
  introduction: '邀請蔡承恩講師，輕鬆聊聊近期 AI 領域值得關注的新消息、新技術與未來趨勢，從技術突破到產業應用，一起了解 AI 的新發展。',
  audienceNote: '無論是否具備 AI 專業背景，都歡迎一起交流。',
  formUrl: 'https://forms.gle/hf5iPghEAsf4KPEz6',
  verifiedOn: '2026-12-29',
}, 'AI News must match the supplied announcement and registration status update');
assert.equal(new Date(`${aiNewsEvent.startDate}T00:00:00Z`).getUTCDay(), 1, 'AI News 11/16 must be Monday');
for (const key of ['deadlineLabel', 'registrationClosesAt', 'capacity', 'capacityCount', 'address']) {
  assert.equal(Object.hasOwn(aiNewsEvent, key), false, `AI News must not invent ${key}`);
}
assert.equal(activityHref, '/events/#trip-115-1');
assert.equal(gatheringHref, '/events/#gathering-115-1');
assert.equal(gatheringRegistrationHref, '/events/#gathering-registration-115-1');
assert.deepEqual(gatheringEvent, {
  kind: 'gathering',
  id: 'gathering-115-1',
  status: 'scheduled',
  term: '115-1',
  title: '大家聚',
  startDate: '2026-11-18',
  endDate: '2026-11-18',
  dateLabel: '11/18（三）18:30',
  time: '18:30',
  weekdayLabel: '三',
  venue: '聚 日式鍋物',
  subsidy: { amount: 200, eligibility: '已繳交系學會費的同學' },
  formPurpose: 'interest-survey',
  supersededBy: gatheringRegistrationEvent.id,
  surveyNotice: '本表單僅供參與意願調查，並非正式報名。後續將再公布正式報名資訊。',
  formUrl: 'https://forms.gle/BZJKAeYBpPhHPmYj9',
  verifiedOn: '2026-10-25',
  calendarVisible: false,
}, 'Gathering must match the supplied announcement without invented details');
assert.equal(new Date(`${gatheringEvent.startDate}T00:00:00Z`).getUTCDay(), 3, '11/18 must be Wednesday');
for (const key of ['fees', 'deadlineLabel', 'registrationClosesAt', 'address', 'capacityNote']) {
  assert.equal(Object.hasOwn(gatheringEvent, key), false, `Gathering must not invent ${key}`);
}
assert.deepEqual(gatheringRegistrationEvent, {
  kind: 'gathering-registration',
  id: 'gathering-registration-115-1',
  status: 'scheduled',
  term: '115-1',
  title: '大家聚 × Renata 老師導生家聚',
  startDate: '2026-11-18',
  endDate: '2026-11-18',
  dateLabel: '11/18（三）18:30',
  time: '18:30',
  weekdayLabel: '三',
  venue: '聚 日式鍋物 林口文化店',
  mapUrl: 'https://share.google/ywTCbH7GbDsL6GPTg',
  formPurpose: 'registration',
  deadlineLabel: '2026/11/06（五）23:59',
  registrationClosesAt: '2026-11-07T00:00:00+08:00',
  introduction: '本學期系上大家聚將與 Renata 老師導生家聚合併辦理，歡迎大家一起聚餐交流！',
  advisorRule: '學號純數字除以 4 餘數為 3 者，即為 Renata 老師導生。',
  advisorExamples: ['03', '07', '11', '15'],
  subsidyOptions: [
    { id: 'mentee-paid', mentee: true, paidFee: true, amount: 600, isMaximum: true, detail: '導生費 400 元＋系學會現金 200 元' },
    { id: 'mentee-unpaid', mentee: true, paidFee: false, amount: 400, isMaximum: true, detail: '導生費 400 元' },
    { id: 'non-mentee-paid', mentee: false, paidFee: true, amount: 200, isMaximum: false, detail: '現場發放現金' },
    { id: 'non-mentee-unpaid', mentee: false, paidFee: false, amount: 0, isMaximum: false, detail: '自費參加' },
  ],
  rules: [
    { title: '系學會補助（200 元）', description: '活動當天報到時現場發放現金。若實際餐費未達補助總額，剩餘現金可自行保留，無須退回。' },
    { title: '自付差額', description: '現場個人各自點餐付款，若金額超過補助總額，超出部分由個人負擔。' },
    { title: '出席規範', description: '名額以表單登記為準，當天需本人到場簽到領取，未到者視同放棄，不得代領。' },
  ],
  formUrl: 'https://forms.gle/XcFL4tUAgPeXkHqA7',
  verifiedOn: '2026-10-30',
}, 'Formal gathering must match the president-approved final announcement');
assert.notEqual(gatheringRegistrationEvent.id, gatheringEvent.id, 'Survey and registration must retain distinct anchors');
assert.notEqual(gatheringRegistrationEvent.formUrl, gatheringEvent.formUrl, 'The original interest survey must not be overwritten');
assert.equal(new Date(`${gatheringRegistrationEvent.startDate}T00:00:00Z`).getUTCDay(), 3, 'The event must be Wednesday');
assert.equal(new Date('2026-11-06T00:00:00Z').getUTCDay(), 5, 'The deadline must be Friday');
for (const example of gatheringRegistrationEvent.advisorExamples) assert.equal(Number(example) % 4, 3, 'Advisor examples must have remainder 3');
assert.equal(tripEvent.kind, 'trip');
assert.equal(tripEvent.id, 'trip-115-1');
assert.equal(tripEvent.status, 'cancelled');
assert.equal(tripEvent.term, '115-1');
assert.equal(tripEvent.title, '系遊');
assert.equal(tripEvent.startDate, '2026-11-22');
assert.equal(tripEvent.endDate, '2026-11-23');
assert.equal(tripEvent.dateLabel, '11/22–11/23');
assert.equal(tripEvent.deadlineLabel, '10/12 23:59');
assert.equal(tripEvent.registrationClosesAt, '2026-10-13T00:00:00+08:00');
assert.equal(tripEvent.formUrl, 'https://forms.gle/S3CEzqRTzNvT9TZt5');
assert.equal(tripEvent.verifiedOn, '2026-10-10');
assert.deepEqual(tripEvent.meeting, { place: '文物館外', time: '9:30–10:00' });
assert.deepEqual(tripEvent.fees, [{ label: '已繳系費', amount: 2500 }, { label: '未繳系費', amount: 3000 }]);
assert.equal(tripEvent.capacityNote, '限 30 人，額滿提前截止。');
assert.equal(tripEvent.formationNote, '報名人數超過 20 人才能成團。');
assert.equal(tripEvent.refundNote, '除重大傷病或喪假，其餘不予退款。');
assert.deepEqual(tripEvent.schedule.map((day) => [day.title, day.dateLabel, day.items.map((item) => [item.time, item.title])]), [
  ['第一天', '11/22', [
    ['9:30–10:00', '集合、簽到、點名'], ['10:00–12:00', '出發'], ['12:00–13:30', '午餐'],
    ['13:30–14:10', '前往空氣島彈跳工廠'], ['14:10–16:00', '空氣島彈跳工廠'],
    ['16:00–17:00', '前往民宿'], ['17:00–17:30', '民宿 Check in'], ['17:30–18:20', '中場休息'],
    ['18:20–20:30', '烤肉'], ['20:30 後', '自由活動'],
  ]],
  ['第二天', '11/23', [
    ['8:00–9:00', '早餐'], ['9:00–9:45', '收行李'], ['9:45–10:00', '退房、上車點名'],
    ['10:00–10:40', '前往傳藝園區'], ['10:40–15:00', '宜蘭傳藝園區'],
    ['15:00–15:20', '集合、點名、上車'], ['15:20–17:20', '回學校解散'],
  ]],
]);

assert.deepEqual(activitiesOnDate('2026-11-18'), [gatheringRegistrationEvent], 'Only the formal event must appear on its announced date');
assert.deepEqual(activitiesOnDate('2026-11-16'), [aiNewsEvent], 'AI News must appear on its announced date');
assert.deepEqual(activitiesOnDate('2026-11-15'), [], 'AI News must not start a day early');
assert.deepEqual(activitiesOnDate('2026-11-17'), [], 'Gathering must not start a day early');
assert.deepEqual(activitiesOnDate('2026-11-19'), [], 'Gathering must not continue the next day');
assert.deepEqual(activitiesOnDate('2026-11-22'), [], 'Cancelled trip must not appear on its first date');
assert.deepEqual(activitiesOnDate('2026-11-23'), [], 'Cancelled trip must not appear on its last date');
for (const dateKey of ['2026-11-21', '2026-11-24', '2026-10-12', '2025-11-22', '2027-11-22', '2026-02-30', '2026-11-22T00:00:00Z', 'invalid']) {
  assert.deepEqual(activitiesOnDate(dateKey), [], `Unexpected activity on ${dateKey}`);
}
assert.deepEqual(activitiesInMonth(2026, 10), [aiNewsEvent, gatheringRegistrationEvent], 'November must include AI News and formal gathering without duplicating the preserved survey');
for (const [year, monthIndex] of [[2026, 9], [2026, 11], [2025, 10], [2027, 10], [2026, -1], [2026, 12], [2026, 10.5], [NaN, 10]]) {
  assert.deepEqual(activitiesInMonth(year, monthIndex), [], `Unexpected activity in ${year}/${monthIndex + 1}`);
}

// Taipei 10/12 20:00 equals 10/12 12:00 UTC, not UTC midnight.
assert.equal(registrationDeadlinePassed(tripEvent, new Date('2026-10-12T12:00:00Z')), false);
assert.equal(registrationDeadlinePassed(tripEvent, new Date('2026-10-12T20:00:00+08:00')), false);
assert.equal(registrationDeadlinePassed(tripEvent, new Date('2026-10-12T23:59:00+08:00')), false);
assert.equal(registrationDeadlinePassed(tripEvent, new Date('2026-10-12T23:59:59.999+08:00')), false);
assert.equal(registrationDeadlinePassed(tripEvent, new Date('2026-10-12T15:59:59.999Z')), false);
assert.equal(registrationDeadlinePassed(tripEvent, new Date('2026-10-13T00:00:00+08:00')), true);
assert.equal(registrationDeadlinePassed(tripEvent, new Date('2026-10-12T16:00:00Z')), true);
assert.equal(registrationDeadlinePassed(tripEvent, new Date('2026-10-13T00:00:00.001+08:00')), true);

// The final gathering deadline includes the full Taipei 11/06 23:59 minute.
for (const timestamp of ['2026-10-30T12:00:00+08:00', '2026-11-06T00:00:00+08:00', '2026-11-06T23:59:00+08:00', '2026-11-06T23:59:59.999+08:00', '2026-11-06T15:59:59.999Z']) {
  assert.equal(registrationDeadlinePassed(gatheringRegistrationEvent, new Date(timestamp)), false, `Registration closed too early at ${timestamp}`);
}
for (const timestamp of ['2026-11-07T00:00:00+08:00', '2026-11-07T00:00:00.001+08:00', '2026-11-06T16:00:00Z']) {
  assert.equal(registrationDeadlinePassed(gatheringRegistrationEvent, new Date(timestamp)), true, `Registration remained open at ${timestamp}`);
}

// Closing registration does not end an activity. Superseded and cancelled records
// stay accessible in the archive, but never duplicate a scheduled calendar entry.
const beforeLectureEnd = new Date('2026-11-16T12:59:59.999+08:00');
const lectureEnd = new Date('2026-11-16T05:00:00Z');
const dinnerEnd = new Date('2026-11-18T16:00:00Z');
const december = new Date('2026-12-15T00:00:00+08:00');
assert.deepEqual(activityDirectory(beforeLectureEnd).upcoming, [aiNewsEvent, gatheringRegistrationEvent]);
assert.equal(activityStatus(aiNewsEvent, beforeLectureEnd), '表單已關閉');
assert.equal(nextActivityUpdate(beforeLectureEnd), lectureEnd.getTime());
assert.deepEqual(activityDirectory(lectureEnd).upcoming, [gatheringRegistrationEvent]);
assert.equal(activityStatus(aiNewsEvent, lectureEnd), '已結束');
assert.equal(activityStatus(gatheringRegistrationEvent, lectureEnd), '報名已截止');
assert.equal(activityStatus(gatheringEvent, lectureEnd), '前期意願調查');
assert.equal(activityStatus(tripEvent, december), '已取消');
assert.equal(taipeiDateKey(new Date(dinnerEnd.getTime() - 1)), '2026-11-18');
assert.equal(taipeiDateKey(dinnerEnd), '2026-11-19');
assert(!isArchived(gatheringRegistrationEvent, new Date(dinnerEnd.getTime() - 1)));
assert(isArchived(gatheringRegistrationEvent, dinnerEnd));
assert.deepEqual(currentAnnouncements(dinnerEnd), [tripEvent]);
assert.deepEqual(currentAnnouncements(december), []);
assert.deepEqual(activityDirectory(december).upcoming, []);
assert.deepEqual(activityDirectory(december).archive, [tripEvent, gatheringRegistrationEvent, gatheringEvent, aiNewsEvent, aiNewsFirstEvent]);
assert.equal(nextActivityUpdate(december), Date.parse('2026-12-15T16:00:00Z'));
assert.equal(nextActivityUpdate(new Date('2026-11-06T23:59:59+08:00')), Date.parse(gatheringRegistrationEvent.registrationClosesAt));

// Temporary scheduled fixtures keep normal calendar coverage separate from the cancelled trip.
const scheduledTrip = { ...tripEvent, id: 'scheduled-date-test-only', status: 'scheduled' };
const crossingMonth = { ...scheduledTrip, id: 'month-test-only', startDate: '2026-10-31', endDate: '2026-11-02' };
const crossingYear = { ...scheduledTrip, id: 'year-test-only', startDate: '2026-12-31', endDate: '2027-01-02' };
const cancelledCrossingMonth = { ...tripEvent, id: 'cancelled-month-test-only', startDate: '2027-02-28', endDate: '2027-03-02' };
const reviewedActivityCount = activities.length;
activities.push(scheduledTrip, crossingMonth, crossingYear, cancelledCrossingMonth);
try {
  assert.deepEqual(activitiesOnDate('2026-11-22'), [scheduledTrip]);
  assert.deepEqual(activitiesOnDate('2026-11-23'), [scheduledTrip]);
  assert.deepEqual(activitiesOnDate('2026-11-21'), []);
  assert.deepEqual(activitiesOnDate('2026-11-24'), []);
  assert.deepEqual(activitiesInMonth(2026, 9), [crossingMonth]);
  assert.deepEqual(activitiesInMonth(2026, 10), [aiNewsEvent, gatheringRegistrationEvent, scheduledTrip, crossingMonth]);
  for (const dateKey of ['2026-10-31', '2026-11-01', '2026-11-02']) {
    assert.deepEqual(activitiesOnDate(dateKey), [crossingMonth]);
  }
  assert.deepEqual(activitiesOnDate('2026-11-03'), []);
  assert.deepEqual(activitiesInMonth(2026, 11), [crossingYear]);
  assert.deepEqual(activitiesInMonth(2027, 0), [crossingYear]);
  assert.deepEqual(activitiesOnDate('2026-12-31'), [crossingYear]);
  assert.deepEqual(activitiesOnDate('2027-01-01'), [crossingYear]);
  assert.deepEqual(activitiesOnDate('2027-01-02'), [crossingYear]);
  assert.deepEqual(activitiesOnDate('2027-01-03'), []);
  assert.deepEqual(activitiesInMonth(2027, 1), []);
  assert.deepEqual(activitiesInMonth(2027, 2), []);
  for (const dateKey of ['2027-02-28', '2027-03-01', '2027-03-02']) {
    assert.deepEqual(activitiesOnDate(dateKey), [], `Cancelled fixture must not appear on ${dateKey}`);
  }
} finally {
  activities.splice(reviewedActivityCount);
}

const all = calendarItems(academicDates, 'all');
const academic = calendarItems(academicDates, 'academic');
const association = calendarItems(academicDates, 'association');
assert.deepEqual(association, [aiNewsEvent, gatheringRegistrationEvent, aiNewsFirstEvent]);
assert.deepEqual(academic, academicDates);
assert.equal(new Set(all.map(({ id }) => id)).size, association.length + academic.length);
assert.deepEqual(activitiesInMonth(2026, 8, all), [aiNewsFirstEvent]);
assert.deepEqual(activitiesInMonth(2026, 10, all), [aiNewsEvent, gatheringRegistrationEvent]);
assert.deepEqual(activitiesInMonth(2026, 10, academic), []);
assert.deepEqual(activitiesInMonth(2027, 1, association), []);
const february = activitiesInMonth(2027, 1, all);
assert.deepEqual(february, activitiesInMonth(2027, 1, academic));
assert.equal(february.length, 3);
assert.equal(nextActivityUpdate(new Date('2027-01-31T16:45:00+08:00'), academicDates),
  Date.parse('2027-01-31T17:00:00+08:00'), 'Preselection should close at the announced time');
assert.equal(activityEndsAt(february.find((item) => item.id === 'semester-start-115-2')),
  Date.parse('2027-02-16T00:00:00+08:00'), 'All-day notices should last through the last day');
assert.deepEqual(activitiesOnDate('2027-02-15', february).map(({ id }) => id),
  ['semester-start-115-2', 'course-add-drop-115-2']);
for (const [date, count] of [
  ['2027-01-27', 0], ['2027-01-28', 1], ['2027-01-31', 1], ['2027-02-01', 0],
  ['2027-02-14', 0], ['2027-02-16', 1], ['2027-02-26', 1], ['2027-02-27', 0],
  ['2027-03-01', 1], ['2027-03-05', 1], ['2027-03-06', 0],
]) {
  assert.equal(activitiesOnDate(date, all).length, count, date);
}
console.log('AI News facts, preserved survey, formal registration subsidies, calendar filters, overlapping dates and Taipei deadlines — OK');
