import type { ReactNode } from "react";
import { Card } from "@/components/ds";

export function EditSection({ id, title, text, action, children }: {
  id: string; title: string; text?: string; action?: ReactNode; children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-20 lg:scroll-mt-24">
      <Card className="sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
          <div className="min-w-0">
            <h2 id={`${id}-title`} className="text-2xl font-bold text-dark-purple">{title}</h2>
            {text && <p className="mt-1 text-ink-soft">{text}</p>}
          </div>
          {action}
        </div>
        <div className="mt-6">{children}</div>
      </Card>
    </section>
  );
}

export const iconButton =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-strong-purple transition hover:bg-lilac focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-girly-purple";
