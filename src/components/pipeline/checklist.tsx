"use client";

import { useId, useState } from "react";

export type ChecklistItem = { id: string; text: string; note?: string };

// Native checkboxes. Ticks live in the browser only; nothing is sent anywhere.
export function Checklist({ title, items, ordered }: { title: string; items: ChecklistItem[]; ordered?: boolean }) {
  const [done, setDone] = useState<Set<string>>(new Set());
  const base = useId();
  if (items.length === 0) return null;
  const List = ordered ? "ol" : "ul";
  return (
    <div>
      <h4 className="t-body-lg font-semibold">{title}</h4>
      <List className="mt-1">
        {items.map((it, i) => {
          const id = `${base}-${it.id}-${i}`;
          return (
            <li key={id} className="row-target">
              <input
                id={id}
                type="checkbox"
                checked={done.has(it.id)}
                onChange={() =>
                  setDone((prev) => {
                    const next = new Set(prev);
                    if (!next.delete(it.id)) next.add(it.id);
                    return next;
                  })
                }
              />
              <label htmlFor={id} className="min-w-0 flex-1 break-words">
                {ordered ? <span className="font-semibold">{i + 1}. </span> : null}
                {it.text}
                {it.note ? <span className="t-small text-on-surface-muted"> ({it.note})</span> : null}
              </label>
            </li>
          );
        })}
      </List>
    </div>
  );
}
