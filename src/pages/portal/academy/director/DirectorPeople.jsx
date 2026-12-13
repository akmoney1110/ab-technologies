import { useState, useEffect } from "react";
import {
  Users, GraduationCap, Search, RefreshCw,
  ArrowLeft, UserRound, ChevronLeft, ChevronRight,
  BookOpen, Wallet, ShieldCheck
} from "lucide-react";

import { financeRequest } from "../finance/financeApi";
import "./director-people.css";

const readable = value =>
  String(value ?? "—").replaceAll("_", " ");

function label(value) {
  return readable(value)
    .replace(/\b\w/g, letter => letter.toUpperCase());
}

function display(value) {
  if (value === null || value === undefined) return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "object") {
    return value.name || value.email || JSON.stringify(value);
  }
  return readable(value);
}

function RecordFields({ record }) {
  if (!record) return null;

  return (
    <div className="dpeople-fields">
      {Object.entries(record)
        .filter(([, value]) => !Array.isArray(value))
        .map(([key, value]) => (
          <div key={key}>
            <small>{label(key)}</small>
            <strong>{display(value)}</strong>
          </div>
        ))}
    </div>
  );
}

function RecordSection({ title, records, Icon = BookOpen }) {
  if (!Array.isArray(records)) return null;

  return (
    <section className="dpeople-panel">
      <div className="dpeople-heading">
        <h2><Icon size={20}/> {title}</h2>
        <span>{records.length} records shown</span>
      </div>

      {!records.length ? (
        <p className="dpeople-empty">No records available.</p>
      ) : (
        records.map((record, index) => (
          <article
            className="dpeople-record"
            key={`${record.id || record.reference || index}-${index}`}
          >
            <h3>
              {record.form ||
               record.course ||
               record.programme_name ||
               record.student?.name ||
               record.description ||
               record.reference ||
               `Record ${index + 1}`}
            </h3>

            <RecordFields record={record}/>
          </article>
        ))
      )}
    </section>
  );
}

export default function DirectorPeople({ role = "STUDENT" }) {
  const teacher = role === "TEACHER";

  const [records, setRecords] = useState(null);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("ALL");
  const [page, setPage] = useState(1);
  const [revision, refresh] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 450);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");
    setRecords(null);

    const params = new URLSearchParams({
      role,
      status,
      search: query,
      page: String(page),
      page_size: "25"
    });

    financeRequest(
      `director/people/?${params}`,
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

  }, [role, status, query, page, revision]);

  async function openProfile(id) {
    setLoading(true);
    setError("");

    try {
      const data = await financeRequest(
        `director/${teacher ? "teachers" : "students"}/${id}/`
      );

      setSelected(data);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const person =
    selected?.teacher ||
    selected?.student ||
    selected?.profile ||
    selected?.user ||
    selected;

  const sections = selected
    ? Object.entries(selected).filter(
        ([, value]) => Array.isArray(value)
      )
    : [];

  return (
    <div className="dpeople">

      <section className="dpeople-hero">
        <div>
          <small>OFFICE OF THE DIRECTOR</small>
          <h1>
            {teacher ? "Faculty administration" : "Student administration"}
          </h1>
          <p>
            {teacher
              ? "Teaching appointments, faculty performance and financial records."
              : "Institutional student records, academic progression and payment history."}
          </p>
        </div>

        {teacher
          ? <GraduationCap size={64} strokeWidth={1.2}/>
          : <Users size={64} strokeWidth={1.2}/>}
      </section>

      {error && (
        <div className="dpeople-error" role="alert">
          {error}
        </div>
      )}

      {!selected && (
        <section className="dpeople-panel">

          <div className="dpeople-heading">
            <div>
              <h2>{teacher ? "Teacher directory" : "Student directory"}</h2>
              <p>{records?.count ?? "—"} registered accounts</p>
            </div>

            <button
              disabled={loading}
              onClick={() => refresh(value => value + 1)}
            >
              <RefreshCw size={16}/> Refresh
            </button>
          </div>

          <div className="dpeople-filters">
            <label>
              <Search size={18}/>
              <input
                value={search}
                placeholder="Search name or email"
                onChange={e => setSearch(e.target.value)}
              />
            </label>

            <select
              value={status}
              onChange={e => {
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              <option value="ALL">All accounts</option>
              <option value="ACTIVE">Active accounts</option>
              <option value="INACTIVE">Inactive accounts</option>
            </select>
          </div>

          {loading ? (
            <p>Loading institutional records…</p>
          ) : (
            <div className="dpeople-table">
              <table>
                <thead>
                  <tr>
                    <th>Account holder</th>
                    <th>Email address</th>
                    <th>Account status</th>
                    <th>Verification</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {records?.results?.map(row => {
                    const user = row.user || row.profile || row;

                    return (
                      <tr key={user.id}>
                        <td>
                          <div className="dpeople-name">
                            <span className="dpeople-avatar">
                              <UserRound size={20}/>
                            </span>

                            <div>
                              <strong>{user.name || user.full_name || user.email}</strong>
                              <small>ID: {user.id}</small>
                            </div>
                          </div>
                        </td>

                        <td>{user.email}</td>

                        <td>
                          <span className={
                            user.is_active
                              ? "dpeople-active"
                              : "dpeople-inactive"
                          }>
                            {user.is_active ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td>
                          {user.email_verified
                            ? "Verified"
                            : "Not verified"}
                        </td>

                        <td>
                          <button
                            disabled={loading}
                            onClick={() => openProfile(user.id)}
                          >
                            View profile
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {records?.results?.length === 0 && (
                <p className="dpeople-empty">
                  No matching accounts.
                </p>
              )}
            </div>
          )}

          <div className="dpeople-pagination">
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage(p => p - 1)}
            >
              <ChevronLeft size={16}/> Previous
            </button>

            <span>
              Page {records?.page ?? page} of {records?.pages ?? "—"}
            </span>

            <button
              disabled={!records || page >= records.pages || loading}
              onClick={() => setPage(p => p + 1)}
            >
              Next <ChevronRight size={16}/>
            </button>
          </div>
        </section>
      )}

      {selected && (
        <>
          <div>
            <button onClick={() => setSelected(null)}>
              <ArrowLeft size={17}/> Back to directory
            </button>
          </div>

          <section className="dpeople-panel">
            <div className="dpeople-profile">
              <span className="dpeople-profile-avatar">
                <UserRound size={40}/>
              </span>

              <div>
                <small>OFFICIAL INSTITUTIONAL PROFILE</small>
                <h2>{person.name || person.full_name || person.email}</h2>
                <p>{person.email}</p>
              </div>

              <ShieldCheck size={28}/>
            </div>

            <RecordFields record={person}/>

            {selected.student_count !== undefined && (
              <div className="dpeople-stat">
                <small>Currently assigned students</small>
                <strong>{selected.student_count}</strong>
              </div>
            )}
          </section>

          {sections.map(([key, records]) => (
            <RecordSection
              key={key}
              title={label(key)}
              records={records}
              Icon={
                /payment|earning|entitlement|wallet/i.test(key)
                  ? Wallet
                  : /student|teacher/i.test(key)
                    ? Users
                    : BookOpen
              }
            />
          ))}

          {Object.entries(selected)
            .filter(([key, value]) =>
              /counts|summary/i.test(key) &&
              value &&
              typeof value === "object" &&
              !Array.isArray(value)
            )
            .map(([key, value]) => (
              <section className="dpeople-panel" key={key}>
                <h2>{label(key)}</h2>
                <RecordFields record={value}/>
              </section>
            ))}
        </>
      )}

      <p className="dpeople-footnote">
        Institutional records are retrieved directly from the
        academy backend. Financial records and historical
        teaching assignments are preserved.
      </p>
    </div>
  );
}
