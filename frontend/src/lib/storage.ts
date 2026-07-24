export type UserProfile = {
  fullName: string;
  callingName: string;
  email: string;
  password: string;
  age: string;
  educationLevel: string;
  language: string;
  createdAt: number;
  streak: number;
  xp: number;
  lastActiveDate: string; // "YYYY-MM-DD"
  doubtsSolvedToday: number;
  goalsHit: number;
  xpToday: number;
  activityLog: Record<string, number>;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: number;
};

export type ChatThread = {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
};

const toDateKey = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const USER_KEY = "learnai.user";

const getThreadsKey = (): string => {
  const raw = isBrowser() ? localStorage.getItem(USER_KEY) : null;
  if (!raw) return "learnai.threads.guest";
  try {
    const user = JSON.parse(raw) as UserProfile;
    return `learnai.threads.${user.email || user.callingName}`;
  } catch {
    return "learnai.threads.guest";
  }
};

const isBrowser = () => typeof window !== "undefined";

export const getUser = (): UserProfile | null => {
  if (!isBrowser()) return null;
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
};

export const setUser = (user: UserProfile) => {
  if (!isBrowser()) return;
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event("learnai:user"));
};

export const clearUser = () => {
  if (!isBrowser()) return;
  localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event("learnai:user"));
};

export const getThreads = (): ChatThread[] => {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(getThreadsKey());
    return raw ? (JSON.parse(raw) as ChatThread[]) : [];
  } catch {
    return [];
  }
};

export const saveThreads = (threads: ChatThread[]) => {
  if (!isBrowser()) return;
  localStorage.setItem(getThreadsKey(), JSON.stringify(threads));
  window.dispatchEvent(new Event("learnai:threads"));
};

export const DAILY_XP_CAP = 50;

export const recordDoubtSolved = (): UserProfile | null => {
  const user = getUser();
  if (!user) return null;

  const DAILY_GOAL = 3;
  const today = toDateKey(new Date());
  const isNewDay = user.lastActiveDate !== today;

  let streak = user.streak ?? 1;
  if (isNewDay) {
    const yesterday = toDateKey(new Date(Date.now() - 86400000));
    streak = user.lastActiveDate === yesterday ? streak + 1 : 1;
  }

  const newDoubtsSolvedToday = isNewDay ? 1 : (user.doubtsSolvedToday ?? 0) + 1;
  const justHitGoal = newDoubtsSolvedToday === DAILY_GOAL;

  const activityLog = { ...(user.activityLog ?? {}) };
  activityLog[today] = (activityLog[today] ?? 0) + 1;

  const updated: UserProfile = {
    ...user,
    xp: (user.xp ?? 0) + 10,
    xpToday: isNewDay ? 10 : (user.xpToday ?? 0) + 10,
    streak,
    lastActiveDate: today,
    doubtsSolvedToday: newDoubtsSolvedToday,
    goalsHit: (user.goalsHit ?? 0) + (justHitGoal ? 1 : 0),
    activityLog,
  };
  setUser(updated);
  return updated;
};

export const createThread = (title = "New conversation"): ChatThread => {
  const thread: ChatThread = {
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : Math.random().toString(36).slice(2),
    title,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    messages: [],
  };
  const threads = getThreads();
  threads.unshift(thread);
  saveThreads(threads);
  return thread;
};

export const upsertThread = (thread: ChatThread) => {
  const threads = getThreads();
  const idx = threads.findIndex((t) => t.id === thread.id);
  if (idx >= 0) threads[idx] = thread;
  else threads.unshift(thread);
  threads.sort((a, b) => b.updatedAt - a.updatedAt);
  saveThreads(threads);
};

export const deleteThread = (id: string) => {
  saveThreads(getThreads().filter((t) => t.id !== id));
};

export const getThread = (id: string): ChatThread | undefined =>
  getThreads().find((t) => t.id === id);
