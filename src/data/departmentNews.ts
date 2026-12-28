export type DepartmentNewsItem = Readonly<{
  publishedOn: string;
  category: '系上動態';
  section: '榮譽事蹟' | '最新消息' | '活動訊息' | '招生資訊';
  title: string;
  href: string;
}>;

export const departmentNewsSource = 'https://www.cgu.edu.tw/ai';

// Keep this small and curated: these are the department-site stories most useful
// to students, not a mirror of every post on the official site.
export const departmentNews = [
  {
    publishedOn: '2026-12-25',
    category: '系上動態',
    section: '榮譽事蹟',
    title: 'AI 護理紀錄補齊作品獲全國產學最佳創新獎',
    href: 'https://www.cgu.edu.tw/ai/Subject/Detail/87178?nodeId=17035',
  },
  {
    publishedOn: '2026-12-25',
    category: '系上動態',
    section: '榮譽事蹟',
    title: '104 實習打工故事競賽獲文字組優選',
    href: 'https://www.cgu.edu.tw/ai/Subject/Detail/87177?nodeId=17035',
  },
  {
    publishedOn: '2026-12-23',
    category: '系上動態',
    section: '招生資訊',
    title: '116 學年度 AI 系碩士班考試招生與備審資訊',
    href: 'https://www.cgu.edu.tw/ai/Subject/Detail/87130?nodeId=635',
  },
  {
    publishedOn: '2026-12-23',
    category: '系上動態',
    section: '榮譽事蹟',
    title: '交換學生影片競賽，AI 系獲兩項第一名與一項佳作',
    href: 'https://www.cgu.edu.tw/ai/Subject/Detail/87116?nodeId=17035',
  },
  {
    publishedOn: '2026-12-08',
    category: '系上動態',
    section: '活動訊息',
    title: '三系畢展展出 AI 鳳梨熟度辨識與腎病篩檢',
    href: 'https://www.cgu.edu.tw/ai/Subject/Detail/86712?nodeId=643',
  },
  {
    publishedOn: '2026-12-07',
    category: '系上動態',
    section: '榮譽事蹟',
    title: 'AI 系包辦長庚 Codex 跨域創造黑客松冠亞軍',
    href: 'https://www.cgu.edu.tw/ai/Subject/Detail/86701?nodeId=17035',
  },
  {
    publishedOn: '2026-11-21',
    category: '系上動態',
    section: '榮譽事蹟',
    title: 'AI 系師生在 InnoServe 全國競賽獲三項獎',
    href: 'https://www.cgu.edu.tw/ai/Subject/Detail/86227?nodeId=17035',
  },
] as const satisfies readonly DepartmentNewsItem[];
