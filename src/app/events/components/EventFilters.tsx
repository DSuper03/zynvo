'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, SlidersHorizontal, X } from 'lucide-react';

export default function EventFilters({
  tags,
  activeTag,
  onSelect,
  onClear,
}: {
  tags: string[];
  activeTag: string;
  onSelect: (tag: string) => void;
  onClear: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  useEffect(
    () => () => {
      dialog.current?.close();
    },
    []
  );
  const options = Array.from(
    new Set([...(activeTag ? [activeTag] : []), ...tags])
  ).filter((tag) => tag.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setQuery('');
          dialog.current?.showModal();
        }}
        aria-haspopup="dialog"
        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-950 px-4 text-sm font-medium text-zinc-200 hover:border-zinc-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-400"
      >
        <SlidersHorizontal className="h-4 w-4" />
        Filters
        {activeTag && (
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-yellow-400 text-[10px] text-black">
            1
          </span>
        )}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="event-filters-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        className="fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-dvh w-full max-w-sm border-l border-zinc-800 bg-zinc-950 p-0 text-white shadow-2xl backdrop:bg-black/65"
      >
        <div className="flex h-full flex-col">
          <header className="flex items-center justify-between border-b border-zinc-800 p-6">
            <div>
              <p className="mb-1 text-[10px] uppercase tracking-[0.2em] text-yellow-300">
                Find your thing
              </p>
              <h2 id="event-filters-title" className="text-xl font-semibold">
                Event filters
              </h2>
            </div>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              aria-label="Close filters"
              className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </header>
          <div className="flex-1 overflow-y-auto p-6">
            <label
              htmlFor="event-tag-search"
              className="mb-3 block text-sm font-medium"
            >
              Explore by interest
            </label>
            <input
              id="event-tag-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Find a tag"
              className="mb-4 h-11 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
            />
            <div className="flex flex-wrap gap-2">
              {options.map((tag) => (
                <button
                  type="button"
                  key={tag}
                  aria-pressed={activeTag === tag}
                  onClick={() => onSelect(tag)}
                  className={`inline-flex min-h-10 items-center gap-2 rounded-xl border px-3 text-sm ${activeTag === tag ? 'border-yellow-400 bg-yellow-400 text-black' : 'border-zinc-700 text-zinc-300 hover:bg-zinc-800'}`}
                >
                  {activeTag === tag && <Check className="h-3.5 w-3.5" />}#{tag}
                </button>
              ))}
            </div>
            {!options.length && (
              <p className="text-sm text-zinc-400">
                {query
                  ? 'No tags match. Try another word.'
                  : 'Tags will appear as events are published.'}
              </p>
            )}
          </div>
          <footer className="flex items-center justify-between gap-3 border-t border-zinc-800 p-6">
            <button
              type="button"
              onClick={onClear}
              className="min-h-11 px-2 text-sm text-zinc-400 hover:text-white"
            >
              Clear filters
            </button>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="min-h-11 rounded-xl bg-yellow-400 px-5 text-sm font-semibold text-black hover:bg-yellow-300"
            >
              Show events
            </button>
          </footer>
        </div>
      </dialog>
    </>
  );
}
