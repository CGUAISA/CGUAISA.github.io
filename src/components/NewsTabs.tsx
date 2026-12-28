import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import { departmentNews, departmentNewsSource, type DepartmentNewsItem } from '../data/departmentNews';

export type HomeNotice = Readonly<{
  marker: string;
  category: string;
  title: string;
  href: string;
  deadline?: string;
}>;

type NewsTabsProps = {
  notices: readonly HomeNotice[];
};

type NewsFilter = 'all' | 'association' | 'department';

const previewCount = 3;
const latestNews = departmentNews.slice(0, previewCount);
const earlierNews = departmentNews.slice(previewCount);

const filters: readonly { id: NewsFilter; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'association', label: '系學會' },
  { id: 'department', label: '系上動態' },
];

function isExternalHref(href: string) {
  return /^https?:\/\//i.test(href);
}

function formatMonthDay(publishedOn: string) {
  const [, month = '', day = ''] = publishedOn.split('-');
  return `${month}/${day}`;
}

function AssociationNoticeRow({ notice }: { notice: HomeNotice }) {
  const external = isExternalHref(notice.href);

  return (
    <a
      className="notice-row notice-row-link news-notice-row"
      href={notice.href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      aria-label={external ? `${notice.title}（開啟新分頁）` : undefined}
    >
      <span className="notice-marker">{notice.marker}</span>
      <div className="notice-copy">
        <span className="notice-category">{notice.category}</span>
        <h3>{notice.title}</h3>
        {notice.deadline && <small className="notice-deadline">{notice.deadline}</small>}
      </div>
      {external ? (
        <ExternalLink className="notice-arrow" size={19} aria-hidden="true" />
      ) : (
        <ArrowRight className="notice-arrow" size={20} aria-hidden="true" />
      )}
    </a>
  );
}

function DepartmentNewsRow({ item }: { item: DepartmentNewsItem }) {
  return (
    <a
      className="notice-row notice-row-link news-notice-row news-department-row"
      href={item.href}
      target="_blank"
      rel="noopener noreferrer"
    >
      <time className="notice-marker news-date-marker" dateTime={item.publishedOn}>
        <small>{item.publishedOn.slice(0, 4)}</small>
        {formatMonthDay(item.publishedOn)}
      </time>
      <div className="notice-copy">
        <span className="notice-category">{item.category} · {item.section}</span>
        <h3>{item.title}</h3>
      </div>
      <ExternalLink className="notice-arrow" size={19} aria-hidden="true" />
      <span className="sr-only">（開啟人工智慧學系官網，新分頁）</span>
    </a>
  );
}

function MoreDepartmentNews() {
  const [expanded, setExpanded] = useState(false);
  const listId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const Chevron = expanded ? ChevronUp : ChevronDown;

  const toggle = (button: HTMLButtonElement) => {
    setExpanded(!expanded);
    // The new links appear before the button. Keep the next keyboard action in the list.
    requestAnimationFrame(() => {
      const target = expanded ? button : listRef.current?.querySelector('a');
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    });
  };

  return (
    <>
      <div id={listId} ref={listRef} hidden={!expanded}>
        {expanded && earlierNews.map((item) => <DepartmentNewsRow key={item.href} item={item} />)}
      </div>
      <button
        type="button"
        className="news-more"
        aria-expanded={expanded}
        aria-controls={listId}
        onClick={(event) => toggle(event.currentTarget)}
      >
        <span>
          {expanded ? '收合' : '查看更多'}<span className="sr-only">系上動態</span>
          {!expanded && `（還有 ${earlierNews.length} 則）`}
        </span>
        <Chevron size={18} aria-hidden="true" />
      </button>
    </>
  );
}

export function NewsTabs({ notices }: NewsTabsProps) {
  const [activeFilter, setActiveFilter] = useState<NewsFilter>('all');
  const tabBaseId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const selectByIndex = (index: number) => {
    const next = filters[index];
    if (!next) return;
    setActiveFilter(next.id);
    tabRefs.current[index]?.focus();
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | undefined;

    if (event.key === 'ArrowRight') nextIndex = (index + 1) % filters.length;
    if (event.key === 'ArrowLeft') nextIndex = (index - 1 + filters.length) % filters.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = filters.length - 1;

    if (nextIndex === undefined) return;
    event.preventDefault();
    selectByIndex(nextIndex);
  };

  const activeTabId = `${tabBaseId}-${activeFilter}-tab`;
  const panelId = `${tabBaseId}-panel`;
  const showAssociation = activeFilter !== 'department';
  const showDepartment = activeFilter !== 'association';

  return (
    <section className="news-tabs" aria-label="最新消息分類">
      <div className="news-tabs-toolbar">
        <div className="filter-segmented news-tab-list" role="tablist" aria-label="消息來源">
          {filters.map((filter, index) => {
            const active = activeFilter === filter.id;
            return (
              <button
                key={filter.id}
                ref={(node) => { tabRefs.current[index] = node; }}
                id={`${tabBaseId}-${filter.id}-tab`}
                className={`filter-segmented-button${active ? ' is-active' : ''}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={panelId}
                tabIndex={active ? 0 : -1}
                onClick={() => setActiveFilter(filter.id)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
        <a className="news-tabs-source" href={departmentNewsSource} target="_blank" rel="noopener noreferrer">
          前往系網
          <ExternalLink size={13} aria-hidden="true" />
        </a>
      </div>

      <div
        id={panelId}
        className="news-tab-panel"
        role="tabpanel"
        aria-labelledby={activeTabId}
      >
        <div className="notice-list news-notice-list">
          {activeFilter === 'association' && notices.length === 0 && (
            <p className="news-empty" role="status">目前沒有系學會公告。</p>
          )}
          {showAssociation && notices.map((notice) => (
            <AssociationNoticeRow key={`${notice.category}-${notice.href}-${notice.title}`} notice={notice} />
          ))}
          {showDepartment && latestNews.map((item) => (
            <DepartmentNewsRow key={item.href} item={item} />
          ))}
          {showDepartment && earlierNews.length > 0 && <MoreDepartmentNews key={activeFilter} />}
        </div>
      </div>
    </section>
  );
}
