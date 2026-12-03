import React, { useEffect, useRef, useState } from 'react';
import './DocumentVerification.css';
const endpoint = '/api/learning/documents/verify/';
const kinds = { OFR: 'Admission offer', ADM: 'Admission confirmation', IDC: 'Student identity card', RCT: 'Payment receipt' };
export function validCredentials(number, code) { return /^FTA-(OFR|ADM|IDC|RCT)-[0-9]{4}-[0-9]{6,20}$/.test(number) && /^[A-Za-z0-9_-]{43}$/.test(code); }
export default function DocumentVerification() {
    const [number, setNumber] = useState(''), [code, setCode] = useState(''), [result, setResult] = useState(null), [busy, setBusy] = useState(false);
    const active = useRef(null);
    async function verify(n, c) {
        active.current?.abort(); setResult(null);
        if (!validCredentials(n, c)) { setBusy(false); setResult({ status: 'INPUT' }); return; }
        const controller = new AbortController(); active.current = controller; setBusy(true);
        const timeout = setTimeout(() => controller.abort(), 15000);
        try {
            const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify({ number: n, verification_code: c }), credentials: 'omit', cache: 'no-store', redirect: 'error', referrerPolicy: 'no-referrer', signal: controller.signal });
            const data = await response.json().catch(() => null);
            if (active.current !== controller) return;
            if (response.status === 200 && ['VALID', 'REVOKED'].includes(data?.status) && data.number === n && Object.hasOwn(kinds, data.kind)) setResult({ status: data.status, number: data.number, kind: data.kind, issued_at: data.issued_at });
            else setResult({ status: response.status === 429 ? 'LIMIT' : response.status === 503 ? 'UNAVAILABLE' : response.status === 404 && data?.status === 'UNRECOGNIZED' ? 'UNRECOGNIZED' : 'ERROR' });
        } catch { if (active.current === controller) setResult({ status: 'ERROR' }); }
        finally { clearTimeout(timeout); if (active.current === controller) { active.current = null; setBusy(false); } }
    }
    useEffect(() => {
        const read = () => { const p = new URLSearchParams(window.location.hash.slice(1)); if (!p.has('number') && !p.has('verification_code')) return; const n = p.get('number') || '', c = p.get('verification_code') || ''; window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search); setNumber(n); setCode(c); verify(n, c); };
        read(); window.addEventListener('hashchange', read); return () => { window.removeEventListener('hashchange', read); active.current?.abort(); active.current = null; };
    }, []);
    function reset() { active.current?.abort(); active.current = null; setBusy(false); setResult(null); setNumber(''); setCode(''); }
    const messages = { VALID: 'Recognized institutional record', REVOKED: 'Document revoked', UNRECOGNIZED: 'Document not recognized', INPUT: 'Check the document number and verification code.', LIMIT: 'Too many requests. Try again in a minute.', UNAVAILABLE: 'Verification is temporarily unavailable.', ERROR: 'Verification could not be completed. Please try again.' };
    return <main className="fta-verify"><header><span className="fta-mark" aria-hidden="true">FTA</span><div><strong>FIRST TECH ACADEMY</strong><small>Institutional document verification</small></div></header><section className="fta-panel"><p className="fta-eyebrow">PUBLIC VERIFICATION SERVICE</p><h1>Verify a document</h1><p>Enter the credentials printed on your document, or open its QR link using your phone camera.</p><form onSubmit={e => { e.preventDefault(); verify(number.trim().toUpperCase(), code.trim()); }}><label htmlFor="fta-number">Document number</label><input id="fta-number" value={number} onChange={e => { setNumber(e.target.value); setResult(null); }} placeholder="FTA-ADM-2027-000001" maxLength={40} required disabled={busy} autoComplete="off" spellCheck={false} /><label htmlFor="fta-code">Verification code</label><input id="fta-code" value={code} onChange={e => { setCode(e.target.value); setResult(null); }} maxLength={43} required disabled={busy} autoComplete="off" spellCheck={false} /><button disabled={busy} type="submit">{busy ? 'Verifying…' : 'Verify document'}</button><button className="fta-reset" type="button" onClick={reset}>Clear</button></form><div aria-live="polite" aria-atomic="true">{result && <section className={'fta-result ' + (result.status === 'VALID' ? 'fta-valid' : '')}><h2>{messages[result.status]}</h2>{result.number && <dl><dt>Document number</dt><dd>{result.number}</dd><dt>Document type</dt><dd>{kinds[result.kind]}</dd><dt>Issued</dt><dd>{result.issued_at?.slice(0, 10)}</dd></dl>}{result.status === 'VALID' && <p>This confirms a non-revoked registry record, not the contents of a PDF, current enrollment or payment.</p>}</section>}</div></section><footer>No account required · Student information remains private</footer></main>;
}
