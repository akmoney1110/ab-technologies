import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Delete } from "lucide-react";
import "./AcademyScreenLock.css";

export default function AcademySecurityScreen({ title, description, value = "", onChange, onSubmit, busy = false, error, actionLabel = "Continue", emailCode = false, children, secondary, showCode = true }) {
    const input = useRef(null);
    useEffect(() => { input.current?.focus(); }, [title]);
    return createPortal(<section className="fta-secure-screen" role="dialog" aria-modal="true" aria-label={title}>
        <div className="fta-lock-background" aria-hidden="true"><img src={`${import.meta.env.BASE_URL}branding/780A0664-DCB9-47E9-8522-CB1E1AA1F8CB.PNG`} alt="" /></div>
        <div className="fta-minimal-logo"><img src={`${import.meta.env.BASE_URL}branding/83AFE3E8-538C-4555-83CD-5DF49CDB5705.PNG`} alt="First Tech Academy" /></div>
        <div className="fta-secure-card">
            <h1>{title}</h1><p>{description}</p>
            {error && <div className="fta-secure-error" role="alert">{error}</div>}
            {showCode ? <form onSubmit={e => { e.preventDefault(); if (!busy && value.length === 6) onSubmit(e); }} aria-busy={busy}>
                <input ref={input} aria-label={emailCode ? "Six-digit email code" : "Six-digit security PIN"} type={emailCode ? "text" : "password"} inputMode="numeric" autoComplete={emailCode ? "one-time-code" : "off"} pattern="[0-9]{6}" maxLength={6} required value={value} disabled={busy} onChange={e => onChange(e.target.value.replace(/\D/g, "").slice(0,6))} />
                <div className="fta-secure-keypad">{["1","2","3","4","5","6","7","8","9","","0","delete"].map((key,i) => key ? <button key={i} type="button" disabled={busy} aria-label={key === "delete" ? "Delete digit" : key} onClick={() => onChange(key === "delete" ? value.slice(0,-1) : (value+key).slice(0,6))}>{key === "delete" ? <Delete size={20}/> : key}</button> : <span key={i}/>)}</div>
                {children}
                <button type="submit" className="fta-secure-primary" disabled={busy || value.length !== 6}>{busy ? "Please wait…" : actionLabel}</button>
            </form> : children}
            {secondary}
        </div>
    </section>, document.body);
}
