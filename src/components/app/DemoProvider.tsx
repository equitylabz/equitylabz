import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type Dispatch,
  type SetStateAction,
} from "react";
import { supabase } from "@/integrations/supabase/client";
import { initialDemo, type DemoState } from "@/lib/demo-engine";
import { toast } from "sonner";
import { parseWorkspace } from "@/lib/classroom-workspace";
import { chooseOnLoad, deviceCopy, type DeviceCopy } from "@/lib/workspace-sync";
import { initialEducation, type EducationState } from "@/lib/education-ecosystem";

import { guestWorkspaceUpdate } from "@/lib/guest-access";

export type DemoView = "student" | "teacher" | "parent";
type DemoContextValue = {
  workspaceId: string;
  state: DemoState;
  setState: Dispatch<SetStateAction<DemoState>>;
  education: EducationState;
  setEducation: Dispatch<SetStateAction<EducationState>>;
  view: DemoView;
  setView: Dispatch<SetStateAction<DemoView>>;
  ready: boolean;
  guest: boolean;
  tradeCode: string | null;
  setTradeCode: Dispatch<SetStateAction<string | null>>;
  activeModule: number;
  setActiveModule: Dispatch<SetStateAction<number>>;
};
const DemoContext = createContext<DemoContextValue | null>(null);

export function DemoProvider({
  userId,
  children,
  guest = false,
}: {
  userId: string;
  children: ReactNode;
  guest?: boolean;
}) {
  const [state, setState] = useState<DemoState>(initialDemo);
  const [education, setEducation] = useState<EducationState>(initialEducation);
  const [view, setView] = useState<DemoView>("student");
  const [ready, setReady] = useState(false);
  const [tradeCode, setTradeCode] = useState<string | null>(null);
  const [activeModule, setActiveModule] = useState(1);
  const key = `equityed-classroom-demo-v1:${userId}`;
  // The account version this device last matched, and the workspace it matched it with.
  const baseRef = useRef<string | null>(null);
  const syncedRef = useRef("");
  const latestRef = useRef("");
  const chainRef = useRef<Promise<void>>(Promise.resolve());
  latestRef.current = JSON.stringify({ ...state, education });
  const saveLocal = (json: string) => {
    try {
      localStorage.setItem(
        key,
        JSON.stringify({ ...JSON.parse(json), base: baseRef.current, dirty: json !== syncedRef.current }),
      );
    } catch {
      /* The current workspace remains usable without device storage. */
    }
  };
  const adopt = (raw: unknown, version: string | null) => {
    const parsed = parseWorkspace(raw);
    if (!parsed) return false;
    setEducation(parsed.education);
    setState(parsed.state);
    const json = JSON.stringify({ ...parsed.state, education: parsed.education });
    if (version !== null) {
      baseRef.current = version;
      syncedRef.current = json;
      saveLocal(json);
    }
    return true;
  };
  // Takes the account copy when another device (or the evening close) saved after this one.
  const pull = async (conflict: boolean) => {
    const { data: head, error } = await supabase
      .from("classroom_workspaces")
      .select("updated_at")
      .eq("user_id", userId)
      .maybeSingle();
    if (error || !head || head.updated_at === baseRef.current) return;
    const { data } = await supabase
      .from("classroom_workspaces")
      .select("state, updated_at")
      .eq("user_id", userId)
      .maybeSingle();
    if (!data) return;
    // A change made here while reading is sent first; it comes back through the conflict path.
    if (!conflict && latestRef.current !== syncedRef.current) return;
    if (adopt(data.state, data.updated_at) && conflict)
      toast.info("Updated from your other device. Your last change here was not saved, so please repeat it.");
  };
  // Sends this device's changes, but only on top of the account version it last matched.
  const push = async () => {
    const json = latestRef.current;
    if (json === syncedRef.current) return;
    const base = baseRef.current;
    const row = { state: JSON.parse(json) as never, updated_at: new Date().toISOString() };
    const { data, error } = base
      ? await supabase
          .from("classroom_workspaces")
          .update(row)
          .eq("user_id", userId)
          .eq("updated_at", base)
          .select("updated_at")
      : await supabase
          .from("classroom_workspaces")
          .insert({ user_id: userId, ...row })
          .select("updated_at");
    const saved = data?.[0];
    if (saved) {
      baseRef.current = saved.updated_at;
      syncedRef.current = json;
      saveLocal(latestRef.current);
      return;
    }
    // Offline or a server fault: stay unsent and retry on the next check.
    if (error && error.code !== "23505") return;
    await pull(true);
  };
  const sync = () => {
    chainRef.current = chainRef.current
      .then(() => (latestRef.current === syncedRef.current ? pull(false) : push()))
      .catch(() => undefined);
    return chainRef.current;
  };
  useEffect(() => {
    if (guest) {
      setReady(true);
      return;
    }
    let cancelled = false;
    let device: DeviceCopy | null = null;
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const local: unknown = JSON.parse(raw);
        const parsed = parseWorkspace(local);
        if (parsed) {
          device = deviceCopy(local);
          setEducation(parsed.education);
          setState(parsed.state);
          baseRef.current = device.base;
          syncedRef.current = device.dirty ? "" : JSON.stringify({ ...parsed.state, education: parsed.education });
        }
      }
    } catch {
      /* A blocked or corrupt device store starts from the account copy. */
    }
    void (async () => {
      try {
        const { data, error } = await supabase
          .from("classroom_workspaces")
          .select("state, updated_at")
          .eq("user_id", userId)
          .maybeSingle();
        if (cancelled || error) return;
        const choice = chooseOnLoad(device, data?.updated_at ?? null);
        if (choice === "account" && data && adopt(data.state, data.updated_at)) return;
        baseRef.current = data?.updated_at ?? null;
        // "upload" (or an unreadable account copy) leaves this device's copy marked unsent.
        if (choice !== "keep") syncedRef.current = "";
      } catch {
        /* Offline: keep this device's copy and send it on the next check. */
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, guest, userId]);
  useEffect(() => {
    if (!ready || guest) return;
    const json = JSON.stringify({ ...state, education });
    if (json === syncedRef.current) return;
    saveLocal(json);
    const timer = setTimeout(() => void sync(), 1200);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, ready, state, education, guest, userId]);
  // Both directions stay current on return to the app. There is no fixed poll, so an idle open tab
  // leaves the database alone; the slow timer only retries a save that has not gone through yet.
  useEffect(() => {
    if (!ready || guest) return;
    const check = () => {
      if (document.visibilityState === "visible") void sync();
    };
    const timer = setInterval(() => {
      if (latestRef.current !== syncedRef.current) check();
    }, 60_000);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);
    window.addEventListener("online", check);
    window.addEventListener("pageshow", check);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("focus", check);
      window.removeEventListener("online", check);
      window.removeEventListener("pageshow", check);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, guest, userId]);
  return (
    <DemoContext.Provider
      value={{
        workspaceId: userId,
        state,
        setState: guest ? (update) => setState((previous) => guestWorkspaceUpdate(previous, typeof update === "function" ? update(previous) : update)) : setState,
        education,
        setEducation,
        view,
        setView,
        ready,
        guest,
        tradeCode,
        setTradeCode,
        activeModule,
        setActiveModule,
      }}
    >
      {children}
    </DemoContext.Provider>
  );
}
export function useDemo() {
  const value = useContext(DemoContext);
  if (!value) throw new Error("Classroom demo requires DemoProvider");
  return value;
}

// The saved workspace shape and its reader live in src/lib/classroom-workspace.ts so the
// nightly close route validates a stored workspace exactly as this provider does.
