import type { FaqItem } from "../../modules/seo/seo";

interface FaqSectionProps {
    eyebrow?: string;
    title?: string;
    items: FaqItem[];
}

export function FaqSection({ eyebrow = "Questions", title = "Frequently asked questions.", items }: FaqSectionProps) {
    return (
        <div className="mt-5 rounded-[1.45rem] border border-stone-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(249,246,240,0.94))] p-5 shadow-[0_12px_30px_rgba(15,23,42,0.05)] sm:p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-stone-500">{eyebrow}</p>
            <h2 className="font-hero-display mt-2 text-[1.35rem] leading-tight text-slate-950 sm:text-[1.6rem]">{title}</h2>
            <dl className="mt-4 grid gap-3">
                {items.map((item) => (
                    <div key={item.question} className="rounded-[1rem] border border-stone-200/80 bg-white/80 px-4 py-3.5">
                        <dt className="text-sm font-semibold leading-6 text-slate-900">{item.question}</dt>
                        <dd className="mt-1.5 text-sm leading-6 text-slate-600">{item.answer}</dd>
                    </div>
                ))}
            </dl>
        </div>
    );
}
