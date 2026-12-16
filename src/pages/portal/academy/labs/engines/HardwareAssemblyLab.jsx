
import React, {
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

import {
    AlertCircle,
    ArrowLeft,
    ArrowRight,
    BookOpen,
    Cable,
    Check,
    CheckCircle2,
    ChevronRight,
    CircleHelp,
    Cpu,
    Fan,
    HardDrive,
    Keyboard,
    LockKeyhole,
    MemoryStick,
    Monitor,
    Mouse,
    Plug,
    Power,
    RotateCcw,
    ShieldCheck,
    Wrench,
    X,
} from "lucide-react";

import "./HardwareAssemblyLab.css";
import AssemblyScene from "./AssemblyScene";
import photo_motherboard from "../../hardware-assets/item-05.webp";
import photo_cpu from "../../hardware-assets/item-06.webp";
import photo_ram from "../../hardware-assets/item-07.webp";
import photo_storage from "../../hardware-assets/item-08.webp";
import photo_power_supply from "../../hardware-assets/item-10.webp";
import photo_cooling_fan from "../../hardware-assets/item-11.webp";
import photo_monitor from "../../hardware-assets/item-01.webp";
import photo_keyboard from "../../hardware-assets/item-03.webp";
import photo_mouse from "../../hardware-assets/item-04.webp";
// FTA_ASSEMBLY_V4
const ASSEMBLY_PHOTOS = {motherboard:photo_motherboard,cpu:photo_cpu,ram:photo_ram,storage:photo_storage,power_supply:photo_power_supply,cooling_fan:photo_cooling_fan,monitor:photo_monitor,keyboard:photo_keyboard,mouse:photo_mouse};

/* ============================================================
   COMPONENT DEFINITIONS
============================================================ */

const COMPONENTS = [
    {
        id: "motherboard",
        name: "Motherboard",
        shortName: "Motherboard",
        icon: Cpu,
        color: "#22c55e",
        slot: "motherboard_tray",
        description:
            "The main circuit board that connects the processor, memory, storage and other components.",
        instruction:
            "Align the motherboard with the mounting standoffs inside the computer case.",
        requires: [],
    },
    {
        id: "cpu",
        name: "Central Processing Unit",
        shortName: "CPU",
        icon: Cpu,
        color: "#94a3b8",
        slot: "cpu_socket",
        description:
            "Executes instructions and performs calculations.",
        instruction:
            "Align the processor with the socket orientation marker before installing it.",
        requires: ["motherboard"],
    },
    {
        id: "thermal_paste",
        name: "Thermal Paste",
        shortName: "Thermal paste",
        icon: Wrench,
        color: "#cbd5e1",
        slot: "cpu_surface",
        description:
            "Improves heat transfer between the CPU and its cooler.",
        instruction:
            "Apply a small amount of thermal paste to the installed CPU.",
        requires: ["cpu"],
    },
    {
        id: "cooling_fan",
        name: "CPU Cooler",
        shortName: "CPU cooler",
        icon: Fan,
        color: "#38bdf8",
        slot: "cooler_mount",
        description:
            "Removes heat from the processor using a heatsink and fan.",
        instruction:
            "Mount the cooler securely over the CPU after applying thermal paste.",
        requires: [
            "motherboard",
            "cpu",
            "thermal_paste",
        ],
    },
    {
        id: "ram",
        name: "Random Access Memory",
        shortName: "RAM",
        icon: MemoryStick,
        color: "#a78bfa",
        slot: "ram_slot",
        description:
            "Temporarily stores instructions and data currently being used.",
        instruction:
            "Align the memory notch with the RAM slot and press until the retaining clips lock.",
        requires: ["motherboard"],
    },
    {
        id: "storage",
        name: "Solid State Drive",
        shortName: "SSD",
        icon: HardDrive,
        color: "#f59e0b",
        slot: "drive_bay",
        description:
            "Permanently stores the operating system, applications and files.",
        instruction:
            "Secure the SATA SSD in the drive bay.",
        requires: [],
    },
    {
        id: "power_supply",
        name: "Power Supply Unit",
        shortName: "PSU",
        icon: Plug,
        color: "#64748b",
        slot: "psu_bay",
        description:
            "Converts mains electricity into suitable DC power for computer components.",
        instruction:
            "Install the power supply in the PSU compartment with proper ventilation.",
        requires: [],
    },
];

const COMPONENT_MAP = Object.fromEntries(
    COMPONENTS.map((component) => [
        component.id,
        component,
    ])
);

/* ============================================================
   INTERNAL CABLE DEFINITIONS
============================================================ */

const CABLES = [
    {
        id: "motherboard_power",
        name: "24-pin ATX power",
        from: "Power supply",
        to: "Motherboard",
        port: "atx_24",
        color: "#f59e0b",
        requires: [
            "power_supply",
            "motherboard",
        ],
        description:
            "Provides the main electrical power to the motherboard.",
    },
    {
        id: "cpu_power",
        name: "8-pin CPU power",
        from: "Power supply",
        to: "CPU power connector",
        port: "eps_8",
        color: "#ef4444",
        requires: [
            "power_supply",
            "motherboard",
            "cpu",
        ],
        description:
            "Provides electrical power for the processor.",
    },
    {
        id: "storage_data",
        name: "SATA data cable",
        from: "Motherboard",
        to: "SSD",
        port: "sata_data",
        color: "#38bdf8",
        requires: [
            "motherboard",
            "storage",
        ],
        description:
            "Transfers data between the motherboard and the SATA SSD.",
    },
    {
        id: "storage_power",
        name: "SATA power cable",
        from: "Power supply",
        to: "SSD",
        port: "sata_power",
        color: "#a78bfa",
        requires: [
            "power_supply",
            "storage",
        ],
        description:
            "Supplies electrical power to the SSD.",
    },
    {
        id: "cpu_fan",
        name: "CPU fan cable",
        from: "CPU cooler",
        to: "CPU_FAN header",
        port: "cpu_fan_header",
        color: "#22c55e",
        requires: [
            "motherboard",
            "cooling_fan",
        ],
        description:
            "Powers the CPU fan and allows the motherboard to monitor its speed.",
    },
    {
        id: "front_panel",
        name: "Front-panel power switch",
        from: "Computer case",
        to: "Front-panel header",
        port: "front_panel_header",
        color: "#ec4899",
        requires: ["motherboard"],
        description:
            "Connects the case power button to the motherboard.",
    },
];

const CABLE_MAP = Object.fromEntries(
    CABLES.map((cable) => [
        cable.id,
        cable,
    ])
);

/* ============================================================
   EXTERNAL PERIPHERALS
============================================================ */

const PERIPHERALS = [
    {
        id: "monitor",
        name: "Monitor",
        icon: Monitor,
        port: "display",
        description:
            "Connect the monitor to the display output.",
    },
    {
        id: "keyboard",
        name: "Keyboard",
        icon: Keyboard,
        port: "usb_keyboard",
        description:
            "Connect the keyboard to a USB port.",
    },
    {
        id: "mouse",
        name: "Mouse",
        icon: Mouse,
        port: "usb_mouse",
        description:
            "Connect the mouse to another USB port.",
    },
];

const PERIPHERAL_MAP = Object.fromEntries(
    PERIPHERALS.map((item) => [
        item.id,
        item,
    ])
);

/* ============================================================
   ASSESSMENT QUESTIONS

   Correct answers are deliberately NOT included here.
   The Django grader owns the answer key.
============================================================ */

const QUESTIONS = [
    {
        id: "q1",
        question:
            "What is the main purpose of the motherboard?",
        options: [
            {
                id: "a",
                text: "To connect the computer's internal components",
            },
            {
                id: "b",
                text: "To display images",
            },
            {
                id: "c",
                text: "To print documents",
            },
        ],
    },
    {
        id: "q2",
        question:
            "Which component executes computer instructions?",
        options: [
            {
                id: "a",
                text: "SSD",
            },
            {
                id: "b",
                text: "CPU",
            },
            {
                id: "c",
                text: "Power supply",
            },
        ],
    },
    {
        id: "q3",
        question:
            "Why is thermal paste applied between the CPU and its cooler?",
        options: [
            {
                id: "a",
                text: "To increase storage capacity",
            },
            {
                id: "b",
                text: "To supply electricity",
            },
            {
                id: "c",
                text: "To improve heat transfer",
            },
        ],
    },
    {
        id: "q4",
        question:
            "Which component temporarily stores active data?",
        options: [
            {
                id: "a",
                text: "RAM",
            },
            {
                id: "b",
                text: "SSD",
            },
            {
                id: "c",
                text: "Monitor",
            },
        ],
    },
    {
        id: "q5",
        question:
            "What is the purpose of the SATA data cable?",
        options: [
            {
                id: "a",
                text: "To cool the processor",
            },
            {
                id: "b",
                text: "To transfer data between the SSD and motherboard",
            },
            {
                id: "c",
                text: "To connect the keyboard",
            },
        ],
    },
    {
        id: "q6",
        question:
            "What should you do before installing internal computer components?",
        options: [
            {
                id: "a",
                text: "Turn on the computer",
            },
            {
                id: "b",
                text: "Connect the monitor",
            },
            {
                id: "c",
                text: "Disconnect power and follow anti-static precautions",
            },
        ],
    },
    {
        id: "q7",
        question:
            "What does the power supply unit do?",
        options: [
            {
                id: "a",
                text: "Converts mains electricity into suitable DC power",
            },
            {
                id: "b",
                text: "Stores photographs",
            },
            {
                id: "c",
                text: "Executes application instructions",
            },
        ],
    },
    {
        id: "q8",
        question:
            "What is the purpose of POST when a computer starts?",
        options: [
            {
                id: "a",
                text: "To send an email",
            },
            {
                id: "b",
                text: "To check essential hardware during startup",
            },
            {
                id: "c",
                text: "To format every storage device",
            },
        ],
    },
];

/* ============================================================
   WORKSPACE STATE
============================================================ */

export const EMPTY_ASSEMBLY = {
    activeSection: "prepare",

    safety: {
        powerDisconnected: false,
        antiStaticReady: false,
        caseOpened: false,
    },

    installed: [],

    connectedCables: [],

    connectedPeripherals: [],

    mainsConnected: false,

    poweredOn: false,

    bootTestPassed: false,

    bootStatus: "off",

    answers: {},

    questionIndex: 0,
};

const SECTIONS = [
    {
        id: "prepare",
        label: "Preparation",
        icon: ShieldCheck,
    },
    {
        id: "assemble",
        label: "Assembly",
        icon: Wrench,
    },
    {
        id: "cables",
        label: "Internal cables",
        icon: Cable,
    },
    {
        id: "peripherals",
        label: "Peripherals",
        icon: Monitor,
    },
    {
        id: "test",
        label: "Power-on test",
        icon: Power,
    },
    {
        id: "assessment",
        label: "Assessment",
        icon: BookOpen,
    },
];

function safeObject(value) {
    return value &&
        typeof value === "object" &&
        !Array.isArray(value)
        ? value
        : {};
}

function validIds(value, allowed) {
    return Array.isArray(value)
        ? [
            ...new Set(
                value.filter((id) =>
                    allowed.includes(id)
                )
            ),
        ]
        : [];
}

function normalizeState(value) {
    const source = safeObject(value);

    const safety = safeObject(source.safety);

    const answers = safeObject(source.answers);

    const validAnswers = {};

    QUESTIONS.forEach((question) => {
        const answer = answers[question.id];

        if (
            question.options.some(
                (option) => option.id === answer
            )
        ) {
            validAnswers[question.id] = answer;
        }
    });

    return {
        ...EMPTY_ASSEMBLY,
        ...source,

        activeSection: SECTIONS.some(
            (section) =>
                section.id === source.activeSection
        )
            ? source.activeSection
            : "prepare",

        safety: {
            powerDisconnected:
                safety.powerDisconnected === true,

            antiStaticReady:
                safety.antiStaticReady === true,

            caseOpened:
                safety.caseOpened === true,
        },

        installed: validIds(
            source.installed,
            COMPONENTS.map((item) => item.id)
        ),

        connectedCables: validIds(
            source.connectedCables,
            CABLES.map((item) => item.id)
        ),

        connectedPeripherals: validIds(
            source.connectedPeripherals,
            PERIPHERALS.map((item) => item.id)
        ),

        mainsConnected:
            source.mainsConnected === true,

        poweredOn:
            source.poweredOn === true,

        bootTestPassed:
            source.bootTestPassed === true,

        bootStatus: [
            "off",
            "failed",
            "passed",
        ].includes(source.bootStatus)
            ? source.bootStatus
            : "off",

        answers: validAnswers,

        questionIndex: Math.max(
            0,
            Math.min(
                QUESTIONS.length - 1,
                Number.isInteger(
                    source.questionIndex
                )
                    ? source.questionIndex
                    : 0
            )
        ),
    };
}

function allIncluded(values, required) {
    return required.every((id) =>
        values.includes(id)
    );
}

function safetyReady(state) {
    return (
        state.safety.powerDisconnected &&
        state.safety.antiStaticReady &&
        state.safety.caseOpened
    );
}

function assemblyComplete(state) {
    return allIncluded(
        state.installed,
        COMPONENTS.map((item) => item.id)
    );
}

function cablesComplete(state) {
    return allIncluded(
        state.connectedCables,
        CABLES.map((item) => item.id)
    );
}

function peripheralsComplete(state) {
    return allIncluded(
        state.connectedPeripherals,
        PERIPHERALS.map((item) => item.id)
    );
}

function assessmentComplete(state) {
    return QUESTIONS.every((question) =>
        question.options.some(
            (option) =>
                option.id ===
                state.answers[question.id]
        )
    );
}

/* ============================================================
   REGISTRY READINESS FUNCTION
============================================================ */

export function assemblyReady(value) {
    const state = normalizeState(value);

    return Boolean(
        safetyReady(state) &&
        assemblyComplete(state) &&
        cablesComplete(state) &&
        peripheralsComplete(state) &&
        state.bootTestPassed &&
        assessmentComplete(state)
    );
}

function getPracticalTasks(state) {
    return [
        {
            id: "safety",
            label: "Prepare the workbench safely",
            done: safetyReady(state),
        },
        ...COMPONENTS.map((component) => ({
            id: component.id,
            label: `Install ${component.shortName}`,
            done: state.installed.includes(
                component.id
            ),
        })),
        ...CABLES.map((cable) => ({
            id: cable.id,
            label: `Connect ${cable.name}`,
            done: state.connectedCables.includes(
                cable.id
            ),
        })),
        ...PERIPHERALS.map((item) => ({
            id: item.id,
            label: `Connect ${item.name}`,
            done: state.connectedPeripherals.includes(
                item.id
            ),
        })),
        {
            id: "boot",
            label: "Complete successful POST",
            done: state.bootTestPassed,
        },
    ];
}

/* ============================================================
   SHARED UI COMPONENTS
============================================================ */

function StatusMark({ done }) {
    return done ? (
        <CheckCircle2
            size={18}
            className="hal-success"
        />
    ) : (
        <span className="hal-empty-circle" />
    );
}

function SectionHeading({
    title,
    description,
    icon: Icon,
}) {
    return (
        <div className="hal-section-heading">
            <div className="hal-heading-icon">
                <Icon size={24} />
            </div>

            <div>
                <h2>{title}</h2>
                <p>{description}</p>
            </div>
        </div>
    );
}

function ActionButton({
    children,
    onClick,
    disabled = false,
    variant = "primary",
}) {
    return (
        <button
            type="button"
            disabled={disabled}
            onClick={onClick}
            className={`hal-button hal-button-${variant}`}
        >
            {children}
        </button>
    );
}

/* ============================================================
   COMPONENT GRAPHICS

   SVG graphics are drawn locally.
   No external image assets are required.
============================================================ */

function ComponentGraphic({
    id,
    className = "",
}) {
    if (ASSEMBLY_PHOTOS[id] && !className.includes("hal-slot-graphic")) {
        return <img className={`fta7-photo ${className}`} src={ASSEMBLY_PHOTOS[id]} alt={COMPONENT_MAP[id]?.name || id} draggable={false} />;
    }
    if (id === "motherboard") {
        return (
            <svg
                viewBox="0 0 200 150"
                className={className}
                aria-hidden="true"
            >
                <rect
                    x="15"
                    y="8"
                    width="170"
                    height="134"
                    rx="5"
                    fill="#164e3b"
                    stroke="#4ade80"
                    strokeWidth="2"
                />

                {[30, 45, 60, 75, 90].map(
                    (y) => (
                        <path
                            key={y}
                            d={`M25 ${y} H170`}
                            stroke="#287b5b"
                            strokeWidth="1"
                        />
                    )
                )}

                <rect
                    x="63"
                    y="28"
                    width="62"
                    height="62"
                    rx="4"
                    fill="#94a3b8"
                    stroke="#e2e8f0"
                />

                <rect
                    x="72"
                    y="37"
                    width="44"
                    height="44"
                    fill="#1e293b"
                />

                {[137, 149, 161].map(
                    (x) => (
                        <rect
                            key={x}
                            x={x}
                            y="20"
                            width="7"
                            height="75"
                            rx="2"
                            fill="#a78bfa"
                        />
                    )
                )}

                {[105, 119].map((y) => (
                    <rect
                        key={y}
                        x="42"
                        y={y}
                        width="100"
                        height="7"
                        rx="2"
                        fill="#111827"
                        stroke="#94a3b8"
                    />
                ))}

                {[20, 42, 64, 86].map(
                    (y) => (
                        <rect
                            key={y}
                            x="15"
                            y={y}
                            width="20"
                            height="16"
                            fill="#94a3b8"
                        />
                    )
                )}

                {[
                    [24, 16],
                    [176, 16],
                    [24, 134],
                    [176, 134],
                ].map(([x, y]) => (
                    <circle
                        key={`${x}-${y}`}
                        cx={x}
                        cy={y}
                        r="3"
                        fill="#e2e8f0"
                    />
                ))}
            </svg>
        );
    }

    if (id === "cpu") {
        return (
            <svg
                viewBox="0 0 160 150"
                className={className}
                aria-hidden="true"
            >
                <rect
                    x="25"
                    y="15"
                    width="110"
                    height="120"
                    rx="6"
                    fill="#166534"
                />

                <rect
                    x="37"
                    y="27"
                    width="86"
                    height="96"
                    rx="5"
                    fill="#94a3b8"
                    stroke="#e2e8f0"
                    strokeWidth="3"
                />

                <path
                    d="M28 18 L42 18 L28 32 Z"
                    fill="#fbbf24"
                />

                <text
                    x="80"
                    y="71"
                    textAnchor="middle"
                    fill="#0f172a"
                    fontSize="20"
                    fontWeight="bold"
                >
                    CPU
                </text>

                <text
                    x="80"
                    y="89"
                    textAnchor="middle"
                    fill="#334155"
                    fontSize="8"
                >
                    PROCESSOR
                </text>
            </svg>
        );
    }

    if (id === "ram") {
        return (
            <svg
                viewBox="0 0 220 90"
                className={className}
                aria-hidden="true"
            >
                <rect
                    x="8"
                    y="15"
                    width="204"
                    height="58"
                    rx="4"
                    fill="#166534"
                    stroke="#4ade80"
                />

                {[24, 68, 112, 156].map(
                    (x) => (
                        <rect
                            key={x}
                            x={x}
                            y="24"
                            width="34"
                            height="34"
                            rx="3"
                            fill="#111827"
                            stroke="#475569"
                        />
                    )
                )}

                {Array.from(
                    { length: 30 },
                    (_, index) => (
                        <rect
                            key={index}
                            x={15 + index * 6.3}
                            y="65"
                            width="4"
                            height="9"
                            fill="#eab308"
                        />
                    )
                )}

                <rect
                    x="112"
                    y="64"
                    width="7"
                    height="12"
                    fill="#0f172a"
                />
            </svg>
        );
    }

    if (id === "cooling_fan") {
        return (
            <svg
                viewBox="0 0 160 160"
                className={className}
                aria-hidden="true"
            >
                <rect
                    x="10"
                    y="10"
                    width="140"
                    height="140"
                    rx="12"
                    fill="#334155"
                    stroke="#94a3b8"
                    strokeWidth="3"
                />

                <circle
                    cx="80"
                    cy="80"
                    r="60"
                    fill="#0f172a"
                    stroke="#64748b"
                    strokeWidth="4"
                />

                {Array.from(
                    { length: 7 },
                    (_, index) => (
                        <path
                            key={index}
                            d="M80 65 Q110 24 125 57 Q128 78 88 85 Z"
                            fill="#64748b"
                            transform={`rotate(${index * (360 / 7)} 80 80)`}
                        />
                    )
                )}

                <circle
                    cx="80"
                    cy="80"
                    r="18"
                    fill="#94a3b8"
                />

                <circle
                    cx="80"
                    cy="80"
                    r="7"
                    fill="#38bdf8"
                />
            </svg>
        );
    }

    if (id === "storage") {
        return (
            <svg
                viewBox="0 0 180 140"
                className={className}
                aria-hidden="true"
            >
                <rect
                    x="15"
                    y="10"
                    width="150"
                    height="112"
                    rx="9"
                    fill="#1e293b"
                    stroke="#94a3b8"
                    strokeWidth="2"
                />

                <rect
                    x="30"
                    y="25"
                    width="120"
                    height="70"
                    rx="5"
                    fill="#334155"
                />

                <text
                    x="90"
                    y="55"
                    textAnchor="middle"
                    fill="#f8fafc"
                    fontSize="25"
                    fontWeight="bold"
                >
                    SSD
                </text>

                <text
                    x="90"
                    y="76"
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="10"
                >
                    SATA STORAGE
                </text>

                <rect
                    x="40"
                    y="122"
                    width="45"
                    height="10"
                    fill="#eab308"
                />

                <rect
                    x="95"
                    y="122"
                    width="28"
                    height="10"
                    fill="#eab308"
                />
            </svg>
        );
    }

    if (id === "power_supply") {
        return (
            <svg
                viewBox="0 0 210 150"
                className={className}
                aria-hidden="true"
            >
                <rect
                    x="12"
                    y="15"
                    width="186"
                    height="120"
                    rx="7"
                    fill="#1e293b"
                    stroke="#64748b"
                    strokeWidth="3"
                />

                <circle
                    cx="76"
                    cy="75"
                    r="46"
                    fill="#0f172a"
                    stroke="#94a3b8"
                />

                {[12, 22, 32, 42].map(
                    (radius) => (
                        <circle
                            key={radius}
                            cx="76"
                            cy="75"
                            r={radius}
                            fill="none"
                            stroke="#64748b"
                            strokeWidth="2"
                        />
                    )
                )}

                {[0, 45, 90, 135].map(
                    (angle) => (
                        <line
                            key={angle}
                            x1="30"
                            y1="75"
                            x2="122"
                            y2="75"
                            stroke="#64748b"
                            strokeWidth="2"
                            transform={`rotate(${angle} 76 75)`}
                        />
                    )
                )}

                <text
                    x="160"
                    y="66"
                    textAnchor="middle"
                    fill="#e2e8f0"
                    fontSize="20"
                    fontWeight="bold"
                >
                    PSU
                </text>

                <text
                    x="160"
                    y="87"
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="11"
                >
                    500W
                </text>
            </svg>
        );
    }

    return (
        <svg
            viewBox="0 0 160 130"
            className={className}
            aria-hidden="true"
        >
            <g transform="rotate(-25 80 65)">
                <rect
                    x="35"
                    y="42"
                    width="85"
                    height="42"
                    rx="5"
                    fill="#cbd5e1"
                />

                <rect
                    x="120"
                    y="51"
                    width="23"
                    height="24"
                    fill="#64748b"
                />

                <rect
                    x="17"
                    y="51"
                    width="18"
                    height="24"
                    fill="#94a3b8"
                />

                <text
                    x="77"
                    y="68"
                    textAnchor="middle"
                    fill="#334155"
                    fontSize="11"
                    fontWeight="bold"
                >
                    THERMAL
                </text>
            </g>
        </svg>
    );
}

/* ============================================================
   ACTIVITY 1 — SAFETY PREPARATION
============================================================ */

function Preparation({
    state,
    disabled,
    update,
    onNext,
}) {
    const steps = [
        {
            id: "powerDisconnected",
            title: "Disconnect electrical power",
            description:
                "Switch off and unplug the computer before working on internal components.",
            icon: Plug,
        },
        {
            id: "antiStaticReady",
            title: "Prepare anti-static protection",
            description:
                "Use appropriate electrostatic discharge precautions to protect sensitive components.",
            icon: ShieldCheck,
        },
        {
            id: "caseOpened",
            title: "Open the computer case",
            description:
                "Remove the side panel and prepare the mounting locations.",
            icon: Wrench,
        },
    ];

    const ready = safetyReady(state);

    return (
        <div className="hal-panel">
            <SectionHeading
                icon={ShieldCheck}
                title="Prepare your workbench"
                description="Complete the safety procedures before installing any internal component."
            />

            <div className="hal-safety-grid">
                {steps.map((step, index) => {
                    const Icon = step.icon;

                    const done =
                        state.safety[step.id];

                    const previousReady =
                        steps
                            .slice(0, index)
                            .every(
                                (item) =>
                                    state.safety[
                                    item.id
                                    ]
                            );

                    return (
                        <div
                            key={step.id}
                            className={`hal-safety-card ${done
                                    ? "is-complete"
                                    : ""
                                }`}
                        >
                            <div className="hal-safety-top">
                                <div className="hal-heading-icon">
                                    <Icon size={25} />
                                </div>

                                <StatusMark
                                    done={done}
                                />
                            </div>

                            <span className="hal-eyebrow">
                                Step {index + 1}
                            </span>

                            <h3>{step.title}</h3>

                            <p>{step.description}</p>

                            <ActionButton
                                disabled={
                                    disabled ||
                                    done ||
                                    !previousReady
                                }
                                variant={
                                    done
                                        ? "success"
                                        : "primary"
                                }
                                onClick={() =>
                                    update({
                                        safety: {
                                            ...state.safety,
                                            [step.id]:
                                                true,
                                        },
                                    })
                                }
                            >
                                {done ? (
                                    <>
                                        <Check size={16} />
                                        Completed
                                    </>
                                ) : (
                                    <>
                                        Confirm
                                        <ChevronRight size={16} />
                                    </>
                                )}
                            </ActionButton>
                        </div>
                    );
                })}
            </div>

            <div className="hal-information">
                <AlertCircle size={20} />

                <div>
                    <strong>
                        Hardware safety
                    </strong>

                    <p>
                        Never open a power supply
                        unit. Its internal
                        components can retain
                        dangerous electrical
                        energy even after it has
                        been unplugged.
                    </p>
                </div>
            </div>

            <div className="hal-section-footer">
                <ActionButton
                    disabled={!ready}
                    onClick={onNext}
                >
                    Continue to assembly
                    <ArrowRight size={17} />
                </ActionButton>
            </div>
        </div>
    );
}

/* ============================================================
   INTERACTIVE COMPUTER CASE
============================================================ */

function ComputerCase({
    state,
    selectedComponent,
    onInstall,
    onSelect,
    disabled,
}) {
    const installed = state.installed;

    const has = (id) =>
        installed.includes(id);

    function slotClass(id) {
        return [
            "hal-case-slot",
            has(id) ? "is-installed" : "",
            selectedComponent === id
                ? "is-target"
                : "",
        ]
            .filter(Boolean)
            .join(" ");
    }

    function renderSlot(
        id,
        positionClass,
        label
    ) {
        const component =
            COMPONENT_MAP[id];

        const done = has(id);

        return (
            <button
                type="button"
                key={id}
                aria-label={
                    done
                        ? `${label} installed`
                        : `Install component in ${label}`
                }
                className={`${slotClass(
                    id
                )} ${positionClass}`}
                disabled={disabled}
                onDragOver={(event) => {
                    if (!disabled) {
                        event.preventDefault();
                        event.dataTransfer.dropEffect =
                            "move";
                    }
                }}
                onDrop={(event) => {
                    event.preventDefault();

                    if (disabled) return;

                    const componentId =
                        event.dataTransfer.getData(
                            "text/plain"
                        );

                    onInstall(
                        componentId,
                        component.slot
                    );
                }}
                onClick={() => {
                    if (done) {
                        onSelect(id);
                        return;
                    }

                    if (selectedComponent) {
                        onInstall(
                            selectedComponent,
                            component.slot
                        );
                    } else {
                        onSelect(id);
                    }
                }}
            >
                {done ? (
                    <>
                        <ComponentGraphic
                            id={id}
                            className="hal-slot-graphic"
                        />

                        <span className="hal-slot-installed">
                            <Check size={12} />
                        </span>
                    </>
                ) : (
                    <>
                        <span className="hal-slot-plus">
                            +
                        </span>

                        <span>{label}</span>
                    </>
                )}
            </button>
        );
    }

    return (
        <div className="hal-case-workbench">
            <div className="hal-workbench-header">
                <div>
                    <span className="hal-eyebrow">
                        Interactive workbench
                    </span>

                    <h3>Desktop computer case</h3>
                </div>

                <span className="hal-small-badge">
                    {installed.length}/
                    {COMPONENTS.length} installed
                </span>
            </div>

            <details className="fta7-inspect"><summary>Inspect the computer in 3D · rotate and zoom</summary><AssemblyScene installed={installed} /></details>
            <div className="hal-case">
                <div className="hal-case-top">
                    <div className="hal-case-vents">
                        {Array.from(
                            { length: 12 },
                            (_, index) => (
                                <span key={index} />
                            )
                        )}
                    </div>

                    <span className="hal-case-led" />
                </div>

                <div className="hal-case-interior">
                    <div className="hal-rear-ports">
                        <span />
                        <span />
                        <span />
                        <span />
                    </div>

                    <div className="hal-motherboard-area">
                        {renderSlot(
                            "motherboard",
                            "hal-board-slot",
                            "Motherboard tray"
                        )}

                        {has("motherboard") && (
                            <>
                                <div className="hal-cpu-area">
                                    {has("cooling_fan")
                                        ? renderSlot(
                                            "cooling_fan",
                                            "hal-cooler-slot",
                                            "CPU cooler"
                                        )
                                        : (
                                            <>
                                                {renderSlot(
                                                    "cpu",
                                                    "hal-cpu-slot",
                                                    "CPU socket"
                                                )}

                                                {has(
                                                    "cpu"
                                                ) && (
                                                        <div className="hal-cpu-actions">
                                                            {renderSlot(
                                                                "thermal_paste",
                                                                "hal-paste-slot",
                                                                "Thermal paste"
                                                            )}

                                                            {has(
                                                                "thermal_paste"
                                                            ) &&
                                                                renderSlot(
                                                                    "cooling_fan",
                                                                    "hal-cooler-small",
                                                                    "Cooler"
                                                                )}
                                                        </div>
                                                    )}
                                            </>
                                        )}
                                </div>

                                {renderSlot(
                                    "ram",
                                    "hal-ram-slot",
                                    "RAM slot"
                                )}

                                <div className="hal-pcie-slots">
                                    <span />
                                    <span />
                                    <span />
                                </div>
                            </>
                        )}
                    </div>

                    <div className="hal-drive-area">
                        {renderSlot(
                            "storage",
                            "hal-drive-slot",
                            "SSD bay"
                        )}

                        <div className="hal-case-fan">
                            <Fan size={44} />
                        </div>
                    </div>

                    {renderSlot(
                        "power_supply",
                        "hal-psu-slot",
                        "PSU compartment"
                    )}
                </div>

                <div className="hal-case-bottom">
                    <span />
                    <span />
                </div>
            </div>

            <div className="hal-workbench-hint">
                <CircleHelp size={17} />

                <span>
                    Select a component and click
                    its installation location,
                    or drag the component into
                    the correct slot.
                </span>
            </div>
        </div>
    );
}

/* ============================================================
   ACTIVITY 2 — INSTALL COMPONENTS
============================================================ */

function AssemblyActivity({
    state,
    disabled,
    selected,
    setSelected,
    onInstall,
    onRemove,
    onNext,
}) {
    const component =
        COMPONENT_MAP[selected];

    return (
        <div className="hal-panel">
            <SectionHeading
                icon={Wrench}
                title="Assemble the computer"
                description="Install each component in its correct location. Follow the installation dependencies."
            />

            <div className="hal-assembly-layout">
                <aside className="hal-inventory">
                    <div className="hal-subheading">
                        <h3>Component inventory</h3>

                        <span>
                            {
                                COMPONENTS.length -
                                state.installed.length
                            }{" "}
                            remaining
                        </span>
                    </div>

                    <div className="hal-inventory-list">
                        {COMPONENTS.map((item) => {
                            const done =
                                state.installed.includes(
                                    item.id
                                );

                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    draggable={
                                        !disabled &&
                                        !done
                                    }
                                    onDragStart={(
                                        event
                                    ) => {
                                        if (
                                            disabled ||
                                            done
                                        ) {
                                            event.preventDefault();
                                            return;
                                        }

                                        event.dataTransfer.setData(
                                            "text/plain",
                                            item.id
                                        );

                                        event.dataTransfer.effectAllowed =
                                            "move";

                                        setSelected(
                                            item.id
                                        );
                                    }}
                                    onClick={() =>
                                        setSelected(
                                            item.id
                                        )
                                    }
                                    className={`hal-inventory-item ${selected ===
                                            item.id
                                            ? "is-selected"
                                            : ""
                                        }`}
                                >
                                    <div className="hal-inventory-image">
                                        <ComponentGraphic
                                            id={item.id}
                                        />
                                    </div>

                                    <div className="hal-inventory-text">
                                        <strong>
                                            {
                                                item.shortName
                                            }
                                        </strong>

                                        <span>
                                            {done
                                                ? "Installed"
                                                : "Available"}
                                        </span>
                                    </div>

                                    <StatusMark
                                        done={done}
                                    />
                                </button>
                            );
                        })}
                    </div>
                </aside>

                <ComputerCase
                    state={state}
                    selectedComponent={selected}
                    onInstall={onInstall}
                    onSelect={setSelected}
                    disabled={disabled}
                />

                <aside className="hal-component-details">
                    {component ? (
                        <>
                            <div className="hal-detail-image">
                                <ComponentGraphic
                                    id={component.id}
                                />
                            </div>

                            <span className="hal-eyebrow">
                                Selected component
                            </span>

                            <h3>
                                {component.name}
                            </h3>

                            <p>
                                {
                                    component.description
                                }
                            </p>

                            <div className="hal-detail-instruction">
                                <strong>
                                    Installation
                                    instruction
                                </strong>

                                <p>
                                    {
                                        component.instruction
                                    }
                                </p>
                            </div>

                            {component.requires
                                .length > 0 && (
                                    <div className="hal-requirements">
                                        <strong>
                                            Requirements
                                        </strong>

                                        {component.requires.map(
                                            (id) => (
                                                <div
                                                    key={
                                                        id
                                                    }
                                                >
                                                    <StatusMark
                                                        done={state.installed.includes(
                                                            id
                                                        )}
                                                    />

                                                    <span>
                                                        {
                                                            COMPONENT_MAP[
                                                                id
                                                            ]
                                                                ?.shortName
                                                        }
                                                    </span>
                                                </div>
                                            )
                                        )}
                                    </div>
                                )}

                            {state.installed.includes(
                                component.id
                            ) ? (
                                <>
                                    <div className="hal-success-line">
                                        <CheckCircle2
                                            size={18}
                                        />
                                        Installed
                                        correctly
                                    </div>

                                    <ActionButton
                                        variant="secondary"
                                        disabled={
                                            disabled
                                        }
                                        onClick={() =>
                                            onRemove(
                                                component.id
                                            )
                                        }
                                    >
                                        <RotateCcw
                                            size={16}
                                        />
                                        Remove
                                        component
                                    </ActionButton>
                                </>
                            ) : (
                                <ActionButton
                                    disabled={
                                        disabled
                                    }
                                    onClick={() =>
                                        onInstall(
                                            component.id,
                                            component.slot
                                        )
                                    }
                                >
                                    <Wrench size={16} />
                                    Install in correct
                                    slot
                                </ActionButton>
                            )}
                        </>
                    ) : (
                        <div className="hal-empty-state">
                            <Cpu size={40} />

                            <h3>
                                Select a component
                            </h3>

                            <p>
                                View its function,
                                installation
                                instructions and
                                requirements.
                            </p>
                        </div>
                    )}
                </aside>
            </div>

            <div className="hal-section-footer">
                <ActionButton
                    disabled={
                        !assemblyComplete(state)
                    }
                    onClick={onNext}
                >
                    Continue to cables
                    <ArrowRight size={17} />
                </ActionButton>
            </div>
        </div>
    );
}

/* ============================================================
   ACTIVITY 3 — INTERNAL CABLE CONNECTIONS
============================================================ */

function CablePicture({id, socket=false}) {
    const count = {motherboard_power:24,cpu_power:8,storage_data:7,storage_power:15,cpu_fan:4,front_panel:2}[id] || 2;
    const rows = id === "motherboard_power" || id === "cpu_power" ? 2 : 1;
    const cols = count / rows;
    const w = Math.max(42, cols * 7 + 12);
    const x = 90-w/2;
    return <svg viewBox="0 0 180 100" className="fta7-cable-picture" aria-hidden="true">
        {!socket && <><path d="M90 54 C90 90 20 95 20 61 S44 25 62 44" fill="none" stroke="#111820" strokeWidth="12" strokeLinecap="round"/><path d="M90 54 C90 90 20 95 20 61 S44 25 62 44" fill="none" stroke="#56616b" strokeWidth="2"/></>}
        <rect x={x-3} y="18" width={w+6} height="42" rx="5" fill="#10151b" stroke="#7b8792" strokeWidth="2"/>
        <rect x={x} y="22" width={w} height="32" rx="3" fill="#343d46"/>
        {Array.from({length:count},(_,i)=><g key={i}><rect x={x+6+(i%cols)*7} y={28+Math.floor(i/cols)*12} width="5" height="8" rx="1" fill="#10151b"/><rect x={x+7+(i%cols)*7} y={30+Math.floor(i/cols)*12} width="3" height="4" fill="#c5a66b"/></g>)}
        <rect x="81" y="13" width="18" height="6" rx="2" fill="#68727d"/>
    </svg>;
}

function CableActivity({
    state,
    disabled,
    selectedCable,
    setSelectedCable,
    onConnect,
    onDisconnect,
    onNext,
}) {
    const cable =
        CABLE_MAP[selectedCable];

    return (
        <div className="hal-panel">
            <SectionHeading
                icon={Cable}
                title="Connect internal cables"
                description="Choose a cable and connect it to the matching motherboard or storage connector."
            />

            <div className="hal-cable-layout">
                <div className="hal-cable-inventory">
                    <h3>Available cables</h3>

                    {CABLES.map((item) => {
                        const done =
                            state.connectedCables.includes(
                                item.id
                            );

                        return (
                            <button
                                type="button"
                                key={item.id}
                                className={`hal-cable-item ${selectedCable ===
                                        item.id
                                        ? "is-selected"
                                        : ""
                                    }`}
                                onClick={() =>
                                    setSelectedCable(
                                        item.id
                                    )
                                }
                            >
                                <div
                                    className="hal-cable-icon"
                                    style={{
                                        color:
                                            item.color,
                                    }}
                                >
                                    <CablePicture id={item.id} />
                                </div>

                                <div>
                                    <strong>
                                        {item.name}
                                    </strong>

                                    <span>
                                        {done
                                            ? "Connected"
                                            : "Disconnected"}
                                    </span>
                                </div>

                                <StatusMark
                                    done={done}
                                />
                            </button>
                        );
                    })}
                </div>

                <div className="hal-connector-board">
                    <div className="hal-subheading">
                        <h3>
                            Connection workbench
                        </h3>

                        <span>
                            {
                                state.connectedCables
                                    .length
                            }
                            /{CABLES.length}
                        </span>
                    </div>

                    <div className="hal-connector-diagram">
                        <div className="hal-diagram-device">
                            <ComponentGraphic
                                id="power_supply"
                            />

                            <strong>
                                Power supply
                            </strong>
                        </div>

                        <div className="hal-diagram-device">
                            <ComponentGraphic
                                id="motherboard"
                            />

                            <strong>
                                Motherboard
                            </strong>
                        </div>

                        <div className="hal-diagram-device">
                            <ComponentGraphic
                                id="storage"
                            />

                            <strong>SSD</strong>
                        </div>
                    </div>

                    <div className="hal-port-grid">
                        {CABLES.map((item) => {
                            const done =
                                state.connectedCables.includes(
                                    item.id
                                );

                            return (
                                <button
                                    type="button"
                                    key={item.port}
                                    disabled={
                                        disabled
                                    }
                                    className={`hal-port ${done
                                            ? "is-connected"
                                            : ""
                                        }`}
                                    onClick={() =>
                                        onConnect(
                                            selectedCable,
                                            item.port
                                        )
                                    }
                                >
                                    <CablePicture id={item.id} socket />

                                    <strong>
                                        {item.to}
                                    </strong>

                                    <span>
                                        {item.name}
                                    </span>

                                    {done && (
                                        <span className="hal-success-line">
                                            <Check
                                                size={
                                                    14
                                                }
                                            />
                                            Connected
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    <div className="hal-workbench-hint">
                        <CircleHelp size={17} />

                        Select a cable, then
                        choose its correct
                        connector.
                    </div>
                </div>

                <div className="hal-component-details">
                    {cable ? (
                        <>
                            <div
                                className="hal-large-cable-icon"
                                style={{
                                    color:
                                        cable.color,
                                }}
                            >
                                <CablePicture id={cable.id} />
                            </div>

                            <h3>{cable.name}</h3>

                            <p>
                                {cable.description}
                            </p>

                            <div className="hal-cable-route">
                                <strong>
                                    {cable.from}
                                </strong>

                                <ArrowRight
                                    size={20}
                                />

                                <strong>
                                    {cable.to}
                                </strong>
                            </div>

                            {state.connectedCables.includes(
                                cable.id
                            ) ? (
                                <ActionButton
                                    variant="secondary"
                                    disabled={
                                        disabled
                                    }
                                    onClick={() =>
                                        onDisconnect(
                                            cable.id
                                        )
                                    }
                                >
                                    Disconnect cable
                                </ActionButton>
                            ) : (
                                <p className="hal-muted">
                                    Select the
                                    matching
                                    connector on
                                    the workbench.
                                </p>
                            )}
                        </>
                    ) : (
                        <div className="hal-empty-state">
                            <Cable size={40} />

                            <h3>Select a cable</h3>

                            <p>
                                Inspect its purpose
                                and connection
                                destination.
                            </p>
                        </div>
                    )}
                </div>
            </div>

            <div className="hal-section-footer">
                <ActionButton
                    disabled={
                        !cablesComplete(state)
                    }
                    onClick={onNext}
                >
                    Continue to peripherals
                    <ArrowRight size={17} />
                </ActionButton>
            </div>
        </div>
    );
}

/* ============================================================
   ACTIVITY 4 — EXTERNAL CONNECTIONS
============================================================ */

function PeripheralActivity({
    state,
    disabled,
    selected,
    setSelected,
    onConnect,
    onDisconnect,
    onNext,
}) {
    return (
        <div className="hal-panel">
            <SectionHeading
                icon={Monitor}
                title="Connect external devices"
                description="Connect the monitor, keyboard and mouse to the computer."
            />

            <div className="hal-peripheral-layout">
                <div className="hal-peripheral-list">
                    {PERIPHERALS.map((item) => {
                        const Icon = item.icon;

                        const done =
                            state.connectedPeripherals.includes(
                                item.id
                            );

                        return (
                            <div
                                className={`hal-peripheral-card ${selected ===
                                        item.id
                                        ? "is-selected"
                                        : ""
                                    }`}
                                key={item.id}
                            >
                                <button
                                    type="button"
                                    className="hal-peripheral-select"
                                    onClick={() =>
                                        setSelected(
                                            item.id
                                        )
                                    }
                                >
                                    <ComponentGraphic id={item.id} />

                                    <strong>
                                        {item.name}
                                    </strong>

                                    <StatusMark
                                        done={done}
                                    />
                                </button>

                                <p>
                                    {
                                        item.description
                                    }
                                </p>

                                {done && (
                                    <ActionButton
                                        variant="secondary"
                                        disabled={
                                            disabled
                                        }
                                        onClick={() =>
                                            onDisconnect(
                                                item.id
                                            )
                                        }
                                    >
                                        Disconnect
                                    </ActionButton>
                                )}
                            </div>
                        );
                    })}
                </div>

                <div className="hal-rear-workbench">
                    <h3>
                        Rear computer connections
                    </h3>

                    <div className="hal-rear-panel">
                        <div className="hal-rear-fan">
                            <Fan size={65} />
                        </div>

                        {[
                            {
                                id: "display",
                                label: "HDMI / Display",
                                shape: "display",
                            },
                            {
                                id: "usb_keyboard",
                                label: "USB port 1",
                                shape: "usb",
                            },
                            {
                                id: "usb_mouse",
                                label: "USB port 2",
                                shape: "usb",
                            },
                        ].map((port) => {
                            const connected =
                                PERIPHERALS.some(
                                    (item) =>
                                        item.port ===
                                        port.id &&
                                        state.connectedPeripherals.includes(
                                            item.id
                                        )
                                );

                            return (
                                <button
                                    type="button"
                                    key={port.id}
                                    disabled={
                                        disabled
                                    }
                                    className={`hal-rear-port ${connected
                                            ? "is-connected"
                                            : ""
                                        }`}
                                    onClick={() =>
                                        onConnect(
                                            selected,
                                            port.id
                                        )
                                    }
                                >
                                    <span
                                        className={`hal-rear-port-shape ${port.shape}`}
                                    />

                                    <span>
                                        {port.label}
                                    </span>

                                    {connected && (
                                        <CheckCircle2
                                            size={17}
                                        />
                                    )}
                                </button>
                            );
                        })}

                        <div className="hal-rear-power">
                            <Plug size={27} />

                            <span>
                                Mains power input
                            </span>
                        </div>
                    </div>
                </div>

                <div className="hal-peripheral-status">
                    <h3>Connection status</h3>

                    {PERIPHERALS.map((item) => (
                        <div
                            key={item.id}
                            className="hal-check-row"
                        >
                            <StatusMark
                                done={state.connectedPeripherals.includes(
                                    item.id
                                )}
                            />

                            <span>
                                {item.name}
                            </span>
                        </div>
                    ))}

                    <div className="hal-information">
                        <CircleHelp size={19} />

                        <p>
                            Select an external
                            device, then click its
                            matching port on the
                            rear computer panel.
                        </p>
                    </div>
                </div>
            </div>

            <div className="hal-section-footer">
                <ActionButton
                    disabled={
                        !peripheralsComplete(
                            state
                        )
                    }
                    onClick={onNext}
                >
                    Continue to power-on test
                    <ArrowRight size={17} />
                </ActionButton>
            </div>
        </div>
    );
}

/* ============================================================
   STARTUP DIAGNOSTICS
============================================================ */

function getDiagnostics(state) {
    return [
        {
            label: "Motherboard installed",
            passed: state.installed.includes(
                "motherboard"
            ),
        },
        {
            label: "Processor detected",
            passed:
                state.installed.includes("cpu") &&
                state.connectedCables.includes(
                    "cpu_power"
                ),
        },
        {
            label: "CPU cooling system",
            passed:
                state.installed.includes(
                    "thermal_paste"
                ) &&
                state.installed.includes(
                    "cooling_fan"
                ) &&
                state.connectedCables.includes(
                    "cpu_fan"
                ),
        },
        {
            label: "System memory detected",
            passed: state.installed.includes(
                "ram"
            ),
        },
        {
            label: "Storage device detected",
            passed:
                state.installed.includes(
                    "storage"
                ) &&
                state.connectedCables.includes(
                    "storage_data"
                ) &&
                state.connectedCables.includes(
                    "storage_power"
                ),
        },
        {
            label: "Power supply connected",
            passed:
                state.installed.includes(
                    "power_supply"
                ) &&
                state.connectedCables.includes(
                    "motherboard_power"
                ) &&
                state.mainsConnected,
        },
        {
            label: "Front-panel switch",
            passed:
                state.connectedCables.includes(
                    "front_panel"
                ),
        },
        {
            label: "External devices",
            passed:
                peripheralsComplete(state),
        },
    ];
}

/* ============================================================
   ACTIVITY 5 — POWER ON AND POST
============================================================ */

function PowerTest({
    state,
    disabled,
    onMains,
    onPower,
    onNext,
}) {
    const diagnostics =
        getDiagnostics(state);

    const passed =
        state.bootStatus === "passed";

    const failed =
        state.bootStatus === "failed";

    return (
        <div className="hal-panel">
            <SectionHeading
                icon={Power}
                title="Test your assembled computer"
                description="Connect mains power, switch on the computer and inspect the simulated startup diagnostics."
            />

            <div className="hal-test-layout">
                <div className="hal-monitor">
                    <div className="hal-monitor-frame">
                        <div className="hal-monitor-screen">
                            {state.poweredOn &&
                                passed ? (
                                <div className="hal-bios">
                                    <div className="hal-bios-logo">
                                        AB
                                    </div>

                                    <h3>
                                        AB SYSTEM
                                        BIOS
                                    </h3>

                                    <p>
                                        Hardware
                                        initialization
                                    </p>

                                    <div className="hal-bios-lines">
                                        <span>
                                            CPU:
                                            Detected
                                        </span>

                                        <span>
                                            Memory:
                                            Detected
                                        </span>

                                        <span>
                                            SATA SSD:
                                            Detected
                                        </span>

                                        <span>
                                            CPU fan:
                                            Ready
                                        </span>

                                        <span>
                                            Keyboard:
                                            Ready
                                        </span>
                                    </div>

                                    <div className="hal-bios-success">
                                        <CheckCircle2
                                            size={25}
                                        />

                                        POST PASSED
                                    </div>

                                    <p>
                                        Hardware is
                                        ready for
                                        operating
                                        system
                                        installation.
                                    </p>
                                </div>
                            ) : failed ? (
                                <div className="hal-bios-error">
                                    <AlertCircle
                                        size={42}
                                    />

                                    <h3>
                                        Startup
                                        check failed
                                    </h3>

                                    <p>
                                        Inspect the
                                        diagnostic
                                        checklist and
                                        correct the
                                        missing
                                        connections.
                                    </p>
                                </div>
                            ) : (
                                <div className="hal-monitor-off">
                                    <Power size={45} />

                                    <span>
                                        No signal
                                    </span>
                                </div>
                            )}
                        </div>

                        <div className="hal-monitor-bottom">
                            <span>AB DISPLAY</span>

                            <span
                                className={`hal-monitor-led ${state.poweredOn
                                        ? "is-on"
                                        : ""
                                    }`}
                            />
                        </div>
                    </div>

                    <div className="hal-monitor-stand" />

                    <div className="hal-power-controls">
                        <ActionButton
                            variant="secondary"
                            disabled={disabled}
                            onClick={onMains}
                        >
                            <Plug size={17} />

                            {state.mainsConnected
                                ? "Disconnect mains"
                                : "Connect mains"}
                        </ActionButton>

                        <ActionButton
                            disabled={disabled}
                            onClick={onPower}
                            variant={
                                state.poweredOn
                                    ? "danger"
                                    : "primary"
                            }
                        >
                            <Power size={18} />

                            {state.poweredOn
                                ? "Power off"
                                : "Power on"}
                        </ActionButton>
                    </div>
                </div>

                <div className="hal-diagnostics">
                    <h3>Startup diagnostics</h3>

                    <p>
                        This checklist simulates
                        the hardware checks
                        performed during startup.
                    </p>

                    {diagnostics.map(
                        (diagnostic) => (
                            <div
                                key={
                                    diagnostic.label
                                }
                                className="hal-diagnostic-row"
                            >
                                {diagnostic.passed ? (
                                    <CheckCircle2
                                        size={19}
                                        className="hal-success"
                                    />
                                ) : (
                                    <AlertCircle
                                        size={19}
                                        className="hal-warning"
                                    />
                                )}

                                <span>
                                    {
                                        diagnostic.label
                                    }
                                </span>

                                <span
                                    className={
                                        diagnostic.passed
                                            ? "hal-success"
                                            : "hal-warning"
                                    }
                                >
                                    {diagnostic.passed
                                        ? "Ready"
                                        : "Missing"}
                                </span>
                            </div>
                        )
                    )}

                    {state.bootTestPassed && (
                        <div className="hal-completion">
                            <CheckCircle2
                                size={24}
                            />

                            <div>
                                <strong>
                                    Successful
                                    startup recorded
                                </strong>

                                <p>
                                    You have
                                    completed the
                                    computer assembly
                                    practical.
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="hal-section-footer">
                <ActionButton
                    disabled={
                        !state.bootTestPassed
                    }
                    onClick={onNext}
                >
                    Continue to assessment
                    <ArrowRight size={17} />
                </ActionButton>
            </div>
        </div>
    );
}

/* ============================================================
   ACTIVITY 6 — ASSESSMENT
============================================================ */

function Assessment({
    state,
    disabled,
    update,
}) {
    const [
        reviewIndex,
        setReviewIndex,
    ] = useState(0);

    const index = disabled
        ? reviewIndex
        : state.questionIndex;

    const question =
        QUESTIONS[index];

    const answer =
        state.answers[question.id];

    const answered =
        QUESTIONS.filter((item) =>
            Boolean(state.answers[item.id])
        ).length;

    function changeQuestion(nextIndex) {
        const value = Math.max(
            0,
            Math.min(
                QUESTIONS.length - 1,
                nextIndex
            )
        );

        if (disabled) {
            setReviewIndex(value);
        } else {
            update({
                questionIndex: value,
            });
        }
    }

    return (
        <div className="hal-panel">
            <SectionHeading
                icon={BookOpen}
                title="Computer assembly assessment"
                description="Answer all questions to demonstrate your understanding of desktop computer assembly."
            />

            <div className="hal-assessment-layout">
                <aside className="hal-question-sidebar">
                    <h3>Questions</h3>

                    <p>
                        {answered}/
                        {QUESTIONS.length} answered
                    </p>

                    <div className="hal-question-grid">
                        {QUESTIONS.map(
                            (item, itemIndex) => (
                                <button
                                    type="button"
                                    key={item.id}
                                    className={[
                                        "hal-question-number",
                                        itemIndex ===
                                            index
                                            ? "is-active"
                                            : "",
                                        state.answers[
                                            item.id
                                        ]
                                            ? "is-answered"
                                            : "",
                                    ]
                                        .filter(
                                            Boolean
                                        )
                                        .join(" ")}
                                    onClick={() =>
                                        changeQuestion(
                                            itemIndex
                                        )
                                    }
                                >
                                    {itemIndex + 1}
                                </button>
                            )
                        )}
                    </div>
                </aside>

                <div className="hal-question-card">
                    <span className="hal-eyebrow">
                        Question {index + 1} of{" "}
                        {QUESTIONS.length}
                    </span>

                    <h3>
                        {question.question}
                    </h3>

                    <div className="hal-options">
                        {question.options.map(
                            (option) => (
                                <button
                                    type="button"
                                    key={option.id}
                                    disabled={
                                        disabled
                                    }
                                    aria-pressed={
                                        answer ===
                                        option.id
                                    }
                                    className={`hal-option ${answer ===
                                            option.id
                                            ? "is-selected"
                                            : ""
                                        }`}
                                    onClick={() =>
                                        update({
                                            answers: {
                                                ...state.answers,
                                                [question.id]:
                                                    option.id,
                                            },
                                        })
                                    }
                                >
                                    <span className="hal-option-letter">
                                        {option.id.toUpperCase()}
                                    </span>

                                    <span>
                                        {
                                            option.text
                                        }
                                    </span>

                                    {answer ===
                                        option.id && (
                                            <CheckCircle2
                                                size={20}
                                            />
                                        )}
                                </button>
                            )
                        )}
                    </div>

                    <div className="hal-question-navigation">
                        <ActionButton
                            variant="secondary"
                            disabled={index === 0}
                            onClick={() =>
                                changeQuestion(
                                    index - 1
                                )
                            }
                        >
                            <ArrowLeft size={16} />
                            Previous
                        </ActionButton>

                        <ActionButton
                            disabled={
                                index ===
                                QUESTIONS.length -
                                1
                            }
                            onClick={() =>
                                changeQuestion(
                                    index + 1
                                )
                            }
                        >
                            Next question
                            <ArrowRight size={16} />
                        </ActionButton>
                    </div>

                    {disabled ? (
                        <div className="hal-information">
                            <LockKeyhole size={18} />

                            <p>
                                This attempt is
                                read-only. View
                                the complete answer
                                review above the
                                laboratory.
                            </p>
                        </div>
                    ) : assemblyReady(state) ? (
                        <div className="hal-completion">
                            <CheckCircle2
                                size={24}
                            />

                            <div>
                                <strong>
                                    Ready to submit
                                </strong>

                                <p>
                                    All practical
                                    activities and
                                    questions are
                                    complete. Use
                                    the shared
                                    Submit
                                    Assessment
                                    button.
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="hal-information">
                            <CircleHelp size={18} />

                            <p>
                                Complete every
                                practical task and
                                answer all eight
                                questions before
                                submitting.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

/* ============================================================
   MAIN LABORATORY ENGINE
============================================================ */

export default function HardwareAssemblyLab({
    state,
    configuration = {},
    disabled = false,
    onChange,
}) {
    const [
        workspace,
        setWorkspace,
    ] = useState(() =>
        normalizeState(state)
    );

    const workspaceRef =
        useRef(workspace);

    const [
        selectedComponent,
        setSelectedComponent,
    ] = useState("motherboard");

    const [
        selectedCable,
        setSelectedCable,
    ] = useState(
        "motherboard_power"
    );

    const [
        selectedPeripheral,
        setSelectedPeripheral,
    ] = useState("monitor");

    const [
        reviewSection,
        setReviewSection,
    ] = useState("assessment");

    const [
        message,
        setMessage,
    ] = useState(null);

    const [
        showReset,
        setShowReset,
    ] = useState(false);

    const [
        checklistExpanded,
        setChecklistExpanded,
    ] = useState(false);

    useEffect(() => {
        const normalized =
            normalizeState(state);

        workspaceRef.current =
            normalized;

        setWorkspace(normalized);
    }, [state]);

    const readOnly =
        disabled ||
        typeof onChange !== "function";

    const activeSection = readOnly
        ? reviewSection
        : workspace.activeSection;

    const practicalTasks = useMemo(
        () => getPracticalTasks(workspace),
        [workspace]
    );

    const completedTasks =
        practicalTasks.filter(
            (task) => task.done
        ).length;

    const answeredQuestions =
        Object.keys(
            workspace.answers
        ).length;

    const totalActivities =
        practicalTasks.length +
        QUESTIONS.length;

    const completedActivities =
        completedTasks +
        answeredQuestions;

    const progress = Math.round(
        (completedActivities /
            totalActivities) *
        100
    );

    function notify(
        text,
        type = "info"
    ) {
        setMessage({
            text,
            type,
        });
    }

    function commit(nextState) {
        if (readOnly) {
            return false;
        }

        const previous =
            workspaceRef.current;

        const next =
            normalizeState(nextState);

        workspaceRef.current = next;

        setWorkspace(next);

        try {
            const accepted =
                onChange(next);

            if (accepted === false) {
                throw new Error(
                    "Workspace update rejected."
                );
            }

            return true;
        } catch (error) {
            workspaceRef.current =
                previous;

            setWorkspace(previous);

            notify(
                "Unable to update the workspace. Please try again.",
                "error"
            );

            console.error(error);

            return false;
        }
    }

    function update(patch) {
        return commit({
            ...workspaceRef.current,
            ...patch,
        });
    }

    function goTo(section) {
        setMessage(null);

        if (readOnly) {
            setReviewSection(section);
            return;
        }

        update({
            activeSection: section,
        });
    }

    function requireSafeAssembly(
        current
    ) {
        if (!safetyReady(current)) {
            notify(
                "Complete the safety preparation before working on the computer.",
                "error"
            );

            return false;
        }

        if (
            current.poweredOn ||
            current.mainsConnected
        ) {
            notify(
                "Switch off the computer and disconnect mains power before changing internal components or cables.",
                "error"
            );

            return false;
        }

        return true;
    }

    function installComponent(
        componentId,
        slotId
    ) {
        if (readOnly) return;

        const current =
            workspaceRef.current;

        const component =
            COMPONENT_MAP[componentId];

        if (!component) {
            notify(
                "Select a valid component first.",
                "error"
            );

            return;
        }

        if (
            !requireSafeAssembly(
                current
            )
        ) {
            return;
        }

        if (
            component.slot !== slotId
        ) {
            notify(
                `${component.shortName} does not belong in this installation location.`,
                "error"
            );

            return;
        }

        if (
            current.installed.includes(
                componentId
            )
        ) {
            notify(
                `${component.shortName} is already installed.`
            );

            return;
        }

        const missing =
            component.requires.filter(
                (id) =>
                    !current.installed.includes(
                        id
                    )
            );

        if (missing.length) {
            notify(
                `Install ${missing
                    .map(
                        (id) =>
                            COMPONENT_MAP[id]
                                .shortName
                    )
                    .join(", ")} first.`,
                "error"
            );

            return;
        }

        const installed = [
            ...current.installed,
            componentId,
        ];

        const success = update({
            installed,

            bootTestPassed: false,

            bootStatus: "off",
        });

        if (!success) return;

        notify(
            `${component.shortName} installed successfully.`,
            "success"
        );

        const next =
            COMPONENTS.find(
                (item) =>
                    !installed.includes(
                        item.id
                    ) &&
                    allIncluded(
                        installed,
                        item.requires
                    )
            );

        if (next) {
            setSelectedComponent(
                next.id
            );
        }
    }

    function removeComponent(
        componentId
    ) {
        if (readOnly) return;

        const current =
            workspaceRef.current;

        if (
            !requireSafeAssembly(
                current
            )
        ) {
            return;
        }

        if (
            !current.installed.includes(
                componentId
            )
        ) {
            return;
        }

        const dependent =
            COMPONENTS.find(
                (item) =>
                    current.installed.includes(
                        item.id
                    ) &&
                    item.requires.includes(
                        componentId
                    )
            );

        if (dependent) {
            notify(
                `Remove ${dependent.shortName} before removing this component.`,
                "error"
            );

            return;
        }

        const connectedCable =
            CABLES.find(
                (item) =>
                    current.connectedCables.includes(
                        item.id
                    ) &&
                    item.requires.includes(
                        componentId
                    )
            );

        if (connectedCable) {
            notify(
                `Disconnect ${connectedCable.name} before removing this component.`,
                "error"
            );

            return;
        }

        const success = update({
            installed:
                current.installed.filter(
                    (id) =>
                        id !== componentId
                ),

            bootTestPassed: false,

            bootStatus: "off",
        });

        if (success) {
            notify(
                `${COMPONENT_MAP[componentId].shortName} removed.`,
                "success"
            );
        }
    }

    function connectCable(
        cableId,
        portId
    ) {
        if (readOnly) return;

        const current =
            workspaceRef.current;

        const cable =
            CABLE_MAP[cableId];

        if (!cable) {
            notify(
                "Select a cable first.",
                "error"
            );

            return;
        }

        if (
            !requireSafeAssembly(
                current
            )
        ) {
            return;
        }

        if (
            cable.port !== portId
        ) {
            notify(
                "Incorrect connector. Check the cable's connection destination.",
                "error"
            );

            return;
        }

        if (
            !allIncluded(
                current.installed,
                cable.requires
            )
        ) {
            notify(
                "Install the required hardware before connecting this cable.",
                "error"
            );

            return;
        }

        if (
            current.connectedCables.includes(
                cableId
            )
        ) {
            notify(
                "This cable is already connected."
            );

            return;
        }

        const connectedCables = [
            ...current.connectedCables,
            cableId,
        ];

        const success = update({
            connectedCables,

            bootTestPassed: false,

            bootStatus: "off",
        });

        if (!success) return;

        notify(
            `${cable.name} connected successfully.`,
            "success"
        );

        const next = CABLES.find(
            (item) =>
                !connectedCables.includes(
                    item.id
                )
        );

        if (next) {
            setSelectedCable(
                next.id
            );
        }
    }

    function disconnectCable(
        cableId
    ) {
        if (readOnly) return;

        const current =
            workspaceRef.current;

        if (
            !requireSafeAssembly(
                current
            )
        ) {
            return;
        }

        const success = update({
            connectedCables:
                current.connectedCables.filter(
                    (id) =>
                        id !== cableId
                ),

            bootTestPassed: false,

            bootStatus: "off",
        });

        if (success) {
            notify(
                "Cable disconnected.",
                "success"
            );
        }
    }

    function connectPeripheral(
        peripheralId,
        portId
    ) {
        if (readOnly) return;

        const current =
            workspaceRef.current;

        const peripheral =
            PERIPHERAL_MAP[
            peripheralId
            ];

        if (!peripheral) {
            notify(
                "Select an external device first.",
                "error"
            );

            return;
        }

        if (
            !requireSafeAssembly(
                current
            )
        ) {
            return;
        }

        if (
            !current.installed.includes(
                "motherboard"
            )
        ) {
            notify(
                "Install the motherboard first.",
                "error"
            );

            return;
        }

        if (
            peripheral.port !== portId
        ) {
            notify(
                "Incorrect port. Select the matching connection.",
                "error"
            );

            return;
        }

        if (
            current.connectedPeripherals.includes(
                peripheralId
            )
        ) {
            return;
        }

        const connectedPeripherals =
            [
                ...current.connectedPeripherals,
                peripheralId,
            ];

        const success = update({
            connectedPeripherals,

            bootTestPassed: false,

            bootStatus: "off",
        });

        if (!success) return;

        notify(
            `${peripheral.name} connected successfully.`,
            "success"
        );

        const next =
            PERIPHERALS.find(
                (item) =>
                    !connectedPeripherals.includes(
                        item.id
                    )
            );

        if (next) {
            setSelectedPeripheral(
                next.id
            );
        }
    }

    function disconnectPeripheral(
        peripheralId
    ) {
        if (readOnly) return;

        const current =
            workspaceRef.current;

        if (
            !requireSafeAssembly(
                current
            )
        ) {
            return;
        }

        const success = update({
            connectedPeripherals:
                current.connectedPeripherals.filter(
                    (id) =>
                        id !== peripheralId
                ),

            bootTestPassed: false,

            bootStatus: "off",
        });

        if (success) {
            notify(
                "External device disconnected.",
                "success"
            );
        }
    }

    function toggleMains() {
        if (readOnly) return;

        const current =
            workspaceRef.current;

        if (
            current.mainsConnected
        ) {
            if (current.poweredOn) {
                notify(
                    "Power off the computer before disconnecting mains power.",
                    "error"
                );

                return;
            }

            update({
                mainsConnected: false,

                bootStatus: "off",
            });

            return;
        }

        if (
            !safetyReady(current) ||
            !assemblyComplete(current) ||
            !cablesComplete(current)
        ) {
            notify(
                "Complete the internal assembly and cable connections before connecting mains power.",
                "error"
            );

            return;
        }

        const success = update({
            mainsConnected: true,

            bootStatus: "off",
        });

        if (success) {
            notify(
                "Mains power connected. You can now test the computer.",
                "success"
            );
        }
    }

    function togglePower() {
        if (readOnly) return;

        const current =
            workspaceRef.current;

        if (current.poweredOn) {
            update({
                poweredOn: false,

                bootStatus: "off",
            });

            return;
        }

        if (
            !current.mainsConnected
        ) {
            notify(
                "Connect mains power before switching on the computer.",
                "error"
            );

            return;
        }

        const diagnostics =
            getDiagnostics(current);

        const passed =
            diagnostics.every(
                (item) => item.passed
            );

        if (!passed) {
            update({
                poweredOn: false,

                bootStatus: "failed",

                bootTestPassed: false,
            });

            notify(
                "Startup check failed. Inspect the diagnostic checklist.",
                "error"
            );

            return;
        }

        const success = update({
            poweredOn: true,

            bootStatus: "passed",

            bootTestPassed: true,
        });

        if (success) {
            notify(
                "POST successful! Your assembled computer is ready.",
                "success"
            );
        }
    }

    function resetLaboratory() {
        if (readOnly) return;

        const success = commit(
            normalizeState({})
        );

        if (!success) return;

        setSelectedComponent(
            "motherboard"
        );

        setSelectedCable(
            "motherboard_power"
        );

        setSelectedPeripheral(
            "monitor"
        );

        setShowReset(false);

        notify(
            "The laboratory has been reset.",
            "success"
        );
    }

    function sectionDone(sectionId) {
        switch (sectionId) {
            case "prepare":
                return safetyReady(
                    workspace
                );

            case "assemble":
                return assemblyComplete(
                    workspace
                );

            case "cables":
                return cablesComplete(
                    workspace
                );

            case "peripherals":
                return peripheralsComplete(
                    workspace
                );

            case "test":
                return workspace.bootTestPassed;

            case "assessment":
                return assessmentComplete(
                    workspace
                );

            default:
                return false;
        }
    }

    return (
        <div className="hal-lab">
            {/* LABORATORY HEADER */}

            <header className="hal-header">
                <div className="hal-header-main">
                    <div className="hal-brand-icon">
                        <img src="/branding/logofirst.JPG" alt="First Tech Academy" />
                    </div>

                    <div>
                        <span className="hal-eyebrow">
                            FIRST TECH ACADEMY · HARDWARE LABORATORY
                        </span>

                        <small className="fta7-motto">Education. simplified.</small>
                        <h1>
                            {configuration.title ||
                                "Desktop Computer Assembly Laboratory"}
                        </h1>

                        <p>
                            {configuration.description ||
                                "Build a desktop computer from its individual components and test the completed system."}
                        </p>
                    </div>
                </div>

                <div className="hal-header-actions">
                    {readOnly ? (
                        <span className="hal-small-badge">
                            <LockKeyhole size={15} />
                            Review mode
                        </span>
                    ) : (
                        <ActionButton
                            variant="secondary"
                            onClick={() =>
                                setShowReset(true)
                            }
                        >
                            <RotateCcw size={16} />
                            Reset
                        </ActionButton>
                    )}
                </div>
            </header>

            {/* PROGRESS */}

            <div className="hal-progress-panel">
                <div className="hal-progress-top">
                    <div>
                        <strong>
                            Laboratory progress
                        </strong>

                        <span>
                            {completedActivities}/
                            {totalActivities}{" "}
                            activities completed
                        </span>
                    </div>

                    <strong className="hal-progress-value">
                        {progress}%
                    </strong>
                </div>

                <div
                    className="hal-progress-track"
                    role="progressbar"
                    aria-label="Laboratory progress"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progress}
                >
                    <div
                        style={{
                            width: `${progress}%`,
                        }}
                    />
                </div>

                <div className="hal-progress-stats">
                    <span>
                        Components:{" "}
                        {workspace.installed.length}
                        /{COMPONENTS.length}
                    </span>

                    <span>
                        Cables:{" "}
                        {
                            workspace
                                .connectedCables
                                .length
                        }
                        /{CABLES.length}
                    </span>

                    <span>
                        Questions:{" "}
                        {answeredQuestions}/
                        {QUESTIONS.length}
                    </span>
                </div>
            </div>

            {/* ACTIVITY NAVIGATION */}

            <nav
                className="hal-tabs"
                aria-label="Assembly activities"
            >
                {SECTIONS.map(
                    (section, index) => {
                        const Icon =
                            section.icon;

                        const done =
                            sectionDone(
                                section.id
                            );

                        return (
                            <button
                                type="button"
                                key={section.id}
                                aria-current={
                                    activeSection ===
                                        section.id
                                        ? "step"
                                        : undefined
                                }
                                className={`hal-tab ${activeSection ===
                                        section.id
                                        ? "is-active"
                                        : ""
                                    }`}
                                onClick={() =>
                                    goTo(section.id)
                                }
                            >
                                <span className="hal-tab-icon">
                                    <Icon size={19} />
                                </span>

                                <span className="hal-tab-text">
                                    <small>
                                        Activity{" "}
                                        {index + 1}
                                    </small>

                                    <strong>
                                        {
                                            section.label
                                        }
                                    </strong>
                                </span>

                                {done && (
                                    <CheckCircle2
                                        size={16}
                                        className="hal-success"
                                    />
                                )}
                            </button>
                        );
                    }
                )}
            </nav>

            {/* FEEDBACK MESSAGE */}

            {message && (
                <div
                    role={
                        message.type === "error"
                            ? "alert"
                            : "status"
                    }
                    className={`hal-message hal-message-${message.type}`}
                >
                    {message.type ===
                        "success" ? (
                        <CheckCircle2 size={20} />
                    ) : (
                        <AlertCircle size={20} />
                    )}

                    <span>{message.text}</span>

                    <button
                        type="button"
                        aria-label="Dismiss message"
                        onClick={() =>
                            setMessage(null)
                        }
                    >
                        <X size={18} />
                    </button>
                </div>
            )}

            {/* ACTIVE ACTIVITY */}

            {activeSection ===
                "prepare" && (
                    <Preparation
                        state={workspace}
                        disabled={readOnly}
                        update={update}
                        onNext={() =>
                            goTo("assemble")
                        }
                    />
                )}

            {activeSection ===
                "assemble" && (
                    <AssemblyActivity
                        state={workspace}
                        disabled={readOnly}
                        selected={
                            selectedComponent
                        }
                        setSelected={
                            setSelectedComponent
                        }
                        onInstall={
                            installComponent
                        }
                        onRemove={
                            removeComponent
                        }
                        onNext={() =>
                            goTo("cables")
                        }
                    />
                )}

            {activeSection ===
                "cables" && (
                    <CableActivity
                        state={workspace}
                        disabled={readOnly}
                        selectedCable={
                            selectedCable
                        }
                        setSelectedCable={
                            setSelectedCable
                        }
                        onConnect={
                            connectCable
                        }
                        onDisconnect={
                            disconnectCable
                        }
                        onNext={() =>
                            goTo("peripherals")
                        }
                    />
                )}

            {activeSection ===
                "peripherals" && (
                    <PeripheralActivity
                        state={workspace}
                        disabled={readOnly}
                        selected={
                            selectedPeripheral
                        }
                        setSelected={
                            setSelectedPeripheral
                        }
                        onConnect={
                            connectPeripheral
                        }
                        onDisconnect={
                            disconnectPeripheral
                        }
                        onNext={() =>
                            goTo("test")
                        }
                    />
                )}

            {activeSection ===
                "test" && (
                    <PowerTest
                        state={workspace}
                        disabled={readOnly}
                        onMains={toggleMains}
                        onPower={togglePower}
                        onNext={() =>
                            goTo("assessment")
                        }
                    />
                )}

            {activeSection ===
                "assessment" && (
                    <Assessment
                        state={workspace}
                        disabled={readOnly}
                        update={update}
                    />
                )}

            {/* PRACTICAL CHECKLIST */}

            <section className="hal-panel hal-checklist">
                <button
                    type="button"
                    className="hal-checklist-toggle"
                    aria-expanded={
                        checklistExpanded
                    }
                    onClick={() =>
                        setChecklistExpanded(
                            (previous) =>
                                !previous
                        )
                    }
                >
                    <div>
                        <CheckCircle2 size={22} />

                        <div>
                            <strong>
                                Practical checklist
                            </strong>

                            <span>
                                {completedTasks}/
                                {
                                    practicalTasks.length
                                }{" "}
                                tasks completed
                            </span>
                        </div>
                    </div>

                    <span>
                        {checklistExpanded
                            ? "Hide"
                            : "View"}
                    </span>
                </button>

                {checklistExpanded && (
                    <div className="hal-checklist-grid">
                        {practicalTasks.map(
                            (task) => (
                                <div
                                    key={task.id}
                                    className="hal-check-row"
                                >
                                    <StatusMark
                                        done={
                                            task.done
                                        }
                                    />

                                    <span>
                                        {task.label}
                                    </span>
                                </div>
                            )
                        )}
                    </div>
                )}
            </section>

            {/* COMPLETION STATUS */}

            {assemblyReady(workspace) && (
                <div className="hal-completion hal-final-completion">
                    <CheckCircle2 size={30} />

                    <div>
                        <strong>
                            {readOnly
                                ? "Laboratory completed"
                                : "All activities completed"}
                        </strong>

                        <p>
                            {readOnly
                                ? "This completed attempt is available for review."
                                : "Your computer assembly and assessment are ready for submission."}
                        </p>
                    </div>
                </div>
            )}

            {/* RESET CONFIRMATION */}

            {showReset && !readOnly && (
                <div
                    className="hal-modal-backdrop"
                    onClick={() =>
                        setShowReset(false)
                    }
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-label="Reset laboratory"
                        className="hal-modal"
                        onClick={(event) =>
                            event.stopPropagation()
                        }
                    >
                        <div className="hal-heading-icon">
                            <RotateCcw size={27} />
                        </div>

                        <h2>
                            Reset this laboratory?
                        </h2>

                        <p>
                            This will remove the
                            components, cables,
                            practical progress and
                            answers from your
                            current attempt.
                            Previous submitted
                            attempts will not be
                            affected.
                        </p>

                        <div className="hal-modal-actions">
                            <ActionButton
                                variant="secondary"
                                onClick={() =>
                                    setShowReset(
                                        false
                                    )
                                }
                            >
                                Cancel
                            </ActionButton>

                            <ActionButton
                                variant="danger"
                                onClick={
                                    resetLaboratory
                                }
                            >
                                Reset laboratory
                            </ActionButton>
                        </div>
                    </section>
                </div>
            )}
        </div>
    );
}
