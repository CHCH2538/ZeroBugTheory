import type { Ref } from "react";
import { telHref } from "@/lib/shared/safe-url";

type Num = { number: string; label: string };

// 191 first, 1669 second, anything else after. The first link gets the focus ref.
function ordered(numbers: Num[]): Num[] {
  const rank = (n: string) => (n === "191" ? 0 : n === "1669" ? 1 : 2);
  return [...numbers].sort((a, b) => rank(a.number) - rank(b.number));
}

export function EmergencyPanel({ numbers, firstLinkRef }: { numbers: Num[]; firstLinkRef: Ref<HTMLAnchorElement> }) {
  return (
    <div className="surface m-reveal grid gap-4" style={{ border: "4px solid var(--accent)" }}>
      <p className="t-body-lg font-semibold">
        <span aria-hidden="true">⚠ </span>ด่วน ถ้าอยู่ในอันตราย โทรตอนนี้
      </p>
      <ul className="grid gap-[var(--target-gap)]">
        {ordered(numbers).map((n, i) => {
          const href = telHref(n.number);
          return href ? (
            <li key={n.number}>
              <a ref={i === 0 ? firstLinkRef : undefined} className="btn btn-primary btn-big m-press w-full" href={href}>
                โทร {n.number}
                <span className="t-small font-normal"> {n.label}</span>
              </a>
            </li>
          ) : null;
        })}
      </ul>
    </div>
  );
}
