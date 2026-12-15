// ISTQB CTFL v4.0.1 dersleri için ortak yardımcılar: ders üretici, ISTQB etiketi (tests.meta.istqb) ve kaynak listesi.
// Etiket şema değişikliği gerektirmez: Lesson.tests JSON alanındaki `meta.istqb` içinde tutulur.
import { taLesson } from './ta-helpers.mjs';

export const SYLLABUS_VERSION = 'CTFL v4.0.1';
const verifiedEdition = 'Doğrulandı · ISTQB CTFL v4.0.1 resmî syllabus · 15.12.2026';
const draftEdition = 'Taslak · ISTQB CTFL v4.0.1; bu dersin ayrıntıları resmî metinle satır satır doğrulanamadı';

const syllabusPage = (edition) => ['ISTQB · CTFL v4.0 resmî sayfası', 'https://www.istqb.org/certifications/certified-tester-foundation-level-ctfl-v4-0', edition];
const syllabusPdf = (edition) => ['ISTQB · CTFL Syllabus v4.0.1 (PDF)', 'https://www.istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf', edition];
// Türkçe karşılıklar bu kursun kendi çevirisidir; resmî Turkish Testing Board sözlüğüyle karşılaştırılamadı.
const glossary = ['ISTQB Glossary (terimlerin İngilizce aslı)', 'https://glossary.istqb.org/', 'Taslak · Türkçe karşılıklar resmî TTB sözlüğüyle doğrulanamadı'];

// meta: { section: '4.2.1', lo: ['FL-4.2.1'], k: 'K3', verified: boolean }
export function istqbLesson(moduleId, slug, title, summary, explanation, objectives, cfg, meta) {
  const edition = meta.verified ? verifiedEdition : draftEdition;
  const lesson = taLesson(moduleId, slug, title, summary, explanation, objectives, {
    sources: [syllabusPage(edition), syllabusPdf(edition), glossary],
    ...cfg,
  });
  lesson.tests.meta = { istqb: { syllabus: SYLLABUS_VERSION, ...meta } };
  return lesson;
}

export function tagExisting(lesson, meta) {
  const edition = meta.verified ? verifiedEdition : draftEdition;
  lesson.sources = [syllabusPage(edition), syllabusPdf(edition), glossary];
  lesson.tests.meta = { istqb: { syllabus: SYLLABUS_VERSION, ...meta } };
  return lesson;
}
