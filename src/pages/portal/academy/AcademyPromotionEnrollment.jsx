
import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
    GraduationCap, ArrowRight, ArrowLeft,
    CheckCircle2, ShieldCheck, Laptop,
    Video, Loader2, AlertCircle, RefreshCw
} from "lucide-react";

import AcademyTuition, { api } from "./AcademyTuition";

const BASE = "academic/admission/";

export default function AcademyPromotionEnrollment() {
    const navigate = useNavigate();
    const [params, setParams] = useSearchParams();

    const promotionId = params.get("promotion");
    const reference = params.get("application");

    const [promotion, setPromotion] = useState(null);
    const [application, setApplication] = useState(null);
    const [mode, setMode] = useState("");
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [revision, setRevision] = useState(0);

    const lock = useRef(false);

    useEffect(() => {
        let active = true;

        async function load() {
            setLoading(true);
            setError("");
            setPromotion(null);
            setApplication(null);

            try {
                const state = await api("student/my-enrollment/");
                const rows = Array.isArray(state.pending_promotions)
                    ? state.pending_promotions : [];

                const selected = promotionId
                    ? rows.find(
                        x => String(x.promotion_id) === promotionId
                    )
                    : rows.length === 1 ? rows[0] : null;

                if (!selected) {
                    // A verified payment may already have completed
                    // the promotion while returning from checkout.
                    if (reference) {
                        const detail = await api(
                            BASE + "applications/" + reference + "/"
                        );

                        if (detail.status === "ENROLLED") {
                            if (active) {
                                window.dispatchEvent(
                                    new Event("academy:progression-updated")
                                );
                                navigate("/portal/academy", {
                                    replace: true
                                });
                            }
                            return;
                        }
                    }

                    throw new Error(
                        "No matching unpaid promotion is available. " +
                        "Return to your dashboard to review your academic status."
                    );
                }

                const applications = await api(BASE + "applications/");

                const matching = (
                    Array.isArray(applications)
                        ? applications
                        : applications.results || []
                ).filter(a =>
                    Number(a.level_id) === Number(selected.level_id) &&
                    ["QUALIFIED", "PAYMENT_REQUIRED"].includes(a.status) &&
                    a.entrance_required === false &&
                    a.free_enrollment === false
                );

                if (matching.length > 1) {
                    throw new Error(
                        "Multiple promotion applications require Academy review."
                    );
                }

                const existing = matching[0] || null;

                if (
                    existing &&
                    selected.application_reference &&
                    existing.reference !== selected.application_reference
                ) {
                    throw new Error("Promotion application mismatch.");
                }

                if (
                    reference &&
                    (!existing || existing.reference !== reference)
                ) {
                    throw new Error(
                        "The selected application does not belong to this promotion."
                    );
                }

                if (!active) return;

                setPromotion(selected);
                setApplication(existing);
                setMode(existing?.learning_mode || "");

                if (existing && !reference) {
                    setParams({
                        promotion: String(selected.promotion_id),
                        application: existing.reference
                    }, { replace: true });
                }

            } catch (e) {
                if (active) setError(e.message);
            } finally {
                if (active) setLoading(false);
            }
        }

        load();

        return () => { active = false; };

    }, [promotionId, reference, revision]);

    async function prepareApplication() {
        if (lock.current || !promotion || !mode) return;

        lock.current = true;
        setBusy(true);
        setError("");

        try {
            const result = await api(
                BASE + "promotion/apply/",
                "POST",
                {
                    level_id: promotion.level_id,
                    learning_mode: mode
                }
            );

            if (
                !result.reference ||
                Number(result.level_id) !== Number(promotion.level_id) ||
                !["QUALIFIED", "PAYMENT_REQUIRED"].includes(result.status) ||
                result.entrance_required !== false ||
                result.free_enrollment !== false
            ) {
                throw new Error(
                    "The Academy could not prepare this promotion application."
                );
            }

            setParams({
                promotion: String(promotion.promotion_id),
                application: result.reference
            }, { replace: true });

        } catch (e) {
            setError(e.message);
        } finally {
            lock.current = false;
            setBusy(false);
        }
    }

    if (loading) {
        return (
            <div className="mx-auto flex min-h-[400px] max-w-5xl flex-col items-center justify-center gap-4">
                <Loader2 className="animate-spin text-[#B58C43]" size={34}/>
                <h2 className="text-lg font-bold">
                    Preparing your next academic chapter
                </h2>
                <p className="text-sm text-slate-500">
                    Confirming your official promotion eligibility...
                </p>
            </div>
        );
    }

    return (
        <main className="mx-auto max-w-6xl space-y-7 pb-14">

            <button
                onClick={() => navigate("/portal/academy")}
                className="flex items-center gap-2 text-sm font-semibold text-slate-500"
            >
                <ArrowLeft size={17}/>
                Academic dashboard
            </button>

            {promotion && (
                <section className="relative overflow-hidden rounded-3xl bg-[#10254C] p-7 text-white shadow-lg sm:p-12">

                    <GraduationCap
                        size={290}
                        className="pointer-events-none absolute -right-12 -top-12 text-white/[0.04]"
                    />

                    <div className="relative">
                        <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-[#C4A265]">
                            <GraduationCap size={25}/>
                            First Tech Academy
                        </div>

                        <p className="mt-9 text-xs uppercase tracking-widest text-slate-300">
                            Official academic progression
                        </p>

                        <h1 className="mt-3 text-3xl font-bold sm:text-5xl">
                            Your next chapter.
                        </h1>

                        <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">
                            Congratulations on successfully completing your
                            previous Form. You are academically qualified
                            to continue your journey.
                        </p>

                        <div className="mt-8 grid grid-cols-[1fr_auto_1fr] items-center gap-3 border-t border-white/10 pt-8 sm:gap-8">

                            <div>
                                <CheckCircle2 size={27} className="mb-3 text-emerald-300"/>
                                <h2 className="text-xl font-bold sm:text-3xl">
                                    {promotion.source_level_name}
                                </h2>
                                <p className="mt-2 text-xs text-slate-300">
                                    Successfully completed
                                </p>
                            </div>

                            <ArrowRight size={25} className="text-[#C4A265]"/>

                            <div>
                                <GraduationCap size={29} className="mb-3 text-[#C4A265]"/>
                                <h2 className="text-xl font-bold text-[#C4A265] sm:text-3xl">
                                    {promotion.level_name}
                                </h2>
                                <p className="mt-2 text-xs text-slate-300">
                                    Awaiting enrollment
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {error && (
                <section role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-800">
                    <div className="flex items-start gap-3">
                        <AlertCircle size={22} className="shrink-0"/>
                        <p className="text-sm leading-6">{error}</p>
                    </div>
                    <button
                        disabled={busy}
                        onClick={() => setRevision(v => v + 1)}
                        className="mt-4 flex items-center gap-2 text-sm font-bold"
                    >
                        <RefreshCw size={16}/> Try again
                    </button>
                </section>
            )}

            {promotion && (
                <section className="flex items-start gap-4 rounded-2xl border border-[#C4A265]/30 bg-[#C4A265]/5 p-5">
                    <ShieldCheck size={29} className="shrink-0 text-[#B58C43]"/>
                    <div>
                        <h3 className="font-bold">Academic eligibility confirmed</h3>
                        <p className="mt-1 text-sm leading-6 text-slate-500">
                            Your official promotion has been recognized.
                            No new registration or entrance examination
                            is required for this application.
                        </p>
                    </div>
                </section>
            )}

            {promotion && !application && !reference && (
                <section className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#101e32] sm:p-9">

                    <p className="text-xs font-bold uppercase tracking-widest text-[#B58C43]">
                        Enrollment preparation
                    </p>

                    <h2 className="mt-3 text-2xl font-bold">
                        Choose your learning experience
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                        Select how you would like to study your next Form.
                    </p>

                    <div className="mt-7 grid gap-5 md:grid-cols-2">
                        {[
                            {
                                value: "SELF_PACED",
                                title: "Self-Paced",
                                description: "Independent and flexible learning.",
                                Icon: Laptop,
                                features: [
                                    "Interactive learning materials",
                                    "Practical laboratories",
                                    "Academic assessments"
                                ]
                            },
                            {
                                value: "LIVE_TEACHER",
                                title: "Live Teacher",
                                description: "Structured instructor-led learning.",
                                Icon: Video,
                                features: [
                                    "All self-paced learning features",
                                    "Scheduled live classrooms",
                                    "Academic teacher guidance"
                                ]
                            }
                        ].map(({value, title, description, Icon, features}) => (
                            <button
                                key={value}
                                type="button"
                                disabled={busy}
                                aria-pressed={mode === value}
                                onClick={() => setMode(value)}
                                className={
                                    "rounded-2xl border p-6 text-left transition " +
                                    (mode === value
                                        ? "border-[#B58C43] bg-[#C4A265]/5 ring-1 ring-[#B58C43]"
                                        : "border-slate-200 hover:border-[#C4A265] dark:border-white/10")
                                }
                            >
                                <div className="flex items-center justify-between">
                                    <Icon size={30} className="text-[#B58C43]"/>
                                    {mode === value && (
                                        <CheckCircle2 size={23} className="text-[#B58C43]"/>
                                    )}
                                </div>
                                <h3 className="mt-5 text-xl font-bold">{title}</h3>
                                <p className="mt-2 text-sm text-slate-500">{description}</p>

                                <div className="mt-5 space-y-3 border-t border-slate-200 pt-5 dark:border-white/10">
                                    {features.map(feature => (
                                        <div key={feature} className="flex items-center gap-2 text-sm">
                                            <CheckCircle2 size={15} className="shrink-0 text-emerald-600"/>
                                            {feature}
                                        </div>
                                    ))}
                                </div>
                            </button>
                        ))}
                    </div>

                    <button
                        disabled={busy || !mode}
                        onClick={prepareApplication}
                        className="mt-8 flex w-full items-center justify-center gap-3 rounded-xl bg-[#10254C] px-6 py-4 font-bold text-white transition hover:bg-[#203B63] disabled:opacity-50"
                    >
                        {busy
                            ? <Loader2 size={20} className="animate-spin"/>
                            : <ArrowRight size={20}/>}
                        {busy
                            ? "Preparing enrollment..."
                            : "Continue to tuition configuration"}
                    </button>

                    <p className="mt-4 text-center text-xs text-slate-500">
                        No payment is deducted at this stage.
                    </p>
                </section>
            )}

            {promotion && application && reference &&
                application.reference === reference && (
                    <AcademyTuition
                        key={reference}
                        promotionMode={true}
                    />
            )}

            <footer className="border-t border-slate-200 pt-6 text-center text-xs leading-6 text-slate-500 dark:border-white/10">
                Office of Academic Admissions · First Tech Academy
            </footer>
        </main>
    );
}
