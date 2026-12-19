import { formatDuration } from "@/lib/sessions/format";
import type { AnalyticsData } from "@/lib/analytics";

const colors = ["#D86148", "#466655", "#477A8B", "#8A6E9E", "#9A6B32", "#2F7D70", "#A34F6A", "#65728F"];

export function CircleAnalyticsCharts({ data }: { data: AnalyticsData }) {
  const maxTotal = Math.max(1, ...data.members.map((member) => member.durationSeconds));

  return <div className="space-y-12">
    <section aria-labelledby="circle-breakdown"><div className="flex flex-wrap items-baseline justify-between gap-3"><h2 className="text-xl font-semibold text-ink" id="circle-breakdown">Study breakdown</h2><span className="text-sm tabular text-muted">{formatDuration(data.totalSeconds)} across the Circle</span></div>
      <div className="mt-6 space-y-5">{data.members.map((member,index)=><div key={member.userId}><div className="mb-2 flex min-w-0 items-baseline justify-between gap-4"><span className="truncate text-sm font-semibold text-ink">{member.displayName}{member.isCurrentUser?" · You":""}</span><span className="shrink-0 text-sm tabular text-muted">{formatDuration(member.durationSeconds)}</span></div><div aria-label={`${member.displayName}: ${formatDuration(member.durationSeconds)}`} className="h-2.5 overflow-hidden rounded-full bg-line/70" role="img"><div className="h-full rounded-full" style={{backgroundColor:colors[index%colors.length],width:member.durationSeconds?`${Math.max(2,member.durationSeconds/maxTotal*100)}%`:"0%"}}/></div></div>)}</div>
    </section>
  </div>;
}
