"use client";

import { useActionState, useId, useRef, useState } from "react";
import { createGroupAction, type GroupActionState } from "@/app/group-actions";
import { Button } from "@/components/ui/button";

const initial: GroupActionState = { status: "idle" };

export function CreateCircleDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const headingId = useId();
  const descriptionId = useId();
  const [name, setName] = useState("");
  const [state, action, pending] = useActionState(createGroupAction, initial);

  return <>
    <button className="min-h-11 self-start py-3 text-sm font-semibold text-coral underline decoration-line underline-offset-4 hover:text-coral-dark sm:self-auto" onClick={() => dialogRef.current?.showModal()} ref={triggerRef} type="button">Create another Circle</button>
    <dialog
      aria-describedby={descriptionId}
      aria-labelledby={headingId}
      className="m-auto max-h-[calc(100dvh-2.5rem)] w-[calc(100%-2.5rem)] max-w-lg overflow-y-auto rounded-panel border border-line bg-paper p-5 text-ink backdrop:bg-ink/40 sm:p-7"
      onCancel={(event) => { if (pending) event.preventDefault(); }}
      onClose={() => triggerRef.current?.focus()}
      ref={dialogRef}
    >
      <h2 className="text-xl font-semibold tracking-[-0.025em]" id={headingId}>Create another Circle</h2>
      <p className="mt-2 text-sm leading-6 text-muted" id={descriptionId}>You’ll be the owner of this private Circle. After creating it, invite members with its invite link.</p>
      <form action={action} aria-busy={pending} className="mt-5">
        <label className="block text-sm font-semibold">Circle name<input className="field mt-2" maxLength={100} name="name" onChange={(event) => setName(event.target.value)} required value={name} /></label>
        {state.message && <p className="mt-3 text-sm text-coral-dark" role="alert">{state.message}</p>}
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <Button disabled={pending} type="submit">{pending ? "Creating…" : "Create Circle"}</Button>
          <button className="min-h-11 px-2 text-sm font-semibold text-muted hover:text-ink disabled:cursor-wait" disabled={pending} onClick={() => dialogRef.current?.close()} type="button">Cancel</button>
        </div>
      </form>
    </dialog>
  </>;
}
