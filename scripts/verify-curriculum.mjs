import assert from 'node:assert/strict';
import { curricula, courseMaps, getCourseMapResource } from '../src/data/curriculum.ts';
import { getRoadmapCourses } from '../src/data/freshman.ts';

const expectedRequiredCredits = new Map([[109, 57], [110, 57], [111, 63], [112, 60], [113, 60], [114, 61], [115, 61]]);
const expectedCourseCounts = new Map([[109, 64], [110, 65], [111, 65], [112, 53], [113, 53], [114, 54], [115, 57]]);
const years = new Set();

for (const curriculum of curricula) {
  const context = `${curriculum.admissionYear} 入學`;
  assert(!years.has(curriculum.admissionYear), `${context}: duplicate cohort`);
  years.add(curriculum.admissionYear);
  assert(['學系', '學程'].includes(curriculum.program), `${context}: invalid program`);
  assert(/^https:\/\/www\.cgu\.edu\.tw\/Uploads\/upload\/.+\.pdf$/.test(curriculum.sourceUrl), `${context}: missing official PDF source`);
  assert(curriculum.revision && /^\d{4}-\d{2}-\d{2}$/.test(curriculum.verifiedOn), `${context}: missing provenance`);
  assert(Array.isArray(curriculum.notes) && curriculum.notes.length, `${context}: missing source notes`);
  assert.equal(curriculum.courses.length, expectedCourseCounts.get(curriculum.admissionYear), `${context}: reviewed course count changed`);
  const seen = new Set();
  let requiredCredits = 0;
  for (const course of curriculum.courses) {
    assert(course.name.trim(), `${context}: missing course name`);
    assert(['upper', 'lower', 'unspecified'].includes(course.semester), `${context}: invalid semester`);
    assert(['required', 'elective'].includes(course.kind), `${context}: invalid course kind`);
    assert(course.grades.length && course.grades.every((grade) => [1, 2, 3, 4].includes(grade)), `${context}: invalid grade`);
    assert(new Set(course.grades).size === course.grades.length, `${context}: repeated grade`);
    assert(Number.isFinite(course.credits) && course.credits >= 0 && course.credits <= 6, `${context}: invalid credits`);
    const key = JSON.stringify([course.name, course.grades, course.semester, course.kind]);
    assert(!seen.has(key), `${context}: duplicate ${course.name}`);
    seen.add(key);
    if (course.kind === 'required') requiredCredits += course.credits;
  }
  assert.equal(requiredCredits, expectedRequiredCredits.get(curriculum.admissionYear), `${context}: required-credit total differs from official PDF`);
  for (const grade of [1, 2, 3, 4]) {
    const gradeCourses = curriculum.courses.filter((course) => course.grades.includes(grade));
    assert.deepEqual(getRoadmapCourses(curriculum, grade), gradeCourses.filter((c) => c.kind === 'required'));
    assert.deepEqual(getRoadmapCourses(curriculum, grade, 'elective'), gradeCourses.filter((c) => c.kind === 'elective'));
  }
  console.log(`${context}: ${curriculum.courses.length} courses, ${requiredCredits} required credits — OK`);
}
assert.equal(years.size, expectedRequiredCredits.size, 'Missing official cohort');

// The 115.10.30 revision changes electives without changing required credits.
// Check the differences between adjacent cohorts, including the PDF symbols.
for (const { admissionYear: year, revision, courses } of curricula) {
  if (year < 112 || year > 115) continue;
  assert.equal(revision, '115.10.30修訂', `${year}: unexpected curriculum revision`);
  const byName = new Map(courses.map((course) => [course.name, course]));
  const checkElective = (name, grade, semester, graduate = false) => {
    const course = byName.get(name);
    assert(course, `${year}: missing ${name}`);
    assert.deepEqual([course.kind, course.grades, course.semester, course.credits, course.group === '碩士班選修'],
      ['elective', [grade], semester, 3, graduate], `${year}: check placement of ${name}`);
  };
  for (const name of ['機器學習與其醫學應用', 'AI晶片設計', '人工智慧與臨床決策']) {
    checkElective(name, 4, 'lower', true);
  }
  if (year >= 113) checkElective('人工智慧與音樂導論', 4, 'upper', true);
  else assert(!byName.has('人工智慧與音樂導論'));
  if (year >= 114) checkElective('全端智慧系統實務', 2, 'lower');
  else assert(!byName.has('全端智慧系統實務'));
  checkElective(year >= 114 ? '電腦網路' : '計算機網路', 2, 'lower');
  for (const name of ['實習(2)', '健康資料管理與分析', '語音處理', '深度學習專題']) {
    assert(!byName.has(name), `${year}: removed elective ${name} still listed`);
  }
  const withMark = (mark) => courses.filter((c) => c.note?.includes(mark)).map((c) => c.name).sort();
  assert.deepEqual(withMark('✽'), year === 112 ? ['虛擬與擴充實境'] : [], `${year}: cross-cohort note`);
  assert.deepEqual(withMark('健康數據科學研究所'), year === 114 ? ['基因組數據科學'] : [], `${year}: credit recognition note`);
  const both = ['智慧物聯網', '智慧網宇實體系統', '量子計算導論', '生物資訊分析', '臨床資訊工程', '進階人工智慧程式設計'];
  assert.deepEqual(withMark('★'), [...both, '資安結構'].sort(), `${year}: English instruction`);
  const advanced = [...both, '醫學影像處理'];
  if (year >= 113) advanced.push('平行程式設計');
  if (year === 113) advanced.push('計算機網路');
  assert.deepEqual(withMark('進階課程'), advanced.sort(), `${year}: advanced courses`);
}
console.log('115.10.30 reviewed electives and course annotations — OK');

// Official course maps currently exist only for these listed admission years.
// Missing years must lead to their own curriculum PDF, never another year's map.
const reviewedMapUrls = new Map([
  [113, 'https://www.cgu.edu.tw/Uploads/upload/68012c8c-1d2f-4dc6-8332-dd08e29d9e78.pdf'],
  [114, 'https://www.cgu.edu.tw/Uploads/upload/eee92e16-09d2-4af1-bf2c-634dc22b2a6d.pdf'],
]);
assert.deepEqual(courseMaps.map((item) => item.admissionYear).sort(), [...reviewedMapUrls.keys()], 'Reviewed official map years changed');
for (const map of courseMaps) {
  assert(years.has(map.admissionYear), 'Course map must identify a supported admission year');
  assert.equal(map.sourceUrl, reviewedMapUrls.get(map.admissionYear), `${map.admissionYear}: official map URL differs from reviewed source`);
  assert(/^\d{4}-\d{2}-\d{2}$/.test(map.verifiedOn), 'Course map verification date missing');
}
for (const curriculum of curricula) {
  const resource = getCourseMapResource(curriculum);
  const expectedMap = reviewedMapUrls.get(curriculum.admissionYear);
  assert(resource.label.includes(String(curriculum.admissionYear)), 'Resource label must identify the selected admission year');
  if (expectedMap) {
    assert.equal(resource.kind, 'map');
    assert.equal(resource.url, expectedMap, 'Map must match the selected admission year');
    assert.equal(resource.note, undefined, 'Existing course maps must not show missing-map text');
  } else {
    assert.equal(resource.kind, 'curriculum');
    assert.equal(resource.url, curriculum.sourceUrl, 'Missing-map fallback must use the selected admission year curriculum');
    assert(resource.label.includes('科目表'), 'Curriculum fallback must not be labelled as a course map');
    assert(resource.note?.includes(String(curriculum.admissionYear)), 'Missing-map note must identify the selected admission year');
    assert(resource.note?.includes('尚未提供'), 'Missing-map state must be explicit');
    assert(![...reviewedMapUrls.values()].includes(resource.url), 'Missing-map fallback must not link another admission year map');
  }
}
console.log('Official 113/114 course maps and cohort-specific curriculum fallbacks — OK');
