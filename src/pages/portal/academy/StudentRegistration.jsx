import { API_BASE_URL, ACADEMY_PUBLIC_URL } from "../../../config/site.js";
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    GraduationCap,
    User,
    Mail,
    Phone,
    Lock,
    ArrowRight, Eye, EyeOff,
    Loader2,
    BriefcaseBusiness, CheckCircle2, ArrowLeft, Info,
} from "lucide-react";

import "./StudentRegistrationOTP.css";

const BRAND = `${import.meta.env.BASE_URL}branding/`;
const API_URL =
    API_BASE_URL || "http://127.0.0.1:8000";

export default function StudentRegistration() {
    const navigate = useNavigate();

    // FTA_REFERRAL_FIELD_V1
    const initialReferral = (
        new URLSearchParams(window.location.search)
            .get("ref") || ""
    ).trim().toUpperCase().slice(0, 32);

    const [referralStatus, setReferralStatus] = useState("");
    const [referralChecking, setReferralChecking] = useState(false);
    const [checkedReferral, setCheckedReferral] = useState("");


    const [visible, setVisible] = useState({});
    const [division, setDivision] = useState("");
    const [step, setStep] = useState(1);
    const [registered, setRegistered] = useState(false);
    const [form, setForm] = useState({
        first_name: "",
        last_name: "",
        email: "",
        phone: "",
        password: "",
        password_confirm: "",
        referral_code: initialReferral,
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [fieldErrors, setFieldErrors] = useState({});

    const [code, setCode] = useState("");
    const [email, setEmail] = useState("");
    const [notice, setNotice] = useState("");
    const [deadline, setDeadline] = useState(0);
    const [cooldown, setCooldown] = useState(0);
    const [now, setNow] = useState(Date.now());
    const [verified, setVerified] = useState(false);
    useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
    const seconds = Math.max(0, Math.ceil((deadline-now)/1000));
    const wait = Math.max(0, Math.ceil((cooldown-now)/1000));
    const clock = n => `${Math.floor(n/60)}:${String(n%60).padStart(2,"0")}`;
    async function authRequest(path, method="GET", body) {
        const response = await fetch(`${API_URL.replace(/\/$/, "")}${path}`, {method, headers: {"Content-Type":"application/json", Authorization:`Bearer ${localStorage.getItem("access_token")}`}, ...(body ? {body:JSON.stringify(body)} : {})});
        const data = await response.json();
        if (!response.ok) { const err = new Error(typeof data.detail === "string" ? data.detail : "Request failed. Please try again."); err.retry = data.retry_after; throw err; }
        return data;
    }
    async function sendCode() {
        setError(""); setNotice(""); setLoading(true);
        try {
            const data = await authRequest("/api/auth/email/send-otp/", "POST");
            if (data.is_email_verified) { setVerified(true); return; }
            setDeadline(Date.now()+data.expires_in*1000); setCooldown(Date.now()+data.resend_after*1000);
            setCode(""); setNotice("Verification code sent. Check your inbox and spam folder.");
        } catch (err) { if(err.retry) setCooldown(Date.now()+Number(err.retry)*1000); setError(err.message); }
        finally { setLoading(false); }
    }
    async function finishVerification(event) {
        event.preventDefault(); setLoading(true); setError("");
        try {
            if (!verified) {
                await authRequest("/api/auth/email/verify-otp/", "POST", {code});
                setVerified(true);
            }
            const user = JSON.parse(localStorage.getItem("ab_user") || "{}");
            localStorage.setItem("ab_user", JSON.stringify({...user,is_email_verified:true}));
            await authRequest("/api/learning/admission/pathway/", "PUT", {division});
            sessionStorage.removeItem("fta_pending_division");
            navigate("/academy/enroll", {replace:true});
        } catch(err) { setError(err.message); } finally { setLoading(false); }
    }
    useEffect(() => {
        const pending = sessionStorage.getItem("fta_pending_division");
        if (!["ACADEMY","PROFESSIONAL"].includes(pending) || !localStorage.getItem("access_token")) return;
        authRequest("/api/auth/email/status/").then(data => {
            setDivision(pending); setRegistered(true); setEmail(data.email); setVerified(data.is_email_verified); setStep(3);
            setDeadline(Date.now()+data.expires_in*1000);
        }).catch(() => setError("Unable to restore verification. Please sign in again."));
    }, []);

    function handleChange(event) {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));

        setFieldErrors((previous) => ({
            ...previous,
            [name]: "",
        }));
    }

    async function checkReferral() {
        const value = form.referral_code.trim().toUpperCase();

        setReferralStatus("");
        setCheckedReferral("");

        if (!value) return;

        setReferralChecking(true);

        try {
            const response = await fetch(
                `${API_URL.replace(/\/$/, "")}/api/academy-finance/referrals/validate/`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        referral_code: value
                    })
                }
            );

            const data = await response.json();

            if (!response.ok || !data.valid) {
                setReferralStatus(
                    data.message || "Referral code unavailable."
                );
                return;
            }

            setCheckedReferral(value);
            setReferralStatus("Referral code verified.");

        } catch {
            setReferralStatus(
                "Unable to verify now. The code will be checked during registration."
            );
        } finally {
            setReferralChecking(false);
        }
    }

    async function handleSubmit(event) {
        event.preventDefault();

        if (!division) { setStep(1); return; }
        if (!registered && (form.password.length < 8 || form.password !== form.password_confirm)) {
            setError("Use at least 8 characters and make sure both passwords match.");
            return;
        }
        setLoading(true);
        setError("");
        setFieldErrors({});

        try {
            if (!registered) {
                const response = await fetch(
                    `${API_URL}/api/auth/students/register/`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                        },
                        body: JSON.stringify(form),
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    if (typeof data === "object" && data !== null) {
                        setFieldErrors(data);
                    }

                    setError(
                        data.detail ||
                        data.message ||
                        "Unable to complete registration. Please check your details."
                    );

                    return;
                }

                if (!data.access || !data.refresh || !data.user) {
                    throw new Error("Account response did not contain login credentials. Please sign in before continuing.");
                }
                // Save authentication credentials for the enrollment step.
                localStorage.setItem("access_token", data.access);
                localStorage.setItem("refresh_token", data.refresh);
                localStorage.setItem("ab_user", JSON.stringify(data.user));

                setRegistered(true);
            }
            sessionStorage.setItem("fta_pending_division", division);
            setEmail(form.email.trim());
            setForm(old => ({...old,password:"",password_confirm:""}));
            setStep(3);
            await sendCode();

        } catch (err) {
            setError(
                err.message || "Unable to connect to the server. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }

    function getFieldError(name) {
        const value = fieldErrors[name];

        if (!value) return "";

        return Array.isArray(value)
            ? value.join(" ")
            : typeof value === "string"
                ? value
                : "";
    }

    const fields = [
        {
            name: "first_name",
            label: "First name",
            placeholder: "Enter your first name",
            icon: User,
            type: "text",
        },
        {
            name: "last_name",
            label: "Last name",
            placeholder: "Enter your last name",
            icon: User,
            type: "text",
        },
        {
            name: "email",
            label: "Email address",
            placeholder: "you@example.com",
            icon: Mail,
            type: "email",
        },
        {
            name: "phone",
            label: "Phone number",
            placeholder: "Enter your phone number",
            icon: Phone,
            type: "tel",
        },
        {
            name: "password",
            label: "Password",
            placeholder: "At least 8 characters",
            icon: Lock,
            type: "password",
        },
        {
            name: "password_confirm",
            label: "Confirm password",
            placeholder: "Enter your password again",
            icon: Lock,
            type: "password",
        },
    ];

    return (
        <div className="fta-register">

            <div className="fta-register-shell">

                <div className="fta-register-header">
                    <a
                        href={ACADEMY_PUBLIC_URL}
                        className="fta-register-website-link"
                    >
                        <ArrowLeft size={16} />
                        Academy Website
                    </a>
    

                    <img className="fta-register-logo" src={`${BRAND}83AFE3E8-538C-4555-83CD-5DF49CDB5705.PNG`} alt="First Tech Academy" />

                    <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-[#10254C]">
                        First Tech Academy
                    </p>

                    <h1 className="text-3xl font-bold text-slate-900 ">
                        Student Registration
                    </h1>

                    <p className="mt-3 text-slate-600 ">
                        Choose how you want to learn technology, then create your account.
                    </p>

                </div>

                <div className={`fta-register-panel ${step !== 1 ? "fta-account-panel" : ""}`} style={{ "--fta-crest": `url("${BRAND}780A0664-DCB9-47E9-8522-CB1E1AA1F8CB.PNG")` }}>

                    <div className="mb-8">

                        <div className="mb-3 flex items-center justify-between text-sm">
                            <span className="font-semibold text-[#10254C]">
                                Step {step} of 3
                            </span>

                            <span className="text-slate-500">
                                {step === 1 ? "Choose your learning pathway" : step === 2 ? "Create your account" : "Verify your email"}
                            </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-slate-200 ">
                            <div className={`h-full rounded-full bg-[#10254C] transition-all ${step === 1 ? "w-1/3" : step === 2 ? "w-2/3" : "w-full"}`} />
                        </div>

                    </div>

                    {error && (
                        <div role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700   ">
                            {error}
                        </div>
                    )}

                    {step === 1 ? (
                        <section aria-labelledby="pathway-heading" className="space-y-6">
                            <div className="text-center">
                                <h2 id="pathway-heading" className="text-2xl font-bold">What would you like to learn?</h2>
                                <p className="mt-2 text-sm text-slate-500">Choose one of the two independent learning pathways.</p>
                            </div>
                            <div className="grid gap-5 md:grid-cols-2" role="radiogroup" aria-label="Learning pathway">
                                {[
                                    { id: "ACADEMY", Icon: GraduationCap, title: "Academic Programme", subtitle: "Forms 1–6 · Learn step by step", description: "Start with the basics of computers and build your skills gradually. Forms are technology learning levels, not secondary school classes.", points: ["Form 1: Learn from the beginning, even if you have never used a computer.", "Forms 2–3: Build your digital and technical knowledge.", "After passing Form 3: Choose software development, hardware or networking for Forms 4–6.", "Study independently or with a live teacher.", "Form 1 self-paced learning is free. Official documents are paid.", "Direct entry into Forms 2–6 requires an entrance exam."], note: "Best for learners who want a strong foundation and a structured learning journey." },
                                    { id: "PROFESSIONAL", Icon: BriefcaseBusiness, title: "Professional Courses", subtitle: "Learn a specific career skill", description: "Choose a particular technology course and focus directly on the skills you need for that career.", points: ["For example, data analysis or other specialized technology courses, subject to availability.", "You do not need to complete Forms 1–6 first.", "Each course has its own entry requirements.", "Take a course-specific entrance assessment to demonstrate the required basic skills.", "Pay the course fee after qualifying."], note: "Best for learners who already have the required basic knowledge and want a specific career skill." },
                                ].map(({ id, Icon, title, subtitle, description, points, note }) => (
                                    <label key={id} className={`relative flex cursor-pointer flex-col gap-4 rounded-2xl border-2 p-6 transition focus-within:ring-2 focus-within:ring-[#C4A265] ${division === id ? "border-[#10254C] bg-[#F8F3E9] " : "border-slate-200  hover:border-[#C4A265]"}`}>
                                        <input type="radio" name="division" value={id} checked={division === id} onChange={() => setDivision(id)} className="absolute right-5 top-5 h-5 w-5 accent-[#10254C]" />
                                        <img className="fta-path-logo" src={`${BRAND}${id === "ACADEMY" ? "83AFE3E8-538C-4555-83CD-5DF49CDB5705.PNG" : "780A0664-DCB9-47E9-8522-CB1E1AA1F8CB.PNG"}`} alt="" />
                                        <div><h3 className="text-xl font-bold">{title}</h3><p className="mt-1 text-sm font-semibold text-[#10254C]">{subtitle}</p></div>
                                        <p className="text-sm leading-6 text-slate-600 ">{description}</p>
                                        <ul className="space-y-3">{points.map(point => <li key={point} className="flex gap-2 text-sm leading-6"><CheckCircle2 size={17} className="mt-1 shrink-0 text-[#10254C]" />{point}</li>)}</ul>
                                        <p className="mt-auto rounded-xl bg-slate-100 p-3 text-sm ">{note}</p>
                                    </label>
                                ))}
                            </div>
                            <div className="flex gap-3 rounded-xl border border-slate-200 p-4 "><Info className="shrink-0 text-[#10254C]" /><div><strong>Not sure?</strong><p className="mt-1 text-sm leading-6">If you are new to computers, choose Forms 1–6 and start at Form 1. If you already have basic skills and want to study a specific subject, choose Professional Courses. Both use the same student account.</p></div></div>
                            <button type="button" disabled={!division} onClick={() => { setStep(2); setError(""); }} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#10254C] px-5 py-4 font-semibold text-white disabled:opacity-50">Continue <ArrowRight size={19} /></button>
                        </section>
                    ) : step === 3 ? (
                        <form className="fta-otp" onSubmit={finishVerification}>
                            <div className="fta-otp-icon"><Mail size={32}/></div>
                            <h2>{verified ? "Email verified" : "Verify your email address"}</h2>
                            <p>{verified ? "Your account is ready. Continue to enrollment." : "Enter the six-digit verification code sent to your email address."}</p>
                            <strong className="fta-otp-email">{email}</strong>
                            {!verified && <><label htmlFor="fta-code">Verification code</label>
                            <input id="fta-code" className="fta-otp-code" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={code} onChange={e=>setCode(e.target.value.replace(/[^0-9]/g, "").slice(0,6))} placeholder="000000" required disabled={loading}/>
                            <p role="status">{notice || (seconds ? "Enter your latest code." : "Request a new code if needed.")}</p>
                            <p>{seconds ? `Code expires in ${clock(seconds)}` : "No active countdown"}</p></>}
                            <button className="fta-otp-submit" disabled={loading || (!verified && code.length!==6)} type="submit">{loading ? "Please wait…" : verified ? "Continue to enrollment" : "Verify email & continue"}</button>
                            {!verified && <button type="button" className="fta-otp-resend" disabled={loading || wait>0} onClick={sendCode}>{wait ? `Resend code in ${clock(wait)}` : "Send / resend verification code"}</button>}
                        </form>
                    ) : (<>
                        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 ">
                            <div><p className="text-xs text-slate-500">Selected pathway</p><strong>{division === "ACADEMY" ? "Academic Programme · Forms 1–6" : "Professional Courses"}</strong></div>
                            <button type="button" disabled={loading || registered} onClick={() => { setStep(1); setError(""); }} className="flex items-center gap-2 text-sm font-semibold text-[#10254C]"><ArrowLeft size={16} /> Change</button>
                        </div>
                        <form onSubmit={handleSubmit} className="fta-account-form space-y-5">

                            {!registered && <div className="grid gap-5 sm:grid-cols-2">

                                {fields.map((field) => {
                                    const Icon = field.icon;
                                    const fieldError = getFieldError(field.name);

                                    return (
                                        <div key={field.name}>

                                            <label
                                                htmlFor={field.name}
                                                className="mb-2 block text-sm font-medium text-slate-700 "
                                            >
                                                {field.label}
                                            </label>

                                            <div className="relative">

                                                <Icon
                                                    size={18}
                                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                                />

                                                <input
                                                    id={field.name}
                                                    name={field.name}
                                                    type={field.type === "password" && visible[field.name] ? "text" : field.type}
                                                    value={form[field.name]}
                                                    onChange={handleChange}
                                                    placeholder={field.placeholder}
                                                    disabled={loading}
                                                    required
                                                    autoComplete={
                                                        field.name === "password_confirm"
                                                            ? "new-password"
                                                            : field.name === "password"
                                                                ? "new-password"
                                                                : ({ first_name: "given-name", last_name: "family-name", phone: "tel", email: "email" }[field.name] || field.name)
                                                    }
                                                    aria-invalid={Boolean(fieldError)}
                                                    aria-describedby={fieldError ? `${field.name}-error` : undefined}
                                                    className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-12 text-slate-900 outline-none transition focus:border-[#10254C] focus:ring-2 focus:ring-[#C4A265]/20   "
                                                />
                                                {field.type === "password" && <button className="fta-password-toggle" type="button" aria-label={visible[field.name] ? "Hide password" : "Show password"} onClick={() => setVisible(old => ({ ...old, [field.name]: !old[field.name] }))}>{visible[field.name] ? <EyeOff size={18} /> : <Eye size={18} />}</button>}
                                            </div>

                                            {fieldError && (
                                                <p id={`${field.name}-error`} className="mt-1 text-xs text-red-500">
                                                    {fieldError}
                                                </p>
                                            )}

                                        </div>
                                    );
                                })}

                            </div>}

                            
                            {!registered && (
                                <section className="fta-referral-registration">
                                    <div className="fta-referral-heading">
                                        <span>Referral information</span>
                                        <small>Optional</small>
                                    </div>

                                    <p>
                                        Were you referred to First Tech Academy?
                                        Enter your referral partner's code.
                                    </p>

                                    <label htmlFor="referral_code">
                                        Referral code
                                    </label>

                                    <div className="fta-referral-input-row">
                                        <input
                                            id="referral_code"
                                            name="referral_code"
                                            value={form.referral_code}
                                            placeholder="FTA-XXXXXXXXXX"
                                            maxLength={32}
                                            autoComplete="off"
                                            spellCheck={false}
                                            disabled={loading}
                                            onChange={event => {
                                                setForm(previous => ({
                                                    ...previous,
                                                    referral_code: event.target.value.toUpperCase()
                                                }));
                                                setReferralStatus("");
                                                setCheckedReferral("");
                                                setFieldErrors(previous => ({
                                                    ...previous,
                                                    referral_code: ""
                                                }));
                                            }}
                                        />

                                        <button
                                            type="button"
                                            onClick={checkReferral}
                                            disabled={
                                                loading ||
                                                referralChecking ||
                                                !form.referral_code.trim()
                                            }
                                        >
                                            {referralChecking
                                                ? "Checking..."
                                                : "Verify"}
                                        </button>
                                    </div>

                                    {referralStatus && (
                                        <div
                                            role="status"
                                            className={
                                                checkedReferral &&
                                                checkedReferral === form.referral_code.trim().toUpperCase()
                                                    ? "fta-referral-valid"
                                                    : "fta-referral-message"
                                            }
                                        >
                                            {referralStatus}
                                        </div>
                                    )}

                                    {getFieldError("referral_code") && (
                                        <p role="alert" className="fta-referral-error">
                                            {getFieldError("referral_code")}
                                        </p>
                                    )}

                                    <small>
                                        You can register without a referral code.
                                    </small>
                                </section>
                            )}

                            {!registered && <div className="fta-password-hint" aria-live="polite"><strong>Password requirements</strong><span>{form.password.length >= 8 ? "✓" : "○"} At least 8 characters</span><span>{form.password && form.password === form.password_confirm ? "✓" : "○"} Passwords match</span></div>}
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#10254C] px-5 py-3.5 font-semibold text-white transition hover:bg-[#091831] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 size={19} className="animate-spin" />
                                        {registered ? "Saving pathway..." : "Creating account..."}
                                    </>
                                ) : (
                                    <>
                                        {registered ? "Retry saving pathway" : "Create account and continue"}
                                        <ArrowRight size={19} />
                                    </>
                                )}
                            </button>

                        </form>
                    </>)}

                    <p className="mt-6 text-center text-sm text-slate-500">
                        Already have an account?{" "}
                        <Link
                            to="/academy/login"
                            className="fta-register-signin-button"
                        >
                            Sign in
                        </Link>
                    </p>

                </div>

                <p className="mt-6 text-center text-xs text-slate-500">
                    First Tech Academy · Education. Simplified.
                </p>

            </div>

        </div>
    );
}