import { NextResponse, type NextRequest } from "next/server";
import { getStaff, hasRole } from "@/lib/auth";
import { serverClient } from "@/lib/supabase/server";

function csv(rows: Record<string, unknown>[], columns: string[]) {
  const esc = (v: unknown) => {
    let s = v == null ? "" : Array.isArray(v) ? v.join("; ") : String(v);
    // Prevent spreadsheet formula injection.
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return "﻿" + [columns.join(","), ...rows.map((r) => columns.map((c) => esc(r[c])).join(","))].join("\r\n");
}

function download(body: string, filename: string) {
  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}

/** CSV downloads for staff: event registrations and newsletter subscribers. */
export async function GET(request: NextRequest, { params }: RouteContext<"/admin/export/[kind]">) {
  const staff = await getStaff();
  if (!staff) return new NextResponse("Not signed in", { status: 401 });
  const { kind } = await params;
  const supabase = await serverClient();

  if (kind === "registrations") {
    const eventId = request.nextUrl.searchParams.get("event") ?? "";
    if (!/^[0-9a-f-]{36}$/i.test(eventId)) return new NextResponse("Missing event", { status: 400 });
    const { data: event } = await supabase.from("events").select("slug").eq("id", eventId).maybeSingle();
    const { data } = await supabase
      .from("event_registrations")
      .select("full_name,phone,email,attendees,notes,created_at")
      .eq("event_id", eventId)
      .order("created_at");
    return download(
      csv(data ?? [], ["full_name", "phone", "email", "attendees", "notes", "created_at"]),
      `registrations-${event?.slug ?? eventId}.csv`,
    );
  }

  if (kind === "subscribers") {
    if (!hasRole(staff.role, "admin")) return new NextResponse("Forbidden", { status: 403 });
    const { data } = await supabase.from("newsletter_subscribers").select("email,created_at").order("created_at");
    return download(csv(data ?? [], ["email", "created_at"]), "newsletter-subscribers.csv");
  }

  return new NextResponse("Not found", { status: 404 });
}
