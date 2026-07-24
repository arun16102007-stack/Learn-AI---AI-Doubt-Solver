import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import heroImg from "@/assets/hero-illustration.png";
import { Logo } from "@/components/Logo";
import { getUser, setUser } from "@/lib/storage";
import { ArrowRight, Sparkles } from "lucide-react";

export const Route = createFileRoute("/")({
  component: Onboarding,
});

const EDU_LEVELS = [
  "Primary School (Grades 1–5)",
  "Middle School (Grades 6–8)",
  "High School (Grades 9–10)",
  "Higher Secondary (Grades 11–12)",
  "College",
  "Job Preparation",
  "General Learning",
];

const LANGUAGES = ["English", "Hindi", "Spanish", "French", "German", "Arabic", "Mandarin"];

function Onboarding() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [callingName, setCallingName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [age, setAge] = useState("");
  const [education, setEducation] = useState(EDU_LEVELS[2]);
  const [language, setLanguage] = useState("English");

  useEffect(() => {
    if (getUser()) navigate({ to: "/dashboard" });
  }, [navigate]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !callingName.trim()) return;
    setUser({
      fullName: fullName.trim(),
      callingName: callingName.trim(),
      email: email.trim(),
      password,
      age: age.trim(),
      educationLevel: education,
      language,
      createdAt: Date.now(),
      streak: 1,
      xp: 20,
      lastActiveDate: "",
      doubtsSolvedToday: 0,
      goalsHit: 0,
      xpToday: 0,
      activityLog: {},
    });
    navigate({ to: "/dashboard" });
  };

  return (
    <div className="bg-aurora relative min-h-screen overflow-hidden">
      {/* Ambient blobs */}
      <div className="animate-blob pointer-events-none absolute -left-20 top-24 h-72 w-72 rounded-full bg-sky/30 blur-3xl" />
      <div
        className="animate-blob pointer-events-none absolute -right-16 bottom-10 h-80 w-80 rounded-full bg-brand/20 blur-3xl"
        style={{ animationDelay: "-6s" }}
      />

      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Logo />
        <span className="hidden items-center gap-2 rounded-full border border-border bg-white/60 px-3 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur sm:inline-flex">
          <Sparkles className="h-3.5 w-3.5 text-brand" />
          Personalized for every learner
        </span>
      </header>

      <div className="mx-auto grid max-w-6xl gap-10 px-6 pb-16 pt-4 md:grid-cols-2 md:items-center md:pt-10">
        <div className="animate-fade-up order-2 md:order-1">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand/20 bg-white/70 px-3 py-1 text-xs font-semibold text-brand shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            Welcome to LearnAI
          </div>
          <h1 className="font-display text-4xl font-extrabold leading-tight text-ink sm:text-5xl">
            Meet your <span className="text-gradient-brand">personal AI</span>
            <br />
            study mentor.
          </h1>
          <p className="mt-4 max-w-md text-base text-muted-foreground">
            Let's personalize your AI learning experience. A few quick details and
            your tutor will speak your language, grade level, and style.
          </p>

          <form
            onSubmit={onSubmit}
            className="card-elevated animate-fade-up mt-8 space-y-4 rounded-3xl p-6 sm:p-8"
            style={{ animationDelay: "0.1s" }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name">
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aditi Sharma"
                  className={inputCls}
                />
              </Field>
              <Field label="Calling name" hint="What should your tutor call you?">
                <input
                  required
                  value={callingName}
                  onChange={(e) => setCallingName(e.target.value)}
                  placeholder="Aditi"
                  className={inputCls}
                />
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Email">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="aditi@example.com"
                  className={inputCls}
                />
              </Field>
              <Field label="Password">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={inputCls}
                />
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Age">
                <input
                  inputMode="numeric"
                  value={age}
                  onChange={(e) => setAge(e.target.value.replace(/[^0-9]/g, ""))}
                  placeholder="16"
                  className={inputCls}
                />
              </Field>
              <Field label="Preferred language">
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className={inputCls}
                >
                  {LANGUAGES.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Education level">
              <select
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                className={inputCls}
              >
                {EDU_LEVELS.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </Field>

            <p className="rounded-2xl bg-sky-soft/60 px-4 py-3 text-xs text-brand">
              ✨ LearnAI will personalize explanations based on your learning level.
            </p>

            <button
              type="submit"
              className="bg-gradient-brand group flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-base font-semibold text-white shadow-lg shadow-blue-500/30 transition-transform hover:-translate-y-0.5 hover:shadow-blue-500/40"
            >
              Start Learning
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          </form>
        </div>

        <div className="order-1 flex justify-center md:order-2">
          <div className="relative">
            <div className="absolute inset-0 -z-10 rounded-[3rem] bg-gradient-to-br from-sky-soft via-white to-white blur-2xl" />
            <img
              src={heroImg}
              alt="Student learning with an AI mentor"
              width={520}
              height={520}
              className="animate-float relative w-[320px] drop-shadow-2xl sm:w-[420px] md:w-[480px]"
            />
            <div className="card-glass absolute -left-4 top-10 hidden rounded-2xl px-3 py-2 text-xs font-medium text-ink shadow-lg sm:flex sm:items-center sm:gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> AI Tutor online
            </div>
            <div className="card-glass absolute -right-2 bottom-8 hidden rounded-2xl px-3 py-2 text-xs font-medium text-ink shadow-lg sm:block">
              🔥 3-day streak unlocked
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const inputCls =
  "w-full rounded-xl border border-border bg-white/80 px-4 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-brand focus:ring-4 focus:ring-brand/15";

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-ink">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-[11px] text-muted-foreground">{hint}</span> : null}
    </label>
  );
}

