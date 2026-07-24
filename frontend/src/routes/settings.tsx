import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { Bell, Palette, ShieldCheck, Sparkles } from "lucide-react";

export const Route = createFileRoute("/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <h1 className="font-display text-3xl font-extrabold text-ink">Settings</h1>
        <p className="mt-1 text-muted-foreground">Tune LearnAI to fit how you love to study.</p>

        <div className="mt-6 space-y-4">
          <Row icon={Sparkles} title="Tutor personality" desc="Friendly and encouraging" />
          <Row icon={Bell} title="Daily study reminder" desc="Every day at 6:00 PM" toggle />
          <Row icon={Palette} title="Appearance" desc="Light — Blue gradient theme" />
          <Row icon={ShieldCheck} title="Privacy" desc="Your chats are saved only on this device." />
        </div>
      </div>
    </AppShell>
  );
}

function Row({
  icon: Icon,
  title,
  desc,
  toggle,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
  toggle?: boolean;
}) {
  return (
    <div className="card-elevated flex items-center gap-4 rounded-3xl p-5">
      <div className="bg-gradient-brand grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-white shadow">
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-ink">{title}</p>
        <p className="text-sm text-muted-foreground">{desc}</p>
      </div>
      {toggle && (
        <button
          type="button"
          className="bg-gradient-brand relative h-6 w-11 rounded-full transition"
          aria-pressed="true"
        >
          <span className="absolute right-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow" />
        </button>
      )}
    </div>
  );
}
