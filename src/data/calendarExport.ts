import type { Activity } from './events';
import type { AcademicDate } from './academicDates';

export type CalendarExport = {
  googleUrl: string;
  ics: string;
  filename: string;
};

const SITE_ORIGIN = 'https://cguaisa.github.io';
const TIME_ZONE = 'Asia/Taipei';
const encoder = new TextEncoder();

function isDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isTime(value: string): boolean {
  return /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function compactUtc(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function taipeiTime(date: string, time: string): string {
  // Explicit +08:00 keeps the result independent of the visitor's device zone.
  return compactUtc(new Date(`${date}T${time}:00+08:00`));
}

function allDayDates(startDate: string, endDate: string): { start: string; end: string; properties: string[] } | null {
  const start = startDate.replaceAll('-', '');
  const exclusiveEnd = new Date(`${endDate}T00:00:00Z`);
  exclusiveEnd.setUTCDate(exclusiveEnd.getUTCDate() + 1);
  if (exclusiveEnd.getUTCFullYear() > 9999) return null;
  const end = exclusiveEnd.toISOString().slice(0, 10).replaceAll('-', '');
  return { start, end, properties: [`DTSTART;VALUE=DATE:${start}`, `DTEND;VALUE=DATE:${end}`] };
}

function text(value: string): string {
  return value.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '');
}

function escapeText(value: string): string {
  return text(value).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
}

function foldLine(value: string): string {
  // RFC 5545 limits physical lines to 75 UTF-8 octets, not 75 JS characters.
  // Iterating code points also avoids splitting a Chinese character or emoji.
  const lines: string[] = [];
  let line = '';
  let bytes = 0;
  for (const character of value) {
    const length = encoder.encode(character).length;
    if (bytes + length > 75) {
      lines.push(line);
      line = ' ';
      bytes = 1;
    }
    line += character;
    bytes += length;
  }
  lines.push(line);
  return lines.join('\r\n');
}

/** Build editable calendar drafts; importing a draft never registers for an event. */
export function buildCalendarExport(activity: Activity | AcademicDate): CalendarExport | null {
  if (activity.kind !== 'academic' && (activity.status !== 'scheduled' || activity.kind === 'gathering')) return null;
  if (!activity.id.trim() || !activity.title.trim()
    || !isDateKey(activity.startDate) || !isDateKey(activity.endDate)
    || activity.endDate < activity.startDate || !isDateKey(activity.verifiedOn)) return null;

  const detailUrl = activity.kind === 'academic' ? activity.sourceUrl : `${SITE_ORIGIN}/events/#${encodeURIComponent(activity.id)}`;
  const description = [`${activity.kind === 'academic' ? '長庚大學校務資訊' : 'CGU AISA'} · ${activity.term}`];
  let start: string;
  let end: string;
  let location: string;
  let dateProperties: string[];

  if (activity.kind === 'academic') {
    try {
      if (new URL(activity.sourceUrl).protocol !== 'https:' || /[\r\n]/.test(activity.sourceUrl)) return null;
    } catch {
      return null;
    }
    // Academic deadlines supply either both announced times, or neither.
    // Reject partial time ranges rather than invent a missing boundary.
    if (activity.startTime !== undefined || activity.endTime !== undefined) {
      if (activity.startTime === undefined || activity.endTime === undefined
        || !isTime(activity.startTime) || !isTime(activity.endTime)) return null;
      start = taipeiTime(activity.startDate, activity.startTime);
      end = taipeiTime(activity.endDate, activity.endTime);
      if (end <= start) return null;
      dateProperties = [`DTSTART:${start}`, `DTEND:${end}`];
    } else {
      const dates = allDayDates(activity.startDate, activity.endDate);
      if (!dates) return null;
      ({ start, end, properties: dateProperties } = dates);
    }
    location = '';
    description.push('資料來源：長庚大學教務處公告', `核對日期：${activity.verifiedOn}`);
  } else if (activity.kind === 'ai-news') {
    if (!isTime(activity.startTime) || !isTime(activity.endTime)) return null;
    start = taipeiTime(activity.startDate, activity.startTime);
    end = taipeiTime(activity.endDate, activity.endTime);
    if (end <= start) return null;
    location = activity.venue;
    description.push(activity.introduction, `講者：${activity.speaker}`);
    dateProperties = [`DTSTART:${start}`, `DTEND:${end}`];
  } else if (activity.kind === 'gathering-registration') {
    if (!isTime(activity.time)) return null;
    start = taipeiTime(activity.startDate, activity.time);
    end = start;
    location = activity.venue;
    description.push(activity.introduction, '公告未提供結束時間，請自行確認及調整。');
    // No invented duration: RFC 5545 permits DTSTART without DTEND/DURATION.
    dateProperties = [`DTSTART:${start}`];
  } else {
    const dates = allDayDates(activity.startDate, activity.endDate);
    if (!dates) return null;
    ({ start, end, properties: dateProperties } = dates);
    location = activity.meeting.place;
    description.push('以日期加入行事曆，詳細集合與行程時間請見活動公告。');
  }

  description.push(activity.kind === 'academic' ? `官方來源：${detailUrl}` : `活動詳情：${detailUrl}`,
    activity.kind === 'academic' ? '最新時程與辦理規定以校方公告為準。' : '加入行事曆不代表已完成報名；最新資訊以活動公告為準。');
  const details = text(description.join('\n\n'));
  const google = new URL('https://calendar.google.com/calendar/render');
  google.search = new URLSearchParams({
    action: 'TEMPLATE',
    text: text(activity.title),
    dates: `${start}/${end}`,
    ctz: TIME_ZONE,
    location: text(location),
    details,
  }).toString();

  // Keep the original UID so imported calendars can recognize a renumbered lecture.
  const calendarId = activity.kind === 'academic' ? activity.id : activity.previousId ?? activity.id;
  const properties = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CGU AISA//Activity Calendar//ZH-TW',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${escapeText(`${encodeURIComponent(calendarId)}@cguaisa.github.io`)}`,
    // No METHOD is emitted: DTSTAMP represents the source's last verified date.
    // Midnight Taipei is a deterministic date-only revision marker, not event time.
    `DTSTAMP:${taipeiTime(activity.verifiedOn, '00:00')}`,
    ...dateProperties,
    `SUMMARY:${escapeText(activity.title)}`,
    `LOCATION:${escapeText(location)}`,
    `DESCRIPTION:${escapeText(details)}`,
    `URL:${detailUrl}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  const filenameId = activity.id.replace(/[<>:"/\\|?*\u0000-\u001f\u007f]/g, '-').replace(/^[.\s]+|[.\s]+$/g, '') || 'activity';
  return {
    googleUrl: google.href,
    ics: `${properties.map(foldLine).join('\r\n')}\r\n`,
    filename: `${filenameId}.ics`,
  };
}
