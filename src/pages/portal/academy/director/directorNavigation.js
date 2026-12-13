import {
    LayoutDashboard,
    ChartNoAxesCombined,
    Landmark,
    CreditCard,
    Wallet,
    Handshake,
    ArrowLeftRight,
    Receipt,
    Users,
    UserPlus,
    BookOpen,
    LibraryBig,
    BriefcaseBusiness,
    ClipboardCheck,
    Award,
    GraduationCap,
    Contact,
    CalendarDays,
    Video,
    Megaphone,
    Mail,
    Headphones,
    ShieldCheck,
    Settings,
    UserRound,
} from "lucide-react";

export const DIRECTOR_ROOT = "/portal/academy/director";

export const DIRECTOR_NAVIGATION = [
    {
        title: "Executive",
        items: [
            ["", "Executive overview", LayoutDashboard],
            ["analytics", "Institutional analytics", ChartNoAxesCombined],
        ],
    },
    {
        title: "Financial management",
        items: [
            ["finance", "Financial centre", Landmark],
            ["payments", "Student payments", CreditCard],
            ["teacher-earnings", "Teacher earnings", Wallet],
            ["partner-earnings", "Partner earnings", Handshake],
            ["withdrawals", "Withdrawals", ArrowLeftRight],
            ["transactions", "Financial ledger", Receipt],
        ],
    },
    {
        title: "Academic affairs",
        items: [
            ["students", "Student directory", Users],
            ["admissions", "Admissions", UserPlus],
            ["forms", "Forms and terms", BookOpen],
            ["curriculum", "Academic curriculum", LibraryBig],
            ["professional", "Professional courses", BriefcaseBusiness],
            ["examinations", "Examinations", ClipboardCheck],
            ["documents", "Official documents", Award],
        ],
    },
    {
        title: "Faculty operations",
        items: [
            ["teachers", "Teacher directory", GraduationCap],
            ["appointments", "Teaching appointments", Contact],
            ["recruitment", "Teacher recruitment", UserPlus],
            ["timetable", "Official timetable", CalendarDays],
            ["classrooms", "Live classrooms", Video],
        ],
    },
    {
        title: "Institutional administration",
        items: [
            ["announcements", "Announcements", Megaphone],
            ["communications", "Communications", Mail],
            ["partners", "Referral partners", Handshake],
            ["support", "Support centre", Headphones],
            ["security", "Security and audit", ShieldCheck],
            ["settings", "Institutional settings", Settings],
            ["profile", "Director profile", UserRound],
        ],
    },
];

export const DIRECTOR_ENABLED_SECTIONS = new Set([
    "",
    "finance",
]);
