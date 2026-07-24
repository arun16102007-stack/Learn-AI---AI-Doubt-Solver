import { Link, useRouterState } from "@tanstack/react-router";
import { Bell, Search } from "lucide-react";
import type { ReactNode } from "react";
import { Logo } from "./Logo";
import { useUser } from "@/hooks/useUser";

const NAV = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/chats", label: "Recent Chats" },
  { to: "/progress", label: "Study Progress" },
  { to: "/profile", label: "Profile" },
  { to: "/settings", label: "Settings" },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const user = useUser();
  const initial = (user?.callingName ?? "L").trim().charAt(0).toUpperCase();

  return (
    <div className="bg-aurora min-h-screen">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
          <Link to="/dashboard" className="shrink-0">
            <Logo />
          </Link>
          <nav className="ml-6 hidden items-center gap-1 md:flex">
            {NAV.map((item) => {
              const active =
                item.to === "/chats"
                  ? pathname.startsWith("/chat")
                  : pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={
                    "rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors " +
                    (active
                      ? "bg-sky-soft text-brand"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground")
                  }
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              className="hidden h-9 items-center gap-2 rounded-full border border-border bg-white/60 px-3 text-sm text-muted-foreground transition hover:border-brand/30 hover:text-foreground sm:flex"
            >
              <Search className="h-4 w-4" />
              <span>Search topics…</span>
              <kbd className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium">
                ⌘K
              </kbd>
            </button>
            <button
              type="button"
              aria-label="Notifications"
              className="grid h-9 w-9 place-items-center rounded-full border border-border bg-white/60 text-muted-foreground transition hover:border-brand/30 hover:text-foreground"
            >
              <Bell className="h-4 w-4" />
            </button>
            <Link
              to="/profile"
              className="bg-gradient-brand grid h-9 w-9 place-items-center rounded-full text-sm font-semibold text-white shadow-md shadow-blue-500/30"
            >
              {initial}
            </Link>
          </div>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
