import { useMemo } from "react";

type Props = {
  activityLog: Record<string, number> | undefined;
  weeks?: number;
};
const toDateKey = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const CELL_SIZE = 13; // px
const CELL_GAP = 4; // px

function colorFor(count: number) {
  if (count <= 0) return "bg-secondary";
  if (count === 1) return "bg-brand/30";
  if (count === 2) return "bg-brand/55";
  if (count <= 4) return "bg-brand/80";
  return "bg-brand";
}

export function ContributionHeatmap({ activityLog, weeks = 52 }: Props) {
  const log = activityLog ?? {};

  const { columns, monthLabels } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const end = new Date(today);
    end.setDate(end.getDate() + (6 - end.getDay()));

    const totalDays = weeks * 7;
    const start = new Date(end);
    start.setDate(start.getDate() - (totalDays - 1));

    const cols: { date: string; count: number; future: boolean }[][] = [];
    let col: { date: string; count: number; future: boolean }[] = [];

    for (let i = 0; i < totalDays; i++) {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      const key = toDateKey(d);
      col.push({ date: key, count: log[key] ?? 0, future: d > today });
      if (col.length === 7) {
        cols.push(col);
        col = [];
      }
    }
    if (col.length) cols.push(col);

    // Only label a column if it's the FIRST column containing the 1st-7th of a new month
    const labels = cols.map((c, i) => {
      if (i === 0) return new Date(c[0].date).toLocaleDateString("en-US", { month: "short" });
      const prevMonth = new Date(cols[i - 1][0].date).getMonth();
      const thisMonth = new Date(c[0].date).getMonth();
      return thisMonth !== prevMonth
        ? new Date(c[0].date).toLocaleDateString("en-US", { month: "short" })
        : "";
    });

    return { columns: cols, monthLabels: labels };
  }, [log, weeks]);

  return (
    <div className="w-full overflow-x-auto">
      <div className="inline-flex" style={{ gap: CELL_GAP }}>
        {columns.map((col, i) => (
          <div
            key={i}
            className="flex flex-col"
            style={{
              gap: CELL_GAP,
              width: CELL_SIZE,
              marginLeft: i > 0 && monthLabels[i] ? CELL_GAP * 2 : 0,
            }}
          >
            <span className="block h-4 whitespace-nowrap text-[11px] leading-4 text-muted-foreground">
              {monthLabels[i]}
            </span>
            {col.map((day) =>
              day.future ? (
                <div key={day.date} style={{ width: CELL_SIZE, height: CELL_SIZE }} />
              ) : (
                <div
                  key={day.date}
                  title={`${day.date}: ${day.count} doubt${day.count === 1 ? "" : "s"} solved`}
                  style={{ width: CELL_SIZE, height: CELL_SIZE }}
                  className={`rounded-[3px] ${colorFor(day.count)}`}
                />
              ),
            )}
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-1 text-[11px] text-muted-foreground">
        <span>Less</span>
        <div style={{ width: CELL_SIZE, height: CELL_SIZE }} className="rounded-[3px] bg-secondary" />
        <div style={{ width: CELL_SIZE, height: CELL_SIZE }} className="rounded-[3px] bg-brand/30" />
        <div style={{ width: CELL_SIZE, height: CELL_SIZE }} className="rounded-[3px] bg-brand/55" />
        <div style={{ width: CELL_SIZE, height: CELL_SIZE }} className="rounded-[3px] bg-brand/80" />
        <div style={{ width: CELL_SIZE, height: CELL_SIZE }} className="rounded-[3px] bg-brand" />
        <span>More</span>
      </div>
    </div>
  );
}