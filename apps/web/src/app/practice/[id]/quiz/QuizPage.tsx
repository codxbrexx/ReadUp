'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { toast } from 'sonner';

interface Question {
  id: string;
  text: string;
  options: string[]; // Let's presume the API wraps options loosely or we fetch specifically
}

export default function QuizPage() {
  const params = useParams();
  const router = useRouter();
  const passageId = params.id as string;
  
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [score, setScore] = useState<number | null>(null);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const res = await api.get(`/quiz/passage/${passageId}`);
        setQuestions(res.data.data.questions);
      } catch (err) {
        toast.error('Failed to load quiz');
      } finally {
        setIsLoading(false);
      }
    };
    fetchQuiz();
  }, [passageId]);

  const handleSelect = (questionId: string, option: string) => {
    setAnswers({ ...answers, [questionId]: option });
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length !== questions.length) {
      toast.error('Please answer all questions');
      return;
    }
    
    setIsSubmitting(true);
    try {
      const formattedAnswers = Object.entries(answers).map(([questionId, selectedOption]) => ({
        questionId,
        selectedOption
      }));
      
      const res = await api.post('/quiz/submit', {
        passageId,
        answers: formattedAnswers
      });
      
      setScore(res.data.data.accuracy);
      toast.success('Quiz submitted successfully!');
    } catch (err) {
      toast.error('Failed to submit quiz');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <main className="min-h-screen flex justify-center items-center bg-surface">
        <span className="material-symbols-outlined text-4xl animate-spin text-primary">progress_activity</span>
      </main>
    );
  }

  // Quiz Results State
  if (score !== null) {
    return (
       <main className="min-h-screen flex justify-center items-center bg-surface p-4 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-50 z-0 pointer-events-none"></div>
          <div className="relative z-10 max-w-md w-full bg-surface-container-low p-12 text-center ambient-glow border border-outline-variant/15 flex flex-col gap-6">
             <span className="material-symbols-outlined text-5xl text-primary mb-2">verified</span>
             <h2 className="font-headline text-4xl text-on-surface">Analysis Complete</h2>
             <p className="font-label text-xs uppercase tracking-widest text-on-surface-variant">Comprehension Rating</p>
             <div className="text-[5rem] font-headline text-primary leading-none my-4">
               {score}%
             </div>
             
             <button 
                onClick={() => router.push('/')}
                className="w-full mt-8 bg-primary text-on-primary py-4 font-bold font-label uppercase tracking-widest text-xs hover:bg-primary-dim transition-colors"
             >
                Return to Dashboard
             </button>
          </div>
       </main>
    )
  }

  return (
    <div className="bg-surface text-on-surface font-body min-h-screen flex flex-col">
       {/* TopNavBar Minified */}
       <nav className="bg-[#111319] w-full px-8 py-4 sticky top-0 z-50 border-b border-surface-container-low/50">
        <div className="flex justify-between items-center max-w-[1440px] mx-auto">
          <span className="text-xl font-black tracking-tighter text-[#eec224] font-label uppercase">CHRONOMETER</span>
          <span className="font-label text-xs uppercase tracking-widest text-on-surface-variant">Comprehension Verification</span>
        </div>
      </nav>

      <main className="flex-grow max-w-3xl mx-auto w-full px-4 py-16">
        <h1 className="text-4xl font-headline mb-12 text-center">Reading Comprehension</h1>
        
        <div className="space-y-12">
          {questions.map((q, qIndex) => (
            <div key={q.id} className="bg-surface-container-low p-8 border border-outline-variant/15 relative">
              <span className="absolute -top-3 -left-3 w-8 h-8 bg-primary text-on-primary flex items-center justify-center font-bold text-sm font-label">
                {qIndex + 1}
              </span>
              <p className="text-xl mb-6 text-on-surface font-headline">{q.text}</p>
              <div className="flex flex-col gap-3">
                {q.options.map((opt, optIdx) => {
                  const isSelected = answers[q.id] === opt;
                  return (
                    <button 
                      key={optIdx}
                      onClick={() => handleSelect(q.id, opt)}
                      className={`text-left px-6 py-4 font-label text-sm border transition-colors duration-200 ${
                        isSelected 
                        ? 'border-primary bg-primary/10 text-primary' 
                        : 'border-outline-variant/30 text-on-surface hover:bg-surface-container-high'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <button 
            disabled={isSubmitting}
            onClick={handleSubmit}
            className="bg-primary text-on-primary px-12 py-4 font-bold font-label uppercase tracking-widest text-sm hover:bg-primary-dim transition-colors disabled:opacity-50 inline-flex items-center gap-2"
          >
            {isSubmitting ? 'Evaluating...' : 'Submit Answers'}
            <span className="material-symbols-outlined text-[16px]">task_alt</span>
          </button>
        </div>
      </main>
    </div>
  );
}
