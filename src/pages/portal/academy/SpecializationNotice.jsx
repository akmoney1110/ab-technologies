import { API_BASE_URL } from "../../../config/site.js";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle2, GraduationCap, RefreshCw } from "lucide-react";

const BASE = (API_BASE_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");
const OPTIONS = `${BASE}/api/learning/student/form-4-specializations/`;
const DESTINATION = "/portal/academy/specialization";

/** Eligibility is read from the authoritative student specialization endpoint.
 * No client-side grades, localStorage flags, or inferred Form names authorize selection.
 */
export default function SpecializationNotice({ compact = false }) {
    const navigate = useNavigate();
    const [state, setState] = useState({ loading: true, eligible: false, error: "" });
    const load = useCallback(async (signal) => {
        const token = localStorage.getItem("access_token") || localStorage.getItem("access");
        if (!token) { if (!signal?.aborted) setState({ loading: false, eligible: false, error: "" }); return; }
        try {
            const response = await fetch(OPTIONS, {
                headers: { Authorization: `Bearer ${token}`, Accept: "application/json" }, signal,
            });
            if (!response.ok) throw new Error("Specialization status could not be checked.");
            const data = await response.json();
            if (!signal?.aborted) setState({ loading: false, eligible: data?.eligible === true && !data?.selected_level_code, error: "" });
        } catch (error) {
            if (error.name !== "AbortError" && !signal?.aborted) setState({ loading: false, eligible: false, error: error.message });
        }
    }, []);
    useEffect(() => {
        const controller = new AbortController();
        const refresh = () => load(controller.signal);
        refresh();
        window.addEventListener("focus", refresh);
        window.addEventListener("academy:assessment-completed", refresh);
        window.addEventListener("academy:progression-updated", refresh);
        return () => {
            controller.abort();
            window.removeEventListener("focus", refresh);
            window.removeEventListener("academy:assessment-completed", refresh);
            window.removeEventListener("academy:progression-updated", refresh);
        };
    }, [load]);
    if (state.loading || !state.eligible) return null;
    return (
        <section aria-label="Form 4 specialization required" className={`rounded-3xl border border-blue-200 bg-gradient-to-br from-blue-50 to-cyan-50 text-slate-900 shadow-sm dark:border-blue-400/20 dark:from-[#112743] dark:to-[#0b1728] dark:text-white ${compact ? "p-4" : "p-6 sm:p-8"}`}>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                    <div className="rounded-2xl bg-blue-600 p-3 text-white"><GraduationCap size={24} /></div>
                    <div>
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300"><CheckCircle2 size={15} /> Form 3 passed · Action required</div>
                        <h2 className="mt-2 text-xl font-extrabold">Choose your Form 4 specialization</h2>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">You have completed Form 3. Select Software Development (4A), Computer Hardware (4B), or Networking (4C) to unlock your Form 4–6 pathway. Your selection is recorded once.</p>
                    </div>
                </div>
                <button type="button" onClick={() => navigate(DESTINATION)} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700">Choose specialization <ArrowRight size={17} /></button>
            </div>
        </section>
    );
}
