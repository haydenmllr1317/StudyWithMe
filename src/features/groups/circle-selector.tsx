"use client";

import { useRouter } from "next/navigation";
import { CreateCircleDialog } from "@/features/groups/create-circle-dialog";
import type { GroupSummary } from "@/lib/groups";

export function CircleSelector({ circle, circles, range }: { circle: GroupSummary; circles: GroupSummary[]; range?: string }) {
  const router = useRouter();
  const options = circles.some((item) => item.id === circle.id) ? circles : [circle, ...circles];

  return <header className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2">
    <div className="flex min-w-0 max-w-full flex-wrap items-center gap-x-5 gap-y-1">
      <div className="relative min-w-0 max-w-full rounded-sm focus-within:outline focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-coral">
        <h1 className="flex min-h-11 min-w-0 items-center gap-3 text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
          <span className="truncate">{circle.name}</span>
          <svg aria-hidden="true" className="size-5 shrink-0 text-muted" fill="none" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" /></svg>
        </h1>
        <select aria-label="Choose Circle" className="absolute inset-0 h-full w-full cursor-pointer opacity-0" onChange={(event) => router.push(`/groups/${event.target.value}${range ? `?range=${encodeURIComponent(range)}` : ""}`)} value={circle.id}>
          {options.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </div>
      <p className="shrink-0 text-xs text-muted">{circle.memberCount} {circle.memberCount === 1 ? "learner" : "learners"} · {circle.role === "owner" ? "Owner" : "Member"}</p>
    </div>
    <CreateCircleDialog />
  </header>;
}
