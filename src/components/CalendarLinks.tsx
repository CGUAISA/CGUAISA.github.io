import { CalendarPlus, Download } from 'lucide-react';
import { buildCalendarExport } from '../data/calendarExport';
import type { CalendarItem } from '../data/events';

export default function CalendarLinks({ activity }: { activity: CalendarItem }) {
  const draft = buildCalendarExport(activity);
  if (!draft) return null;

  return (
    <div className="calendar-links" role="group" aria-label="加入個人行事曆">
      <span>加入行事曆</span>
      <a href={draft.googleUrl} target="_blank" rel="noopener noreferrer">
        <CalendarPlus size={18} aria-hidden="true" />
        Google 日曆<span className="sr-only">（開啟新分頁）</span>
      </a>
      <a download={draft.filename} href={`/calendar/${encodeURIComponent(draft.filename)}`}>
        <Download size={18} aria-hidden="true" />
        Apple 行事曆（.ics）
      </a>
    </div>
  );
}
