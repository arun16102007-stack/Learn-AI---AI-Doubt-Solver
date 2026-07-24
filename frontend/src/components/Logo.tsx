import { GraduationCap, Sparkle } from "lucide-react";

export function Logo({ size = 36 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2.5">
      <div
        className="bg-gradient-brand relative grid place-items-center rounded-2xl text-white shadow-lg shadow-blue-500/30"
        style={{ width: size, height: size }}
      >
        <GraduationCap className="h-5 w-5" />
        <Sparkle className="absolute -right-1 -top-1 h-3.5 w-3.5 fill-white text-white drop-shadow" />
      </div>
      <div className="flex flex-col leading-none">
        <span className="font-display text-lg font-extrabold tracking-tight text-ink">
          Learn<span className="text-gradient-brand">AI</span>
        </span>
        <span className="text-[10px] font-medium text-muted-foreground">
          Your AI Study Mentor
        </span>
      </div>
    </div>
  );
}
