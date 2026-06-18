import { NextRequest, NextResponse } from "next/server";
import { getMembersForLeader, ROSTER } from "@/app/roster";

const SHEET_WEBHOOK_URL = process.env.SHEET_WEBHOOK_URL;
const SHEET_WEBHOOK_SECRET = process.env.SHEET_WEBHOOK_SECRET;

/**
 * Computes the ISO-8601 week (Monday–Sunday) that `date` falls in.
 * Returns a machine-sortable id like "2026-W25" and a human-readable
 * range like "Jun 15 – Jun 21, 2026", both derived server-side so the
 * "current week" never depends on a leader's device clock or timezone.
 */
function getIsoWeekInfo(date: Date) {
  // Work in UTC to avoid server-timezone drift, then shift to Monday-start.
  const d = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
  );
  const dayNum = d.getUTCDay() || 7; // Mon=1 ... Sun=7
  d.setUTCDate(d.getUTCDate() - dayNum + 1); // back up to Monday
  const monday = new Date(d);
  const sunday = new Date(d);
  sunday.setUTCDate(monday.getUTCDate() + 6);

  // ISO week number: Thursday of the week determines the week-year.
  const thursday = new Date(d);
  thursday.setUTCDate(monday.getUTCDate() + 3);
  const isoYear = thursday.getUTCFullYear();
  const yearStart = new Date(Date.UTC(isoYear, 0, 1));
  const weekNum =
    Math.ceil(((thursday.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);

  const fmt = (d: Date) =>
    d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  const yearLabel = sunday.getUTCFullYear();

  return {
    weekId: `${isoYear}-W${String(weekNum).padStart(2, "0")}`,
    weekLabel: `${fmt(monday)} – ${fmt(sunday)}, ${yearLabel}`,
    weekStart: monday.toISOString().slice(0, 10),
    weekEnd: sunday.toISOString().slice(0, 10),
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const leaderName = String(body.leaderName ?? "").trim();
    const memberName = String(body.memberName ?? "").trim();
    const report = String(body.report ?? "").trim();

    if (!leaderName || !memberName || !report) {
      return NextResponse.json(
        { ok: false, error: "All fields are required." },
        { status: 400 }
      );
    }

    const leaderExists = ROSTER.some((l) => l.name === leaderName);
    if (!leaderExists) {
      return NextResponse.json(
        { ok: false, error: "Please select a valid leader name." },
        { status: 400 }
      );
    }

    const validMembers = getMembersForLeader(leaderName);
    if (!validMembers.includes(memberName)) {
      return NextResponse.json(
        {
          ok: false,
          error: "That member isn't assigned to the selected leader.",
        },
        { status: 400 }
      );
    }

    if (!SHEET_WEBHOOK_URL) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "This form isn't connected to a sheet yet. Add SHEET_WEBHOOK_URL in your environment settings.",
        },
        { status: 500 }
      );
    }

    const now = new Date();
    const { weekId, weekLabel, weekStart, weekEnd } = getIsoWeekInfo(now);

    const payload = {
      secret: SHEET_WEBHOOK_SECRET ?? "",
      leaderName,
      memberName,
      report,
      submittedAt: now.toISOString(),
      weekId,
      weekLabel,
      weekStart,
      weekEnd,
    };

    const res = await fetch(SHEET_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      redirect: "follow",
    });

    const text = await res.text();
    let parsed: { ok?: boolean; error?: string } = {};
    try {
      parsed = JSON.parse(text);
    } catch {
      // Apps Script sometimes returns plain text; treat 200 as success.
    }

    if (!res.ok || parsed.ok === false) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error || "The sheet did not accept this submission.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true, weekLabel });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Something went wrong while sending your report." },
      { status: 500 }
    );
  }
}

