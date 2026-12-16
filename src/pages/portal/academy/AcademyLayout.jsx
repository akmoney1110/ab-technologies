import AcademyWorkspaceSwitcher from "../../../security/AcademyWorkspaceSwitcher.jsx";
import { Users as ReferralMenuIcon } from "lucide-react";
import { API_BASE_URL } from "../../../config/site.js";
// FTA_HEADER_LOCK_V2
// FTA_LAYOUT_SECURITY_V1
import { useAcademySession } from "../../../security/AcademySessionProvider.jsx";
import { LockKeyhole as AcademyLockIcon } from "lucide-react";

import { useState, useEffect, useRef } from "react";
import {
    NavLink,
    Outlet,
    useNavigate,
    useLocation,
} from "react-router-dom";

import {
    LayoutDashboard,
    BookOpen,
    Laptop,
    ClipboardList,
    Brain,
    ChartNoAxesCombined,
    Trophy,
    UserRound,
    LogOut,
    Menu,
    X,
    FolderOpen,
    FileText,
    Download,
    Search,
    RefreshCw,
    Bell,
    ChevronRight,
    GraduationCap,
    Sparkles,
} from "lucide-react";

import { Video as ClassroomIcon, CalendarDays as TimetableIcon } from "lucide-react";
import { Wallet as TuitionMenuIcon } from "lucide-react";

const navigation = [

    // FTA_STUDENT_REFERRAL_MENU_V1
    {
        title: "PARTNERSHIP",
        items: [
            {
                label: "Referral Programme",
                path: "/portal/academy/referral",
                icon: ReferralMenuIcon,
            },
        ],
    },


    {
        title: "MY LEARNING",
        items: [
            {
                label: "Dashboard",
                path: "/portal/academy",
                icon: LayoutDashboard,
            },
            { label: "Live Classrooms", path: "/portal/academy/classrooms", icon: ClassroomIcon },
            { label: "My Timetable", path: "/portal/academy/timetable", icon: TimetableIcon },
            { label: "My Faculty", path: "/portal/academy/faculty", icon: GraduationCap },
            {
                label: "My Lessons",
                path: "/portal/academy/lessons",
                icon: BookOpen,
            },
            {
                label: "Practical Labs",
                path: "/portal/academy/labs",
                icon: Laptop,
            },
        ],
    },
    {
        title: "ACTIVITIES",
        items: [
            {
                label: "Assignments",
                path: "/portal/academy/assignments",
                icon: ClipboardList,
            },
            {
                label: "Assessments",
                path: "/portal/academy/assessments",
                icon: Brain,
            },
        ],
    },
    // FTA_TUITION_NAVIGATION_V1
    {
        title: "FINANCIAL SERVICES",
        items: [
            {
                label: "Tuition & Payments",
                path: "/portal/academy/tuition",
                icon: TuitionMenuIcon,
            },
        ],
    },
    {
        title: "MY PERFORMANCE",
        items: [
            {
                label: "Learning Progress",
                path: "/portal/academy/progress",
                icon: ChartNoAxesCombined,
            },
            {
                label: "Achievements",
                path: "/portal/academy/achievements",
                icon: Trophy,
            },
        ],
    },
];

export default function AcademyLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [documentsOpen, setDocumentsOpen] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    const user = (() => {
        try {
            return JSON.parse(
                localStorage.getItem("ab_user") || "{}"
            );
        } catch {
            return {};
        }
    })();

    const fullName =
        [user.first_name, user.last_name]
            .filter(Boolean)
            .join(" ") ||
        user.full_name ||
        "Student";

    const initials = fullName
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join("");

    const academySecurity = useAcademySession();

    // FTA_LEARNING_MODE_NAVIGATION_V1
    const [learningMode, setLearningMode] = useState(null);

    useEffect(() => {
        if (academySecurity?.state !== "active") {
            setLearningMode(null);
            return;
        }

        const controller = new AbortController();
        let requestId = 0;

        async function loadLearningMode() {
            const id = ++requestId;
            const token = localStorage.getItem("access_token");

            if (!token) {
                setLearningMode(null);
                return;
            }

            try {
                const base = (API_BASE_URL || "http://127.0.0.1:8000")
                    .replace(/\/$/, "");

                const response = await fetch(
                    `${base}/api/learning/student/my-enrollment/`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            "Content-Type": "application/json",
                        },
                        signal: controller.signal,
                    }
                );

                if (!response.ok) {
                    throw new Error("Enrollment unavailable");
                }

                const data = await response.json();

                if (controller.signal.aborted || id !== requestId) return;

                const mode = data.enrolled === true
                    ? data.enrollment?.learning_mode
                    : null;

                setLearningMode(
                    typeof mode === "string"
                        ? mode.trim().toUpperCase().replace(/[ -]+/g, "_")
                        : null
                );
            } catch {
                if (!controller.signal.aborted && id === requestId) {
                    setLearningMode(null);
                }
            }
        }

        loadLearningMode();

        window.addEventListener(
            "academy:progression-updated",
            loadLearningMode
        );

        window.addEventListener("focus", loadLearningMode);

        return () => {
            controller.abort();

            window.removeEventListener(
                "academy:progression-updated",
                loadLearningMode
            );

            window.removeEventListener("focus", loadLearningMode);
        };
    }, [academySecurity?.state, location.pathname]);

    const isLiveTeacher = learningMode === "LIVE_TEACHER";

    const visibleNavigation = navigation
        .map(section => ({
            ...section,
            items: section.items.filter(item =>
                isLiveTeacher ||
                ![
                    "/portal/academy/classrooms",
                    "/portal/academy/timetable",
                ].includes(item.path)
            ),
        }))
        .filter(section => section.items.length > 0);


    const logout = async () => {
        try {
            await academySecurity.logout();
        } catch {
            // The central security interface handles recovery.
        }
    };

    const closeSidebar = () => setSidebarOpen(false);

    const currentPage = visibleNavigation
        .flatMap((section) => section.items)
        .find((item) =>
            item.path === "/portal/academy"
                ? location.pathname === item.path
                : location.pathname.startsWith(item.path)
        );

    return (
        <div className="min-h-screen bg-[#F3F5F8] text-[#10254C] dark:bg-[#091831] dark:text-white">

            {documentsOpen && <DocumentLibrary onClose={() => setDocumentsOpen(false)} onUnauthorized={logout} />}
            {/* Mobile sidebar backdrop */}
            {sidebarOpen && (
                <button
                    type="button"
                    aria-label="Close sidebar"
                    onClick={closeSidebar}
                    className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
                />
            )}

            {/* Sidebar */}
            <aside
                className={`
                    fixed inset-y-0 left-0 z-50
                    flex w-[280px] max-w-[88vw] flex-col
                    border-r border-[#25395B]
                    bg-[#10254C] text-white
                    transition-transform duration-300
                    dark:border-white/10 dark:bg-[#10254C]
                    ${sidebarOpen
                        ? "translate-x-0"
                        : "-translate-x-full"
                    }
                    lg:translate-x-0
                `}
            >
                {/* Brand */}
                <div className="flex h-[88px] shrink-0 items-center justify-between border-b border-white/10 px-5">
                    <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white p-1.5">
                            <img className="h-full w-full object-contain" src={`${import.meta.env.BASE_URL}branding/83AFE3E8-538C-4555-83CD-5DF49CDB5705.PNG`} alt="" />
                        </div>

                        <div>
                            <p className="text-[15px] font-bold tracking-tight text-white">
                                First Tech Academy
                            </p>

                            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C4A265]">
                                Academic Portal
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={closeSidebar}
                        aria-label="Close sidebar"
                        className="rounded-lg p-2 text-white hover:bg-white/10 lg:hidden"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Student identity */}
                <div className="mx-4 mt-4 rounded-xl border border-white/10 bg-[#091831] p-3.5">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#C4A265] text-sm font-bold text-[#091831]">
                            {initials || "ST"}
                        </div>

                        <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-white">
                                {fullName}
                            </p>

                            <p className="mt-1 truncate text-xs text-slate-300">
                                {user.email || "Academy student"}
                            </p>
                        </div>
                    </div>

                    <div className="mt-4 flex items-center gap-2 text-[11px] font-semibold text-[#E4C994]">
                        <span className="h-2 w-2 rounded-full bg-[#C4A265]" />
                        Student account
                    </div>
                </div>

                {/* Navigation */}
                <nav className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-5">
                    {visibleNavigation.map((section) => (
                        <div key={section.title}>
                            <p className="mb-2 px-3 text-[10px] font-bold tracking-[0.16em] text-[#B4C1D6]">
                                {section.title}
                            </p>

                            <div className="space-y-1">
                                {section.items.map((item) => {
                                    const Icon = item.icon;

                                    return (
                                        <NavLink
                                            key={item.path}
                                            to={item.path}
                                            end={item.path === "/portal/academy"}
                                            onClick={closeSidebar}
                                            className={({ isActive }) =>
                                                `
                                                group flex items-center gap-3
                                                rounded-lg px-3 py-2.5
                                                text-[13px] font-semibold
                                                transition-all duration-200
                                                ${isActive
                                                    ? "bg-[#C4A265] text-[#091831] shadow-sm"
                                                    : "text-[#E0E7F1] hover:bg-white/10 hover:text-white"
                                                }
                                                `
                                            }
                                        >
                                            <Icon size={18} />

                                            <span className="flex-1">
                                                {item.label}
                                            </span>

                                            <ChevronRight
                                                size={15}
                                                className="opacity-0 transition group-hover:translate-x-1 group-hover:opacity-60"
                                            />
                                        </NavLink>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                    <div>
                        <p className="mb-2 px-3 text-[10px] font-bold tracking-[0.16em] text-[#B4C1D6]">ACADEMIC RECORDS</p>
                        <button type="button" onClick={() => { closeSidebar(); setDocumentsOpen(true); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[13px] font-semibold text-[#E0E7F1] hover:bg-white/10 hover:text-white">
                            <FolderOpen size={18} className="text-[#C4A265]" /><span className="flex-1">My Documents</span><ChevronRight size={15} />
                        </button>
                    </div>
                </nav>

                {/* Bottom links */}
                <div className="shrink-0 border-t border-white/10 p-4">
                    <button
                        type="button"
                        onClick={() => { closeSidebar(); navigate("/portal/academy/profile"); }}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#E0E7F1] transition hover:bg-white/10"
                    >
                        <UserRound size={18} />
                        My Profile
                    </button>

                    
                    <button
                        type="button"
                        onClick={() => academySecurity.lock()}
                        className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#E0E7F1] transition hover:bg-white/10"
                    >
                        <AcademyLockIcon
                            size={18}
                            className="text-[#C4A265]"
                        />
                        <span className="text-left">
                            Lock workspace
                        </span>
                    </button>

                    <button
                        type="button"
                        onClick={logout}
                        className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-200 transition hover:bg-red-500/10"
                    >
                        <LogOut size={18} />
                        Sign out
                    </button>

                    <div className="mt-3 hidden rounded-xl border border-white/10 bg-[#091831] px-3 py-3 xl:block">
                        <div className="flex items-center gap-2">
                            <Sparkles size={15} className="text-[#C4A265]" />

                            <p className="text-[11px] font-bold">
                                Keep growing
                            </p>
                        </div>

                        <p className="mt-1 text-[11px] leading-5 text-slate-300">
                            Learn something new. Practise something real.
                            Build your future.
                        </p>
                    </div>
                </div>
            </aside>

            {/* Main application */}
            <div className="min-h-screen lg:pl-[280px]">

                {/* Top header */}
                <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#E0E5ED] bg-white/95 px-4 backdrop-blur-xl dark:border-white/10 dark:bg-[#10254C]/95 sm:px-7">

                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            aria-label="Open navigation"
                            className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10 lg:hidden"
                        >
                            <Menu size={21} />
                        </button>

                        <div className="min-w-0">
                            <div className="flex items-center gap-2 text-[11px] text-slate-400">
                                <span className="hidden sm:inline">
                                    Student Portal
                                </span>

                                <ChevronRight
                                    size={13}
                                    className="hidden sm:inline"
                                />

                                <span className="truncate font-semibold text-slate-700 dark:text-slate-200">
                                    {currentPage?.label || "My Learning"}
                                </span>
                            </div>

                            <p className="mt-1 truncate text-base font-bold tracking-tight text-[#10254C] dark:text-white">
                                {currentPage?.label || (location.pathname.endsWith("/profile") ? "My Profile" : "Academic Portal")}
                            </p>
                        </div>
                    </div>

                    <div className="ml-3 flex shrink-0 items-center gap-3">
                        <button
                            type="button"
                            title="Lock Screen"
                            aria-label="Lock Screen"
                            disabled={!academySecurity}
                            onClick={() => {
                                setDocumentsOpen(false);
                                closeSidebar();
                                void academySecurity?.lock();
                            }}
                            className="flex shrink-0 items-center gap-2 rounded-lg border border-[#E8DDC7] bg-[#F8F3E9] px-3 py-2.5 text-[#10254C] transition hover:border-[#C4A265] hover:bg-[#EFE3CC] focus-visible:outline-2 focus-visible:outline-[#C4A265] disabled:opacity-50 dark:border-white/10 dark:bg-white/10 dark:text-[#C4A265]"
                        >
                            <AcademyLockIcon size={18} />
                            <span className="hidden text-xs font-semibold md:inline">
                                Lock Screen
                            </span>
                        </button>
                        <button
                            type="button"
                            aria-label="Notifications"
                            title="Notifications are not connected yet"
                            disabled
                            className="relative rounded-xl border border-slate-200 p-2.5 text-slate-500 transition hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
                        >
                            <Bell size={18} />


                        </button>

                        <div className="hidden h-8 w-px bg-slate-200 dark:bg-white/10 sm:block" />

                        <button
                            type="button"
                            onClick={() =>
                                navigate("/portal/academy/profile")
                            }
                            className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-slate-100 dark:hover:bg-white/5"
                        >
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#10254C] text-xs font-bold text-white">
                                {initials || "ST"}
                            </div>

                            <div className="hidden text-left sm:block">
                                <p className="max-w-[130px] truncate text-xs font-bold">
                                    {fullName}
                                </p>

                                <p className="text-[10px] text-slate-400">
                                    Student
                                </p>
                            </div>
                        </button>
                    </div>
                    <AcademyWorkspaceSwitcher/>
                </header>

                {/* Page content */}
                <main className="mx-auto min-h-[calc(100vh-76px)] w-full max-w-[1600px] px-4 py-6 sm:px-7 sm:py-8 xl:px-9">
                    <Outlet />
                </main>

            </div>
        </div>
    );
}

const DOCUMENT_API = `${(API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '')}/api/auth/academy/documents/`;
const DOCUMENT_TYPES = { ADM: 'Admission letter', OFR: 'Offer letter', IDC: 'Student identity card', RCT: 'Payment receipt' };
function DocumentLibrary({ onClose, onUnauthorized }) {
    const [docs, setDocs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [query, setQuery] = useState('');
    const [kind, setKind] = useState('ALL');
    const [revision, setRevision] = useState(0);
    const [busy, setBusy] = useState('');
    const dialog = useRef(null);
    const closeRef = useRef(onClose); closeRef.current = onClose;
    const unauthorizedRef = useRef(onUnauthorized); unauthorizedRef.current = onUnauthorized;
    useEffect(() => { const el = dialog.current; el.showModal(); return () => { if (el.open) el.close(); }; }, []);
    useEffect(() => {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 30000);
        let active = true;
        setLoading(true); setError('');
        (async () => {
            try {
                const r = await fetch(DOCUMENT_API, { headers: { Authorization: `Bearer ${localStorage.getItem('access_token') || ''}` }, signal: controller.signal });
                if (r.status === 401) { if (active) unauthorizedRef.current(); return; }
                if (!r.ok) throw new Error('Unable to load your documents. Please try again.');
                const data = await r.json();
                if (!Array.isArray(data.documents)) throw new Error('Invalid document response.');
                if (active) setDocs(data.documents);
            } catch (e) { if (active) setError(e.name === 'AbortError' ? 'Request timed out. Please retry.' : e.message); }
            finally { clearTimeout(timer); if (active) setLoading(false); }
        })();
        return () => { active = false; clearTimeout(timer); controller.abort(); };
    }, [revision]);
    async function download(doc) {
        if (busy) return;
        setBusy(doc.reference); setError('');
        const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), 30000);
        try {
            const r = await fetch(`${DOCUMENT_API}${encodeURIComponent(doc.reference)}/download/`, { headers: { Authorization: `Bearer ${localStorage.getItem('access_token') || ''}` }, signal: controller.signal });
            if (r.status === 401) { unauthorizedRef.current(); return; }
            if (!r.ok) { const data = await r.json().catch(() => ({})); throw new Error(data.detail || 'Document download unavailable.'); }
            if (!r.headers.get('content-type')?.includes('application/pdf')) throw new Error('Invalid PDF response.');
            const url = URL.createObjectURL(await r.blob()); const a = document.createElement('a'); a.href = url; a.download = `${doc.number}.pdf`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
        } catch (e) { setError(e.name === 'AbortError' ? 'Download timed out. Please retry.' : e.message); } finally { clearTimeout(timer); setBusy(''); }
    }
    const filtered = docs.filter(d => (kind === 'ALL' || d.kind === kind) && `${DOCUMENT_TYPES[d.kind] || d.kind} ${d.number} ${d.programme}`.toLowerCase().includes(query.toLowerCase()));
    return <dialog ref={dialog} onCancel={e => { e.preventDefault(); closeRef.current(); }} aria-labelledby="fta-doc-title" className="m-auto max-h-[90dvh] w-[94vw] max-w-5xl overflow-auto rounded-2xl border border-[#E8DDC7] bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/60 dark:bg-[#0b1728] dark:text-white">
        <header className="relative overflow-hidden border-b-4 border-[#C4A265] bg-[#10254C] px-6 py-7 text-white sm:px-9">
            <img src={`${import.meta.env.BASE_URL}branding/780A0664-DCB9-47E9-8522-CB1E1AA1F8CB.PNG`} alt="" className="pointer-events-none absolute right-12 top-0 h-48 w-48 object-contain opacity-15" />
            <button type="button" autoFocus onClick={onClose} aria-label="Close documents" className="absolute right-4 top-4 rounded-lg p-2 hover:bg-white/10"><X size={22} /></button>
            <p className="text-xs font-bold tracking-widest text-[#C4A265]">OFFICE OF THE ACADEMY</p><h2 id="fta-doc-title" className="mt-2 text-3xl font-bold">My Documents</h2><p className="mt-2 text-sm text-slate-300">Your official academic records, in one secure place.</p>
        </header>
        <div className="space-y-5 bg-[#F3F5F8] p-5 dark:bg-[#091831] sm:p-8">
            <div className="flex flex-wrap items-center gap-3"><div className="flex min-w-[180px] flex-1 items-center gap-2 rounded-xl border border-slate-300 px-3 dark:border-white/20"><Search size={18} /><input aria-label="Search documents" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search documents" className="w-full bg-transparent py-3 outline-none" /></div><select aria-label="Document type" value={kind} onChange={e => setKind(e.target.value)} className="rounded-xl border border-slate-300 bg-transparent p-3 dark:bg-[#0b1728]"><option value="ALL">All documents</option>{Object.entries(DOCUMENT_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select><button type="button" onClick={() => setRevision(v => v + 1)} disabled={loading} aria-label="Refresh documents" className="rounded-xl border p-3"><RefreshCw size={18} /></button></div>
            <div className="flex items-center justify-between border-b border-[#DCE2EB] pb-3 dark:border-white/10"><div><h3 className="text-sm font-bold">Issued records</h3><p className="mt-1 text-xs text-slate-500 dark:text-slate-300">Academic and institutional documents</p></div><span className="rounded-full bg-[#F8F3E9] px-3 py-1 text-xs font-semibold text-[#10254C]">{loading ? "Loading…" : `${filtered.length} records`}</span></div>
            {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            {loading ? <p role="status" className="py-12 text-center text-slate-500">Loading your documents…</p> : !filtered.length ? <div className="rounded-xl border border-dashed p-10 text-center"><FolderOpen className="mx-auto mb-3 text-[#C4A265]" size={36} /><p className="font-semibold">{docs.length ? 'No matching documents' : error ? 'Documents could not be loaded' : 'No documents issued yet'}</p><p className="mt-2 text-sm text-slate-500">Official records will appear here after issuance.</p></div> : <div className="grid gap-3 sm:grid-cols-2">{filtered.map(d => <article key={d.reference} className="rounded-xl border border-[#E0E5ED] bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#10254C]"><div className="flex gap-3"><div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F8F3E9] text-[#10254C]"><FileText size={24} /></div><div className="min-w-0"><h3 className="font-bold">{DOCUMENT_TYPES[d.kind] || d.kind}</h3><p className="break-all text-xs text-slate-500">{d.number}</p><p className="mt-1 text-sm">{d.programme}</p><p className="text-xs text-slate-500">{new Date(d.issued_at).toLocaleDateString()}</p></div></div><button type="button" disabled={!d.authorized || !!busy} onClick={() => download(d)} className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#10254C] px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-[#203B63] disabled:opacity-50 dark:bg-[#C4A265] dark:text-[#091831]"><Download size={16} />{busy === d.reference ? 'Downloading…' : d.authorized ? 'Download PDF' : 'Awaiting authorization'}</button></article>)}</div>}
            <p className="border-t pt-4 text-xs text-slate-500 dark:border-white/10">Promotion letters, transcripts and certificates will be added when their official issuance and download services are connected.</p>
        </div>
    </dialog>;
}
