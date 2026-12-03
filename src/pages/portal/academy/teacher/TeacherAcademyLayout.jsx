
import { useState } from "react";
import {
    NavLink,
    Outlet,
    useNavigate,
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

const navigation = [
    {
        label: "Dashboard",
        path: "/portal/academy/teacher",
        icon: LayoutDashboard,
        end: true,
    },
    {
        label: "My Classes",
        path: "/portal/academy/teacher/classes",
        icon: Users,
    },
    {
        label: "My Lessons",
        path: "/portal/academy/teacher/lessons",
        icon: BookOpen,
    },
    {
        label: "Live Classes",
        path: "/portal/academy/teacher/live-classes",
        icon: Video,
    },
    {
        label: "Assignments",
        path: "/portal/academy/teacher/assignments",
        icon: ClipboardList,
    },
    {
        label: "Students",
        path: "/portal/academy/teacher/students",
        icon: GraduationCap,
    },
];

export default function TeacherAcademyLayout() {
    const navigate = useNavigate();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

    const handleLogout = () => {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        localStorage.removeItem("ab_user");

        navigate("/portal", { replace: true });
    };

    const closeMobileMenu = () => {
        setMobileMenuOpen(false);
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-800">

            {/* Mobile header */}
            <header className="fixed top-0 left-0 right-0 z-40 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
                <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white">
                        <GraduationCap size={21} />
                    </div>

                    <div>
                        <p className="text-sm font-bold text-slate-900">
                            AB Tech Bridge
                        </p>
                        <p className="text-xs text-slate-500">
                            Teacher Academy
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="rounded-lg p-2 text-slate-700 hover:bg-slate-100"
                    aria-label="Toggle navigation"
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
                className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:translate-x-0 ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                {/* Brand */}
                <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-6">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-700 text-white">
                        <GraduationCap size={25} />
                    </div>

                    <div>
                        <h1 className="text-base font-extrabold tracking-tight text-slate-900">
                            AB Tech Bridge
                        </h1>
                        <p className="text-xs text-slate-500">
                            Teacher Academy
                        </p>
                    </div>
                </div>

                {/* Teacher profile */}
                <div className="mx-4 mt-5 flex items-center gap-3 rounded-xl bg-emerald-50 p-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-sm font-bold text-white">
                        {initials || "T"}
                    </div>

                    <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                            {fullName}
                        </p>
                        <p className="text-xs text-emerald-700">
                            Teacher Account
                        </p>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-6">
                    <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
                        Teaching Workspace
                    </p>

                    {navigation.map((item) => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.end}
                                onClick={closeMobileMenu}
                                className={({ isActive }) =>
                                    `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${isActive
                                        ? "bg-emerald-700 text-white shadow-sm"
                                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                                    }`
                                }
                            >
                                <Icon size={19} />
                                <span>{item.label}</span>
                            </NavLink>
                        );
                    })}
                </nav>

                {/* Bottom actions */}
                <div className="border-t border-slate-100 p-4">
                    <button
                        type="button"
                        onClick={() => navigate("/portal/profile")}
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
            <main className="min-h-screen pt-16 lg:ml-[270px] lg:pt-0">
                <header className="hidden h-20 items-center justify-between border-b border-slate-200 bg-white px-8 lg:flex">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            Teacher Workspace
                        </h2>
                        <p className="text-xs text-slate-500">
                            Manage your teaching activities and live classes.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="text-right">
                            <p className="text-sm font-semibold text-slate-800">
                                {fullName}
                            </p>
                            <p className="text-xs text-slate-500">
                                Teacher
                            </p>
                        </div>

                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-800">
                            {initials || "T"}
                        </div>
                    </div>
                </header>

                <div className="p-4 sm:p-6 lg:p-8">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
