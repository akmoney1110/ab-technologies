import React from "react";
import { useNavigate } from "react-router-dom";
import {
    GraduationCap,
    LockKeyhole,
    CheckCircle2,
    ArrowRight,
    BookOpen,
    CreditCard,
} from "lucide-react";

export default function PendingPromotionCard({ promotion }) {
    const navigate = useNavigate();

    if (!promotion?.is_pending_payment) return null;

    const terms = Array.isArray(promotion.terms)
        ? promotion.terms
        : [];

    return (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#101e32]">

            <div className="p-5 sm:p-7">

                <div className="flex flex-wrap items-center justify-between gap-3">

                    <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 size={16} />
                        Promotion confirmed
                    </div>

                    <span className="inline-flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                        <LockKeyhole size={14} />
                        Payment required
                    </span>

                </div>

                <div className="mt-6 flex items-start gap-4">

                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
                        <GraduationCap size={28} />
                    </div>

                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                            Your next academic level
                        </p>

                        <h2 className="mt-1 text-2xl font-extrabold">
                            {promotion.level_name}
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            {promotion.programme}
                            {promotion.learning_mode
                                ? ` · ${promotion.learning_mode === "LIVE_TEACHER"
                                    ? "Live Teacher"
                                    : "Self-Paced"}`
                                : ""}
                        </p>

                        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-500 dark:text-slate-400">
                            You have successfully completed
                            {" "}{promotion.source_level_name}.
                            Complete your tuition payment to activate
                            your next academic level.
                        </p>
                    </div>

                </div>

                <div className="mt-6 grid gap-3 sm:grid-cols-3">

                    {terms.map(term => (
                        <div
                            key={term.id}
                            aria-disabled="true"
                            className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[0.03]"
                        >
                            <div className="flex items-center justify-between">
                                <BookOpen
                                    size={20}
                                    className="text-slate-400"
                                />
                                <LockKeyhole
                                    size={16}
                                    className="text-slate-400"
                                />
                            </div>

                            <h3 className="mt-4 text-sm font-bold">
                                {term.name}
                            </h3>

                            <p className="mt-1 text-xs text-slate-500">
                                Payment required
                            </p>
                        </div>
                    ))}

                </div>

            </div>

            <div className="flex flex-col gap-4 border-t border-slate-100 bg-slate-50/60 p-5 dark:border-white/10 dark:bg-white/[0.02] sm:flex-row sm:items-center sm:justify-between">

                <div>
                    <p className="text-sm font-semibold">
                        Academic eligibility confirmed
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                        Learning access is pending verified payment.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => {
                        const reference = promotion.application_reference;

                        navigate(
                            "/portal/academy/tuition" +
                            (reference
                                ? "?application=" + encodeURIComponent(reference)
                                : "")
                        );
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-800"
                >
                    <CreditCard size={17} />

                    {promotion.application_status === "PAYMENT_REQUIRED"
                        ? "Complete Tuition Payment"
                        : "Complete Enrollment"}

                    <ArrowRight size={16} />
                </button>

            </div>

        </section>
    );
}
