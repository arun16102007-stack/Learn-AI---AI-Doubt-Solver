import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useUser } from "@/hooks/useUser";
import { Award, Flame, Target, TrendingUp, Trophy } from "lucide-react";
import { ContributionHeatmap } from "@/components/ContributionHeatmap";
export const Route = createFileRoute("/progress")({
  component: ProgressPage,
});

const SUBJECTS = [
  { name: "Mathematics", pct: 72 },
  { name: "Physics", pct: 58 },
  { name: "Programming", pct: 84 },
  { name: "English", pct: 46 },
  { name: "Chemistry", pct: 33 },
];

const BADGES = [
  { name: "First Steps", desc: "Started your learning journey", earned: true },
  { name: "Curious Mind", desc: "Asked 10 questions", earned: true },
  { name: "Streak Starter", desc: "3-day study streak", earned: true },
  { name: "Quiz Master", desc: "Score 100% on 5 quizzes", earned: false },
  { name: "Polymath", desc: "Studied 5 subjects in a week", earned: false },
  { name: "Marathoner", desc: "30-day streak", earned: false },
];

function ProgressPage() {
  const user = useUser();
  return (
    <AppShell>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <h1 className="font-display text-3xl font-extrabold text-ink">Your study progress</h1>
        <p className="mt-1 text-muted-foreground">Track your streaks, XP, and mastery.</p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard icon={Flame} title="Streak" value={`${user?.streak ?? 1} days`} accent="from-orange-400 to-rose-500" />
          <MetricCard icon={Trophy} title="Total XP" value={`${user?.xp ?? 20}`} accent="from-violet-500 to-brand" />
          <MetricCard icon={Target} title="Goals hit" value={`${user?.goalsHit ?? 0}`} accent="from-brand to-sky" />
          <MetricCard icon={TrendingUp} title="This week" value="+180 XP" accent="from-emerald-400 to-sky" />
        </div>

        <section className="card-elevated mt-8 rounded-3xl p-6">
          <h2 className="font-display text-lg font-bold text-ink">Study activity</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Every square is a day you solved a doubt.
          </p>
          <div className="mt-4">
            <ContributionHeatmap activityLog={user?.activityLog} />
          </div>
        </section>

        <section className="mt-8">
          <h2 className="font-display text-lg font-bold text-ink">Achievements</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {BADGES.map((b) => (
              <div
                key={b.name}
                className={
                  "card-elevated flex items-start gap-3 rounded-3xl p-4 transition " +
                  (b.earned ? "" : "opacity-60 grayscale")
                }
              >
                <div
                  className={
                    "bg-gradient-brand grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-white " +
                    (b.earned ? "shadow-md shadow-blue-500/30" : "")
                  }
                >
                  <Award className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-ink">{b.name}</p>
                  <p className="text-xs text-muted-foreground">{b.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}

function MetricCard({
  icon: Icon,
  title,
  value,
  accent,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  value: string;
  accent: string;
}) {
  return (
    <div className="card-elevated relative overflow-hidden rounded-3xl p-5">
      <div className={`bg-gradient-to-br ${accent} absolute -right-8 -top-8 h-24 w-24 rounded-full opacity-20 blur-2xl`} />
      <div className={`bg-gradient-to-br ${accent} grid h-10 w-10 place-items-center rounded-xl text-white shadow`}>
        <Icon className="h-5 w-5" />
      </div>
      <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </p>
      <p className="font-display text-2xl font-extrabold text-ink">{value}</p>
    </div>
  );
}
