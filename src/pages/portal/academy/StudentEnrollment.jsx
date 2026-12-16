import { useAcademySession } from "../../../security/AcademySessionProvider";
import { LogOut as EnrollmentLogoutIcon } from "lucide-react";
import { API_BASE_URL } from "../../../config/site.js";
import Form6CNetwork from './Form6CNetwork';
import Form6BHardware from './Form6BHardware';
import Form6AExam from './Form6AExam';
import Form5CNetwork from './Form5CNetwork';
import Form5BV5 from './Form5BV5';
import Form5BV4 from './Form5BV4';
import Form5BV3 from './Form5BV3';
import Form5BHardwareExam from './Form5BHardwareExam';

import React, {
    useEffect,
    useRef,
    useState,
} from 'react';

import { Link } from 'react-router-dom';
import { createPortal } from 'react-dom';

import Form5ASoftwareExam from './Form5ASoftwareExam';
import Form4ASoftwareExam from './Form4ASoftwareExam';
import Form4BHardwareExam from './Form4BHardwareExam';
import Form4CNetworkingExam from './Form4CNetworkingExam';
import Form3DigitalExam from './Form3DigitalExam';
import Form2LiteracyExam from './Form2LiteracyExam';
import Form2EntranceSimulator from './Form2EntranceSimulator';

import './StudentEnrollment.css';

// ============================================================
// CONFIGURATION
// ============================================================

const ROOT =
    (API_BASE_URL || 'http://127.0.0.1:8000')
        .replace(/\/$/, '') + '/api/learning/';

// Public assets: use the original approved academy logos.
const BRAND_LOGOS = {
    ACADEMY: `${import.meta.env.BASE_URL}branding/83AFE3E8-538C-4555-83CD-5DF49CDB5705.PNG`,
    PROFESSIONAL: `${import.meta.env.BASE_URL}branding/780A0664-DCB9-47E9-8522-CB1E1AA1F8CB.PNG`,
};


// FTA_ENROLLMENT_LOGOUT_V1
function EnrollmentLogout({ disabled }) {
    const security = useAcademySession();
    const [signingOut, setSigningOut] = useState(false);
    const [logoutError, setLogoutError] = useState("");

    async function signOut() {
        if (signingOut || disabled || !security?.logout) return;

        if (!window.confirm(
            "Are you sure you want to log out? Your saved application will remain available."
        )) return;

        setSigningOut(true);
        setLogoutError("");

        try {
            await security.logout();
            window.location.replace("/academy/login");
        } catch (error) {
            setLogoutError(
                error.message || "Unable to sign out. Please try again."
            );
        } finally {
            setSigningOut(false);
        }
    }

    return (
        <div className="fta-enrollment-logout">
            <button
                type="button"
                onClick={signOut}
                disabled={disabled || signingOut || !security?.logout}
                className="fta-enrollment-logout-button"
            >
                <EnrollmentLogoutIcon size={17}/>
                <span>{signingOut ? "Signing out..." : "Logout"}</span>
            </button>
            {logoutError && (
                <p role="alert">{logoutError}</p>
            )}
        </div>
    );
}

function BrandLogo({ division, className = '' }) {
    return <img key={division} className={className} src={BRAND_LOGOS[division]}
        alt="" onError={event => { event.currentTarget.hidden = true; }} />;
}

const PRACTICAL_ENGINES = [
    'state_machine_v1',
    'form2_literacy_v3',
    'form3_digital_v2',
    'form6a_software_v1',
    'form5a_software_v2',
    'form5b_hardware_v4',
    'form6b_hardware_v1',
    'form6c_network_v1',
    'form5c_network_v1',
    'form5b_hardware_v5',
    'form5b_hardware_v3',
    'form5b_hardware_v2',
    'form4a_software_v2',
    'form4b_hardware_v2',
    'form4c_networking_v2',
];

const EXAM_STATUSES = [
    'EXAM_REQUIRED',
    'EXAM_FAILED',
];

const PAYMENT_STATUSES = [
    'QUALIFIED',
    'PAYMENT_REQUIRED',
];

const FINAL_EXAM_STATUSES = [
    'PASSED',
    'FAILED',
    'EXPIRED',
];

const REQUIRED_PROFILE_FIELDS = [
    'country',
    'nationality',
    'date_of_birth',
    'address_line',
    'city',
    'state_province',
];

// ============================================================
// COUNTRY DATA (ISO 3166-1 alpha-2)
// ============================================================

const COUNTRIES = [
    ['AF', 'Afghanistan'], ['AX', 'Åland Islands'], ['AL', 'Albania'], ['DZ', 'Algeria'],
    ['AS', 'American Samoa'], ['AD', 'Andorra'], ['AO', 'Angola'], ['AI', 'Anguilla'],
    ['AQ', 'Antarctica'], ['AG', 'Antigua and Barbuda'], ['AR', 'Argentina'], ['AM', 'Armenia'],
    ['AW', 'Aruba'], ['AU', 'Australia'], ['AT', 'Austria'], ['AZ', 'Azerbaijan'],
    ['BS', 'Bahamas'], ['BH', 'Bahrain'], ['BD', 'Bangladesh'], ['BB', 'Barbados'],
    ['BY', 'Belarus'], ['BE', 'Belgium'], ['BZ', 'Belize'], ['BJ', 'Benin'],
    ['BM', 'Bermuda'], ['BT', 'Bhutan'], ['BO', 'Bolivia'], ['BQ', 'Bonaire, Sint Eustatius and Saba'],
    ['BA', 'Bosnia and Herzegovina'], ['BW', 'Botswana'], ['BV', 'Bouvet Island'], ['BR', 'Brazil'],
    ['IO', 'British Indian Ocean Territory'], ['BN', 'Brunei Darussalam'], ['BG', 'Bulgaria'], ['BF', 'Burkina Faso'],
    ['BI', 'Burundi'], ['CV', 'Cabo Verde'], ['KH', 'Cambodia'], ['CM', 'Cameroon'],
    ['CA', 'Canada'], ['KY', 'Cayman Islands'], ['CF', 'Central African Republic'], ['TD', 'Chad'],
    ['CL', 'Chile'], ['CN', 'China'], ['CX', 'Christmas Island'], ['CC', 'Cocos (Keeling) Islands'],
    ['CO', 'Colombia'], ['KM', 'Comoros'], ['CG', 'Congo'], ['CD', 'Congo (Democratic Republic)'],
    ['CK', 'Cook Islands'], ['CR', 'Costa Rica'], ['CI', "Côte d'Ivoire"], ['HR', 'Croatia'],
    ['CU', 'Cuba'], ['CW', 'Curaçao'], ['CY', 'Cyprus'], ['CZ', 'Czechia'],
    ['DK', 'Denmark'], ['DJ', 'Djibouti'], ['DM', 'Dominica'], ['DO', 'Dominican Republic'],
    ['EC', 'Ecuador'], ['EG', 'Egypt'], ['SV', 'El Salvador'], ['GQ', 'Equatorial Guinea'],
    ['ER', 'Eritrea'], ['EE', 'Estonia'], ['SZ', 'Eswatini'], ['ET', 'Ethiopia'],
    ['FK', 'Falkland Islands'], ['FO', 'Faroe Islands'], ['FJ', 'Fiji'], ['FI', 'Finland'],
    ['FR', 'France'], ['GF', 'French Guiana'], ['PF', 'French Polynesia'], ['TF', 'French Southern Territories'],
    ['GA', 'Gabon'], ['GM', 'Gambia'], ['GE', 'Georgia'], ['DE', 'Germany'],
    ['GH', 'Ghana'], ['GI', 'Gibraltar'], ['GR', 'Greece'], ['GL', 'Greenland'],
    ['GD', 'Grenada'], ['GP', 'Guadeloupe'], ['GU', 'Guam'], ['GT', 'Guatemala'],
    ['GG', 'Guernsey'], ['GN', 'Guinea'], ['GW', 'Guinea-Bissau'], ['GY', 'Guyana'],
    ['HT', 'Haiti'], ['HM', 'Heard Island and McDonald Islands'], ['VA', 'Holy See'], ['HN', 'Honduras'],
    ['HK', 'Hong Kong'], ['HU', 'Hungary'], ['IS', 'Iceland'], ['IN', 'India'],
    ['ID', 'Indonesia'], ['IR', 'Iran'], ['IQ', 'Iraq'], ['IE', 'Ireland'],
    ['IM', 'Isle of Man'], ['IL', 'Israel'], ['IT', 'Italy'], ['JM', 'Jamaica'],
    ['JP', 'Japan'], ['JE', 'Jersey'], ['JO', 'Jordan'], ['KZ', 'Kazakhstan'],
    ['KE', 'Kenya'], ['KI', 'Kiribati'], ['KP', 'Korea (North)'], ['KR', 'Korea (South)'],
    ['KW', 'Kuwait'], ['KG', 'Kyrgyzstan'], ['LA', 'Lao People’s Democratic Republic'], ['LV', 'Latvia'],
    ['LB', 'Lebanon'], ['LS', 'Lesotho'], ['LR', 'Liberia'], ['LY', 'Libya'],
    ['LI', 'Liechtenstein'], ['LT', 'Lithuania'], ['LU', 'Luxembourg'], ['MO', 'Macao'],
    ['MG', 'Madagascar'], ['MW', 'Malawi'], ['MY', 'Malaysia'], ['MV', 'Maldives'],
    ['ML', 'Mali'], ['MT', 'Malta'], ['MH', 'Marshall Islands'], ['MQ', 'Martinique'],
    ['MR', 'Mauritania'], ['MU', 'Mauritius'], ['YT', 'Mayotte'], ['MX', 'Mexico'],
    ['FM', 'Micronesia'], ['MD', 'Moldova'], ['MC', 'Monaco'], ['MN', 'Mongolia'],
    ['ME', 'Montenegro'], ['MS', 'Montserrat'], ['MA', 'Morocco'], ['MZ', 'Mozambique'],
    ['MM', 'Myanmar'], ['NA', 'Namibia'], ['NR', 'Nauru'], ['NP', 'Nepal'],
    ['NL', 'Netherlands'], ['NC', 'New Caledonia'], ['NZ', 'New Zealand'], ['NI', 'Nicaragua'],
    ['NE', 'Niger'], ['NG', 'Nigeria'], ['NU', 'Niue'], ['NF', 'Norfolk Island'],
    ['MK', 'North Macedonia'], ['MP', 'Northern Mariana Islands'], ['NO', 'Norway'], ['OM', 'Oman'],
    ['PK', 'Pakistan'], ['PW', 'Palau'], ['PS', 'Palestine'], ['PA', 'Panama'],
    ['PG', 'Papua New Guinea'], ['PY', 'Paraguay'], ['PE', 'Peru'], ['PH', 'Philippines'],
    ['PN', 'Pitcairn'], ['PL', 'Poland'], ['PT', 'Portugal'], ['PR', 'Puerto Rico'],
    ['QA', 'Qatar'], ['RE', 'Réunion'], ['RO', 'Romania'], ['RU', 'Russian Federation'],
    ['RW', 'Rwanda'], ['BL', 'Saint Barthélemy'], ['SH', 'Saint Helena'], ['KN', 'Saint Kitts and Nevis'],
    ['LC', 'Saint Lucia'], ['MF', 'Saint Martin'], ['PM', 'Saint Pierre and Miquelon'], ['VC', 'Saint Vincent and the Grenadines'],
    ['WS', 'Samoa'], ['SM', 'San Marino'], ['ST', 'Sao Tome and Principe'], ['SA', 'Saudi Arabia'],
    ['SN', 'Senegal'], ['RS', 'Serbia'], ['SC', 'Seychelles'], ['SL', 'Sierra Leone'],
    ['SG', 'Singapore'], ['SX', 'Sint Maarten'], ['SK', 'Slovakia'], ['SI', 'Slovenia'],
    ['SB', 'Solomon Islands'], ['SO', 'Somalia'], ['ZA', 'South Africa'], ['GS', 'South Georgia and the South Sandwich Islands'],
    ['SS', 'South Sudan'], ['ES', 'Spain'], ['LK', 'Sri Lanka'], ['SD', 'Sudan'],
    ['SR', 'Suriname'], ['SJ', 'Svalbard and Jan Mayen'], ['SE', 'Sweden'], ['CH', 'Switzerland'],
    ['SY', 'Syrian Arab Republic'], ['TW', 'Taiwan'], ['TJ', 'Tajikistan'], ['TZ', 'Tanzania'],
    ['TH', 'Thailand'], ['TL', 'Timor-Leste'], ['TG', 'Togo'], ['TK', 'Tokelau'],
    ['TO', 'Tonga'], ['TT', 'Trinidad and Tobago'], ['TN', 'Tunisia'], ['TR', 'Türkiye'],
    ['TM', 'Turkmenistan'], ['TC', 'Turks and Caicos Islands'], ['TV', 'Tuvalu'], ['UG', 'Uganda'],
    ['UA', 'Ukraine'], ['AE', 'United Arab Emirates'], ['GB', 'United Kingdom'], ['US', 'United States'],
    ['UM', 'United States Minor Outlying Islands'], ['UY', 'Uruguay'], ['UZ', 'Uzbekistan'], ['VU', 'Vanuatu'],
    ['VE', 'Venezuela'], ['VN', 'Viet Nam'], ['VG', 'Virgin Islands (British)'], ['VI', 'Virgin Islands (U.S.)'],
    ['WF', 'Wallis and Futuna'], ['EH', 'Western Sahara'], ['YE', 'Yemen'], ['ZM', 'Zambia'],
    ['ZW', 'Zimbabwe'],
];

const GENDER_OPTIONS = [
    ['', 'Select gender'],
    ['FEMALE', 'Female'],
    ['MALE', 'Male'],
    ['OTHER', 'Other'],
    ['PREFER_NOT_TO_SAY', 'Prefer not to say'],
];

// kind: 'select-country' | 'select-gender' | 'date' | 'text' | 'tel'
// maxLength applies to text/tel only.
const PROFILE_FIELDS = [
    ['country', 'Country of residence', 'select-country'],
    ['nationality', 'Nationality', 'select-country'],
    ['date_of_birth', 'Date of birth', 'date'],
    ['gender', 'Gender', 'select-gender'],
    ['address_line', 'Residential address', 'text', 200],
    ['city', 'City', 'text', 100],
    ['state_province', 'State / Province', 'text', 100],
    ['postal_code', 'Postal code', 'text', 20],
    ['education', 'Educational background', 'text', 150],
    ['technology_experience', 'Technology experience', 'text', 500],
    ['emergency_name', 'Emergency contact name', 'text', 150],
    ['emergency_relationship', 'Emergency contact relationship', 'text', 80],
    ['emergency_phone', 'Emergency contact phone', 'tel', 40],
];

// ============================================================
// API ERROR HANDLING
// ============================================================

function errorMessage(data, fallback = 'Request failed.') {
    if (typeof data === 'string') {
        return data;
    }

    if (Array.isArray(data)) {
        return data
            .map(item => errorMessage(item, fallback))
            .join(' ');
    }

    if (data && typeof data === 'object') {
        if (data.detail) {
            return errorMessage(data.detail, fallback);
        }

        return Object.entries(data)
            .map(([key, value]) => {
                const message = errorMessage(value, fallback);

                return key === 'non_field_errors'
                    ? message
                    : `${key.replaceAll('_', ' ')}: ${message}`;
            })
            .join(' ');
    }

    return fallback;
}

async function api(path, method = 'GET', data, externalSignal) {
    const token = localStorage.getItem('access_token');

    if (!token) {
        const error = new Error('Please sign in first.');
        error.status = 401;
        throw error;
    }

    const controller = new AbortController();
    const abort = () => controller.abort();
    if (externalSignal?.aborted) abort();
    externalSignal?.addEventListener('abort', abort, { once: true });
    const timer = setTimeout(abort, 30000);
    let response;
    let result;

    try {
        response = await fetch(ROOT + path, {
            method,
            signal: controller.signal,
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
                Accept: 'application/json',
            },
            ...(data === undefined
                ? {}
                : { body: JSON.stringify(data) }),
        });
        result = await response.json().catch(() => null);
        if (controller.signal.aborted) throw new Error("Interrupted");
    } catch {
        if (controller.signal.aborted) throw new Error("Request interrupted or timed out. Check payment status before retrying a payment.");
        throw new Error(
            'Unable to connect to the server. Check your connection.'
        );
    } finally {
        clearTimeout(timer);
        externalSignal?.removeEventListener("abort", abort);
    }

    if (!response.ok) {
        const error = new Error(
            errorMessage(
                result,
                `Request failed (${response.status}).`
            )
        );

        error.status = response.status;
        error.data = result;

        throw error;
    }

    return result;
}

// ============================================================
// HELPERS
// ============================================================

function isPracticalExam(exam) {
    return PRACTICAL_ENGINES.includes(exam?.engine);
}

function isFinishedExam(exam) {
    return Boolean(
        exam?.finished_at ||
        FINAL_EXAM_STATUSES.includes(exam?.status)
    );
}

function isOpenApplication(app) {
    return (
        app &&
        !['CANCELLED', 'ENROLLED'].includes(app.status)
    );
}

// Failed assessments remain in history, but never outrank active admission.
function preferredApplication(rows, division) {
    const candidates = rows.filter(item => item.division === division);
    return candidates.find(item => PAYMENT_STATUSES.includes(item.status)) ||
        candidates.find(item => item.status === 'EXAM_REQUIRED') ||
        candidates.find(item => item.status === 'ENROLLED') ||
        candidates.find(item => isOpenApplication(item) && item.status !== 'EXAM_FAILED') ||
        candidates.find(item => item.status === 'EXAM_FAILED');
}

function applicationReturnUrl(reference) {
    const url = new URL(window.location.href);
    url.searchParams.delete('section');
    if (reference) url.searchParams.set('application', String(reference));
    else url.searchParams.delete('application');
    return url.pathname + url.search + url.hash;
}

function rememberApplication(reference) {
    window.history.replaceState(window.history.state, '', applicationReturnUrl(reference));
}

function applicationLevel(app) {
    return Number(
        app?.level_id ??
        app?.level?.id ??
        app?.level
    );
}

function applicationPolicy(app) {
    return Number(
        app?.policy_id ??
        app?.policy?.id ??
        app?.policy
    );
}

function programmeId(item, division) {
    return Number(
        division === 'ACADEMY'
            ? item?.id ?? item?.level_id
            : item?.policy_id ?? item?.id
    );
}

function matchesProgramme(app, item, division) {
    if (!app || !item || app.division !== division) {
        return false;
    }

    const selectedId = programmeId(item, division);

    const existingId =
        division === 'ACADEMY'
            ? applicationLevel(app)
            : applicationPolicy(app);

    // Prefer stable database identifiers.
    if (
        Number.isInteger(existingId) &&
        existingId > 0
    ) {
        return existingId === selectedId;
    }

    // Compatibility fallback for older API payloads
    // that expose a programme title but not its ID.
    const existingTitle = String(
        app.title || app.name || ''
    ).trim().toLowerCase();

    const selectedTitle = String(
        item.name || item.title || ''
    ).trim().toLowerCase();

    return Boolean(
        existingTitle &&
        selectedTitle &&
        existingTitle === selectedTitle
    );
}

function describeForm(item) {
    const name = String(item.name || item.title || item.code || '');
    const match = name.match(/form[ _-]*([1-6])\s*([ABC])?/i);
    const n = Number(match?.[1]);
    const track = match?.[2]?.toUpperCase() || (/software/i.test(name) ? 'A' : /hardware/i.test(name) ? 'B' : /network/i.test(name) ? 'C' : '');
    if (n === 1) return 'Computer foundations: understand computer components, basic operation, input and output, and essential technology terminology. No previous experience needed.';
    if (n === 2) return 'Digital literacy: build confidence using computers, digital tools, files and everyday technology.';
    if (n === 3) return 'Technology foundations: prepare for specialization in software development, computer hardware or networking after passing this Form.';
    const subject = { A: 'software development and programming', B: 'computer hardware, maintenance and troubleshooting', C: 'computer networking and connectivity' }[track] || 'specialized technology skills';
    return `${n === 4 ? 'Specialization foundations' : n === 5 ? 'Intermediate specialization' : 'Advanced specialization'}: develop practical skills in ${subject}. ${n === 4 ? 'Begin your chosen technical pathway.' : 'Build on the preceding level.'}`;
}

function profileIsComplete(profile) {
    return REQUIRED_PROFILE_FIELDS.every(
        field => String(profile?.[field] ?? '').trim()
    );
}

function statusLabel(status) {
    return String(status || '').replaceAll('_', ' ');
}

function parseAnswer(value) {
    if (value === 'true') return true;
    if (value === 'false') return false;

    if (
        /^-?(0|[1-9]\d*)$/.test(value) &&
        Number.isSafeInteger(Number(value))
    ) {
        return Number(value);
    }

    return value;
}

function formatTime(seconds) {
    const safe = Math.max(
        0,
        Number.isFinite(seconds) ? seconds : 0
    );

    const hours = Math.floor(safe / 3600);
    const minutes = Math.floor((safe % 3600) / 60);
    const remainder = Math.floor(safe % 60);

    return [hours, minutes, remainder]
        .map(value => String(value).padStart(2, '0'))
        .join(':');
}

function normalizeInvoices(result) {
    return Array.isArray(result)
        ? result
        : result?.results || [];
}

function calculateRemaining(exam, offset = 0) {
    if (!exam?.expires_at || isFinishedExam(exam)) {
        return 0;
    }

    const deadline = new Date(exam.expires_at).getTime();

    if (!Number.isFinite(deadline)) {
        return 0;
    }

    return Math.max(
        0,
        Math.ceil(
            (deadline - Date.now() - offset) / 1000
        )
    );
}

// ============================================================
// MAIN COMPONENT
// ============================================================

function EnrollmentBirthDate({ value, disabled, onChange }) {
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const [open, setOpen] = useState(false);
    const [year, setYear] = useState(now.getFullYear());
    const [month, setMonth] = useState(now.getMonth());
    const root = useRef(null);
    const trigger = useRef(null);
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const valid = /^\d{4}-\d{2}-\d{2}$/.test(value) && value >= '1900-01-01' && value <= today;
    useEffect(() => {
        if (!open) return;
        function outside(event) { if (!root.current?.contains(event.target) && !event.target.closest?.('.fta-dob-dialog')) setOpen(false); }
        function escape(event) { if (event.key === 'Escape') { setOpen(false); trigger.current?.focus(); } }
        document.addEventListener('pointerdown', outside);
        document.addEventListener('keydown', escape);
        return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
    }, [open]);
    useEffect(() => { if (disabled) setOpen(false); }, [disabled]);
    function toggle() {
        if (!open) { setYear(valid ? Number(value.slice(0, 4)) : now.getFullYear()); setMonth(valid ? Number(value.slice(5, 7)) - 1 : now.getMonth()); }
        setOpen(!open);
    }
    function move(delta) { const d = new Date(year, month + delta, 1); setYear(d.getFullYear()); setMonth(d.getMonth()); }
    const offset = new Date(year, month, 1).getDay();
    const count = new Date(year, month + 1, 0).getDate();
    const latestMonth = year === now.getFullYear() ? now.getMonth() : 11;
    return <div className="fta-dob" ref={root}>
        <style>{`
            .fta-dob {position:relative; width:100%; min-width:0;}
            .fta-dob-trigger {width:100%; display:flex; align-items:center; justify-content:space-between; gap:12px; padding:13px 14px; border:1px solid #d9dee7; border-radius:8px; background:white; color:#10254c; font:inherit; text-align:left; cursor:pointer; min-height:48px;}
            .fta-dob-trigger:disabled {opacity:.55;cursor:not-allowed;}
            .fta-dob-panel {margin-top:8px; padding:14px; border:1px solid #d9dee7; border-radius:12px; background:white; box-shadow:0 10px 28px #10254c16; animation:ftaDobEnter .18s ease-out; color:#10254c;}
            .fta-dob-head {display:grid;grid-template-columns:32px minmax(0,1fr) minmax(0,86px) 32px;gap:5px;align-items:center;}
            .fta-dob-head select {width:100%;min-width:0;padding:7px 3px;font-size:13px;color:#10254c;background:white;border:1px solid #d9dee7;border-radius:6px;}
            .fta-dob-grid {display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px;margin-top:10px;text-align:center;}
            .fta-dob-day,.fta-dob-nav {padding:0;min-width:0;min-height:36px;border:0;border-radius:6px;background:white;color:#10254c;font:inherit;font-size:13px;cursor:pointer;box-shadow:none;}
            .fta-dob-day:hover:not(:disabled),.fta-dob-nav:hover:not(:disabled) {background:#f8f3e9;}
            .fta-dob-day[aria-pressed=true] {background:#10254c;color:white;}
            .fta-dob-dialog button:disabled {opacity:.3;cursor:not-allowed;}
            .fta-dob-dialog button:focus-visible,.fta-dob-dialog select:focus-visible {outline:2px solid #c4a265;outline-offset:2px;}
            .fta-dob-week {font-size:11px;color:#667085;padding:5px 0;}
            .fta-dob-overlay {position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(9,24,49,.45);pointer-events:auto;}
            .fta-dob-dialog {width:min(100%,380px);max-height:90vh;overflow:auto;background:white;border-radius:16px;padding:20px;box-shadow:0 20px 70px #09183144;font-family:system-ui,sans-serif;box-sizing:border-box;pointer-events:auto;}
            .fta-dob-dialog button,.fta-dob-dialog select {pointer-events:auto;}
            @keyframes ftaDobEnter {from {opacity:0;transform:translateY(-5px)} to {opacity:1;transform:translateY(0)}}
            @media(prefers-reduced-motion:reduce){.fta-dob-panel{animation:none}}
        `}</style>
        <button type="button" ref={trigger} className="fta-dob-trigger" disabled={disabled} onClick={toggle} aria-expanded={open} aria-label={`Date of birth: ${valid ? value : 'Choose date'}`}>
            <span>{valid ? `${Number(value.slice(8, 10))} ${months[Number(value.slice(5, 7)) - 1]} ${value.slice(0, 4)}` : 'Select date of birth'}</span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M7 3v4M17 3v4M3 10h18" /></svg>
        </button>
        {open && createPortal(<div className="fta-dob-overlay" onClick={e => { if (e.target === e.currentTarget) { setOpen(false); trigger.current?.focus(); } }}>
            <div className="fta-dob-dialog" role="dialog" aria-modal="true" aria-label="Choose date of birth">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#10254c', fontWeight: 600 }}>Choose date of birth<button type="button" className="fta-dob-nav" aria-label="Close calendar" onClick={() => { setOpen(false); trigger.current?.focus(); }}>✕</button></div>
                <div className="fta-dob-panel">
                    <div className="fta-dob-head">
                        <button type="button" className="fta-dob-nav" aria-label="Previous month" disabled={year === 1900 && month === 0} onClick={() => move(-1)}>‹</button>
                        <select aria-label="Birth month" value={month} onChange={e => setMonth(Number(e.target.value))}>{months.map((m, i) => <option key={m} value={i} disabled={i > latestMonth}>{m}</option>)}</select>
                        <select aria-label="Birth year" value={year} onChange={e => { const y = Number(e.target.value); setYear(y); if (y === now.getFullYear()) setMonth(m => Math.min(m, now.getMonth())); }}>{Array.from({ length: now.getFullYear() - 1899 }, (_, i) => now.getFullYear() - i).map(y => <option key={y}>{y}</option>)}</select>
                        <button type="button" className="fta-dob-nav" aria-label="Next month" disabled={year === now.getFullYear() && month === now.getMonth()} onClick={() => move(1)}>›</button>
                    </div>
                    <div className="fta-dob-grid">
                        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => <span key={d} className="fta-dob-week">{d}</span>)}
                        {Array.from({ length: offset }, (_, i) => <span key={`blank-${i}`} />)}
                        {Array.from({ length: count }, (_, i) => { const day = i + 1; const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`; return <button type="button" key={date} className="fta-dob-day" disabled={date > today} aria-label={`${day} ${months[month]} ${year}`} aria-pressed={date === value} onClick={() => { onChange(date); setOpen(false); trigger.current?.focus(); }}>{day}</button>; })}
                    </div>
                </div></div></div>, document.body)}
    </div>;
}

export default function StudentEnrollment() {
    // DIRECT_TUITION_RESUME_V1
    const tuitionParams = new URLSearchParams(
        window.location.search
    );

    const tuitionReference =
        tuitionParams.get("section") === "tuition"
            ? tuitionParams.get("application")
            : null;

    // FTA_COURSE_ENROLLMENT_V1
    const [requestedCourseId, setRequestedCourseId] = useState(() => {
        const params = new URLSearchParams(window.location.search);
        const id = Number(params.get('course_id'));

        return params.get('division') === 'PROFESSIONAL' &&
            Number.isSafeInteger(id) && id > 0
            ? id
            : null;
    });

    const tuitionSectionRef = React.useRef(null);

    const [state, setState] = useState(null);
    const [viewStep, setViewStep] = useState(null);
    const [profileStep, setProfileStep] = useState(0);
    const [profileWarning, setProfileWarning] = useState('');

    const [division, setDivision] = useState(
        requestedCourseId ? 'PROFESSIONAL' : 'ACADEMY'
    );
    const [catalog, setCatalog] = useState(null);

    const [profile, setProfile] = useState({});
    const [level, setLevel] = useState('');
    const [mode, setMode] = useState('SELF_PACED');

    // Never infer promotion from membership.
    const [admissionRoute, setAdmissionRoute] =
        useState('DIRECT');

    const [reference, setReference] = useState('');

    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [authError, setAuthError] = useState(false);

    const [exam, setExam] = useState(null);
    const [answers, setAnswers] = useState({});
    const [remaining, setRemaining] = useState(0);

    const [quote, setQuote] = useState(null);
    const [tuitionPlan, setTuitionPlan] = useState("FULL");
    const [tuitionTab, setTuitionTab] = useState('invoices');
    const [tuitionMode, setTuitionMode] = useState('');
    const [invoices, setInvoices] = useState([]);
    const [paymentOptions, setPaymentOptions] = useState({});

    const [confirmSubmit, setConfirmSubmit] =
        useState(false);

    const requestLock = useRef(false);
    const serverOffset = useRef(0);
    const latestExam = useRef(null);

    const base =
        division === 'ACADEMY'
            ? 'academic/admission/'
            : 'professional/admission/';

    const applications = state?.applications || [];

    const app = applications.find(
        item =>
            item.reference === reference &&
            item.division === division
    );

    const path =
        base + 'applications/' + reference + '/';

    const practical = isPracticalExam(exam);
    const finished = isFinishedExam(exam);

    const gradingPending = Boolean(
        ['form5a_software_v2', 'form6a_software_v1'].includes(exam?.engine) &&
        !finished &&
        ['SUBMITTED', 'GRADING'].includes(exam?.grading_status)
    );

    const activeExam = Boolean(
        exam && !finished && !gradingPending
    );

    const profileComplete =
        profileIsComplete(state?.profile);

    const stages = ['Learning pathway', 'Applicant profile', 'Programme selection', 'Admission assessment', 'Tuition & enrollment', 'Confirmation'];
    const reached = app?.status === 'ENROLLED' ? 5 : PAYMENT_STATUSES.includes(app?.status) ? 4 : app ? 3 : profileComplete ? 2 : 1;
    const currentStep = viewStep === null ? (app ? reached : 0) : Math.min(viewStep, reached);
    const profileGroups = [
        ['Personal information', ['country', 'nationality', 'date_of_birth', 'gender']],
        ['Residential information', ['address_line', 'city', 'state_province', 'postal_code']],
        ['Educational background', ['education', 'technology_experience']],
        ['Emergency contact', ['emergency_name', 'emergency_relationship', 'emergency_phone']],
    ];
    function goStep(index) {
        if (busy || activeExam || index > reached) return;
        setViewStep(index);
        setProfileWarning('');
    }
    function nextProfile() {
        const missing = profileGroups[profileStep][1].filter(field => REQUIRED_PROFILE_FIELDS.includes(field) && !String(profile[field] ?? '').trim());
        if (missing.length) { setProfileWarning('Please complete all required fields before continuing.'); return; }
        setProfileWarning('');
        setProfileStep(i => i + 1);
    }
    useEffect(() => {
        if (!activeExam) window.scrollTo({ top: 0, behavior: 'instant' });
    }, [currentStep, profileStep, activeExam]);

    const failedForm = division === 'ACADEMY' ? state?.failed_form_order : null;
    function formOrder(item) {
        const match = String(item?.code || item?.name || item?.title || '').match(/form[ _-]*([1-6])/i);
        return match ? Number(match[1]) : null;
    }
    const programmes = (catalog?.levels || catalog?.courses || []).filter(item =>
        (failedForm == null || (formOrder(item) !== null && formOrder(item) < failedForm)) &&
        (
            division !== 'PROFESSIONAL' ||
            !requestedCourseId ||
            Number(item.course_id) === requestedCourseId
        )
    );

    const selectedProgramme = programmes.find(
        item =>
            programmeId(item, division) === Number(level)
    );

    // ========================================================
    // REQUEST MANAGEMENT
    // ========================================================

    async function run(callback, options = {}) {
        if (requestLock.current) {
            return null;
        }

        requestLock.current = true;

        setBusy(true);

        if (!options.preserveError) {
            setError('');
        }

        try {
            return await callback();
        } catch (err) {
            setError(
                err.message || 'An unexpected error occurred.'
            );

            setAuthError(err.status === 401);

            return null;
        } finally {
            requestLock.current = false;
            setBusy(false);
        }
    }

    async function refresh() {
        const result = await api('enrollment/');

        setState(result);
        setAuthError(false);

        return result;
    }

    function resetExam() {
        latestExam.current = null;
        serverOffset.current = 0;

        setExam(null);
        setAnswers({});
        setRemaining(0);
        setConfirmSubmit(false);
    }

    function receiveExam(result) {
        if (!result || typeof result !== 'object') {
            throw new Error(
                'The server returned an invalid examination response.'
            );
        }

        if (result.server_time) {
            const serverTime =
                new Date(result.server_time).getTime();

            if (Number.isFinite(serverTime)) {
                serverOffset.current =
                    serverTime - Date.now();
            }
        }

        latestExam.current = result;

        setExam(result);

        setRemaining(
            calculateRemaining(
                result,
                serverOffset.current
            )
        );
    }

    // ========================================================
    // INITIALIZATION
    // ========================================================

    async function initialize() {
        return run(async () => {
            const result = await refresh();

            setProfile(result.profile || {});

            const saved = result.applications || [];

            const preferredDivision =
                result.division === 'PROFESSIONAL'
                    ? 'PROFESSIONAL'
                    : 'ACADEMY';

            const requestedReference = new URLSearchParams(window.location.search).get('application');
            const requestedApplication = requestedReference
                ? saved.find(item => String(item.reference) === requestedReference &&
                    item.status !== 'CANCELLED' &&
                    (!tuitionReference || (item.division === 'ACADEMY' &&
                        (PAYMENT_STATUSES.includes(item.status) || item.status === 'ENROLLED') &&
                        !item.free_enrollment)))
                : null;

            if (requestedReference && !requestedApplication) {
                throw new Error('The requested application is unavailable.');
            }

            if (requestedCourseId && !requestedReference) {
                const professionalCatalog = await api(
                    'professional/admission/catalog/'
                );

                const target = (professionalCatalog.courses || []).find(
                    item => Number(item.course_id) === requestedCourseId
                );

                const matching = saved.filter(item =>
                    item.division === 'PROFESSIONAL' &&
                    item.status !== 'CANCELLED' &&
                    (
                        Number(item.course_id) === requestedCourseId ||
                        (target && applicationPolicy(item) === Number(target.policy_id))
                    )
                );

                const existing = preferredApplication(
                    matching,
                    'PROFESSIONAL'
                );

                setDivision('PROFESSIONAL');
                setReference(existing?.reference || '');
                rememberApplication(existing?.reference || '');
                setAdmissionRoute('DIRECT');
                resetExam();

                if (existing) {
                    setViewStep(null);
                } else {
                    setViewStep(
                        profileIsComplete(result.profile) ? 2 : 1
                    );

                    if (!target || !target.is_open) {
                        setError(
                            'Admissions are not currently open for this course.'
                        );
                    }
                }

                return;
            }

            const selected = requestedApplication || preferredApplication(saved, preferredDivision);

            setDivision(
                selected?.division || preferredDivision
            );

            setReference(selected?.reference || '');
            rememberApplication(selected?.reference || '');
            setAdmissionRoute('DIRECT');
            setLevel('');

            resetExam();
        });
    }

    useEffect(() => {
        initialize();
    }, []);

    // ========================================================
    // PROGRAMME CATALOG
    // ========================================================

    useEffect(() => {
        let active = true;

        setCatalog(null);
        setLevel('');
        setAdmissionRoute('DIRECT');

        api(base + 'catalog/')
            .then(result => {
                if (active) {
                    setCatalog(result);

                    if (
                        division === 'PROFESSIONAL' &&
                        requestedCourseId
                    ) {
                        const target = (result.courses || []).find(
                            item => Number(item.course_id) === requestedCourseId
                        );

                        if (target?.is_open) {
                            setLevel(String(target.policy_id));
                        }
                    }
                }
            })
            .catch(err => {
                if (active) {
                    setError(err.message);
                    setAuthError(err.status === 401);
                }
            });

        return () => {
            active = false;
        };
    }, [base, requestedCourseId]);

    // ========================================================
    // APPLICATION SELECTION
    // ========================================================

    function choose(nextDivision, nextReference = '') {
        if (requestLock.current || activeExam) {
            return;
        }

        setRequestedCourseId(null);

        const url = new URL(window.location.href);
        url.searchParams.delete('course_id');
        url.searchParams.delete('division');
        window.history.replaceState(
            window.history.state,
            '',
            url.pathname + url.search + url.hash
        );

        setViewStep(nextReference ? null : 0);
        setProfileStep(0);
        setDivision(nextDivision);
        setReference(nextReference);
        rememberApplication(nextReference);

        setAdmissionRoute('DIRECT');
        setLevel('');
        setError('');

        resetExam();

        setQuote(null);
        setInvoices([]);
    }

    function changeProgramme(event) {
        setLevel(event.target.value);

        // Critical: a new programme always starts
        // with direct admission selected.
        setAdmissionRoute('DIRECT');

        setError('');
    }

    // ========================================================
    // PROFILE MANAGEMENT
    // ========================================================

    function updateProfile(field, value) {
        setProfile(previous => ({
            ...previous,
            [field]: value,
        }));
    }

    async function saveProfile() {
        return run(async () => {
            const payload = {};

            PROFILE_FIELDS.forEach(([field]) => {
                payload[field] = profile[field] ?? '';
            });

            payload.country = String(
                payload.country
            ).trim().toUpperCase();

            payload.nationality = String(
                payload.nationality
            ).trim().toUpperCase();

            if (!/^[A-Z]{2}$/.test(payload.country)) {
                throw new Error(
                    'Enter a valid country code.'
                );
            }

            if (!/^[A-Z]{2}$/.test(payload.nationality)) {
                throw new Error(
                    'Enter a valid nationality code.'
                );
            }

            if (!payload.date_of_birth) {
                payload.date_of_birth = null;
            }

            await api(
                base + 'profile/',
                'PUT',
                payload
            );

            const result = await refresh();

            setProfile(result.profile || {});
            if (profileIsComplete(result.profile)) setViewStep(2);
        });
    }

    // ========================================================
    // CREATE OR RESUME APPLICATION
    // ========================================================

    async function apply() {
        return run(async () => {
            const selectedId = Number(level);

            if (
                !Number.isInteger(selectedId) ||
                selectedId <= 0 ||
                !selectedProgramme
            ) {
                throw new Error(
                    'Please select a valid programme.'
                );
            }

            // Always retrieve current applications
            // before attempting to create another.
            const current = await refresh();

            if (division === 'ACADEMY' && current.failed_form_order != null &&
                (formOrder(selectedProgramme) === null || formOrder(selectedProgramme) >= current.failed_form_order)) {
                setLevel('');
                throw new Error('Please choose a lower Form based on your entrance examination result.');
            }

            const existingApplications =
                current.applications || [];

            const matchingApplications =
                existingApplications.filter(
                    item =>
                        item.status !== 'CANCELLED' &&
                        matchesProgramme(
                            item,
                            selectedProgramme,
                            division
                        )
                );

            const existing =
                matchingApplications.find(
                    isOpenApplication
                ) ||
                matchingApplications.find(
                    item => item.status === 'ENROLLED'
                );

            // Resume existing applications without
            // calling the promotion service again.
            if (existing) {
                resetExam();

                setViewStep(null);
                setReference(existing.reference);
                rememberApplication(existing.reference);
                setAdmissionRoute('DIRECT');
                setQuote(null);
                setInvoices([]);

                return existing;
            }

            if (!profileIsComplete(current.profile)) {
                throw new Error(
                    'Complete and save your applicant profile first.'
                );
            }

            if (!selectedProgramme.is_open) {
                throw new Error(
                    'Admissions are closed for this programme.'
                );
            }

            const promotionRequested =
                division === 'ACADEMY' &&
                admissionRoute === 'PROMOTION';

            if (
                promotionRequested &&
                !current.existing_member
            ) {
                throw new Error(
                    'Internal promotion is only available to existing Academy students.'
                );
            }

            const payload =
                division === 'ACADEMY'
                    ? {
                        division: 'ACADEMY',
                        level_id: selectedId,
                        learning_mode: mode,

                        // Explicit boolean.
                        // DIRECT always sends false.
                        promotion: promotionRequested,
                    }
                    : {
                        division: 'PROFESSIONAL',
                        policy_id: selectedId,
                    };

            let created;

            try {
                created = await api(
                    'enrollment/',
                    'POST',
                    payload
                );
            } catch (err) {
                const promotionError =
                    /unpaid eligible promotion/i.test(
                        err.message
                    );

                if (promotionError) {
                    setAdmissionRoute('DIRECT');

                    if (promotionRequested) {
                        throw new Error(
                            'No eligible unpaid internal promotion was found. ' +
                            'Direct admission has been selected. ' +
                            'Continue only if you intend to apply through the entrance examination route.'
                        );
                    }

                    throw new Error(
                        'The server attempted to process an internal promotion ' +
                        'although direct admission was requested. ' +
                        'Check EnrollmentInput and enrollment API routing.'
                    );
                }

                throw err;
            }

            if (!created?.reference) {
                throw new Error(
                    'The server did not return an application reference.'
                );
            }

            resetExam();

            setViewStep(null);
            setReference(created.reference);
            rememberApplication(created.reference);
            setAdmissionRoute('DIRECT');
            setQuote(null);
            setInvoices([]);

            await refresh();

            return created;
        });
    }

    // ========================================================
    // EXAMINATION API
    // ========================================================

    async function examAction(action, operation) {
        return run(async () => {
            if (!reference || !app) {
                throw new Error(
                    'No application selected.'
                );
            }

            const currentExam = latestExam.current;

            if (
                action !== 'start' &&
                action !== 'status' &&
                isFinishedExam(currentExam)
            ) {
                throw new Error(
                    'This examination has already been submitted.'
                );
            }

            let endpoint;
            let payload;

            if (division === 'ACADEMY') {
                endpoint =
                    path + `entrance/${action}/`;

                switch (action) {
                    case 'start':
                    case 'status':
                        payload = {};
                        break;

                    case 'run':
                        if (!['form4a_software_v2', 'form5a_software_v2', 'form6a_software_v1'].includes(currentExam?.engine)) throw new Error('Execution unavailable.');
                        payload = operation;
                        break;
                    case 'action':
                        if (
                            !isPracticalExam(currentExam)
                        ) {
                            throw new Error(
                                'No practical examination is active.'
                            );
                        }

                        if (
                            !operation ||
                            typeof operation !== 'object' ||
                            Array.isArray(operation)
                        ) {
                            throw new Error(
                                'Invalid examination operation.'
                            );
                        }

                        // Forward the exact operation supplied
                        // by the practical examination component.
                        payload = operation;
                        break;

                    case 'save':
                        if (
                            isPracticalExam(currentExam)
                        ) {
                            throw new Error(
                                'Practical work is saved through individual operations.'
                            );
                        }

                        payload = { answers };
                        break;

                    case 'submit':
                        payload =
                            isPracticalExam(currentExam)
                                ? {}
                                : { answers };
                        break;

                    default:
                        throw new Error(
                            'Unsupported examination action.'
                        );
                }
            } else {
                if (action === 'start') {
                    endpoint = path + 'entrance/';
                    payload = {};
                } else if (action === 'submit') {
                    if (!currentExam?.reference) {
                        throw new Error(
                            'No professional examination is active.'
                        );
                    }

                    endpoint =
                        path +
                        `entrance/${currentExam.reference}/submit/`;

                    payload = { answers };
                } else {
                    throw new Error(
                        'Unsupported professional examination action.'
                    );
                }
            }

            const result = await api(
                endpoint,
                'POST',
                payload
            );

            receiveExam(result);

            if (action === 'start') {
                setAnswers(result.answers || {});
            }

            if (isFinishedExam(result)) {
                setConfirmSubmit(false);

                await refresh();
            }

            return result;
        });
    }

    // ========================================================
    // SERVER-SYNCHRONIZED TIMER
    // ========================================================

    useEffect(() => {
        if (
            !exam?.expires_at ||
            isFinishedExam(exam)
        ) {
            setRemaining(0);
            return;
        }

        function tick() {
            setRemaining(
                calculateRemaining(
                    latestExam.current,
                    serverOffset.current
                )
            );
        }

        tick();

        const timer = setInterval(tick, 1000);

        return () => clearInterval(timer);
    }, [
        exam?.attempt_id,
        exam?.reference,
        exam?.expires_at,
        exam?.finished_at,
        exam?.status,
    ]);

    // ========================================================
    // AUTOMATIC DEADLINE STATUS CHECK
    // ========================================================

    useEffect(() => {
        if (
            division !== 'ACADEMY' ||
            (!activeExam && !gradingPending) ||
            (remaining > 0 && !['SUBMITTED', 'GRADING'].includes(exam?.grading_status))
        ) {
            return;
        }

        let active = true;

        async function checkDeadline() {
            if (
                !active ||
                requestLock.current ||
                !latestExam.current ||
                isFinishedExam(latestExam.current)
            ) {
                return;
            }

            if (
                calculateRemaining(
                    latestExam.current,
                    serverOffset.current
                ) > 0 && !['SUBMITTED', 'GRADING'].includes(latestExam.current?.grading_status)
            ) {
                return;
            }

            // The server owns final grading and expiry.
            await examAction('status');
        }

        checkDeadline();

        const timer = setInterval(
            checkDeadline,
            3000
        );

        return () => {
            active = false;
            clearInterval(timer);
        };
    }, [
        division,
        reference,
        activeExam,
        gradingPending,
        remaining,
        exam?.attempt_id,
        exam?.grading_status,
    ]);

    // ========================================================
    // LEGACY STRUCTURED ANSWERS
    // ========================================================

    function updateAnswer(task, field, value) {
        if (
            busy ||
            finished ||
            remaining === 0
        ) {
            return;
        }

        const parsed = parseAnswer(value);

        setAnswers(previous => ({
            ...previous,
            [task.id]: task.fields
                ? {
                    ...(previous[task.id] || {}),
                    [field]: parsed,
                }
                : parsed,
        }));
    }

    // ========================================================
    // FINAL SUBMISSION
    // ========================================================

    async function submitExamination() {
        if (
            requestLock.current ||
            !latestExam.current ||
            isFinishedExam(latestExam.current)
        ) {
            return;
        }

        if (
            division === 'ACADEMY' &&
            calculateRemaining(
                latestExam.current,
                serverOffset.current
            ) === 0
        ) {
            setConfirmSubmit(false);

            await examAction('status');

            return;
        }

        const result = await examAction('submit');

        if (result) {
            setConfirmSubmit(false);
        }
    }

    // ========================================================
    // INVOICES
    // ========================================================

    useEffect(() => {
        let active = true;

        setInvoices([]);

        if (
            app &&
            (PAYMENT_STATUSES.includes(app.status) || (division === "ACADEMY" && app.status === "ENROLLED")) &&
            !app.free_enrollment
        ) {
            api(path + 'invoices/')
                .then(result => {
                    if (active) {
                        setInvoices(
                            normalizeInvoices(result)
                        );
                    }
                })
                .catch(err => {
                    if (active) {
                        setError(err.message);
                        setAuthError(err.status === 401);
                    }
                });
        }

        return () => {
            active = false;
        };
    }, [
        reference,
        division,
        app?.status,
        app?.free_enrollment,
    ]);

    useEffect(() => {
        if (
            tuitionReference &&
            app &&
            String(app.reference) === tuitionReference &&
            PAYMENT_STATUSES.includes(app.status) &&
            !app.free_enrollment
        ) {
            const timer = window.setTimeout(() => {
                tuitionSectionRef.current?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                });
            }, 250);

            return () => window.clearTimeout(timer);
        }
    }, [tuitionReference, app?.reference, app?.status]);

    const activeBills = invoices.filter(i => ['OPEN', 'PAID'].includes(i.status));
    const firstBill = activeBills.find(i => Number(i.installment) === 1);
    const accountsReady = invoices.every(i => Boolean(paymentOptions[i.reference]));
    const billVerified = i => i.status === 'PAID' && paymentOptions[i.reference]?.status === 'PAID' && paymentOptions[i.reference]?.transactions?.some(t => t.environment === 'LIVE' && t.status === 'VERIFIED');
    const protectedBills = invoices.some(i => i.status === 'PAID' || paymentOptions[i.reference]?.transactions?.some(t => t.environment !== 'TEST' && ['PENDING', 'REVIEW', 'VERIFIED'].includes(t.status)));
    const canConfigure = accountsReady && !protectedBills && ['QUALIFIED', 'PAYMENT_REQUIRED'].includes(app?.status);
    const totalTuition = Number(firstBill?.tuition_total ?? quote?.amount ?? 0);
    const paidTuition = activeBills.filter(billVerified).reduce((n, i) => n + Number(i.amount), 0);
    const tuitionCurrency = firstBill?.currency || quote?.currency || 'NGN';
    const formatTuition = n => new Intl.NumberFormat('en', { style: 'currency', currency: tuitionCurrency }).format(n);
    const knownTotal = Boolean(firstBill?.tuition_total || quote?.amount);
    const paidPercent = totalTuition > 0 ? Math.min(100, Math.round(paidTuition / totalTuition * 100)) : 0;
    useEffect(() => { setTuitionTab('invoices'); setTuitionMode(app?.learning_mode || ''); }, [reference, app?.learning_mode]);
    useEffect(() => { if (firstBill?.plan) setTuitionPlan(firstBill.plan); }, [firstBill?.reference, firstBill?.plan]);
    useEffect(() => {
        if (currentStep !== 4 || division !== 'ACADEMY') return;
        invoices.forEach(i => { if (!paymentOptions[i.reference]) sandboxOptions(i, true); });
    }, [currentStep, division, reference, invoices]);

    async function getQuote() {
        return run(async () => {
            const result = await api(
                path + (division === 'ACADEMY' ? 'tuition-mode/' : 'quote/'),
                'POST',
                division === 'ACADEMY' ? { learning_mode: tuitionMode, plan: tuitionPlan } : {}
            );

            setQuote(result);
        });
    }


    const paymentLock = React.useRef(false);
    const checkoutController = React.useRef(null);
    const [paymentRecovery, setPaymentRecovery] = React.useState("");
    const [paymentBusy, setPaymentBusy] = React.useState(false);
    const [paymentResults, setPaymentResults] = React.useState({});

    function savePaymentContext(invoice, reference, provider) {
        try {
            sessionStorage.setItem(
                'academy_payment_' + reference,
                JSON.stringify({
                    reference,
                    invoice: invoice.reference,
                    provider,
                    returnTo: applicationReturnUrl(app?.reference),
                })
            );
        } catch (_) {
            // The backend remains the source of payment truth.
        }
    }

    async function refreshPaymentAccount() {
        await refresh();

        const result = await api(path + 'invoices/');

        setInvoices(normalizeInvoices(result));
    }

    async function sandboxOptions(invoice, silent = false, signal) {
        try {
            const result = await api(
                base + 'invoices/' +
                invoice.reference +
                '/payment-options/?local=1', 'GET', undefined, signal
            );

            setPaymentOptions(old => ({
                ...old,
                [invoice.reference]: result,
            }));

            return result;

        } catch (e) {
            if (!silent) setError(e.message);
            return null;
        }
    }

    async function sandboxCheckout(invoice, provider) {
        if (busy || paymentLock.current) return;

        paymentLock.current = true;
        setPaymentBusy(true);
        setError('');

        const controller = new AbortController();
        checkoutController.current = controller;
        setPaymentRecovery("");

        try {
            const options = await sandboxOptions(invoice, false, controller.signal);

            if (!options) {
                throw new Error(
                    'Unable to confirm available payment options.'
                );
            }

            if (options.status !== 'OPEN') {
                await refreshPaymentAccount();

                throw new Error(
                    'This invoice is no longer available for payment.'
                );
            }

            if (options.sandbox !== false) {
                throw new Error(
                    'Live payment is currently unavailable. '
                    + 'Please try again shortly.'
                );
            }

            const environment = 'LIVE';

            const transactions = options.transactions || [];

            const existing = transactions.find(t =>
                t.provider === provider &&
                t.environment === environment &&
                t.status === 'PENDING' &&
                t.checkout_url
            );

            const unresolved = transactions.some(t =>
                (
                    t.environment === 'LIVE' ||
                    t.environment === 'LEGACY'
                ) &&
                ['PENDING', 'REVIEW'].includes(t.status)
            );

            if (unresolved && !existing) {
                throw new Error(
                    'An existing payment requires confirmation. Verify it before starting another payment.'
                );
            }

            if (transactions.some(t => t.status === 'VERIFIED')) {
                await refreshPaymentAccount();

                throw new Error(
                    'A payment has already been verified for this invoice.'
                );
            }

            const result = await api(
                base + 'invoices/' +
                invoice.reference +
                '/checkout/',
                'POST',
                { provider }, controller.signal
            );

            if (!result.reference || !result.checkout_url) {
                throw new Error('Invalid checkout response.');
            }

            if (result.sandbox !== false) {
                throw new Error(
                    'The server did not return a live checkout. '
                    + 'Payment has been stopped.'
                );
            }

            const checkout = new URL(result.checkout_url);

            const allowedHosts = provider === 'PAYSTACK'
                ? ['checkout.paystack.com']
                : result.sandbox === true
                    ? [
                        'checkout.flutterwave.com',
                        'checkout-v2.dev-flutterwave.com',
                    ]
                    : ['checkout.flutterwave.com'];

            if (
                checkout.protocol !== 'https:' ||
                checkout.username ||
                checkout.password ||
                (checkout.port && checkout.port !== '443') ||
                !allowedHosts.includes(checkout.hostname)
            ) {
                throw new Error(
                    'The payment provider returned an invalid checkout address.'
                );
            }

            savePaymentContext(
                invoice,
                result.reference,
                provider
            );

            if (!controller.signal.aborted) window.location.assign(checkout.href);

        } catch (e) {
            setPaymentRecovery(e.message);
        } finally {
            checkoutController.current = null;
            paymentLock.current = false;
            setPaymentBusy(false);
        }
    }

    async function sandboxVerify(invoice, reference) {
        if (busy || paymentLock.current) return;

        paymentLock.current = true;
        setPaymentBusy(true);
        setError('');

        try {
            const result = await api(
                base + 'payments/' +
                reference +
                '/verify/',
                'POST',
                {}
            );

            setPaymentResults(old => ({
                ...old,
                [invoice.reference]: result,
            }));

            await sandboxOptions(invoice, true);
            await refreshPaymentAccount();

        } catch (e) {
            setError(e.message);

        } finally {
            paymentLock.current = false;
            setPaymentBusy(false);
        }
    }

    const paymentWatchKey = JSON.stringify(
        invoices
            .filter(invoice =>
                paymentOptions[invoice.reference]?.transactions?.some(t =>
                    t.status === 'PENDING' ||
                    (
                        t.environment === 'LIVE' &&
                        t.status === 'VERIFIED' &&
                        invoice.installment === 1 &&
                        app?.status !== 'ENROLLED'
                    )
                )
            )
            .map(invoice => invoice.reference)
            .sort()
    );

    React.useEffect(() => {
        if (division !== 'ACADEMY') return;

        const references = JSON.parse(paymentWatchKey);

        if (!references.length) return;

        let active = true;

        const timer = window.setInterval(async () => {
            if (!active || paymentLock.current) return;

            try {
                for (const reference of references) {
                    if (!active) return;

                    await sandboxOptions(
                        { reference },
                        true
                    );
                }

                if (active) {
                    await refreshPaymentAccount();
                }

            } catch (_) {
                // Temporary provider errors are retried later.
            }

        }, 30000);

        return () => {
            active = false;
            window.clearInterval(timer);
        };

    }, [division, path, base, paymentWatchKey]);

    React.useEffect(() => {
        if (division !== 'ACADEMY') return;
        const recover = () => {
            if (!paymentLock.current) invoices.forEach(invoice => sandboxOptions(invoice, true));
        };
        window.addEventListener('online', recover);
        return () => window.removeEventListener('online', recover);
    }, [division, base, invoices]);

    async function createInvoice() {
        return run(async () => {
            if (division === 'ACADEMY') {
                if (!canConfigure || !quote || quote.learning_mode !== tuitionMode) throw new Error('Refresh your account and request an official price first.');
                if (firstBill && !window.confirm('Confirm tuition changes? Previous unpaid invoices may be replaced. No payment is deducted now.')) return;
                await api(path + 'tuition-mode/', 'POST', { learning_mode: tuitionMode, plan: tuitionPlan, confirm: true, amount: quote.amount, currency: quote.currency });
                setQuote(null);
                await refreshPaymentAccount();
                setTuitionTab('invoices');
                return;
            }
            if (!quote?.reference) {
                throw new Error(
                    'Request an official price first.'
                );
            }

            await api(
                path + 'invoices/',
                'POST',
                {
                    quote_reference: quote.reference,
                    ...(division === "ACADEMY" ? { plan: tuitionPlan } : {}),
                }
            );

            setQuote(null);

            await refresh();

            const result = await api(
                path + 'invoices/'
            );

            setInvoices(
                normalizeInvoices(result)
            );
        });
    }

    // ========================================================
    // FREE ENROLLMENT
    // ========================================================

    async function activateFree() {
        return run(async () => {
            if (
                division !== 'ACADEMY' ||
                app?.status !== 'QUALIFIED' ||
                !app?.free_enrollment
            ) {
                throw new Error(
                    'Free enrollment is unavailable.'
                );
            }

            await api(
                'enrollment/applications/' +
                reference +
                '/activate-free/',
                'POST',
                {}
            );

            await refresh();
        });
    }

    // ========================================================
    // PROFILE INPUT
    // ========================================================

    function renderProfileInput([field, label, kind, maxLength]) {
        const required = REQUIRED_PROFILE_FIELDS.includes(field);
        const disabled = busy || activeExam;

        const labelNode = (
            <span>
                {label}
                {required && <span className="fta-required"> *</span>}
            </span>
        );

        // ---------- Country / Nationality ----------
        if (kind === 'select-country') {
            const current = String(profile[field] ?? '').toUpperCase();
            const known = COUNTRIES.some(([code]) => code === current);
            const legacy = current && !known;

            return (
                <label key={field}>
                    {labelNode}
                    <select
                        disabled={disabled}
                        value={current}
                        onChange={event => updateProfile(field, event.target.value)}
                    >
                        <option value="">Select a country</option>
                        {legacy && (
                            <option value={current}>
                                {current} (saved)
                            </option>
                        )}
                        {COUNTRIES.map(([code, name]) => (
                            <option key={code} value={code}>
                                {name} ({code})
                            </option>
                        ))}
                    </select>
                </label>
            );
        }

        // ---------- Gender ----------
        if (kind === 'select-gender') {
            return (
                <label key={field}>
                    {labelNode}
                    <select
                        disabled={disabled}
                        value={String(profile[field] ?? '')}
                        onChange={event => updateProfile(field, event.target.value)}
                    >
                        {GENDER_OPTIONS.map(([value, text]) => (
                            <option key={value} value={value}>{text}</option>
                        ))}
                    </select>
                </label>
            );
        }

        // ---------- Date of birth ----------
        if (kind === 'date') {
            return (
                <div key={field} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {labelNode}
                    <EnrollmentBirthDate
                        disabled={disabled}
                        value={String(profile[field] ?? '').slice(0, 10)}
                        onChange={value => updateProfile(field, value)}
                    />
                </div>
            );
        }

        // ---------- Generic text / tel ----------
        return (
            <label key={field}>
                {labelNode}
                <input
                    type={kind || 'text'}
                    maxLength={typeof maxLength === 'number' ? maxLength : undefined}
                    disabled={disabled}
                    value={profile[field] ?? ''}
                    onChange={event => updateProfile(field, event.target.value)}
                />
            </label>
        );
    }

    // ========================================================
    // OFFICIAL RESULT
    // ========================================================

    function renderResult() {
        if (!exam || !finished) {
            return null;
        }

        const passed =
            exam.passed === true ||
            exam.status === 'PASSED';

        return (
            <section
                className="fta-exam-result"
                aria-live="polite"
            >
                <small>
                    OFFICIAL EXAMINATION RESULT
                </small>

                <h2>Examination completed</h2>

                <p>
                    Your examination has been submitted
                    and processed.
                </p>

                {exam.score !== null &&
                    exam.score !== undefined && (
                        <h1>{exam.score}/100</h1>
                    )}

                <p>
                    Result:{' '}
                    <strong>
                        {passed ? 'PASSED' : 'NOT PASSED'}
                    </strong>
                </p>

                {passed ? (
                    <p>
                        You have qualified to continue
                        your admission.
                    </p>
                ) : (
                    <p>
                        We recommend applying for a lower Form to strengthen your foundation. You may also retake this examination after the applicable waiting period.
                    </p>
                )}

                <button
                    type="button"
                    disabled={busy}
                    onClick={() => run(refresh)}
                >
                    Refresh admission status
                </button>
            </section>
        );
    }

    // ========================================================
    // EXAMINATION RENDERER
    // ========================================================

    function renderExamination() {
        if (!activeExam) {
            return null;
        }

        const locked =
            busy || remaining === 0;

        if (exam.engine === 'form4c_networking_v2') {
            return <Form4CNetworkingExam key={exam.attempt_id} exam={exam} busy={busy} remaining={remaining} onAction={examAction} />;
        }
        if (exam.engine === 'form4b_hardware_v2') {
            return <Form4BHardwareExam key={exam.attempt_id} exam={exam} busy={busy}
                remaining={remaining} onAction={examAction} />;
        }
        if (exam.engine === 'form5b_hardware_v4') return <Form5BV4 key={exam.attempt_id} exam={exam} busy={busy} remaining={remaining} onAction={examAction} />;
        if (exam.engine === 'form6b_hardware_v1') return <Form6BHardware key={exam.attempt_id} exam={exam} busy={busy} remaining={remaining} onAction={examAction} />;
        if (exam.engine === 'form6c_network_v1') return <Form6CNetwork key={exam.attempt_id} exam={exam} busy={busy} remaining={remaining} onAction={examAction} />;
        if (exam.engine === 'form5c_network_v1') return <Form5CNetwork key={exam.attempt_id} exam={exam} busy={busy} remaining={remaining} onAction={examAction} />;
        if (exam.engine === 'form5b_hardware_v5') return <Form5BV5 key={exam.attempt_id} exam={exam} busy={busy} remaining={remaining} onAction={examAction} />;
        if (exam.engine === 'form5b_hardware_v3') return <Form5BV3 key={exam.attempt_id} exam={exam} busy={busy} remaining={remaining} onAction={examAction} />;
        if (exam.engine === 'form5b_hardware_v2') {
            return (
                <Form5BHardwareExam
                    key={exam.attempt_id}
                    exam={exam}
                    busy={busy}
                    remaining={remaining}
                    onAction={examAction}
                />
            );
        }

        if (exam.engine === 'form6a_software_v1') return <Form6AExam key={exam.attempt_id} exam={exam} busy={busy} remaining={remaining} onAction={examAction} />;
        if (exam.engine === 'form5a_software_v2') return <Form5ASoftwareExam key={exam.attempt_id} exam={exam} busy={busy} remaining={remaining} onAction={examAction} />;
        if (exam.engine === 'form4a_software_v2') {
            return <Form4ASoftwareExam key={exam.attempt_id} exam={exam} busy={busy}
                remaining={remaining} onAction={examAction} />;
        }
        const supportedExam =
            practical
                ? Boolean(exam.workspace)
                : Array.isArray(exam.tasks);

        return (
            <section className="fta-examination">
                <header>
                    <small>
                        OFFICIAL ENTRANCE EXAMINATION
                    </small>

                    <h2>{app?.title}</h2>

                    <p>
                        Time remaining:{' '}
                        <strong>
                            {formatTime(remaining)}
                        </strong>
                    </p>

                    {exam.expires_at && (
                        <p>
                            Deadline:{' '}
                            {new Date(
                                exam.expires_at
                            ).toLocaleString()}
                        </p>
                    )}
                </header>

                {remaining === 0 && (
                    <p role="status">
                        The examination time has elapsed.
                        {division === 'ACADEMY'
                            ? ' Checking final submission status…'
                            : ' Submit to retrieve your final result.'}
                    </p>
                )}

                {!supportedExam && (
                    <div
                        role="alert"
                        className="fta-error"
                    >
                        The examination workspace could
                        not be loaded.

                        <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                                examAction('start')
                            }
                        >
                            Reload examination
                        </button>
                    </div>
                )}

                {exam.engine === 'form3_digital_v2' && exam.workspace && (
                    <Form3DigitalExam key={exam.attempt_id} exam={exam}
                        busy={locked} remaining={remaining}
                        onAction={operation => examAction('action', operation)} />
                )}

                {/* VERSION 3 — PHOTOGRAPHIC EXAM */}

                {exam.engine === 'form2_literacy_v3' &&
                    exam.workspace && (
                        <Form2LiteracyExam
                            key={exam.attempt_id}
                            exam={exam}
                            busy={locked}
                            remaining={remaining}
                            onAction={operation =>
                                examAction(
                                    'action',
                                    operation
                                )
                            }
                        />
                    )}

                {/* VERSION 2 — HISTORICAL PRACTICAL */}

                {exam.engine === 'state_machine_v1' &&
                    exam.workspace && (
                        <Form2EntranceSimulator
                            key={exam.attempt_id}
                            exam={exam}
                            busy={locked}
                            remaining={remaining}
                            onAction={operation =>
                                examAction(
                                    'action',
                                    operation
                                )
                            }
                        />
                    )}

                {/* LEGACY STRUCTURED EXAMINATIONS */}

                {!practical &&
                    Array.isArray(exam.tasks) &&
                    exam.tasks.map(task => (
                        <fieldset key={task.id}>
                            <legend>
                                {task.prompt}
                                {' '}({task.marks} marks)
                            </legend>

                            {(task.fields || ['Answer'])
                                .map(field => (
                                    <label key={field}>
                                        {field}

                                        <input
                                            disabled={locked}
                                            value={String(
                                                task.fields
                                                    ? answers[task.id]?.[field] ?? ''
                                                    : answers[task.id] ?? ''
                                            )}
                                            onChange={event =>
                                                updateAnswer(
                                                    task,
                                                    field,
                                                    event.target.value
                                                )
                                            }
                                        />
                                    </label>
                                ))}
                        </fieldset>
                    ))}

                {supportedExam &&
                    !practical &&
                    division === 'ACADEMY' && (
                        <button
                            type="button"
                            disabled={locked}
                            onClick={() =>
                                examAction('save')
                            }
                        >
                            Save answers
                        </button>
                    )}

                {supportedExam && (
                    <footer className="fta-exam-footer">
                        {!confirmSubmit ? (
                            <button
                                type="button"
                                disabled={
                                    busy ||
                                    (
                                        division === 'ACADEMY' &&
                                        remaining === 0
                                    )
                                }
                                onClick={() =>
                                    setConfirmSubmit(true)
                                }
                            >
                                Submit examination
                            </button>
                        ) : (
                            <section
                                className="fta-notice"
                                role="alertdialog"
                                aria-label="Confirm examination submission"
                            >
                                <h3>
                                    Confirm final submission
                                </h3>

                                <p>
                                    Your work will be submitted
                                    for official grading.
                                    You cannot change your
                                    answers after submission.
                                </p>

                                <div className="fta-row">
                                    <button
                                        type="button"
                                        disabled={busy}
                                        onClick={() =>
                                            setConfirmSubmit(false)
                                        }
                                    >
                                        Continue examination
                                    </button>

                                    <button
                                        type="button"
                                        disabled={busy}
                                        onClick={
                                            submitExamination
                                        }
                                    >
                                        Confirm submission
                                    </button>
                                </div>
                            </section>
                        )}
                    </footer>
                )}
            </section>
        );
    }

    // ========================================================
    // ERROR DISPLAY
    // ========================================================

    function renderError() {
        if (!error) {
            return null;
        }

        return (
            <div
                role="alert"
                className="fta-error"
            >
                <p>{error}</p>

                {authError && (
                    <p>
                        Your session is unavailable.
                        Please sign in again.
                    </p>
                )}

                <button
                    type="button"
                    onClick={() => setError('')}
                >
                    Dismiss
                </button>
            </div>
        );
    }

    // ========================================================
    // ACTIVE EXAMINATION MODE
    //
    // Hide admissions, profile and payment controls
    // while the student is taking an examination.
    // ========================================================

    if (activeExam) {
        return (
            <main
                className="fta-enroll fta-exam-active"
                aria-busy={busy}
            >
                {renderError()}

                {renderExamination()}

                {busy && (
                    <p role="status">
                        Processing examination operation…
                    </p>
                )}
            </main>
        );
    }

    // ========================================================
    // MAIN ENROLLMENT PAGE
    // ========================================================

    return (
        <main
            className="fta-enroll"
            aria-busy={busy}
        >
            <header className="fta-institution">
                <EnrollmentLogout disabled={busy}/>
                <BrandLogo division={division} className="fta-watermark" />
                <div className="fta-brand-lockup">
                    <BrandLogo division={division} className="fta-brand-logo" />
                    <div><strong>First Tech Academy</strong><small>OFFICE OF ADMISSIONS</small></div>
                </div>
                <div className="fta-header-content">

                    <h1>Admissions &amp; Enrollment</h1>

                    <p>
                        Choose your programme or continue
                        your saved application.
                    </p>

                    {state?.academic_year && (
                        <p>
                            Academic year:{' '}
                            <strong>
                                {state.academic_year.name ||
                                    state.academic_year.year}
                            </strong>
                        </p>
                    )}

                    {state?.student_number && (
                        <strong>
                            Student number:{' '}
                            {state.student_number}
                        </strong>
                    )}
                </div>
            </header>

            <nav className="fta-stagebar fta-wizard-nav" aria-label="Admission progress">
                {stages.map((label, index) => <button type="button" key={label} disabled={!state || busy || index > reached} onClick={() => goStep(index)} className={index === currentStep ? 'current' : index < reached ? 'previous' : ''} aria-current={index === currentStep ? 'step' : undefined}><span>{index < reached && index !== currentStep ? '✓' : String(index + 1).padStart(2, '0')}</span><strong>{label}</strong></button>)}
            </nav>
            <div className="fta-wizard-progress"><span>Stage {currentStep + 1} of {stages.length} · {stages[currentStep]}</span><div role="progressbar" aria-label="Current stage" aria-valuemin={1} aria-valuemax={6} aria-valuenow={currentStep + 1}><i style={{ width: `${(currentStep + 1) / 6 * 100}%` }} /></div></div>
            {renderError()}

            {!state ? (
                <section>
                    <p>
                        {busy
                            ? 'Loading enrollment…'
                            : 'Enrollment information unavailable.'}
                    </p>

                    <button
                        type="button"
                        disabled={busy}
                        onClick={initialize}
                    >
                        Reload enrollment
                    </button>
                </section>
            ) : (
                <>
                    {/* LEARNING DIVISION */}

                    <section className="fta-division" hidden={currentStep !== 0}>
                        <h2>Learning division</h2>

                        <div className="fta-row">
                            {[
                                'ACADEMY',
                                'PROFESSIONAL',
                            ].map(item => (
                                <button
                                    type="button"
                                    key={item}
                                    aria-pressed={item === division}
                                    disabled={busy}
                                    className={
                                        item === division
                                            ? 'selected'
                                            : ''
                                    }
                                    onClick={() => {
                                        const existing = preferredApplication(applications, item);

                                        choose(
                                            item,
                                            existing?.reference || ''
                                        );
                                    }}
                                >
                                    <BrandLogo division={item} className="fta-division-logo" />
                                    <span className="fta-division-copy">
                                        <strong>{item === 'ACADEMY' ? 'Academy · Forms 1–6' : 'Professional Courses'}</strong>
                                        <small>{item === 'ACADEMY' ? 'Structured technology education' : 'Independent career-focused programmes'}</small>
                                    </span>
                                    <span className="fta-choice-dot" aria-hidden="true" />
                                </button>
                            ))}
                        </div>
                        <div className="fta-wizard-actions"><button type="button" disabled={busy} onClick={() => goStep(profileComplete ? 2 : 1)}>Continue →</button></div>
                    </section>

                    {/* SAVED APPLICATIONS */}

                    <section className="fta-applications" hidden={currentStep !== 0}>
                        <div className="fta-section-kicker">YOUR ADMISSIONS</div>
                        <h2>Application records</h2>

                        {applications
                            .filter(
                                item =>
                                    item.division === division &&
                                    item.status !== 'CANCELLED'
                            )
                            .map(item => (
                                <button
                                    type="button"
                                    key={item.reference}
                                    disabled={busy}
                                    className={
                                        reference === item.reference
                                            ? 'selected'
                                            : ''
                                    }
                                    onClick={() =>
                                        choose(
                                            item.division,
                                            item.reference
                                        )
                                    }
                                >
                                    <strong>{item.title || item.name}</strong>
                                    <span>{statusLabel(item.status)}</span>
                                </button>
                            ))}

                        <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                                choose(division)
                            }
                        >
                            New application
                        </button>
                    </section>

                    {/* APPLICANT PROFILE */}

                    <section
                        className="fta-profile" hidden={currentStep !== 1}
                        style={{ "--fta-crest": `url(${BRAND_LOGOS.PROFESSIONAL})` }}
                    >
                        <div className="fta-section-kicker">APPLICANT PROFILE</div>
                        <h2>Applicant information</h2>

                        <p>
                            {profileComplete
                                ? 'Your required profile information is complete.'
                                : 'Complete and save your required profile information.'}
                        </p>

                        <div className="fta-profile-tabs" aria-label="Profile progress">{profileGroups.map(([heading], i) => <button type="button" key={heading} disabled={busy || i > profileStep} aria-current={i === profileStep ? 'step' : undefined} onClick={() => { setProfileStep(i); setProfileWarning(''); }}>{i + 1}. {heading}</button>)}</div>
                        {profileGroups.filter((_, i) => i === profileStep).map(([heading, fields]) => <div className="fta-profile-group" key={heading}><h3>{heading}</h3><div className="fta-profile-grid">{PROFILE_FIELDS.filter(([field]) => fields.includes(field)).map(renderProfileInput)}</div></div>)}
                        {profileWarning && <p role="alert" className="fta-profile-warning">{profileWarning}</p>}
                        <div className="fta-wizard-actions"><button type="button" className="fta-back" disabled={busy} onClick={() => profileStep ? setProfileStep(i => i - 1) : goStep(0)}>← Back</button>
                            {profileStep < 3 ? <button type="button" disabled={busy} onClick={nextProfile}>Continue →</button> : <button type="button" disabled={busy} onClick={() => { if (!profileIsComplete(profile)) { setProfileStep(0); setProfileWarning('Complete the required profile fields before saving.'); return; } saveProfile(); }}>Save & continue →</button>}</div>
                    </section>

                    {/* NEW APPLICATION */}

                    {!app ? (
                        <section className="fta-programme" hidden={currentStep !== 2}>
                            <div className="fta-section-kicker">PROGRAMME SELECTION</div>
                            <h2>Programme application</h2>
                            {failedForm != null && <section className="fta-notice" role="status">
                                <h3>Recommended academic placement</h3>
                                <p>You have not passed the Form {failedForm} entrance examination. We recommend {failedForm > 1 ? `Form ${failedForm - 1}` : 'contacting Admissions'} to strengthen your foundation. Higher Forms are unavailable until you pass the outstanding examination.</p>
                                <p>You may return to your existing application to retake the examination when eligible.</p>
                            </section>}

                            <p>
        {division === 'PROFESSIONAL'
            ? 'Review your selected professional programme and its admission requirements before continuing.'
            : 'Choose the level that matches your current knowledge. Forms are technology learning levels, not secondary school classes.'}
    </p>

    {division === 'PROFESSIONAL' &&
        requestedCourseId &&
        catalog &&
        !programmes.some(item => item.is_open) && (
            <div className="fta-notice" role="status">
                <strong>Admissions currently unavailable</strong>
                <p>
                    This programme is not currently accepting new applications.
                    Please return to the course catalogue or choose another programme.
                </p>
                <Link to="/portal/academy/professional?view=explore">
                    Return to Discover Courses
                </Link>
            </div>
        )}
                            <div className="fta-form-list" role="radiogroup" aria-label="Choose programme">
                                {programmes.map(item => {
                                    const id = programmeId(item, division);
                                    const title = item.name || item.title;
                                    const description = division === 'ACADEMY' ? describeForm(item) : (item.description || 'Specialized career-focused technology training.');
                                    return <label key={id} className={`fta-form-choice ${Number(level) === id ? 'selected' : ''}`}>
                                        <input type="radio" name="programme" value={id} checked={Number(level) === id} disabled={busy || !item.is_open} onChange={changeProgramme} />
                                        <div><strong>{title}</strong><p>{description}</p><small>{!item.is_open ? 'Admissions closed' : division === 'ACADEMY' && formOrder(item) === 1 ? 'Beginner entry level' : 'Entry requirements apply'}</small></div>
                                    </label>;
                                })}
                                {!programmes.length && <p>{catalog ? 'No programmes currently available.' : 'Loading programmes…'}</p>}
                            </div>
                            <div className="fta-notice"><strong>Important: programme selection</strong><p>Review your choice carefully. Once you confirm and create an application, its programme cannot be edited here. If you need another Form, contact Admissions or use the new application option if eligible. Existing applications and examination results remain on record.</p></div>

                            {division === 'ACADEMY' && level && (
                                <details className="fta-entry-options"><summary>Review learning mode and admission route</summary>
                                    <label>
                                        Learning mode

                                        <select
                                            disabled={busy}
                                            value={mode}
                                            onChange={event => {
                                                setMode(
                                                    event.target.value
                                                );

                                                setAdmissionRoute(
                                                    'DIRECT'
                                                );
                                            }}
                                        >
                                            <option value="SELF_PACED">
                                                Self-paced
                                            </option>

                                            <option value="LIVE_TEACHER">
                                                Live teacher
                                            </option>
                                        </select>
                                    </label>

                                    <fieldset>
                                        <legend>
                                            Admission route
                                        </legend>

                                        <label>
                                            <input
                                                type="radio"
                                                name="admission-route"
                                                value="DIRECT"
                                                checked={
                                                    admissionRoute === 'DIRECT'
                                                }
                                                disabled={busy}
                                                onChange={() => {
                                                    setAdmissionRoute(
                                                        'DIRECT'
                                                    );

                                                    setError('');
                                                }}
                                            />

                                            Direct admission
                                        </label>

                                        <p>
                                            Apply directly to
                                            the selected Form.
                                            An entrance examination
                                            may be required.
                                        </p>

                                        <label>
                                            <input
                                                type="radio"
                                                name="admission-route"
                                                value="PROMOTION"
                                                checked={
                                                    admissionRoute === 'PROMOTION'
                                                }
                                                disabled={
                                                    busy ||
                                                    !state.existing_member ||
                                                    !level
                                                }
                                                onChange={() => {
                                                    setAdmissionRoute(
                                                        'PROMOTION'
                                                    );

                                                    setError('');
                                                }}
                                            />

                                            Internal Form promotion
                                        </label>

                                        <p>
                                            Only for Academy
                                            students with an
                                            eligible promotion
                                            from a previous Form.
                                        </p>

                                        {!state.existing_member && (
                                            <small>
                                                Internal promotion
                                                is unavailable for
                                                new applicants.
                                            </small>
                                        )}
                                    </fieldset>
                                </details>
                            )}

                            <button
                                type="button"
                                disabled={
                                    busy ||
                                    !level ||
                                    !profileComplete ||
                                    !selectedProgramme
                                }
                                onClick={() => { if (window.confirm(`Confirm ${selectedProgramme?.name || selectedProgramme?.title}? Once created, this application's programme cannot be edited. Learning mode: ${division === 'ACADEMY' ? statusLabel(mode) : 'course-specific'}. Admission route: ${statusLabel(admissionRoute)}. Continue?`)) apply(); }}
                            >
                                {busy
                                    ? 'Processing…'
                                    : admissionRoute === 'PROMOTION' &&
                                        division === 'ACADEMY'
                                        ? 'Continue internal promotion'
                                        : 'Continue application'}
                            </button>
                        </section>
                    ) : (
                        <section className="fta-programme" hidden={currentStep < 2}>
                            {currentStep !== 5 && <>
                                <div className="fta-section-kicker">CURRENT APPLICATION</div>
                                <h2>{app.title}</h2>
                                {currentStep === 2 && <div className="fta-notice"><strong>Programme confirmed</strong><p>This application is linked to the selected programme. It cannot be edited here. Contact Admissions if you need assistance changing your placement.</p></div>}

                                <p>
                                    Application status:{' '}
                                    <strong>
                                        {statusLabel(app.status)}
                                    </strong>
                                </p>

                                {app.learning_mode && (
                                    <p>
                                        Learning mode:{' '}
                                        {statusLabel(
                                            app.learning_mode
                                        )}
                                    </p>
                                )}

                                {currentStep === 2 && <div className="fta-wizard-actions"><button type="button" className="fta-back" disabled={busy} onClick={() => goStep(1)}>← Profile</button><button type="button" disabled={busy} onClick={() => setViewStep(null)}>Resume application →</button></div>}
                                {currentStep === 3 && reached > 3 && <button type="button" disabled={busy} onClick={() => goStep(4)}>Continue to tuition →</button>}
                            </>}
                            {/* OFFICIAL EXAM RESULT */}

                            {currentStep === 3 && renderResult()}

                            {/* START / RESUME EXAM */}

                            {currentStep === 3 && gradingPending && (
                                <section
                                    className="fta-exam-result"
                                    role="status"
                                    aria-live="polite"
                                >
                                    <h3>Examination submitted successfully</h3>

                                    <p>
                                        Your practical examination has been
                                        received and is awaiting official grading.
                                    </p>

                                    <p>
                                        Your result will appear here once
                                        grading is completed.
                                    </p>

                                    <button
                                        type="button"
                                        disabled={busy}
                                        onClick={() => examAction('status')}
                                    >
                                        Refresh examination result
                                    </button>
                                </section>
                            )}

                            {currentStep === 3 && !gradingPending && EXAM_STATUSES.includes(
                                app.status
                            ) && (
                                    <section>
                                        <h3>
                                            Entrance examination
                                        </h3>

                                        <p>
                                            Complete the required
                                            examination to qualify
                                            for admission.
                                        </p>

                                        <button
                                            type="button"
                                            disabled={busy}
                                            onClick={() => { if (window.confirm(`Start or resume the entrance examination for ${app.title}? The examination is timed. Starting may activate your timer, and leaving the page does not pause it. Ensure your internet connection is stable and you are ready to complete the examination independently. Continue?`)) examAction('start'); }}
                                        >
                                            Start / resume
                                            entrance examination
                                        </button>
                                    </section>
                                )}

                            {/* FREE FORM 1 */}

                            {currentStep === 4 && division === 'ACADEMY' &&
                                app.status === 'QUALIFIED' &&
                                app.free_enrollment && (
                                    <section>
                                        <h3>
                                            Free enrollment
                                        </h3>

                                        <p>
                                            You are eligible to
                                            activate your free
                                            learning programme.
                                        </p>

                                        <button
                                            type="button"
                                            disabled={busy}
                                            onClick={activateFree}
                                        >
                                            Activate free enrollment
                                        </button>
                                    </section>
                                )}

                            {/* TUITION AND INVOICES */}

                            {currentStep === 4 && (PAYMENT_STATUSES.includes(app.status) || (division === "ACADEMY" && app.status === "ENROLLED")) &&
                                !app.free_enrollment && (
                                    <section
                                        ref={tuitionSectionRef}
                                        id="tuition-payment"
                                        style={{ scrollMarginTop: "100px" }}
                                    >
                                        <div className="fta-tuition-hero"><small>STUDENT FINANCIAL SERVICES</small><h3>Tuition &amp; enrollment</h3><p>{app.level_name || app.level?.name || 'Academic programme'} · {app.learning_mode === 'LIVE_TEACHER' ? 'Live Teacher' : 'Self-Paced'}</p></div>
                                        {division === 'ACADEMY' && <div className="fta-simple-total"><small>Total tuition</small><strong>{quote ? new Intl.NumberFormat('en', { style: 'currency', currency: quote.currency }).format(Number(quote.amount)) : knownTotal ? formatTuition(totalTuition) : 'Awaiting official price'}</strong></div>}
                                        {division === 'ACADEMY' && firstBill && canConfigure && tuitionTab !== 'configuration' && <button type="button" className="fta-back" disabled={busy || paymentBusy} onClick={() => setTuitionTab('configuration')}>Change learning mode or payment plan</button>}
                                        {division === 'ACADEMY' && !accountsReady && <button type="button" disabled={busy || paymentBusy} onClick={() => run(async () => { await refreshPaymentAccount(); await Promise.all(invoices.map(i => sandboxOptions(i))); })}>Refresh payment status</button>}
                                        <div hidden={division === 'ACADEMY' && (Boolean(firstBill) && tuitionTab !== 'configuration' || !canConfigure)} className="fta-tuition-config">
                                            {division === 'ACADEMY' && <label className="fta-simple-mode">Learning mode<select value={tuitionMode} disabled={busy || paymentBusy} onChange={e => { setTuitionMode(e.target.value); setQuote(null); }}><option value="" disabled>Select learning mode</option><option value="SELF_PACED">Self-Paced</option><option value="LIVE_TEACHER">Live Teacher</option></select></label>}
                                            <button
                                                type="button"
                                                disabled={busy || paymentBusy || app.status === "ENROLLED" || (division === "ACADEMY" && !canConfigure)}
                                                onClick={getQuote}
                                            >
                                                Get official price
                                            </button>

                                            {quote && (
                                                <div>
                                                    <h2 hidden={division === "ACADEMY"}>
                                                        {quote.currency}
                                                        {' '}
                                                        {quote.amount}
                                                    </h2>

                                                    {division === "ACADEMY" && <><fieldset className="fta-simple-plans"><legend>Choose payment plan</legend>{[["FULL", "Full payment", "100%"], ["FLEXIBLE", "Flexible payment", "70%"]].map(([value, label, percent]) => <label key={value} className={tuitionPlan === value ? 'selected' : ''}><input type="radio" name="tuition-plan" disabled={busy || paymentBusy} checked={tuitionPlan === value} onChange={() => setTuitionPlan(value)} /><span><strong>{label}</strong><small>Pay {percent} now</small></span></label>)}</fieldset>{tuitionPlan === 'FLEXIBLE' && <p className="fta-simple-note">The remaining tuition is due before your overall Form examination.</p>}<div className="fta-simple-due"><span>Payable now</span><strong>{new Intl.NumberFormat('en', { style: 'currency', currency: quote.currency }).format((tuitionPlan === 'FULL' ? Math.round(Number(quote.amount) * 100) : Math.floor((Math.round(Number(quote.amount) * 100) * 7 + 5) / 10)) / 100)}</strong></div></>}
                                                    {quote.expires_at && (
                                                        <p>
                                                            Price valid until:
                                                            {' '}
                                                            {new Date(
                                                                quote.expires_at
                                                            ).toLocaleString()}
                                                        </p>
                                                    )}

                                                    <button
                                                        type="button"
                                                        disabled={busy || paymentBusy || (division === "ACADEMY" && !canConfigure)}
                                                        onClick={
                                                            createInvoice
                                                        }
                                                    >
                                                        Continue to payment
                                                    </button>
                                                </div>
                                            )}

                                        </div>
                                        {invoices.length > 0 && (
                                            <div hidden={division === 'ACADEMY' && tuitionTab === 'configuration' && canConfigure}>
                                                {invoices.filter(invoice => division !== 'ACADEMY' || (Number(invoice.installment) === 1 && invoice.status !== 'VOID') || paymentOptions[invoice.reference]?.transactions?.some(t => t.environment !== 'TEST' && ['PENDING', 'REVIEW'].includes(t.status))).map(
                                                    invoice => (
                                                        <div className="fta-tuition-invoice"
                                                            key={
                                                                invoice.reference
                                                            }
                                                        >
                                                            {invoice.plan && <strong>{invoice.installment === 2 ? "Existing payment requiring attention: " : invoice.plan === "FLEXIBLE" ? "Payable now · 70%: " : "Payable now · 100%: "}</strong>}
                                                            {invoice.currency}
                                                            {' '}
                                                            {invoice.amount}
                                                            {' · '}
                                                            {statusLabel(
                                                                invoice.status
                                                            )}

                                                            {division === 'ACADEMY' && (
                                                                <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">

                                                                    <div className="flex flex-wrap items-center justify-between gap-3">

                                                                        <div>
                                                                            <p className="text-sm font-semibold text-slate-900">
                                                                                {invoice.status === 'PAID'
                                                                                    ? 'Payment confirmation'
                                                                                    : 'Secure tuition payment'}
                                                                            </p>

                                                                            <p className="mt-1 text-xs text-slate-500">
                                                                                {invoice.status === 'PAID'
                                                                                    ? 'Review settlement and enrollment status.'
                                                                                    : 'Choose or resume an available payment session.'}
                                                                            </p>
                                                                        </div>

                                                                        <button
                                                                            type="button"
                                                                            disabled={busy || paymentBusy}
                                                                            onClick={() => sandboxOptions(invoice)}
                                                                            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-[#142c4c]"
                                                                        >
                                                                            {paymentOptions[invoice.reference]
                                                                                ? 'Refresh payment status'
                                                                                : 'View payment options'}
                                                                        </button>

                                                                    </div>

                                                                    {paymentResults[invoice.reference] && (() => {
                                                                        const result = paymentResults[invoice.reference];

                                                                        const successful =
                                                                            result.result === 'SUCCESS' &&
                                                                            result.payment_confirmed === true;

                                                                        const failed =
                                                                            result.result === 'FAILED';

                                                                        return (
                                                                            <div className={
                                                                                'mt-4 rounded-lg border p-4 ' +
                                                                                (
                                                                                    successful
                                                                                        ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                                                                                        : failed
                                                                                            ? 'border-red-200 bg-red-50 text-red-900'
                                                                                            : 'border-amber-200 bg-amber-50 text-amber-900'
                                                                                )
                                                                            }>
                                                                                <p className="text-sm font-bold">
                                                                                    {result.title || 'Payment status'}
                                                                                </p>

                                                                                <p className="mt-1 text-xs leading-6">
                                                                                    {result.message}
                                                                                </p>

                                                                                {result.result === 'ACTIVATION_PENDING' && (
                                                                                    <p className="mt-2 text-xs font-semibold">
                                                                                        Payment received. Do not pay again.
                                                                                    </p>
                                                                                )}

                                                                                {result.sandbox && (
                                                                                    <p className="mt-2 text-xs font-semibold">
                                                                                        Test transaction — no real tuition settled.
                                                                                    </p>
                                                                                )}
                                                                            </div>
                                                                        );
                                                                    })()}

                                                                    {(paymentBusy || paymentRecovery) && (
                                                                        <div className="fta-payment-recovery" role="status">
                                                                            <strong>{paymentBusy ? 'Connecting to payment service' : 'Payment recovery'}</strong>
                                                                            <p>{paymentBusy ? 'Your application is saved. Please wait for confirmation.' : paymentRecovery}</p>
                                                                            {paymentBusy && checkoutController.current && <button type="button" onClick={() => checkoutController.current?.abort()}>Stop waiting</button>}
                                                                            {!paymentBusy && <button type="button" onClick={() => sandboxOptions(invoice)}>Refresh saved payment session</button>}
                                                                            <p>Stopping a request does not cancel a transaction. Check any existing transaction below before paying again.</p>
                                                                        </div>
                                                                    )}
                                                                    {paymentOptions[invoice.reference]?.sandbox && (
                                                                        <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                                                                            Test payment environment. Real academic access will not be granted by test payments.
                                                                        </p>
                                                                    )}

                                                                    {paymentOptions[invoice.reference]?.transactions?.map(t => (
                                                                        <div
                                                                            key={t.reference}
                                                                            className="mt-3 rounded-lg border border-slate-200 p-3"
                                                                        >
                                                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                                                <strong className="text-sm text-slate-800">
                                                                                    {t.provider}
                                                                                </strong>

                                                                                <span className="text-xs text-slate-500">
                                                                                    {t.environment === 'TEST'
                                                                                        ? 'Test transaction'
                                                                                        : t.environment === 'LIVE'
                                                                                            ? 'Live transaction'
                                                                                            : 'Legacy transaction'}
                                                                                </span>
                                                                            </div>

                                                                            <p className="mt-2 text-xs text-slate-600">
                                                                                {t.status === 'PENDING'
                                                                                    ? t.checkout_url
                                                                                        ? 'Payment session open'
                                                                                        : 'Checkout link unavailable — check status; contact admissions if unresolved'
                                                                                    : t.status === 'VERIFIED'
                                                                                        ? 'Payment verified'
                                                                                        : t.status === 'FAILED'
                                                                                            ? 'Unsuccessful attempt'
                                                                                            : t.status === 'REVIEW'
                                                                                                ? 'Confirmation or reconciliation required'
                                                                                                : t.status}
                                                                            </p>

                                                                            <button
                                                                                type="button"
                                                                                disabled={busy || paymentBusy}
                                                                                onClick={() => sandboxVerify(invoice, t.reference)}
                                                                                className="mt-3 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-[#142c4c]"
                                                                            >
                                                                                Check payment status
                                                                            </button>
                                                                            {t.provider === 'FLUTTERWAVE' && t.environment === 'LIVE' && t.status === 'PENDING' && t.checkout_url && (
                                                                                <button type="button" disabled={busy || paymentBusy} onClick={() => run(async () => {
                                                                                    if (!window.confirm('Close this checkout link? Any outstanding bank payment must still be reconciled.')) return;
                                                                                    const result = await api(base + 'payments/' + t.reference + '/close/', 'POST', {});
                                                                                    setPaymentRecovery(result.message);
                                                                                    await sandboxOptions(invoice);
                                                                                })}>Close checkout link</button>
                                                                            )}
                                                                        </div>
                                                                    ))}

                                                                    {Number(invoice.installment) === 1 && invoice.status === 'OPEN' &&
                                                                        paymentOptions[invoice.reference]?.status === 'OPEN' &&
                                                                        (
                                                                            (
                                                                                invoice.installment === 1 &&
                                                                                app.status === 'PAYMENT_REQUIRED' &&
                                                                                new Date(invoice.expires_at) > new Date()
                                                                            ) ||
                                                                            (
                                                                                invoice.installment === 2 &&
                                                                                app.status === 'ENROLLED'
                                                                            )
                                                                        ) &&
                                                                        paymentOptions[invoice.reference]?.providers?.map(provider => {

                                                                            const options = paymentOptions[invoice.reference];

                                                                            const environment = options.sandbox
                                                                                ? 'TEST'
                                                                                : 'LIVE';

                                                                            const transactions = options.transactions || [];

                                                                            const pending = transactions.find(t =>
                                                                                t.provider === provider &&
                                                                                t.environment === environment &&
                                                                                t.status === 'PENDING'
                                                                            );

                                                                            const checking = Boolean(
                                                                                pending && !pending.checkout_url
                                                                            );

                                                                            const settled = transactions.some(t =>
                                                                                t.status === 'VERIFIED'
                                                                            );

                                                                            const unresolved = invoices.some(row =>
                                                                                paymentOptions[row.reference]?.transactions?.some(t =>
                                                                                    (
                                                                                        t.environment === 'LIVE' ||
                                                                                        t.environment === 'LEGACY'
                                                                                    ) &&
                                                                                    ['PENDING', 'REVIEW'].includes(t.status)
                                                                                )
                                                                            );

                                                                            const canResume = Boolean(
                                                                                pending && pending.checkout_url
                                                                            );

                                                                            const canRetry = transactions.some(t =>
                                                                                t.provider === provider &&
                                                                                t.environment === 'LIVE' &&
                                                                                t.status === 'FAILED'
                                                                            ) && !unresolved && !settled;


                                                                            const blocked =
                                                                                settled ||
                                                                                checking ||
                                                                                (unresolved && !canResume);

                                                                            return (
                                                                                <div
                                                                                    key={provider}
                                                                                    className="mt-3"
                                                                                >
                                                                                    <button
                                                                                        type="button"
                                                                                        disabled={
                                                                                            busy ||
                                                                                            paymentBusy ||
                                                                                            blocked
                                                                                        }
                                                                                        onClick={() => sandboxCheckout(invoice, provider)}
                                                                                        className={
                                                                                            'w-full rounded-lg px-4 py-3 text-sm font-semibold transition ' +
                                                                                            (
                                                                                                blocked || busy || paymentBusy
                                                                                                    ? 'cursor-not-allowed bg-slate-100 text-slate-500'
                                                                                                    : 'bg-[#142c4c] text-white hover:bg-[#254b78]'
                                                                                            )
                                                                                        }
                                                                                    >
                                                                                        {paymentBusy
                                                                                            ? 'Processing payment request'
                                                                                            : settled
                                                                                                ? 'Payment already verified'
                                                                                                : checking
                                                                                                    ? 'Checking payment session'
                                                                                                    : blocked
                                                                                                        ? 'Existing payment requires confirmation'
                                                                                                        : canResume
                                                                                                            ? 'Resume payment'
                                                                                                            : canRetry
                                                                                                                ? 'Retry payment'
                                                                                                                : 'Pay securely'}

                                                                                        {' — '}

                                                                                        {provider}
                                                                                    </button>
                                                                                </div>
                                                                            );
                                                                        })
                                                                    }

                                                                    {paymentOptions[invoice.reference]?.transactions?.some(t =>
                                                                        t.environment === 'LIVE' &&
                                                                        ['PENDING', 'REVIEW'].includes(t.status)
                                                                    ) && (
                                                                            <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-6 text-amber-900">
                                                                                If money has already been deducted, do not make another payment.
                                                                                Check the existing transaction first.
                                                                            </p>
                                                                        )}

                                                                </div>
                                                            )}

                                                        </div>
                                                    )
                                                )}
                                            </div>
                                        )}

                                        <p className="fta-notice">
                                            Payments are independently verified before tuition is settled.
                                        </p>
                                    </section>
                                )}

                            {/* ENROLLED STUDENT */}

                            {currentStep === 5 && app.status === 'ENROLLED' && (
                                <section className="fta-confirmation" aria-labelledby="fta-confirmation-title">
                                    <div className="fta-confirmation-icon" aria-hidden="true">✓</div>
                                    <div className="fta-confirmation-kicker">ENROLLMENT COMPLETE</div>
                                    <h2 id="fta-confirmation-title">Congratulations! You're enrolled.</h2>
                                    <p className="fta-confirmation-message">Welcome to First Tech Academy. Your enrollment has been confirmed.</p>
                                    <div className="fta-confirmation-programme"><strong>{app.title}</strong>{app.learning_mode && <span>{statusLabel(app.learning_mode)}</span>}</div>
                                    {division === 'ACADEMY' ? (
                                        <>
                                            <Link className="fta-dashboard-cta" to="/portal/academy">Open Academy Dashboard <span aria-hidden="true">→</span></Link>
                                            <p className="fta-confirmation-hint">Access your lessons, practical labs and academic resources.</p>
                                            {!app.free_enrollment && <button className="fta-confirmation-secondary" type="button" disabled={busy} onClick={() => goStep(4)}>View tuition records</button>}
                                        </>
                                    ) : (
                                        <p>Professional enrollment confirmed. Course dashboard integration is pending.</p>
                                    )}
                                </section>
                            )}
                        </section>
                    )}
                </>
            )}

            {state && currentStep > 1 && <div className="fta-wizard-bottom"><button type="button" className="fta-back" disabled={busy} onClick={() => goStep(0)}>← Application records</button></div>}
            <footer className="fta-institution-footer"><strong>First Tech Academy</strong><span>Admissions &amp; Academic Records</span></footer>
            {busy && (
                <p role="status">
                    Processing…
                </p>
            )}
        </main>
    );
}