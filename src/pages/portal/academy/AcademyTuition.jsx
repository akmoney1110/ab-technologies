import { API_BASE_URL } from "../../../config/site.js";
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
    GraduationCap,
    CreditCard,
    ShieldCheck,
    Wallet,
    Receipt,
    RefreshCw,
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    Clock3,
    AlertCircle,
    LockKeyhole,
    Loader2,
} from "lucide-react";

const ROOT = (
    API_BASE_URL ||
    "http://127.0.0.1:8000"
).replace(/\/$/, "") + "/api/learning/";

const BASE = "academic/admission/";

const array = value =>
    Array.isArray(value) ? value : Array.isArray(value?.results) ? value.results : [];

const cents = value => {
    const text = String(value ?? "");
    if (!/^\d+(?:\.\d{1,2})?$/.test(text)) return null;
    const [whole, fraction = ""] = text.split(".");
    const n = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
    return Number.isSafeInteger(n) ? n : null;
};
const verified = (invoice, accounts) =>
    invoice?.status === "PAID" &&
    accounts[invoice.reference]?.status === "PAID" &&
    array(accounts[invoice.reference]?.transactions).some(t =>
        t.environment === "LIVE" && t.status === "VERIFIED"
    );

function paymentAllowed(invoice, rows, accounts) {
    const active = rows.filter(i => ["OPEN", "PAID"].includes(i.status));
    const first = active.filter(i => Number(i.installment) === 1);
    const second = active.filter(i => Number(i.installment) === 2);
    if (first.length !== 1 || second.length > 1 || !invoice ||
        invoice.status !== "OPEN" || accounts[invoice.reference]?.status !== "OPEN" ||
        accounts[invoice.reference]?.sandbox !== false) return false;
    const initial = first[0];
    const total = cents(initial.tuition_total);
    if (!total || !["NGN", "USD"].includes(initial.currency) ||
        !["FULL", "FLEXIBLE"].includes(initial.plan)) return false;
    const upfront = initial.plan === "FULL" ? total : Math.floor((total * 7 + 5) / 10);
    if (cents(initial.amount) !== upfront || upfront <= 0) return false;
    if (initial.plan === "FULL" && second.length) return false;
    if (initial.plan === "FLEXIBLE" && (second.length !== 1 ||
        second[0].plan !== "FLEXIBLE" || second[0].currency !== initial.currency ||
        cents(second[0].tuition_total) !== total || cents(second[0].amount) !== total - upfront ||
        total - upfront <= 0)) return false;
    if (active.length !== first.length + second.length) return false;
    if (invoice.reference === initial.reference) return !verified(initial, accounts);
    return initial.plan === "FLEXIBLE" && second[0]?.reference === invoice.reference && verified(initial, accounts);
}

const money = (amount, currency = "NGN") =>
    new Intl.NumberFormat("en", {
        style: "currency",
        currency,
    }).format(Number(amount || 0));

export async function api(path, method = "GET", data) {
    const token = localStorage.getItem("access_token");

    if (!token) {
        throw new Error("Please sign in to continue.");
    }

    const response = await fetch(ROOT + path, {
        method,
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            Accept: "application/json",
        },
        ...(data === undefined
            ? {}
            : { body: JSON.stringify(data) }),
    });

    const result = await response.json().catch(() => null);
    if (!result) throw new Error(`Unexpected server response (${response.status}).`);

    if (!response.ok) {
        throw new Error(
            typeof result.detail === "string"
                ? result.detail
                : JSON.stringify(result)
        );
    }

    return result;
}

const PANEL =
    "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#101e32] sm:p-7";

const PRIMARY =
    "inline-flex items-center justify-center gap-2 rounded-xl bg-[#10254C] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#254b78] disabled:cursor-not-allowed disabled:opacity-50";

const SECONDARY =
    "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold transition hover:bg-slate-50 disabled:opacity-50 dark:border-white/10 dark:hover:bg-white/5";

export default function AcademyTuition({ promotionMode = false } = {}) {
    const navigate = useNavigate();
    const [params, setParams] = useSearchParams();

    const reference = params.get("application");

    const [applications, setApplications] = useState([]);
    const [invoices, setInvoices] = useState([]);
    const [options, setOptions] = useState({});
    const [quote, setQuote] = useState(null);
    const [plan, setPlan] = useState("FULL");
    const [mode, setMode] = useState("");
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    const lock = useRef(false);
    const generation = useRef(0);
    const [ready, setReady] = useState(false);

    const app = applications.find(
        item => String(item.reference) === reference
    );

    const path =
        BASE + "applications/" + reference + "/";

    const activeInvoices = invoices.filter(
        invoice => ["OPEN", "PAID"].includes(invoice.status)
    );

    const firstInvoice = activeInvoices.find(
        invoice => Number(invoice.installment) === 1
    );

    const currency =
        firstInvoice?.currency || quote?.currency || "NGN";

    const total = Number(
        firstInvoice?.tuition_total || quote?.amount || 0
    );

    const paid = activeInvoices
        .filter(invoice => verified(invoice, options))
        .reduce((sum, invoice) => sum + Number(invoice.amount), 0);

    const balance = Math.max(0, total - paid);

    const unresolved = invoices.some(invoice =>
        (options[invoice.reference]?.transactions || []).some(
            transaction =>
                transaction.environment !== "TEST" &&
                ["PENDING", "REVIEW"].includes(transaction.status)
        )
    );

    const initialPaymentVerified = verified(firstInvoice, options);

    // TUITION_PLAN_SWITCH_V2
    const hasRecordedPayment = invoices.some(invoice =>
        invoice.status === "PAID" ||
        (options[invoice.reference]?.transactions || []).some(
            transaction =>
                transaction.environment !== "TEST" &&
                transaction.status === "VERIFIED"
        )
    );

    const canChangePlan =
        ready &&
        Boolean(app) &&
        ["QUALIFIED", "PAYMENT_REQUIRED"].includes(app?.status) &&
        !initialPaymentVerified &&
        !hasRecordedPayment &&
        !unresolved;

    const changingPlan =
        Boolean(firstInvoice) &&
        (firstInvoice.plan !== plan || mode !== app?.learning_mode);

    const canPayInvoice = invoice => ready && !quote && mode === app?.learning_mode && paymentAllowed(invoice, invoices, options);
    const paidPercent = total > 0 ? Math.min(100, Math.round(paid / total * 100)) : 0;

    async function refresh() {
        const ticket = ++generation.current;
        setReady(false);
        const state = await api("enrollment/");
        if (ticket !== generation.current) return;

        const available = (state.applications || []).filter(
            item =>
                item.division === "ACADEMY" &&
                !item.free_enrollment &&
                ["QUALIFIED", "PAYMENT_REQUIRED", "ENROLLED"]
                    .includes(item.status)
        );

        setApplications(available);
        setMode(available.find(item => String(item.reference) === reference)?.learning_mode || "");

        if (promotionMode && !reference) {
            throw new Error("A promotion application is required.");
        }

        if (!reference) {
            const selected =
                available.find(
                    item => item.status === "PAYMENT_REQUIRED"
                ) || available[0];

            if (selected) {
                setParams(
                    { application: selected.reference },
                    { replace: true }
                );
            }

            return;
        }

        if (!available.some(
            item => String(item.reference) === reference
        )) {
            throw new Error(
                "This tuition application is unavailable."
            );
        }

        const rows = array(await api(path + "invoices/"));

        const entries = await Promise.all(
            rows.map(async invoice => [
                invoice.reference,
                await api(
                    BASE + "invoices/" +
                    invoice.reference + "/payment-options/"
                ),
            ])
        );

        if (ticket !== generation.current) return;
        const accounts = Object.fromEntries(entries);
        const currentRows = rows.map(i => ({ ...i, status: accounts[i.reference]?.status || i.status }));
        setInvoices(currentRows);
        setOptions(accounts);

        const currentInitialInvoice = currentRows.find(
            invoice =>
                Number(invoice.installment) === 1 &&
                ["OPEN", "PAID"].includes(invoice.status)
        );

        if (currentInitialInvoice) {
            setPlan(currentInitialInvoice.plan);
        }

        setReady(true);
    }

    useEffect(() => {
        setLoading(true);
        setError("");
        setQuote(null);
        setPlan("FULL");
        setReady(false);
        setInvoices([]);
        setOptions({});

        let active = true;
        refresh()
            .catch(e => { if (active) setError(e.message); })
            .finally(() => { if (active) setLoading(false); });
        return () => { active = false; generation.current++; };

    }, [reference]);

    async function run(action) {
        if (lock.current) return;

        lock.current = true;
        setBusy(true);
        setError("");
        setNotice("");

        try {
            await action();
        } catch (e) {
            setError(e.message);
        } finally {
            lock.current = false;
            setBusy(false);
        }
    }

    function getQuote() {
        return run(async () => {
            if (!canChangePlan) {
                throw new Error(
                    "Your payment plan cannot currently be changed. " +
                    "Resolve existing transactions first."
                );
            }
            const result = await api(
                path + "tuition-mode/",
                "POST",
                { learning_mode: mode, plan }
            );

            setQuote(result);
        });
    }

    function createInvoice() {
        return run(async () => {
            if (!canChangePlan || !["FULL", "FLEXIBLE"].includes(plan)) {
                throw new Error("Refresh your account before choosing an initial payment plan.");
            }
            if (quote?.learning_mode !== mode || !cents(quote.amount) || !["NGN", "USD"].includes(quote.currency)) {
                throw new Error(
                    "Request an official tuition quotation first."
                );
            }

            if (changingPlan) {
                const confirmed = window.confirm(
                    "Change your learning mode or payment plan? " +
                    "Your previous unpaid invoices will be replaced. " +
                    "No payment will be deducted at this stage."
                );

                if (!confirmed) return;
            }

            await api(path + "tuition-mode/", "POST", {
                learning_mode: mode, plan, confirm: true,
                amount: quote.amount, currency: quote.currency,
            });

            setNotice(
                changingPlan
                    ? "Your tuition configuration has been updated successfully."
                    : "Your tuition invoice is ready."
            );

            setQuote(null);
            await refresh();
        });
    }

    function checkout(invoice, provider) {
        return run(async () => {
            if (!canPayInvoice(invoice)) {
                throw new Error("This installment is locked or no longer payable.");
            }
            // Re-read all invoice states and payment evidence before checkout.
            const freshRows = array(await api(path + "invoices/"));
            const freshAccounts = Object.fromEntries(await Promise.all(freshRows.map(async i => [
                i.reference, await api(BASE + "invoices/" + i.reference + "/payment-options/")
            ])));
            const currentRows = freshRows.map(i => ({ ...i, status: freshAccounts[i.reference]?.status || i.status }));
            const currentInvoice = currentRows.find(i => i.reference === invoice.reference);
            const current = freshAccounts[invoice.reference];
            setInvoices(currentRows);
            setOptions(freshAccounts);
            if (!paymentAllowed(currentInvoice, currentRows, freshAccounts)) {
                throw new Error("Payment eligibility changed. Review your updated account.");
            }
            if (currentRows.some(i => i.reference !== invoice.reference &&
                array(freshAccounts[i.reference]?.transactions).some(t =>
                    t.environment !== "TEST" && ["PENDING", "REVIEW"].includes(t.status)))) {
                throw new Error("Resolve your other pending transaction first.");
            }

            if (current.sandbox !== false) {
                throw new Error(
                    "Live payment is not currently available."
                );
            }

            if (current.status !== "OPEN") {
                await refresh();
                throw new Error("This invoice is no longer payable.");
            }

            if (!(current.providers || []).includes(provider)) {
                throw new Error(
                    "This payment provider is unavailable."
                );
            }

            const transactions = current.transactions || [];

            const resumable = transactions.some(t =>
                t.provider === provider &&
                t.environment === "LIVE" &&
                t.status === "PENDING" &&
                t.checkout_url
            );

            if (
                transactions.some(t => t.status === "VERIFIED")
            ) {
                throw new Error("Payment has already been verified.");
            }

            if (
                transactions.some(t =>
                    t.environment !== "TEST" &&
                    ["PENDING", "REVIEW"].includes(t.status)
                ) && !resumable
            ) {
                throw new Error(
                    "Verify your existing payment before starting another."
                );
            }

            const result = await api(
                BASE + "invoices/" +
                invoice.reference + "/checkout/",
                "POST",
                { provider }
            );

            if (
                result.sandbox !== false ||
                !result.reference ||
                !result.checkout_url
            ) {
                throw new Error("Invalid live checkout response.");
            }

            const url = new URL(result.checkout_url);

            const hosts = provider === "PAYSTACK"
                ? ["checkout.paystack.com"]
                : ["checkout.flutterwave.com"];

            if (
                url.protocol !== "https:" ||
                url.username ||
                url.password ||
                (url.port && url.port !== "443") ||
                !hosts.includes(url.hostname)
            ) {
                throw new Error("Invalid payment provider address.");
            }

            try {
                sessionStorage.setItem(
                    "academy_payment_" + result.reference,
                    JSON.stringify({
                        reference: result.reference,
                        invoice: invoice.reference,
                        provider,
                        returnTo:
                            window.location.pathname +
                            window.location.search,
                    })
                );
            } catch (_) {
                // Payment verification remains server-controlled.
            }

            window.location.assign(url.href);
        });
    }

    function verify(transaction) {
        return run(async () => {
            const result = await api(
                BASE + "payments/" +
                transaction.reference + "/verify/",
                "POST",
                {}
            );

            setNotice(
                result.message || result.title || "Payment status updated."
            );

            await refresh();

            if (
                result.environment === "LIVE" &&
                result.payment_confirmed === true &&
                result.access?.enrollment_active === true
            ) {
                window.dispatchEvent(
                    new Event("academy:progression-updated")
                );
            }
        });
    }

    const quoteCents = cents(quote?.amount) || 0;
    const amountNow = (plan === "FULL" ? quoteCents : Math.floor((quoteCents * 7 + 5) / 10)) / 100;

    return (
        <main className="mx-auto max-w-7xl space-y-6 pb-12">

            <button
                onClick={() => navigate("/portal/academy")}
                className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500"
            >
                <ArrowLeft size={17} />
                Back to dashboard
            </button>

            <section className="rounded-2xl bg-[#112842] p-6 text-white sm:p-9">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-amber-300">
                    <ShieldCheck size={17} />
                    Student financial services
                </div>

                <h1 className="mt-4 text-3xl font-bold">
                    {promotionMode ? "Complete Your Next Form Enrollment" : "Tuition Payment Centre"}
                </h1>

                <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300">
                    {promotionMode
                        ? "Choose your learning experience, configure your tuition and securely activate your next Form."
                        : "Manage your academic tuition, payment plans, outstanding balances and secure transactions from one place."}
                </p>
            </section>

            {error && (
                <div role="alert" className="flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                    <AlertCircle size={20} className="shrink-0" />
                    {error}
                </div>
            )}

            {notice && (
                <div role="status" className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
                    {notice}
                </div>
            )}

            {loading ? (
                <section className={PANEL}>
                    <div className="flex items-center gap-3">
                        <Loader2 className="animate-spin" size={20} />
                        Loading your tuition account...
                    </div>
                </section>
            ) : !app ? (
                <section className={PANEL}>
                    <Wallet size={32} />
                    <h2 className="mt-4 text-lg font-bold">
                        No tuition account selected
                    </h2>
                    <p className="mt-2 text-sm text-slate-500">
                        Your eligible academic applications will appear here.
                    </p>
                </section>
            ) : (
                <>
                    <section className={PANEL}>
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <GraduationCap size={32} />

                                <div>
                                    <h2 className="text-xl font-bold">
                                        {app.level_name || app.level?.name || "Academic tuition account"}
                                    </h2>

                                    <p className="mt-1 text-sm text-slate-500">
                                        {app.learning_mode === "LIVE_TEACHER"
                                            ? "Live Teacher"
                                            : "Self-Paced"}
                                        {" · "}
                                        {app.status === "ENROLLED"
                                            ? "Enrollment active"
                                            : "Awaiting tuition payment"}
                                    </p>
                                </div>
                            </div>

                            <button
                                disabled={busy}
                                onClick={() => run(refresh)}
                                className={SECONDARY}
                            >
                                <RefreshCw size={16} />
                                Refresh account
                            </button>
                        </div>

                        <label className="mt-5 block text-sm font-semibold">
                            Academic application
                        </label>

                        <select
                            value={reference}
                            disabled={busy || promotionMode}
                            onChange={e =>
                                setParams({ application: e.target.value })
                            }
                            className="mt-2 w-full rounded-xl border border-slate-200 bg-transparent p-3 dark:border-white/10"
                        >
                            {applications.map(item => (
                                <option
                                    key={item.reference}
                                    value={item.reference}
                                >
                                    {item.level_name ||
                                        item.level?.name ||
                                        item.reference}
                                    {" — "}
                                    {item.status.replaceAll("_", " ")}
                                </option>
                            ))}
                        </select>
                    </section>

                    <div className="grid gap-4 md:grid-cols-3">
                        {[
                            ["Total tuition", total, Wallet],
                            ["Verified live payments", paid, CheckCircle2],
                            ["Outstanding balance", balance, Clock3],
                        ].map(([label, amount, Icon]) => (
                            <section key={label} className={PANEL}>
                                <Icon size={22} className="text-slate-400" />
                                <p className="mt-4 text-sm text-slate-500">
                                    {label}
                                </p>
                                <h2 className="mt-2 text-2xl font-bold">
                                    {ready && (firstInvoice || quote)
                                        ? money(amount, currency)
                                        : "—"}
                                </h2>
                            </section>
                        ))}
                    </div>

                    {ready && firstInvoice && (
                        <section className={PANEL}>
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Tuition progress</p>
                                    <h2 className="mt-2 text-xl font-bold">{firstInvoice.plan === "FLEXIBLE" ? "Flexible payment plan" : "Full payment plan"}</h2>
                                </div>
                                <span className="text-2xl font-bold tabular-nums">{paidPercent}%</span>
                            </div>
                            <div role="progressbar" aria-label="Verified tuition paid" aria-valuenow={paidPercent} aria-valuemin={0} aria-valuemax={100} className="mt-5 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                                <div className="h-full rounded-full bg-emerald-600 transition-all" style={{ width: `${paidPercent}%` }} />
                            </div>
                            <p className="mt-4 text-sm leading-6 text-slate-500">{initialPaymentVerified ? (balance > 0 ? "Initial payment verified. Settle your remaining tuition before the overall Form examination." : "Tuition payments recorded as verified. Academic access remains subject to server confirmation.") : "Complete the initial payment first. If you selected flexible payment, the remaining 30% becomes payable after initial payment verification."}</p>
                        </section>
                    )}

                    {canChangePlan && (
                        <section className={PANEL}>
                            <h2 className="text-xl font-bold">
                                {firstInvoice
                                    ? "Manage learning mode and payment plan"
                                    : "Choose learning mode and payment plan"}
                            </h2>

                            <p className="mt-2 text-sm text-slate-500">
                                {firstInvoice
                                    ? "You may switch between full and flexible payment before completing your initial payment."
                                    : "Choose how you would like to settle your tuition."}
                            </p>

                            <div className="mt-5 grid gap-4 md:grid-cols-2">
                                {[["SELF_PACED", "Self-Paced", "Study independently at your own pace."], ["LIVE_TEACHER", "Live Teacher", "Learn with instructor-led live classrooms."]].map(([value, label, description]) => (
                                    <button key={value} disabled={busy} aria-pressed={mode === value}
                                        onClick={() => { setMode(value); setQuote(null); }}
                                        className={"rounded-xl border p-5 text-left " + (mode === value ? "border-[#B58C43] ring-1 ring-[#B58C43] bg-[#C4A265]/5" : "border-slate-200 dark:border-white/10")}>
                                        <strong>{label}</strong>
                                        <p className="mt-2 text-sm text-slate-500">{description}</p>
                                    </button>
                                ))}
                            </div>
                            {quote && <button disabled={busy} className={SECONDARY + " mt-4"} onClick={() => { setQuote(null); setMode(app.learning_mode); setPlan(firstInvoice?.plan || "FULL"); }}>Cancel changes</button>}
                            {!quote ? (
                                <button
                                    disabled={busy}
                                    onClick={getQuote}
                                    className={PRIMARY + " mt-5"}
                                >
                                    {firstInvoice
                                        ? "Get selected learning mode price"
                                        : "Get official tuition price"}
                                    <ArrowRight size={17} />
                                </button>
                            ) : (
                                <>
                                    <h3 className="mt-5 text-3xl font-bold">
                                        {money(quote.amount, quote.currency)}
                                    </h3>

                                    <div className="mt-6 grid gap-4 md:grid-cols-2">
                                        {[
                                            ["FULL", "Full payment · 100%", "Pay your entire tuition now."],
                                            ["FLEXIBLE", "Flexible payment · 70%", "Pay 70% now and 30% before your overall Form examination."],
                                        ].map(([value, title, description]) => (
                                            <button
                                                key={value}
                                                disabled={busy}
                                                onClick={() => setPlan(value)}
                                                className={
                                                    "rounded-xl border p-5 text-left transition " +
                                                    (plan === value
                                                        ? "border-[#B58C43] ring-1 ring-[#B58C43] bg-[#C4A265]/5"
                                                        : "border-slate-200 dark:border-white/10")
                                                }
                                            >
                                                <div className="flex items-center justify-between">
                                                    <strong>{title}</strong>
                                                    {plan === value && (
                                                        <CheckCircle2 size={20} className="text-blue-600" />
                                                    )}
                                                </div>

                                                <p className="mt-4 text-2xl font-bold tabular-nums">{money((value === "FULL" ? quoteCents : Math.floor((quoteCents * 7 + 5) / 10)) / 100, quote.currency)}</p>
                                                <p className="mt-3 text-sm leading-6 text-slate-500">
                                                    {description}
                                                </p>
                                            </button>
                                        ))}
                                    </div>

                                    <div className="mt-6 space-y-3 border-t border-slate-200 pt-5 dark:border-white/10">
                                        <div className="flex justify-between">
                                            <span>Payable now</span>
                                            <strong>{money(amountNow, quote.currency)}</strong>
                                        </div>

                                        <div className="flex justify-between">
                                            <span>Remaining tuition</span>
                                            <strong>
                                                {money(Number(quote.amount) - amountNow, quote.currency)}
                                            </strong>
                                        </div>
                                    </div>

                                    <button
                                        disabled={busy}
                                        onClick={createInvoice}
                                        className={PRIMARY + " mt-6"}
                                    >
                                        {changingPlan
                                            ? "Update tuition configuration"
                                            : firstInvoice
                                                ? "Confirm payment plan"
                                                : "Generate tuition invoice"}
                                        <ArrowRight size={17} />
                                    </button>
                                </>
                            )}
                        </section>
                    )}

                    {ready && firstInvoice && !canChangePlan && (
                        <section className={PANEL}>
                            <div className="flex items-start gap-3">
                                <LockKeyhole
                                    size={22}
                                    className="mt-1 shrink-0 text-slate-500"
                                />

                                <div>
                                    <h3 className="font-bold">
                                        Payment plan protected
                                    </h3>

                                    <p className="mt-2 text-sm leading-6 text-slate-500">
                                        {hasRecordedPayment
                                            ? "A payment has already been recorded. You can settle your remaining balance without creating a new payment plan."
                                            : unresolved
                                                ? "An existing transaction requires confirmation. Verify or safely resolve it before changing your payment plan."
                                                : "Payment plan changes are unavailable for this account."}
                                    </p>
                                </div>
                            </div>
                        </section>
                    )}

                    <section className={PANEL}>
                        <div className="flex items-center gap-3">
                            <Receipt size={23} />
                            <h2 className="text-xl font-bold">
                                Current tuition invoices
                            </h2>
                        </div>

                        {!activeInvoices.length && (
                            <p className="mt-5 text-sm text-slate-500">
                                No current tuition invoices.
                            </p>
                        )}

                        <div className="mt-5 space-y-5">
                            {[...activeInvoices].sort((a, b) => Number(a.installment) - Number(b.installment)).map(invoice => {
                                const account = options[invoice.reference];
                                const transactions = account?.transactions || [];

                                return (
                                    <article
                                        key={invoice.reference}
                                        className="rounded-xl border border-slate-200 p-5 dark:border-white/10"
                                    >
                                        <div className="flex flex-wrap justify-between gap-4">
                                            <div>
                                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                                    {Number(invoice.installment) === 2
                                                        ? "Outstanding tuition — 30%"
                                                        : invoice.plan === "FLEXIBLE"
                                                            ? "Initial tuition — 70%"
                                                            : "Full tuition"}
                                                </p>

                                                <h3 className="mt-2 text-2xl font-bold">
                                                    {money(invoice.amount, invoice.currency)}
                                                </h3>

                                                <p className="mt-2 break-all text-xs text-slate-500">
                                                    {invoice.invoice_number || invoice.reference}
                                                </p>
                                            </div>

                                            <span className={
                                                "h-fit rounded-lg px-3 py-2 text-xs font-bold " +
                                                (invoice.status === "PAID"
                                                    ? "bg-emerald-50 text-emerald-700"
                                                    : "bg-slate-100 text-slate-700")
                                            }>
                                                {invoice.status === "PAID" && !verified(invoice, options) ? "Awaiting verification" : invoice.status}
                                            </span>
                                        </div>

                                        {transactions.map(transaction => (
                                            <div
                                                key={transaction.reference}
                                                className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4 dark:bg-white/5"
                                            >
                                                <div>
                                                    <p className="text-sm font-semibold">
                                                        {transaction.provider}
                                                    </p>

                                                    <p className="mt-1 text-xs text-slate-500">
                                                        {transaction.status}
                                                        {" · "}
                                                        {transaction.environment}
                                                    </p>
                                                </div>

                                                <button
                                                    disabled={busy || transaction.environment === "TEST" || transaction.status === "FAILED"}
                                                    onClick={() => verify(transaction)}
                                                    className={SECONDARY}
                                                >
                                                    <RefreshCw size={15} />
                                                    Verify payment
                                                </button>
                                            </div>
                                        ))}

                                        {invoice.status === "OPEN" && Number(invoice.installment) === 2 && !initialPaymentVerified && (
                                            <div className="mt-5 flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-sm text-slate-500 dark:border-white/10">
                                                <LockKeyhole size={18} className="shrink-0" />
                                                Remaining 30% is locked until your initial payment is verified.
                                            </div>
                                        )}
                                        {canPayInvoice(invoice) && (
                                            <div className="mt-5 grid gap-3 sm:grid-cols-2">
                                                {(account.providers || []).map(provider => {
                                                    const resume = transactions.some(t =>
                                                        t.provider === provider &&
                                                        t.environment === "LIVE" &&
                                                        t.status === "PENDING" &&
                                                        t.checkout_url
                                                    );

                                                    const blocked =
                                                        busy || !ready ||
                                                        transactions.some(t => t.status === "VERIFIED") ||
                                                        (unresolved && !resume);

                                                    return (
                                                        <button
                                                            key={provider}
                                                            disabled={blocked}
                                                            onClick={() => checkout(invoice, provider)}
                                                            className={PRIMARY}
                                                        >
                                                            <CreditCard size={17} />
                                                            {resume ? "Resume" : "Pay with"}
                                                            {" "}
                                                            {provider === "PAYSTACK"
                                                                ? "Paystack"
                                                                : "Flutterwave"}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        )}

                                        {unresolved && invoice.status === "OPEN" && (
                                            <p className="mt-4 text-xs leading-6 text-amber-600">
                                                An existing transaction may require confirmation.
                                                Verify or resume it before making another payment.
                                            </p>
                                        )}
                                    </article>
                                );
                            })}
                        </div>
                    </section>

                    <section className={PANEL}>
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <Clock3 size={22} className="text-slate-500" />
                                <h2 className="text-xl font-bold">Invoice history</h2>
                            </div>
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold dark:bg-white/10">
                                {invoices.filter(i => i.status === "VOID").length} voided
                            </span>
                        </div>
                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            Cancelled invoices are retained for your records. They are not payable and do not contribute to your outstanding tuition.
                        </p>
                        <div className="mt-5 divide-y divide-slate-200 rounded-xl border border-slate-200 dark:divide-white/10 dark:border-white/10">
                            {!invoices.some(i => i.status === "VOID") && (
                                <p className="p-5 text-sm text-slate-500">No voided invoices.</p>
                            )}
                            {invoices.filter(i => i.status === "VOID").map(invoice => {
                                const transactions = array(options[invoice.reference]?.transactions);
                                return (
                                    <details key={invoice.reference} className="group">
                                        <summary className="flex cursor-pointer list-none flex-wrap items-center gap-3 p-4 hover:bg-slate-50 dark:hover:bg-white/5 [&::-webkit-details-marker]:hidden">
                                            <Receipt size={19} className="shrink-0 text-slate-400" />
                                            <div className="min-w-0 flex-1">
                                                <p className="text-sm font-semibold">
                                                    {invoice.plan === "FULL" ? "Full tuition · 100%" : Number(invoice.installment) === 2 ? "Flexible tuition · 30%" : "Flexible tuition · 70%"}
                                                </p>
                                                <p className="mt-1 text-xs text-slate-500">Cancelled invoice · {transactions.length} transaction(s)</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-sm font-semibold tabular-nums text-slate-500">{money(invoice.amount, invoice.currency)}</p>
                                                <span className="text-xs font-semibold text-slate-500">VOID</span>
                                            </div>
                                            <ArrowRight size={16} className="shrink-0 text-slate-400 transition-transform group-open:rotate-90" />
                                        </summary>
                                        <div className="space-y-3 border-t border-slate-100 p-4 dark:border-white/10">
                                            <p className="break-all text-xs text-slate-500">Invoice: {invoice.invoice_number || invoice.reference}</p>
                                            <p className="text-xs text-slate-500">This invoice cannot be paid. Any recorded transactions remain subject to reconciliation.</p>
                                            {!transactions.length && <p className="text-sm text-slate-500">No transactions recorded.</p>}
                                            {transactions.map(t => (
                                                <div key={t.reference} className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-50 p-3 dark:bg-white/5">
                                                    <div className="min-w-0">
                                                        <p className="text-sm font-semibold">{t.provider === "PAYSTACK" ? "Paystack" : t.provider === "FLUTTERWAVE" ? "Flutterwave" : t.provider}</p>
                                                        <p className="mt-1 text-xs text-slate-500">{t.environment === "TEST" ? "Sandbox · Not a real payment" : t.environment} · {t.status}</p>
                                                        <p className="mt-1 break-all text-xs text-slate-500">{t.reference}</p>
                                                    </div>
                                                    {t.environment !== "TEST" && t.status !== "FAILED" && (
                                                        <button disabled={busy || !ready} onClick={() => verify(t)} className={SECONDARY}>
                                                            <RefreshCw size={15} /> Verify transaction
                                                        </button>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </details>
                                );
                            })}
                        </div>
                    </section>

                    {app.status === "ENROLLED" && (
                        <button
                            onClick={() => navigate("/portal/academy")}
                            className={PRIMARY}
                        >
                            Return to academic dashboard
                            <ArrowRight size={17} />
                        </button>
                    )}
                </>
            )}

            <footer className="flex items-center justify-center gap-2 py-4 text-xs text-slate-500">
                <LockKeyhole size={15} />
                Secure payment processing. Academic access is controlled by verified server-side payment records.
            </footer>
        </main>
    );
}
