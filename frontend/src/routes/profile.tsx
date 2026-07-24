import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { useUser } from "@/hooks/useUser";
import { clearUser, setUser } from "@/lib/storage";
import { LogOut, Save } from "lucide-react";

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
});

function ProfilePage() {
  const user = useUser();
  const navigate = useNavigate();
  const [form, setForm] = useState(user);

  useEffect(() => setForm(user), [user]);

  if (!form) {
    return (
      <AppShell>
        <div className="mx-auto max-w-md px-4 py-24 text-center">
          <p className="text-muted-foreground">Please complete onboarding first.</p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <h1 className="font-display text-3xl font-extrabold text-ink">Your profile</h1>
        <p className="mt-1 text-muted-foreground">Your tutor personalizes lessons using this info.</p>

        <div className="card-elevated mt-6 rounded-3xl p-6">
          <div className="mb-6 flex items-center gap-4">
            <div className="bg-gradient-brand grid h-16 w-16 place-items-center rounded-3xl text-2xl font-extrabold text-white shadow-lg shadow-blue-500/30">
              {form.callingName.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-display text-xl font-bold text-ink">{form.fullName}</p>
              <p className="text-sm text-muted-foreground">{form.educationLevel}</p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setUser({ ...form });
            }}
            className="grid gap-4 sm:grid-cols-2"
          >
            <Field label="Full name" value={form.fullName} onChange={(v) => setForm({ ...form, fullName: v })} />
            <Field label="Calling name" value={form.callingName} onChange={(v) => setForm({ ...form, callingName: v })} />
            <Field label="Age" value={form.age} onChange={(v) => setForm({ ...form, age: v })} />
            <Field label="Preferred language" value={form.language} onChange={(v) => setForm({ ...form, language: v })} />
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-ink">Education level</label>
              <input
                value={form.educationLevel}
                onChange={(e) => setForm({ ...form, educationLevel: e.target.value })}
                className="w-full rounded-xl border border-border bg-white px-4 py-2.5 text-sm outline-none focus:border-brand focus:ring-4 focus:ring-brand/15"
              />
            </div>
            <div className="flex flex-wrap gap-2 sm:col-span-2">
              <button
                type="submit"
                className="bg-gradient-brand inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-500/25 hover:-translate-y-0.5 transition"
              >
                <Save className="h-4 w-4" /> Save changes
              </button>
              <button
                type="button"
                onClick={() => {
                  clearUser();
                  navigate({ to: "/" });
                }}
                className="inline-flex items-center gap-2 rounded-2xl border border-border bg-white px-5 py-2.5 text-sm font-semibold text-ink hover:border-destructive/30 hover:text-destructive"
              >
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </div>
          </form>
        </div>
      </div>
    </AppShell>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-ink">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-border bg-white px-4 py-2.5 text-sm outline-none focus:border-brand focus:ring-4 focus:ring-brand/15"
      />
    </label>
  );
}
