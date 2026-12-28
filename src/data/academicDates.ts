export type AcademicDate = {
  kind: 'academic';
  id: string;
  title: string;
  term: string;
  startDate: string;
  endDate: string;
  startTime?: string;
  endTime?: string;
  dateLabel: string;
  sourceUrl: string;
  verifiedOn: string;
};

// 人工核對長庚大學「115 學年度第二學期【舊生】註冊通知」。
// 民國 116 年為西元 2027 年；日期均為台灣時間，endDate 包含在內。
// 繳費起日、繳費截止與開學為單日提醒，沒有公告時分，不推測時間。
const sourceUrl = 'https://www.cgu.edu.tw/academic/Contents?nodeId=10845';
const verifiedOn = '2026-12-29';

export const academicDates: AcademicDate[] = [
  {
    kind: 'academic',
    id: 'tuition-opens-115-2',
    title: '學雜費開始繳費',
    term: '115-2',
    startDate: '2027-01-12',
    endDate: '2027-01-12',
    dateLabel: '1/12',
    sourceUrl,
    verifiedOn,
  },
  {
    kind: 'academic',
    id: 'tuition-deadline-115-2',
    title: '學雜費繳費截止',
    term: '115-2',
    startDate: '2027-02-12',
    endDate: '2027-02-12',
    dateLabel: '2/12',
    sourceUrl,
    verifiedOn,
  },
  {
    kind: 'academic',
    id: 'course-preselection-115-2',
    title: '全校網路預選',
    term: '115-2',
    startDate: '2027-01-28',
    endDate: '2027-01-31',
    startTime: '09:00',
    endTime: '17:00',
    dateLabel: '1/28 09:00–1/31 17:00',
    sourceUrl,
    verifiedOn,
  },
  {
    kind: 'academic',
    id: 'semester-start-115-2',
    title: '開學',
    term: '115-2',
    startDate: '2027-02-15',
    endDate: '2027-02-15',
    dateLabel: '2/15',
    sourceUrl,
    verifiedOn,
  },
  {
    kind: 'academic',
    id: 'course-add-drop-115-2',
    title: '網路加退選',
    term: '115-2',
    startDate: '2027-02-15',
    endDate: '2027-02-26',
    startTime: '09:00',
    endTime: '23:59',
    dateLabel: '2/15 09:00–2/26 23:59',
    sourceUrl,
    verifiedOn,
  },
  {
    kind: 'academic',
    id: 'flow-add-course-115-2',
    title: '第三週 FLOW 加選',
    term: '115-2',
    startDate: '2027-03-01',
    endDate: '2027-03-05',
    startTime: '00:00',
    endTime: '23:59',
    dateLabel: '3/1 00:00–3/5 23:59',
    sourceUrl,
    verifiedOn,
  },
];
