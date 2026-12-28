import { ChevronRight } from 'lucide-react';
import { activityStatus, isArchived, type Activity } from '../data/events';

export function ActivityRow({ activity, now }: { activity: Activity; now: Date }) {
  const archived = isArchived(activity, now);
  const deadline = !archived && 'deadlineLabel' in activity ? activity.deadlineLabel : null;
  return (
    <a className="activity-preview-row" href={`/events/#${activity.id}`}>
      <div className="activity-preview-heading">
        <div className="activity-preview-meta">
          <time dateTime={activity.startDate}>{activity.startDate.slice(0, 4)}/{activity.dateLabel}</time>
          <span className={archived ? 'past' : ''}>{activityStatus(activity, now)}</span>
        </div>
        <strong>{activity.title}</strong>
        {deadline && <small className="activity-preview-deadline">報名截止：{deadline}</small>}
      </div>
      <ChevronRight size={21} aria-hidden="true" />
    </a>
  );
}
