import AcademyWorkspaceSwitcher from "../../../../security/AcademyWorkspaceSwitcher.jsx";
import WalletConversion from "./WalletConversion";
import DirectorUSDPolicy from "./DirectorUSDPolicy";
import PartnerProfile from "../referral/PartnerProfile";
import DirectorFulfillment from "./DirectorFulfillment";
import DirectorWithdrawalQueue from "./DirectorWithdrawalQueue";
import WithdrawalPanel from "./WithdrawalPanel";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAcademySession } from "../../../../security/AcademySessionProvider";
import { LogOut } from "lucide-react";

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
import "../referral/partnerPremium.css";

const CONFIG = {
    referral: {
        title: "Partner workspace",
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

function WalletCard({ wallet, currency, onWithdraw, globalPartner }) {
    return (
        <section className="fta-fin-wallet">
            <div className="fta-fin-wallet-top">
                <div>
                    <span>AVAILABLE BALANCE</span>

                    <h2>
                        {money(wallet?.withdrawable ?? wallet?.available, currency)}
                    </h2>
                </div>

                <Wallet size={30} />
            </div>

            <div className="fta-fin-wallet-details">
                <div>
                    <span>Pending balance {wallet?.pending_on_hold ? "(held)" : ""}</span>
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
                disabled={
                    currency !== "NGN" ||
                    !wallet?.withdrawals_enabled ||
                    !wallet?.id ||
                    wallet?.is_active !== true ||
                    wallet?.financially_suspended ||
                    Number(wallet?.withdrawable ?? 0) < 50
                }
                onClick={onWithdraw}
            >
                <ArrowUpRight size={18} />
                Withdraw funds
            </button>

            {currency === "NGN" && (
                <p>Minimum withdrawal: {money(50, currency)}</p>
            )}
            {Number(wallet?.frozen_available)>0 && <p>Restricted balance: {money(wallet.frozen_available,currency)}</p>}
            <small>
                {globalPartner && currency === "USD" ? "USD payouts are not enabled yet. Your USD earnings remain recorded in your wallet." : "Withdrawals require verified bank details and your security PIN. Eligible payments are processed automatically."}
            </small>
        </section>
    );
}

function EarningsTable({ earnings, currency, history = false }) {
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
                        <th>{history ? "Amount earned" : "Amount"}</th>
                        {!history && <th>Status</th>}
                    </tr>
                </thead>

                <tbody>
                    {earnings.map(item => (
                        <tr key={item.reference}>
                            <td>
                                {item.description}
                                {!history && item.release_due_at && (
                                    <div style={{marginTop: 6, fontSize: 12}}>
                                        {item.status === "AVAILABLE"
                                            ? `Released: ${date(item.released_at)}`
                                            : `Release eligible: ${new Date(item.release_due_at).toLocaleString()}`}
                                    </div>
                                )}
                            </td>
                            <td>{date(item.created_at)}</td>
                            <td>{money(item.amount, currency)}</td>
                            {!history && (<td>
                                <span className="fta-fin-status">
                                    {({
                                        HOLDING_PERIOD: "14-day holding period",
                                        ON_HOLD: "On financial hold",
                                        AWAITING_RELEASE: "Awaiting automatic release",
                                        AWAITING_CREDIT: "Awaiting funded credit",
                                        PENDING_FULFILLMENT: "Pending automatic release",
                                        FULFILLED: "Awaiting financial release",
                                        AVAILABLE: "Released to wallet",
                                        PENDING: "Pending approval",
                                        AWAITING_SETTLEMENT: "Awaiting settlement",
                                        REVERSED: "Reversed"
                                    })[item.status === "AVAILABLE" ? "AVAILABLE" : (item.display_status || item.status)] || item.display_status || item.status} 
                                </span>
                            </td>)}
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
    // FTA_PARTNER_LOGOUT_V1
    const security = useAcademySession();
    const [signingOut, setSigningOut] = useState(false);

    async function handlePartnerLogout() {
        if (signingOut || type !== "referral") return;

        setSigningOut(true);
        setError("");

        try {
            if (!security?.logout) {
                throw new Error("Secure session service unavailable.");
            }

            await security.logout();

            window.location.replace("/referral/login");
        } catch (err) {
            setError(
                err.message ||
                "Unable to sign out. Please try again."
            );
            setSigningOut(false);
        }
    }

    const config = CONFIG[type];
    const Icon = config.icon;
    const sessionState = security?.state;

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedCurrency, setCurrency] = useState(type === "referral" ? "USD" : "NGN");
    const visibleCurrencies = type === "referral" ? (data?.visible_currencies || ["USD"]) : ["NGN", "USD"];
    const currency = visibleCurrencies.includes(selectedCurrency) ? selectedCurrency : visibleCurrencies[0];
    const [tab, setTab] = useState("overview");
    const [revision, setRevision] = useState(0);
    const [busy, setBusy] = useState(false);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (type === "teacher" && sessionState !== "active") {
            setData(null);
            setError("");
            setLoading(true);
            return;
        }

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
    }, [type, revision, sessionState]);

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
        ["earnings", "Earnings History & Breakdown"],
        ["withdrawals", "Withdrawals"],
        ["bank", "Bank accounts"],
        ...(type === "referral" ? [["profile", "My profile"]] : []),
    ];

    return (
        <div className={`fta-finance ${type === "referral" ? "partner-premium" : ""}`}>
            {type === "referral" && <aside className="partner-rail"><Link to="/portal/academy/referral" className="partner-identity"><img src="/branding/crestfirst.JPG" alt="First Tech Academy"/><span>First Tech Academy<small>PARTNER PROGRAMME</small></span></Link><small className="partner-rail-label">WORKSPACE</small>{tabs.map(([key,label],i)=>{const NavIcon=[Wallet,History,ArrowUpRight,Landmark,Users][i];return <button key={key} className={tab===key?"selected":""} aria-current={tab===key?"page":undefined} onClick={()=>setTab(key)}><NavIcon size={19}/>{label}</button>})}<a href="https://firsttechacademy.com">Academy website <ArrowUpRight size={15}/></a><button
        type="button"
        className="partner-signout"
        onClick={handlePartnerLogout}
        disabled={signingOut}
    >
        <LogOut size={19}/>
        {signingOut ? "Signing out…" : "Sign Out"}
    </button>
    <div className="partner-rail-note"><ShieldCheck size={20}/> Secure partner workspace</div></aside>}
            <div className="partner-workspace-content">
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

                <div className="partner-header-actions">{type === "referral" && <AcademyWorkspaceSwitcher/>}
                {type === "referral" && (
                    <button
                        type="button"
                        className="partner-header-signout"
                        onClick={handlePartnerLogout}
                        disabled={signingOut}
                    >
                        <LogOut size={16}/>
                        {signingOut ? "Signing out…" : "Sign Out"}
                    </button>
                )}
                <button
                    className="fta-fin-button"
                    disabled={loading}
                    onClick={() => setRevision(v => v + 1)}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
                </div>
            </header>

            <section className="fta-fin-heading">
                <div>
                    <p>{config.eyebrow}</p>
                    <h1>{tab === "profile" ? "My profile" : config.title}</h1>
                    <span>{config.description}</span>
                </div>

                <div className="fta-fin-currencies">
                    {visibleCurrencies.map(item => (
                        <button
                            key={item}
                            className={currency === item ? "active" : ""}
                            onClick={() => setCurrency(item)}
                        >
                            {type === "referral" ? (item === "USD" ? "USD · US Dollar" : "NGN · Nigerian Naira") : item}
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

                    <Link to={type === "referral" ? "/referral/login" : "/academy/login"}>
                        Sign in to your account
                    </Link>
                </div>
            )}

            {!loading && data && (
                <>
                    {type === "referral" && tab !== "profile" && (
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

                    {type === "referral" && tab === "profile" && <PartnerProfile data={data} onBank={() => setTab("bank")} />}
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
                                    globalPartner={type === "referral"}
                                    onWithdraw={() => setTab("withdrawals")}
                                />

                                {currency === "USD" &&
                                    wallet?.id &&
                                    wallet.is_active === true &&
                                    visibleCurrencies.includes("NGN") &&
                                    (
                                        type === "academy"
                                            ? data?.currencies?.find(
                                                item => item.currency === "NGN"
                                              )?.academy_wallets
                                            : data?.wallets
                                    )?.some(item =>
                                        item.currency === "NGN" &&
                                        item.kind === wallet.kind &&
                                        item.environment === "LIVE" &&
                                        item.is_active === true &&
                                        item.withdrawals_enabled === true &&
                                        !item.financially_suspended
                                    ) && (
                                        <WalletConversion
                                            key={wallet.id}
                                            wallet={wallet}
                                            onRefresh={() => setRevision(v => v + 1)}
                                        />
                                    )}
                                <section className="fta-fin-panel">
                                    <h2>Financial overview</h2>
                                    {type === "referral" && <><Metric icon={TrendingUp} label="Estimated earnings" value={wallet?.estimated_earnings == null ? "—" : money(wallet.estimated_earnings,currency)} note="Provisional · not withdrawable"/><p className="fta-fin-notice">Estimated earnings are not available for withdrawal until financial clearance.</p></>}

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
                                                icon={TrendingUp}
                                                label="Estimated earnings"
                                                value={
                                                    wallet?.estimated_earnings == null
                                                        ? "Unavailable"
                                                        : money(wallet.estimated_earnings, currency)
                                                }
                                                note="Provisional · Not withdrawable"
                                            />

                                            {wallet?.estimation_complete === false && (
                                                <p className="fta-fin-notice">
                                                    Some eligible payments are still
                                                    being evaluated. This estimate
                                                    may be incomplete.
                                                </p>
                                            )}

                                            <p className="fta-fin-notice">
                                                Estimated commissions become
                                                pending earnings after financial
                                                reconciliation. The entire funded
                                                commission becomes eligible for automatic
                                                release after 14 days, subject to
                                                financial clearance and Director holds.
                                            </p>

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
                                                note="Automatic release after 14 days"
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

                            {type === "teacher" && (
                                <section className="fta-fin-panel">
                                    <div className="fta-fin-panel-heading">
                                        <h2>Automatic commission release</h2>
                                        <span className="fta-fin-status">{currency}</span>
                                    </div>

                                    <div className="fta-fin-metrics">
                                        <Metric
                                            icon={Clock3}
                                            label="Holding period"
                                            value="14 days"
                                            note="From original funded credit"
                                        />
                                        <Metric
                                            icon={GraduationCap}
                                            label="Commission released"
                                            value="100%"
                                            note="No installments"
                                        />
                                        <Metric
                                            icon={Wallet}
                                            label="Pending earnings"
                                            value={money(wallet?.pending, currency)}
                                            note="Academic and professional"
                                        />
                                    </div>

                                    <p className="fta-fin-notice">
                                        No attendance verification, teaching
                                        fulfillment or manual teaching approval
                                        is required. Eligible earnings are
                                        released automatically after 14 days.
                                        Financial restrictions may delay release.
                                    </p>

                                    <EarningsTable
                                        earnings={(wallet?.earnings || []).filter(
                                            item => [
                                                "PENDING",
                                                "PENDING_FULFILLMENT",
                                                "FULFILLED"
                                            ].includes(item.status)
                                        )}
                                        currency={currency}
                                    />
                                </section>
                            )}

                            <section className="fta-fin-panel">
                                <h2>Pending and estimated earnings</h2>

<p className="fta-fin-notice">
    Released commissions are recorded under Earnings History &amp;
    Breakdown. Your wallet displays your actual available balance.
</p>

<EarningsTable
    earnings={[
        ...(wallet?.estimated_transactions || []),
        ...(wallet?.earnings || []).filter(item =>
            type !== "teacher" &&
            [
                "PENDING",
                "PENDING_FULFILLMENT",
                "FULFILLED"
            ].includes(item.status)
        )
    ]}
    currency={currency}
/>
</section>
                        </>
                    )}

                    {tab === "earnings" && (
                        <section className="fta-fin-panel">
                            <h2>Earnings History &amp; Breakdown</h2>

<p className="fta-fin-notice">
    Historical commission records, not current available funds.
    Released earnings may already have been withdrawn.
    Check your wallet balance for funds available to withdraw.
</p>

                            <EarningsTable history={true}
                                earnings={
                                        ["referral", "teacher"].includes(type)
                                            ? [
                                                ...(wallet?.estimated_transactions || []),
                                                ...(wallet?.earnings || [])
                                            ]
                                            : wallet?.earnings
                                    }
                                currency={currency}
                            />
                        </section>
                    )}

                    {type === "academy" && tab === "withdrawals" && <DirectorUSDPolicy />}
{type === "academy" && tab === "withdrawals" && <DirectorWithdrawalQueue onRefresh={() => setRevision(v => v + 1)} />}
{type === "academy" && tab === "withdrawals" && <DirectorFulfillment onRefresh={() => setRevision(v => v + 1)} />}
                    {(tab === "withdrawals" || tab === "bank") && (
                        <section className="fta-fin-panel">
                            <h2>{tab === "bank" ? "Bank accounts" : "Withdrawals"}</h2>
                            {type === "referral" && currency === "USD" ? <p>International USD payouts are not enabled yet. No payout account is required at this time.</p> : <WithdrawalPanel key={`${wallet?.id}-${tab}`} wallet={wallet} currency={currency} mode={tab} onRefresh={() => setRevision(v => v + 1)} />}
                        </section>
                    )}
                </>
            )}

            <footer className="fta-fin-footer">
                <ShieldCheck size={16} />

                First Tech Academy · Institutional Financial Services
            </footer>
            </div>
        </div>
    );
}
