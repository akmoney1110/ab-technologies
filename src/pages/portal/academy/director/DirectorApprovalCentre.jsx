import DirectorApplicantPDF from "./DirectorApplicantPDF";
import { useState, useEffect } from "react";
import {
  ShieldCheck, GraduationCap, Handshake,
  Search, RefreshCw, ArrowLeft, CheckCircle2,
  FileText, Users, Wallet, History, X
} from "lucide-react";

import { financeRequest } from "../finance/financeApi";
import "./director-approval.css";

const tabs = [
  { id: "recruitment", label: "Teacher recruitment", Icon: GraduationCap },
  { id: "partners", label: "Referral partners", Icon: Handshake },
  { id: "decisions", label: "Decision history", Icon: History },
];

const readable = value =>
  String(value ?? "—").replaceAll("_", " ");

const date = value =>
  value ? new Date(value).toLocaleString() : "—";

function Status({ value }) {
  return (
    <span className={`dac-status dac-${String(value).toLowerCase()}`}>
      {readable(value)}
    </span>
  );
}

function Fields({ items }) {
  return (
    <div className="dac-fields">
      {items.map(([label, value]) => (
        <div key={label}>
          <small>{label}</small>
          <strong>{value ?? "—"}</strong>
        </div>
      ))}
    </div>
  );
}

export default function DirectorApprovalCentre() {
  const [tab, setTab] = useState("recruitment");
  const [records, setRecords] = useState(null);
  const [selected, setSelected] = useState(null);
  const [students, setStudents] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const [revision, refresh] = useState(0);
  const [loading, setLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [decision, setDecision] = useState("");
  const [reason, setReason] = useState("");
  const [pin, setPin] = useState("");
  const [interview, setInterview] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const teacher = tab === "recruitment";
  const partner = tab === "partners";

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");
    setRecords(null);

    const query = new URLSearchParams({
      page: String(page),
      page_size: "25",
      search,
      status: filter,
    });

    financeRequest(
      `director/${tab}/?${query}`,
      { signal: controller.signal }
    )
      .then(data => {
        if (!controller.signal.aborted) setRecords(data);
      })
      .catch(err => {
        if (!controller.signal.aborted) setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [tab, search, filter, page, revision]);

  function changeTab(value) {
    setTab(value);
    setSelected(null);
    setStudents(null);
    setSearch("");
    setFilter("");
    setPage(1);
    setError("");
    setNotice("");
    closeDecision();
  }

  function closeDecision() {
    setDecision("");
    setReason("");
    setPin("");
    setInterview("");
  }

  async function openRecord(id) {
    setDetailLoading(true);
    setError("");
    setStudents(null);
    setSelected(null);

    try {
      const data = await financeRequest(
        `director/${tab}/${id}/`
      );

      setSelected(data);

      if (partner) {
        const roster = await financeRequest(
          `director/partners/${id}/students/?page_size=25`
        );
        setStudents(roster);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setDetailLoading(false);
    }
  }

  function beginDecision(action) {
    closeDecision();
    setError("");
    setNotice("");
    setDecision(action);
  }

  async function submitDecision(event) {
    event.preventDefault();

    if (!selected || submitting) return;

    setSubmitting(true);
    setError("");
    setNotice("");

    try {
      const payload = {
        action: decision,
        reason: reason.trim(),
        pin,
      };

      if (decision === "INTERVIEW") {
        const dt = new Date(interview);

        if (Number.isNaN(dt.getTime())) {
          throw new Error("Select a valid interview date.");
        }

        payload.interview_at = dt.toISOString();
      }

      const result = await financeRequest(
        `director/${tab}/${selected.id}/decision/`,
        {
          method: "POST",
          body: JSON.stringify(payload),
        }
      );

      setSelected(result);
      setNotice(
        `Decision recorded successfully: ${readable(result.status)}`
      );

      closeDecision();
      refresh(value => value + 1);

    } catch (err) {
      setError(err.message);
      setPin("");
    } finally {
      setSubmitting(false);
    }
  }

  const actions = [];

  if (selected && teacher && selected.verified) {
    const status = selected.status;
    const qualified = selected.qualification?.eligible;

    if (status === "PENDING") {
      actions.push(["SHORTLIST", "Shortlist applicant"]);
    }

    if (
      qualified &&
      ["QUALIFIED", "INTERVIEW"].includes(status)
    ) {
      actions.push(["INTERVIEW", "Schedule interview"]);
      actions.push(["APPROVE", "Approve teacher"]);
    }

    if (
      ["PENDING", "SHORTLISTED", "QUALIFIED",
       "NOT_QUALIFIED", "INTERVIEW"].includes(status)
      && !selected.qualification?.pending
    ) {
      actions.push(["REJECT", "Reject application"]);
    }
  }

  if (selected && partner) {
    if (
      selected.status === "PENDING" &&
      selected.email_verified &&
      selected.account_active
    ) {
      actions.push(["APPROVE", "Approve partnership"]);
    }

    if (selected.status === "ACTIVE") {
      actions.push(["SUSPEND", "Suspend partnership"]);
    }
  }

  return (
    <div className="dac">
      <section className="dac-hero">
        <div>
          <small>OFFICE OF THE DIRECTOR</small>
          <h1>Approval & Authorization Centre</h1>
          <p>
            Institutional decisions, faculty recruitment
            and partnership administration.
          </p>
        </div>
        <ShieldCheck size={64} strokeWidth={1.2} />
      </section>

      <div className="dac-tabs">
        {tabs.map(({ id, label, Icon }) => (
          <button
            key={id}
            disabled={submitting || detailLoading}
            className={tab === id ? "dac-active" : ""}
            onClick={() => changeTab(id)}
          >
            <Icon size={19} /> {label}
          </button>
        ))}
      </div>

      {error && (
        <div role="alert" className="dac-error">{error}</div>
      )}

      {notice && (
        <div role="status" className="dac-success">
          <CheckCircle2 size={18} /> {notice}
        </div>
      )}

      {detailLoading && <p>Loading institutional record…</p>}

      {!selected && !detailLoading && (
        <section className="dac-panel">
          <div className="dac-heading">
            <div>
              <h2>{tabs.find(t => t.id === tab)?.label}</h2>
              <p>{records?.count ?? "—"} institutional records</p>
            </div>

            <button onClick={() => refresh(v => v + 1)}>
              <RefreshCw size={16} /> Refresh
            </button>
          </div>

          {tab !== "decisions" && (
            <div className="dac-filters">
              <label>
                <Search size={18} />
                <input
                  placeholder="Search name, email or reference"
                  value={search}
                  onChange={e => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                />
              </label>

              <select
                value={filter}
                onChange={e => {
                  setFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All statuses</option>

                {(teacher
                  ? [
                      "UNVERIFIED", "PENDING", "SHORTLISTED",
                      "ASSESSMENT", "QUALIFIED", "NOT_QUALIFIED",
                      "INTERVIEW", "APPROVED", "REJECTED"
                    ]
                  : ["PENDING", "ACTIVE", "SUSPENDED", "CLOSED"]
                ).map(status => (
                  <option key={status} value={status}>
                    {readable(status)}
                  </option>
                ))}
              </select>
            </div>
          )}

          {loading ? <p>Loading records…</p> : (
            <div className="dac-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>{tab === "decisions" ? "Administrator" : "Name"}</th>
                    <th>{tab === "decisions" ? "Decision" : "Email"}</th>
                    <th>{tab === "decisions" ? "Category" : "Status"}</th>
                    <th>Date</th>
                    {tab !== "decisions" && <th>Action</th>}
                  </tr>
                </thead>

                <tbody>
                  {records?.results?.map(row => (
                    <tr key={row.id}>
                      <td>
                        {teacher ? row.name :
                          partner ? row.user?.name :
                          row.administrator?.name}
                      </td>

                      <td>
                        {teacher ? row.email :
                          partner ? row.user?.email :
                          row.decision}
                      </td>

                      <td>
                        {tab === "decisions"
                          ? readable(row.category)
                          : <Status value={row.status} />}
                      </td>

                      <td>{date(row.created_at)}</td>

                      {tab !== "decisions" && (
                        <td>
                          <button onClick={() => openRecord(row.id)}>
                            Review
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>

              {records?.results?.length === 0 && (
                <p className="dac-empty">No matching records.</p>
              )}
            </div>
          )}

          <div className="dac-pagination">
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage(p => p - 1)}
            >
              Previous
            </button>

            <span>Page {records?.page ?? page} of {records?.pages ?? "—"}</span>

            <button
              disabled={!records || page >= records.pages || loading}
              onClick={() => setPage(p => p + 1)}
            >
              Next
            </button>
          </div>
        </section>
      )}

      {selected && (
        <>
          <button
            disabled={submitting}
            onClick={() => {
              setSelected(null);
              closeDecision();
              setError("");
            }}
          >
            <ArrowLeft size={17} /> Back to directory
          </button>

          <section className="dac-panel">
            <div className="dac-heading">
              <div>
                <small>INSTITUTIONAL RECORD #{selected.id}</small>
                <h2>{teacher ? selected.name : selected.user?.name}</h2>
              </div>
              <Status value={selected.status} />
            </div>

            <Fields items={[
              ["Email", teacher ? selected.email : selected.user?.email],
              ["Email verification",
                (teacher ? selected.verified : selected.email_verified)
                  ? "Verified" : "Not verified"],
              ["Registered", date(selected.created_at)],
              ...(teacher ? [
                ["Phone", selected.phone],
                ["Country", selected.country],
                ["Division", readable(selected.division)],
                ["Interview", date(selected.interview_at)],
                ["Teacher account", selected.teacher_id],
              ] : [
                ["Referral code", selected.code],
                ["Total referrals", selected.total_referrals],
                ["Eligible referrals", selected.eligible_referrals],
                ["Approved by", selected.approved_by?.name],
                ["Approved at", date(selected.approved_at)],
              ])
            ]} />

            <div className="dac-actions">
              {actions.map(([action, label]) => (
                <button
                  key={action}
                  disabled={submitting}
                  className={
                    ["REJECT", "SUSPEND"].includes(action)
                      ? "dac-danger" : "dac-primary"
                  }
                  onClick={() => beginDecision(action)}
                >
                  {label}
                </button>
              ))}
            </div>

            {!actions.length && (
              <p>No administrative decision is currently available.</p>
            )}
          </section>

          {teacher && (
            <>
              <section className="dac-panel">
                <h2><FileText size={20} /> Professional background</h2>

                <Fields items={[
                  ["Expertise", selected.expertise],
                  ["Qualifications", selected.qualifications],
                  ["Experience", selected.experience],
                  ["Previous decision", selected.decision],
                  ["CV", selected.has_cv ? "Available" : "Unavailable"],
                ]} />

                <h3>Preferred teaching areas</h3>

                {selected.teaching_preferences?.map((item, i) => (
                  <div className="dac-record" key={i}>
                    {item.programme === "ACADEMIC"
                      ? `${item.level_name} — Term ${item.term_number}`
                      : item.course_title}
                  </div>
                ))}
              </section>

              {/* FTA_DIRECTOR_APPLICANT_PDF_V1 */}

              <DirectorApplicantPDF
                key={selected.id}
                applicationId={selected.id}
                available={selected.has_cv}
              />

              <section className="dac-panel">
                <h2><GraduationCap size={20} /> Faculty qualification</h2>

                <Fields items={[
                  ["General assessment",
                    selected.qualification?.general_passed
                      ? "Passed" : "Not passed"],
                  ["Outstanding assessments",
                    selected.qualification?.pending ? "Yes" : "No"],
                  ["Approval eligibility",
                    selected.qualification?.eligible
                      ? "Eligible" : "Not eligible"],
                ]} />

                <h3>Qualified teaching areas</h3>

                {selected.qualification?.qualified_areas?.map(area => (
                  <div className="dac-record" key={area.assessment_id}>
                    <CheckCircle2 size={17} /> {area.title}
                  </div>
                ))}

                {!selected.qualification?.qualified_areas?.length && (
                  <p>No qualified teaching areas recorded.</p>
                )}
              </section>

              <section className="dac-panel">
                <h2><History size={20} /> Recruitment history</h2>

                {selected.history?.map(event => (
                  <div className="dac-record" key={event.id}>
                    <Status value={event.status} />
                    <div>
                      <strong>{event.actor?.name || "System"}</strong>
                      <p>{event.note}</p>
                      <small>{date(event.created_at)}</small>
                    </div>
                  </div>
                ))}
              </section>
            </>
          )}

          {partner && (
            <>
              <section className="dac-panel">
                <h2><Wallet size={20} /> Partner wallets</h2>

                <div className="dac-wallets">
                  {selected.wallets?.map(wallet => (
                    <article key={wallet.id}>
                      <small>{wallet.environment} ENVIRONMENT</small>
                      <h3>{wallet.currency} wallet</h3>

                      <Fields items={[
                        ["Available", wallet.available],
                        ["Pending", wallet.pending],
                        ["Reserved", wallet.reserved],
                        ["Withdrawn", wallet.withdrawn],
                        ["Withdrawals",
                          wallet.withdrawals_enabled
                            ? "Enabled" : "Disabled"],
                      ]} />
                    </article>
                  ))}
                </div>
              </section>

              <section className="dac-panel">
                <h2><Users size={20} /> Referred students</h2>

                {students?.results?.map(row => (
                  <div className="dac-record" key={row.id}>
                    <div>
                      <strong>{row.student?.name}</strong>
                      <p>{row.student?.email}</p>
                      <small>{date(row.attributed_at)}</small>
                    </div>

                    <Status value={row.eligible ? "ELIGIBLE" : "EXCLUDED"} />
                  </div>
                ))}

                {students?.count === 0 && <p>No referred students.</p>}

                {students?.count > students?.results?.length && (
                  <p>Showing first {students.results.length} of {students.count} referrals.</p>
                )}
              </section>
            </>
          )}
        </>
      )}

      {decision && (
        <section className="dac-panel dac-confirm">
          <div className="dac-heading">
            <h2><ShieldCheck size={23} /> Confirm administrative decision</h2>
            <button
              disabled={submitting}
              onClick={closeDecision}
              aria-label="Cancel decision"
            >
              <X size={20} />
            </button>
          </div>

          <p>
            Action: <strong>{readable(decision)}</strong>
            {" — "}
            {teacher ? selected.name : selected.user?.name}
          </p>

          {decision === "SUSPEND" && (
            <div className="dac-error">
              Suspension disables the referral code and wallet
              withdrawals. Existing balances are not deleted.
            </div>
          )}

          <form onSubmit={submitDecision}>
            {decision === "INTERVIEW" && (
              <label>
                Interview date and time (your local timezone)
                <input
                  type="datetime-local"
                  required
                  value={interview}
                  onChange={e => setInterview(e.target.value)}
                />
              </label>
            )}

            <label>
              Official decision reason
              <textarea
                required
                minLength={10}
                maxLength={4000}
                rows={4}
                value={reason}
                onChange={e => setReason(e.target.value)}
                placeholder="Record the reason for this administrative decision."
              />
            </label>

            <label>
              Director security PIN
              <input
                type="password"
                inputMode="numeric"
                autoComplete="off"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={pin}
                onChange={e =>
                  setPin(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="Enter six-digit PIN"
              />
            </label>

            <div className="dac-actions">
              <button
                type="button"
                disabled={submitting}
                onClick={closeDecision}
              >
                Cancel
              </button>

              <button
                className="dac-primary"
                disabled={
                  submitting ||
                  pin.length !== 6 ||
                  reason.trim().length < 10
                }
                type="submit"
              >
                {submitting ? "Recording decision…" : "Confirm decision"}
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}
