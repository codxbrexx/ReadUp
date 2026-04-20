'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api, unwrapApiResponse } from '@/lib/api';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/useAuthStore';
import { useHydrated } from '@/hooks/useHydrated';
import { motion, AnimatePresence } from 'framer-motion';
import type { QuizQuestion, QuizSubmissionResponse } from '@/lib/types';
import { CheckCircle, Circle, ArrowRight, BookOpen } from 'lucide-react';

export default function QuizPage() {
  const params = useParams();
  const router = useRouter();
  const passageId = params.id as string;
  const { isAuthenticated, isGuest } = useAuthStore();
  const hydrated = useHydrated();
  const canAccessQuiz = hydrated && isAuthenticated && !isGuest;

  useEffect(() => {
    if (hydrated && !isAuthenticated) router.replace('/login');
    if (hydrated && isGuest) {
      toast.info('Create an account to take the comprehension quiz');
      router.replace('/register');
    }
  }, [hydrated, isAuthenticated, isGuest, router]);

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  // selectedIndex per question id
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const [currentQ, setCurrentQ] = useState(0);

  useEffect(() => {
    if (!canAccessQuiz || !passageId) return;

    let isMounted = true;

    const fetchQuiz = async () => {
      try {
        const res = await api.get(`/quiz/passage/${passageId}`);
        const data = unwrapApiResponse<QuizQuestion[]>(res.data);
        const qs: QuizQuestion[] = Array.isArray(data)
          ? data
          : Array.isArray(res.data?.questions)
          ? res.data.questions
          : [];
        if (isMounted) {
          setQuestions(qs);
        }
      } catch {
        if (isMounted) {
          toast.error('Failed to load quiz questions');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void fetchQuiz();

    return () => {
      isMounted = false;
    };
  }, [canAccessQuiz, passageId]);

  const handleSelect = (questionId: string, optionIndex: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleSubmit = async () => {
    const answeredCount = Object.keys(answers).length;
    if (answeredCount < questions.length) {
      toast.error(`Please answer all ${questions.length} questions (${answeredCount}/${questions.length} answered)`);
      return;
    }
    setIsSubmitting(true);
    try {
      // Correct API shape: { answers: [{ questionId, answer }] }
      // 'answer' is the selected option string (not index)
      const formattedAnswers = questions.map((q) => ({
        questionId: q.id,
        answer: q.options[answers[q.id]],
      }));

      const res = await api.post('/quiz/submit', { answers: formattedAnswers });
      const result = unwrapApiResponse<QuizSubmissionResponse>(res.data);
      const nextScore = result?.scorePercentage ?? 0;
      setScore(Math.round(nextScore));
      toast.success('Quiz submitted!');
    } catch {
      toast.error('Failed to submit quiz');
    } finally {
      setIsSubmitting(false);
    }
  };

  const progress = questions.length > 0 ? Math.round((Object.keys(answers).length / questions.length) * 100) : 0;

  // ── Loading ──
  if (!hydrated || isLoading) {
    return (
      <main className="min-h-screen flex justify-center items-center" style={{ background: '#0c0e12' }}>
        <div className="flex flex-col items-center gap-4">
          <span className="material-symbols-outlined text-4xl animate-spin text-primary">progress_activity</span>
          <p className="font-label text-xs uppercase tracking-widest text-on-surface-variant">Loading Questions…</p>
        </div>
      </main>
    );
  }

  // ── Results screen ──
  if (score !== null) {
    const grade = score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : score >= 40 ? 'Fair' : 'Needs Work';
    const gradeColor = score >= 80 ? '#eec224' : score >= 60 ? '#86efac' : score >= 40 ? '#fbbf24' : '#ed7f64';

    return (
      <main className="min-h-screen flex items-center justify-center p-6" style={{ background: '#0c0e12' }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="max-w-md w-full p-12 text-center flex flex-col gap-6"
          style={{ background: '#111319', border: '1px solid rgba(238,194,36,0.1)' }}
        >
          <div
            className="w-16 h-16 mx-auto flex items-center justify-center"
            style={{ background: `${gradeColor}18`, border: `1px solid ${gradeColor}40` }}
          >
            <BookOpen size={28} style={{ color: gradeColor }} />
          </div>

          <div>
            <p className="font-label text-xs uppercase tracking-widest mb-2" style={{ color: 'rgba(165,171,185,0.5)' }}>
              Comprehension Score
            </p>
            <div className="font-headline leading-none mb-1" style={{ fontSize: '5rem', color: gradeColor }}>
              {score}%
            </div>
            <p className="font-label text-sm uppercase tracking-widest" style={{ color: gradeColor }}>
              {grade}
            </p>
          </div>

          {/* Score bar */}
          <div className="w-full h-1 bg-surface-container-low">
            <motion.div
              className="h-full"
              initial={{ width: 0 }}
              animate={{ width: `${score}%` }}
              transition={{ delay: 0.4, duration: 0.8 }}
              style={{ background: gradeColor }}
            />
          </div>

          <div className="space-y-3 pt-2">
            <button
              onClick={() => router.push('/dashboard')}
              className="w-full flex items-center justify-center gap-2 font-label font-bold text-xs uppercase tracking-widest py-3 transition-all duration-150"
              style={{ background: 'linear-gradient(135deg,#eec224,#f59e0b)', color: '#0c0e12' }}
            >
              Return to Library
              <ArrowRight size={14} />
            </button>
            <button
              onClick={() => router.push(`/practice/${passageId}`)}
              className="w-full font-label text-xs uppercase tracking-widest py-3 transition-all duration-150"
              style={{ border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(165,171,185,0.6)' }}
            >
              Practice Again
            </button>
          </div>
        </motion.div>
      </main>
    );
  }

  const q = questions[currentQ];

  // ── No questions state ──
  if (questions.length === 0) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-6 p-6" style={{ background: '#0c0e12' }}>
        <h2 className="font-headline text-3xl text-on-surface">No quiz questions yet</h2>
        <p className="font-label text-xs uppercase tracking-widest text-on-surface-variant">
          This passage doesn&apos;t have comprehension questions yet.
        </p>
        <button
          onClick={() => router.push('/dashboard')}
          className="font-label text-xs uppercase tracking-widest py-3 px-8"
          style={{ background: 'linear-gradient(135deg,#eec224,#f59e0b)', color: '#0c0e12' }}
        >
          Back to Library
        </button>
      </main>
    );
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#0c0e12' }}>
      {/* Nav */}
      <nav style={{ background: '#111319', borderBottom: '1px solid rgba(255,255,255,0.06)' }} className="w-full px-8 py-4 sticky top-0 z-50">
        <div className="flex justify-between items-center max-w-3xl mx-auto">
          <div>
            <span className="font-label text-xs uppercase tracking-widest" style={{ color: '#eec224' }}>
              Comprehension Quiz
            </span>
            <p className="font-label text-[10px] uppercase tracking-widest mt-0.5" style={{ color: 'rgba(165,171,185,0.4)' }}>
              Question {currentQ + 1} of {questions.length}
            </p>
          </div>
          <div className="flex items-center gap-4">
            {/* Progress indicator */}
            <div className="flex gap-1">
              {questions.map((_, i) => (
                <div
                  key={i}
                  className="w-2 h-2 rounded-full transition-all duration-200"
                  style={{
                    background: answers[questions[i]?.id] !== undefined
                      ? '#eec224'
                      : i === currentQ
                      ? 'rgba(238,194,36,0.3)'
                      : 'rgba(255,255,255,0.1)',
                    transform: i === currentQ ? 'scale(1.3)' : 'scale(1)',
                  }}
                />
              ))}
            </div>
            <span className="font-label text-xs" style={{ color: 'rgba(165,171,185,0.5)' }}>
              {Object.keys(answers).length}/{questions.length}
            </span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="max-w-3xl mx-auto mt-3 h-px" style={{ background: 'rgba(255,255,255,0.06)' }}>
          <div className="h-full bg-primary transition-all duration-500"
            style={{ width: `${progress}%` }} />
        </div>
      </nav>

      {/* Question area */}
      <main className="flex-grow flex flex-col items-center px-4 py-10">
        <div className="w-full max-w-3xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQ}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {/* Question */}
              <div className="mb-8">
                <span className="font-label text-[10px] uppercase tracking-widest mb-3 block" style={{ color: 'rgba(238,194,36,0.6)' }}>
                  Question {currentQ + 1}
                </span>
                <h2 className="font-headline text-2xl md:text-3xl text-on-surface leading-tight">
                  {q.questionText}
                </h2>
              </div>

              {/* Options */}
              <div className="space-y-3">
                {q.options.map((opt, idx) => {
                  const isSelected = answers[q.id] === idx;
                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelect(q.id, idx)}
                      className="w-full text-left px-6 py-5 flex items-center gap-4 font-label text-sm transition-all duration-150"
                      style={{
                        background: isSelected ? 'rgba(238,194,36,0.08)' : 'rgba(255,255,255,0.03)',
                        border: `1px solid ${isSelected ? 'rgba(238,194,36,0.4)' : 'rgba(255,255,255,0.07)'}`,
                        color: isSelected ? '#eec224' : 'rgba(165,171,185,0.8)',
                      }}
                    >
                      {isSelected
                        ? <CheckCircle size={16} style={{ color: '#eec224', flexShrink: 0 }} />
                        : <Circle size={16} style={{ color: 'rgba(165,171,185,0.3)', flexShrink: 0 }} />
                      }
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation buttons */}
          <div className="flex justify-between items-center mt-10">
            <button
              onClick={() => setCurrentQ((q) => Math.max(0, q - 1))}
              disabled={currentQ === 0}
              className="font-label text-xs uppercase tracking-widest px-6 py-3 disabled:opacity-30 transition-all duration-150"
              style={{ border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(165,171,185,0.6)' }}
            >
              ← Previous
            </button>

            {currentQ < questions.length - 1 ? (
              <button
                onClick={() => setCurrentQ((q) => q + 1)}
                className="font-label font-bold text-xs uppercase tracking-widest px-8 py-3 flex items-center gap-2 transition-all duration-150"
                style={{ background: 'rgba(238,194,36,0.1)', border: '1px solid rgba(238,194,36,0.25)', color: '#eec224' }}
              >
                Next
                <ArrowRight size={14} />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={isSubmitting || Object.keys(answers).length < questions.length}
                className="font-label font-bold text-xs uppercase tracking-widest px-8 py-3 flex items-center gap-2 transition-all duration-150 disabled:opacity-40"
                style={{ background: 'linear-gradient(135deg,#eec224,#f59e0b)', color: '#0c0e12' }}
              >
                {isSubmitting ? 'Submitting…' : 'Submit Answers'}
                <CheckCircle size={14} />
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
