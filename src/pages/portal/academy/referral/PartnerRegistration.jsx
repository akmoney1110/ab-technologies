import { useState, useRef } from "react";
import { Link, useLocation } from "react-router-dom";

import {
    ArrowRight,
    ArrowLeft,
    ShieldCheck,
    CheckCircle2,
    Eye,
    EyeOff,
    Users,
} from "lucide-react";

import {
    API_BASE_URL,
    ACADEMY_PUBLIC_URL,
} from "../../../../config/site.js";

import "./partnerRegistration.css";
import "./partnerPremium.css";

const BRAND = `${import.meta.env.BASE_URL}branding/`;

const API = (
    API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const FIELDS = [
    ["first_name", "First name", "text", "given-name"],
    ["last_name", "Last name", "text", "family-name"],
    ["email", "Email address", "email", "email"],
    ["phone", "Phone number", "tel", "tel"],
    ["password", "Password", "password", "new-password"],
    ["password_confirm", "Confirm password", "password", "new-password"],
];

export default function PartnerRegistration() {

    const location = useLocation();
    const [form, setForm] = useState({
        first_name: "",
        last_name: "",
        email: "",
        phone: "",
        password: "",
        password_confirm: "",
    });

    const [visible, setVisible] = useState({});
    const [errors, setErrors] = useState({});
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const [complete, setComplete] = useState(false);

    const pending = useRef(false);

    async function submit(event) {

        event.preventDefault();

        if (pending.current) return;

        setErrors({});
        setError("");

        if (form.password !== form.password_confirm) {

            setError("Your passwords do not match.");

            return;
        }

        pending.current = true;

        setBusy(true);

        const controller = new AbortController();

        const timeout = setTimeout(
            () => controller.abort(),
            30000
        );

        try {

            const response = await fetch(
                `${API}/api/academy-finance/referrals/register/`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(form),
                    signal: controller.signal,
                }
            );

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {

                setErrors(data);

                throw new Error(
                    typeof data.detail === "string"
                        ? data.detail
                        : "Please review your registration details."
                );
            }

            if (data.registered !== true) {

                throw new Error(
                    "Unexpected registration response."
                );
            }

            setForm(previous => ({
                ...previous,
                password: "",
                password_confirm: "",
            }));

            setComplete(true);

        } catch (err) {

            setError(
                err.name === "AbortError"
                    ? "Connection timed out. Please try again."
                    : err.message
            );

        } finally {

            clearTimeout(timeout);

            pending.current = false;

            setBusy(false);
        }
    }

    if (location.pathname.replace(/\/+$/, "") === "/referral") return <main className="partner-landing"><header><Link to="/referral" className="partner-identity"><img src="/branding/crestfirst.JPG" alt="First Tech Academy"/><span>First Tech Academy<small>PARTNER PROGRAMME</small></span></Link><Link className="partner-action" to="/referral/login">Partner sign in <ArrowRight size={17}/></Link></header><section className="partner-hero"><div><small>THE FIRST TECH ACADEMY PARTNER PROGRAMME</small><h1>Connections that<br/>create opportunity.</h1><p>Introduce learners to practical technology education and earn commissions on eligible net tuition payments.</p><Link className="partner-action gold" to="/referral/register">Become a partner <ArrowRight size={18}/></Link></div></section><section className="partner-landing-body"><small>PARTNERSHIP REWARDS</small><h2>Grow with the academy.</h2><div className="partner-benefit-grid">{[["15%","Self-paced tuition"],["10%","Live teacher tuition"],["Free","Partner registration"]].map(([v,l])=><article key={l}><strong>{v}</strong><h3>{l}</h3><p>{v === "Free" ? "No academic enrollment required." : "On eligible net tuition, subject to financial clearance."}</p></article>)}</div><h2>From introduction to impact.</h2><div className="partner-benefit-grid">{["Create your partner account","Share your personal referral link","Track eligible earnings and withdrawals"].map((v,i)=><article key={v}><small>0{i+1}</small><h3>{v}</h3></article>)}</div><Link className="partner-action" to="/referral/register">Start your application <ArrowRight size={18}/></Link></section><footer>First Tech Academy · Education. simplified.</footer></main>;
    return (
        <main className="fta-partner-registration partner-auth">

            <aside className="fta-partner-brand">

                <img
                    className="fta-partner-watermark"
                    src={`${BRAND}780A0664-DCB9-47E9-8522-CB1E1AA1F8CB.PNG`}
                    alt=""
                />

                <div className="fta-partner-identity">

                    <img
                        src={`${BRAND}83AFE3E8-538C-4555-83CD-5DF49CDB5705.PNG`}
                        alt="First Tech Academy"
                    />

                    <div>
                        <strong>FIRST TECH ACADEMY</strong>
                        <small>OFFICIAL PARTNER NETWORK</small>
                    </div>

                </div>

                <div className="fta-partner-message">

                    <span>CONNECT · INSPIRE · EARN</span>

                    <h1>
                        Your network.
                        <br />
                        Greater opportunities.
                    </h1>

                    <p>
                        Help people discover technology education
                        while earning commissions on eligible
                        tuition payments.
                    </p>

                    <div className="fta-partner-rates">

                        <article>
                            <strong>15%</strong>
                            <span>Self-Paced</span>
                            <small>Referral commission</small>
                        </article>

                        <article>
                            <strong>10%</strong>
                            <span>Live Teacher</span>
                            <small>Referral commission</small>
                        </article>

                    </div>

                    <small>
                        Commissions are calculated on eligible net
                        tuition revenue, subject to approval and
                        financial clearance.
                    </small>

                    <div className="fta-partner-benefits">

                        {[
                            "Free partner registration",
                            "Personal referral link and code",
                            "Transparent earnings dashboard",
                            "No academic enrollment required",
                        ].map(item => (
                            <div key={item}>
                                <CheckCircle2 size={18} />
                                {item}
                            </div>
                        ))}

                    </div>

                </div>

                <footer>
                    Education. Simplified.
                </footer>

            </aside>

            <section className="fta-partner-main">

                <a
                    className="fta-partner-back"
                    href={ACADEMY_PUBLIC_URL}
                >
                    <ArrowLeft size={17} />
                    Academy Website
                </a>

                <div className="fta-partner-form-wrap">

                    {complete ? (

                        <div className="fta-partner-complete">

                            <CheckCircle2 size={56} />

                            <h2>Account created successfully.</h2>

                            <p>
                                Your referral partner account is ready
                                for security verification.
                            </p>

                            <p>
                                Sign in, complete the email and PIN
                                security process, then submit your
                                partnership application.
                            </p>

                            <Link
                                className="fta-partner-submit"
                                to="/referral/login"
                            >
                                Continue to secure sign in
                                <ArrowRight size={19} />
                            </Link>

                        </div>

                    ) : (

                        <>

                            <div className="fta-partner-kicker">
                                <Users size={18} />
                                PARTNERSHIP REGISTRATION
                            </div>

                            <h2>Become a partner.</h2>

                            <p className="fta-partner-intro">
                                Create your official First Tech Academy
                                referral account.
                            </p>

                            {error && (
                                <div
                                    className="fta-partner-error"
                                    role="alert"
                                >
                                    {error}
                                </div>
                            )}

                            <form
                                onSubmit={submit}
                                aria-busy={busy}
                            >

                                <div className="fta-partner-fields">

                                    {FIELDS.map(
                                        ([name, label, type, auto]) => (

                                        <div
                                            key={name}
                                            className={
                                                name === "first_name" ||
                                                name === "last_name"
                                                    ? "fta-partner-half"
                                                    : "fta-partner-full"
                                            }
                                        >

                                            <label htmlFor={name}>
                                                {label}
                                            </label>

                                            <div className="fta-partner-input">

                                                <input
                                                    id={name}
                                                    name={name}
                                                    type={
                                                        visible[name]
                                                            ? "text"
                                                            : type
                                                    }
                                                    autoComplete={auto}
                                                    value={form[name]}
                                                    disabled={busy}
                                                    required
                                                    minLength={
                                                        type === "password"
                                                            ? 8
                                                            : undefined
                                                    }
                                                    maxLength={
                                                        type === "password"
                                                            ? 128
                                                            : name === "phone"
                                                                ? 30
                                                                : name === "email"
                                                                    ? 254
                                                                    : 100
                                                    }
                                                    onChange={event => {
                                                        setForm(previous => ({
                                                            ...previous,
                                                            [name]: event.target.value,
                                                        }));
                                                    }}
                                                />

                                                {type === "password" && (
                                                    <button
                                                        type="button"
                                                        aria-label={
                                                            visible[name]
                                                                ? "Hide password"
                                                                : "Show password"
                                                        }
                                                        onClick={() => {
                                                            setVisible(previous => ({
                                                                ...previous,
                                                                [name]: !previous[name],
                                                            }));
                                                        }}
                                                    >
                                                        {visible[name]
                                                            ? <EyeOff size={18} />
                                                            : <Eye size={18} />}
                                                    </button>
                                                )}

                                            </div>

                                            {errors[name] && (
                                                <small className="fta-partner-field-error">
                                                    {Array.isArray(errors[name])
                                                        ? errors[name].join(" ")
                                                        : String(errors[name])}
                                                </small>
                                            )}

                                        </div>

                                    ))}

                                </div>

                                <div className="fta-partner-security">

                                    <ShieldCheck size={22} />

                                    <p>
                                        Your account requires email
                                        verification and secure sign-in
                                        before partnership approval.
                                    </p>

                                </div>

                                <button
                                    className="fta-partner-submit"
                                    disabled={busy}
                                    type="submit"
                                >
                                    {busy
                                        ? "Creating account…"
                                        : "Create partner account"}

                                    <ArrowRight size={19} />
                                </button>

                            </form>

                            <div className="fta-partner-signin">

                                Already have an account?

                                <Link to="/referral/login">
                                    Sign in
                                </Link>

                                <p>
                                    Existing students and teachers
                                    do not need another account.
                                </p>

                            </div>

                        </>

                    )}

                </div>

                <footer className="fta-partner-footer">
                    © {new Date().getFullYear()} First Tech Academy
                </footer>

            </section>

        </main>
    );
}
