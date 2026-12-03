import { API_BASE_URL } from "../../../../config/site.js";

import { useEffect, useState } from "react";
import {
    Users,
    BookOpen,
    Video,
    ClipboardList,
    ArrowRight,
    GraduationCap,
} from "lucide-react";
import { Link } from "react-router-dom";

const API_URL =
    API_BASE_URL || "http://127.0.0.1:8000";

export default function TeacherAcademyDashboard() {
    const [user, setUser] = useState({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        try {
            const savedUser = JSON.parse(
                localStorage.getItem("ab_user") || "{}"
            );
            setUser(savedUser);
        } catch {
            setUser({});
        }

        setLoading(false);
    }, []);

    const firstName =
        user.first_name ||
        user.full_name?.split(" ")[0] ||
        "Teacher";

    const quickLinks = [
        {
            title: "My Classes",
            description: "View your assigned classes and subjects.",
            icon: Users,
            path: "/portal/academy/teacher/classes",
        },
        {
            title: "My Lessons",
            description: "Manage your lessons and learning materials.",
            icon: BookOpen,
            path: "/portal/academy/teacher/lessons",
        },
        {
            title: "Live Classes",
            description: "Create and conduct virtual lessons.",
            icon: Video,
            path: "/portal/academy/teacher/live-classes",
        },
        {
            title: "Assignments",
            description: "Manage assignments and student submissions.",
            icon: ClipboardList,
            path: "/portal/academy/teacher/assignments",
        },
    ];

    if (loading) {
        return (
            <div className="flex min-h-[300px] items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-700 border-t-transparent" />
            </div>
        );
    }

    return (
        <div className="space-y-8">

            {/* Welcome */}
            <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-800 to-emerald-600 p-6 text-white sm:p-8">
                <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                    <div>
                        <p className="mb-2 text-sm font-medium text-emerald-100">
                            TEACHER WORKSPACE
                        </p>

                        <h1 className="text-2xl font-bold sm:text-3xl">
                            Welcome back, {firstName}!
                        </h1>

                        <p className="mt-3 max-w-xl text-sm leading-6 text-emerald-50">
                            Manage your classes, prepare lessons, interact
                            with students and conduct live virtual classes
                            from one workspace.
                        </p>
                    </div>

                    <div className="hidden h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-white/15 sm:flex">
                        <GraduationCap size={45} />
                    </div>
                </div>
            </section>

            {/* Quick access */}
            <section>
                <div className="mb-5">
                    <h2 className="text-lg font-bold text-slate-900">
                        Teaching Workspace
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Access your teaching tools and activities.
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {quickLinks.map((item) => {
                        const Icon = item.icon;

                        return (
                            <Link
                                key={item.title}
                                to={item.path}
                                className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg"
                            >
                                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                                    <Icon size={22} />
                                </div>

                                <h3 className="font-bold text-slate-900">
                                    {item.title}
                                </h3>

                                <p className="mt-2 min-h-10 text-sm leading-5 text-slate-500">
                                    {item.description}
                                </p>

                                <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-emerald-700">
                                    Open
                                    <ArrowRight
                                        size={16}
                                        className="transition group-hover:translate-x-1"
                                    />
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </section>

            {/* Upcoming integration */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="font-bold text-slate-900">
                    Your Teaching Activities
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                    Your assigned classes, lesson statistics, upcoming
                    live sessions and pending student submissions will
                    appear here once connected to the Academy APIs.
                </p>
            </section>

        </div>
    );
}
