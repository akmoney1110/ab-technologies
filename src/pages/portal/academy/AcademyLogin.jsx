import "./referral/PartnerLogin.css";
// FTA_PARTNER_LOGIN_V2
// FTA_REFERRAL_LOGIN_V1
import { API_BASE_URL, ACADEMY_PUBLIC_URL } from "../../../config/site.js";
import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import './AcademyLogin.css';
import './referral/partnerPremium.css';
import AcademySecurityScreen from '../../../security/AcademySecurityScreen';

const API = (API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
const BRAND = `${import.meta.env.BASE_URL}branding/`;
const ROLES = new Set(['STUDENT', 'TEACHER', 'ADMIN', 'SUPER_ADMIN', 'REFERRAL_PARTNER']);

export default function AcademyLogin({ adminPath = '/portal/dashboard', partnerMode = false, directorMode = false, teacherMode = false }) {
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: '', password: '' });
    const [visible, setVisible] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const pending = useRef(false);
    const [challenge, setChallenge] = useState(null);
    const [stage, setStage] = useState('');
    const [code, setCode] = useState('');
    const [confirmPin, setConfirmPin] = useState('');
    const [confirming, setConfirming] = useState(false);
    const [remember, setRemember] = useState(false);
    const deviceKey = 'fta_trusted_device';
    function restartLogin() { setChallenge(null); setStage(''); setCode(''); setConfirmPin(''); setConfirming(false); setRemember(false); setError(''); setForm(old => ({ ...old, password: '' })); }

    const change = e => setForm(old => ({ ...old, [e.target.name]: e.target.value }));
    async function submit(e, action = stage) {
        e.preventDefault();
        if (pending.current) return;
        if (challenge && action === 'setup' && code !== confirmPin) { setError('PINs do not match.'); return; }
        pending.current = true; setLoading(true); setError('');
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 30000);
        try {
            const response = await fetch(`${API}/api/auth/academy/login/${challenge ? "verify/" : ""}`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(challenge ? { challenge, action, ...(action !== "email" ? { code } : {}), remember } : { email: form.email.trim(), password: form.password, device_token: localStorage.getItem(deviceKey) || "" }), signal: controller.signal,
            });
            const data = await response.json().catch(() => ({}));
            if (!response.ok) throw new Error(typeof data.detail === 'string' ? data.detail : 'Unable to sign in. Check your credentials.');
            if (data.stage) { if (data.challenge) setChallenge(data.challenge); setStage(data.stage); setCode(''); setConfirmPin(''); setConfirming(false); setForm(old => ({ ...old, password: '' })); return; }
            if (data.device_token) localStorage.setItem(deviceKey, data.device_token);
            else if (stage === 'setup' || stage === 'otp') localStorage.removeItem(deviceKey);
            const role = String(data.user?.role || '').toUpperCase();
            if (teacherMode && role !== 'TEACHER') throw new Error('Faculty access requires an authorized teacher account.');
            if (directorMode && role !== 'SUPER_ADMIN') throw new Error('Director access is restricted to authorized administrators.');
            if (!ROLES.has(role)) throw new Error('This account is not authorized to access the Academic Portal.');
            if (!data.access || !data.refresh) throw new Error('Invalid authentication response.');
            setChallenge(null); setStage(''); setCode(''); setConfirmPin(''); setConfirming(false);
            console.table({
                login_user_id: data.user?.id,
                login_email: data.user?.email,
                login_role: data.user?.role,
                access_received: Boolean(data.access),
                api_server: API
            });

            let destination = adminPath;
            if (role === 'SUPER_ADMIN') destination = '/portal/academy/director';

            if (role === 'REFERRAL_PARTNER') {
                destination = '/portal/academy/referral';
            }
            if (role === 'TEACHER') destination = '/portal/academy/teacher';
            if (role === 'STUDENT' && !partnerMode) {
                const professional = await fetch(
                    `${API}/api/learning/professional/preview/`,
                    {
                        headers: {
                            Authorization: `Bearer ${data.access}`
                        },
                        signal: controller.signal,
                        cache: 'no-store',
                    }
                );

                if (professional.ok) {
                    const preview = await professional.json();

                    if (preview.preview !== true) {
                        throw new Error('Invalid professional access response.');
                    }

                    destination = '/portal/academy/professional';
                } else if (professional.status === 404) {
                const result = await fetch(`${API}/api/learning/student/my-enrollment/`, {
                    headers: { Authorization: `Bearer ${data.access}` }, signal: controller.signal,
                });
                if (result.status === 404) destination = '/academy/enroll';
                else {
                    const enrollment = await result.json().catch(() => ({}));
                    if (!result.ok) throw new Error('Unable to verify your academic enrollment. Please sign in again.');
                    destination = enrollment.enrolled === true && enrollment.enrollment ? '/portal/academy' : '/academy/enroll';
                }
                } else {
                    throw new Error(
                        'Unable to verify professional access. Please try again.'
                    );
                }
            }
            if (partnerMode) {
                destination = '/portal/academy/referral';
            }

            localStorage.setItem('access_token', data.access);
            localStorage.setItem('refresh_token', data.refresh);
            localStorage.setItem('ab_user', JSON.stringify(data.user));
            navigate(destination, { replace: true });
        } catch (err) {
            setError(err.name === 'AbortError' ? 'The connection timed out. Please try again.' : err.message || 'Unable to sign in.');
        } finally { clearTimeout(timeout); pending.current = false; setLoading(false); }
    }
    const [recover, setRecover] = useState(false);
    if (challenge) return <AcademySecurityScreen
        title={stage === 'setup' ? confirming ? 'Confirm your PIN' : 'Create your PIN' : stage === 'pin' ? 'Enter your PIN' : 'Verify your email'}
        description={stage === 'setup' ? confirming ? 'Enter the same six digits again.' : 'Choose a six-digit security PIN.' : stage === 'pin' ? 'Enter your security PIN to sign in.' : 'Enter the six-digit code sent to your email.'}
        value={stage === 'setup' && confirming ? confirmPin : code}
        onChange={value => { setError(''); if (stage === 'setup' && confirming) setConfirmPin(value); else setCode(value); }}
        busy={loading} error={error} emailCode={stage === 'otp'}
        actionLabel={stage === 'setup' && !confirming ? 'Continue' : 'Verify and continue'}
        onSubmit={e => { if (stage === 'setup' && !confirming) { setConfirming(true); setConfirmPin(''); setError(''); } else submit(e, stage); }}
        secondary={<>
            {stage === 'setup' && confirming && <button type="button" className="fta-secure-signout" disabled={loading} onClick={() => { setConfirming(false); setConfirmPin(''); setCode(''); setError(''); }}>Choose another PIN</button>}
            {stage !== 'setup' && <button type="button" className="fta-secure-signout" disabled={loading} onClick={e => submit(e, 'email')}>{stage === 'pin' ? 'Use email code instead' : 'Resend email code'}</button>}
            <button type="button" className="fta-secure-signout" disabled={loading} onClick={restartLogin}><ArrowLeft size={16}/> Back to sign in</button>
        </>}
    >{(stage === 'otp' || (stage === 'setup' && confirming)) && <label className="fta-security-trust"><input type="checkbox" checked={remember} disabled={loading} onChange={e => setRemember(e.target.checked)}/> Trust this private device for 30 days</label>}</AcademySecurityScreen>;
    return <main className={`fta-login ${partnerMode ? "partner-auth fta-partner-login-v2" : ""}`}>
        <aside className="fta-login-brand">
            <img className="fta-login-watermark" src={`${BRAND}780A0664-DCB9-47E9-8522-CB1E1AA1F8CB.PNG`} alt="" />
            <div className="fta-login-identity"><img src={`${BRAND}83AFE3E8-538C-4555-83CD-5DF49CDB5705.PNG`} alt="First Tech Academy" /><div><strong>FIRST TECH ACADEMY</strong><small>{directorMode ? 'OFFICE OF THE DIRECTOR' : teacherMode ? 'FACULTY PORTAL' : partnerMode ? 'PARTNER PORTAL' : 'ACADEMIC PORTAL'}</small></div></div>
            <div className="fta-login-message"><span>{partnerMode
        ? "PARTNERSHIP & GROWTH"
        : "KNOWLEDGE · PRACTICE · EXCELLENCE"}</span><h2>{directorMode ? 'Leadership. Integrity. Excellence.' : partnerMode ? 'Connect people. Create opportunity. Grow with us.' : 'Your future in technology starts here.'}</h2><p>{partnerMode ? 'A rewarding partnership built around education, opportunity and shared success.' : 'Learn. Build. Innovate.'}</p></div>
            <div className="fta-login-brand-footer">First Tech Academy <span>{partnerMode ? 'Partner access' : 'Academic access'}</span></div>
        </aside>
        <section className="fta-login-main">
            <a
                className="fta-login-back"
                href={ACADEMY_PUBLIC_URL}
            >
                <ArrowLeft size={17} />
                Academy Website
            </a>
            <div className="fta-login-form-wrap">
                {recover ? <Recovery initialEmail={form.email} onBack={email => { setForm({ email, password: "" }); setVisible(false); setError(""); setRecover(false); }} /> : <>
                    <div className="fta-login-kicker"><ShieldCheck size={18} /> {directorMode ? 'RESTRICTED DIRECTOR ACCESS' : partnerMode ? 'PARTNER ACCESS' : 'ACADEMIC ACCESS'}</div>
                    <h1>Welcome back.</h1><p className="fta-login-intro">{partnerMode
        ? "Sign in to manage your referrals, earnings and partner account."
        : "Sign in to your First Tech Academy account."}</p>
                    {error && <div className="fta-login-error" role="alert">{error}</div>}
                    <form onSubmit={e => submit(e)} aria-busy={loading}>
                        <label htmlFor="fta-login-email">Email address</label>
                        <div className="fta-login-field"><Mail size={19} /><input id="fta-login-email" name="email" type="email" autoComplete="username" placeholder="Enter your email address" required disabled={loading} value={form.email} onChange={change} /></div>
                        <label htmlFor="fta-login-password">Password</label>
                        <div className="fta-login-field"><Lock size={19} /><input id="fta-login-password" name="password" type={visible ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" required disabled={loading} value={form.password} onChange={change} /><button type="button" aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible(v => !v)}>{visible ? <EyeOff size={19} /> : <Eye size={19} />}</button></div>
                        <button type="button" className="fta-recovery-link fta-forgot" disabled={loading} onClick={() => { setError(""); setForm(old => ({ ...old, password: "" })); setRecover(true); }}>Forgot password?</button>
                        <button className="fta-login-submit" type="submit" disabled={loading}>{loading ? <><span className="fta-login-spinner" /> Signing in…</> : <>{partnerMode ? 'Sign in to partner workspace' : 'Sign in to Academy'} <ArrowRight size={19} /></>}</button>
                    </form></>}
                
                {!recover && !directorMode && (
                    <div className="fta-login-registration">
                        <div className="fta-login-registration-divider">
                            <span>{partnerMode
        ? "Not yet a partner?"
        : "New to First Tech Academy?"}</span>
                        </div>

                        <Link
                            to={partnerMode ? "/referral/register" : "/academy/register"}
                            className="fta-login-register-button"
                        >
                            <span>{partnerMode ? 'Create partner account' : 'Create student account'}</span>
                            <ArrowRight size={18} />
                        </Link>

                        <p>
                            {partnerMode
        ? "Join our partnership programme and help create new opportunities."
        : "Begin your journey in technology education."}
                        </p>
                    </div>
                )}

                <div className="fta-login-note"><ShieldCheck size={20} /><p>{partnerMode
        ? "Secure access to your First Tech Academy partner account."
        : "For students, teachers, referral partners and authorized academy administrators."}</p></div>
            </div>
            <footer>© {new Date().getFullYear()} First Tech Academy</footer>
        </section>
    </main>;
}

function Recovery({ initialEmail, onBack }) {
    const [stage, setStage] = useState('request');
    const [email, setEmail] = useState(initialEmail);
    const [code, setCode] = useState('');
    const [token, setToken] = useState('');
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [show, setShow] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [expires, setExpires] = useState(0);
    const [resend, setResend] = useState(0);
    const [now, setNow] = useState(Date.now());
    const lock = useRef(false);
    const focus = useRef(null);
    useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
    useEffect(() => { focus.current?.focus(); }, [stage]);
    const remaining = Math.max(0, Math.ceil((expires - now) / 1000));
    const wait = Math.max(0, Math.ceil((resend - now) / 1000));
    const clock = n => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
    const strength = [password.length >= 8, password.length >= 12, /[a-z]/.test(password) && /[A-Z]/.test(password), /[0-9]/.test(password) && /[^a-zA-Z0-9]/.test(password)].filter(Boolean).length;
    async function action(kind) {
        if (lock.current) return;
        if (kind === 'verify' && (!remaining || !/^[0-9]{6}$/.test(code))) { setError('Enter a valid, unexpired six-digit code.'); return; }
        if (kind === 'reset' && (!remaining || password.length < 8 || password !== confirm)) { setError(!remaining ? 'Reset authorization expired. Request a new code.' : 'Enter matching passwords of at least eight characters.'); return; }
        lock.current = true; setBusy(true); setError('');
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 30000);
        try {
            const address = email.trim();
            const body = kind === 'request' ? { email: address } : kind === 'verify' ? { email: address, code } : { email: address, reset_token: token, password, password_confirm: confirm };
            const response = await fetch(`${API}/api/auth/academy/password/${kind}/`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: controller.signal });
            const data = await response.json().catch(() => ({}));
            if (!response.ok) throw new Error(typeof data.detail === 'string' ? data.detail : Object.values(data).flat().filter(v => typeof v === 'string').join(' ') || 'Unable to complete request.');
            const time = Date.now(); setNow(time);
            if (kind === 'request') { setEmail(address); setCode(''); setToken(''); setPassword(''); setConfirm(''); setExpires(time + (data.expires_in || 300) * 1000); setResend(time + (data.resend_after || 60) * 1000); setStage('verify'); focus.current?.focus(); }
            else if (kind === 'verify') { if (!data.reset_token) throw new Error('Missing reset authorization. Request a new code.'); setToken(data.reset_token); setCode(''); setExpires(time + (data.expires_in || 600) * 1000); setStage('reset'); }
            else { setToken(''); setPassword(''); setConfirm(''); setStage('done'); }
        } catch (err) { setError(err.name === 'AbortError' ? 'Connection timed out. If you submitted a new password, try signing in before requesting another code.' : err.message || 'Request failed.'); }
        finally { clearTimeout(timeout); lock.current = false; setBusy(false); }
    }
    const submit = e => { e.preventDefault(); action(stage); };
    const restart = () => { setStage('request'); setToken(''); setCode(''); setPassword(''); setConfirm(''); setError(''); };
    const titles = { request: 'Forgot password?', verify: 'Verify your identity', reset: 'Create new password', done: 'Password updated.' };
    return <div className="fta-recovery" key={stage}>
        <div className="fta-login-kicker"><ShieldCheck size={18} /> ACCOUNT RECOVERY</div>
        <h1>{titles[stage]}</h1>
        <p className="fta-login-intro">{stage === 'request' ? 'Enter your registered email address.' : stage === 'verify' ? `If an eligible account exists, a code has been requested for ${email}. Check your inbox and spam folder.` : stage === 'reset' ? 'Choose a strong, unique password for your account.' : 'Your password has been successfully changed. Sign in with your new password.'}</p>
        {error && <div className="fta-login-error" role="alert">{error}</div>}
        {stage === 'done' ? <button className="fta-login-submit" onClick={() => onBack(email)}>Return to sign in <ArrowRight size={19} /></button> : <form onSubmit={e => submit(e)} aria-busy={busy}>
            {stage === 'request' && <><label htmlFor="recovery-email">Email address</label><div className="fta-login-field"><Mail size={19} /><input ref={focus} id="recovery-email" type="email" autoComplete="email" required value={email} disabled={busy} onChange={e => setEmail(e.target.value)} /></div></>}
            {stage === 'verify' && <><label htmlFor="recovery-code">Six-digit verification code</label><div className="fta-otp-wrap"><div className="fta-otp-cells" aria-hidden="true">{Array.from({ length: 6 }, (_, i) => <span key={i} className={i === code.length ? 'active' : ''}>{code[i] || '–'}</span>)}</div><input ref={focus} id="recovery-code" className="fta-otp-input" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" required value={code} disabled={busy} onChange={e => setCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))} /></div><p className="fta-recovery-meta">{remaining ? `Code expires in ${clock(remaining)}` : 'Code expired. Request another code.'}</p></>}
            {stage === 'reset' && <><label htmlFor="recovery-password">New password</label><div className="fta-login-field"><Lock size={19} /><input ref={focus} id="recovery-password" type={show ? 'text' : 'password'} autoComplete="new-password" required minLength={8} maxLength={128} disabled={busy} value={password} onChange={e => setPassword(e.target.value)} /><button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(v => !v)}>{show ? <EyeOff size={19} /> : <Eye size={19} />}</button></div><div className="fta-strength" aria-hidden="true">{[1, 2, 3, 4].map(n => <span key={n} className={n <= strength ? 'filled' : ''} />)}</div><p className="fta-recovery-meta">{password ? ['Very weak', 'Weak', 'Fair', 'Good', 'Strong'][strength] : 'At least eight characters'} · Use a unique password.</p><label htmlFor="recovery-confirm">Confirm password</label><div className="fta-login-field"><Lock size={19} /><input id="recovery-confirm" type={showConfirm ? 'text' : 'password'} autoComplete="new-password" required maxLength={128} disabled={busy} value={confirm} onChange={e => setConfirm(e.target.value)} /><button type="button" aria-label={showConfirm ? 'Hide confirmation' : 'Show confirmation'} onClick={() => setShowConfirm(v => !v)}>{showConfirm ? <EyeOff size={19} /> : <Eye size={19} />}</button></div><p className="fta-recovery-meta">{remaining ? `Authorization expires in ${clock(remaining)}` : 'Authorization expired.'}</p></>}
            <button className="fta-login-submit" disabled={busy || (stage !== 'request' && !remaining) || (stage === 'verify' && code.length !== 6)} type="submit">{busy ? <><span className="fta-login-spinner" /> Please wait…</> : <>{stage === 'request' ? 'Send verification code' : stage === 'verify' ? 'Verify code' : 'Reset password'} <ArrowRight size={19} /></>}</button>
            {stage === 'verify' && <div className="fta-recovery-actions"><button type="button" className="fta-recovery-link" disabled={busy || wait > 0} onClick={() => action('request')}>{wait ? `Resend in ${clock(wait)}` : 'Resend code'}</button><button type="button" className="fta-recovery-link" disabled={busy} onClick={restart}>Change email</button></div>}
            {stage === 'reset' && <button type="button" className="fta-recovery-link" disabled={busy} onClick={restart}>Request another code</button>}
            <button type="button" className="fta-recovery-link fta-recovery-back" disabled={busy} onClick={() => onBack(email)}><ArrowLeft size={16} /> Back to sign in</button>
        </form>}
    </div>;
}
