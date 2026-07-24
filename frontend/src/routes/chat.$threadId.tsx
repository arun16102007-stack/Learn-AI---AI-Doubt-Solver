import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useCallback, useRef, useState } from "react";
import { Streamdown } from "streamdown";
import { code } from "@streamdown/code";
import { createMathPlugin } from "@streamdown/math";
const math = createMathPlugin({ singleDollarTextMath: true });
import "katex/dist/katex.min.css";
import "streamdown/styles.css";
import { AppShell } from "@/components/AppShell";
import { useThreads } from "@/hooks/useThreads";
import { useUser } from "@/hooks/useUser";
import { recordDoubtSolved } from "@/lib/storage";
import {
  createThread,
  deleteThread,
  getThread,
  upsertThread,
  type ChatMessage,
  type ChatThread,
} from "@/lib/storage";
import { generateTutorReply } from "@/lib/tutor";
import {
  Bookmark,
  Copy,
  Flame,
  Languages,
  Layers,
  Lightbulb,
  MessageSquarePlus,
  Mic,
  Paperclip,
  Plus,
  Send,
  Sparkles,
  Target,
  Trash2,
  Trophy,
} from "lucide-react";
import { z } from "zod";

const searchSchema = z.object({ q: z.string().optional() });

export const Route = createFileRoute("/chat/$threadId")({
  component: ChatPage,
  validateSearch: (search) => searchSchema.parse(search),
});

const AI_ACTIONS = [
  { label: "Explain Simpler", prompt: (m: string) => `Explain in simpler words: ${m}` },
  { label: "Explain in Detail", prompt: (m: string) => `Explain in detail: ${m}` },
  { label: "Real-Life Example", prompt: (m: string) => `Give a real-life example of: ${m}` },
  { label: "Generate Quiz", prompt: (m: string) => `Create 5 quiz questions on: ${m}` },
  { label: "Generate Flashcards", prompt: (m: string) => `Make flashcards for: ${m}` },
  { label: "Summarize", prompt: (m: string) => `Summarize in 3 bullets: ${m}` },
  { label: "Related Questions", prompt: (m: string) => `Suggest related questions on: ${m}` },
  { label: "Translate", prompt: (m: string) => `Translate to another language: ${m}` },
];

const seededThreadIds = new Set<string>();

  function ChatPage() {
    const { threadId } = Route.useParams();
    const { q } = Route.useSearch();
    const user = useUser();
    const threads = useThreads();
    const navigate = useNavigate();

  const [thread, setThread] = useState<ChatThread | null>(() => getThread(threadId) ?? null);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [showRight, setShowRight] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // One-time cleanup: remove empty junk threads left over from the old bug
  useEffect(() => {
    threads.forEach((t) => {
      if (t.messages.length === 0 && t.id !== threadId) {
        deleteThread(t.id);
      }
    });
    // run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync active thread when route param changes
  useEffect(() => {
    const found = getThread(threadId);
    if (found) setThread(found);
  }, [threadId, threads]);

  // Auto-focus input when thread changes
  useEffect(() => {
    inputRef.current?.focus();
  }, [threadId]);

  // Scroll to bottom on new message
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [thread?.messages.length, typing]);

  const callingName = user?.callingName ?? "friend";

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || !thread) return;

      const userMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content: trimmed,
        createdAt: Date.now(),
      };
      const nextTitle =
        thread.messages.length === 0 ? trimmed.slice(0, 48) : thread.title;
      const updated: ChatThread = {
        ...thread,
        title: nextTitle,
        updatedAt: Date.now(),
        messages: [...thread.messages, userMsg],
      };
      setThread(updated);
      upsertThread(updated);
      setInput("");
      setTyping(true);

      try {
        const response = await fetch("http://localhost:5000/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: trimmed,
          user: {
            name: user?.callingName ?? "Student",
            level: user?.educationLevel ?? "school",
          },
        }),
      });

  if (!response.ok) {
    throw new Error("Backend error");
  }

  const data = await response.json();

  const replyMsg: ChatMessage = {
    id: crypto.randomUUID(),
    role: "assistant",
    content: data.reply,
    createdAt: Date.now(),
  };

  const withReply: ChatThread = {
    ...updated,
    updatedAt: Date.now(),
    messages: [...updated.messages, replyMsg],
  };

  setThread(withReply);
  upsertThread(withReply);
  recordDoubtSolved();
} catch (error) {
  console.error(error);

  const errorMsg: ChatMessage = {
    id: crypto.randomUUID(),
    role: "assistant",
    content: "❌ Sorry! I couldn't connect to LearnAI.",
    createdAt: Date.now(),
  };

  const withReply: ChatThread = {
    ...updated,
    updatedAt: Date.now(),
    messages: [...updated.messages, errorMsg],
  };

  setThread(withReply);
  upsertThread(withReply);
} finally {
  setTyping(false);
}
    },
    [thread, callingName],
  );

  // Seed from ?q= (once) — module-level Set survives StrictMode's dev-mode double-mount
  useEffect(() => {
    if (!thread) return;
    if (seededThreadIds.has(thread.id)) return;
    seededThreadIds.add(thread.id);
    if (q && thread.messages.length === 0) {
      sendMessage(q);
    }
  }, [q, thread, sendMessage]);

  if (!thread) {
    return (
  <div>
    <h1>Chat Page Test</h1>
  </div>
);
  }

  const grouped = groupThreads(
    threads.filter((t) => t.messages.length > 0 || t.id === thread.id),
  );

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
            {(["Today", "Yesterday", "Previous Week", "Older"] as const).map((label) => {
              const items = grouped[label];
              if (!items?.length) return null;
              return (
                <div key={label}>
                  <p className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {label}
                  </p>
                  <ul className="space-y-1">
                    {items.map((t) => {
                      const active = t.id === thread.id;
                      return (
                        <li key={t.id} className="group flex items-center gap-1">
                          <Link
                            to="/chat/$threadId"
                            params={{ threadId: t.id }}
                            className={
                              "min-w-0 flex-1 truncate rounded-xl px-3 py-2 text-sm transition " +
                              (active
                                ? "bg-sky-soft font-semibold text-brand"
                                : "text-ink hover:bg-secondary")
                            }
                          >
                            {t.title || "Untitled"}
                          </Link>
                          <button
                            type="button"
                            aria-label="Delete conversation"
                            onClick={(e) => {
                              e.preventDefault();
                              deleteThread(t.id);
                              if (active) navigate({ to: "/chats", replace: true });
                            }}
                            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted-foreground opacity-0 transition hover:bg-secondary hover:text-destructive group-hover:opacity-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
            <div>
              <p className="mb-1.5 flex items-center gap-1 px-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <Bookmark className="h-3 w-3" /> Saved
              </p>
              <p className="px-3 text-xs text-muted-foreground">Star a chat to save it.</p>
            </div>
          </div>
        </aside>

        {/* CENTER: Chat surface */}
        <section className="card-elevated flex h-[calc(100vh-6.5rem)] min-h-0 flex-col overflow-hidden rounded-3xl">
          <div className="flex items-center justify-between border-b border-border/70 px-5 py-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-brand">
                AI Doubt Solver
              </p>
              <h2 className="font-display truncate text-base font-bold text-ink">
                {thread.title || "New conversation"}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowRight((s) => !s)}
                className="hidden rounded-full border border-border bg-white/60 px-3 py-1 text-xs font-medium text-muted-foreground hover:border-brand/30 hover:text-foreground lg:inline-flex"
              >
                {showRight ? "Hide panel" : "Show panel"}
              </button>
              <button
                type="button"
                onClick={() => {
                  const t = createThread();
                  navigate({ to: "/chat/$threadId", params: { threadId: t.id } });
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-sky-soft px-3 py-1.5 text-xs font-semibold text-brand hover:bg-sky-soft/80"
              >
                <MessageSquarePlus className="h-3.5 w-3.5" /> New
              </button>
            </div>
          </div>

          <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-8">
            {thread.messages.length === 0 ? (
              <EmptyChat name={callingName} onPick={sendMessage} />
            ) : (
              <div className="mx-auto max-w-3xl space-y-6">
                {thread.messages.map((m) => (
                  <MessageBubble
                    key={m.id}
                    message={m}
                    name={callingName}
                    onAction={(prompt) => sendMessage(prompt)}
                  />
                ))}
                {typing && <TypingBubble />}
              </div>
            )}
          </div>

          {/* Composer */}
          <div className="border-t border-border/70 bg-white/80 px-4 py-3 sm:px-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="mx-auto flex max-w-3xl items-end gap-2 rounded-3xl border border-border bg-white p-2 shadow-sm focus-within:border-brand/40 focus-within:ring-4 focus-within:ring-brand/10"
            >
              <button
                type="button"
                aria-label="Attach"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl text-muted-foreground hover:bg-secondary hover:text-brand"
              >
                <Paperclip className="h-4 w-4" />
              </button>
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage(input);
                  }
                }}
                rows={1}
                placeholder="Ask any doubt about Maths, Science, Coding, English, History..."
                className="max-h-40 min-h-[40px] flex-1 resize-none bg-transparent px-2 py-2.5 text-sm text-ink outline-none placeholder:text-muted-foreground"
              />
              <button
                type="button"
                aria-label="Voice input"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl text-muted-foreground hover:bg-secondary hover:text-brand"
              >
                <Mic className="h-4 w-4" />
              </button>
              <button
                type="submit"
                aria-label="Send"
                disabled={!input.trim() || typing}
                className="bg-gradient-brand grid h-10 w-10 shrink-0 place-items-center rounded-2xl text-white shadow-md shadow-blue-500/30 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
            <p className="mx-auto mt-2 max-w-3xl text-center text-[11px] text-muted-foreground">
              LearnAI is a friendly tutor. Double-check important answers.
            </p>
          </div>
        </section>

        {/* RIGHT: Progress panel */}
        {showRight && (
          <aside className="hidden h-[calc(100vh-6.5rem)] flex-col gap-4 overflow-y-auto pr-1 lg:flex">
            <RightCard title="Today's Goal" icon={Target}>
              <p className="text-sm text-ink">
                Solved {user?.doubtsSolvedToday ?? 0} / 3 doubts today
              </p>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className="bg-gradient-brand h-full"
                  style={{
                    width: `${Math.min(thread.messages.filter((m) => m.role === "user").length, 3) * 33.34}%`,
                  }}
                />
              </div>
            </RightCard>
            <RightCard title="Learning Streak" icon={Flame} accent="from-orange-400 to-rose-500">
              <p className="font-display text-2xl font-extrabold text-ink">
                {user?.streak ?? 1} <span className="text-sm font-medium text-muted-foreground">days</span>
              </p>
              <p className="text-xs text-muted-foreground">Study daily to keep it alive 🔥</p>
            </RightCard>
            <RightCard title="XP Progress" icon={Trophy} accent="from-violet-500 to-brand">
              <p className="font-display text-2xl font-extrabold text-ink">{user?.xpToday ?? 0} XP</p>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className="bg-gradient-brand h-full"
                  style={{ width: `${Math.min((user?.xpToday ?? 0) / 50, 1) * 100}%` }}
                />
              </div>
            </RightCard>
            <RightCard title="Recommended Topics" icon={Sparkles}>
              <ul className="space-y-1.5 text-sm">
                {["Photosynthesis", "Quadratic Equations", "Newton's Laws", "Recursion in Code"].map(
                  (t) => (
                    <li key={t}>
                      <button
                        onClick={() => sendMessage(`Teach me about ${t}`)}
                        className="w-full rounded-lg px-2 py-1.5 text-left text-ink transition hover:bg-sky-soft hover:text-brand"
                      >
                        • {t}
                      </button>
                    </li>
                  ),
                )}
              </ul>
            </RightCard>
            <RightCard title="Quick Study Tip" icon={Lightbulb} accent="from-amber-400 to-orange-500">
              <p className="text-xs text-muted-foreground">
                Take a 5-min break every 25 min. Your brain remembers more when it rests.
              </p>
            </RightCard>
          </aside>
        )}
      </div>
    </AppShell>
  );
}

function EmptyChat({
  name,
  onPick,
}: {
  name: string;
  onPick: (msg: string) => void;
}) {
  const suggestions = [
    { icon: Layers, text: "Explain quadratic equations with an example" },
    { icon: Sparkles, text: "Give me a fun fact about black holes" },
    { icon: Languages, text: "Translate 'hello' into 5 languages" },
    { icon: Lightbulb, text: "How do I stay focused while studying?" },
  ];
  return (
    <div className="animate-fade-up mx-auto flex max-w-2xl flex-col items-center py-10 text-center">
      <div className="bg-gradient-brand grid h-14 w-14 place-items-center rounded-3xl text-white shadow-lg shadow-blue-500/30">
        <Sparkles className="h-6 w-6" />
      </div>
      <h2 className="font-display mt-4 text-2xl font-extrabold text-ink">
        Hey {name}, what shall we learn?
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Ask any doubt — I'm your friendly tutor, ready when you are.
      </p>
      <div className="mt-6 grid w-full gap-2 sm:grid-cols-2">
        {suggestions.map((s) => (
          <button
            key={s.text}
            onClick={() => onPick(s.text)}
            className="group flex items-start gap-3 rounded-2xl border border-border bg-white px-4 py-3 text-left text-sm text-ink transition hover:-translate-y-0.5 hover:border-brand/30 hover:bg-sky-soft/40"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-sky-soft text-brand">
              <s.icon className="h-4 w-4" />
            </span>
            {s.text}
          </button>
        ))}
      </div>
    </div>
  );
}

function MessageBubble({
  message,
  name,
  onAction,
}: {
  message: ChatMessage;
  name: string;
  onAction: (prompt: string) => void;
}) {
  const isUser = message.role === "user";
  const time = new Date(message.createdAt).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  if (isUser) {
    return (
      <div className="animate-fade-up flex items-end justify-end gap-2">
        <div className="max-w-[85%]">
          <div className="bg-gradient-brand rounded-3xl rounded-br-lg px-4 py-3 text-sm text-white shadow-md shadow-blue-500/20">
            <p className="whitespace-pre-wrap">{message.content}</p>
          </div>
          <p className="mt-1 text-right text-[10px] text-muted-foreground">{time}</p>
        </div>
        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink text-xs font-bold text-white">
          {name.charAt(0).toUpperCase()}
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-up flex items-start gap-2">
      <div className="bg-gradient-brand grid h-8 w-8 shrink-0 place-items-center rounded-full text-white shadow">
        <Sparkles className="h-4 w-4" />
      </div>
      <div className="min-w-0 max-w-[90%] flex-1">
        <div className="rounded-3xl rounded-tl-lg border border-border bg-white px-4 py-3 text-sm text-ink shadow-sm">
          <div className="prose prose-sm prose-slate max-w-none prose-headings:font-display prose-headings:text-ink prose-p:my-2 prose-ul:my-3 prose-ol:my-3 prose-li:my-1 prose-headings:mt-4 prose-headings:mb-2 prose-blockquote:border-l-brand prose-blockquote:bg-sky-soft/50 prose-blockquote:py-0.5 prose-blockquote:not-italic">
            <Streamdown plugins={{ code, math }}>{message.content}</Streamdown>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {AI_ACTIONS.map((a) => (
            <button
              key={a.label}
              onClick={() => onAction(a.prompt(message.content.slice(0, 200)))}
              className="rounded-full border border-border bg-white px-3 py-1 text-[11px] font-medium text-muted-foreground transition hover:-translate-y-0.5 hover:border-brand/30 hover:bg-sky-soft hover:text-brand"
            >
              {a.label}
            </button>
          ))}
          <button
            onClick={() => navigator.clipboard?.writeText(message.content)}
            className="inline-flex items-center gap-1 rounded-full border border-border bg-white px-3 py-1 text-[11px] font-medium text-muted-foreground transition hover:-translate-y-0.5 hover:border-brand/30 hover:bg-sky-soft hover:text-brand"
          >
            <Copy className="h-3 w-3" /> Copy
          </button>
        </div>
        <p className="mt-1 text-[10px] text-muted-foreground">{time}</p>
      </div>
    </div>
  );
}

function TypingBubble() {
  return (
    <div className="animate-fade-up flex items-start gap-2">
      <div className="bg-gradient-brand grid h-8 w-8 shrink-0 place-items-center rounded-full text-white">
        <Sparkles className="h-4 w-4" />
      </div>
      <div className="rounded-3xl rounded-tl-lg border border-border bg-white px-4 py-3 shadow-sm">
        <div className="flex items-center gap-1">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="animate-typing inline-block h-2 w-2 rounded-full bg-brand"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
          <span className="ml-2 text-xs text-muted-foreground">Tutor is thinking…</span>
        </div>
      </div>
    </div>
  );
}

function RightCard({
  title,
  icon: Icon,
  accent = "from-brand to-sky",
  children,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  accent?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="card-elevated rounded-3xl p-4">
      <div className="mb-2 flex items-center gap-2">
        <div className={`bg-gradient-to-br ${accent} grid h-8 w-8 place-items-center rounded-xl text-white shadow`}>
          <Icon className="h-4 w-4" />
        </div>
        <h3 className="font-display text-sm font-bold text-ink">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function groupThreads(threads: ChatThread[]) {
  const day = 24 * 60 * 60 * 1000;
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfYesterday = startOfToday - day;
  const startOfWeek = startOfToday - 7 * day;
  const groups: Record<"Today" | "Yesterday" | "Previous Week" | "Older", ChatThread[]> = {
    Today: [],
    Yesterday: [],
    "Previous Week": [],
    Older: [],
  };
  for (const t of threads) {
    if (t.updatedAt >= startOfToday) groups.Today.push(t);
    else if (t.updatedAt >= startOfYesterday) groups.Yesterday.push(t);
    else if (t.updatedAt >= startOfWeek) groups["Previous Week"].push(t);
    else groups.Older.push(t);
  }
  return groups;
}
