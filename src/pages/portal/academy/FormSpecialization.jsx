import { API_BASE_URL } from "../../../config/site.js";
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './FormSpecialization.css';

const API_BASE = (API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
const OPTIONS = '/api/learning/student/form-4-specializations/';
const SELECT = '/api/learning/student/form-4-specializations/select/';
const ACADEMY_HOME = '/portal/academy';

const PATHWAYS = Object.freeze({
    FORM_4A: { name: 'Software Development', symbol: '⌘', path: '4A → 5A → 6A', description: 'Programming, web development, databases and software engineering.' },
    FORM_4B: { name: 'Computer Hardware', symbol: '▣', path: '4B → 5B → 6B', description: 'Computer assembly, diagnostics, repair and systems maintenance.' },
    FORM_4C: { name: 'Networking', symbol: '◎', path: '4C → 5C → 6C', description: 'Network infrastructure, routing, switching and security.' },
});

function messageOf(value) {
    if (typeof value === 'string' && value.trim()) return value;
    if (Array.isArray(value)) return value.map(messageOf).join(' ');
    if (value && typeof value === 'object') {
        return Object.entries(value).map(([key, val]) => key === 'detail' ? messageOf(val) : `${key}: ${messageOf(val)}`).join(' ');
    }
    return 'Request failed. Please try again.';
}

async function academyRequest(path, { method = 'GET', body, signal } = {}) {
    const token = localStorage.getItem('access_token') || localStorage.getItem('access');
    if (!token) throw new Error('Your session has expired. Please sign in again.');

    let response;
    try {
        response = await fetch(`${API_BASE}${path}`, {
            method,
            signal,
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: 'application/json',
                ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
            },
            ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
        });
    } catch (error) {
        if (error?.name === 'AbortError') throw error;
        throw new Error('Unable to connect to the Academy. Check your connection and try again.');
    }

    const data = await response.json().catch(() => ({}));
    if (!response.ok || data?.success === false) {
        if (response.status === 401) throw new Error('Your session has expired. Please sign in again.');
        throw new Error(messageOf(data?.detail || data?.message || data));
    }
    return data;
}

/**
 * Student-initiated Form 4 pathway selection.
 * The backend is authoritative for eligibility, available pathways, and promotion.
 * `request` may be replaced with the application's authenticated API client.
 */
export default function FormSpecialization({ request = academyRequest, onSelected }) {
    const navigate = useNavigate();
    const mounted = useRef(false);
    const fetchSequence = useRef(0);
    const submitting = useRef(false);
    const [data, setData] = useState(null);
    const [choice, setChoice] = useState('');
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [confirming, setConfirming] = useState(false);

    const load = useCallback(async ({ quiet = false, preserveChoice = true } = {}) => {
        const sequence = ++fetchSequence.current;
        if (!quiet) setLoading(true);
        else setRefreshing(true);
        setError('');

        try {
            const result = await request(OPTIONS);
            if (!mounted.current || sequence !== fetchSequence.current) return null;
            setData(result);
            const selected = result?.selected_level_code || '';
            setChoice(previous => selected || (preserveChoice && PATHWAYS[previous] ? previous : ''));
            if (selected) setConfirming(false);
            return result;
        } catch (exc) {
            if (mounted.current && sequence === fetchSequence.current && exc?.name !== 'AbortError') {
                setError(exc?.message || messageOf(exc));
            }
            return null;
        } finally {
            if (mounted.current && sequence === fetchSequence.current) {
                setLoading(false);
                setRefreshing(false);
            }
        }
    }, [request]);

    useEffect(() => {
        mounted.current = true;
        load({ preserveChoice: false });
        const refresh = () => {
            if (!submitting.current) load({ quiet: true });
        };
        window.addEventListener('focus', refresh);
        return () => {
            mounted.current = false;
            ++fetchSequence.current;
            window.removeEventListener('focus', refresh);
        };
    }, [load]);

    const options = Array.isArray(data?.options)
        ? data.options.filter(option => option && PATHWAYS[option.code] && option.is_active !== false)
        : [];
    const optionCodes = new Set(options.map(option => option.code));
    const alreadySelected = Boolean(data?.selected_level_code);
    const eligible = data?.eligible === true && !alreadySelected;
    const validChoice = Boolean(PATHWAYS[choice] && optionCodes.has(choice));
    const selectedInfo = PATHWAYS[choice];

    async function submit(event) {
        event.preventDefault();
        if (submitting.current || !eligible || !validChoice || !confirming) return;

        submitting.current = true;
        setSaving(true);
        setError('');
        setNotice('');
        // Invalidate any earlier GET that might otherwise overwrite the POST result.
        ++fetchSequence.current;

        try {
            const result = await request(SELECT, {
                method: 'POST',
                body: { level_code: choice },
            });
            if (!mounted.current) return;
            if (result?.success === false) throw new Error(messageOf(result.detail || result));

            // The POST must confirm that promotion succeeded, not merely that the choice was received.
            const destinationId = result?.enrollment_id
                ?? result?.destination_enrollment_id
                ?? result?.to_enrollment_id
                ?? result?.enrollment?.id
                ?? result?.destination?.id;
            const confirmedCode = result?.selected_level_code
                ?? result?.level_code
                ?? result?.enrollment?.level_code
                ?? result?.destination?.level_code;
            const explicitlyConfirmed = result?.progression_activated === true
                || result?.activated === true
                || result?.is_accepted === true;

            if (!destinationId && !explicitlyConfirmed) {
                // A server may have committed the choice but returned a different payload.
                // Refresh the authoritative state instead of blindly repeating the POST.
                const latest = await load({ quiet: true });
                const confirmed = latest?.selected_level_code === choice;
                if (!confirmed) {
                    throw new Error('The Academy has not confirmed the new enrollment. Please refresh your academic dashboard before trying again.');
                }
            }
            if (confirmedCode && confirmedCode !== choice) {
                throw new Error('The server returned a different specialization. Contact Academy support.');
            }

            if (!mounted.current) return;
            setNotice(result?.message || 'Your specialization has been confirmed.');
            setConfirming(false);
            window.dispatchEvent(new Event('academy:progression-updated'));
            if (typeof onSelected === 'function') {
                onSelected(result);
            } else {
                navigate(ACADEMY_HOME, {
                    replace: true,
                    state: { progressionUpdated: true, enrollmentId: destinationId || null },
                });
            }
        } catch (exc) {
            if (mounted.current) {
                setError(exc?.message || messageOf(exc));
                setConfirming(false);
            }
        } finally {
            submitting.current = false;
            if (mounted.current) setSaving(false);
        }
    }

    return (
        <main className="ab-specialization">
            <div className="ab-specialization__top">
                <div>
                    <span className="ab-specialization__eyebrow">AB TECH BRIDGE ACADEMY · FORM 4 PATHWAYS</span>
                    <h1>Choose your technology specialization</h1>
                    <p>After passing Form 3, choose the pathway you want to follow through Forms 4, 5 and 6. Your choice becomes part of your official academic record.</p>
                </div>
                <button type="button" className="ab-specialization__back" onClick={() => navigate(ACADEMY_HOME)}>
                    Back to academy
                </button>
            </div>

            {loading && <p className="ab-specialization__notice" role="status">Checking your official Form 3 result…</p>}
            {!loading && refreshing && <p className="ab-specialization__notice" role="status">Refreshing academic eligibility…</p>}
            {error && (
                <div className="ab-specialization__notice ab-specialization__notice--error" role="alert">
                    {error}{' '}
                    <button type="button" disabled={saving} onClick={() => load({ preserveChoice: true })}>Retry</button>
                </div>
            )}
            {notice && <p className="ab-specialization__notice ab-specialization__notice--success" role="status">{notice}</p>}

            {!loading && data && (
                <>
                    <div className="ab-specialization__status" role="status">
                        {data.detail || (eligible ? 'You are eligible to choose one pathway below.' : 'Your Form 3 specialization is not currently available.')}
                    </div>

                    {alreadySelected && (
                        <p className="ab-specialization__locked">
                            Your recorded specialization: <strong>{PATHWAYS[data.selected_level_code]?.name || data.selected_level_code}</strong>.
                            {' '}This choice cannot be changed here.{' '}
                            <button type="button" onClick={() => navigate(ACADEMY_HOME)}>Continue learning</button>
                        </p>
                    )}

                    {!alreadySelected && options.length === 0 && (
                        <p className="ab-specialization__notice">
                            No active Form 4 pathways are currently available. Please contact Academy support.
                        </p>
                    )}

                    <form onSubmit={submit}>
                        <div className="ab-specialization__grid">
                            {options.map(option => {
                                const info = PATHWAYS[option.code];
                                const active = choice === option.code;
                                return (
                                    <label
                                        key={option.code}
                                        className={`ab-specialization__option ${active ? 'is-selected' : ''} ${!eligible ? 'is-locked' : ''}`}
                                    >
                                        <input
                                            type="radio"
                                            name="specialization"
                                            value={option.code}
                                            checked={active}
                                            disabled={!eligible || saving}
                                            onChange={() => { setChoice(option.code); setConfirming(false); setError(''); }}
                                        />
                                        <span className="ab-specialization__icon" aria-hidden="true">{info.symbol}</span>
                                        <strong>{info.name}</strong>
                                        <span className="ab-specialization__description">{option.description || info.description}</span>
                                        <span className="ab-specialization__path">Form {info.path}</span>
                                        <span className="ab-specialization__choose">
                                            {active ? 'Selected ✓' : eligible ? 'Select pathway' : 'Unavailable'}
                                        </span>
                                    </label>
                                );
                            })}
                        </div>

                        {eligible && options.length > 0 && (
                            <div className="ab-specialization__footer">
                                <div>
                                    <p>This is a one-time academic decision. Verify your pathway before confirming.</p>
                                    {validChoice && (
                                        <label className="ab-specialization__confirmation">
                                            <input
                                                type="checkbox"
                                                checked={confirming}
                                                disabled={saving}
                                                onChange={event => setConfirming(event.target.checked)}
                                            />
                                            {' '}I confirm {selectedInfo.name} as my specialization.
                                        </label>
                                    )}
                                </div>
                                <button type="submit" disabled={!validChoice || !confirming || saving}>
                                    {saving ? 'Confirming specialization…' : 'Confirm specialization'}
                                </button>
                            </div>
                        )}
                    </form>
                </>
            )}
        </main>
    );
}
