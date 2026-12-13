import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Camera,
  Check,
  ChevronRight,
  Fingerprint,
  History,
  KeyRound,
  LockKeyhole,
  Mail,
  MonitorSmartphone,
  Phone,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Timer,
  Upload,
  UserRound,
  X,
} from "lucide-react";

import { API_BASE_URL } from "../../../../config/site.js";

import {
  clearSession,
  notifySession,
} from "../../../../security/academySession.js";

import "../styles/account-settings.css";

const BASE =
  `${API_BASE_URL}/api/auth/academy/account/`;

async function api(path = "", method = "GET", body) {
  const token = localStorage.getItem("access_token");

  if (!token) {
    throw new Error("Please sign in again.");
  }

  const multipart = body instanceof FormData;

  const response = await fetch(BASE + path, {
    method,
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
      ...(multipart ? {} : {
        "Content-Type": "application/json",
      }),
    },
    body: body === undefined
      ? undefined
      : multipart
        ? body
        : JSON.stringify(body),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));

    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : JSON.stringify(data)
    );
  }

  if (response.status === 204) return null;

  if (path === "photo/" && method === "GET") {
    return response.blob();
  }

  return response.json();
}

const settings = {
  password: {
    icon: KeyRound,
    title: "Change password",
    description: "Update your account password securely.",
  },
  email: {
    icon: Mail,
    title: "Email address",
    description: "Manage your registered email address.",
  },
  pin: {
    icon: Fingerprint,
    title: "Security PIN",
    description: "Change or recover your six-digit PIN.",
  },
  lock: {
    icon: Timer,
    title: "Automatic lock",
    description: "Customize your workspace inactivity duration.",
  },
  phone: {
    icon: Phone,
    title: "Contact information",
    description: "Manage your registered telephone number.",
  },
  preferences: {
    icon: SlidersHorizontal,
    title: "Personal preferences",
    description: "Manage appearance and communication preferences.",
  },
  sessions: {
    icon: MonitorSmartphone,
    title: "Active sessions",
    description: "Review and manage signed-in sessions.",
  },
  history: {
    icon: History,
    title: "Security activity",
    description: "Review recorded account changes.",
  },
  photo: {
    icon: Camera,
    title: "Profile photograph",
    description: "Personalize your academy identity.",
  },
};

function SettingRow({ item, detail, onClick }) {
  const { icon: Icon, title, description } = settings[item];

  return (
    <button
      type="button"
      className="pac-setting-row"
      onClick={onClick}
    >
      <span className="pac-icon">
        <Icon size={21} strokeWidth={1.7} />
      </span>

      <span className="pac-row-content">
        <strong>{title}</strong>
        <small>{detail || description}</small>
      </span>

      <ChevronRight
        className="pac-chevron"
        size={17}
      />
    </button>
  );
}

export default function ProfessionalAccountSettings({ loginPath = "/academy/login" } = {}) {
  const [account, setAccount] = useState(null);
  const [section, setSection] = useState("overview");
  const [photo, setPhoto] = useState("");
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [preview, setPreview] = useState("");
  const [sessions, setSessions] = useState([]);
  const [history, setHistory] = useState([]);
  const [form, setForm] = useState({});
  const [stage, setStage] = useState(0);
  const [idle, setIdle] = useState(900);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const running = useRef(false);
  const fileInput = useRef(null);

  function field(key, value) {
    setForm(previous => ({
      ...previous,
      [key]: value,
    }));
  }

  async function load() {
    const result = await api();

    setAccount(result);
    setIdle(result.idle_seconds);

    return result;
  }

  useEffect(() => {
    load().catch(err => setError(err.message));
  }, []);

  useEffect(() => {
    setPhoto("");

    if (!account?.has_photo) return;

    let active = true;
    let url;

    api("photo/")
      .then(blob => {
        if (!active) return;

        url = URL.createObjectURL(blob);
        setPhoto(url);
      })
      .catch(err => {
        if (active) setError(err.message);
      });

    return () => {
      active = false;

      if (url) URL.revokeObjectURL(url);
    };
  }, [account]);

  useEffect(() => {
    setPreview("");

    if (!selectedPhoto) return;

    const url = URL.createObjectURL(selectedPhoto);

    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [selectedPhoto]);

  useEffect(() => {
    let active = true;

    if (section === "sessions") {
      api("sessions/")
        .then(result => {
          if (active) setSessions(result);
        })
        .catch(err => {
          if (active) setError(err.message);
        });
    }

    if (section === "history") {
      api("history/")
        .then(result => {
          if (active) setHistory(result);
        })
        .catch(err => {
          if (active) setError(err.message);
        });
    }

    return () => {
      active = false;
    };
  }, [section]);

  async function run(operation) {
    if (running.current) return;

    running.current = true;
    setBusy(true);
    setError("");
    setMessage("");

    try {
      await operation();
    } catch (err) {
      setError(err.message);
    } finally {
      running.current = false;
      setBusy(false);
    }
  }

  function open(item) {
    if (running.current) return;

    setError("");
    setMessage("");
    setStage(0);
    setSelectedPhoto(null);
    setForm({
      phone: account?.phone || "",
    });

    setIdle(account?.idle_seconds || 900);
    setSection(item);
  }

  function updated() {
    window.dispatchEvent(
      new Event("fta:profile-updated")
    );
  }

  function save(data) {
    return run(async () => {
      const result = await api("", "PATCH", data);

      setAccount(result);
      setIdle(result.idle_seconds);

      notifySession("account-preferences");

      updated();

      setMessage("Your changes have been saved.");
    });
  }

  function choosePhoto(event) {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    if (![
      "image/jpeg",
      "image/png",
      "image/webp",
    ].includes(file.type)) {
      setError("Choose a JPEG, PNG or WebP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Your photograph must not exceed 5 MB.");
      return;
    }

    setError("");
    setSelectedPhoto(file);
  }

  function uploadPhoto() {
    if (!selectedPhoto) return;

    run(async () => {
      const data = new FormData();

      data.append("photo", selectedPhoto);

      await api("photo/", "POST", data);
      await load();

      setSelectedPhoto(null);
      updated();

      setMessage("Profile photograph updated.");
    });
  }

  function removePhoto() {
    if (!window.confirm("Remove your profile photograph?")) {
      return;
    }

    run(async () => {
      await api("photo/", "DELETE");
      await load();

      setSelectedPhoto(null);
      updated();

      setMessage("Profile photograph removed.");
    });
  }

  function securitySubmit(event) {
    event.preventDefault();

    run(async () => {
      if (stage === 0) {
        await api("verify/start/", "POST", {
          action: section,
          password: form.password,
          ...(section === "email"
            ? { email: form.email }
            : {}),
        });

        setStage(1);
        setForm({});

        setMessage(
          "Verification code sent. Check your email."
        );

        return;
      }

      if (
        section !== "email" &&
        form.value !== form.confirm
      ) {
        throw new Error("Your new values do not match.");
      }

      await api("verify/finish/", "POST", {
        code: form.code,
        ...(section === "email"
          ? { new_code: form.new_code }
          : {
              value: form.value,
              confirm: form.confirm,
            }),
      });

      clearSession();

      window.location.assign(loginPath);
    });
  }

  function input(label, key, type = "text", extra = {}) {
    return (
      <label className="pac-field">
        <span>{label}</span>

        <input
          type={type}
          value={form[key] || ""}
          onChange={event => field(key, event.target.value)}
          required
          {...extra}
        />
      </label>
    );
  }

  if (!account) {
    return (
      <div className="pac-loading">
        <ShieldCheck size={34} />
        <h3>Account settings</h3>
        <p>{error || "Retrieving your account..."}</p>

        {error && (
          <button
            className="pac-primary"
            onClick={() => run(load)}
          >
            Try again
          </button>
        )}
      </div>
    );
  }

  const initials = [
    account.first_name,
    account.last_name,
  ]
    .filter(Boolean)
    .map(name => name.charAt(0).toUpperCase())
    .join("") || "S";

  const current = settings[section];
  const CurrentIcon = current?.icon;

  const credentialSection = [
    "password",
    "email",
    "pin",
  ].includes(section);

  return (
    <section className="pac">

      <div className="pac-heading">
        <div>
          <span className="pac-eyebrow">
            PERSONAL WORKSPACE
          </span>

          <h2>Account settings</h2>

          <p>
            Manage your identity, security and preferences.
          </p>
        </div>

        <Settings2 size={27} strokeWidth={1.5} />
      </div>

      {error && (
        <div className="pac-error" role="alert">
          {error}
        </div>
      )}

      {message && (
        <div className="pac-success" role="status">
          <Check size={18} />
          {message}
        </div>
      )}

      <fieldset disabled={busy} className="pac-body">

        {section === "overview" ? (
          <>

            <div className="pac-photo-card">

              <div className="pac-avatar">
                {photo
                  ? <img src={photo} alt="Your profile" />
                  : initials}
              </div>

              <div className="pac-photo-copy">
                <h3>Profile photograph</h3>
                <p>Personalize your academy identity.</p>
              </div>

              <button
                className="pac-secondary"
                onClick={() => open("photo")}
              >
                Manage photograph
                <ArrowUpRight size={15} />
              </button>

            </div>

            <div className="pac-group">
              <h3>Login & security</h3>

              <div className="pac-list">
                <SettingRow
                  item="password"
                  onClick={() => open("password")}
                />

                <SettingRow
                  item="email"
                  detail={account.email}
                  onClick={() => open("email")}
                />

                <SettingRow
                  item="pin"
                  onClick={() => open("pin")}
                />
              </div>
            </div>

            <div className="pac-group">
              <h3>Workspace preferences</h3>

              <div className="pac-list">
                <SettingRow
                  item="lock"
                  detail={`${account.idle_seconds / 60} minutes of inactivity`}
                  onClick={() => open("lock")}
                />

                <SettingRow
                  item="phone"
                  detail={account.phone || "No telephone number recorded"}
                  onClick={() => open("phone")}
                />

                <SettingRow
                  item="preferences"
                  onClick={() => open("preferences")}
                />
              </div>
            </div>

            <div className="pac-group">
              <h3>Account activity</h3>

              <div className="pac-activity-grid">
                {["sessions", "history"].map(item => {
                  const Icon = settings[item].icon;

                  return (
                    <button
                      key={item}
                      className="pac-activity-card"
                      onClick={() => open(item)}
                    >
                      <Icon size={26} strokeWidth={1.6} />

                      <strong>{settings[item].title}</strong>

                      <small>
                        {settings[item].description}
                      </small>

                      <ArrowUpRight
                        size={17}
                        className="pac-card-arrow"
                      />
                    </button>
                  );
                })}
              </div>
            </div>

          </>
        ) : (
          <>

            <button
              className="pac-back"
              onClick={() => open("overview")}
            >
              <ArrowLeft size={17} />
              All account settings
            </button>

            <div className="pac-detail">

              <div className="pac-detail-heading">

                <span className="pac-detail-icon">
                  <CurrentIcon size={28} strokeWidth={1.5} />
                </span>

                <h3>{current.title}</h3>
                <p>{current.description}</p>

              </div>

              {credentialSection && (
                <>

                  <div className="pac-steps">
                    <span className={stage === 0 ? "active" : "complete"}>
                      01 — Authenticate
                    </span>

                    <span className={stage === 1 ? "active" : ""}>
                      02 — Verify & update
                    </span>
                  </div>

                  <form
                    className="pac-form"
                    onSubmit={securitySubmit}
                  >

                    {stage === 0 ? (
                      <>
                        {input(
                          "Current password",
                          "password",
                          "password",
                          {
                            autoComplete: "current-password",
                            placeholder: "Enter current password",
                          }
                        )}

                        {section === "email" &&
                          input("New email address", "email", "email")
                        }
                      </>
                    ) : (
                      <>
                        {input(
                          "Verification code sent to current email",
                          "code",
                          "text",
                          {
                            inputMode: "numeric",
                            autoComplete: "one-time-code",
                            pattern: "[0-9]{6}",
                            maxLength: 6,
                          }
                        )}

                        {section === "email" ? (
                          input(
                            "Verification code sent to new email",
                            "new_code",
                            "text",
                            {
                              inputMode: "numeric",
                              pattern: "[0-9]{6}",
                              maxLength: 6,
                            }
                          )
                        ) : (
                          <>
                            {input(
                              section === "pin"
                                ? "New six-digit PIN"
                                : "New password",
                              "value",
                              "password",
                              {
                                autoComplete: "new-password",
                                ...(section === "pin"
                                  ? {
                                      inputMode: "numeric",
                                      pattern: "[0-9]{6}",
                                      maxLength: 6,
                                    }
                                  : { minLength: 8 }),
                              }
                            )}

                            {input(
                              "Confirm new value",
                              "confirm",
                              "password",
                              {
                                autoComplete: "new-password",
                              }
                            )}
                          </>
                        )}
                      </>
                    )}

                    <button
                      className="pac-primary"
                      type="submit"
                    >
                      {busy
                        ? "Please wait..."
                        : stage === 0
                          ? "Continue to verification"
                          : "Confirm and sign in again"}

                      <ArrowRight size={17} />
                    </button>

                  </form>

                  {stage === 1 && (
                    <button
                      className="pac-back"
                      onClick={() => {
                        setStage(0);
                        setForm({});
                        setMessage("");
                        setError("");
                      }}
                    >
                      Start verification again
                    </button>
                  )}

                  <div className="pac-note">
                    <ShieldCheck size={19} />

                    <p>
                      Sensitive account changes require identity
                      verification. You will be asked to sign in
                      again after completing the change.
                    </p>
                  </div>

                </>
              )}

              {section === "photo" && (
                <div className="pac-photo-editor">

                  <div className="pac-avatar pac-avatar-large">
                    {preview || photo
                      ? <img
                          src={preview || photo}
                          alt="Profile photograph preview"
                        />
                      : initials}
                  </div>

                  <p>
                    JPEG, PNG or WebP. Maximum file size: 5 MB.
                  </p>

                  <input
                    ref={fileInput}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    hidden
                    onChange={choosePhoto}
                  />

                  <div className="pac-actions">

                    <button
                      className="pac-secondary"
                      onClick={() => fileInput.current?.click()}
                    >
                      <Upload size={17} />
                      Choose photograph
                    </button>

                    {selectedPhoto && (
                      <>
                        <button
                          className="pac-primary"
                          onClick={uploadPhoto}
                        >
                          Save photograph
                        </button>

                        <button
                          className="pac-secondary"
                          onClick={() => setSelectedPhoto(null)}
                        >
                          <X size={16} /> Cancel
                        </button>
                      </>
                    )}

                    {account.has_photo && !selectedPhoto && (
                      <button
                        className="pac-danger"
                        onClick={removePhoto}
                      >
                        Remove photograph
                      </button>
                    )}

                  </div>
                </div>
              )}

              {section === "lock" && (
                <>

                  <div className="pac-lock-options">

                    {[60, 300, 600, 900, 1800].map(value => (
                      <button
                        key={value}
                        className="pac-lock-option"
                        aria-pressed={idle === value}
                        onClick={() => setIdle(value)}
                      >
                        <span className="pac-radio" />

                        <strong>
                          {value / 60} {value === 60
                            ? "minute"
                            : "minutes"}
                        </strong>

                        {account.idle_seconds === value && (
                          <small>Current setting</small>
                        )}
                      </button>
                    ))}

                  </div>

                  <button
                    className="pac-primary"
                    disabled={busy || idle === account.idle_seconds}
                    onClick={() => save({
                      idle_seconds: idle,
                    })}
                  >
                    Save lock preference
                    <Check size={17} />
                  </button>

                  <div className="pac-note">
                    <LockKeyhole size={19} />

                    <p>
                      Your workspace will lock after the selected
                      period of inactivity. Examination timers
                      continue running while locked.
                    </p>
                  </div>

                </>
              )}

              {section === "phone" && (
                <form
                  className="pac-form"
                  onSubmit={event => {
                    event.preventDefault();
                    save({ phone: form.phone || "" });
                  }}
                >
                  {input(
                    "Telephone number",
                    "phone",
                    "tel",
                    {
                      maxLength: 30,
                      autoComplete: "tel",
                      required: false,
                    }
                  )}

                  <button className="pac-primary">
                    Save contact information
                  </button>
                </form>
              )}

              {section === "preferences" && (
                <div className="pac-form">

                  <label className="pac-field">
                    <span>Appearance preference</span>

                    <select
                      value={account.preferences?.theme || "system"}
                      onChange={event => save({
                        preferences: {
                          theme: event.target.value,
                        },
                      })}
                    >
                      <option value="system">System default</option>
                      <option value="light">Light</option>
                      <option value="dark">Dark</option>
                    </select>
                  </label>

                  {[
                    ["lesson_reminders", "Lesson reminders"],
                    ["marketing", "Academy news and offers"],
                  ].map(([key, label]) => (
                    <label
                      className="pac-toggle-row"
                      key={key}
                    >
                      <span>{label}</span>

                      <input
                        type="checkbox"
                        checked={account.preferences?.[key] ?? false}
                        onChange={event => save({
                          preferences: {
                            [key]: event.target.checked,
                          },
                        })}
                      />
                    </label>
                  ))}

                  <p className="pac-muted">
                    Preferences are saved for supported
                    academy integrations.
                  </p>

                </div>
              )}

              {section === "sessions" && (
                <div className="pac-records">

                  {sessions.map(session => (
                    <article
                      key={session.id}
                      className="pac-record"
                    >
                      <MonitorSmartphone size={23} />

                      <div>
                        <strong>
                          {session.current
                            ? "Current session"
                            : "Other session"}
                        </strong>

                        <p>{session.state}</p>

                        <small>
                          Last activity: {
                            new Date(session.last_activity)
                              .toLocaleString()
                          }
                        </small>
                      </div>

                      {!session.current && (
                        <button
                          className="pac-danger"
                          onClick={() => {
                            if (!window.confirm("Revoke this session?")) {
                              return;
                            }

                            run(async () => {
                              await api("sessions/", "POST", {
                                id: session.id,
                              });

                              setSessions(await api("sessions/"));
                              setMessage("Session revoked.");
                            });
                          }}
                        >
                          Revoke
                        </button>
                      )}
                    </article>
                  ))}

                  <button
                    className="pac-secondary"
                    onClick={() => {
                      if (!window.confirm("Sign out all other sessions?")) {
                        return;
                      }

                      run(async () => {
                        await api("sessions/", "POST", {
                          id: "all",
                        });

                        setSessions(await api("sessions/"));
                        setMessage("Other sessions revoked.");
                      });
                    }}
                  >
                    Sign out other sessions
                  </button>

                </div>
              )}

              {section === "history" && (
                <div className="pac-records">

                  {history.length ? history.map((item, index) => (
                    <article
                      className="pac-record"
                      key={index}
                    >
                      <History size={22} />

                      <div>
                        <strong>
                          {item.action.replaceAll("_", " ").toLowerCase()}
                        </strong>

                        <small>
                          {new Date(item.created).toLocaleString()}
                        </small>
                      </div>
                    </article>
                  )) : (
                    <p className="pac-muted">
                      No account changes recorded yet.
                    </p>
                  )}

                </div>
              )}

            </div>

          </>
        )}

      </fieldset>

      <div className="pac-footer">
        <ShieldCheck size={18} />

        <span>
          Your account is protected by First Tech Academy's
          secure authentication system.
        </span>
      </div>

    </section>
  );
}
