import { useEffect, useState } from 'react';
import { ArrowUpRight, ChevronLeft } from 'lucide-react';
import {
  activityById, activityDirectory, activityStatus, isArchived, registrationDeadlinePassed,
  type Activity,
} from '../data/events';
import { ActivityRow } from './ActivityRow';
import CalendarLinks from './CalendarLinks';

function ActivityDetail({ activity, now }: { activity: Activity; now: Date }) {
  const archived = isArchived(activity, now);

  if (activity.kind === 'ai-news') {
    const closed = archived || activity.registrationStatus === 'closed';
    return (
      <article className="trip-detail ai-news-detail" aria-labelledby="ai-news-title">
        <div className="trip-detail-header ai-news-header">
          <div className="ai-news-heading">
            <span className="trip-term">{activity.term}{archived && ` · ${activityStatus(activity, now)}`}</span>
            <h2 id="ai-news-title">{activity.title}</h2>
            <p className="ai-news-subtitle">{activity.subtitle}</p>
          </div>
          {archived && activity.sourceUrl ? (
            <a className="button button-primary trip-signup" href={activity.sourceUrl} target="_blank" rel="noopener noreferrer">
              系網原公告
              <ArrowUpRight size={19} aria-hidden="true" />
              <span className="sr-only">（開啟新分頁）</span>
            </a>
          ) : closed ? (
            <button className="button trip-signup registration-closed" type="button" disabled>
              表單已關閉
            </button>
          ) : (
            <a
              className="button button-primary trip-signup"
              href={activity.formUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${activity.title}，前往報名表（開啟新分頁）`}
            >
              前往報名表
              <ArrowUpRight size={19} aria-hidden="true" />
            </a>
          )}
        </div>

        <p className="ai-news-introduction">{activity.introduction}</p>

        <dl className="trip-facts ai-news-facts">
          <div className="ai-news-date">
            <dt>日期與時間</dt>
            <dd>
              <time dateTime={`${activity.startDate}T${activity.startTime}:00+08:00`}>
                {activity.startDate.replaceAll('-', '/')}（{activity.weekdayLabel}）{activity.startTime}
              </time>
              {'–'}
              <time dateTime={`${activity.endDate}T${activity.endTime}:00+08:00`}>{activity.endTime}</time>
            </dd>
          </div>
          <div>
            <dt>講者</dt>
            <dd>{activity.speaker}</dd>
          </div>
          <div>
            <dt>地點</dt>
            <dd>{activity.venue}</dd>
          </div>
          <div>
            <dt>費用</dt>
            <dd>{activity.feeLabel}</dd>
          </div>
          <div>
            <dt>餐點</dt>
            <dd>{activity.mealNote}</dd>
          </div>
        </dl>

        <CalendarLinks activity={activity} />
        {!archived && activity.audienceNote && <p className="ai-news-audience">{activity.audienceNote}</p>}
        <p className="ai-news-capacity">{closed ? '表單已關閉，目前不再接受報名。' : activity.capacityNote}</p>
      </article>
    );
  }

  if (activity.kind === 'gathering-registration') {
    const closed = archived || registrationDeadlinePassed(activity, now);
    return (
      <article className="trip-detail formal-gathering-detail" aria-labelledby="gathering-registration-title">
        <div className="trip-detail-header formal-gathering-header">
          <div className="formal-gathering-heading">
            <span className="trip-term">{activity.term}{archived && ` · ${activityStatus(activity, now)}`}</span>
            <h2 id="gathering-registration-title">{activity.title}</h2>
            <span className="trip-status gathering-status formal-gathering-status">正式報名</span>
          </div>
          {closed ? (
            <button className="button trip-signup registration-closed" type="button" disabled>
              報名已截止
            </button>
          ) : (
            <a
              className="button button-primary trip-signup"
              href={activity.formUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="填寫正式報名（開啟新分頁）"
            >
              填寫正式報名
              <ArrowUpRight size={19} aria-hidden="true" />
            </a>
          )}
        </div>

        <p className="formal-gathering-introduction">{activity.introduction}</p>

        <dl className="trip-facts gathering-facts">
          <div>
            <dt>活動日期</dt>
            <dd>
              <time dateTime={`${activity.startDate}T${activity.time}:00+08:00`}>
                {activity.startDate.replaceAll('-', '/')}（{activity.weekdayLabel}）{activity.time}
              </time>
            </dd>
          </div>
          <div>
            <dt>用餐地點</dt>
            <dd>
              <a
                className="gathering-map-link"
                href={activity.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${activity.venue}，查看地圖（開啟新分頁）`}
              >
                {activity.venue}
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
            </dd>
          </div>
          <div>
            <dt>報名截止</dt>
            <dd>{activity.deadlineLabel}</dd>
          </div>
        </dl>

        <CalendarLinks activity={activity} />

        <section className="formal-gathering-section" aria-labelledby="gathering-advisor-title">
          <h3 id="gathering-advisor-title">導生資格</h3>
          <p>{activity.advisorRule}</p>
          <p className="formal-gathering-examples">例如學號末兩碼為 {activity.advisorExamples.join('、')}…等。</p>
        </section>

        <section className="formal-gathering-section" aria-labelledby="gathering-subsidy-title">
          <h3 id="gathering-subsidy-title">補助金額</h3>
          <p className="gathering-table-hint">可左右滑動查看完整表格。</p>
          <div className="gathering-subsidy-table-wrapper" role="region" aria-label="補助金額比較表，可左右捲動" tabIndex={0}>
            <table className="gathering-subsidy-table">
              <caption className="sr-only">依導生資格與系學會費繳交狀態比較補助金額</caption>
              <thead>
                <tr>
                  <th scope="col">導生資格</th>
                  <th scope="col">系學會費</th>
                  <th scope="col">補助金額</th>
                  <th scope="col">補助說明</th>
                </tr>
              </thead>
              <tbody>
                {activity.subsidyOptions.map((option) => (
                  <tr key={option.id}>
                    <th scope="row">{option.mentee ? 'Renata 老師導生' : '非導生'}</th>
                    <td>{option.paidFee ? '已繳' : '未繳'}</td>
                    <td className="gathering-subsidy-amount">
                      {option.amount === 0 ? '無補助' : `${option.isMaximum ? '最高 ' : ''}NT$ ${option.amount.toLocaleString('zh-TW')}`}
                    </td>
                    <td>{option.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="formal-gathering-section" aria-labelledby="gathering-rules-title">
          <h3 id="gathering-rules-title">用餐與補助發放規則</h3>
          <dl className="gathering-rules">
            {activity.rules.map((rule) => (
              <div key={rule.title}>
                <dt>{rule.title}</dt>
                <dd>{rule.description}</dd>
              </div>
            ))}
          </dl>
        </section>
      </article>
    );
  }

  if (activity.kind === 'gathering') {
    return (
      <article className="trip-detail gathering-detail" aria-labelledby="gathering-title">
        <div className="trip-detail-header">
          <div>
            <span className="trip-term">{activity.term}</span>
            <div className="gathering-title-row">
              <h2 id="gathering-title">{activity.title}</h2>
              <span className="trip-status gathering-status">{activityStatus(activity, now)}</span>
            </div>
          </div>
          <a
            className="survey-original"
            href={activity.formUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="開啟前期意願調查（開啟新分頁）"
          >
            查看原調查表
            <ArrowUpRight size={19} aria-hidden="true" />
          </a>
        </div>

        <dl className="trip-facts gathering-facts">
          <div>
            <dt>預計日期</dt>
            <dd>
              <time dateTime={`${activity.startDate}T${activity.time}:00+08:00`}>
                {activity.startDate.replaceAll('-', '/')}（{activity.weekdayLabel}）{activity.time}
              </time>
            </dd>
          </div>
          <div>
            <dt>地點</dt>
            <dd>{activity.venue}</dd>
          </div>
          <div>
            <dt>系學會費補助</dt>
            <dd>
              額外補助 <strong>NT$ {activity.subsidy.amount.toLocaleString('zh-TW')}</strong>
              <span className="gathering-eligibility">{activity.subsidy.eligibility}</span>
            </dd>
          </div>
        </dl>

        <aside className="gathering-survey-notice" aria-label="意願調查說明">
          {activity.supersededBy ? (
            <>
              <p>這是前期意願調查，僅供查閱。</p>
              <a href={`#${activity.supersededBy}`}>查看正式報名公告</a>
            </>
          ) : <p>{activity.surveyNotice}</p>}
        </aside>
      </article>
    );
  }

  const deadlinePassed = archived || registrationDeadlinePassed(activity, now);
  const cancelled = activity.status === 'cancelled';
  return (
    <article className="trip-detail" aria-labelledby="trip-title">
      <div className="trip-detail-header">
        <div>
          <span className="trip-term">{activity.term}{archived && !cancelled && ` · ${activityStatus(activity, now)}`}</span>
          <h2 id="trip-title">{activity.title}</h2>
        </div>
        {cancelled ? (
          <span className="trip-status">已取消</span>
        ) : (
          <a
            className="button button-primary trip-signup"
            href={activity.formUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${deadlinePassed ? '查看原表單' : '填寫報名表'}（開啟新分頁）`}
          >
            {deadlinePassed ? '查看原表單' : '填寫報名表'}
            <ArrowUpRight size={19} aria-hidden="true" />
          </a>
        )}
      </div>

      {cancelled ? (
        <div className="trip-cancelled-notice">
          <p>原訂 {activity.dateLabel} 的系遊已取消，不再開放報名。</p>
          <a href="/#contact">聯絡系學會 <ArrowUpRight size={18} aria-hidden="true" /></a>
        </div>
      ) : <>
        <dl className="trip-facts">
          <div>
            <dt>活動日期</dt>
            <dd>{activity.startDate.slice(0, 4)} 年<br />{activity.dateLabel}</dd>
          </div>
          <div>
            <dt>集合</dt>
            <dd>{activity.meeting.place}<br />{activity.meeting.time}</dd>
          </div>
          <div>
            <dt>費用</dt>
            <dd className="trip-fees">
              {activity.fees.map((fee) => (
                <p key={fee.label}><span>{fee.label}</span><strong>NT$ {fee.amount.toLocaleString('zh-TW')}</strong></p>
              ))}
            </dd>
          </div>
          <div>
            <dt>報名截止</dt>
            <dd>{activity.deadlineLabel}</dd>
          </div>
        </dl>
        <CalendarLinks activity={activity} />
        {deadlinePassed && (
          <p className="trip-deadline-note">公告報名期限已過，最新狀態以表單為準。</p>
        )}
        <ul className="trip-notes">
          <li>{activity.capacityNote}</li>
          <li>{activity.formationNote}</li>
          <li>{activity.refundNote}</li>
        </ul>

        <div className="trip-schedule">
          <h3>行程</h3>
          <div className="trip-days">
            {activity.schedule.map((day) => (
              <section className="trip-day" key={day.title} aria-label={`${day.title}行程`}>
                <h4>{day.title}・{day.dateLabel}</h4>
                <ol>
                  {day.items.map((item) => (
                    <li key={item.time}>
                      <time>{item.time}</time>
                      <span>{item.title}</span>
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
        </div>
        <p className="trip-source">
          依報名表整理，行程與報名狀態以原表單為準。{' '}
          <a href={activity.formUrl} target="_blank" rel="noopener noreferrer" aria-label="原始報名表（開啟新分頁）">原始報名表</a>
        </p>
      </>}
    </article>
  );
}

// Retain the original shareable /events/#id links, including the old survey.
export default function EventsPage({ now }: { now: Date }) {
  const [hash, setHash] = useState(() => window.location.hash.slice(1));
  const selected = activityById(hash);
  const { upcoming, archive } = activityDirectory(now);
  const fromArchive = selected && isArchived(selected, now);

  useEffect(() => {
    const update = () => {
      const next = window.location.hash.slice(1);
      if (next !== 'top' && next !== 'main-content') setHash(next);
    };
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);

  useEffect(() => {
    if (!selected && hash !== 'archive' && hash !== 'upcoming') return;
    const targetId = selected?.id ?? hash;
    if (targetId !== hash) {
      window.history.replaceState(window.history.state, '', `#${targetId}`);
    }
    const target = document.getElementById(targetId);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, [hash, selected]);

  return (
    <main id="main-content" className="events-page">
      <section id="top" className="events-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="麵包屑">
            <a href="/">首頁</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">活動與報名</span>
          </nav>
          <h1>活動與報名</h1>
        </div>
      </section>

      <div className="event-directory">
        <div className="container">
          {selected ? (
            <section id={selected.id} key={selected.id} className="event-record" tabIndex={-1} aria-label="活動詳情">
              <a className="event-back" href={fromArchive ? '#archive' : '#upcoming'}>
                <ChevronLeft size={18} aria-hidden="true" />
                {fromArchive ? '歷史活動' : '近期活動'}
              </a>
              <ActivityDetail activity={selected} now={now} />
            </section>
          ) : (
            <>
              <section id="upcoming" className="event-index" tabIndex={-1} aria-labelledby="upcoming-title">
                <h2 id="upcoming-title">近期活動</h2>
                {upcoming.length ? upcoming.map((activity) => (
                  <ActivityRow key={activity.id} activity={activity} now={now} />
                )) : <p>目前沒有即將舉辦的活動。</p>}
              </section>
              {archive.length > 0 && (
                <section id="archive" className="event-index" tabIndex={-1} aria-labelledby="archive-title">
                  <h2 id="archive-title">歷史活動</h2>
                  {archive.map((activity) => <ActivityRow key={activity.id} activity={activity} now={now} />)}
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
