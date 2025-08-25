"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type BackendQuestion = {
  coefficient: number;
  offset: number;
  right_side: number;
  solution: number;
  text: string;
  difficulty?: string;
};

type HintResponse = { hint: string };
type HistoryItemPayload = { question: BackendQuestion; correct: boolean; time_ms: number };
type AdaptiveResponse = { question: BackendQuestion };
type Mode = "adaptive" | "easy" | "normal" | "hard";
async function fetchSolutionSteps(q: AlgebraQuestion): Promise<string[]> {
  const res = await fetch("http://localhost:8000/api/solution", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      question: {
        coefficient: q.coefficient,
        offset: q.offset,
        right_side: q.rightSide,
        solution: q.solution,
        text: q.text,
        difficulty: q.difficulty ?? "normal",
        form: q.form ?? "linear",
      },
    }),
  });
  const data = (await res.json()) as { steps: string[] };
  return data.steps ?? [];
}

function SolutionSteps({ question }: { question: AlgebraQuestion }) {
  const [steps, setSteps] = useState<string[] | null>(null);
  useEffect(() => {
    (async () => {
      const s = await fetchSolutionSteps(question);
      setSteps(s);
    })();
  }, [question]);
  if (!steps) return <div className="text-sm text-muted-foreground">Loading steps…</div>;
  return (
    <ol className="list-decimal pl-5 mt-2 text-sm">
      {steps.map((s, i) => (
        <li key={i} className="leading-relaxed">{s}</li>
      ))}
    </ol>
  );
}

// type Milliseconds = number;

type AlgebraQuestion = {
  coefficient: number;
  offset: number;
  rightSide: number;
  solution: number;
  text: string;
  difficulty?: string;
  form?: string;
};

async function fetchQuestion(mode: Mode): Promise<AlgebraQuestion> {
  const url =
    mode === "adaptive"
      ? "http://localhost:8000/api/question"
      : `http://localhost:8000/api/question?difficulty=${mode}`;
  const res = await fetch(url, { cache: "no-store" });
  const data: BackendQuestion = await res.json();
  return {
    coefficient: data.coefficient,
    offset: data.offset,
    rightSide: data.right_side,
    solution: data.solution,
    text: data.text,
    difficulty: data.difficulty,
    form: (data as any).form,
  };
}

function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");
  return `${mm}:${ss}`;
}

export default function Blitz() {
  const TOTAL_TIME_SECONDS = 1.5 * 60; // 1 minute and 30 seconds

  const [remainingSeconds, setRemainingSeconds] = useState<number>(TOTAL_TIME_SECONDS);
  const [currentQuestion, setCurrentQuestion] = useState<AlgebraQuestion | null>(null);
  const [answer, setAnswer] = useState<string>("");
  const [score, setScore] = useState<number>(0);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [hint, setHint] = useState<string>("");
  const [questionStartMs, setQuestionStartMs] = useState<number>(Date.now());
  const [mode, setMode] = useState<Mode>("adaptive");
  const [attempts, setAttempts] = useState<Array<{ question: AlgebraQuestion; given: string; correct: boolean; timeMs: number }>>([]);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const timeDisplay = useMemo(() => formatTime(remainingSeconds), [remainingSeconds]);

  useEffect(() => {
    if (isGameOver) return;
    timerRef.current = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearIntervalIfNeeded();
          setIsGameOver(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return clearIntervalIfNeeded;
  }, [isGameOver]);

  useEffect(() => {
    // initial question
    (async () => {
      const q = await fetchQuestion(mode);
      setCurrentQuestion(q);
      setQuestionStartMs(Date.now());
      setHint("");
    })();
  }, [mode]);

  useEffect(() => {
    // auto-hint after 15s without submission
    if (!currentQuestion || isGameOver) return;
    setHint("");
    const id = setTimeout(async () => {
      try {
        const res = await fetch("http://localhost:8000/api/hint", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: {
              coefficient: currentQuestion.coefficient,
              offset: currentQuestion.offset,
              right_side: currentQuestion.rightSide,
              solution: currentQuestion.solution,
              text: currentQuestion.text,
              difficulty: currentQuestion.difficulty ?? "normal",
            },
          }),
        });
        const data: HintResponse = await res.json();
        setHint(data.hint);
      } catch {
        // ignore hint errors
      }
    }, 15000);
    return () => clearTimeout(id);
  }, [currentQuestion, isGameOver]);

  const clearIntervalIfNeeded = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const submitAnswer = useCallback(async () => {
    if (isGameOver || !currentQuestion) return;
    const numeric = Number(answer.trim());
    if (!Number.isFinite(numeric)) return;
    const isCorrect = Math.abs(numeric - currentQuestion.solution) < 1e-9;
    if (isCorrect) setScore((s) => s + 1);
    setAttempts((prev) => [...prev, { question: currentQuestion, given: answer.trim(), correct: isCorrect, timeMs }]);

    const timeMs = Date.now() - questionStartMs;
    try {
      if (mode === "adaptive") {
        // Send cumulative recent history (up to last 10)
        const recent = [...attempts, { question: currentQuestion, given: answer.trim(), correct: isCorrect, timeMs }].slice(-10);
        const history = recent.map((a) => ({
          question: {
            coefficient: a.question.coefficient,
            offset: a.question.offset,
            right_side: a.question.rightSide,
            solution: a.question.solution,
            text: a.question.text,
            difficulty: a.question.difficulty ?? "normal",
          },
          correct: a.correct,
          time_ms: a.timeMs,
        }));
        const res = await fetch("http://localhost:8000/api/question/adaptive", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ history }),
        });
        const data: AdaptiveResponse = await res.json();
        const nextQ = data.question;
        setCurrentQuestion({
          coefficient: nextQ.coefficient,
          offset: nextQ.offset,
          rightSide: nextQ.right_side,
          solution: nextQ.solution,
          text: nextQ.text,
          difficulty: nextQ.difficulty,
        });
      } else {
        // Fixed difficulty: fetch next question at chosen mode
        const q = await fetchQuestion(mode);
        setCurrentQuestion(q);
      }
      setQuestionStartMs(Date.now());
      setHint("");
      setAnswer("");
    } catch {
      // Fallback to fixed-difficulty fetch on any error
      const q = await fetchQuestion(mode);
      setCurrentQuestion(q);
      setQuestionStartMs(Date.now());
      setHint("");
      setAnswer("");
    }
  }, [answer, currentQuestion, isGameOver, questionStartMs, mode]);

  const restart = useCallback(() => {
    clearIntervalIfNeeded();
    setRemainingSeconds(TOTAL_TIME_SECONDS);
    setScore(0);
    setIsGameOver(false);
    (async () => {
      const q = await fetchQuestion(mode);
      setCurrentQuestion(q);
      setQuestionStartMs(Date.now());
      setHint("");
      setAnswer("");
    })();
  }, [TOTAL_TIME_SECONDS, mode]);

  return (
    <div className="min-h-[calc(100vh-6rem)] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-xl">
        <div className="flex items-center justify-between mb-4">
          <div className="px-3 py-1 rounded bg-secondary text-secondary-foreground">
            Time: {timeDisplay}
          </div>
          <div className="px-3 py-1 rounded bg-secondary text-secondary-foreground">
            Score: {score}
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Algebritz Blitz</CardTitle>
            <CardDescription>Solve for x</CardDescription>
          </CardHeader>
          <CardContent>
            {!isGameOver ? (
              <div className="grid gap-4">
                <div className="flex items-center gap-2">
                  <label className="text-sm text-muted-foreground">Mode</label>
                  <select
                    value={mode}
                    onChange={(e) => {
                      const next = e.target.value as Mode;
                      setMode(next);
                      // reset game state on mode change
                      setScore(0);
                      setIsGameOver(false);
                      setRemainingSeconds(TOTAL_TIME_SECONDS);
                    }}
                    className="border rounded px-2 py-1 text-sm"
                  >
                    <option value="adaptive">Adaptive</option>
                    <option value="easy">Easy</option>
                    <option value="normal">Normal</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
                <div className="text-2xl font-semibold text-center">
                  {currentQuestion ? currentQuestion.text : "Loading..."}
                </div>
                {hint && (
                  <div className="rounded bg-secondary/40 text-sm text-muted-foreground px-3 py-2 w-full whitespace-pre-wrap break-words">
                    Hint: {hint}
                  </div>
                )}
                <div className="flex gap-2">
                  <input
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") submitAnswer();
                    }}
                    inputMode="numeric"
                    placeholder="Your answer for x"
                    className="flex-1 border rounded px-3 py-2"
                    aria-label="Your answer for x"
                  />
                  <Button onClick={submitAnswer}>Submit</Button>
                </div>
              </div>
            ) : (
              <div className="grid gap-3 py-6">
                <div className="text-2xl font-bold">Game Over</div>
                <div className="text-muted-foreground">Final Score: {score}</div>
                <div className="mt-2 text-sm font-semibold">Review</div>
                <ul className="grid gap-2 max-h-72 overflow-auto pr-2">
                  {attempts.filter(a => !a.correct).map((a, idx) => (
                    <li key={idx} className="rounded border p-3">
                      <div className="font-medium">{a.question.text}</div>
                      <div className="text-sm text-muted-foreground">Your answer: {a.given}</div>
                      <SolutionSteps question={a.question} />
                    </li>
                  ))}
                  {attempts.filter(a => !a.correct).length === 0 && (
                    <li className="text-sm text-muted-foreground">No incorrect answers. Great job!</li>
                  )}
                </ul>
              </div>
            )}
          </CardContent>
          <CardFooter className="justify-end">
            {isGameOver ? (
              <Button variant="secondary" onClick={restart}>Play Again</Button>
            ) : (
              <div className="text-sm text-muted-foreground">Good luck!</div>
            )}
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
