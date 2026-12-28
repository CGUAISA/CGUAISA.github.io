import { useEffect, useState, type MouseEvent, type ReactNode } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Camera,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Mail,
  MessageCircle,
  Moon,
  Sun,
  Users,
} from 'lucide-react';
import ResourceTabs from './components/ResourceTabs';
import CoursesPage from './components/CoursesPage';
import EventsPage from './components/EventsPage';
import FreshmanPage from './components/FreshmanPage';
import ActivityCalendar from './components/ActivityCalendar';
import { NewsTabs } from './components/NewsTabs';
import { currentAnnouncements, activityStatus, type Activity } from './data/events';
import { useScrollReveal } from './hooks/useScrollReveal';
import { useActivityClock } from './hooks/useActivityClock';

type Theme = 'light' | 'dark';

const contact = {
  instagramUrl: 'https://www.instagram.com/cgu.ai/',
  instagramHandle: '@cgu.ai',
  email: 'cguai2026@gmail.com',
};

function activityNotice(activity: Activity, now: Date) {
  const status = activityStatus(activity, now);
  const cancelled = activity.status === 'cancelled';
  const lecture = activity.kind === 'ai-news';
  const label = lecture && activity.registrationStatus === 'open' && !cancelled ? activity.subtitle : status;
  return {
    category: '活動消息',
    marker: cancelled ? '取消' : lecture ? '講座' : activity.kind === 'gathering' ? '調查' : status === '報名中' ? '報名' : '截止',
    title: `${activity.title}｜${label}`,
    href: `/events/#${activity.id}`,
    deadline: !cancelled && 'deadlineLabel' in activity ? `報名截止：${activity.deadlineLabel}` : undefined,
  };
}

const notices = [
  {
    marker: '常駐',
    category: '新生專區',
    title: '新生入門與學習路線',
    href: '/freshman/',
  },
  {
    marker: '徵集中',
    category: '學生回饋',
    title: '有什麼事希望系學會協助？',
    href: '/#contact',
  },
];

const workItems = [
  {
    title: '活動與交流',
    icon: Users,
    href: '#events',
    linkLabel: '近期活動',
  },
  {
    title: '資訊與資源',
    icon: BookOpen,
    href: '#resources',
    linkLabel: '學生資源',
  },
  {
    title: '意見與溝通',
    icon: MessageCircle,
    href: '#contact',
    linkLabel: '聯絡我們',
  },
];

const leadershipRoles = [
  { role: '會長', group: '核心協調' },
  { role: '副會長', group: '核心協調' },
  { role: '顧問', group: '核心協調' },
  { role: '秘書長', group: '核心協調' },
  { role: '活動長', group: '活動與對外' },
  { role: '體育負責人', group: '活動與對外' },
  { role: '公關長', group: '活動與對外' },
  { role: '美宣長', group: '活動與對外' },
  { role: '機動', group: '活動與對外' },
  { role: '總務', group: '行政與資源' },
  { role: '副總務', group: '行政與資源' },
  { role: '器材長', group: '行政與資源' },
  { role: '會議代表', group: '學生代表' },
];

const leadershipGroups = [...new Set(leadershipRoles.map((item) => item.group))];

function closeContainingMenu(event: MouseEvent<HTMLAnchorElement>) {
  event.currentTarget.closest('details')?.removeAttribute('open');
}

function Brand() {
  return (
    <span className="brand-lockup">
      <span className="brand-mark" aria-hidden="true">
        A<span className="brand-dot" />
      </span>
      <span className="brand-copy">
        <strong>CGU AISA</strong>
        <small>長庚大學AI系學會</small>
      </span>
    </span>
  );
}

function DesktopMenu({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details className="desktop-menu">
      <summary>
        {label}
        <ChevronDown size={15} strokeWidth={2} aria-hidden="true" />
      </summary>
      <div className="desktop-menu-panel">{children}</div>
    </details>
  );
}

function AssociationWorkCard({ item }: { item: (typeof workItems)[number] }) {
  const Icon = item.icon;

  return (
    <a className="association-work-card" href={item.href} data-reveal="up">
      <span className="association-work-icon" aria-hidden="true"><Icon size={28} strokeWidth={1.7} /></span>
      <div className="association-work-copy">
        <h3>{item.title}</h3>
        <span className="association-work-link">{item.linkLabel}<ArrowRight size={18} aria-hidden="true" /></span>
      </div>
    </a>
  );
}

function getInitialTheme(): Theme {
  if (typeof document === 'undefined') return 'light';
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

function TeamPage() {
  return (
    <main id="main-content" className="team-page">
      <section id="top" className="team-page-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="麵包屑">
            <a href="/">首頁</a>
            <span aria-hidden="true">/</span>
            <span>幹部團隊</span>
          </nav>
          <h1 data-reveal="up">系學會幹部</h1>
          <div className="team-page-summary team-page-summary-single" aria-label="幹部頁摘要">
            <div><strong>{leadershipRoles.length}</strong><span>個職位</span></div>
          </div>
        </div>
      </section>

      <section className="team-directory-section">
        <div className="container">
          <div className="team-directory-heading" data-reveal="up">
            <div>
              <h2>職務一覽</h2>
            </div>
          </div>

          <div className="leadership-grid">
            {leadershipRoles.map((item, index) => (
              <article className="leadership-card" key={item.role} data-reveal="up" data-reveal-delay={String((index % 3) * 100)}>
                <div>
                  <h3>{item.role}</h3>
                </div>
                <small>成員資料待補</small>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="team-page-contact">
        <div className="container team-page-contact-inner">
          <div>
            <h2>聯絡幹部</h2>
          </div>
          <a className="button team-contact-button" href="/#contact">
            前往聯絡資訊
            <ArrowRight size={18} aria-hidden="true" />
          </a>
        </div>
      </section>
    </main>
  );
}

export default function Home() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const now = useActivityClock();
  useScrollReveal();

  const homeNotices = [
    ...currentAnnouncements(now).map((item) => activityNotice(item, now)),
    ...notices,
  ];

  useEffect(() => {
    if (!window.location.hash) return;

    let targetId: string;
    try {
      targetId = decodeURIComponent(window.location.hash.slice(1));
    } catch {
      return;
    }

    const target = document.getElementById(targetId);
    if (!target) return;

    // Cross-page anchors resolve after React has mounted their target sections.
    const frame = window.requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: 'instant', block: 'start' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    try {
      localStorage.setItem('aisa-theme', theme);
    } catch {
      // Theme switching also works when browser storage is unavailable.
    }
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#0f0f0e' : '#ffffff');
  }, [theme]);

  const toggleTheme = () => {
    setTheme((current) => (current === 'light' ? 'dark' : 'light'));
  };

  const pagePath = window.location.pathname.replace(/\/index\.html$/, '').replace(/\/+$/, '');
  const isTeamPage = pagePath === '/team';
  const isCoursesPage = pagePath === '/courses';
  const isEventsPage = pagePath === '/events';
  const isFreshmanPage = pagePath === '/freshman';
  const isSubpage = isTeamPage || isCoursesPage || isEventsPage || isFreshmanPage;
  const homeSectionHref = (section: string) =>
    isSubpage ? `/${section}` : section;

  return (
    <div className="site-shell final-design reference-design">
      <a className="skip-link" href="#main-content">
        跳至主要內容
      </a>

      <header className="site-header">
        <div className="container header-inner">
          <a href={isSubpage ? '/' : homeSectionHref('#top')} className="brand-link" aria-label="CGU AISA 首頁">
            <Brand />
          </a>

          <nav className="desktop-nav" aria-label="主要導覽">
            <DesktopMenu label="關於系學會">
              <a href={homeSectionHref('#about')} onClick={closeContainingMenu}>我們在做什麼</a>
              <a href="/team/" onClick={closeContainingMenu} aria-current={isTeamPage ? 'page' : undefined}>幹部團隊</a>
            </DesktopMenu>
            <DesktopMenu label="活動資訊">
              <a href="/events/" onClick={closeContainingMenu} aria-current={isEventsPage ? 'page' : undefined}>活動與報名</a>
              <a href={homeSectionHref('#news')} onClick={closeContainingMenu}>最新消息</a>
              <a href={homeSectionHref('#events')} onClick={closeContainingMenu}>近期活動</a>
            </DesktopMenu>
            <DesktopMenu label="學生資源">
              <a href="/freshman/" onClick={closeContainingMenu} aria-current={isFreshmanPage ? 'page' : undefined}>新生入門</a>
              <a href="/courses/" onClick={closeContainingMenu} aria-current={isCoursesPage ? 'page' : undefined}>課程與選課</a>
              <a href="/?resource=competitions#resources" onClick={closeContainingMenu}>學習與競賽</a>
            </DesktopMenu>
            <a href={homeSectionHref('#news')}>消息</a>
          </nav>

          <button
            className="theme-toggle"
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? '切換為日間模式' : '切換為夜間模式'}
            aria-pressed={theme === 'dark'}
          >
            {theme === 'dark' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
            <span>{theme === 'dark' ? '日間' : '夜間'}</span>
          </button>

          <a className="header-cta" href={homeSectionHref('#contact')}>
            聯絡我們
            <ArrowUpRight size={17} aria-hidden="true" />
          </a>

          <details className="mobile-menu">
            <summary>選單</summary>
            <nav aria-label="行動版導覽">
              <a href={homeSectionHref('#about')} onClick={closeContainingMenu}>關於系學會</a>
              <a href={homeSectionHref('#news')} onClick={closeContainingMenu}>最新消息</a>
              <a href={homeSectionHref('#events')} onClick={closeContainingMenu}>近期活動</a>
              <a href="/events/" onClick={closeContainingMenu} aria-current={isEventsPage ? 'page' : undefined}>活動與報名</a>
              <a href={homeSectionHref('#resources')} onClick={closeContainingMenu}>學生資源</a>
              <a href="/freshman/" onClick={closeContainingMenu} aria-current={isFreshmanPage ? 'page' : undefined}>新生入門</a>
              <a href="/courses/" onClick={closeContainingMenu} aria-current={isCoursesPage ? 'page' : undefined}>課程與選課</a>
              <a href="/?resource=competitions#resources" onClick={closeContainingMenu}>學習與競賽</a>
              <a href="/team/" onClick={closeContainingMenu} aria-current={isTeamPage ? 'page' : undefined}>幹部團隊</a>
              <a href={homeSectionHref('#contact')} onClick={closeContainingMenu}>聯絡我們</a>
            </nav>
          </details>
        </div>
      </header>

      {isTeamPage ? <TeamPage /> : isCoursesPage ? <CoursesPage /> : isEventsPage ? <EventsPage now={now} /> : isFreshmanPage ? <FreshmanPage /> : <main id="main-content">
        <section id="top" className="hero campus-hero" aria-labelledby="home-hero-title">
          <div className="container hero-grid campus-hero-grid">
            <div className="hero-copy campus-hero-copy">
              <p className="eyebrow campus-hero-kicker">Chang Gung University</p>
              <h1 id="home-hero-title" className="campus-hero-title">
                <span>長庚大學</span>
                <span>AI 系學會</span>
              </h1>
              <div className="hero-actions campus-hero-actions">
                <a className="button button-primary" href="#events">
                  近期活動
                  <ArrowRight size={18} aria-hidden="true" />
                </a>
                <a className="button campus-hero-secondary" href="/freshman/">新生入門</a>
              </div>
            </div>

            <figure className="campus-hero-art">
              <img
                className="campus-hero-image"
                src={theme === 'dark' ? '/assets/preview/campus-hero-night.png' : '/assets/preview/campus-hero-day.png'}
                alt="同學在校園交流 AI，桌上擺著筆電與書籍的插畫"
                width="1585"
                height="992"
                loading="eager"
                decoding="async"
                fetchPriority="high"
              />
            </figure>
          </div>

        </section>

        <section id="news" className="section news-section">
          <div className="container">
            <div className="section-heading split-heading" data-reveal="up">
              <div>
                <h2>最新消息</h2>
              </div>
            </div>

            <div className="content-grid">
              <NewsTabs notices={homeNotices} />

              <aside className="quick-panel" aria-label="常用入口" data-reveal="right">
                <div className="quick-panel-heading">
                  <span>Quick links</span>
                  <h3>常用入口</h3>
                </div>
                <nav>
                  <a href="/events/">
                    活動與報名
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </a>
                  <a href="/freshman/">
                    新生入門
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </a>
                  <a href="/courses/">
                    課程與選課
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </a>
                  <a href="#contact">
                    意見與聯絡
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </a>
                  <a href="https://www.cgu.edu.tw/ai" target="_blank" rel="noreferrer">
                    人工智慧學系官網
                    <ExternalLink size={17} aria-hidden="true" />
                  </a>
                </nav>
              </aside>
            </div>
          </div>
        </section>

        <section id="events" className="section events-section home-activities" aria-labelledby="home-activities-title">
          <div className="container">
            <div className="section-heading split-heading" data-reveal="up">
              <div>
                <h2 id="home-activities-title">近期活動</h2>
              </div>
            </div>

            <ActivityCalendar now={now} />
          </div>
        </section>

        <section id="about" className="section about-section association-work-section" aria-labelledby="association-work-title">
          <div className="container">
            <div className="section-heading association-work-header" data-reveal="up">
              <h2 id="association-work-title">系學會工作</h2>
            </div>

            <div className="association-work-grid">
              {workItems.map((item) => <AssociationWorkCard key={item.title} item={item} />)}
            </div>
          </div>
        </section>

        <section id="resources" className="section resources-section">
          <div className="container resources-grid">
            <div className="resources-copy" data-reveal="up">
              <h2>新生懶人包</h2>
            </div>
            <div data-reveal="up">
              <ResourceTabs />
            </div>
          </div>
        </section>

        <section id="team" className="section team-section">
          <div className="container team-overview">
            <div className="section-heading centered-heading" data-reveal="up">
              <h2>幹部團隊</h2>
            </div>
            <div className="team-overview-table-wrapper" data-reveal="fade">
              <table className="team-overview-table">
                <caption className="sr-only">系學會幹部職務一覽</caption>
                <thead>
                  <tr><th scope="col">職務群組</th><th scope="col">職位</th></tr>
                </thead>
                <tbody>
                  {leadershipGroups.map((group) => (
                    <tr key={group}>
                      <th scope="row" className="team-group-name">{group}</th>
                      <td className="team-group-roles">
                        {leadershipRoles.filter((item) => item.group === group).map((item) => <span key={item.role}>{item.role}</span>)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <a className="team-page-link" href="/team/">
              查看幹部團隊
              <ArrowRight size={17} aria-hidden="true" />
            </a>
          </div>
        </section>

        <section id="contact" className="contact-section">
          <div className="container contact-grid">
            <div data-reveal="left">
              <h2>聯絡我們</h2>
            </div>
            <div className="contact-channels" data-reveal="right">
              <a className="contact-action" href={contact.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label={`Instagram：${contact.instagramHandle}（開啟新分頁）`}>
                <span className="contact-icon" aria-hidden="true"><Camera size={27} /></span>
                <div><strong>Instagram</strong><span>{contact.instagramHandle}</span></div>
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
              <a className="contact-action" href={`mailto:${contact.email}`} aria-label={`寄信到系學會信箱：${contact.email}`}>
                <span className="contact-icon" aria-hidden="true"><Mail size={27} /></span>
                <div><strong>系學會信箱</strong><span>{contact.email}</span></div>
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      </main>}

      <footer id="footer" className="site-footer">
        <div className="container">
          <div className="footer-columns">
            <section className="footer-column footer-about" aria-labelledby="footer-about-title">
              <h2 id="footer-about-title">系學會</h2>
              <a className="footer-brand" href={isSubpage ? '/' : '#top'} aria-label="CGU AISA 首頁">
                <Brand />
              </a>
              <p className="footer-school">長庚大學</p>
            </section>

            <section className="footer-column" aria-labelledby="footer-contact-title">
              <h2 id="footer-contact-title">聯絡方式</h2>
              <ul className="footer-contact-list">
                <li>
                  <a className="footer-contact-channel" href={contact.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label={`Instagram：${contact.instagramHandle}（開啟新分頁）`}>
                    <Camera size={18} aria-hidden="true" />
                    <span className="footer-contact-copy"><strong>Instagram</strong><small>{contact.instagramHandle}</small></span>
                  </a>
                </li>
                <li>
                  <a className="footer-contact-channel" href={`mailto:${contact.email}`} aria-label={`寄信到系學會信箱：${contact.email}`}>
                    <Mail size={18} aria-hidden="true" />
                    <span className="footer-contact-copy"><strong>系學會信箱</strong><small>{contact.email}</small></span>
                  </a>
                </li>
              </ul>
            </section>

            <nav className="footer-column" aria-labelledby="footer-resources-title">
              <h2 id="footer-resources-title">學生資源</h2>
              <ul className="footer-links">
                <li><a href="/freshman/" aria-current={isFreshmanPage ? 'page' : undefined}>新生入門</a></li>
                <li><a href="/courses/" aria-current={isCoursesPage ? 'page' : undefined}>課程與選課</a></li>
                <li><a href="/events/" aria-current={isEventsPage ? 'page' : undefined}>活動與報名</a></li>
                <li><a href={homeSectionHref('#calendar')}>行事曆</a></li>
              </ul>
            </nav>

            <nav className="footer-column" aria-labelledby="footer-links-title">
              <h2 id="footer-links-title">快速連結</h2>
              <ul className="footer-links">
                <li><a href="/">首頁</a></li>
                <li><a href="/team/" aria-current={isTeamPage ? 'page' : undefined}>幹部團隊</a></li>
                <li>
                  <a href="https://www.cgu.edu.tw/ai" target="_blank" rel="noreferrer" aria-label="學系官網（開啟新分頁）">
                    學系官網
                    <ExternalLink size={14} aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </nav>
          </div>

          <div className="footer-bottom">
            <small>© {new Date().getFullYear()} CGU AISA</small>
            <a className="footer-back-to-top" href="#top">
              回到頂端
              <ChevronUp size={18} aria-hidden="true" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
