import { useEffect, useState } from "react";
import {
    Landmark, CreditCard, Wallet, GraduationCap,
    Handshake, Receipt, Search, RefreshCw,
    ChevronLeft, ChevronRight, X, Eye,
} from "lucide-react";

import { financeRequest } from "../finance/financeApi";
import "./director-records.css";

const SECTIONS = [
    {
        id: "academic",
        title: "Academic payments",
        icon: CreditCard,
        endpoint: "director/payments/",
        params: { programme: "ACADEMIC" },
    },
    {
        id: "professional",
        title: "Professional payments",
        icon: CreditCard,
        endpoint: "director/payments/",
        params: { programme: "PROFESSIONAL" },
    },
    {
        id: "academy",
        title: "Academy earnings",
        icon: Landmark,
        endpoint: "director/earnings/",
        params: { kind: "ACADEMY" },
    },
    {
        id: "teachers",
        title: "Teacher earnings",
        icon: GraduationCap,
        endpoint: "director/earnings/",
        params: { kind: "TEACHER" },
    },
    {
        id: "partners",
        title: "Partner earnings",
        icon: Handshake,
        endpoint: "director/earnings/",
        params: { kind: "REFERRAL" },
    },
    {
        id: "entitlements",
        title: "Term entitlements",
        icon: Wallet,
        endpoint: "director/term-entitlements/",
        params: {},
    },
    {
        id: "ledger",
        title: "Financial ledger",
        icon: Receipt,
        endpoint: "director/ledger/",
        params: {},
    },
];

function money(value, currency) {
    if (value === null || value === undefined) return "—";

    const number = Number(value);

    if (!Number.isFinite(number)) return String(value);

    return new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency: currency || "NGN",
    }).format(number);
}

function date(value) {
    if (!value) return "—";
    return new Date(value).toLocaleString("en-GB", {
        timeZone: "Africa/Lagos",
    });
}

function person(user) {
    return user?.name || user?.email || "—";
}

function label(value) {
    return String(value || "—").replaceAll("_", " ");
}

function Person({ user }) {
    return (
        <div className="dr-person">
            <strong>{person(user)}</strong>
            <small>{user?.email || ""}</small>
        </div>
    );
}

function Detail({ title, value }) {
    return (
        <div className="dr-detail">
            <span>{title}</span>
            <strong>{value ?? "—"}</strong>
        </div>
    );
}

function RecordDetails({ record, section, onClose }) {

    const payment = ["academic", "professional"].includes(section);

    useEffect(() => {
        const handler = event => {
            if (event.key === "Escape") onClose();
        };

        window.addEventListener("keydown", handler);

        return () => window.removeEventListener("keydown", handler);
    }, [onClose]);

    return (
        <div className="dr-overlay" onClick={onClose}>
            <section
                className="dr-drawer"
                role="dialog"
                aria-modal="true"
                aria-label="Financial record details"
                onClick={event => event.stopPropagation()}
            >
                <header className="dr-drawer-header">
                    <div>
                        <small>OFFICE OF THE DIRECTOR</small>
                        <h2>Financial record</h2>
                    </div>

                    <button
                        autoFocus
                        className="dr-icon-button"
                        onClick={onClose}
                        aria-label="Close details"
                    >
                        <X size={22} />
                    </button>
                </header>

                <div className="dr-amount">
                    <span>Recorded amount</span>
                    <strong>
                        {money(record.amount, record.currency)}
                    </strong>
                    <small>
                        {label(record.status || record.bucket)}
                        {" · "}
                        {record.environment}
                    </small>
                </div>

                <h3>Record information</h3>

                <Detail title="Reference" value={record.reference || record.id} />
                <Detail title="Currency" value={record.currency} />
                <Detail title="Environment" value={record.environment} />
                <Detail title="Created" value={date(record.created_at)} />

                {record.student && (
                    <>
                        <h3>Student information</h3>
                        <Detail title="Student" value={person(record.student)} />
                        <Detail title="Email" value={record.student.email} />
                        <Detail title="Student ID" value={record.student.id} />
                    </>
                )}

                {payment && (
                    <>
                        <h3>Tuition and payment</h3>

                        <Detail title="Programme" value={record.programme_name} />
                        <Detail title="Learning mode" value={label(record.learning_mode)} />

                        <Detail
                            title="Quoted tuition"
                            value={money(record.tuition_amount, record.currency)}
                        />

                        <Detail
                            title="Invoice amount"
                            value={money(record.invoice_amount, record.currency)}
                        />

                        <Detail title="Payment plan" value={label(record.payment_plan)} />
                        <Detail title="Installment" value={record.installment} />
                        <Detail title="Invoice status" value={label(record.invoice_status)} />
                        <Detail title="Invoice reference" value={record.invoice_reference} />
                        <Detail title="Payment provider" value={record.provider} />
                        <Detail title="Provider reference" value={record.provider_reference} />
                        <Detail title="Verified at" value={date(record.verified_at)} />

                        <h3>Revenue distribution</h3>

                        {record.allocation ? (
                            <>
                                {[
                                    ["Gross revenue", "gross"],
                                    ["Processing fee", "processing_fee"],
                                    ["Distributable revenue", "distributable"],
                                    ["Academy allocation", "academy"],
                                    ["Teacher allocation", "teacher"],
                                    ["Referral allocation", "referral"],
                                ].map(([title, key]) => (
                                    <Detail
                                        key={key}
                                        title={title}
                                        value={money(
                                            record.allocation[key],
                                            record.currency
                                        )}
                                    />
                                ))}
                            </>
                        ) : (
                            <div className="dr-notice">
                                No revenue allocation is attached
                                to this payment record.
                            </div>
                        )}
                    </>
                )}

                {record.beneficiary && (
                    <>
                        <h3>Beneficiary</h3>
                        <Detail title="Name" value={person(record.beneficiary)} />
                        <Detail title="Email" value={record.beneficiary.email} />
                    </>
                )}

                {record.teacher && (
                    <>
                        <h3>Teaching entitlement</h3>
                        <Detail title="Teacher" value={person(record.teacher)} />
                        <Detail title="Form" value={record.form} />
                        <Detail title="Term" value={record.term} />
                        <Detail title="Appointment ID" value={record.appointment_id} />
                        <Detail title="Fulfilled at" value={date(record.fulfilled_at)} />
                    </>
                )}

                {record.owner && (
                    <Detail title="Wallet owner" value={person(record.owner)} />
                )}

                {record.wallet_kind && (
                    <Detail title="Wallet type" value={record.wallet_kind} />
                )}

                {record.description && (
                    <Detail title="Description" value={record.description} />
                )}

                {record.source_reference && (
                    <Detail title="Source reference" value={record.source_reference} />
                )}

                {record.allocation_reference && (
                    <Detail title="Allocation reference" value={record.allocation_reference} />
                )}

                {"released_at" in record && (
                    <Detail title="Released at" value={date(record.released_at)} />
                )}

                {"release_after" in record && (
                    <Detail title="Release after" value={date(record.release_after)} />
                )}

                <p className="dr-footnote">
                    This financial record is read-only.
                </p>
            </section>
        </div>
    );
}

export default function DirectorFinancialRecords() {

    const [section, setSection] = useState("academic");
    const [currency, setCurrency] = useState("ALL");
    const [environment, setEnvironment] = useState("LIVE");
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [revision, setRevision] = useState(0);
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selected, setSelected] = useState(null);

    const current = SECTIONS.find(item => item.id === section);

    const isPayment = ["academic", "professional"].includes(section);

    const searchable = !["ledger", "entitlements"].includes(section);

    const supportsLegacy = isPayment || section === "entitlements";

    useEffect(() => {
        const controller = new AbortController();

        setLoading(true);
        setError("");
        setData(null);

        const query = new URLSearchParams({
            ...current.params,
            currency,
            environment,
            page: String(page),
            page_size: "25",
        });

        if (searchable && search) query.set("search", search);

        financeRequest(
            `${current.endpoint}?${query.toString()}`,
            { signal: controller.signal }
        )
            .then(result => {
                if (!controller.signal.aborted) {
                    if (!Array.isArray(result.results)) {
                        throw new Error("Invalid financial records response.");
                    }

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

    }, [section, currency, environment, search, page, revision]);

    function changeSection(id) {
        setSection(id);
        setPage(1);
        setSearch("");
        setSearchInput("");
        setSelected(null);

        if (environment === "LEGACY") {
            setEnvironment("ALL");
        }
    }

    return (
        <section className="dr-workspace">

            <header className="dr-heading">
                <div>
                    <span className="dr-eyebrow">
                        FINANCIAL ADMINISTRATION
                    </span>
                    <h2>Institutional financial records</h2>
                    <p>
                        Trace individual payments, earnings,
                        entitlements and ledger movements.
                    </p>
                </div>

                <button
                    className="dr-button"
                    onClick={() => setRevision(v => v + 1)}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </header>

            <nav className="dr-navigation">
                {SECTIONS.map(item => {
                    const Icon = item.icon;

                    return (
                        <button
                            key={item.id}
                            className={section === item.id ? "active" : ""}
                            onClick={() => changeSection(item.id)}
                        >
                            <Icon size={18} />
                            {item.title}
                        </button>
                    );
                })}
            </nav>

            <div className="dr-filters">

                <label>
                    Currency
                    <select
                        value={currency}
                        onChange={e => {
                            setCurrency(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="ALL">All currencies</option>
                        <option value="NGN">NGN — Nigerian Naira</option>
                        <option value="USD">USD — US Dollar</option>
                    </select>
                </label>

                <label>
                    Environment
                    <select
                        value={environment}
                        onChange={e => {
                            setEnvironment(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="LIVE">Live records</option>
                        <option value="TEST">Test records</option>
                        {supportsLegacy && (
                            <option value="LEGACY">Historical records</option>
                        )}
                        <option value="ALL">All environments</option>
                    </select>
                </label>

                {searchable && (
                    <form
                        className="dr-search"
                        onSubmit={e => {
                            e.preventDefault();
                            setSearch(searchInput.trim());
                            setPage(1);
                        }}
                    >
                        <label>
                            Search records
                            <input
                                value={searchInput}
                                onChange={e => setSearchInput(e.target.value)}
                                placeholder="Name, email or reference"
                            />
                        </label>

                        <button className="dr-button" type="submit">
                            <Search size={17} />
                            Search
                        </button>
                    </form>
                )}

            </div>

            {environment !== "LIVE" && (
                <div className="dr-notice">
                    You are viewing records outside the live-only
                    environment. These may include test or historical
                    transactions and must not be treated as available funds.
                </div>
            )}

            <div className="dr-table-card">

                <div className="dr-table-heading">
                    <h3>{current.title}</h3>
                    <span>{data ? `${data.count} records` : ""}</span>
                </div>

                {loading ? (
                    <div className="dr-empty">Loading financial records…</div>
                ) : error ? (
                    <div className="dr-empty" role="alert">
                        <strong>Unable to load records</strong>
                        <p>{error}</p>
                        <button
                            className="dr-button"
                            onClick={() => setRevision(v => v + 1)}
                        >
                            Retry
                        </button>
                    </div>
                ) : !data?.results.length ? (
                    <div className="dr-empty">
                        <Receipt size={32} />
                        <strong>No financial records found</strong>
                        <p>Try another currency or environment.</p>
                    </div>
                ) : (
                    <>
                        <div className="dr-table-scroll">
                            <table>
                                <thead>
                                    <tr>
                                        <th>
                                            {isPayment ? "Student" :
                                             section === "ledger" ? "Wallet owner" :
                                             "Beneficiary"}
                                        </th>
                                        <th>
                                            {isPayment ? "Programme" :
                                             section === "ledger" ? "Wallet / bucket" :
                                             "Originating student"}
                                        </th>
                                        <th>Amount</th>
                                        <th>Status</th>
                                        <th>Environment</th>
                                        <th>Date</th>
                                        <th>Details</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {data.results.map(record => (
                                        <tr key={record.reference || record.id}>
                                            <td>
                                                <Person user={
                                                    isPayment
                                                        ? record.student
                                                        : record.beneficiary ||
                                                          record.teacher ||
                                                          record.owner
                                                } />
                                            </td>

                                            <td>
                                                {isPayment
                                                    ? record.programme_name
                                                    : section === "ledger"
                                                        ? `${record.wallet_kind} / ${record.bucket}`
                                                        : person(record.student)}

                                                {record.form && (
                                                    <small className="dr-subtext">
                                                        {record.form} · Term {record.term}
                                                    </small>
                                                )}
                                            </td>

                                            <td className="dr-money">
                                                {money(record.amount, record.currency)}
                                            </td>

                                            <td>
                                                <span className="dr-status">
                                                    {label(record.status || record.bucket)}
                                                </span>
                                            </td>

                                            <td>{record.environment}</td>

                                            <td>{date(record.created_at)}</td>

                                            <td>
                                                <button
                                                    className="dr-view"
                                                    onClick={() => setSelected(record)}
                                                >
                                                    <Eye size={16} />
                                                    View
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <footer className="dr-pagination">
                            <span>
                                Page {data.page} of {data.pages}
                            </span>

                            <div>
                                <button
                                    className="dr-button"
                                    disabled={data.page <= 1}
                                    onClick={() => setPage(data.page - 1)}
                                >
                                    <ChevronLeft size={16} />
                                    Previous
                                </button>

                                <button
                                    className="dr-button"
                                    disabled={data.page >= data.pages}
                                    onClick={() => setPage(data.page + 1)}
                                >
                                    Next
                                    <ChevronRight size={16} />
                                </button>
                            </div>
                        </footer>
                    </>
                )}
            </div>

            {selected && (
                <RecordDetails
                    record={selected}
                    section={section}
                    onClose={() => setSelected(null)}
                />
            )}

        </section>
    );
}
