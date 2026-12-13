// FTA_REMOVE_TEACHER_V1
import { useEffect, useState } from "react";

import {
  GraduationCap,
  Building2,
  BookOpen,
  Users,
  ShieldCheck,
  RefreshCw,
  ArrowRightLeft,
  History,
  X,
} from "lucide-react";

import { financeRequest } from "../finance/financeApi";

import "./director-appointments.css";

const TABS = [
  ["academic", "Academic appointments", GraduationCap],
  ["professional", "Professional assignments", BookOpen],
  ["memberships", "Institutional memberships", Building2],
  ["history", "Appointment history", History],
];

const PERMISSIONS = [
  ["can_manage_lessons", "Manage lessons"],
  ["can_host_live_classes", "Host live classrooms"],
  ["can_manage_practicals", "Manage practical exercises"],
  ["can_manage_assessments", "Manage assessments"],
  ["can_grade_submissions", "Grade submissions"],
  ["can_manage_announcements", "Post announcements"],
];

const personName = person =>
  person?.name || person?.email || "Unassigned";

const dateLabel = value =>
  value ? new Date(value).toLocaleString() : "—";

function TeacherSelect({ teachers, value, onChange }) {
  return (
    <select
      required
      value={value}
      onChange={e => onChange(e.target.value)}
    >
      <option value="">Select teacher</option>

      {teachers.map(teacher => (
        <option key={teacher.id} value={teacher.id}>
          {personName(teacher)} · #{teacher.id}
        </option>
      ))}
    </select>
  );
}

export default function DirectorAppointments() {

  const [tab, setTab] = useState("academic");
  const [options, setOptions] = useState(null);
  const [membershipOptions, setMembershipOptions] = useState(null);
  const [records, setRecords] = useState(null);
  const [page, setPage] = useState(1);
  const [revision, refresh] = useState(0);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [dialog, setDialog] = useState(null);
  const [teacherId, setTeacherId] = useState("");
  const [courseId, setCourseId] = useState("");
  const [organizationId, setOrganizationId] = useState("");
  const [permissions, setPermissions] = useState({});
  const [reason, setReason] = useState("");
  const [pin, setPin] = useState("");

  const [impact, setImpact] = useState(null);
  const [impactLoading, setImpactLoading] = useState(false);
  const [impactError, setImpactError] = useState("");

  useEffect(() => {

    const controller = new AbortController();

    setLoading(true);
    setError("");
    setRecords(null);

    async function load() {

      try {

        const endpoints = {
          academic: "director/appointments/options/",
          professional:
            `director/appointments/professional/?page=${page}`,
          memberships:
            `director/memberships/?page=${page}`,
          history:
            `director/appointments/academic/?page=${page}`,
        };

        const data = await financeRequest(
          endpoints[tab],
          { signal: controller.signal }
        );

        if (controller.signal.aborted) return;

        if (tab === "academic") {
          setOptions(data);
        } else {
          setRecords(data);
        }

      } catch (err) {

        if (!controller.signal.aborted) {
          setError(err.message);
        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }

    }

    load();

    return () => controller.abort();

  }, [tab, page, revision]);


  useEffect(() => {

    if (!dialog || dialog.action !== "REPLACE") return;

    const controller = new AbortController();

    setImpactLoading(true);
    setImpactError("");
    setImpact(null);

    financeRequest(
      `director/appointments/academic/${dialog.slot.appointment.id}/impact/`,
      { signal: controller.signal }
    )
      .then(data => {
        if (!controller.signal.aborted) {
          setImpact(data);
        }
      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setImpactError(err.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setImpactLoading(false);
        }
      });

    return () => controller.abort();

  }, [dialog]);


  function openDialog(action, slot = null) {

    setError("");
    setSuccess("");
    setTeacherId("");
    setCourseId("");
    setOrganizationId("");
    setPermissions({});
    setReason("");
    setPin("");
    setImpact(null);
    setImpactError("");

    setDialog({ action, slot });
  }


  async function openProfessional() {

    setBusy(true);
    setError("");

    try {

      const data = await financeRequest(
        "director/appointments/options/"
      );

      setOptions(data);
      openDialog("ASSIGN");

    } catch (err) {

      setError(err.message);

    } finally {

      setBusy(false);

    }
  }


  async function openMembership() {

    setBusy(true);
    setError("");

    try {

      const data = await financeRequest(
        "director/memberships/options/"
      );

      setMembershipOptions(data);
      openDialog("GRANT");

    } catch (err) {

      setError(err.message);

    } finally {

      setBusy(false);

    }
  }


  function closeDialog() {

    if (busy) return;

    setDialog(null);
    setPin("");
    setReason("");
    setImpact(null);
  }


  async function submit(e) {

    e.preventDefault();

    if (busy || !dialog) return;

    if (
      dialog.action === "REPLACE" &&
      (!impact || impactLoading || impactError)
    ) {
      return;
    }

    setBusy(true);
    setError("");
    setSuccess("");

    try {

      let endpoint;

      const payload = {
        action: dialog.action,
        teacher_id: Number(teacherId),
        reason: reason.trim(),
        pin,
      };

      if (dialog.action === "APPOINT") {

        endpoint = "director/appointments/academic/";

        payload.level_id = dialog.slot.level_id;
        payload.term = dialog.slot.term;

      } else if (dialog.action === "REPLACE") {

        endpoint =
          `director/appointments/academic/${dialog.slot.appointment.id}/replace/`;

      } else if (dialog.action === "REMOVE") {
        endpoint = `director/appointments/${dialog.slot.programme}/${dialog.slot.appointment.id}/remove/`;
        delete payload.teacher_id;
      } else if (dialog.action === "ASSIGN") {

        endpoint = "director/appointments/professional/";

        payload.course_id = Number(courseId);
        payload.permissions = permissions;

      } else if (dialog.action === "GRANT") {

        endpoint = "director/memberships/";

        payload.organization_id = Number(organizationId);

      } else {

        throw new Error("Unsupported operation.");

      }

      const result = await financeRequest(endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setSuccess(
        result.message ||
        (
          dialog.action === "REPLACE"
            ? `Replacement completed. ${result.students_after} students assigned. ${result.classrooms_updated} classrooms updated.`
            : "Administrative decision completed successfully."
        )
      );

      setDialog(null);
      setReason("");
      refresh(value => value + 1);

    } catch (err) {

      setError(err.message);

    } finally {

      setPin("");
      setBusy(false);

    }
  }


  const slots = options?.academic_slots || [];

  const forms = [
    ...new Map(
      slots.map(slot => [
        slot.level_id,
        { id: slot.level_id, name: slot.form },
      ])
    ).values()
  ];

  const teachers =
    dialog?.action === "GRANT"
      ? membershipOptions?.teachers || []
      : (options?.teachers || []).filter(
          teacher =>
            dialog?.action !== "REPLACE" ||
            teacher.id !== dialog.slot.appointment.teacher.id
        );

  return (
    <div className="dap">

      <section className="dap-hero">
        <div>
          <small>OFFICE OF THE DIRECTOR</small>
          <h1>Faculty Management Centre</h1>
          <p>
            Institutional access, teaching appointments,
            professional responsibilities and faculty continuity.
          </p>
        </div>
        <GraduationCap size={64} strokeWidth={1.2}/>
      </section>

      <nav className="dap-tabs">
        {TABS.map(([key, label, Icon]) => (
          <button
            key={key}
            disabled={busy || !!dialog}
            className={tab === key ? "dap-selected" : ""}
            onClick={() => {
              setTab(key);
              setPage(1);
              setError("");
              setSuccess("");
            }}
          >
            <Icon size={18}/>
            {label}
          </button>
        ))}
      </nav>

      {error && !dialog && (
        <div className="dap-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="dap-success" role="status">
          {success}
        </div>
      )}

      <section className="dap-panel">

        <div className="dap-heading">

          <div>
            <h2>
              {TABS.find(item => item[0] === tab)?.[1]}
            </h2>
            <p>Official institutional records</p>
          </div>

          <div className="dap-actions">

            {tab === "professional" && (
              <button
                disabled={busy}
                onClick={openProfessional}
              >
                Assign teacher
              </button>
            )}

            {tab === "memberships" && (
              <button
                disabled={busy}
                onClick={openMembership}
              >
                Grant membership
              </button>
            )}

            <button
              disabled={loading || busy}
              onClick={() => refresh(value => value + 1)}
            >
              <RefreshCw size={16}/> Refresh
            </button>

          </div>

        </div>

        {loading ? (
          <p>Loading faculty records…</p>
        ) : tab === "academic" ? (

          <>

            <div className="dap-metrics">

              <article>
                <span>Teaching positions</span>
                <strong>{slots.length}</strong>
              </article>

              <article>
                <span>Occupied positions</span>
                <strong>
                  {slots.filter(slot => !slot.vacant).length}
                </strong>
              </article>

              <article>
                <span>Vacant positions</span>
                <strong>
                  {slots.filter(slot => slot.vacant).length}
                </strong>
              </article>

            </div>

            <div className="dap-table">
              <table>

                <thead>
                  <tr>
                    <th>Academic Form</th>
                    <th>Term 1</th>
                    <th>Term 2</th>
                    <th>Term 3</th>
                  </tr>
                </thead>

                <tbody>

                  {forms.map(form => (
                    <tr key={form.id}>

                      <th>{form.name}</th>

                      {[1, 2, 3].map(term => {

                        const slot = slots.find(
                          row =>
                            row.level_id === form.id &&
                            row.term === term
                        );

                        return (
                          <td key={term}>

                            {!slot ? "Unavailable" : (
                              <div className="dap-slot">

                                <small className={
                                  slot.vacant
                                    ? "dap-vacant"
                                    : "dap-occupied"
                                }>
                                  {slot.vacant
                                    ? "VACANT"
                                    : "APPOINTED"}
                                </small>

                                <strong>
                                  {personName(
                                    slot.appointment?.teacher
                                  )}
                                </strong>

                                <button
                                  onClick={() =>
                                    openDialog(
                                      slot.vacant
                                        ? "APPOINT"
                                        : "REPLACE",
                                      slot
                                    )
                                  }
                                >
                                  {slot.vacant
                                    ? "Appoint teacher"
                                    : "Review replacement"}
                                </button>
                                {!slot.vacant && <button type="button" style={{color:'#b42318'}} onClick={()=>openDialog('REMOVE',{...slot,programme:'academic'})}>Remove teacher</button>}

                              </div>
                            )}

                          </td>
                        );
                      })}

                    </tr>
                  ))}

                </tbody>

              </table>
            </div>

          </>

        ) : (

          <>

            <div className="dap-table">

              <table>

                <thead>
                  <tr>
                    <th>Teacher</th>
                    <th>
                      {tab === "memberships"
                        ? "Institution"
                        : "Teaching area"}
                    </th>
                    <th>Status</th>
                    <th>Assigned / joined</th>
                    {tab === "history" && <th>Ended</th>}{tab === "professional" && <th>Actions</th>}
                  </tr>
                </thead>

                <tbody>

                  {records?.results?.map(record => (
                    <tr key={record.id}>

                      <td>
                        <strong>
                          {personName(record.teacher)}
                        </strong>
                        <small>{record.teacher?.email}</small>
                      </td>

                      <td>
                        {record.organization ||
                         record.course ||
                         `${record.form} · Term ${record.term}`}

                        {record.permissions && (
                          <div className="dap-permissions">
                            {PERMISSIONS.filter(
                              ([key]) => record.permissions[key]
                            ).map(([key, label]) => (
                              <span key={key}>{label}</span>
                            ))}
                          </div>
                        )}
                      </td>

                      <td>
                        <span className={
                          record.is_active
                            ? "dap-occupied"
                            : "dap-vacant"
                        }>
                          {record.is_active
                            ? "Active"
                            : "Inactive"}
                        </span>
                      </td>

                      <td>
                        {dateLabel(
                          record.assigned_at || record.joined_at
                        )}
                      </td>

                      {tab === "history" && (
                        <td>{dateLabel(record.ended_at)}</td>
                      )}
                      {tab === 'professional' && <td>{record.is_active && <button type="button" style={{color:'#b42318'}} onClick={()=>openDialog('REMOVE',{programme:'professional',form:record.course,appointment:record})}>Remove teacher</button>}</td>}

                    </tr>
                  ))}

                </tbody>

              </table>

              {records?.results?.length === 0 && (
                <p className="dap-empty">No records available.</p>
              )}

            </div>

            <div className="dap-pagination">

              <button
                disabled={page <= 1 || loading}
                onClick={() => setPage(value => value - 1)}
              >
                Previous
              </button>

              <span>
                Page {page} of {records?.pages ?? "—"}
              </span>

              <button
                disabled={
                  !records ||
                  page >= records.pages ||
                  loading
                }
                onClick={() => setPage(value => value + 1)}
              >
                Next
              </button>

            </div>

          </>

        )}

      </section>

      {dialog && (

        <div className="dap-overlay">

          <section
            className="dap-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="dap-dialog-title"
          >

            <div className="dap-heading">

              <h2 id="dap-dialog-title">
                {{
                  APPOINT: "Appoint academic teacher",
                  REPLACE: "Replace academic teacher",
                  REMOVE: "Remove teacher without replacement",
                  ASSIGN: "Assign professional course",
                  GRANT: "Grant institutional membership",
                }[dialog.action]}
              </h2>

              <button
                disabled={busy}
                aria-label="Close"
                onClick={closeDialog}
              >
                <X size={20}/>
              </button>

            </div>

            {dialog.slot && (
              <div className="dap-context">
                <GraduationCap size={24}/>
                <strong>
                  {dialog.slot.form}{dialog.slot.term ? ` · Term ${dialog.slot.term}` : ""}
                </strong>
              </div>
            )}

            {dialog.action === "REPLACE" && (

              <section className="dap-impact">

                <h3>
                  <ArrowRightLeft size={18}/>
                  Replacement impact report
                </h3>

                {impactLoading && (
                  <p>Reviewing affected records…</p>
                )}

                {impactError && (
                  <div className="dap-error">
                    {impactError}
                  </div>
                )}

                {impact && (

                  <>

                    <p>
                      Current teacher:{" "}
                      <strong>
                        {personName(impact.appointment.teacher)}
                      </strong>
                    </p>

                    <div className="dap-impact-grid">

                      <div>
                        <strong>{impact.student_count}</strong>
                        <small>Assigned students</small>
                      </div>

                      <div>
                        <strong>{impact.timetables.length}</strong>
                        <small>Timetable records</small>
                      </div>

                      <div>
                        <strong>
                          {impact.future_classrooms.length}
                        </strong>
                        <small>Future classrooms</small>
                      </div>

                    </div>

                    <h4>Existing financial entitlements</h4>

                    {impact.financial_entitlements.length === 0
                      ? <p>No entitlement records found.</p>
                      : impact.financial_entitlements.map(
                          (row, index) => (
                            <div
                              className="dap-finance-row"
                              key={index}
                            >
                              <span>
                                {row.status} · {row.environment}
                              </span>
                              <strong>
                                {row.currency} {row.total}
                              </strong>
                            </div>
                          )
                        )
                    }

                    <p className="dap-notice">
                      Existing financial ownership is preserved.
                      Replacement compensation is not automatically
                      calculated by this operation.
                    </p>

                  </>

                )}

              </section>

            )}

            <form onSubmit={submit}>
              {dialog.action === 'REMOVE' && <p className="dap-notice">Remove {personName(dialog.slot.appointment.teacher)} from this teaching position? Future schedules will be suspended. Historical records remain intact.</p>}
              {dialog.action !== 'REMOVE' && <label>
                Select teacher

                <TeacherSelect
                  teachers={teachers}
                  value={teacherId}
                  onChange={setTeacherId}
                />

              </label>}

              {dialog.action === "GRANT" && (

                <label>
                  Institution

                  <select
                    required
                    value={organizationId}
                    onChange={e =>
                      setOrganizationId(e.target.value)
                    }
                  >
                    <option value="">Select institution</option>

                    {membershipOptions?.organizations.map(org => (
                      <option key={org.id} value={org.id}>
                        {org.name}
                      </option>
                    ))}

                  </select>
                </label>

              )}

              {dialog.action === "ASSIGN" && (

                <>

                  <label>
                    Professional course

                    <select
                      required
                      value={courseId}
                      onChange={e => setCourseId(e.target.value)}
                    >
                      <option value="">Select course</option>

                      {options?.professional_courses.map(course => (
                        <option key={course.id} value={course.id}>
                          {course.title}
                        </option>
                      ))}

                    </select>
                  </label>

                  <fieldset>

                    <legend>Teaching permissions</legend>

                    {PERMISSIONS.map(([key, label]) => (
                      <label
                        className="dap-checkbox"
                        key={key}
                      >
                        <input
                          type="checkbox"
                          checked={!!permissions[key]}
                          onChange={e =>
                            setPermissions(previous => ({
                              ...previous,
                              [key]: e.target.checked,
                            }))
                          }
                        />
                        {label}
                      </label>
                    ))}

                  </fieldset>

                </>

              )}

              <label>
                Official administrative reason

                <textarea
                  required
                  minLength={10}
                  maxLength={4000}
                  rows={4}
                  value={reason}
                  onChange={e => setReason(e.target.value)}
                  placeholder="Explain the reason for this decision."
                />

              </label>

              <label>
                Director security PIN

                <input
                  required
                  type="password"
                  inputMode="numeric"
                  autoComplete="off"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={pin}
                  onChange={e =>
                    setPin(
                      e.target.value.replace(/\D/g, "").slice(0, 6)
                    )
                  }
                  placeholder="Enter six-digit PIN"
                />

              </label>

              {error && (
                <div className="dap-error" role="alert">
                  {error}
                </div>
              )}

              <p className="dap-notice">
                Teaching qualifications, institutional access
                and applicable scheduling restrictions are
                validated by the backend.
              </p>

              <button
                type="submit"
                className="dap-primary"
                disabled={
                  busy ||
                  (dialog.action !== "REMOVE" && !teacherId) ||
                  reason.trim().length < 10 ||
                  pin.length !== 6 ||
                  (
                    dialog.action === "REPLACE" &&
                    (!impact || impactLoading || !!impactError)
                  )
                }
              >
                <ShieldCheck size={18}/>
                {busy
                  ? "Processing decision…"
                  : "Authorize administrative decision"}
              </button>

            </form>

          </section>

        </div>

      )}

    </div>
  );
}
