import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { useUser } from "@/hooks/useUser";
import { useThreads } from "@/hooks/useThreads";
import {
  createThread,
  deleteThread,
  upsertThread,
  type ChatMessage,
  type ChatThread,
} from "@/lib/storage";
import mascot from "@/assets/mascot-owl.png";
import {
  Atom,
  BookOpen,
  Calculator,
  CheckCircle2,
  Circle,
  Code2,
  Flame,
  Leaf,
  Lightbulb,
  Mic,
  Paperclip,
  Plus,
  Send,
  Sparkles,
  Target,
  Trash2,
  Trophy,
} from "lucide-react";

export const Route = createFileRoute("/dashboard")({
  component: Dashboard,
});

const SUGGESTIONS = [
  { icon: Atom, text: "Explain Newton's Laws with examples" },
  { icon: Calculator, text: "Help me solve integration step by step" },
  { icon: Code2, text: "Write Bubble Sort in JavaScript" },
  { icon: Leaf, text: "Explain photosynthesis simply" },
  { icon: Lightbulb, text: "Give me a study plan for exams" },
  { icon: BookOpen, text: "Summarize World War II in 5 points" },
];

const GOALS_KEY = "learnai.goals";

type GoalItem = { id: string; text: string; done: boolean };
const DEFAULT_GOALS: GoalItem[] = [
  { id: "g1", text: "Learn one new concept", done: true },
  { id: "g2", text: "Ask 3 questions to LearnAI", done: false },
  { id: "g3", text: "Complete today's quiz", done: false },
];

function loadGoals(): GoalItem[] {
  if (typeof window === "undefined") return DEFAULT_GOALS;
  try {
    const raw = localStorage.getItem(GOALS_KEY);
    return raw ? (JSON.parse(raw) as GoalItem[]) : DEFAULT_GOALS;
  } catch {
    return DEFAULT_GOALS;
  }
}
function saveGoals(g: GoalItem[]) {
  if (typeof window !== "undefined") localStorage.setItem(GOALS_KEY, JSON.stringify(g));
}

function Dashboard() {
  const user = useUser();
  const navigate = useNavigate();
  const threads = useThreads();
  const [input, setInput] = useState("");
  const [goals, setGoals] = useState<GoalItem[]>(() => loadGoals());
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (user === null && typeof window !== "undefined") {
      const t = setTimeout(() => {
        if (!user) navigate({ to: "/" });
      }, 50);
      return () => clearTimeout(t);
    }
  }, [user, navigate]);

  const name = user?.callingName ?? "learner";
  const xp = user?.xp ?? 520;
  const level = Math.max(1, Math.floor(xp / 100) + 1);
  const nextLevelXp = level * 100 + 100;
  const prevLevelXp = (level - 1) * 100;
  const levelPct = Math.min(1, (xp - prevLevelXp) / (nextLevelXp - prevLevelXp));

  const grouped = useMemo(() => groupThreads(threads), [threads]);

  const startWith = (text: string) => {
      const t = createThread("New conversation");
      const trimmed = text.trim();
      navigate({
        to: "/chat/$threadId",
        params: { threadId: t.id },
        search: trimmed ? { q: trimmed } : undefined,
      });
  };
  
  const toggleGoal = (id: string) => {
    const next = goals.map((g) => (g.id === id ? { ...g, done: !g.done } : g));
    setGoals(next);
    saveGoals(next);
  };
  const goalsDone = goals.filter((g) => g.done).length;
  const goalPct = Math.round((goalsDone / goals.length) * 100);

  return (
    <AppShell>
      <div className="mx-auto grid max-w-[1400px] gap-4 px-3 py-4 sm:px-4 lg:grid-cols-[260px_minmax(0,1fr)_300px]">
        {/* LEFT: Recent chats */}
        <aside className="card-elevated hidden h-[calc(100vh-6.5rem)] flex-col overflow-hidden rounded-3xl p-3 lg:flex">
          <button
            onClick={() => {
              const t = createThread("New conversation");
              navigate({ to: "/chat/$threadId", params: { threadId: t.id } });
            }}
            className="bg-gradient-brand mb-3 inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-500/25 hover:-translate-y-0.5 transition"
          >
            <Plus className="h-4 w-4" /> New Chat
          </button>
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
            {(["Today", "Yesterday", "This Week", "Older"] as const).map((label) => {
              const items = grouped[label];
              if (!items?.length) {
                if (label === "Today" && threads.length === 0) {
                  return (
                    <div key={label}>
                      <p className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Today
                      </p>
                      <p className="rounded-xl bg-sky-soft/60 px-3 py-3 text-xs text-brand">
                        No chats yet — ask your first question below ✨
                      </p>
                    </div>
                  );
                }
                return null;
              }
              return (
                <div key={label}>
                  <p className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {label}
                  </p>
                  <ul className="space-y-1">
                    {items.map((t) => (
                      <li key={t.id} className="group flex items-center gap-1">
                        <Link
                          to="/chat/$threadId"
                          params={{ threadId: t.id }}
                          className="min-w-0 flex-1 truncate rounded-xl px-3 py-2 text-sm text-ink transition hover:bg-secondary"
                        >
                          {t.title || "Untitled"}
                        </Link>
                        <button
                          type="button"
                          aria-label="Delete conversation"
                          onClick={(e) => {
                            e.preventDefault();
                            deleteThread(t.id);
                          }}
                          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted-foreground opacity-0 transition hover:bg-secondary hover:text-destructive group-hover:opacity-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </aside>

        {/* CENTER: Hero chat */}
        <section className="relative flex min-h-[calc(100vh-6.5rem)] flex-col">
          {/* Mascot floating top-right */}
          <img
            src={mascot}
            alt="LearnAI mascot"
            width={140}
            height={140}
            loading="lazy"
            className="animate-float pointer-events-none absolute -top-2 right-2 hidden h-24 w-24 select-none drop-shadow-xl sm:block md:h-28 md:w-28"
          />

          <div className="animate-fade-up flex flex-col items-center pt-8 text-center sm:pt-14">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-brand/20 bg-white/70 px-3 py-1 text-xs font-semibold text-brand shadow-sm backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" /> AI Doubt Solver
            </div>
            <h1 className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
              Hello, {name} <span className="inline-block animate-float">👋</span>
            </h1>
            <p className="mt-3 text-base text-muted-foreground sm:text-lg">
              Ask me anything — Maths, Science, Coding, English, History…
            </p>
          </div>

          {/* Hero composer */}
          <div className="animate-fade-up mx-auto mt-8 w-full max-w-2xl px-2" style={{ animationDelay: "0.08s" }}>
            <div className="card-elevated relative rounded-[28px] p-2 shadow-xl shadow-blue-500/10 ring-1 ring-brand/10 transition focus-within:ring-4 focus-within:ring-brand/20">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    startWith(input);
                  }
                }}
                rows={3}
                placeholder="Ask any doubt about Maths, Science, Coding, English, History..."
                className="min-h-[92px] w-full resize-none rounded-2xl bg-transparent px-4 py-3 text-base text-ink outline-none placeholder:text-muted-foreground"
              />
              <div className="flex items-center justify-between px-2 pb-1 pt-1">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Attach"
                    className="grid h-9 w-9 place-items-center rounded-xl text-muted-foreground hover:bg-secondary hover:text-brand"
                  >
                    <Paperclip className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Voice input"
                    className="grid h-9 w-9 place-items-center rounded-xl text-muted-foreground hover:bg-secondary hover:text-brand"
                  >
                    <Mic className="h-4 w-4" />
                  </button>
                </div>
                <button
                  onClick={() => startWith(input)}
                  disabled={!input.trim()}
                  className="bg-gradient-brand group inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                >
                  <Sparkles className="h-4 w-4" />
                  Ask LearnAI
                  <Send className="h-4 w-4 transition group-hover:translate-x-0.5" />
                </button>
              </div>
            </div>
            <p className="mt-2 text-center text-[11px] text-muted-foreground">
              Tip: press <kbd className="rounded bg-secondary px-1">Enter</kbd> to send,{" "}
              <kbd className="rounded bg-secondary px-1">Shift + Enter</kbd> for a new line.
            </p>
          </div>

          {/* Suggested questions */}
          <div className="animate-fade-up mx-auto mt-8 w-full max-w-2xl px-2" style={{ animationDelay: "0.15s" }}>
            <div className="mb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-brand" />
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Suggested questions
              </p>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {SUGGESTIONS.map((s, i) => (
                <button
                  key={s.text}
                  onClick={() => startWith(s.text)}
                  className="animate-fade-up group flex items-center gap-3 rounded-2xl border border-border bg-white px-4 py-3 text-left text-sm text-ink transition hover:-translate-y-0.5 hover:border-brand/30 hover:bg-sky-soft/40"
                  style={{ animationDelay: `${0.03 * i}s` }}
                >
                  <span className="bg-gradient-brand grid h-8 w-8 shrink-0 place-items-center rounded-xl text-white shadow">
                    <s.icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1 truncate">{s.text}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* RIGHT: Goals + Level + Streak */}
        <aside className="mt-4 flex flex-col gap-4 lg:mt-0">
          {/* Today's Goal */}
          <div className="card-elevated animate-fade-up rounded-3xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="bg-gradient-brand grid h-8 w-8 place-items-center rounded-xl text-white shadow">
                  <Target className="h-4 w-4" />
                </div>
                <h3 className="font-display text-sm font-bold text-ink">Today's Goal</h3>
              </div>
              <span className="text-xs font-semibold text-brand">{goalPct}%</span>
            </div>
            <ul className="space-y-2">
              {goals.map((g) => (
                <li key={g.id}>
                  <button
                    onClick={() => toggleGoal(g.id)}
                    className="group flex w-full items-center gap-2 rounded-xl px-2 py-1.5 text-left text-sm transition hover:bg-secondary"
                  >
                    {g.done ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-brand" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-brand" />
                    )}
                    <span className={g.done ? "text-muted-foreground line-through" : "text-ink"}>
                      {g.text}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className="bg-gradient-brand h-full transition-all"
                style={{ width: `${goalPct}%` }}
              />
            </div>
          </div>

          {/* Level card */}
          <div className="card-elevated animate-fade-up relative overflow-hidden rounded-3xl p-5" style={{ animationDelay: "0.05s" }}>
            <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br from-violet-500 to-brand opacity-20 blur-2xl" />
            <div className="flex items-center gap-2">
              <div className="bg-gradient-to-br from-violet-500 to-brand grid h-8 w-8 place-items-center rounded-xl text-white shadow">
                <Trophy className="h-4 w-4" />
              </div>
              <h3 className="font-display text-sm font-bold text-ink">Level {level}</h3>
            </div>
            <p className="font-display mt-3 text-3xl font-extrabold text-ink">
              {xp} <span className="text-sm font-medium text-muted-foreground">XP</span>
            </p>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className="bg-gradient-to-r from-violet-500 to-brand h-full rounded-full"
                style={{ width: `${levelPct * 100}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Level {level}</span>
              <span>Next: {nextLevelXp} XP</span>
            </div>
          </div>

          {/* Streak */}
          <div className="card-elevated animate-fade-up flex items-center gap-3 rounded-3xl p-4" style={{ animationDelay: "0.1s" }}>
            <div className="bg-gradient-to-br from-orange-400 to-rose-500 grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-white shadow-md">
              <Flame className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="font-display text-lg font-extrabold text-ink">
                {user?.streak ?? 1} day streak
              </p>
              <p className="text-xs text-muted-foreground">Study today to keep it alive 🔥</p>
            </div>
          </div>

          {/* Tip */}
          <div className="card-glass animate-fade-up rounded-3xl p-4" style={{ animationDelay: "0.15s" }}>
            <div className="mb-1 flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-amber-500" />
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Tip of the day
              </p>
            </div>
            <p className="text-sm text-ink">
              Teach a concept back in your own words — the fastest way to lock it in.
            </p>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}

function groupThreads(threads: ChatThread[]) {
  const day = 24 * 60 * 60 * 1000;
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfYesterday = startOfToday - day;
  const startOfWeek = startOfToday - 7 * day;
  const groups: Record<"Today" | "Yesterday" | "This Week" | "Older", ChatThread[]> = {
    Today: [],
    Yesterday: [],
    "This Week": [],
    Older: [],
  };
  for (const t of threads) {
    if (t.updatedAt >= startOfToday) groups.Today.push(t);
    else if (t.updatedAt >= startOfYesterday) groups.Yesterday.push(t);
    else if (t.updatedAt >= startOfWeek) groups["This Week"].push(t);
    else groups.Older.push(t);
  }
  return groups;
}
