import { READING_LEVELS, type LevelSlug } from '@readup/reading-engine';
import type { AdminPassage, AdminPassageInput } from '@readup/types';
import { z } from 'zod';

export const OPTION_SLOTS = 4;
export const MAX_QUESTIONS = 5;
export const MIN_PUBLISHED_QUESTIONS = 3;

const LEVEL_SLUGS = READING_LEVELS.map((level) => level.slug) as [LevelSlug, ...LevelSlug[]];

const questionSchema = z
  .object({
    id: z.string().optional(),
    prompt: z.string().trim().min(5, 'Write a question of at least 5 characters.').max(300),
    options: z.array(z.string().trim().max(200, 'Keep options under 200 characters.')).length(OPTION_SLOTS),
    correctIndex: z.number().int().min(0).max(OPTION_SLOTS - 1),
    explanation: z.string().trim().max(500, 'Keep the explanation under 500 characters.'),
  })
  .superRefine((question, ctx) => {
    const firstEmpty = question.options.findIndex((option) => option === '');
    const filled = firstEmpty === -1 ? question.options : question.options.slice(0, firstEmpty);
    if (question.options.slice(filled.length).some((option) => option !== '')) {
      ctx.addIssue({ code: 'custom', path: ['options'], message: 'Fill options in order without gaps.' });
    } else if (filled.length < 2) {
      ctx.addIssue({ code: 'custom', path: ['options'], message: 'Add at least two options.' });
    } else if (new Set(filled.map((option) => option.toLowerCase())).size !== filled.length) {
      ctx.addIssue({ code: 'custom', path: ['options'], message: 'Options must be different from each other.' });
    }
    if (question.correctIndex >= filled.length) {
      ctx.addIssue({ code: 'custom', path: ['correctIndex'], message: 'Mark one of the filled-in options as correct.' });
    }
  });

/** Mirrors the API's AdminPassageDto rules so most mistakes are caught before saving. */
export const passageFormSchema = z
  .object({
    title: z.string().trim().min(3, 'Use at least 3 characters.').max(120),
    summary: z.string().trim().min(10, 'Use at least 10 characters.').max(300),
    topic: z.string().trim().min(2, 'Use at least 2 characters.').max(40),
    content: z.string().trim().min(50, 'A passage needs at least 50 characters.').max(20_000),
    levelSlug: z.union([z.enum(LEVEL_SLUGS), z.literal('')]),
    published: z.boolean(),
    questions: z.array(questionSchema).max(MAX_QUESTIONS),
  })
  .superRefine((passage, ctx) => {
    if (passage.published && passage.questions.length < MIN_PUBLISHED_QUESTIONS) {
      ctx.addIssue({
        code: 'custom',
        path: ['questions'],
        message: `Publishing needs at least ${MIN_PUBLISHED_QUESTIONS} questions. Save as a draft or add more.`,
      });
    }
  });

export type PassageFormValues = z.infer<typeof passageFormSchema>;
export type QuestionFormValues = PassageFormValues['questions'][number];

export const emptyQuestion = (): QuestionFormValues => ({
  prompt: '',
  options: Array.from({ length: OPTION_SLOTS }, () => ''),
  correctIndex: 0,
  explanation: '',
});

export const EMPTY_PASSAGE: PassageFormValues = {
  title: '',
  summary: '',
  topic: '',
  content: '',
  levelSlug: '',
  published: false,
  questions: [emptyQuestion(), emptyQuestion(), emptyQuestion()],
};

export function toFormValues(passage: AdminPassage): PassageFormValues {
  return {
    title: passage.title,
    summary: passage.summary,
    topic: passage.topic,
    content: passage.content,
    levelSlug: passage.levelSlug,
    published: passage.published,
    questions: passage.questions.map((question) => ({
      id: question.id,
      prompt: question.prompt,
      options: Array.from({ length: OPTION_SLOTS }, (_, i) => question.options[i] ?? ''),
      correctIndex: question.correctIndex,
      explanation: question.explanation,
    })),
  };
}

export function toPassageInput(values: PassageFormValues): AdminPassageInput {
  return {
    title: values.title.trim(),
    summary: values.summary.trim(),
    topic: values.topic.trim(),
    content: values.content.trim(),
    levelSlug: values.levelSlug === '' ? undefined : values.levelSlug,
    published: values.published,
    questions: values.questions.map((question) => ({
      ...(question.id ? { id: question.id } : {}),
      prompt: question.prompt.trim(),
      options: question.options.map((option) => option.trim()).filter((option) => option !== ''),
      correctIndex: question.correctIndex,
      explanation: question.explanation.trim(),
    })),
  };
}
