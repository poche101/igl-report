"use client";

import { useState, useRef, useEffect, type FormEvent } from "react";
import { ROSTER, getMembersForLeader } from "./roster";

type Status = "idle" | "submitting" | "success" | "error";

/**
 * Display-only helper: computes the same ISO-8601 (Monday–Sunday) week
 * label the server will stamp on this submission, so leaders can see at
 * a glance which week they're reporting for. The server independently
 * recomputes this at submit time — this is purely for the UI.
 */
function getCurrentWeekLabel(): string {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dayNum = d.getDay() || 7;
  d.setDate(d.getDate() - dayNum + 1);
  const monday = new Date(d);
  const sunday = new Date(d);
  sunday.setDate(monday.getDate() + 6);
  const fmt = (date: Date) =>
    date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return `${fmt(monday)} – ${fmt(sunday)}, ${sunday.getFullYear()}`;
}

export default function Home() {
  const [leaderName, setLeaderName] = useState("");
  const [memberName, setMemberName] = useState("");
  const [report, setReport] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [weekLabel, setWeekLabel] = useState<string | null>(null);
  const [confirmedWeekLabel, setConfirmedWeekLabel] = useState<string | null>(null);
  const formTopRef = useRef<HTMLDivElement>(null);

  const charLimit = 1200;

  useEffect(() => {
    setWeekLabel(getCurrentWeekLabel());
  }, []);

  const availableMembers = leaderName ? getMembersForLeader(leaderName) : [];

  function handleLeaderChange(value: string) {
    setLeaderName(value);
    setMemberName(""); // reset member choice whenever the leader changes
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!leaderName.trim() || !memberName.trim() || !report.trim()) {
      setStatus("error");
      setErrorMsg("Please fill in every field before sending your report.");
      return;
    }

    setStatus("submitting");
    setErrorMsg("");

    try {
      const res = await fetch("/api/submit-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leaderName, memberName, report }),
      });
      const data = await res.json();

      if (!res.ok || !data.ok) {
        setStatus("error");
        setErrorMsg(data.error || "We couldn't send your report. Please try again.");
        return;
      }

      setConfirmedWeekLabel(data.weekLabel || weekLabel);
      setStatus("success");
    } catch {
      setStatus("error");
      setErrorMsg("We couldn't reach the server. Check your connection and try again.");
    }
  }

  function handleSendAnother() {
    setLeaderName("");
    setMemberName("");
    setReport("");
    setStatus("idle");
    setErrorMsg("");
    setConfirmedWeekLabel(null);
    formTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <main className="min-h-screen flex flex-col items-center px-4 py-12 sm:py-20 relative overflow-hidden">
      {/* Ambient background texture */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 80% 50% at 50% -10%, rgba(194,129,47,0.12), transparent), radial-gradient(ellipse 60% 40% at 100% 100%, rgba(124,154,130,0.10), transparent)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 opacity-[0.035]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      <div ref={formTopRef} className="w-full max-w-[640px] animate-rise-in">
        {/* Header / Mark */}
        <header className="flex flex-col items-center text-center mb-10">
          <div className="relative mb-5 h-16 w-16">
            <div className="absolute inset-0 rounded-full bg-lamp/25 blur-xl animate-lamp-glow" />
            <ShepherdLampMark className="relative h-16 w-16" />
          </div>
          <p className="font-sans text-[11px] tracking-[0.22em] uppercase text-sage-deep mb-3">
            Impact Group &middot; Member Welfare
          </p>
          <h1 className="font-serif-display text-[2rem] sm:text-[2.5rem] leading-[1.1] text-ink font-semibold">
            Impact Group Leaders Report
          </h1>
          <p className="font-sans text-[15px] text-ink-soft mt-3 max-w-[440px] leading-relaxed">
            A simple record of how the members entrusted to your care are
            doing.
          </p>
          {weekLabel && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-lamp/30 bg-lamp/10 px-3.5 py-1.5">
              <CalendarIcon className="h-[13px] w-[13px] text-lamp-deep" />
              <span className="font-sans text-[12px] font-medium text-ink-soft tracking-wide">
                Reporting week: <span className="text-ink font-semibold">{weekLabel}</span>
              </span>
            </div>
          )}
        </header>

        {/* Card */}
        <div className="relative rounded-[20px] border border-line bg-[#fffdf8] shadow-[0_1px_2px_rgba(31,46,39,0.04),0_20px_48px_-24px_rgba(31,46,39,0.18)]">
          {/* corner stitch accents */}
          <div aria-hidden className="absolute top-5 left-5 h-3 w-3 border-l border-t border-lamp/40 rounded-tl-sm" />
          <div aria-hidden className="absolute top-5 right-5 h-3 w-3 border-r border-t border-lamp/40 rounded-tr-sm" />
          <div aria-hidden className="absolute bottom-5 left-5 h-3 w-3 border-l border-b border-lamp/40 rounded-bl-sm" />
          <div aria-hidden className="absolute bottom-5 right-5 h-3 w-3 border-r border-b border-lamp/40 rounded-br-sm" />

          <div className="px-6 sm:px-10 py-9 sm:py-11">
            {status === "success" ? (
              <SuccessState
                leaderName={leaderName}
                memberName={memberName}
                weekLabel={confirmedWeekLabel}
                onSendAnother={handleSendAnother}
              />
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-7">
                <Field
                  index={1}
                  label="Leader's name"
                  htmlFor="leaderName"
                  icon={<UserBadgeIcon />}
                >
                  <div className="relative">
                    <select
                      id="leaderName"
                      name="leaderName"
                      value={leaderName}
                      onChange={(e) => handleLeaderChange(e.target.value)}
                      className={`${inputClass} appearance-none pr-10 ${
                        !leaderName ? "text-ink-soft/45" : ""
                      }`}
                      disabled={status === "submitting"}
                    >
                      <option value="" disabled>
                        Select your name
                      </option>
                      {ROSTER.map((leader) => (
                        <option key={leader.name} value={leader.name} className="text-ink">
                          {leader.name}
                        </option>
                      ))}
                    </select>
                    <ChevronIcon className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-soft/50" />
                  </div>
                </Field>

                <Field
                  index={2}
                  label="Name of member"
                  htmlFor="memberName"
                  icon={<HeartHandIcon />}
                >
                  <div className="relative">
                    <select
                      id="memberName"
                      name="memberName"
                      value={memberName}
                      onChange={(e) => setMemberName(e.target.value)}
                      className={`${inputClass} appearance-none pr-10 ${
                        !memberName ? "text-ink-soft/45" : ""
                      }`}
                      disabled={status === "submitting" || !leaderName}
                    >
                      <option value="" disabled>
                        {leaderName
                          ? "Select the member you followed up with"
                          : "Select your name first"}
                      </option>
                      {availableMembers.map((member) => (
                        <option key={member} value={member} className="text-ink">
                          {member}
                        </option>
                      ))}
                    </select>
                    <ChevronIcon className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-soft/50" />
                  </div>
                </Field>

                <Field
                  index={3}
                  label="Report"
                  htmlFor="report"
                  icon={<NotebookIcon />}
                  hint={`${report.length}/${charLimit}`}
                >
                  <textarea
                    id="report"
                    name="report"
                    rows={6}
                    maxLength={charLimit}
                    placeholder="How are they doing? Share what you observed, any needs, prayer points, or encouragement given during follow-up."
                    value={report}
                    onChange={(e) => setReport(e.target.value)}
                    className={`${inputClass} resize-none leading-relaxed`}
                    disabled={status === "submitting"}
                  />
                </Field>

                {status === "error" && (
                  <div className="flex items-start gap-2.5 rounded-xl bg-rust/[0.07] border border-rust/20 px-4 py-3 text-[13.5px] text-rust">
                    <AlertIcon className="h-[18px] w-[18px] mt-[1px] flex-shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="group relative mt-1 inline-flex items-center justify-center gap-2.5 rounded-xl bg-ink px-6 py-3.5 font-sans text-[15px] font-medium text-paper transition-all duration-200 hover:bg-[#16221c] active:scale-[0.985] disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {status === "submitting" ? (
                    <>
                      <SpinnerIcon className="h-[18px] w-[18px] animate-spin" />
                      Sending report&hellip;
                    </>
                  ) : (
                    <>
                      Send report
                      <SendIcon className="h-[17px] w-[17px] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>

        <footer className="mt-8 text-center">
          <p className="font-sans text-[12.5px] text-ink-soft/70 leading-relaxed">
            Every report is received with care and reviewed by the
            ministry team.
          </p>
        </footer>
      </div>
    </main>
  );
}

const inputClass =
  "w-full rounded-xl border border-line bg-paper/70 px-4 py-3 font-sans text-[15px] text-ink placeholder:text-ink-soft/45 outline-none transition-all duration-150 focus:border-lamp focus:bg-[#fffdf8] focus:ring-[3px] focus:ring-lamp/15 disabled:opacity-60";

function Field({
  index,
  label,
  htmlFor,
  icon,
  hint,
  children,
}: {
  index: number;
  label: string;
  htmlFor: string;
  icon: React.ReactNode;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <label
          htmlFor={htmlFor}
          className="flex items-center gap-2 font-sans text-[13px] font-semibold tracking-wide text-ink-soft"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-sage/15 text-sage-deep text-[10.5px] font-bold font-sans">
            {index}
          </span>
          <span className="text-ink">{label}</span>
          <span className="text-lamp/70">{icon}</span>
        </label>
        {hint && (
          <span className="font-sans text-[11.5px] text-ink-soft/55 tabular-nums">
            {hint}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

function SuccessState({
  leaderName,
  memberName,
  weekLabel,
  onSendAnother,
}: {
  leaderName: string;
  memberName: string;
  weekLabel: string | null;
  onSendAnother: () => void;
}) {
  return (
    <div className="flex flex-col items-center text-center py-4">
      <div className="relative mb-5 h-[72px] w-[72px] animate-stamp-in">
        <div className="flex h-full w-full items-center justify-center rounded-full border-[2.5px] border-sage-deep/70 bg-sage/10">
          <CheckSealIcon className="h-9 w-9 text-sage-deep" />
        </div>
      </div>
      <h2 className="font-serif-display text-[1.55rem] font-semibold text-ink mb-2">
        Report received
      </h2>
      <p className="font-sans text-[14.5px] text-ink-soft leading-relaxed max-w-[380px]">
        Thank you, <span className="font-medium text-ink">{leaderName.trim() || "Leader"}</span>.
        Your update on{" "}
        <span className="font-medium text-ink">{memberName.trim() || "this member"}</span>{" "}
        has been logged and shared with the ministry team.
      </p>
      {weekLabel && (
        <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-sage/30 bg-sage/10 px-3.5 py-1.5">
          <CalendarIcon className="h-[13px] w-[13px] text-sage-deep" />
          <span className="font-sans text-[12px] font-medium text-ink-soft tracking-wide">
            Filed for week of <span className="text-ink font-semibold">{weekLabel}</span>
          </span>
        </div>
      )}
      <button
        onClick={onSendAnother}
        className="mt-7 inline-flex items-center gap-2 rounded-xl border border-line bg-paper px-5 py-2.5 font-sans text-[14px] font-medium text-ink transition-all duration-150 hover:border-sage-deep/40 hover:bg-sage/5 active:scale-[0.98]"
      >
        <PlusIcon className="h-4 w-4" />
        Submit another report
      </button>
    </div>
  );
}

/* ---------------- Icons (hand-tuned, no external icon font needed) ---------------- */

function ShepherdLampMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden>
      <circle cx="32" cy="32" r="31" fill="#fffdf8" stroke="#ddd2b8" />
      <path
        d="M32 14c-5 0-9 4.5-9 10 0 5 3 8 9 16 6-8 9-11 9-16 0-5.5-4-10-9-10Z"
        fill="#c2812f"
        opacity="0.16"
      />
      <path
        d="M32 16c-4 0-7.2 3.6-7.2 8 0 3.8 2.3 6.6 7.2 13 4.9-6.4 7.2-9.2 7.2-13 0-4.4-3.2-8-7.2-8Z"
        stroke="#a86824"
        strokeWidth="1.6"
        fill="none"
      />
      <circle cx="32" cy="24" r="2.6" fill="#c2812f" />
      <path
        d="M21 44c2.4-4.2 6.2-6.4 11-6.4s8.6 2.2 11 6.4"
        stroke="#54705a"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M18 48.5c3-5.6 7.9-8.5 14-8.5s11 2.9 14 8.5"
        stroke="#7c9a82"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
        opacity="0.6"
      />
    </svg>
  );
}

function UserBadgeIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M5 20c1.2-4 4-6 7-6s5.8 2 7 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function HeartHandIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 8.5c-1-1.6-2.6-2.5-4.2-2.5C5.5 6 4 7.7 4 9.8c0 3.1 3.4 5.2 8 9.2 4.6-4 8-6.1 8-9.2 0-2.1-1.5-3.8-3.8-3.8-1.6 0-3.2.9-4.2 2.5Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function NotebookIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
      <rect x="5" y="3.5" width="14" height="17" rx="1.8" stroke="currentColor" strokeWidth="1.7" />
      <path d="M9 8.5h6M9 12h6M9 15.5h3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function SendIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <path
        d="M4 12.5 19.5 5 12 20.5l-2-7-6-1Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SpinnerIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" opacity="0.25" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function AlertIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <path
        d="M12 3.5 21.5 20h-19L12 3.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M12 9.5v4.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="12" cy="16.7" r="0.95" fill="currentColor" />
    </svg>
  );
}

function CheckSealIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <path
        d="M6 12.5 10 16.5 18.5 7.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <path d="M6 9.5 12 15l6-5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" stroke="currentColor" strokeWidth="1.7" />
      <path d="M3.5 9.5h17M8 3v3.5M16 3v3.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function PlusIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
