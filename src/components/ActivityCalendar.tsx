import { useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, CalendarDays, ChevronDown, ChevronLeft, ChevronRight, History } from 'lucide-react';
import {
  activitiesInMonth, activitiesOnDate, activityDirectory, activityEndsAt, calendarItems, taipeiDateKey, type CalendarFilter,
} from '../data/events';
import { academicDates, type AcademicDate } from '../data/academicDates';
import { ActivityRow } from './ActivityRow';
import CalendarLinks from './CalendarLinks';

const filters = [
  { key: 'all', label: '全部' },
  { key: 'association', label: '系學會活動' },
  { key: 'academic', label: '校務時程' },
] as const;

function initialFilter(): CalendarFilter {
  const scope = new URLSearchParams(window.location.search).get('scope');
  return filters.find(({ key }) => key === scope)?.key ?? 'all';
}

function AcademicRow({ item, now }: { item: AcademicDate; now: Date }) {
  const past = now.getTime() >= activityEndsAt(item);
  return (
    <details className="academic-row">
      <summary className="activity-preview-row">
        <span className="activity-preview-heading">
          <span className="activity-preview-meta">
            <time dateTime={item.startDate}>{item.startDate.slice(0, 4)}/{item.dateLabel}</time>
            <span className={past ? 'past' : ''}>{past ? '校務 · 已結束' : '校務時程'}</span>
          </span>
          <strong>{item.title}</strong>
        </span>
        <ChevronDown size={21} aria-hidden="true" />
      </summary>
      <div className="academic-actions">
        <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">
          {item.term} 教務處公告 <ArrowUpRight size={17} aria-hidden="true" />
          <span className="sr-only">（開啟新分頁）</span>
        </a>
        {!past && <CalendarLinks activity={item} />}
      </div>
    </details>
  );
}

function initialMonth() {
  const month = new URLSearchParams(window.location.search).get('month');
  return month && /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(month) ? month : null;
}

export default function ActivityCalendar({ now }: { now: Date }) {
  const today = taipeiDateKey(now);
  const thisMonth = today.slice(0, 7);
  const [filter, setFilter] = useState(initialFilter);
  const [chosenMonth, setChosenMonth] = useState(initialMonth);
  const [chosenDate, setSelectedDate] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const monthKey = chosenMonth ?? thisMonth;
  const selectedDate = chosenDate?.startsWith(monthKey) ? chosenDate : null;
  const [year, month] = monthKey.split('-').map(Number);
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const gridDays = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;
  const items = calendarItems(academicDates, filter).sort((a, b) => a.startDate.localeCompare(b.startDate));
  const monthEvents = activitiesInMonth(year, month - 1, items);
  const events = selectedDate ? activitiesOnDate(selectedDate, monthEvents) : monthEvents;
  const { archive } = activityDirectory(now);
  const next = items.find((item) => item.startDate.slice(0, 7) > monthKey && item.startDate >= today);
  const category = filter === 'all' ? '行程' : filter === 'academic' ? '校務時程' : '系學會活動';
  const selectedDay = selectedDate && Number(selectedDate.slice(-2));

  function showMonth(key: string | null, scope = filter) {
    setFilter(scope);
    setSelectedDate(null);
    setChosenMonth(key);
    const url = new URL(window.location.href);
    if (scope === 'all') url.searchParams.delete('scope');
    else url.searchParams.set('scope', scope);
    if (key) url.searchParams.set('month', key);
    else url.searchParams.delete('month');
    window.history.replaceState(window.history.state, '', url);
  }

  function stepMonth(direction: number) {
    const first = new Date(Date.UTC(year, month - 1 + direction, 1));
    showMonth(first.toISOString().slice(0, 7));
  }

  function selectDate(date: string) {
    setSelectedDate(date === selectedDate ? null : date);
    if (window.matchMedia('(max-width: 800px)').matches) {
      requestAnimationFrame(() => {
        listRef.current?.focus({ preventScroll: true });
        listRef.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      });
    }
  }

  return (
    <div id="calendar" className="calendar-directory">
      <div className="filter-segmented" role="group" aria-label="行事曆分類">
        {filters.map(({ key, label }) => (
          <button
            className="filter-segmented-button"
            type="button"
            key={key}
            aria-pressed={filter === key}
            aria-controls="month-grid calendar-activities"
            onClick={() => showMonth(chosenMonth, key)}
          >{label}</button>
        ))}
      </div>
      <div className="home-activities-layout">
        <section className="mini-calendar" aria-label="月份行事曆">
          <div className="mini-calendar-header">
            <div>
              <span>行事曆</span>
              <h3 aria-live="polite" aria-atomic="true">{year} 年 {month} 月</h3>
            </div>
            <div className="mini-calendar-controls">
              <button type="button" aria-label="上個月" disabled={monthKey === '1000-01'} onClick={() => stepMonth(-1)}>
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <button type="button" className="calendar-reset" aria-label="回到本月" onClick={() => showMonth(null)}>本月</button>
              <button type="button" aria-label="下個月" disabled={monthKey === '9999-12'} onClick={() => stepMonth(1)}>
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>
          </div>
          <div className="mini-calendar-weekdays" aria-hidden="true">
            {['日', '一', '二', '三', '四', '五', '六'].map((day) => <span key={day}>{day}</span>)}
          </div>
          <div id="month-grid" className="mini-calendar-grid">
            {Array.from({ length: gridDays }, (_, index) => {
              const date = new Date(Date.UTC(year, month - 1, index - firstWeekday + 1));
              const key = date.toISOString().slice(0, 10);
              const outside = !key.startsWith(monthKey);
              const dayEvents = outside ? [] : activitiesOnDate(key, monthEvents);
              const isToday = key === today;
              const cell = (
                <time
                  dateTime={key}
                  className={`${outside ? 'is-outside' : ''}${isToday ? ' is-today' : ''}${dayEvents.length ? ' is-event-day' : ''}`}
                  aria-current={isToday ? 'date' : undefined}
                >
                  {date.getUTCDate()}
                </time>
              );
              return dayEvents.length ? (
                <button
                  type="button"
                  key={key}
                  className={`calendar-event-day${isToday ? ' is-today' : ''}`}
                  aria-pressed={selectedDate === key}
                  aria-controls="calendar-activities"
                  aria-label={`${month} 月 ${date.getUTCDate()} 日，${dayEvents.map(({ title }) => title).join('、')}`}
                  onClick={() => selectDate(key)}
                >{cell}</button>
              ) : <span key={key}>{cell}</span>;
            })}
          </div>
          <p className="mini-calendar-note">
            <span><i aria-hidden="true" />今天・{Number(today.slice(5, 7))}/{Number(today.slice(-2))}</span>
            <span><i className="calendar-event-key" aria-hidden="true" />有行程</span>
          </p>
        </section>

        <div id="calendar-activities" ref={listRef} tabIndex={-1} className="home-activity-list" aria-live="polite" aria-atomic="true">
          {events.length ? (
            <>
              <div className="agenda-heading">
                <h3>{month} 月{selectedDay ? ` ${selectedDay} 日` : category}</h3>
                {selectedDate && <button type="button" onClick={() => setSelectedDate(null)}>返回整月</button>}
              </div>
              {events.map((activity) => activity.kind === 'academic'
                ? <AcademicRow key={activity.id} item={activity} now={now} />
                : <ActivityRow key={activity.id} activity={activity} now={now} />)}
            </>
          ) : (
            <div className="agenda-empty">
              <CalendarDays aria-hidden="true" size={40} strokeWidth={1.6} />
              <h3>{month} 月尚無{category}</h3>
              {next && (
                <button type="button" onClick={() => showMonth(next.startDate.slice(0, 7))}>
                  查看 {Number(next.startDate.slice(5, 7))} 月・{next.title} <ArrowRight size={18} aria-hidden="true" />
                </button>
              )}
            </div>
          )}
          {filter !== 'academic' && archive.length > 0 && <a className="archive-link" href="/events/#archive"><History size={18} aria-hidden="true" />查看歷史活動</a>}
        </div>
      </div>
    </div>
  );
}
