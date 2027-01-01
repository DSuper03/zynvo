"use client";

import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Calendar, Link2, Loader2, Search, Trash2, X } from "lucide-react";
import { notifyDataChanged } from "@/lib/dataEvents";

type EventItem = {
  id: string;
  EventName: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  EventType?: string;
  EventMode?: string;
  Venue?: string;
  link1?: string | null;
  link2?: string | null;
  link3?: string | null;
};

function parseDateBadge(raw?: string): { month: string; day: string; label: string } | null {
  if (!raw) return null;
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return null;
  return {
    month: d.toLocaleString("en-US", { month: "short" }).toUpperCase(),
    day: String(d.getDate()).padStart(2, "0"),
    label: d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
  };
}

function isUpcoming(ev: EventItem): boolean {
  const raw = ev.endDate || ev.startDate;
  if (!raw) return true;
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return true;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return d.getTime() >= today.getTime();
}

export default function EventTab({
  token,
  events,
  initialOpenEventId,
  onClearInitialEvent,
  onDeleted,
}: {
  token: string;
  events: EventItem[];
  initialOpenEventId?: string | null;
  onClearInitialEvent?: () => void;
  onDeleted?: (eventId: string) => void;
}) {
  const [filter, setFilter] = useState<"all" | "upcoming" | "past">("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [eventDetails, setEventDetails] = useState<EventItem | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [link1, setLink1] = useState("");
  const [link2, setLink2] = useState("");
  const [link3, setLink3] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [deletedIds, setDeletedIds] = useState<string[]>([]);

  const visibleEvents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (events ?? [])
      .filter((e) => !deletedIds.includes(e.id))
      .filter((e) => {
        if (filter === "upcoming") return isUpcoming(e);
        if (filter === "past") return !isUpcoming(e);
        return true;
      })
      .filter((e) => !q || (e.EventName ?? "").toLowerCase().includes(q));
  }, [events, deletedIds, filter, query]);

  const openEditor = async (id: string) => {
    if (openId === id) {
      setOpenId(null);
      setEventDetails(null);
      return;
    }
    setOpenId(id);
    setLoadingDetails(true);
    try {
      const eventRes = await axios.get<{ response?: EventItem }>(`/api/v1/events/event/${id}`);
      const details = eventRes.data?.response ?? (events ?? []).find((e) => e.id === id) ?? null;
      setEventDetails(details);
      setLink1(details?.link1 ?? "");
      setLink2(details?.link2 ?? "");
      setLink3(details?.link3 ?? "");
    } catch {
      const fallback = (events ?? []).find((e) => e.id === id) ?? null;
      setEventDetails(fallback);
      setLink1(fallback?.link1 ?? "");
      setLink2(fallback?.link2 ?? "");
      setLink3(fallback?.link3 ?? "");
      toast.error("Could not fetch full event details");
    } finally {
      setLoadingDetails(false);
    }
  };

  useEffect(() => {
    if (!initialOpenEventId) return;
    void openEditor(initialOpenEventId);
    onClearInitialEvent?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialOpenEventId]);

  const updateLinks = async (id: string) => {
    if (busy) return;
    setBusy(`links:${id}`);
    try {
      const res = await axios.put<{ msg?: string }>(
        `/api/v2/admin/updateEventLinks/${id}`,
        { link1, link2, link3 },
        { headers: { authorization: `Bearer ${token}` } }
      );
      toast.success(res.data?.msg || "Event links updated");
      setEventDetails((prev) =>
        prev && prev.id === id ? { ...prev, link1, link2, link3 } : prev
      );
    } catch {
      toast.error("Error updating event links");
    } finally {
      setBusy(null);
    }
  };

  const deleteEvent = async (eventId: string, eventName?: string) => {
    if (busy) return;
    if (
      !window.confirm(
        `Delete ${eventName ? `"${eventName}"` : "this event"}? This can't be undone.`
      )
    ) {
      return;
    }
    setBusy(`delete:${eventId}`);
    try {
      const res = await axios.post<{ msg?: string }>(
        `/api/v2/admin/deleteEvent/${eventId}`,
        {},
        { headers: { authorization: `Bearer ${token}` } }
      );
      toast.success(res.data?.msg || "Event deleted");
      setDeletedIds((prev) => [...prev, eventId]);
      if (openId === eventId) {
        setOpenId(null);
        setEventDetails(null);
      }
      onDeleted?.(eventId);
      notifyDataChanged("event");
    } catch {
      toast.error("Error deleting event");
    } finally {
      setBusy(null);
    }
  };

  if (!token) {
    return (
      <div className="app-card p-8 text-center text-sm text-zinc-400">
        Please sign in to manage club events.
      </div>
    );
  }

  const totalRemaining = (events ?? []).filter((e) => !deletedIds.includes(e.id)).length;

  return (
    <section className="app-card p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="app-section-title">Events</h2>
            <span className="inline-flex items-center rounded-full border border-app-border bg-app-raised px-2.5 py-0.5 text-xs font-medium tabular-nums text-zinc-300">
              {totalRemaining}
            </span>
          </div>
          <p className="mt-1 text-sm text-zinc-400">
            Update event links, review schedules, or remove cancelled programmes.
          </p>
        </div>

        <div className="app-tabs" role="group" aria-label="Filter events">
          {(["all", "upcoming", "past"] as const).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
              className="app-tab h-7 px-2.5 text-xs capitalize"
            >
              {key}
            </button>
          ))}
        </div>
      </div>

      {totalRemaining > 3 && (
        <div className="relative mb-4">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search events by name"
            className="app-input h-10 bg-app-bg pl-10"
          />
        </div>
      )}

      {visibleEvents.length === 0 ? (
        <div className="rounded-xl border border-dashed border-app-border bg-app-bg/40 p-10 text-center">
          <Calendar className="mx-auto mb-2.5 h-6 w-6 text-zinc-600" />
          <p className="text-sm font-medium text-zinc-300">
            {totalRemaining === 0
              ? "No events created yet"
              : "No events match this filter"}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            {totalRemaining === 0
              ? "Events you create for this club will appear here."
              : "Try switching filters or clearing your search."}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {visibleEvents.map((ev) => {
            const badge = parseDateBadge(ev.startDate);
            const upcoming = isUpcoming(ev);
            const isOpen = openId === ev.id;

            return (
              <li
                key={ev.id}
                className="rounded-xl border border-app-border bg-app-bg/70 p-4 transition-colors hover:border-app-border-strong"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-1 items-start gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl border border-yellow-400/25 bg-yellow-400/10 text-center leading-tight">
                      {badge ? (
                        <>
                          <span className="text-[10px] font-bold tracking-wider text-yellow-300">
                            {badge.month}
                          </span>
                          <span className="text-base font-bold tabular-nums text-zinc-100">
                            {badge.day}
                          </span>
                        </>
                      ) : (
                        <Calendar className="h-4 w-4 text-yellow-300" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate text-sm font-semibold text-zinc-100 sm:text-base">
                          {ev.EventName}
                        </h3>
                        {ev.EventType && (
                          <span className="rounded-full border border-yellow-400/30 bg-yellow-400/10 px-2 py-0.5 text-[11px] font-medium text-yellow-200">
                            {ev.EventType}
                          </span>
                        )}
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                            upcoming
                              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                              : "border-app-border bg-app-raised text-zinc-400"
                          }`}
                        >
                          {upcoming ? "Upcoming" : "Past"}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-zinc-400">
                        {[badge?.label, ev.Venue || ev.EventMode]
                          .filter(Boolean)
                          .join(" · ") || "Schedule details on event page"}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void openEditor(ev.id)}
                      className={
                        isOpen
                          ? "app-btn-secondary h-8 border-yellow-400/40 px-3 text-xs text-yellow-200"
                          : "app-btn-secondary h-8 px-3 text-xs"
                      }
                    >
                      <Link2 className="h-3.5 w-3.5" />
                      {isOpen ? "Close" : "Links & details"}
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteEvent(ev.id, ev.EventName)}
                      disabled={Boolean(busy)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-red-500/25 bg-red-500/10 px-3 text-xs font-medium text-red-300 transition-colors hover:bg-red-500/20 disabled:opacity-50"
                    >
                      {busy === `delete:${ev.id}` ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                      {busy === `delete:${ev.id}` ? "Deleting…" : "Delete"}
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="mt-4 space-y-4 border-t border-app-border pt-4">
                    {loadingDetails ? (
                      <div className="flex items-center gap-2 text-xs text-zinc-400">
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-yellow-400" />
                        Loading event details…
                      </div>
                    ) : (
                      <>
                        {eventDetails?.description && (
                          <p className="line-clamp-3 text-xs leading-relaxed text-zinc-400">
                            {eventDetails.description}
                          </p>
                        )}
                        <div className="grid gap-3 sm:grid-cols-3">
                          {[
                            { n: 1, val: link1, set: setLink1 },
                            { n: 2, val: link2, set: setLink2 },
                            { n: 3, val: link3, set: setLink3 },
                          ].map(({ n, val, set }) => (
                            <div key={n}>
                              <label
                                htmlFor={`event-${ev.id}-link-${n}`}
                                className="mb-1.5 block text-xs font-medium text-zinc-400"
                              >
                                Link {n}
                              </label>
                              <input
                                id={`event-${ev.id}-link-${n}`}
                                type="url"
                                value={val}
                                onChange={(e) => set(e.target.value)}
                                placeholder="https://..."
                                className="app-input h-9 bg-app-surface text-xs"
                              />
                            </div>
                          ))}
                        </div>
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setOpenId(null);
                              setEventDetails(null);
                            }}
                            className="app-btn-ghost h-8 px-3 text-xs"
                          >
                            <X className="h-3.5 w-3.5" /> Close
                          </button>
                          <button
                            type="button"
                            onClick={() => void updateLinks(ev.id)}
                            disabled={Boolean(busy)}
                            className="app-btn-primary h-8 px-3.5 text-xs"
                          >
                            {busy === `links:${ev.id}` && (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            )}
                            {busy === `links:${ev.id}` ? "Saving…" : "Save links"}
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
