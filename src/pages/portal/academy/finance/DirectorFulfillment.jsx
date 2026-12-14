import { useEffect, useState } from "react";
import { financeRequest } from "./financeApi";

function money(amount, currency) {
    if (!["NGN", "USD"].includes(currency)) return "Currency unavailable";
    return new Intl.NumberFormat("en", {
        style: "currency",
        currency
    }).format(Number(amount));
}

export default function DirectorFulfillment() {
    const [data, setData] = useState(null);
    const [error, setError] = useState("");
    const [revision, setRevision] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;
        setLoading(true);
        setError("");

        financeRequest("director/fulfillment/")
            .then(result => {
                if (active) setData(result);
            })
            .catch(err => {
                if (active) setError(err.message);
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => { active = false; };
    }, [revision]);

    return (
        <section className="fta-fin-panel fta-withdrawal">
            <div className="fta-fin-panel-heading">
                <h2>Automatic teacher commission release</h2>
                <span className="fta-fin-status">14-day policy</span>
            </div>

            <p>
                Funded academic and professional teacher commissions
                become eligible for automatic release after 14 days.
                Use Financial Control to suspend or restore payments.
            </p>

            <button
                disabled={loading}
                onClick={() => setRevision(v => v + 1)}
            >
                Refresh pending commissions
            </button>

            {error && <p role="alert">{error}</p>}
            {loading && <p>Loading pending commissions...</p>}

            {!loading && !error && data &&
                ["academic", "professional"].map(kind => (
                    <section key={kind}>
                        <h3>
                            {kind === "academic"
                                ? "Academic commissions"
                                : "Professional commissions"}
                            {" "}({data[kind + "_count"]})
                        </h3>

                        {(data[kind] || []).map(row => (
                            <article
                                className="fta-withdrawal-row"
                                key={row.id}
                            >
                                <div>
                                    <strong>
                                        {row.title}
                                        {row.term ? ` · Term ${row.term}` : ""}
                                    </strong>
                                    <p>{row.teacher}</p>
                                    <p>{money(row.amount, row.currency)}</p>
                                    <small>Pending automatic release</small>
                                </div>
                            </article>
                        ))}

                        {!data[kind]?.length &&
                            <p>No pending commissions.</p>}
                    </section>
                ))
            }
        </section>
    );
}
