"use client";

import { useRouter } from "next/navigation";
import type { GroupSummary } from "@/lib/groups";

export function CircleSelector({ circles, range, selectedId }: { circles: GroupSummary[]; range?: string; selectedId?: string }) {
  const router = useRouter();
  if (!circles.length) return null;
  return <div className="flex min-w-56 flex-col gap-2 sm:items-end">
    <label className="block w-full text-sm font-semibold text-ink">
      <span className="sr-only">Current Circle</span>
      <select aria-label="Leaderboard Circle" className="field" onChange={(event) => router.push(`/groups/${event.target.value}${range ? `?range=${encodeURIComponent(range)}` : ""}`)} value={selectedId ?? circles[0].id}>
        {circles.map((circle) => <option key={circle.id} value={circle.id}>{circle.name}</option>)}
      </select>
    </label>
    <a className="min-h-11 self-start py-3 text-sm font-semibold text-coral underline decoration-line underline-offset-4 hover:text-coral-dark sm:self-auto" href="#create-circle">Create another Circle</a>
  </div>;
}
