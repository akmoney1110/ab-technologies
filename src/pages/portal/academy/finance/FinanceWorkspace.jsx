import DirectorFulfillment from "./DirectorFulfillment";
import DirectorWithdrawalQueue from "./DirectorWithdrawalQueue";
import WithdrawalPanel from "./WithdrawalPanel";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    Wallet,
    Landmark,
    Users,
    GraduationCap,
    ArrowUpRight,
    ArrowDownLeft,
    RefreshCw,
    ShieldCheck,
    Clock3,
    Copy,
    Check,
    Receipt,
    TrendingUp,
    History,
    AlertCircle,
    ChevronLeft,
} from "lucide-react";

import { financeRequest } from "./financeApi";
import "./finance.css";

const CONFIG = {
    referral: {
        title: "Referral Partner Centre",
        eyebrow: "PARTNERSHIP & GROWTH",
        description: "Connect people with education. Earn through meaningful referrals.",
        icon: Users,
    },
    teacher: {
        title: "Teacher Earnings Centre",
        eyebrow: "FACULTY FINANCIAL SERVICES",
        description: "Manage your teaching entitlements and financial activity.",
        icon: GraduationCap,
    },
    academy: {
        title: "Academy Finance Centre",
        eyebrow: "OFFICE OF THE DIRECTOR",
        description: "Institutional revenue, financial distribution and accountability.",
        icon: Landmark,
    },
};

function money(value, currency) {
    const amount = Number(value ?? 0);

    return new Intl.NumberFormat("en", {
        style: "currency",
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(amount);
}

function date(value) {
    if (!value) return "—";

    return new Date(value).toLocaleDateString(
        "en-GB",
        {
            day: "numeric",
            month: "short",
            year: "numeric",
        }
    );
}

function Metric({ icon: Icon, label, value, note }) {
    return (
        <article className="fta-fin-metric">
            <div className="fta-fin-metric-icon">
                <Icon size={20} />
            </div>

            <span>{label}</span>
            <strong>{value}</strong>

            {note && <small>{note}</small>}
        </article>
    );
}

function Empty({ title, description }) {
    return (
        <div className="fta-fin-empty">
            <Receipt size={34} />
            <strong>{title}</strong>
            <p>{description}</p>
        </div>
    );
}

function WalletCard({ wallet, currency, onWithdraw }) {
    return (
        <section className="fta-fin-wallet">
            <div className="fta-fin-wallet-top">
                <div>
                    <span>AVAILABLE BALANCE</span>

                    <h2>
                        {money(wallet?.available, currency)}
                    </h2>
                </div>

                <Wallet size={30} />
            </div>

            <div className="fta-fin-wallet-details">
                <div>
                    <span>Pending balance</span>
                    <strong>
                        {money(wallet?.pending, currency)}
                    </strong>
                </div>

                <div>
                    <span>Reserved</span>
                    <strong>
                        {money(wallet?.reserved, currency)}
                    </strong>
                </div>

                <div>
                    <span>Total withdrawn</span>
                    <strong>
                        {money(wallet?.withdrawn, currency)}
                    </strong>
                </div>
            </div>

            <button
                className="fta-fin-gold-button"
                disabled={currency !== "NGN" || !wallet?.withdrawals_enabled || !wallet?.id}
                onClick={onWithdraw}
            >
                <ArrowUpRight size={18} />
                Withdraw funds
            </button>

            <small>
                Withdrawals require verified bank details and your security PIN. Eligible payments are processed automatically.
            </small>
        </section>
    );
}

function EarningsTable({ earnings, currency }) {
    if (!earnings?.length) {
        return (
            <Empty
                title="No earnings recorded"
                description="Eligible financial entitlements will appear here."
            />
        );
    }

    return (
        <div className="fta-fin-table-wrap">
            <table className="fta-fin-table">
                <thead>
                    <tr>
                        <th>Description</th>
                        <th>Date</th>
                        <th>Amount</th>
                        <th>Status</th>
                    </tr>
                </thead>

                <tbody>
                    {earnings.map(item => (
                        <tr key={item.reference}>
                            <td>{item.description}</td>
                            <td>{date(item.created_at)}</td>
                            <td>{money(item.amount, currency)}</td>
                            <td>
                                <span className="fta-fin-status">
                                    {item.status}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function WithdrawalTable({ withdrawals, currency }) {
    if (!withdrawals?.length) {
        return (
            <Empty
                title="No withdrawal history"
                description="Your withdrawal transactions will appear here."
            />
        );
    }

    return (
        <div className="fta-fin-table-wrap">
            <table className="fta-fin-table">
                <thead>
                    <tr>
                        <th>Requested</th>
                        <th>Amount</th>
                        <th>Transfer fee</th>
                        <th>Status</th>
                    </tr>
                </thead>

                <tbody>
                    {withdrawals.map(item => (
                        <tr key={item.reference}>
                            <td>{date(item.created_at)}</td>
                            <td>{money(item.amount, currency)}</td>
                            <td>{money(item.transfer_fee, currency)}</td>
                            <td>{item.status}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default function FinanceWorkspace({
    type = "referral",
}) {
    const config = CONFIG[type];
    const Icon = config.icon;

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [currency, setCurrency] = useState("NGN");
    const [tab, setTab] = useState("overview");
    const [revision, setRevision] = useState(0);
    const [busy, setBusy] = useState(false);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        const controller = new AbortController();

        setLoading(true);
        setError("");
        setData(null);

        financeRequest(
            `dashboard/${type}/`,
            { signal: controller.signal }
        )
            .then(result => {
                if (!controller.signal.aborted) {
                    setData(result);
                }
            })
            .catch(err => {
                if (!controller.signal.aborted) {
                    setError(err.message);
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            });

        return () => controller.abort();
    }, [type, revision]);

    async function applyForPartnership() {
        if (busy) return;

        setBusy(true);
        setError("");

        try {
            await financeRequest(
                "referrals/apply/",
                {
                    method: "POST",
                    body: JSON.stringify({}),
                }
            );

            setRevision(value => value + 1);
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }

    async function copyReferral() {
        try {
            await navigator.clipboard.writeText(
                data.referral_link
            );

            setCopied(true);

            setTimeout(() => setCopied(false), 2000);
        } catch {
            setError("Unable to copy. Select the link manually.");
        }
    }

    const institution = data?.currencies?.find(
        item => item.currency === currency
    );

    const wallet = (
        type === "academy"
            ? institution?.academy_wallets
            : data?.wallets
    )?.find(item => item.currency === currency);

    const tabs = [
        ["overview", "Overview"],
        ["earnings", "Earnings history"],
        ["withdrawals", "Withdrawals"],
        ["bank", "Bank accounts"],
    ];

    return (
        <div className="fta-finance">
            <header className="fta-fin-header">
                <div className="fta-fin-brand">
                    <div className="fta-fin-brand-icon">
                        <Icon size={25} />
                    </div>

                    <div>
                        <span>FIRST TECH ACADEMY</span>
                        <small>{config.eyebrow}</small>
                    </div>
                </div>

                <button
                    className="fta-fin-button"
                    disabled={loading}
                    onClick={() => setRevision(v => v + 1)}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </header>

            <section className="fta-fin-heading">
                <div>
                    <p>{config.eyebrow}</p>
                    <h1>{config.title}</h1>
                    <span>{config.description}</span>
                </div>

                <div className="fta-fin-currencies">
                    {["NGN", "USD"].map(item => (
                        <button
                            key={item}
                            className={currency === item ? "active" : ""}
                            onClick={() => setCurrency(item)}
                        >
                            {item}
                        </button>
                    ))}
                </div>
            </section>

            {error && (
                <div className="fta-fin-error" role="alert">
                    <AlertCircle size={19} />
                    {error}
                </div>
            )}

            {loading && (
                <div className="fta-fin-panel fta-fin-empty">
                    Loading financial information…
                </div>
            )}

            {!loading && !data && (
                <div className="fta-fin-panel">
                    <p>Financial information is unavailable.</p>

                    <Link to="/academy/login">
                        Sign in to your account
                    </Link>
                </div>
            )}

            {!loading && data && (
                <>
                    {type === "referral" && (
                        <section className="fta-fin-panel">
                            {!data.registered ? (
                                <>
                                    <h2>Become a referral partner</h2>

                                    <p>
                                        Introduce new students to First Tech
                                        Academy and earn eligible tuition
                                        commissions.
                                    </p>

                                    <button
                                        className="fta-fin-primary"
                                        disabled={busy}
                                        onClick={applyForPartnership}
                                    >
                                        {busy
                                            ? "Submitting…"
                                            : "Apply for partnership"}
                                    </button>
                                </>
                            ) : (
                                <>
                                    <div className="fta-fin-panel-heading">
                                        <h2>Referral partnership</h2>

                                        <span className="fta-fin-status">
                                            {data.status}
                                        </span>
                                    </div>

                                    {data.referral_link ? (
                                        <>
                                            <p>Your unique referral link</p>

                                            <div className="fta-fin-referral-link">
                                                <input
                                                    aria-label="Referral link"
                                                    readOnly
                                                    value={data.referral_link}
                                                />

                                                <button
                                                    className="fta-fin-primary"
                                                    onClick={copyReferral}
                                                >
                                                    {copied
                                                        ? <Check size={16} />
                                                        : <Copy size={16} />}
                                                    {copied ? "Copied" : "Copy"}
                                                </button>
                                            </div>

                                            <p>
                                                Referral code:{" "}
                                                <strong>
                                                    {data.referral_code}
                                                </strong>
                                            </p>
                                        </>
                                    ) : (
                                        <p>
                                            Your referral link becomes
                                            available after approval.
                                        </p>
                                    )}
                                </>
                            )}
                        </section>
                    )}

                    <nav
                        className="fta-fin-tabs"
                        aria-label="Financial sections"
                    >
                        {tabs.map(([key, label]) => (
                            <button
                                key={key}
                                onClick={() => setTab(key)}
                                className={tab === key ? "active" : ""}
                            >
                                {label}
                            </button>
                        ))}
                    </nav>

                    {tab === "overview" && (
                        <>
                            {type === "academy" && institution && (
                                <div className="fta-fin-metrics">
                                    <Metric
                                        icon={TrendingUp}
                                        label="Gross revenue"
                                        value={money(
                                            institution.gross_revenue,
                                            currency
                                        )}
                                    />

                                    <Metric
                                        icon={Landmark}
                                        label="Reconciled revenue"
                                        value={money(
                                            institution.reconciled_revenue,
                                            currency
                                        )}
                                    />

                                    <Metric
                                        icon={ArrowDownLeft}
                                        label="Gateway deductions"
                                        value={money(
                                            institution.effective_deductions,
                                            currency
                                        )}
                                    />

                                    <Metric
                                        icon={ShieldCheck}
                                        label="Reconciled payments"
                                        value={institution.reconciled_payments}
                                    />
                                </div>
                            )}

                            <div className="fta-fin-overview-grid">
                                <WalletCard
                                    wallet={wallet}
                                    currency={currency}
                                    onWithdraw={() => setTab("withdrawals")}
                                />

                                <section className="fta-fin-panel">
                                    <h2>Financial overview</h2>

                                    {type === "referral" && (
                                        <>
                                            <Metric
                                                icon={Users}
                                                label="Referred students"
                                                value={data.total_referrals ?? 0}
                                            />

                                            <Metric
                                                icon={ShieldCheck}
                                                label="Eligible referrals"
                                                value={data.eligible_referrals ?? 0}
                                            />
                                        </>
                                    )}

                                    {type === "teacher" && (
                                        <>
                                            <Metric
                                                icon={GraduationCap}
                                                label="Teacher commission pool"
                                                value="30%"
                                                note="Shared among eligible teachers"
                                            />

                                            <Metric
                                                icon={Clock3}
                                                label="Commission basis"
                                                value="Paid enrollment"
                                                note="Subject to teaching fulfillment"
                                            />
                                        </>
                                    )}

                                    {type === "academy" && institution && (
                                        <>
                                            <Metric
                                                icon={GraduationCap}
                                                label="Teacher allocations"
                                                value={money(
                                                    institution.teacher_allocations,
                                                    currency
                                                )}
                                            />

                                            <Metric
                                                icon={Users}
                                                label="Referral allocations"
                                                value={money(
                                                    institution.referral_allocations,
                                                    currency
                                                )}
                                            />
                                        </>
                                    )}
                                </section>
                            </div>

                            {type === "academy" && institution && (
                                <section className="fta-fin-panel">
                                    <h2>Revenue distribution</h2>

                                    <div className="fta-fin-metrics">
                                        <Metric
                                            icon={Landmark}
                                            label="Academy allocations"
                                            value={money(
                                                institution.academy_allocations,
                                                currency
                                            )}
                                        />

                                        <Metric
                                            icon={Clock3}
                                            label="Unreconciled gross"
                                            value={money(
                                                institution.unreconciled_gross,
                                                currency
                                            )}
                                        />

                                        <Metric
                                            icon={GraduationCap}
                                            label="Pending teacher earnings"
                                            value={money(
                                                institution.teacher_pending,
                                                currency
                                            )}
                                        />

                                        <Metric
                                            icon={Users}
                                            label="Pending referral earnings"
                                            value={money(
                                                institution.referral_pending,
                                                currency
                                            )}
                                        />
                                    </div>

                                    <p className="fta-fin-notice">
                                        Reconciled revenue is not the same
                                        as available withdrawal funds.
                                    </p>
                                </section>
                            )}

                            <section className="fta-fin-panel">
                                <h2>Recent earnings</h2>

                                <EarningsTable
                                    earnings={wallet?.earnings}
                                    currency={currency}
                                />
                            </section>
                        </>
                    )}

                    {type === "teacher" && tab === "earnings" && (
                        <section>
                            <h2>Academic term entitlements</h2>
                            {(data?.academic_terms?.[currency]?.terms || []).map(item => (
                                <p key={item.id}>{item.level__name} — Term {item.term_number} · {money(item.amount, currency)} · {item.status.replaceAll("_", " ")}</p>
                            ))}
                        </section>
                    )}
                    {tab === "earnings" && (
                        <section className="fta-fin-panel">
                            <h2>Earnings history</h2>

                            <EarningsTable
                                earnings={wallet?.earnings}
                                currency={currency}
                            />
                        </section>
                    )}

                    {type === "academy" && tab === "withdrawals" && <DirectorWithdrawalQueue onRefresh={() => setRevision(v => v + 1)} />}
{type === "academy" && tab === "withdrawals" && <DirectorFulfillment onRefresh={() => setRevision(v => v + 1)} />}
                    {(tab === "withdrawals" || tab === "bank") && (
                        <section className="fta-fin-panel">
                            <h2>{tab === "bank" ? "Bank accounts" : "Withdrawals"}</h2>
                            <WithdrawalPanel key={`${wallet?.id}-${tab}`} wallet={wallet} currency={currency} mode={tab} onRefresh={() => setRevision(v => v + 1)} />
                        </section>
                    )}
                </>
            )}

            <footer className="fta-fin-footer">
                <ShieldCheck size={16} />

                First Tech Academy · Institutional Financial Services
            </footer>
        </div>
    );
}
