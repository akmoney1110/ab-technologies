import AcademyWorkspaceSwitcher from "../../../../security/AcademyWorkspaceSwitcher.jsx";
import {useAcademySession} from "../../../../security/AcademySessionProvider.jsx";
import {Handshake} from "lucide-react";
// FTA_TEACHER_TIMETABLE_V1
import { CalendarDays as TimetableIcon } from "lucide-react";
// FTA_FACULTY_NAV_PHOTO_V1
import useAccountPhoto from
    "../../professional/services/useAccountPhoto.js";

import "./facultyShell.css";
import "./facultyPremium.css";
import { Wallet as FinanceWalletIcon } from "lucide-react";

import { useState } from "react";
import {
    NavLink,
    Outlet,
    useNavigate,
    useLocation,
} from "react-router-dom";

import {
    LayoutDashboard,
    BookOpen,
    Users,
    Video,
    ClipboardList,
    GraduationCap,
    Menu,
    X,
    LogOut,
    UserRound,
} from "lucide-react";

// FTA_UNIFIED_FACULTY_NAVIGATION
const navigation = [
    {label: "Referral Programme", path: "/portal/academy/referral", icon: Handshake},

    {
        label: "Overview",
        path: "/portal/academy/teacher",
        icon: LayoutDashboard,
        end: true,
    },
    {
        label: "My Forms",
        path: "/portal/academy/teacher?programme=academic",
        icon: GraduationCap,
        end: true,
    },
    // FTA_ACADEMIC_WORKSPACE_MENU_V1

    {
        label: "My Students",
        path: "/portal/academy/teacher?programme=students",
        icon: Users,
        end: true,
    },
    {
        label: "My Curriculum",
        path: "/portal/academy/teacher?programme=curriculum",
        icon: ClipboardList,
        end: true,
    },
    {
        label: "Professional Courses",
        path: "/portal/academy/teacher?programme=professional",
        icon: BookOpen,
        end: true,
    },
    {
        label: "My Timetable",
        path: "/portal/academy/teacher/timetable",
        icon: TimetableIcon,
    },
    {
        label: "Live Classroom",
        path: "/portal/academy/teacher/live-classes",
        icon: Video,
    },
    // FTA_TEACHER_EARNINGS_MENU_V1
    {
        label: "Earnings Centre",
        path: "/portal/academy/teacher/earnings",
        icon: FinanceWalletIcon,
        end: true,
    },



];

export default function TeacherAcademyLayout() {
    const security = useAcademySession();
    const photo = useAccountPhoto();
    const navigate = useNavigate();
    const location = useLocation();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    // FTA_FACULTY_LAYOUT_V3
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);


    let user = {};

    try {
        user = JSON.parse(localStorage.getItem("ab_user") || "{}");
    } catch {
        user = {};
    }

    const fullName =
        user.full_name ||
        `${user.first_name || ""} ${user.last_name || ""}`.trim() ||
        "Teacher";

    const initials = fullName
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join("");

    const handleLogout = () => security?.logout().catch(e => window.alert(e.message));

    const closeMobileMenu = () => {
        setMobileMenuOpen(false);
    };

    return (
        <div className={`faculty-premium fta-faculty-shell ${
            sidebarCollapsed ? "fta-sidebar-collapsed" : ""
        }`}>

            {/* Mobile header */}
            <header className="fixed top-0 left-0 right-0 z-40 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
                <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#10254c] text-white">
                        <img className="fp-crest" src="/branding/crestfirst.JPG" alt="Academy crest" />
                    </div>

                    <div>
                        <p className="text-sm font-bold text-slate-900">
                            First Tech Academy
                        </p>
                        <p className="text-xs text-slate-500">
                            Faculty Portal
                        </p>
                    </div>
                </div>

                <AcademyWorkspaceSwitcher/>
                <button
                    type="button"
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="rounded-lg p-2 text-slate-700 hover:bg-slate-100"
                    aria-label="Toggle navigation" aria-expanded={mobileMenuOpen}
                >
                    {mobileMenuOpen ? <X size={23} /> : <Menu size={23} />}
                </button>
            </header>

            {/* Mobile overlay */}
            {mobileMenuOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/40 lg:hidden"
                    onClick={closeMobileMenu}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fp-sidebar fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:translate-x-0 ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                {/* Brand */}
                <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-6">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#10254c] text-white">
                        <img className="fp-crest" src="/branding/crestfirst.JPG" alt="Academy crest" />
                    </div>

                    <div>
                        <h1 className="text-base font-extrabold tracking-tight text-slate-900">
                            First Tech Academy
                        </h1>
                        <p className="text-xs text-slate-500">
                            Faculty Portal
                        </p>
                    </div>
                </div>

                {/* Teacher profile */}
                <div className="fp-profile mx-4 mt-5 flex items-center gap-3 rounded-xl bg-[#f5f1e8] p-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#10254c] text-sm font-bold text-white">
                        {photo
                            ? <img
                                src={photo}
                                alt="Faculty photograph"
                                className="h-full w-full rounded-full object-cover"
                              />
                            : initials || "T"
                        }
                    </div>

                    <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                            {fullName}
                        </p>
                        <p className="text-xs text-[#10254c]">
                            Teacher Account
                        </p>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="fp-nav flex-1 space-y-1 overflow-y-auto px-4 py-6">
                    <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
                        Teaching Workspace
                    </p>

                    {navigation.map((item) => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                title={item.label}
                                end={item.end}
                                onClick={closeMobileMenu}
                                className={({ isActive }) =>
                                    `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${(isActive && (!item.end || location.pathname + location.search === item.path))
                                        ? "bg-[#10254c] text-white shadow-sm"
                                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                                    }`
                                }
                            >
                                <Icon size={19} aria-hidden="true" />
                                <span>{item.label}</span>
                            </NavLink>
                        );
                    })}
                </nav>

                {/* Bottom actions */}
                <div className="fp-bottom border-t border-slate-100 p-4">
                    <button
                        type="button"
                        onClick={() => navigate("/portal/academy/teacher/profile")}
                        className="mb-2 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-600 hover:bg-slate-100"
                    >
                        <UserRound size={19} />
                        My Profile
                    </button>

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-red-600 hover:bg-red-50"
                    >
                        <LogOut size={19} />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main content */}
            <main className="fp-main">
                <header className="fp-topbar">
                    <button
                        type="button"
                        className="fta-sidebar-toggle"
                        onClick={() => setSidebarCollapsed(v => !v)}
                        aria-label={sidebarCollapsed
                            ? "Expand sidebar"
                            : "Collapse sidebar"}
                        aria-expanded={!sidebarCollapsed}
                    >
                        <Menu size={22} />
                    </button>
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            Faculty Workspace
                        </h2>
                        <p className="text-xs text-slate-500">
                            Manage your teaching activities and live classes.
                        </p>
                    </div>

                    <div className="flex items-center gap-3"><AcademyWorkspaceSwitcher/>
                        <div className="text-right">
                            <p className="text-sm font-semibold text-slate-800">
                                {fullName}
                            </p>
                            <p className="text-xs text-slate-500">
                                Teacher
                            </p>
                        </div>

                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eee5d3] text-sm font-bold text-[#10254c]">
                            {photo
                            ? <img
                                src={photo}
                                alt="Faculty photograph"
                                className="h-full w-full rounded-full object-cover"
                              />
                            : initials || "T"
                        }
                        </div>
                    </div>
                </header>

                <div className="fp-content p-4 sm:p-6 lg:p-8">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
