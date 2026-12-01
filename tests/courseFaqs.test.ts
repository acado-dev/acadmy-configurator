import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { resolveCourseFaqs, ensureCourseDetailsSeed } from '../src/lib/courseDetails';
import { extractCourseDetails, emptyCourseDetails } from '../src/components/courses/CourseDetailsEditor';

const store = new Map<string, string>();
const localStorageStub = {
  getItem: (key: string) => (store.has(key) ? store.get(key)! : null),
  setItem: (key: string, value: string) => { store.set(key, value); },
  removeItem: (key: string) => { store.delete(key); },
  clear: () => store.clear(),
} as unknown as Storage;

describe('Course FAQs', () => {
  beforeEach(() => {
    store.clear();
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: localStorageStub });
  });

  it('shows nothing when a course has no FAQs', () => {
    assert.deepEqual(resolveCourseFaqs({}), []);
  });

  it('renders saved FAQs in order and skips blank questions', () => {
    const faqs = [
      { id: 'f1', question: 'Is there a tuition fee?', answer: 'No tuition fee.' },
      { id: 'f2', question: '   ', answer: 'Never shown.' },
      { id: 'f3', question: 'Do you help with the residence permit?', answer: 'Yes.' },
    ];
    assert.deepEqual(resolveCourseFaqs({ faqs }).map((f) => f.id), ['f1', 'f3']);
  });

  it('seeds the sample course with question and answer pairs and keeps legacy sections', () => {
    ensureCourseDetailsSeed();
    const courses = JSON.parse(localStorage.getItem('courses') || '[]');
    const demo = courses.find((c: { id: string }) => c.id === 'course-demo-fellowship');
    assert.ok(demo, 'sample course is seeded');
    assert.ok(demo.faqs.length >= 5, 'sample course has several FAQs');
    assert.deepEqual(
      demo.faqs.map((f: { question: string }) => f.question).includes('Is there a tuition fee?'),
      true
    );
    assert.deepEqual(
      demo.faqs.every((f: { question: string; answer: string }) => f.question.trim() && f.answer.trim()),
      true
    );
    assert.ok(demo.infoSections.length > 0, 'legacy programme information content is retained');
  });

  it('carries FAQs through the editor form data', () => {
    assert.deepEqual(emptyCourseDetails.faqs, []);
    const faqs = [{ id: 'f1', question: 'Is there a tuition fee?', answer: 'No.' }];
    assert.deepEqual(extractCourseDetails({ faqs }).faqs, faqs);
  });
});
