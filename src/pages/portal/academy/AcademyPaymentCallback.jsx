import { API_BASE_URL } from "../../../config/site.js";
import React, { useEffect, useState } from 'react';

import {
    useNavigate,
    useSearchParams,
} from 'react-router-dom';

import {
    ShieldCheck,
    CheckCircle2,
    AlertCircle,
    Clock3,
    Loader2,
    ArrowRight,
    RefreshCw,
    LockKeyhole,
    GraduationCap,
    Wallet,
    ReceiptText,
    Info,
    Copy,
} from 'lucide-react';

const ROOT = (
    API_BASE_URL ||
    'http://127.0.0.1:8000'
).replace(/\/$/, '') + '/api/learning/academic/admission/';

const UUID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const STATES = {
    VERIFYING: {
        title: 'Verifying your payment',
        icon: Loader2,
        color: '#254b78',
        label: 'Verification in progress',
    },
    SUCCESS: {
        title: 'Payment successful',
        icon: CheckCircle2,
        color: '#15803d',
        label: 'Payment verified',
    },
    FAILED: {
        title: 'Payment unsuccessful',
        icon: AlertCircle,
        color: '#b91c1c',
        label: 'Payment unsuccessful',
    },
    PENDING: {
        title: 'Payment pending',
        icon: Clock3,
        color: '#b45309',
        label: 'Awaiting confirmation',
    },
    ACTIVATION_PENDING: {
        title: 'Payment received',
        icon: Clock3,
        color: '#254b78',
        label: 'Enrollment processing',
    },
    REVIEW: {
        title: 'Payment under review',
        icon: AlertCircle,
        color: '#b45309',
        label: 'Reconciliation required',
    },
    TEST_SUCCESS: {
        title: 'Test payment successful',
        icon: CheckCircle2,
        color: '#254b78',
        label: 'Sandbox confirmation',
    },
    ERROR: {
        title: 'Verification required',
        icon: AlertCircle,
        color: '#b45309',
        label: 'Confirmation unavailable',
    },
};

function getContext(reference) {
    try {
        return JSON.parse(
            sessionStorage.getItem(
                `academy_payment_${reference}`
            ) || '{}'
        ) || {};
    } catch {
        return {};
    }
}

function money(amount, currency) {
    if (
        amount === null ||
        amount === undefined ||
        !Number.isFinite(Number(amount))
    ) return '—';

    try {
        return new Intl.NumberFormat(
            currency === 'NGN' ? 'en-NG' : 'en-US',
            {
                style: 'currency',
                currency: currency || 'USD',
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            }
        ).format(Number(amount));
    } catch {
        return `${currency || ''} ${amount}`;
    }
}

function readable(value) {
    return String(value || '')
        .toLowerCase()
        .replace(/_/g, ' ')
        .replace(/\b\w/g, char => char.toUpperCase());
}

function errorMessage(data) {
    if (typeof data?.detail === 'string') {
        return data.detail;
    }

    if (typeof data?.message === 'string') {
        return data.message;
    }

    if (Array.isArray(data)) {
        return data.map(String).join(' ');
    }

    return 'Payment verification is temporarily unavailable. Please check your payment status again.';
}

function resolveResult(data) {
    switch (data.result) {
        case 'SUCCESS':
            if (
                data.environment !== 'LIVE' ||
                data.sandbox !== false ||
                data.payment_confirmed !== true ||
                data.invoice_status !== 'PAID'
            ) return 'REVIEW';

            if (
                data.installment === 1 &&
                data.access?.enrollment_active !== true
            ) return 'ACTIVATION_PENDING';

            return 'SUCCESS';

        case 'TEST_SUCCESS':
            return (
                data.sandbox === true &&
                data.invoice_status !== 'VOID'
            ) ? 'TEST_SUCCESS' : 'REVIEW';

        case 'ACTIVATION_PENDING':
        case 'FAILED':
        case 'PENDING':
        case 'REVIEW':
            return data.result;

        default:
            return 'REVIEW';
    }
}

function Detail({ label, children }) {
    return (
        <div className="flex items-start justify-between gap-5 py-2.5">
            <span className="text-sm text-slate-500">
                {label}
            </span>

            <span className="text-sm font-semibold text-slate-800 text-right break-words min-w-0">
                {children}
            </span>
        </div>
    );
}

function SectionHeading({ icon: Icon, children }) {
    return (
        <div className="flex items-center gap-2.5 mb-3">
            <Icon size={18} className="text-[#254b78]" />

            <h2 className="text-sm font-bold text-slate-900">
                {children}
            </h2>
        </div>
    );
}

function AccessItem({ allowed, title, description }) {
    const Icon = allowed ? CheckCircle2 : LockKeyhole;

    return (
        <div className="flex items-start gap-3 py-3">
            <div className={
                'w-9 h-9 shrink-0 rounded-lg flex items-center justify-center ' +
                (
                    allowed
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                )
            }>
                <Icon size={17} />
            </div>

            <div>
                <p className="text-sm font-semibold text-slate-800">
                    {title}
                </p>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                    {description}
                </p>
            </div>
        </div>
    );
}

export default function AcademyPaymentCallback() {
    const [params] = useSearchParams();
    const navigate = useNavigate();

    const reference =
        params.get('academy_reference') || '';

    const context = getContext(reference);

    const returnTo =
        typeof context.returnTo === 'string' &&
        context.returnTo.startsWith('/') &&
        !context.returnTo.startsWith('//') &&
        !context.returnTo.includes('\\')
            ? context.returnTo
            : '/academy/enroll';

    const [attempt, setAttempt] = useState(0);
    const [state, setState] = useState('VERIFYING');
    const [message, setMessage] = useState('');
    const [payment, setPayment] = useState(null);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        let active = true;

        async function verify() {
            setState('VERIFYING');
            setMessage('');
            setPayment(null);
            setCopied(false);

            if (!UUID_PATTERN.test(reference)) {
                setState('ERROR');
                setMessage(
                    'The Academy payment reference is missing or invalid.'
                );
                return;
            }

            const token = localStorage.getItem('access_token');

            if (!token) {
                setState('ERROR');
                setMessage(
                    'Your session has expired. Sign in and verify this payment from your enrollment page.'
                );
                return;
            }

            try {
                const response = await fetch(
                    `${ROOT}payments/${reference}/verify/`,
                    {
                        method: 'POST',
                        signal: controller.signal,
                        headers: {
                            Authorization: `Bearer ${token}`,
                            'Content-Type': 'application/json',
                            Accept: 'application/json',
                        },
                        body: JSON.stringify({}),
                    }
                );

                const data = await response.json()
                    .catch(() => ({}));

                if (!active) return;

                if (!response.ok) {
                    throw new Error(
                        response.status === 401
                            ? 'Your session has expired. Please sign in again.'
                            : errorMessage(data)
                    );
                }

                if (
                    String(data.reference || '').toLowerCase() !==
                    reference.toLowerCase()
                ) {
                    throw new Error(
                        'The payment confirmation could not be matched to your transaction.'
                    );
                }

                const result = resolveResult(data);

                setPayment(data);
                setState(result);

                setMessage(
                    result === data.result
                        ? result === 'PENDING'
                            ? 'Your payment has not been confirmed. If you were not charged, return to enrollment to resume your existing checkout. If you were charged, check your payment status before paying again.'
                            : result === 'FAILED'
                                ? 'Your payment was unsuccessful. Return to enrollment to retry your payment.'
                                : data.message || STATES[result].label
                        : 'Your transaction requires further confirmation. Do not make another payment yet.'
                );

            } catch (error) {
                if (
                    !active ||
                    error.name === 'AbortError'
                ) return;

                setState('ERROR');
                setMessage(error.message);
            }
        }

        verify();

        return () => {
            active = false;
            controller.abort();
        };
    }, [reference, attempt]);

    // Automatically continue only after confirmed live settlement
    // and successful academic enrollment.
    useEffect(() => {
        if (
            state !== 'SUCCESS' ||
            payment?.environment !== 'LIVE' ||
            payment?.sandbox !== false ||
            payment?.payment_confirmed !== true ||
            payment?.invoice_status !== 'PAID' ||
            payment?.access?.enrollment_active !== true
        ) {
            return;
        }

        const timer = window.setTimeout(() => {
            navigate(returnTo, { replace: true });
        }, 1800);

        return () => window.clearTimeout(timer);

    }, [state, payment, navigate, returnTo]);


    // Recover pending confirmation or academic activation.
    // Never initiate another payment from this process.
    useEffect(() => {
        if (
            !['PENDING', 'ACTIVATION_PENDING'].includes(state)
            || attempt >= 12
        ) {
            return;
        }

        const timer = window.setTimeout(() => {
            setAttempt(previous => previous + 1);
        }, 5000);

        return () => window.clearTimeout(timer);

    }, [state, attempt]);


    // Return to enrollment after confirmed failure.
    // Enrollment will determine whether checkout can be retried.
    useEffect(() => {
        if (
            state !== 'FAILED' ||
            payment?.status !== 'FAILED'
        ) return;

        const timer = window.setTimeout(() => {
            navigate(returnTo, {
                replace: true,
                state: {
                    paymentFailed: true,
                    paymentReference: reference,
                },
            });
        }, 2500);

        return () => window.clearTimeout(timer);

    }, [state, payment, navigate, returnTo, reference]);

    const current = STATES[state] || STATES.ERROR;
    const StatusIcon = current.icon;

    const tuition = payment?.tuition;
    const access = payment?.access;

    const enrollmentActive =
        access?.enrollment_active === true;

    const examCleared =
        access?.overall_exam_financially_eligible === true;

    const total = Number(tuition?.total || 0);
    const paid = Number(tuition?.paid || 0);

    const progress =
        total > 0 && Number.isFinite(paid)
            ? Math.max(
                0,
                Math.min(100, Math.round(paid / total * 100))
            )
            : 0;

    const canVerifyAgain = [
        'PENDING',
        'ACTIVATION_PENDING',
        'REVIEW',
        'FAILED',
        'ERROR',
    ].includes(state);

    const showWarning = [
        'PENDING',
        'ACTIVATION_PENDING',
        'REVIEW',
        'FAILED',
        'ERROR',
    ].includes(state);

    async function copyReference() {
        try {
            await navigator.clipboard.writeText(reference);
            setCopied(true);
        } catch {
            setCopied(false);
        }
    }

    return (
        <main className="min-h-screen bg-[#f4f6f9] px-4 py-10 sm:py-16">

            <div className="mx-auto max-w-[620px]">

                <header className="mb-7 text-center">
                    <p className="text-lg font-bold tracking-tight text-[#142c4c]">
                        First Tech Academy
                    </p>

                    <div className="mt-2 flex items-center justify-center gap-1.5 text-xs text-slate-500">
                        <ShieldCheck size={15} />
                        Secure Academy payment
                    </div>
                </header>

                <section
                    aria-live="polite"
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >
                    <div className="h-1.5 bg-[#142c4c]" />

                    <div className="px-5 py-8 text-center sm:px-9">

                        <div
                            className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full"
                            style={{
                                backgroundColor: current.color + '12',
                                color: current.color,
                            }}
                        >
                            <StatusIcon
                                size={38}
                                strokeWidth={1.8}
                                className={
                                    state === 'VERIFYING'
                                        ? 'animate-spin'
                                        : ''
                                }
                            />
                        </div>

                        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                            {current.title}
                        </h1>

                        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">
                            {state === 'VERIFYING'
                                ? 'We are securely confirming your transaction with the payment provider.'
                                : message}
                        </p>

                        {payment && (
                            <div className="mt-7">
                                <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                                    {payment.payment_confirmed
                                        ? 'Confirmed payment'
                                        : 'Transaction amount'}
                                </p>

                                <p className="mt-2 text-4xl font-bold tracking-tight text-[#142c4c]">
                                    {money(
                                        payment.amount,
                                        payment.currency
                                    )}
                                </p>

                                <p className="mt-2 text-xs text-slate-500">
                                    {payment.plan === 'FLEXIBLE'
                                        ? payment.installment === 1
                                            ? 'Initial tuition installment'
                                            : 'Remaining tuition installment'
                                        : 'Full tuition payment'}

                                    {' · '}

                                    {readable(payment.provider)}
                                </p>
                            </div>
                        )}

                        {payment?.sandbox === true && (
                            <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-3 text-left text-xs leading-5 text-amber-800">
                                <strong>Test environment.</strong>
                                {' '}
                                This transaction does not settle real tuition
                                or grant academic access.
                            </div>
                        )}
                    </div>

                    {payment && (
                        <div className="space-y-5 border-t border-slate-100 px-5 py-6 sm:px-9">

                            <section>
                                <SectionHeading icon={ReceiptText}>
                                    Transaction details
                                </SectionHeading>

                                <div className="divide-y divide-slate-100">
                                    <Detail label="Payment status">
                                        <span style={{ color: current.color }}>
                                            {current.label}
                                        </span>
                                    </Detail>

                                    <Detail label="Academic programme">
                                        {payment.academic_level || '—'}
                                    </Detail>

                                    <Detail label="Learning mode">
                                        {readable(payment.learning_mode)}
                                    </Detail>

                                    <Detail label="Payment provider">
                                        {readable(payment.provider)}
                                    </Detail>

                                    <Detail label="Payment plan">
                                        {payment.plan === 'FLEXIBLE'
                                            ? 'Flexible — 70/30'
                                            : 'Full payment'}
                                    </Detail>

                                    <Detail label="Enrollment">
                                        <span className={
                                            enrollmentActive
                                                ? 'text-emerald-700'
                                                : 'text-slate-600'
                                        }>
                                            {enrollmentActive
                                                ? 'Active'
                                                : state === 'ACTIVATION_PENDING'
                                                    ? 'Processing'
                                                    : 'Not activated'}
                                        </span>
                                    </Detail>
                                </div>
                            </section>

                            {tuition && (
                                <section className="rounded-xl border border-slate-200 p-4 sm:p-5">

                                    <SectionHeading icon={Wallet}>
                                        Current tuition account
                                    </SectionHeading>

                                    <div className="mb-2 mt-4 flex items-center justify-between text-xs font-semibold">
                                        <span className="text-slate-500">
                                            Tuition paid
                                        </span>

                                        <span className="text-[#142c4c]">
                                            {progress}%
                                        </span>
                                    </div>

                                    <div
                                        role="progressbar"
                                        aria-label="Tuition paid"
                                        aria-valuenow={progress}
                                        aria-valuemin={0}
                                        aria-valuemax={100}
                                        className="h-2 overflow-hidden rounded-full bg-slate-100"
                                    >
                                        <div
                                            className="h-full rounded-full bg-[#142c4c] transition-all duration-500"
                                            style={{
                                                width: `${progress}%`,
                                            }}
                                        />
                                    </div>

                                    <div className="mt-4">
                                        <Detail label="Total tuition">
                                            {money(
                                                tuition.total,
                                                tuition.currency
                                            )}
                                        </Detail>

                                        <Detail label="Amount paid">
                                            {money(
                                                tuition.paid,
                                                tuition.currency
                                            )}
                                        </Detail>

                                        <div className="mt-2 border-t border-slate-200 pt-2">
                                            <Detail label="Outstanding balance">
                                                <span className={
                                                    tuition.cleared
                                                        ? 'text-emerald-700'
                                                        : 'text-amber-700'
                                                }>
                                                    {money(
                                                        tuition.balance,
                                                        tuition.currency
                                                    )}
                                                </span>
                                            </Detail>
                                        </div>
                                    </div>
                                </section>
                            )}

                            {access && (
                                <section className="rounded-xl border border-slate-200 p-4 sm:p-5">

                                    <SectionHeading icon={GraduationCap}>
                                        Academic access
                                    </SectionHeading>

                                    <div className="divide-y divide-slate-100">
                                        <AccessItem
                                            allowed={enrollmentActive}
                                            title={
                                                enrollmentActive
                                                    ? 'Enrollment active'
                                                    : 'Enrollment not yet active'
                                            }
                                            description={
                                                enrollmentActive
                                                    ? 'Your enrollment is active. Learning resources remain subject to your academic progression and learning mode.'
                                                    : 'Learning access requires successful enrollment activation.'
                                            }
                                        />

                                        <AccessItem
                                            allowed={examCleared}
                                            title={
                                                examCleared
                                                    ? 'Overall Form Exam financially cleared'
                                                    : 'Overall Form Exam financially restricted'
                                            }
                                            description={
                                                examCleared
                                                    ? 'Financial clearance is complete. Academic examination eligibility requirements still apply.'
                                                    : enrollmentActive
                                                        ? 'Complete your outstanding tuition before your Overall Form Examination.'
                                                        : 'Enrollment and financial clearance are required.'
                                            }
                                        />
                                    </div>
                                </section>
                            )}
                        </div>
                    )}

                    <div className="space-y-4 border-t border-slate-100 px-5 py-6 sm:px-9">

                        {showWarning && (
                            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                                <Info
                                    size={18}
                                    className="mt-0.5 shrink-0 text-amber-700"
                                />

                                <p className="text-xs leading-6 text-amber-900">
                                    {state === 'ACTIVATION_PENDING'
                                        ? 'Your payment has been received. Do not pay again. Check your payment status to complete enrollment activation.'
                                        : state === 'FAILED'
                                            ? 'If your bank account was debited, verify the existing transaction before attempting another payment.'
                                            : 'Do not initiate another payment while this transaction remains unresolved. Verify its status or contact Academy support.'}
                                </p>
                            </div>
                        )}

                        {reference && (
                            <div className="rounded-xl bg-slate-50 p-4">
                                <div className="flex items-center justify-between gap-2">
                                    <p className="text-xs font-semibold text-slate-500">
                                        Transaction reference
                                    </p>

                                    <button
                                        type="button"
                                        onClick={copyReference}
                                        className="flex items-center gap-1.5 text-xs font-semibold text-[#254b78]"
                                    >
                                        <Copy size={13} />
                                        {copied ? 'Copied' : 'Copy'}
                                    </button>
                                </div>

                                <p className="mt-2 break-all font-mono text-xs leading-5 text-slate-700">
                                    {reference}
                                </p>
                            </div>
                        )}

                        {canVerifyAgain && (
                            <button
                                type="button"
                                onClick={() => setAttempt(n => n + 1)}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#142c4c] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#254b78]"
                            >
                                <RefreshCw size={16} />
                                Check payment status
                            </button>
                        )}

                        {state !== 'VERIFYING' && (
                            <button
                                type="button"
                                onClick={() => navigate(
                                    returnTo,
                                    { replace: true }
                                )}
                                className={
                                    'flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold transition ' +
                                    (
                                        canVerifyAgain
                                            ? 'border border-slate-300 text-slate-700 hover:bg-slate-50'
                                            : 'bg-[#142c4c] text-white hover:bg-[#254b78]'
                                    )
                                }
                            >
                                Return to enrollment
                                <ArrowRight size={16} />
                            </button>
                        )}

                    </div>
                </section>

                <footer className="mt-7 text-center">
                    <div className="flex items-center justify-center gap-2 text-xs font-semibold text-slate-500">
                        <ShieldCheck size={15} />
                        Secure transaction verification
                    </div>

                    <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-slate-400">
                        All payment confirmations are independently
                        verified by the Academy payment server.
                        Academic access is determined by verified
                        settlement and enrollment records.
                    </p>
                </footer>

            </div>
        </main>
    );
}
