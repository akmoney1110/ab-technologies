import { useEffect, useState } from "react";

import {
  CalendarDays,
  Clock,
  Users,
  Plus,
  RefreshCw,
  Pencil,
  Eye,
  X,
  ShieldCheck,
  Globe2,
  BookOpen,
} from "lucide-react";

import { financeRequest } from "../finance/financeApi";

import "./director-timetable.css";

// Enable only after timetable mutation and synchronization tests pass.
const WRITE_ENABLED = false;

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const EMPTY = {
  programme: "ACADEMIC",
  level: "",
  term_number: 1,
  course: "",
  subject: "",
  teacher: "",
  title: "",
  day_of_week: 0,
  start_time: "09:00",
  end_time: "10:00",
  effective_from: "",
  effective_until: "",
  status: "DRAFT",
  notes: "",
};

const time = value => value?.slice(0, 5) || "—";

const dateTime = value =>
  value
    ? new Intl.DateTimeFormat("en-GB", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Africa/Lagos",
      }).format(new Date(value))
    : "—";

export default function DirectorTimetable() {

  const [options, setOptions] = useState(null);
  const [records, setRecords] = useState([]);
  const [programme, setProgramme] = useState("ALL");
  const [status, setStatus] = useState("PUBLISHED");
  const [formFilter, setFormFilter] = useState("");
  const [view, setView] = useState("weekly");

  const [revision, refresh] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const [editor, setEditor] = useState(null);
  const [schedule, setSchedule] = useState(EMPTY);
  const [reason, setReason] = useState("");
  const [pin, setPin] = useState("");
  const [editorError, setEditorError] = useState("");

  useEffect(() => {

    const controller = new AbortController();

    async function load() {

      setLoading(true);
      setError("");

      try {

        const opts = await financeRequest(
          "director/timetable/options/",
          { signal: controller.signal }
        );

        const query = new URLSearchParams({
          programme,
          status,
          page_size: "100",
        });

        if (formFilter) {
          query.set("level_id", formFilter);
        }

        let page = 1;
        let pages = 1;
        const all = [];

        do {

          query.set("page", String(page));

          const result = await financeRequest(
            `director/timetable/?${query}`,
            { signal: controller.signal }
          );

          all.push(...result.results);

          pages = result.pages || 1;
          page += 1;

        } while (page <= pages);

        if (!controller.signal.aborted) {
          setOptions(opts);
          setRecords(all);
        }

      } catch (err) {

        if (!controller.signal.aborted) {
          setError(err.message);
          setRecords([]);
        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }
    }

    load();

    return () => controller.abort();

  }, [programme, status, formFilter, revision]);


  useEffect(() => {

    if (!selected) return;

    const controller = new AbortController();

    setDetail(null);
    setDetailError("");
    setDetailLoading(true);

    financeRequest(
      `director/timetable/${selected.id}/`,
      { signal: controller.signal }
    )
      .then(data => {
        if (!controller.signal.aborted) {
          setDetail(data);
        }
      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setDetailError(err.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setDetailLoading(false);
        }
      });

    return () => controller.abort();

  }, [selected, revision]);


  function update(field, value) {

    setSchedule(previous => {

      const next = {
        ...previous,
        [field]: value,
      };

      if (field === "programme") {
        next.level = "";
        next.course = "";
        next.subject = "";
        next.teacher = "";
      }

      if (
        field === "level" ||
        field === "term_number"
      ) {
        next.subject = "";
        next.teacher = "";
      }

      if (field === "course") {
        next.teacher = "";
      }

      return next;
    });
  }


  function openEditor(action, row = null) {

    setEditorError("");
    setReason("");
    setPin("");

    setSchedule(
      row
        ? {
            programme: row.programme,
            level: row.level_id || "",
            term_number: row.term_number || 1,
            course: row.course_id || "",
            subject: row.subject_id || "",
            teacher: row.teacher.id,
            title: row.title,
            day_of_week: row.day_of_week,
            start_time: row.start_time,
            end_time: row.end_time,
            effective_from: row.effective_from,
            effective_until: row.effective_until || "",
            status:
              row.status === "PUBLISHED"
                ? "PUBLISHED"
                : "DRAFT",
            notes: row.notes || "",
          }
        : {
            ...EMPTY,
            effective_from: options?.today || "",
          }
    );

    setEditor({ action, row });
  }


  const academic = schedule.programme === "ACADEMIC";

  const subjects = (options?.subjects || []).filter(
    item =>
      Number(item.level_id) === Number(schedule.level) &&
      Number(item.term_number) === Number(schedule.term_number)
  );

  const courses = [
    ...new Map(
      (options?.professional_assignments || []).map(
        item => [
          item.course_id,
          {
            id: item.course_id,
            name: item.course,
          },
        ]
      )
    ).values(),
  ];

  const teachers = [
    ...new Map(
      (
        academic
          ? (options?.academic_appointments || []).filter(
              item =>
                Number(item.level_id) === Number(schedule.level) &&
                Number(item.term_number) === Number(schedule.term_number)
            )
          : (options?.professional_assignments || []).filter(
              item =>
                Number(item.course_id) === Number(schedule.course)
            )
      ).map(item => [
        item.teacher.id,
        item.teacher,
      ])
    ).values(),
  ];


  async function submit(event) {

    event.preventDefault();

    if (!WRITE_ENABLED || busy || !editor) return;

    setBusy(true);
    setEditorError("");
    setSuccess("");

    try {

      const action = editor.action;

      const payload = {
        action,
        reason: reason.trim(),
        pin,
      };

      if (action === "CREATE" || action === "EDIT") {

        if (schedule.end_time <= schedule.start_time) {
          throw new Error(
            "End time must be later than start time."
          );
        }

        payload.schedule = {
          ...schedule,
          teacher: Number(schedule.teacher),
          day_of_week: Number(schedule.day_of_week),
          level: academic ? Number(schedule.level) : null,
          term_number:
            academic ? Number(schedule.term_number) : null,
          subject: academic ? Number(schedule.subject) : null,
          course: academic ? null : Number(schedule.course),
          effective_until:
            schedule.effective_until || null,
        };
      }

      const endpoint =
        action === "CREATE"
          ? "director/timetable/"
          : `director/timetable/${editor.row.id}/decision/`;

      const result = await financeRequest(endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setSuccess(
        result.message || "Timetable decision saved."
      );

      setEditor(null);
      setSelected(null);
      refresh(value => value + 1);

    } catch (err) {

      setEditorError(err.message);

    } finally {

      setBusy(false);
      setPin("");

    }
  }


  function scheduleCard(row) {

    return (
      <button
        key={row.id}
        className={`dtt-event ${row.programme.toLowerCase()}`}
        onClick={() => setSelected(row)}
      >
        <small>
          <Clock size={13}/>
          {time(row.start_time)} – {time(row.end_time)}
        </small>

        <strong>{row.programme_name}</strong>

        <span>{row.subject || row.title}</span>

        <span className="dtt-teacher">
          <Users size={13}/>
          {row.teacher.name}
        </span>

        <small className="dtt-status">
          {row.status}
        </small>
      </button>
    );
  }


  const editing =
    editor?.action === "CREATE" ||
    editor?.action === "EDIT";


  return (
    <div className="dtt">

      <section className="dtt-hero">

        <div>
          <small>OFFICE OF THE DIRECTOR</small>

          <h1>Official Teaching Timetable</h1>

          <p>
            Manage institutional teaching schedules,
            academic classes and professional classrooms.
          </p>

          <span>
            <Globe2 size={15}/>
            Africa/Lagos · West Africa Time
          </span>
        </div>

        <CalendarDays size={68} strokeWidth={1.2}/>

      </section>

      {!WRITE_ENABLED && (
        <div className="dtt-notice">
          <ShieldCheck size={18}/>
          Schedule inspection is enabled.
          Administrative changes are awaiting final
          synchronization verification.
        </div>
      )}

      {error && (
        <div className="dtt-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="dtt-success" role="status">
          {success}
        </div>
      )}

      <section className="dtt-metrics">

        {[
          ["Academic Forms", options?.forms.length ?? "—"],
          ["Curriculum subjects", options?.subjects.length ?? "—"],
          ["Teaching appointments", options?.academic_appointments.length ?? "—"],
          ["Matching schedules", loading ? "—" : records.length],
        ].map(([label, value]) => (
          <article key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </article>
        ))}

      </section>

      <section className="dtt-panel">

        <header className="dtt-heading">

          <div>
            <h2>Teaching schedule</h2>
            <p>Official weekly institutional timetable</p>
          </div>

          <div className="dtt-actions">

            <button
              disabled={!options || loading}
              onClick={() => openEditor("CREATE")}
              className="dtt-primary"
            >
              <Plus size={17}/>
              Create schedule
            </button>

            <button
              disabled={loading}
              onClick={() => refresh(value => value + 1)}
            >
              <RefreshCw size={16}/>
              Refresh
            </button>

          </div>

        </header>

        <div className="dtt-filters">

          <select
            aria-label="Programme"
            value={programme}
            onChange={event => {
              setProgramme(event.target.value);
              setFormFilter("");
            }}
          >
            <option value="ALL">All programmes</option>
            <option value="ACADEMIC">Academic Forms</option>
            <option value="PROFESSIONAL">Professional courses</option>
          </select>

          <select
            aria-label="Form"
            value={formFilter}
            disabled={programme === "PROFESSIONAL"}
            onChange={event =>
              setFormFilter(event.target.value)
            }
          >
            <option value="">All Forms</option>

            {options?.forms.map(form => (
              <option key={form.id} value={form.id}>
                {form.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Schedule status"
            value={status}
            onChange={event =>
              setStatus(event.target.value)
            }
          >
            {[
              "ALL",
              "PUBLISHED",
              "DRAFT",
              "SUSPENDED",
              "ARCHIVED",
            ].map(value => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>

          <div className="dtt-switch">

            <button
              className={view === "weekly" ? "active" : ""}
              onClick={() => setView("weekly")}
            >
              Weekly
            </button>

            <button
              className={view === "table" ? "active" : ""}
              onClick={() => setView("table")}
            >
              Directory
            </button>

          </div>

        </div>

        {loading ? (

          <p>Loading official timetable…</p>

        ) : view === "weekly" ? (

          <div className="dtt-calendar-scroll">

            <div className="dtt-calendar">

              {DAYS.map((day, index) => {

                const items = records
                  .filter(
                    row => Number(row.day_of_week) === index
                  )
                  .sort(
                    (a, b) =>
                      a.start_time.localeCompare(b.start_time)
                  );

                return (
                  <section key={day} className="dtt-day">

                    <header>
                      <strong>{day}</strong>
                      <small>{items.length} schedules</small>
                    </header>

                    <div className="dtt-day-events">

                      {items.map(scheduleCard)}

                      {!items.length && (
                        <p className="dtt-empty">
                          No schedules
                        </p>
                      )}

                    </div>

                  </section>
                );
              })}

            </div>

          </div>

        ) : (

          <div className="dtt-table">

            <table>

              <thead>
                <tr>
                  <th>Teaching area</th>
                  <th>Teacher</th>
                  <th>Day</th>
                  <th>Time (WAT)</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>

                {records.map(row => (
                  <tr key={row.id}>

                    <td>
                      <strong>{row.programme_name}</strong>
                      <small>{row.subject || row.title}</small>
                    </td>

                    <td>{row.teacher.name}</td>
                    <td>{row.day_name}</td>

                    <td>
                      {time(row.start_time)} – {time(row.end_time)}
                    </td>

                    <td>{row.status}</td>

                    <td>
                      <button onClick={() => setSelected(row)}>
                        <Eye size={15}/>
                        View
                      </button>
                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

            {!records.length && (
              <p className="dtt-empty">
                No matching timetable records.
              </p>
            )}

          </div>

        )}

      </section>


      {selected && !editor && (

        <div className="dtt-overlay">

          <section
            className="dtt-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Timetable details"
          >

            <header className="dtt-heading">

              <h2>Schedule details</h2>

              <button
                aria-label="Close"
                onClick={() => setSelected(null)}
              >
                <X size={20}/>
              </button>

            </header>

            <div className="dtt-detail-banner">

              <BookOpen size={24}/>

              <div>
                <h3>{selected.programme_name}</h3>
                <p>{selected.title}</p>
              </div>

            </div>

            <div className="dtt-detail-grid">

              {[
                ["Teacher", selected.teacher.name],
                ["Subject", selected.subject || "—"],
                ["Day", selected.day_name],
                ["Start", selected.start_time],
                ["End", selected.end_time],
                ["Status", selected.status],
                ["Effective from", selected.effective_from],
                ["Effective until", selected.effective_until || "No end date"],
              ].map(([label, value]) => (
                <div key={label}>
                  <small>{label}</small>
                  <strong>{value}</strong>
                </div>
              ))}

            </div>

            <div className="dtt-actions">

              {selected.status !== "ARCHIVED" && (
                <button onClick={() => openEditor("EDIT", selected)}>
                  <Pencil size={15}/>
                  Edit schedule
                </button>
              )}

              {["DRAFT", "SUSPENDED"].includes(selected.status) && (
                <button onClick={() => openEditor("PUBLISH", selected)}>
                  Publish
                </button>
              )}

              {selected.status === "PUBLISHED" && (
                <button onClick={() => openEditor("SUSPEND", selected)}>
                  Suspend
                </button>
              )}

              <button onClick={() => openEditor("DUPLICATE", selected)}>
                Duplicate
              </button>

              {selected.status !== "ARCHIVED" && (
                <button onClick={() => openEditor("ARCHIVE", selected)}>
                  Archive
                </button>
              )}

            </div>

            <h3>Generated classroom occurrences</h3>

            {detailLoading && <p>Loading classrooms…</p>}

            {detailError && (
              <div className="dtt-error">{detailError}</div>
            )}

            {detail?.occurrences.length === 0 && (
              <p>No generated classroom occurrences.</p>
            )}

            {detail?.occurrences.map(row => (
              <article className="dtt-occurrence" key={row.id}>

                <div>
                  <strong>{dateTime(row.scheduled_start)}</strong>
                  <p>Ends: {dateTime(row.scheduled_end)}</p>

                  <small>
                    Classroom: {
                      row.academic_session_id ||
                      row.professional_session_id ||
                      "Not prepared"
                    }
                  </small>
                </div>

                <span>{row.status}</span>

              </article>
            ))}

          </section>

        </div>

      )}


      {editor && (

        <div className="dtt-overlay">

          <section
            className="dtt-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Schedule editor"
          >

            <header className="dtt-heading">

              <h2>
                {{
                  CREATE: "Create official schedule",
                  EDIT: "Revise official schedule",
                  PUBLISH: "Publish timetable",
                  SUSPEND: "Suspend timetable",
                  ARCHIVE: "Archive timetable",
                  DUPLICATE: "Duplicate timetable",
                }[editor.action]}
              </h2>

              <button
                disabled={busy}
                aria-label="Close editor"
                onClick={() => {
                  setEditor(null);
                  setPin("");
                }}
              >
                <X size={20}/>
              </button>

            </header>

            <form onSubmit={submit}>

              {editing && (

                <>

                  <label>
                    Programme

                    <select
                      value={schedule.programme}
                      onChange={event =>
                        update("programme", event.target.value)
                      }
                    >
                      <option value="ACADEMIC">Academic Forms</option>
                      <option value="PROFESSIONAL">Professional courses</option>
                    </select>
                  </label>

                  {academic ? (

                    <>

                      <div className="dtt-form-grid">

                        <label>
                          Academic Form

                          <select
                            required
                            value={schedule.level}
                            onChange={event =>
                              update("level", event.target.value)
                            }
                          >
                            <option value="">Select Form</option>

                            {options?.forms.map(form => (
                              <option key={form.id} value={form.id}>
                                {form.name}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label>
                          Term

                          <select
                            value={schedule.term_number}
                            onChange={event =>
                              update("term_number", event.target.value)
                            }
                          >
                            {[1, 2, 3].map(term => (
                              <option key={term} value={term}>
                                Term {term}
                              </option>
                            ))}
                          </select>
                        </label>

                      </div>

                      <label>
                        Curriculum subject

                        <select
                          required
                          value={schedule.subject}
                          onChange={event =>
                            update("subject", event.target.value)
                          }
                        >
                          <option value="">Select subject</option>

                          {subjects.map(subject => (
                            <option key={subject.id} value={subject.id}>
                              {subject.name}
                            </option>
                          ))}
                        </select>
                      </label>

                    </>

                  ) : (

                    <label>
                      Professional course

                      <select
                        required
                        value={schedule.course}
                        onChange={event =>
                          update("course", event.target.value)
                        }
                      >
                        <option value="">Select course</option>

                        {courses.map(course => (
                          <option key={course.id} value={course.id}>
                            {course.name}
                          </option>
                        ))}
                      </select>
                    </label>

                  )}

                  <label>
                    Authorized teacher

                    <select
                      required
                      value={schedule.teacher}
                      onChange={event =>
                        update("teacher", event.target.value)
                      }
                    >
                      <option value="">Select teacher</option>

                      {teachers.map(teacher => (
                        <option key={teacher.id} value={teacher.id}>
                          {teacher.name}
                        </option>
                      ))}
                    </select>

                    {!teachers.length && (
                      <small>
                        No matching active teaching appointment.
                      </small>
                    )}

                  </label>

                  <label>
                    Classroom title

                    <input
                      required
                      value={schedule.title}
                      onChange={event =>
                        update("title", event.target.value)
                      }
                    />
                  </label>

                  <label>
                    Teaching day

                    <select
                      value={schedule.day_of_week}
                      onChange={event =>
                        update("day_of_week", event.target.value)
                      }
                    >
                      {DAYS.map((day, index) => (
                        <option key={day} value={index}>
                          {day}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="dtt-form-grid">

                    <label>
                      Start time (WAT)

                      <input
                        required
                        type="time"
                        step="1"
                        value={schedule.start_time}
                        onChange={event =>
                          update("start_time", event.target.value)
                        }
                      />
                    </label>

                    <label>
                      End time (WAT)

                      <input
                        required
                        type="time"
                        step="1"
                        value={schedule.end_time}
                        onChange={event =>
                          update("end_time", event.target.value)
                        }
                      />
                    </label>

                    <label>
                      Effective from

                      <input
                        required
                        type="date"
                        value={schedule.effective_from}
                        onChange={event =>
                          update("effective_from", event.target.value)
                        }
                      />
                    </label>

                    <label>
                      Effective until (optional)

                      <input
                        type="date"
                        value={schedule.effective_until}
                        onChange={event =>
                          update("effective_until", event.target.value)
                        }
                      />
                    </label>

                  </div>

                  <label>
                    Publication status

                    <select
                      value={schedule.status}
                      onChange={event =>
                        update("status", event.target.value)
                      }
                    >
                      <option value="DRAFT">Save as draft</option>
                      <option value="PUBLISHED">Published</option>
                    </select>
                  </label>

                  <label>
                    Administrative notes

                    <textarea
                      rows={3}
                      value={schedule.notes}
                      onChange={event =>
                        update("notes", event.target.value)
                      }
                    />
                  </label>

                </>

              )}

              <div className="dtt-notice">
                <ShieldCheck size={18}/>
                Timetable changes are subject to teaching
                authorization, scheduling conflicts and
                historical record protection.
              </div>

              <label>
                Official reason

                <textarea
                  required
                  minLength={10}
                  maxLength={4000}
                  rows={3}
                  value={reason}
                  onChange={event => setReason(event.target.value)}
                />
              </label>

              <label>
                Director security PIN

                <input
                  required
                  disabled={!WRITE_ENABLED}
                  type="password"
                  inputMode="numeric"
                  autoComplete="off"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={pin}
                  onChange={event =>
                    setPin(
                      event.target.value.replace(/\D/g, "").slice(0, 6)
                    )
                  }
                />
              </label>

              {editorError && (
                <div className="dtt-error" role="alert">
                  {editorError}
                </div>
              )}

              <button
                className="dtt-primary"
                type="submit"
                disabled={
                  !WRITE_ENABLED ||
                  busy ||
                  pin.length !== 6 ||
                  reason.trim().length < 10
                }
              >
                <ShieldCheck size={18}/>

                {!WRITE_ENABLED
                  ? "Awaiting backend verification"
                  : busy
                    ? "Processing…"
                    : "Authorize timetable decision"}
              </button>

            </form>

          </section>

        </div>

      )}

    </div>
  );
}
