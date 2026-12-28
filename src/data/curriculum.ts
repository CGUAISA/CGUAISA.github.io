import earlierCurricula from './courses-109-111.json' with { type: 'json' };
import recentCurricula from './courses-112-115.json' with { type: 'json' };

export type Grade = 1 | 2 | 3 | 4;
export type Semester = 'upper' | 'lower' | 'unspecified';

export type Course = {
  name: string;
  grades: Grade[];
  semester: Semester;
  credits: number;
  kind: 'required' | 'elective';
  group?: string;
  note?: string;
};

export type Curriculum = {
  admissionYear: number;
  program: '學程' | '學系';
  sourceUrl: string;
  revision: string;
  verifiedOn: string;
  courses: Course[];
  notes: string[];
};

export const curricula = ([...earlierCurricula, ...recentCurricula] as Curriculum[])
  .sort((a, b) => b.admissionYear - a.admissionYear);

export type CourseMap = {
  admissionYear: number;
  sourceUrl: string;
  verifiedOn: string;
};

export const courseMaps: readonly CourseMap[] = [
  {
    admissionYear: 113,
    sourceUrl: 'https://www.cgu.edu.tw/Uploads/upload/68012c8c-1d2f-4dc6-8332-dd08e29d9e78.pdf',
    verifiedOn: '2026-12-15',
  },
  {
    admissionYear: 114,
    sourceUrl: 'https://www.cgu.edu.tw/Uploads/upload/eee92e16-09d2-4af1-bf2c-634dc22b2a6d.pdf',
    verifiedOn: '2026-12-15',
  },
];

export function getCourseMapResource(curriculum: Pick<Curriculum, 'admissionYear' | 'sourceUrl'>) {
  const year = curriculum.admissionYear;
  const map = courseMaps.find((item) => item.admissionYear === year);
  return map ? {
    kind: 'map' as const,
    label: `${year} 課程地圖`,
    url: map.sourceUrl,
    note: undefined,
  } : {
    kind: 'curriculum' as const,
    label: `${year} 入學科目表 PDF`,
    url: curriculum.sourceUrl,
    note: `尚未提供 ${year} 課程地圖，先查看該年度科目表。`,
  };
}

export const curriculumSourceUrl = 'https://www.cgu.edu.tw/ai/Contents?nodeId=639';
export const courseCatalogUrl = 'https://catalog.cgu.edu.tw/';
