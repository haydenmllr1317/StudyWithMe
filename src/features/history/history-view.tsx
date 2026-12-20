"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useCallback, useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { deleteCompletedSessionAction, type SessionActionState } from "@/app/session-actions";
import { Button } from "@/components/ui/button";
import { AnalyticsCharts } from "@/features/analytics/analytics-charts";
import { TimeframeSelector } from "@/features/analytics/timeframe-selector";
import { ReflectionForm } from "@/features/sessions/reflection-form";
import type { AnalyticsData, AnalyticsRange } from "@/lib/analytics";
import type { GroupSummary } from "@/lib/groups";
import { formatDuration } from "@/lib/sessions/format";
import type { Tables } from "@/types/database";

type Session = Tables<"study_sessions"> & { goalName: string; circleIds: string[]; reflectionPhotoUrl?: string | null };
type Goal = Pick<Tables<"study_goals">, "id" | "name" | "is_archived" | "daily_target_minutes" | "weekly_target_minutes">;
const initial: SessionActionState = { status: "idle" };

function DeleteButton() {
  const { pending } = useFormStatus();
  return <Button disabled={pending} type="submit">{pending ? "Deleting…" : "Yes, delete"}</Button>;
}

function SessionRow({ session, circles, timezone, onDeleted }: { session: Session; circles: GroupSummary[]; timezone: string; onDeleted: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [deleteState, deleteAction] = useActionState(deleteCompletedSessionAction, initial);
  const [current, setCurrent] = useState(session);
  useEffect(() => {
    if (deleteState.status === "success") onDeleted(current.id);
  }, [current.id, deleteState.status, onDeleted]);
  const date = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: timezone });

  return <li className="page-rule border-b border-line py-5">
    <button aria-expanded={open} className="grid min-h-12 w-full gap-2 text-left sm:grid-cols-[11rem_1fr_auto] sm:items-start sm:gap-6" onClick={() => setOpen(!open)}>
      <span className="text-xs text-muted">{date.format(new Date(current.started_at))}</span>
      <span><strong className="block text-sm text-ink">{current.goalName}</strong><span className="mt-1 block text-xs text-muted">{current.session_type === "pomodoro" ? "Pomodoro" : "Normal"}{current.rating ? ` · ${current.rating}/5` : ""}</span></span>
      <strong className="text-xl tabular text-ink">{formatDuration(current.duration_seconds ?? 0)}</strong>
    </button>
    {open && <div className="mt-5 page-rule border-t border-line pt-5 sm:ml-[13rem]">
      <p className="text-sm text-muted">{current.notes || "No session note."}</p>
      <ReflectionForm circles={circles} initialActivityCircleIds={current.circleIds} initialNotes={current.notes ?? ""} initialPhotoPath={current.reflection_photo_path} initialPhotoUrl={current.reflectionPhotoUrl} initialRating={current.rating} onSaved={(updated,circleIds)=>setCurrent({...current,...updated,circleIds})} sessionId={current.id} showAudience/>
      <button className="mt-3 min-h-11 text-sm text-muted underline" onClick={() => setConfirm(true)} type="button">Delete session</button>
      {confirm && <form action={deleteAction} className="mt-4 page-rule border-t border-line pt-4"><input name="sessionId" type="hidden" value={current.id} /><p className="text-sm text-coral-dark">Delete permanently? Today totals, streaks, and Activity will change.</p><div className="mt-3 flex flex-wrap gap-4"><DeleteButton /><button className="min-h-11" onClick={() => setConfirm(false)} type="button">Cancel</button></div>{deleteState.status === "error" && deleteState.message && <p aria-live="polite" className="mt-2 text-sm text-coral-dark">{deleteState.message}</p>}</form>}
    </div>}
  </li>;
}

export function HistoryView({ sessions, goals, circles, analytics, timezone, range, selectedGoal, page, pageCount, error }: { sessions: Session[]; goals: Goal[]; circles: GroupSummary[]; analytics: AnalyticsData | null; timezone: string; range: AnalyticsRange; selectedGoal: string; page: number; pageCount: number; error: boolean }) {
  const router = useRouter();
  const [deletedSessionIds, setDeletedSessionIds] = useState<Set<string>>(() => new Set());
  const removeSession = useCallback((id: string) => {
    setDeletedSessionIds((current) => new Set(current).add(id));
    router.refresh();
  }, [router]);
  const visibleSessions = sessions.filter((session) => !deletedSessionIds.has(session.id));
  const query = (targetPage: number) => `?range=${range}&goal=${selectedGoal}&page=${targetPage}`;
  return <div className="space-y-6">
    {error && <div className="page-rule border-y border-line py-5" role="alert"><p className="font-semibold text-ink">Some history information is unavailable.</p><p className="mt-1 text-sm text-muted">Check your connection and refresh this page. Any study data already saved is safe.</p></div>}
    <TimeframeSelector hrefFor={(item) => `?range=${item}&goal=${selectedGoal}`} range={range}/>
    {analytics && <AnalyticsCharts data={analytics} subject="personal" />}
    <form className="grid gap-4 page-rule border-t border-line pt-5 sm:grid-cols-[1fr_auto] sm:items-end" method="get"><input name="range" type="hidden" value={range}/><label className="text-sm font-semibold">Filter sessions by goal<select className="field mt-2" defaultValue={selectedGoal} name="goal"><option value="all">All goals</option>{goals.map((goal) => <option key={goal.id} value={goal.id}>{goal.name}{goal.is_archived ? " (archived)" : ""}</option>)}</select></label><Button type="submit">Apply filter</Button></form>
    <section><h2 className="text-xl font-semibold text-ink">Sessions</h2>{visibleSessions.length ? <ol className="mt-4 page-rule border-t border-line">{visibleSessions.map((session) => <SessionRow circles={circles} key={session.id} onDeleted={removeSession} session={session} timezone={timezone} />)}</ol> : <div className="mt-4 page-rule border-y border-line py-8"><p className="font-semibold">No sessions in this view.</p><p className="mt-2 text-sm text-muted">Adjust the filters or begin a session from Today.</p></div>}<nav aria-label="Session pages" className="mt-6 flex justify-between"><span>{page > 1 ? <Link href={query(page - 1)}>Previous</Link> : null}</span><span className="text-sm text-muted">Page {page} of {pageCount}</span><span>{page < pageCount ? <Link href={query(page + 1)}>Next page</Link> : null}</span></nav></section>
  </div>;
}
