import { useEffect, useState } from "react";

import {
  GraduationCap, BriefcaseBusiness,
  Search, RefreshCw, Pencil,
  ShieldCheck, Lock, X, Save,
  Wallet, Globe, CheckCircle2
} from "lucide-react";

import { financeRequest } from "../finance/financeApi";

import "./director-tuition.css";

const REGIONS = [
  { id: "NIGERIA", label: "Nigeria", currency: "NGN" },
  { id: "AFRICA", label: "Other Africa", currency: "USD" },
  { id: "GLOBAL", label: "Rest of world", currency: "USD" }
];

const money = (amount, currency) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency
  }).format(Number(amount));

const ROOT = "director/pricing/";

// Enable only after production billing verification.
const WRITE_ENABLED = false;

export default function DirectorTuition() {

  const [programme, setProgramme] = useState("academic");
  const [region, setRegion] = useState("NIGERIA");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [revision, refresh] = useState(0);

  const [editor, setEditor] = useState(null);
  const [amount, setAmount] = useState("");
  const [active, setActive] = useState(true);
  const [reason, setReason] = useState("");
  const [pin, setPin] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const currentRegion = REGIONS.find(
    item => item.id === region
  );

  useEffect(() => {

    const controller = new AbortController();

    setLoading(true);
    setError("");
    setData(null);

    financeRequest(`${ROOT}${programme}/`, {
      signal: controller.signal
    })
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

  }, [programme, revision]);

  function switchProgramme(value) {

    setProgramme(value);
    setSearch("");
    setFilter("ALL");
    setEditor(null);
    setSuccess("");

  }

  function rowsFor(record) {

    const selected = record.regions.find(
      item => item.region === region
    );

    if (!selected) return [];

    if (programme === "academic") {

      return selected.modes.map(item => ({
        mode: item.learning_mode,
        label: item.learning_mode === "SELF_PACED"
          ? "Self-Paced"
          : "Live Teacher",
        free: item.free,
        price: item.price
      }));

    }

    return [{
      mode: null,
      label: "Course tuition",
      free: false,
      price: selected.active_price ||
        selected.records?.[0] || null
    }];

  }

  const records = (data?.results || [])
    .filter(record => {

      const query = search.trim().toLowerCase();

      if (
        query &&
        !`${record.title} ${record.department || ""}`
          .toLowerCase().includes(query)
      ) return false;

      const rows = rowsFor(record);

      if (filter === "MISSING") {
        return rows.some(row => !row.free && !row.price);
      }

      if (filter === "INACTIVE") {
        return rows.some(
          row => row.price && !row.price.is_active
        );
      }

      if (filter === "READY") {
        return rows.length > 0 && rows.every(
          row => row.free || row.price?.is_active
        );
      }

      return true;

    });

  function openEditor(record, row) {

    if (row.free) return;

    setEditor({
      programme,
      objectId: programme === "academic"
        ? record.level_id
        : record.course_id,
      title: record.title,
      mode: row.mode,
      label: row.label,
      region,
      currency: currentRegion.currency,
      previous: row.price
    });

    setAmount(row.price?.amount || "");
    setActive(row.price?.is_active ?? false);
    setReason("");
    setPin("");
    setError("");
    setSuccess("");

  }

  function closeEditor() {

    if (saving) return;

    setEditor(null);
    setPin("");
    setReason("");
    setError("");

  }

  async function save(event) {

    event.preventDefault();

    if (!WRITE_ENABLED || !editor || saving) return;

    if (
      !/^\d{6}$/.test(pin) ||
      reason.trim().length < 10
    ) return;

    setSaving(true);
    setError("");

    try {

      const price = {
        region: editor.region,
        amount,
        is_active: active
      };

      if (editor.mode) {
        price.learning_mode = editor.mode;
      }

      const result = await financeRequest(
        `${ROOT}${editor.programme}/${editor.objectId}/decision/`,
        {
          method: "POST",
          body: JSON.stringify({
            action: "SET_PRICE",
            reason: reason.trim(),
            pin,
            price
          })
        }
      );

      setSuccess(
        result.message || "Tuition updated successfully."
      );

      setEditor(null);
      refresh(value => value + 1);

    } catch (err) {

      setError(err.message);

    } finally {

      setSaving(false);
      setPin("");

    }

  }

  return (

    <section className="dtu">

      <header className="dtu-hero">

        <div>
          <small>FIRST TECH ACADEMY · DIRECTOR'S OFFICE</small>
          <h1>Institutional Tuition</h1>
          <p>
            Manage academic and professional tuition
            across all admission regions.
          </p>
        </div>

        <Wallet size={52} strokeWidth={1.2}/>

      </header>

      <nav className="dtu-tabs">

        <button
          type="button"
          className={programme === "academic" ? "active" : ""}
          onClick={() => switchProgramme("academic")}
        >
          <GraduationCap size={19}/> Academic Forms
        </button>

        <button
          type="button"
          className={programme === "professional" ? "active" : ""}
          onClick={() => switchProgramme("professional")}
        >
          <BriefcaseBusiness size={19}/> Professional Courses
        </button>

      </nav>

      {!WRITE_ENABLED && (
        <div className="dtu-notice">
          <ShieldCheck size={21}/>
          Pricing inspection is enabled.
          Saving changes requires final billing verification.
        </div>
      )}

      {error && !editor && (
        <div className="dtu-error" role="alert">{error}</div>
      )}

      {success && (
        <div className="dtu-success" role="status">
          <CheckCircle2 size={18}/> {success}
        </div>
      )}

      {data && (

        <div className="dtu-metrics">

          {(programme === "academic"
            ? [
                ["Academic programmes", data.summary.forms],
                ["Pricing records", data.summary.price_records],
                ["Active prices", data.summary.active_prices]
              ]
            : [
                ["Professional courses", data.summary.courses],
                ["Configured prices", data.summary.configured_regional_prices],
                ["Pricing-ready courses", data.summary.pricing_ready_courses]
              ]
          ).map(([label, value]) => (

            <article key={label}>
              <small>{label}</small>
              <strong>{value}</strong>
            </article>

          ))}

        </div>

      )}

      <div className="dtu-toolbar">

        <label className="dtu-search">
          <Search size={18}/>
          <input
            placeholder="Search programmes..."
            value={search}
            onChange={event => setSearch(event.target.value)}
          />
        </label>

        <select
          value={region}
          onChange={event => setRegion(event.target.value)}
          aria-label="Pricing region"
        >
          {REGIONS.map(item => (
            <option key={item.id} value={item.id}>
              {item.label} — {item.currency}
            </option>
          ))}
        </select>

        <select
          value={filter}
          onChange={event => setFilter(event.target.value)}
          aria-label="Pricing status"
        >
          <option value="ALL">All programmes</option>
          <option value="READY">Active prices</option>
          <option value="MISSING">Missing prices</option>
          <option value="INACTIVE">Inactive prices</option>
        </select>

        <button
          type="button"
          onClick={() => refresh(value => value + 1)}
        >
          <RefreshCw size={17}/> Refresh
        </button>

      </div>

      <div className="dtu-heading">

        <h2>
          <Globe size={20}/> {currentRegion.label}
        </h2>

        <small>
          {records.length} programmes · {currentRegion.currency}
        </small>

      </div>

      {loading ? (

        <p className="dtu-empty">Loading tuition records...</p>

      ) : data && (

        <div className="dtu-directory">

          {!records.length && (
            <p className="dtu-empty">No matching programmes.</p>
          )}

          {records.map(record => (

            <article
              className="dtu-programme"
              key={record.level_id || record.course_id}
            >

              <header>

                <div>
                  <h3>{record.title}</h3>
                  <small>
                    {record.department || "Academic education"}
                  </small>
                </div>

                {record.status && (
                  <span className="dtu-status">
                    {record.status}
                  </span>
                )}

              </header>

              <div className="dtu-prices">

                {rowsFor(record).map(row => (

                  <div
                    className="dtu-price"
                    key={row.label}
                  >

                    <div>

                      <small>{row.label}</small>

                      <strong>
                        {row.free
                          ? "Free"
                          : row.price
                            ? money(
                                row.price.amount,
                                row.price.currency
                              )
                            : "Not configured"}
                      </strong>

                      <span className={
                        row.free || row.price?.is_active
                          ? "dtu-active"
                          : "dtu-inactive"
                      }>
                        {row.free
                          ? "Protected free tuition"
                          : row.price?.is_active
                            ? "Active"
                            : row.price
                              ? "Inactive"
                              : "Missing price"}
                      </span>

                    </div>

                    {row.free ? (

                      <Lock size={19}/>

                    ) : (

                      <button
                        type="button"
                        onClick={() => openEditor(record, row)}
                      >
                        <Pencil size={15}/>
                        {row.price ? "Edit" : "Configure"}
                      </button>

                    )}

                  </div>

                ))}

              </div>

            </article>

          ))}

        </div>

      )}

      {editor && (

        <div className="dtu-overlay">

          <section
            className="dtu-editor"
            role="dialog"
            aria-modal="true"
            aria-label="Tuition configuration"
          >

            <div className="dtu-heading">

              <h2>Configure tuition</h2>

              <button
                type="button"
                onClick={closeEditor}
                disabled={saving}
                aria-label="Close editor"
              >
                <X size={21}/>
              </button>

            </div>

            <h3>{editor.title}</h3>

            <p>
              {editor.label} · {editor.region}
            </p>

            <form onSubmit={save}>

              <label>
                Current tuition

                <strong>
                  {editor.previous
                    ? money(
                        editor.previous.amount,
                        editor.previous.currency
                      )
                    : "Not configured"}
                </strong>
              </label>

              <label>
                New tuition ({editor.currency})

                <input
                  type="number"
                  min="0.01"
                  max="9999999999.99"
                  step="0.01"
                  required
                  value={amount}
                  onChange={event => setAmount(event.target.value)}
                />
              </label>

              <label className="dtu-checkbox">

                <input
                  type="checkbox"
                  checked={active}
                  onChange={event => setActive(event.target.checked)}
                />

                Activate this tuition price

              </label>

              <div className="dtu-notice">
                <ShieldCheck size={20}/>
                Tuition changes require Director authorization
                and are recorded in the audit log.
              </div>

              <label>
                Administrative reason

                <textarea
                  rows={3}
                  minLength={10}
                  maxLength={4000}
                  required
                  value={reason}
                  onChange={event => setReason(event.target.value)}
                />
              </label>

              <label>
                Director security PIN

                <input
                  type="password"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  autoComplete="off"
                  required
                  value={pin}
                  onChange={event =>
                    setPin(
                      event.target.value.replace(/\D/g, "").slice(0, 6)
                    )
                  }
                />
              </label>

              {error && (
                <div className="dtu-error" role="alert">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="dtu-primary"
                disabled={
                  !WRITE_ENABLED ||
                  saving ||
                  pin.length !== 6 ||
                  reason.trim().length < 10
                }
              >
                <Save size={18}/>

                {!WRITE_ENABLED
                  ? "Saving temporarily disabled"
                  : saving
                    ? "Saving..."
                    : "Authorize tuition change"}

              </button>

            </form>

          </section>

        </div>

      )}

    </section>

  );

}
