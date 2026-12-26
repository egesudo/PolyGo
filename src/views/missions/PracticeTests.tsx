import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { supabase } from '../../supabaseClient';
import { callAi, AiError } from '../../lib/aiClient';
import { toCefr } from '../../lib/levels';
import AiErrorNotice from '../../components/AiErrorNotice';
import { Button, Card, Chip, Poly, ProgressBar, cx } from '../../ui';

type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';
type TestKind = 'language' | 'professional';
interface TestTrack { name: string; sub: string; type: TestKind }
interface Question { id: number; question: string; options: string[]; correct: number }

const DIFFICULTIES: Difficulty[] = ['Beginner', 'Intermediate', 'Advanced'];

const LANGUAGE_TESTS: TestTrack[] = [
  { name: 'English', sub: 'IELTS/TOEFL Prep' },
  { name: 'Spanish', sub: 'DELE/SIELE Expert' },
  { name: 'French', sub: 'DELF/DALF Master' },
  { name: 'German', sub: 'TestDaF Specialized' },
  { name: 'Italian', sub: 'CELI Proficiency' },
  { name: 'Portuguese', sub: 'Business Fluency' },
  { name: 'Russian', sub: 'TORFL Grammar' },
  { name: 'Japanese', sub: 'JLPT N1/N2 Focus' },
  { name: 'Swedish', sub: 'Expert Comms' },
  { name: 'Turkish', sub: 'Professional Use' },
].map((t) => ({ ...t, type: 'language' as const }));

const WORK_TESTS: TestTrack[] = [
  { name: 'Business', sub: 'Meetings & Negotiating' },
  { name: 'Medical', sub: 'Patient Care & Terminology' },
  { name: 'IT & Dev', sub: 'Technical Documentation' },
  { name: 'Engineering', sub: 'Precision Vocabulary' },
  { name: 'Aviation', sub: 'Radio & Protocol' },
  { name: 'Tourism', sub: 'Hospitality Management' },
  { name: 'Academic', sub: 'Research & Lecturing' },
  { name: 'Legal', sub: 'Contract Law & Formal' },
  { name: 'Marketing', sub: 'Copywriting & Sales' },
  { name: 'Architecture', sub: 'Design & Presentation' },
].map((t) => ({ ...t, type: 'professional' as const }));

/** AI-written multiple-choice tests. State lives only in this tab; a refresh starts over. */
export default function PracticeTests({ session, level }: { session: any; level: number }) {
  const navigate = useNavigate();
  const [step, setStep] = useState<'selection' | 'test' | 'results'>('selection');
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [test, setTest] = useState<TestTrack | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<AiError | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (step !== 'test' || !test || questions.length > 0) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    (async () => {
      try {
        const made = await callAi<{ question: string; options: string[]; correct: number }[]>('practice-test', {
          testName: test.name,
          level: toCefr(difficulty),
          kind: test.type === 'language' ? 'language' : 'job',
        });
        if (!cancelled) setQuestions(made.map((q, i) => ({ id: i, ...q })));
      } catch (err) {
        console.error('Failed to generate questions:', err);
        if (!cancelled) setError(err instanceof AiError ? err : new AiError('upstream', 'The AI tutor is busy, please try again.'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, test, attempt]);

  const begin = (t: TestTrack) => {
    setTest(t);
    setQuestions([]);
    setIndex(0);
    setScore(0);
    setError(null);
    setStep('test');
  };

  const backToList = () => {
    setStep('selection');
    setQuestions([]);
    setIndex(0);
    setScore(0);
    setError(null);
  };

  const answer = (choice: number) => {
    const q = questions[index];
    const newScore = choice === q.correct ? score + 1 : score;
    setScore(newScore);
    if (index < questions.length - 1) {
      setIndex(index + 1);
      return;
    }
    const total = questions.length;
    const successRate = (newScore / total) * 100;
    if (session?.user) {
      supabase.from('test_results').insert([{
        test_name: test?.name || 'General Test',
        difficulty,
        correct_answers: newScore,
        total_questions: total,
        success_rate: parseFloat(successRate.toFixed(2)),
        score: parseFloat(successRate.toFixed(2)),
      }]).then(({ error: err }) => {
        if (err) console.error('Error saving test result:', err.message);
        else localStorage.removeItem(`dashboard_cache_${session.user.id}`);
      });
    }
    setStep('results');
  };

  if (step === 'test' && test) {
    const q = questions[index];
    return (
      <div className="space-y-4">
        <Card className="flex flex-wrap items-center gap-3 p-4">
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-2xl font-bold">{test.name} test</h2>
            <div className="mt-1 flex flex-wrap gap-2"><Chip variant="level">{difficulty}</Chip></div>
          </div>
          <Button variant="secondary" size="sm" onClick={backToList}>Leave test</Button>
          {questions.length > 0 && (
            <div className="w-full space-y-1">
              <p className="font-pixel text-xs">QUESTION {index + 1} OF {questions.length}</p>
              <ProgressBar value={index} max={questions.length} label="Test progress" />
            </div>
          )}
        </Card>

        {error && questions.length === 0 ? (
          <AiErrorNotice error={error} onRetry={() => setAttempt((n) => n + 1)} onCreateAccount={() => navigate('/auth')} />
        ) : loading || !q ? (
          <Card className="flex flex-col items-center gap-3 p-10 text-center" role="status">
            <Poly level={level} mood="thinking" size={72} />
            <p className="font-bold">Poly is writing your test…</p>
          </Card>
        ) : (
          <Card className="space-y-5 p-5 sm:p-6">
            <h3 className="text-xl font-bold sm:text-2xl">{q.question}</h3>
            <div className="grid gap-3 md:grid-cols-2">
              {q.options.map((opt, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => answer(i)}
                  className="flex min-h-14 items-center gap-3 rounded-card border-[3px] border-ink bg-card p-3 text-left font-medium shadow-brutal-sm transition-transform hover:-translate-y-0.5"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-btn border-2 border-ink bg-sun font-bold">
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="min-w-0 break-words">{opt}</span>
                </button>
              ))}
            </div>
          </Card>
        )}
      </div>
    );
  }

  if (step === 'results' && test) {
    const total = questions.length || 1;
    return (
      <Card className="mx-auto flex max-w-md flex-col items-center gap-4 p-6 text-center">
        <Poly level={level} mood={score / total >= 0.5 ? 'celebrate' : 'gentle'} variant="full" size={130} />
        <h2 className="font-pixel text-sm">TEST COMPLETE</h2>
        <p className="font-medium">You finished the {test.name} test.</p>
        <div className="flex gap-8">
          <div><p className="text-3xl font-bold">{score}</p><p className="font-pixel text-xs">CORRECT</p></div>
          <div><p className="text-3xl font-bold">{questions.length - score}</p><p className="font-pixel text-xs">WRONG</p></div>
        </div>
        <p className="text-5xl font-bold">{((score / total) * 100).toFixed(0)}%</p>
        <Button className="w-full" onClick={backToList}>Take another test</Button>
      </Card>
    );
  }

  const group = (title: string, items: TestTrack[]) => (
    <section className="space-y-3">
      <h2 className="text-xl font-bold">{title}</h2>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((t) => (
          <li key={t.name}>
            <button
              type="button"
              disabled={!difficulty}
              onClick={() => begin(t)}
              aria-label={`Start the ${t.name} test`}
              className={cx(
                'flex min-h-20 w-full flex-col gap-1 rounded-card border-[3px] border-ink bg-card p-4 text-left shadow-brutal-sm transition-transform',
                difficulty ? 'hover:-translate-y-0.5' : 'cursor-not-allowed opacity-60',
              )}
            >
              <span className="text-lg font-bold">{t.name}</span>
              <span className="text-sm text-muted">{t.sub}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );

  return (
    <div className="space-y-6">
      <Card className="space-y-3 p-4 sm:p-5">
        <p className="font-medium">A quick multiple-choice check written by AI: 10–12 questions. Pick a level, then a test.</p>
        <fieldset className="space-y-1.5">
          <legend className="text-sm font-bold">Level</legend>
          <div className="flex flex-wrap gap-2">
            {DIFFICULTIES.map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={difficulty === d}
                onClick={() => setDifficulty(d)}
                className={cx(
                  'min-h-11 rounded-btn border-[3px] border-ink px-4 font-bold',
                  difficulty === d ? 'bg-sky text-white' : 'bg-card text-ink',
                )}
              >
                {d}
              </button>
            ))}
          </div>
        </fieldset>
        {!difficulty && <p className="text-sm text-muted">Pick a level to unlock the tests.</p>}
      </Card>
      {group('Language tests', LANGUAGE_TESTS)}
      {group('Work tests', WORK_TESTS)}
    </div>
  );
}
