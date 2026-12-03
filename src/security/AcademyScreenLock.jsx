// FTA_MINIMAL_LOCK_V3
// FTA_LOCK_PORTAL_V1
import AcademySecurityScreen from "./AcademySecurityScreen";
// FTA_PREMIUM_LOCK_V2
import { useState } from "react";
import {
    ShieldCheck,
    Lock,
    Delete,
    LogOut,
    RefreshCw
} from "lucide-react";

import "./AcademyScreenLock.css";

export default function AcademyScreenLock({
    state,
    onUnlock,
    onRetry,
    onLogout
}) {
    const [pin, setPin] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    let user = {};

    try {
        user = JSON.parse(
            localStorage.getItem("ab_user") || "{}"
        );
    } catch {}

    const locked = state === "locked";

    async function unlock(event) {
        event.preventDefault();

        if (busy || pin.length !== 6) return;

        setBusy(true);
        setError("");

        try {
            await onUnlock(pin);
        } catch (err) {
            const remaining = err.data?.remaining_attempts;

            setError(
                err.status === 429
                    ? "Security verification temporarily locked. Please try again later."
                    : remaining !== undefined
                        ? `Incorrect PIN. ${remaining} attempts remaining.`
                        : "Unable to unlock. Check your connection and try again."
            );
        } finally {
            setPin("");
            setBusy(false);
        }
    }

    return <AcademySecurityScreen
        title={locked ? "Welcome back" : state === "connection" ? "Connection interrupted" : "Verifying your session"}
        description={locked ? "Enter your PIN to unlock" : "Your academic workspace is protected while we verify your connection."}
        value={pin} onChange={setPin} onSubmit={unlock} busy={busy} error={error} actionLabel="Unlock" showCode={locked}
        secondary={<button type="button" className="fta-secure-signout" disabled={busy} onClick={async () => { setBusy(true); setError(""); try { await onLogout(); } catch { setError("Unable to confirm secure sign-out. Reconnect and try again."); } finally { setBusy(false); } }}><LogOut size={17}/> Sign out</button>}
    >{!locked && <button type="button" className="fta-secure-primary" disabled={busy} onClick={onRetry}>Retry connection</button>}</AcademySecurityScreen>;
}
