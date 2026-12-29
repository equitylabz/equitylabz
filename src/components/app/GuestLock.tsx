import { Link } from "@tanstack/react-router";
import { LockKeyhole } from "lucide-react";
export function GuestLock({ title }: { title?: string }) {
  return <div className="my-3 rounded-xl border border-tone-violet/20 bg-tone-violet-soft p-3 text-sm" role="note">
    {title ? <p className="mb-1 flex items-center gap-2 font-semibold"><LockKeyhole className="size-4 shrink-0" aria-hidden />{title}</p> : null}
    <p>Welcome! <Link to="/auth" className="font-semibold text-primary underline">Sign in</Link> for the full Equitylabz experience.</p>
  </div>;
}
