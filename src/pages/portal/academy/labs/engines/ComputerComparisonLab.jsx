
import React, { useMemo, useState } from "react";

import {
    Monitor,
    Laptop,
    Mouse,
    Keyboard,
    Power,
    Plug,
    BatteryCharging,
    Battery,
    CheckCircle2,
    Circle,
    ArrowRight,
    ArrowLeft,
    RotateCcw,
    BookOpen,
    GraduationCap,
    Building2,
    BriefcaseBusiness,
    Home,
    Check,
    X,
    Info,
    Cable,
    Cpu,
    ChevronRight,
    Maximize2,
    Minimize2,
    AlertCircle,
    Trophy,
    Layers,
    Lightbulb,
    ClipboardCheck,
    Settings,
} from "lucide-react";

import "./ComputerComparisonLab.css";

/* ============================================================
   LESSON 4
   DESKTOP AND LAPTOP COMPUTERS

   ENGINE: computer_comparison

   This engine handles:
   1. Desktop and laptop exploration
   2. Desktop workstation setup
   3. Laptop operation
   4. Computer comparison
   5. Practical assessment

   Session persistence and submission are handled by StudentLabPage.
============================================================ */

const SECTIONS = [
    {
        id: "explore",
        title: "Explore",
        description: "Inspect both computers",
        icon: Monitor,
    },
    {
        id: "desktop",
        title: "Desktop Setup",
        description: "Connect a workstation",
        icon: Cable,
    },
    {
        id: "laptop",
        title: "Laptop Operation",
        description: "Operate a laptop",
        icon: Laptop,
    },
    {
        id: "compare",
        title: "Compare",
        description: "Discover the differences",
        icon: Layers,
    },
    {
        id: "assessment",
        title: "Assessment",
        description: "Test your understanding",
        icon: ClipboardCheck,
    },
];

const DESKTOP_PARTS = [
    {
        id: "monitor",
        name: "Monitor",
        icon: Monitor,
        description:
            "The monitor displays information, pictures and the results of computer activities.",
        difference:
            "A desktop usually uses a separate monitor connected to the system unit.",
    },
    {
        id: "system_unit",
        name: "System Unit",
        icon: Cpu,
        description:
            "The system unit contains the main components that make the desktop computer work.",
        difference:
            "A desktop usually has a separate system unit, unlike a laptop whose main components are built into its body.",
    },
    {
        id: "keyboard",
        name: "Keyboard",
        icon: Keyboard,
        description:
            "The keyboard is used to enter letters, numbers and commands.",
        difference:
            "A desktop normally uses a separate keyboard.",
    },
    {
        id: "mouse",
        name: "Mouse",
        icon: Mouse,
        description:
            "The mouse helps the user point, select and interact with items on the screen.",
        difference:
            "A desktop normally uses an external mouse.",
    },
    {
        id: "power",
        name: "Power Supply",
        icon: Plug,
        description:
            "The desktop requires electricity from an external power source to operate.",
        difference:
            "A typical desktop does not have a built-in battery for portable operation.",
    },
];

const LAPTOP_PARTS = [
    {
        id: "screen",
        name: "Built-in Screen",
        icon: Monitor,
        description:
            "The laptop screen displays information and is attached to the computer through a hinge.",
        difference:
            "The screen is built into the laptop, making it easier to carry.",
    },
    {
        id: "keyboard",
        name: "Built-in Keyboard",
        icon: Keyboard,
        description:
            "The laptop keyboard allows the user to type letters, numbers and commands.",
        difference:
            "The keyboard is built into the laptop body.",
    },
    {
        id: "touchpad",
        name: "Touchpad",
        icon: Mouse,
        description:
            "The touchpad allows the user to control the pointer using a finger.",
        difference:
            "A laptop can be operated without connecting an external mouse.",
    },
    {
        id: "battery",
        name: "Battery",
        icon: Battery,
        description:
            "The battery stores electrical energy so the laptop can operate without being connected to a charger.",
        difference:
            "A laptop can work away from an electrical socket while its battery has sufficient charge.",
    },
    {
        id: "charger",
        name: "Charger",
        icon: BatteryCharging,
        description:
            "The charger supplies electricity to the laptop and charges its battery.",
        difference:
            "The charger can be disconnected while a charged laptop continues working.",
    },
];

const DESKTOP_CONNECTIONS = [
    {
        id: "monitor",
        name: "Monitor Connection",
        cable: "Display cable",
        icon: Monitor,
        description:
            "Connect the monitor to the system unit so information can be displayed.",
    },
    {
        id: "keyboard",
        name: "Keyboard Connection",
        cable: "Keyboard cable",
        icon: Keyboard,
        description:
            "Connect the keyboard so the computer can receive typed input.",
    },
    {
        id: "mouse",
        name: "Mouse Connection",
        cable: "Mouse cable",
        icon: Mouse,
        description:
            "Connect the mouse so the user can control the pointer.",
    },
    {
        id: "power",
        name: "Power Connection",
        cable: "Power cable",
        icon: Plug,
        description:
            "Connect the workstation to its simulated electrical power source.",
    },
];

const COMPARISONS = [
    {
        id: "portability",
        title: "Portability",
        question:
            "Which computer is generally easier to carry from one place to another?",
        options: [
            { id: "desktop", label: "Desktop" },
            { id: "laptop", label: "Laptop" },
        ],
        answer: "laptop",
        explanation:
            "A laptop combines its screen, keyboard, touchpad and battery in a portable body.",
    },
    {
        id: "battery",
        title: "Battery Operation",
        question:
            "Which computer normally has a built-in battery for portable operation?",
        options: [
            { id: "desktop", label: "Desktop" },
            { id: "laptop", label: "Laptop" },
        ],
        answer: "laptop",
        explanation:
            "A laptop can operate using its internal battery when it is disconnected from its charger.",
    },
    {
        id: "components",
        title: "Separate Components",
        question:
            "Which computer usually has a separate monitor, keyboard and system unit?",
        options: [
            { id: "desktop", label: "Desktop" },
            { id: "laptop", label: "Laptop" },
        ],
        answer: "desktop",
        explanation:
            "A conventional desktop workstation uses separate external components.",
    },
    {
        id: "touchpad",
        title: "Built-in Touchpad",
        question:
            "Which computer usually includes a built-in touchpad?",
        options: [
            { id: "desktop", label: "Desktop" },
            { id: "laptop", label: "Laptop" },
        ],
        answer: "laptop",
        explanation:
            "A laptop has a touchpad built into its body for controlling the pointer.",
    },
    {
        id: "workspace",
        title: "Workspace",
        question:
            "Which computer generally requires more permanent desk space?",
        options: [
            { id: "desktop", label: "Desktop" },
            { id: "laptop", label: "Laptop" },
        ],
        answer: "desktop",
        explanation:
            "A desktop usually needs space for its monitor, system unit, keyboard and mouse.",
    },
    {
        id: "applications",
        title: "Computer Applications",
        question:
            "Which computer can be used to type documents, study and browse the internet?",
        options: [
            { id: "desktop", label: "Desktop only" },
            { id: "laptop", label: "Laptop only" },
            { id: "both", label: "Both computers" },
        ],
        answer: "both",
        explanation:
            "Both desktop and laptop computers can perform many of the same everyday tasks.",
    },
];

const ASSESSMENT = [
    {
        id: "scenario_1",
        title: "A Travelling Student",
        icon: GraduationCap,
        description:
            "A student travels between home and school every day and needs a computer that is easy to carry.",
        question: "Which computer is more suitable?",
        options: [
            { id: "desktop", label: "Desktop computer" },
            { id: "laptop", label: "Laptop computer" },
        ],
        answer: "laptop",
    },
    {
        id: "scenario_2",
        title: "A Permanent School Laboratory",
        icon: Building2,
        description:
            "A school wants conventional computer workstations that will remain on desks in its laboratory.",
        question:
            "Which computer is generally suitable for this permanent setup?",
        options: [
            { id: "desktop", label: "Desktop computer" },
            { id: "laptop", label: "Laptop computer" },
        ],
        answer: "desktop",
    },
    {
        id: "scenario_3",
        title: "Working During a Power Interruption",
        icon: BatteryCharging,
        description:
            "Electricity is interrupted. One computer has a charged internal battery. The other has no backup power.",
        question: "Which computer can continue working?",
        options: [
            { id: "desktop", label: "Desktop without backup power" },
            { id: "laptop", label: "Laptop with charged battery" },
        ],
        answer: "laptop",
    },
    {
        id: "scenario_4",
        title: "Typing Without an External Keyboard",
        icon: Keyboard,
        description:
            "A user wants to type a document without connecting a separate keyboard.",
        question:
            "Which conventional computer already has a keyboard built into its body?",
        options: [
            { id: "desktop", label: "Desktop computer" },
            { id: "laptop", label: "Laptop computer" },
        ],
        answer: "laptop",
    },
    {
        id: "scenario_5",
        title: "Completing School Assignments",
        icon: BookOpen,
        description:
            "A student needs to type assignments, calculate answers and read educational materials.",
        question: "Which computer can perform these activities?",
        options: [
            { id: "desktop", label: "Desktop only" },
            { id: "laptop", label: "Laptop only" },
            { id: "both", label: "Both desktop and laptop" },
        ],
        answer: "both",
    },
    {
        id: "scenario_6",
        title: "Recognising a Workstation",
        icon: Monitor,
        description:
            "A computer has a separate monitor, system unit, keyboard and mouse.",
        question: "What type of computer is this?",
        options: [
            { id: "desktop", label: "Desktop computer" },
            { id: "laptop", label: "Laptop computer" },
        ],
        answer: "desktop",
    },
];

/* ============================================================
   INITIAL WORKSPACE
============================================================ */

export const EMPTY_COMPARISON = {
    activeSection: "explore",

    selectedDevice: "desktop",

    selectedPart: "",

    inspectedParts: [],

    desktop: {
        connections: {
            monitor: false,
            keyboard: false,
            mouse: false,
            power: false,
        },

        poweredOn: false,

        setupCompleted: false,

        startedSuccessfully: false,
    },

    laptop: {
        lidOpen: false,

        chargerConnected: false,

        poweredOn: false,

        batteryLevel: 80,

        openedLid: false,

        connectedCharger: false,

        startedSuccessfully: false,

        demonstratedBattery: false,

        completed: false,
    },

    comparisons: {},

    assessment: {},

    comparisonIndex: 0,

    assessmentIndex: 0,
};

const objectOrEmpty = (value) =>
    value &&
        typeof value === "object" &&
        !Array.isArray(value)
        ? value
        : {};

const clampIndex = (value, length) => {
    const number = Number(value);

    if (!Number.isInteger(number)) return 0;

    return Math.max(0, Math.min(length - 1, number));
};

function validAnswers(source, questions) {
    const answers = objectOrEmpty(source);

    return Object.fromEntries(
        questions
            .filter((question) =>
                question.options.some(
                    (option) =>
                        option.id === answers[question.id]
                )
            )
            .map((question) => [
                question.id,
                answers[question.id],
            ])
    );
}

function normalizeState(value) {
    const source = objectOrEmpty(value);

    const desktop = objectOrEmpty(source.desktop);

    const laptop = objectOrEmpty(source.laptop);

    const connections = objectOrEmpty(
        desktop.connections
    );

    const inspected = Array.isArray(
        source.inspectedParts
    )
        ? source.inspectedParts
        : [];

    const validPartIds = [
        ...DESKTOP_PARTS.map(
            (part) => `desktop:${part.id}`
        ),
        ...LAPTOP_PARTS.map(
            (part) => `laptop:${part.id}`
        ),
    ];

    const normalizedConnections =
        Object.fromEntries(
            DESKTOP_CONNECTIONS.map(
                ({ id }) => [
                    id,
                    connections[id] === true,
                ]
            )
        );

    const allConnected = Object.values(
        normalizedConnections
    ).every(Boolean);

    const batteryLevel =
        typeof laptop.batteryLevel === "number" &&
            Number.isFinite(laptop.batteryLevel)
            ? Math.max(
                0,
                Math.min(100, laptop.batteryLevel)
            )
            : 80;

    const selectedDevice =
        source.selectedDevice === "laptop"
            ? "laptop"
            : "desktop";

    const parts =
        selectedDevice === "desktop"
            ? DESKTOP_PARTS
            : LAPTOP_PARTS;

    return {
        ...EMPTY_COMPARISON,

        ...source,

        activeSection: SECTIONS.some(
            (section) =>
                section.id === source.activeSection
        )
            ? source.activeSection
            : "explore",

        selectedDevice,

        selectedPart: parts.some(
            (part) =>
                part.id === source.selectedPart
        )
            ? source.selectedPart
            : "",

        inspectedParts: [
            ...new Set(
                inspected.filter((id) =>
                    validPartIds.includes(id)
                )
            ),
        ],

        desktop: {
            ...EMPTY_COMPARISON.desktop,

            ...desktop,

            connections: normalizedConnections,

            poweredOn:
                desktop.poweredOn === true &&
                allConnected,

            setupCompleted:
                desktop.setupCompleted === true,

            startedSuccessfully:
                desktop.startedSuccessfully === true,
        },

        laptop: {
            ...EMPTY_COMPARISON.laptop,

            ...laptop,

            batteryLevel,

            lidOpen: laptop.lidOpen === true,

            chargerConnected:
                laptop.chargerConnected === true,

            poweredOn:
                laptop.poweredOn === true &&
                laptop.lidOpen === true &&
                (
                    batteryLevel > 0 ||
                    laptop.chargerConnected === true
                ),

            openedLid:
                laptop.openedLid === true,

            connectedCharger:
                laptop.connectedCharger === true,

            startedSuccessfully:
                laptop.startedSuccessfully === true,

            demonstratedBattery:
                laptop.demonstratedBattery === true,

            completed:
                laptop.completed === true,
        },

        comparisons: validAnswers(
            source.comparisons,
            COMPARISONS
        ),

        assessment: validAnswers(
            source.assessment,
            ASSESSMENT
        ),

        comparisonIndex: clampIndex(
            source.comparisonIndex,
            COMPARISONS.length
        ),

        assessmentIndex: clampIndex(
            source.assessmentIndex,
            ASSESSMENT.length
        ),
    };
}

/* ============================================================
   COMPLETION AND PROGRESS
============================================================ */

function getProgress(state) {
    const workspace = normalizeState(state);

    const explored =
        workspace.inspectedParts.length;

    const desktopComplete =
        workspace.desktop.setupCompleted &&
        workspace.desktop.startedSuccessfully;

    const laptopComplete =
        workspace.laptop.openedLid &&
        workspace.laptop.connectedCharger &&
        workspace.laptop.startedSuccessfully &&
        workspace.laptop.demonstratedBattery &&
        workspace.laptop.completed;

    const compared =
        Object.keys(workspace.comparisons).length;

    const assessed =
        Object.keys(workspace.assessment).length;

    const total =
        DESKTOP_PARTS.length +
        LAPTOP_PARTS.length +
        2 +
        COMPARISONS.length +
        ASSESSMENT.length;

    const completed =
        explored +
        Number(desktopComplete) +
        Number(laptopComplete) +
        compared +
        assessed;

    return {
        explored,

        desktopComplete,

        laptopComplete,

        compared,

        assessed,

        total,

        completed,

        percentage: Math.round(
            (completed / total) * 100
        ),

        ready:
            explored ===
            DESKTOP_PARTS.length +
            LAPTOP_PARTS.length &&
            desktopComplete &&
            laptopComplete &&
            compared === COMPARISONS.length &&
            assessed === ASSESSMENT.length,
    };
}

export function comparisonReady(state) {
    return getProgress(state).ready;
}

/* ============================================================
   COMMON UI
============================================================ */

function ActionButton({
    children,
    onClick,
    disabled = false,
    variant = "primary",
    className = "",
}) {
    return (
        <button
            type="button"
            className={
                `cc-button cc-button--${variant} ${className}`
            }
            disabled={disabled}
            onClick={onClick}
        >
            {children}
        </button>
    );
}

function ProgressBar({ value }) {
    return (
        <div
            className="cc-progress-track"
            role="progressbar"
            aria-valuenow={value}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Laboratory progress"
        >
            <div
                className="cc-progress-fill"
                style={{
                    width: `${value}%`,
                }}
            />
        </div>
    );
}

function Feedback({
    children,
    type = "info",
}) {
    const Icon =
        type === "success"
            ? CheckCircle2
            : type === "warning"
                ? AlertCircle
                : Info;

    return (
        <div
            className={`cc-feedback cc-feedback--${type}`}
            role="status"
        >
            <Icon size={19} />

            <div>{children}</div>
        </div>
    );
}

function SectionHeading({
    number,
    title,
    description,
}) {
    return (
        <div className="cc-section-heading">
            <span className="cc-eyebrow">
                ACTIVITY {number}
            </span>

            <h2>{title}</h2>

            <p>{description}</p>
        </div>
    );
}

function Task({
    complete,
    children,
}) {
    return (
        <div
            className={
                `cc-task ${complete
                    ? "cc-task--complete"
                    : ""
                }`
            }
        >
            {complete ? (
                <CheckCircle2 size={19} />
            ) : (
                <Circle size={19} />
            )}

            <span>{children}</span>
        </div>
    );
}

/* ============================================================
   ACCESSIBLE SVG COMPONENT HOTSPOT
============================================================ */

function Hotspot({
    label,
    onClick,
    selected = false,
    children,
}) {
    return (
        <g
            role="button"
            tabIndex={0}
            aria-label={label}
            aria-pressed={selected}
            className={
                `cc-hotspot ${selected
                    ? "cc-hotspot--selected"
                    : ""
                }`
            }
            onClick={onClick}
            onKeyDown={(event) => {
                if (
                    event.key === "Enter" ||
                    event.key === " "
                ) {
                    event.preventDefault();

                    onClick?.();
                }
            }}
        >
            <title>{label}</title>

            {children}
        </g>
    );
}

/* ============================================================
   DESKTOP COMPUTER ILLUSTRATION
============================================================ */

function DesktopModel({
    desktop,
    selectedPart,
    onInspect,
    onPower,
    interactivePower = false,
    disabled = false,
}) {
    const connected =
        desktop.connections;

    const powered =
        desktop.poweredOn;

    const select = (id) =>
        onInspect?.(id);

    const cableColor = (id) =>
        connected[id]
            ? "#22c55e"
            : "#64748b";

    return (
        <svg
            viewBox="0 0 760 490"
            className="cc-computer-svg"
            aria-label="Interactive desktop computer workstation"
        >
            <defs>
                <linearGradient
                    id="ccDesktopWall"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                >
                    <stop
                        offset="0%"
                        stopColor="#172c48"
                    />

                    <stop
                        offset="100%"
                        stopColor="#0b1220"
                    />
                </linearGradient>

                <linearGradient
                    id="ccDesktopMetal"
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="1"
                >
                    <stop
                        offset="0%"
                        stopColor="#64748b"
                    />

                    <stop
                        offset="100%"
                        stopColor="#1e293b"
                    />
                </linearGradient>

                <linearGradient
                    id="ccDesktopScreen"
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="1"
                >
                    <stop
                        offset="0%"
                        stopColor="#0369a1"
                    />

                    <stop
                        offset="100%"
                        stopColor="#172554"
                    />
                </linearGradient>
            </defs>

            {/* Laboratory background */}

            <rect
                width="760"
                height="490"
                rx="20"
                fill="url(#ccDesktopWall)"
            />

            {Array.from({
                length: 9,
            }).map((_, index) => (
                <path
                    key={index}
                    d={`M${index * 100} 0 V490`}
                    stroke="#ffffff"
                    strokeOpacity=".025"
                />
            ))}

            <text
                x="32"
                y="40"
                fill="#94a3b8"
                fontSize="12"
                letterSpacing="3"
            >
                DESKTOP WORKSTATION
            </text>

            {/* Desk */}

            <path
                d="M35 357 H710 L752 420 H8 Z"
                fill="#334155"
            />

            <path
                d="M8 420 H752 V438 H8 Z"
                fill="#1e293b"
            />

            <path
                d="M40 438 V490 M720 438 V490"
                stroke="#334155"
                strokeWidth="20"
            />

            {/* Connection cables */}

            <g
                fill="none"
                strokeWidth="4"
                strokeLinecap="round"
            >
                <path
                    d="M429 227 H467 V303 H516"
                    stroke={cableColor("monitor")}
                    strokeDasharray={
                        connected.monitor
                            ? undefined
                            : "7 7"
                    }
                />

                <path
                    d="M317 380 V344 H487 V325 H516"
                    stroke={cableColor("keyboard")}
                    strokeDasharray={
                        connected.keyboard
                            ? undefined
                            : "7 7"
                    }
                />

                <path
                    d="M444 384 V357 H496 V339 H516"
                    stroke={cableColor("mouse")}
                    strokeDasharray={
                        connected.mouse
                            ? undefined
                            : "7 7"
                    }
                />

                <path
                    d="M665 318 H700 V170"
                    stroke={cableColor("power")}
                    strokeDasharray={
                        connected.power
                            ? undefined
                            : "7 7"
                    }
                />
            </g>

            {/* Monitor */}

            <Hotspot
                label="Inspect desktop monitor"
                selected={
                    selectedPart === "monitor"
                }
                onClick={() => select("monitor")}
            >
                <rect
                    x="65"
                    y="65"
                    width="365"
                    height="246"
                    rx="13"
                    fill="#0f172a"
                    stroke={
                        selectedPart === "monitor"
                            ? "#38bdf8"
                            : "#64748b"
                    }
                    strokeWidth="3"
                />

                <rect
                    x="77"
                    y="77"
                    width="341"
                    height="213"
                    rx="5"
                    fill={
                        powered
                            ? "url(#ccDesktopScreen)"
                            : "#020617"
                    }
                />

                <rect
                    x="229"
                    y="311"
                    width="37"
                    height="39"
                    fill="url(#ccDesktopMetal)"
                />

                <rect
                    x="177"
                    y="348"
                    width="140"
                    height="13"
                    rx="5"
                    fill="#64748b"
                />

                <circle
                    cx="405"
                    cy="300"
                    r="4"
                    fill={
                        powered
                            ? "#4ade80"
                            : "#475569"
                    }
                />

                {powered ? (
                    <g>
                        <rect
                            x="125"
                            y="125"
                            width="246"
                            height="108"
                            rx="9"
                            fill="#0c4a6e"
                            stroke="#38bdf8"
                        />

                        <circle
                            cx="248"
                            cy="151"
                            r="13"
                            fill="#22c55e"
                        />

                        <path
                            d="M241 151 L246 156 L255 145"
                            fill="none"
                            stroke="white"
                            strokeWidth="3"
                        />

                        <text
                            x="248"
                            y="187"
                            textAnchor="middle"
                            fill="white"
                            fontSize="18"
                            fontWeight="700"
                        >
                            Desktop Ready
                        </text>

                        <text
                            x="248"
                            y="210"
                            textAnchor="middle"
                            fill="#bae6fd"
                            fontSize="12"
                        >
                            Workstation connected
                        </text>
                    </g>
                ) : (
                    <g>
                        <text
                            x="248"
                            y="175"
                            fill="#64748b"
                            textAnchor="middle"
                            fontSize="17"
                        >
                            Monitor Off
                        </text>

                        <text
                            x="248"
                            y="199"
                            fill="#475569"
                            textAnchor="middle"
                            fontSize="12"
                        >
                            Waiting for power
                        </text>
                    </g>
                )}
            </Hotspot>

            {/* System unit */}

            <Hotspot
                label="Inspect system unit"
                selected={
                    selectedPart === "system_unit"
                }
                onClick={() =>
                    select("system_unit")
                }
            >
                <path
                    d="M516 85 L550 60 H680 L665 85 Z"
                    fill="#64748b"
                />

                <path
                    d="M665 85 L680 60 V329 L665 357 Z"
                    fill="#334155"
                />

                <rect
                    x="516"
                    y="85"
                    width="149"
                    height="272"
                    rx="7"
                    fill="url(#ccDesktopMetal)"
                    stroke={
                        selectedPart ===
                            "system_unit"
                            ? "#38bdf8"
                            : "#64748b"
                    }
                    strokeWidth="3"
                />

                <rect
                    x="532"
                    y="102"
                    width="117"
                    height="238"
                    rx="5"
                    fill="#111827"
                />

                <rect
                    x="549"
                    y="170"
                    width="83"
                    height="7"
                    rx="3"
                    fill="#475569"
                />

                <rect
                    x="549"
                    y="188"
                    width="83"
                    height="7"
                    rx="3"
                    fill="#475569"
                />

                {Array.from({
                    length: 9,
                }).map((_, index) => (
                    <rect
                        key={index}
                        x="550"
                        y={225 + index * 9}
                        width="81"
                        height="3"
                        rx="1"
                        fill="#475569"
                    />
                ))}

                <text
                    x="590"
                    y="210"
                    textAnchor="middle"
                    fill="#64748b"
                    fontSize="10"
                >
                    AB COMPUTER
                </text>
            </Hotspot>

            {/* Physical power button */}

            <Hotspot
                label={
                    interactivePower
                        ? powered
                            ? "Turn desktop off"
                            : "Turn desktop on"
                        : "Inspect power supply"
                }
                onClick={() => {
                    if (interactivePower) {
                        if (!disabled) {
                            onPower?.();
                        }
                    } else {
                        select("power");
                    }
                }}
            >
                <circle
                    cx="590"
                    cy="135"
                    r="18"
                    fill={
                        powered
                            ? "#14532d"
                            : "#1e293b"
                    }
                    stroke={
                        powered
                            ? "#4ade80"
                            : "#94a3b8"
                    }
                    strokeWidth="2"
                />

                <path
                    d="M590 123 V136 M582 127 A11 11 0 1 0 598 127"
                    fill="none"
                    stroke={
                        powered
                            ? "#86efac"
                            : "#e2e8f0"
                    }
                    strokeWidth="2.5"
                    strokeLinecap="round"
                />
            </Hotspot>

            {/* Keyboard */}

            <Hotspot
                label="Inspect desktop keyboard"
                selected={
                    selectedPart === "keyboard"
                }
                onClick={() =>
                    select("keyboard")
                }
            >
                <path
                    d="M82 377 H359 L385 414 H54 Z"
                    fill="#64748b"
                    stroke={
                        selectedPart === "keyboard"
                            ? "#38bdf8"
                            : "#94a3b8"
                    }
                    strokeWidth="2"
                />

                {Array.from({
                    length: 4,
                }).map((_, row) =>
                    Array.from({
                        length: 19,
                    }).map((__, column) => (
                        <rect
                            key={`${row}-${column}`}
                            x={
                                87 +
                                column * 14 -
                                row * 2
                            }
                            y={381 + row * 7}
                            width="11"
                            height="5"
                            rx="1"
                            fill="#1e293b"
                        />
                    ))
                )}

                <rect
                    x="160"
                    y="407"
                    width="100"
                    height="5"
                    rx="2"
                    fill="#1e293b"
                />
            </Hotspot>

            {/* Mouse */}

            <Hotspot
                label="Inspect desktop mouse"
                selected={
                    selectedPart === "mouse"
                }
                onClick={() => select("mouse")}
            >
                <rect
                    x="416"
                    y="369"
                    width="48"
                    height="55"
                    rx="22"
                    fill="#64748b"
                    stroke={
                        selectedPart === "mouse"
                            ? "#38bdf8"
                            : "#94a3b8"
                    }
                    strokeWidth="2"
                />

                <path
                    d="M440 371 V394 M419 393 H461"
                    stroke="#1e293b"
                    strokeWidth="2"
                />

                <rect
                    x="436"
                    y="377"
                    width="8"
                    height="12"
                    rx="3"
                    fill="#1e293b"
                />
            </Hotspot>

            {/* Power outlet */}

            <Hotspot
                label="Inspect desktop power connection"
                selected={
                    selectedPart === "power"
                }
                onClick={() => select("power")}
            >
                <rect
                    x="681"
                    y="109"
                    width="47"
                    height="62"
                    rx="5"
                    fill="#e2e8f0"
                    stroke={
                        selectedPart === "power"
                            ? "#38bdf8"
                            : "#94a3b8"
                    }
                    strokeWidth="3"
                />

                <rect
                    x="702"
                    y="119"
                    width="5"
                    height="11"
                    rx="1"
                    fill="#334155"
                />

                <rect
                    x="691"
                    y="139"
                    width="7"
                    height="10"
                    rx="1"
                    fill="#334155"
                />

                <rect
                    x="711"
                    y="139"
                    width="7"
                    height="10"
                    rx="1"
                    fill="#334155"
                />

                {connected.power && (
                    <rect
                        x="689"
                        y="132"
                        width="31"
                        height="28"
                        rx="4"
                        fill="#334155"
                    />
                )}
            </Hotspot>

            <text
                x="380"
                y="470"
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="12"
            >
                Select a component to inspect it
            </text>
        </svg>
    );
}

/* ============================================================
   LAPTOP COMPUTER ILLUSTRATION
============================================================ */

function LaptopModel({
    laptop,
    selectedPart,
    onInspect,
    onPower,
    interactivePower = false,
    disabled = false,
}) {
    const opened =
        laptop.lidOpen;

    const powered =
        laptop.poweredOn;

    const select = (id) =>
        onInspect?.(id);

    return (
        <svg
            viewBox="0 0 760 490"
            className="cc-computer-svg"
            aria-label="Interactive laptop computer"
        >
            <defs>
                <linearGradient
                    id="ccLaptopWall"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                >
                    <stop
                        offset="0%"
                        stopColor="#172c48"
                    />

                    <stop
                        offset="100%"
                        stopColor="#0b1220"
                    />
                </linearGradient>

                <linearGradient
                    id="ccLaptopMetal"
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="1"
                >
                    <stop
                        offset="0%"
                        stopColor="#cbd5e1"
                    />

                    <stop
                        offset="100%"
                        stopColor="#64748b"
                    />
                </linearGradient>

                <linearGradient
                    id="ccLaptopScreen"
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="1"
                >
                    <stop
                        offset="0%"
                        stopColor="#0369a1"
                    />

                    <stop
                        offset="100%"
                        stopColor="#312e81"
                    />
                </linearGradient>
            </defs>

            <rect
                width="760"
                height="490"
                rx="20"
                fill="url(#ccLaptopWall)"
            />

            <text
                x="32"
                y="40"
                fill="#94a3b8"
                fontSize="12"
                letterSpacing="3"
            >
                LAPTOP WORKSTATION
            </text>

            {/* Desk */}

            <path
                d="M25 345 H730 L760 438 H0 Z"
                fill="#334155"
            />

            <path
                d="M0 438 H760 V456 H0 Z"
                fill="#1e293b"
            />

            {/* Charger and cable */}

            <Hotspot
                label="Inspect laptop charger"
                selected={
                    selectedPart === "charger"
                }
                onClick={() => select("charger")}
            >
                <path
                    d="M635 388 H693 V298 H657"
                    stroke={
                        laptop.chargerConnected
                            ? "#22c55e"
                            : "#64748b"
                    }
                    strokeWidth="4"
                    strokeDasharray={
                        laptop.chargerConnected
                            ? undefined
                            : "7 7"
                    }
                    fill="none"
                />

                <rect
                    x="605"
                    y="267"
                    width="60"
                    height="62"
                    rx="8"
                    fill="#1e293b"
                    stroke={
                        selectedPart === "charger"
                            ? "#38bdf8"
                            : "#64748b"
                    }
                    strokeWidth="3"
                />

                <path
                    d="M620 267 V253 M649 267 V253"
                    stroke="#94a3b8"
                    strokeWidth="5"
                />

                <text
                    x="635"
                    y="301"
                    textAnchor="middle"
                    fill="#cbd5e1"
                    fontSize="11"
                >
                    CHARGER
                </text>
            </Hotspot>

            {opened ? (
                <>
                    {/* Laptop display */}

                    <Hotspot
                        label="Inspect built-in screen"
                        selected={
                            selectedPart === "screen"
                        }
                        onClick={() =>
                            select("screen")
                        }
                    >
                        <rect
                            x="112"
                            y="65"
                            width="458"
                            height="280"
                            rx="13"
                            fill="url(#ccLaptopMetal)"
                            stroke={
                                selectedPart ===
                                    "screen"
                                    ? "#38bdf8"
                                    : "#94a3b8"
                            }
                            strokeWidth="3"
                        />

                        <rect
                            x="124"
                            y="80"
                            width="434"
                            height="249"
                            rx="6"
                            fill={
                                powered
                                    ? "url(#ccLaptopScreen)"
                                    : "#020617"
                            }
                        />

                        <circle
                            cx="341"
                            cy="73"
                            r="3"
                            fill="#0f172a"
                        />

                        {powered ? (
                            <g>
                                <rect
                                    x="189"
                                    y="137"
                                    width="304"
                                    height="128"
                                    rx="10"
                                    fill="#0c4a6e"
                                    stroke="#38bdf8"
                                />

                                <text
                                    x="341"
                                    y="176"
                                    textAnchor="middle"
                                    fill="white"
                                    fontSize="21"
                                    fontWeight="700"
                                >
                                    Laptop Ready
                                </text>

                                <text
                                    x="341"
                                    y="204"
                                    textAnchor="middle"
                                    fill="#bae6fd"
                                    fontSize="13"
                                >
                                    {laptop.chargerConnected
                                        ? "Connected to charger"
                                        : "Running on battery"}
                                </text>

                                <rect
                                    x="304"
                                    y="220"
                                    width="65"
                                    height="20"
                                    rx="4"
                                    fill="none"
                                    stroke="#86efac"
                                    strokeWidth="2"
                                />

                                <rect
                                    x="369"
                                    y="226"
                                    width="5"
                                    height="8"
                                    rx="1"
                                    fill="#86efac"
                                />

                                <rect
                                    x="308"
                                    y="224"
                                    width={
                                        57 *
                                        laptop.batteryLevel /
                                        100
                                    }
                                    height="12"
                                    rx="2"
                                    fill="#22c55e"
                                />
                            </g>
                        ) : (
                            <text
                                x="341"
                                y="210"
                                textAnchor="middle"
                                fill="#64748b"
                                fontSize="18"
                            >
                                Laptop Off
                            </text>
                        )}
                    </Hotspot>

                    {/* Laptop base */}

                    <path
                        d="M112 345 H570 L638 417 H44 Z"
                        fill="url(#ccLaptopMetal)"
                    />

                    <path
                        d="M44 417 H638 V429 H44 Z"
                        fill="#475569"
                    />

                    {/* Built-in keyboard */}

                    <Hotspot
                        label="Inspect built-in keyboard"
                        selected={
                            selectedPart ===
                            "keyboard"
                        }
                        onClick={() =>
                            select("keyboard")
                        }
                    >
                        <path
                            d="M151 352 H531 L561 387 H121 Z"
                            fill="#1e293b"
                            stroke={
                                selectedPart ===
                                    "keyboard"
                                    ? "#38bdf8"
                                    : "#64748b"
                            }
                            strokeWidth="2"
                        />

                        {Array.from({
                            length: 4,
                        }).map((_, row) =>
                            Array.from({
                                length: 19,
                            }).map((__, column) => (
                                <rect
                                    key={`${row}-${column}`}
                                    x={
                                        156 +
                                        column * 20 -
                                        row * 2
                                    }
                                    y={356 + row * 7}
                                    width="16"
                                    height="5"
                                    rx="1"
                                    fill="#64748b"
                                />
                            ))
                        )}

                        <rect
                            x="266"
                            y="382"
                            width="145"
                            height="4"
                            rx="2"
                            fill="#94a3b8"
                        />
                    </Hotspot>

                    {/* Touchpad */}

                    <Hotspot
                        label="Inspect touchpad"
                        selected={
                            selectedPart ===
                            "touchpad"
                        }
                        onClick={() =>
                            select("touchpad")
                        }
                    >
                        <rect
                            x="281"
                            y="391"
                            width="120"
                            height="22"
                            rx="4"
                            fill="#94a3b8"
                            stroke={
                                selectedPart ===
                                    "touchpad"
                                    ? "#38bdf8"
                                    : "#475569"
                            }
                            strokeWidth="2"
                        />
                    </Hotspot>

                    {/* Power button */}

                    <Hotspot
                        label={
                            interactivePower
                                ? "Laptop power button"
                                : "Inspect laptop battery"
                        }
                        onClick={() => {
                            if (interactivePower) {
                                if (!disabled) {
                                    onPower?.();
                                }
                            } else {
                                select("battery");
                            }
                        }}
                    >
                        <circle
                            cx="575"
                            cy="391"
                            r="11"
                            fill="#334155"
                            stroke={
                                powered
                                    ? "#4ade80"
                                    : "#cbd5e1"
                            }
                            strokeWidth="2"
                        />

                        <path
                            d="M575 384 V391 M570 387 A7 7 0 1 0 580 387"
                            fill="none"
                            stroke="#e2e8f0"
                            strokeWidth="1.6"
                        />
                    </Hotspot>
                </>
            ) : (
                /* Closed laptop */

                <Hotspot
                    label="Inspect closed laptop"
                    onClick={() => select("screen")}
                    selected={
                        selectedPart === "screen"
                    }
                >
                    <path
                        d="M145 220 H540 L638 382 H44 Z"
                        fill="url(#ccLaptopMetal)"
                        stroke="#94a3b8"
                        strokeWidth="3"
                    />

                    <path
                        d="M44 382 H638 V398 H44 Z"
                        fill="#475569"
                    />

                    <text
                        x="341"
                        y="309"
                        textAnchor="middle"
                        fill="#334155"
                        fontSize="24"
                        fontWeight="700"
                    >
                        AB
                    </text>

                    <text
                        x="341"
                        y="337"
                        textAnchor="middle"
                        fill="#475569"
                        fontSize="12"
                    >
                        Laptop lid closed
                    </text>
                </Hotspot>
            )}

            {/* Battery indicator */}

            <Hotspot
                label="Inspect built-in battery"
                selected={
                    selectedPart === "battery"
                }
                onClick={() => select("battery")}
            >
                <rect
                    x="575"
                    y="83"
                    width="148"
                    height="112"
                    rx="12"
                    fill="#0f172a"
                    stroke={
                        selectedPart === "battery"
                            ? "#38bdf8"
                            : "#334155"
                    }
                    strokeWidth="2"
                />

                <text
                    x="649"
                    y="107"
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="11"
                >
                    BUILT-IN BATTERY
                </text>

                <rect
                    x="608"
                    y="121"
                    width="76"
                    height="29"
                    rx="4"
                    fill="none"
                    stroke="#94a3b8"
                    strokeWidth="2"
                />

                <rect
                    x="684"
                    y="130"
                    width="6"
                    height="11"
                    rx="1"
                    fill="#94a3b8"
                />

                <rect
                    x="612"
                    y="125"
                    width={
                        68 *
                        laptop.batteryLevel /
                        100
                    }
                    height="21"
                    rx="2"
                    fill="#22c55e"
                />

                <text
                    x="649"
                    y="173"
                    textAnchor="middle"
                    fill="#86efac"
                    fontSize="14"
                    fontWeight="700"
                >
                    {laptop.batteryLevel}%
                </text>
            </Hotspot>

            <text
                x="380"
                y="478"
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="12"
            >
                Portable computer with integrated components
            </text>
        </svg>
    );
}

/* ============================================================
   COMPUTER VIEWER
============================================================ */

function ComputerViewer({
    device,
    desktop,
    laptop,
    selectedPart,
    onInspect,
    onPower,
    interactivePower = false,
    disabled = false,
    children,
}) {
    const [expanded, setExpanded] =
        useState(false);

    const powered =
        device === "desktop"
            ? desktop.poweredOn
            : laptop.poweredOn;

    return (
        <div
            className={
                `cc-viewer ${expanded
                    ? "cc-viewer--expanded"
                    : ""
                }`
            }
        >
            <div className="cc-viewer-toolbar">
                <div className="cc-viewer-title">
                    {device === "desktop" ? (
                        <Monitor size={18} />
                    ) : (
                        <Laptop size={18} />
                    )}

                    <span>
                        {device === "desktop"
                            ? "Desktop Workstation"
                            : "Laptop Workstation"}
                    </span>
                </div>

                <div className="cc-viewer-actions">
                    <span
                        className={
                            `cc-status ${powered
                                ? "cc-status--online"
                                : ""
                            }`
                        }
                    >
                        <span />

                        {powered
                            ? "Running"
                            : "Off"}
                    </span>

                    <button
                        type="button"
                        className="cc-icon-button"
                        title={
                            expanded
                                ? "Reduce viewer"
                                : "Expand viewer"
                        }
                        aria-label={
                            expanded
                                ? "Reduce viewer"
                                : "Expand viewer"
                        }
                        onClick={() =>
                            setExpanded(
                                (value) => !value
                            )
                        }
                    >
                        {expanded ? (
                            <Minimize2 size={17} />
                        ) : (
                            <Maximize2 size={17} />
                        )}
                    </button>
                </div>
            </div>

            <div className="cc-scene">
                {device === "desktop" ? (
                    <DesktopModel
                        desktop={desktop}
                        selectedPart={selectedPart}
                        onInspect={onInspect}
                        onPower={onPower}
                        interactivePower={
                            interactivePower
                        }
                        disabled={disabled}
                    />
                ) : (
                    <LaptopModel
                        laptop={laptop}
                        selectedPart={selectedPart}
                        onInspect={onInspect}
                        onPower={onPower}
                        interactivePower={
                            interactivePower
                        }
                        disabled={disabled}
                    />
                )}
            </div>

            {children && (
                <div className="cc-viewer-footer">
                    {children}
                </div>
            )}
        </div>
    );
}

/* ============================================================
   ACTIVITY 1 — EXPLORE
============================================================ */

function ExplorationActivity({
    workspace,
    commit,
    disabled,
}) {
    const [reviewDevice, setReviewDevice] =
        useState(workspace.selectedDevice);

    const [reviewPart, setReviewPart] =
        useState("");

    const device = disabled
        ? reviewDevice
        : workspace.selectedDevice;

    const selectedPart = disabled
        ? reviewPart
        : workspace.selectedPart;

    const parts =
        device === "desktop"
            ? DESKTOP_PARTS
            : LAPTOP_PARTS;

    const part = parts.find(
        (item) => item.id === selectedPart
    );

    const inspectedCount =
        parts.filter((item) =>
            workspace.inspectedParts.includes(
                `${device}:${item.id}`
            )
        ).length;

    function chooseDevice(nextDevice) {
        if (disabled) {
            setReviewDevice(nextDevice);

            setReviewPart("");

            return;
        }

        commit({
            selectedDevice: nextDevice,

            selectedPart: "",
        });
    }

    function inspectPart(id) {
        if (
            !parts.some(
                (item) => item.id === id
            )
        ) {
            return;
        }

        if (disabled) {
            setReviewPart(id);

            return;
        }

        commit((previous) => ({
            selectedPart: id,

            inspectedParts: [
                ...new Set([
                    ...previous.inspectedParts,
                    `${device}:${id}`,
                ]),
            ],
        }));
    }

    return (
        <>
            <SectionHeading
                number="01"
                title="Explore Desktop and Laptop Computers"
                description="Select a computer and inspect every component. Observe which parts are separate and which are built into the computer."
            />

            <div className="cc-device-selector">
                {[
                    {
                        id: "desktop",
                        name: "Desktop Computer",
                        description:
                            "Separate workstation components",
                        icon: Monitor,
                        parts: DESKTOP_PARTS,
                    },
                    {
                        id: "laptop",
                        name: "Laptop Computer",
                        description:
                            "Portable integrated computer",
                        icon: Laptop,
                        parts: LAPTOP_PARTS,
                    },
                ].map((item) => {
                    const Icon = item.icon;

                    const count =
                        item.parts.filter(
                            (component) =>
                                workspace.inspectedParts.includes(
                                    `${item.id}:${component.id}`
                                )
                        ).length;

                    return (
                        <button
                            key={item.id}
                            type="button"
                            className={
                                `cc-device-card ${device === item.id
                                    ? "cc-device-card--active"
                                    : ""
                                }`
                            }
                            onClick={() =>
                                chooseDevice(item.id)
                            }
                            aria-pressed={
                                device === item.id
                            }
                        >
                            <div className="cc-device-icon">
                                <Icon size={29} />
                            </div>

                            <div>
                                <strong>
                                    {item.name}
                                </strong>

                                <p>
                                    {item.description}
                                </p>

                                <small>
                                    {count}/
                                    {item.parts.length}
                                    {" inspected"}
                                </small>
                            </div>

                            {count ===
                                item.parts.length && (
                                    <CheckCircle2
                                        className="cc-green"
                                        size={21}
                                    />
                                )}
                        </button>
                    );
                })}
            </div>

            <div className="cc-workspace-grid">
                <ComputerViewer
                    device={device}
                    desktop={workspace.desktop}
                    laptop={{
                        ...workspace.laptop,

                        lidOpen: true,
                    }}
                    selectedPart={selectedPart}
                    onInspect={inspectPart}
                >
                    <Info size={17} />

                    Click a component directly on
                    the computer or select it from
                    the inspection list.
                </ComputerViewer>

                <aside className="cc-panel">
                    <div className="cc-panel-heading">
                        <div>
                            <h3>Component Inspector</h3>

                            <p>
                                {inspectedCount}/
                                {parts.length}
                                {" components explored"}
                            </p>
                        </div>

                        <span className="cc-counter">
                            {inspectedCount}/
                            {parts.length}
                        </span>
                    </div>

                    <ProgressBar
                        value={
                            inspectedCount /
                            parts.length *
                            100
                        }
                    />

                    <div className="cc-part-list">
                        {parts.map((item) => {
                            const Icon = item.icon;

                            const inspected =
                                workspace.inspectedParts.includes(
                                    `${device}:${item.id}`
                                );

                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    className={
                                        `cc-part-button ${selectedPart ===
                                            item.id
                                            ? "cc-part-button--active"
                                            : ""
                                        }`
                                    }
                                    onClick={() =>
                                        inspectPart(
                                            item.id
                                        )
                                    }
                                >
                                    <Icon size={20} />

                                    <span>
                                        {item.name}
                                    </span>

                                    {inspected ? (
                                        <CheckCircle2
                                            size={18}
                                            className="cc-green"
                                        />
                                    ) : (
                                        <ChevronRight
                                            size={17}
                                        />
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    {part ? (
                        <div className="cc-inspection-detail">
                            <span className="cc-eyebrow">
                                COMPONENT DETAILS
                            </span>

                            <h3>{part.name}</h3>

                            <p>
                                {part.description}
                            </p>

                            <div className="cc-learning-note">
                                <Lightbulb size={18} />

                                <div>
                                    <strong>
                                        Key difference
                                    </strong>

                                    <p>
                                        {part.difference}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <Feedback>
                            Select a component to
                            learn what it does.
                        </Feedback>
                    )}
                </aside>
            </div>

            {workspace.inspectedParts.length ===
                DESKTOP_PARTS.length +
                LAPTOP_PARTS.length && (
                    <Feedback type="success">
                        You have successfully explored
                        both computers. Continue to the
                        desktop setup activity.
                    </Feedback>
                )}
        </>
    );
}

/* ============================================================
   ACTIVITY 2 — DESKTOP SETUP
============================================================ */

/* ============================================================
   ACTIVITY 2 — ENHANCED DESKTOP WORKSTATION SETUP

   Features:
   - Interactive rear panel
   - Realistic connection ports
   - Click-to-connect
   - Drag-and-drop cable connection
   - Visual cable routing
   - Connection validation
   - Safe disconnection
   - Power control
   - Persistent workspace state
============================================================ */

const DESKTOP_PORT_DETAILS = {
    monitor: {
        label: "HDMI",
        name: "Display output",
        connector: "HDMI",
        color: "#38bdf8",
        description:
            "Transfers display information from the system unit to the monitor.",
    },

    keyboard: {
        label: "USB 1",
        name: "Keyboard input",
        connector: "USB-A",
        color: "#a78bfa",
        description:
            "Connects the keyboard so the computer can receive typed input.",
    },

    mouse: {
        label: "USB 2",
        name: "Mouse input",
        connector: "USB-A",
        color: "#f59e0b",
        description:
            "Connects the mouse so the computer can receive pointer input.",
    },

    power: {
        label: "AC INPUT",
        name: "Power supply",
        connector: "IEC",
        color: "#22c55e",
        description:
            "Connects the workstation to its simulated electrical power source.",
    },
};


/* ============================================================
   REALISTIC CONNECTOR DRAWINGS
============================================================ */

function DesktopCableConnector({
    type,
    connected = false,
    selected = false,
    className = "",
}) {
    const uid = React.useId().replace(/:/g, "");
    const color =
        DESKTOP_PORT_DETAILS[type]?.color ||
        "#94a3b8";

    const stroke = connected
        ? "#22c55e"
        : selected
            ? color
            : "#64748b";

    return (
        <svg
            viewBox="0 0 120 70"
            className={`cc2-connector ${className}`}
            aria-hidden="true"
        >
            <defs>
                <linearGradient id={`${uid}-rubber`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#555b60"/><stop offset=".18" stopColor="#292d31"/><stop offset=".65" stopColor="#111417"/><stop offset="1" stopColor="#353a40"/></linearGradient>
                <linearGradient id={`${uid}-metal`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#f3f5f6"/><stop offset=".22" stopColor="#a7adb3"/><stop offset=".48" stopColor="#e1e4e7"/><stop offset=".8" stopColor="#747c83"/><stop offset="1" stopColor="#c3c8cc"/></linearGradient>
                <linearGradient id={`${uid}-cavity`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#030405"/><stop offset="1" stopColor="#24292e"/></linearGradient>
            </defs>
            {/* Cable wire */}

            <path
                d="M0 53 C12 53 8 35 35 35"
                fill="none"
                stroke="#020617"
                strokeWidth="12"
                strokeLinecap="round"
            />

            <path
                d="M0 53 C12 53 8 35 35 35"
                fill="none"
                stroke="#363b40"
                strokeWidth="7"
                strokeLinecap="round"
            />

            {/* Strain relief */}

            <rect
                x="26"
                y="25"
                width="17"
                height="20"
                rx="4"
                fill={`url(#${uid}-rubber)`}
                stroke="#64748b"
            />

            {[29, 34, 39].map((x) => (
                <path
                    key={x}
                    d={`M${x} 27 V43`}
                    stroke="#0f172a"
                    strokeWidth="2"
                />
            ))}

            {/* HDMI connector */}

            {type === "monitor" && (
                <>
                    <rect
                        x="42"
                        y="16"
                        width="39"
                        height="38"
                        rx="6"
                        fill={`url(#${uid}-rubber)`}
                        stroke={stroke}
                        strokeWidth="2"
                    />

                    <path
                        d="
                            M81 23
                            H110
                            V43
                            L104 49
                            H87
                            L81 43
                            Z
                        "
                        fill={`url(#${uid}-metal)`}
                        stroke="#e2e8f0"
                        strokeWidth="1.5"
                    />

                    <path
                        d="
                            M86 27
                            H105
                            V40
                            L101 44
                            H90
                            L86 40
                            Z
                        "
                        fill={`url(#${uid}-cavity)`}
                    />

                    {Array.from({
                        length: 19,
                    }).map((_, index) => (
                        <rect
                            key={index}
                            x={87.5 + index * .9}
                            y="30"
                            width=".45"
                            height="9"
                            fill="#fbbf24"
                        />
                    ))}

                    <text
                        x="61"
                        y="39"
                        textAnchor="middle"
                        fill={`url(#${uid}-metal)`}
                        fontSize="9"
                        fontWeight="700"
                    >
                        HDMI
                    </text>
                </>
            )}

            {/* USB connectors */}

            {(type === "keyboard" ||
                type === "mouse") && (
                    <>
                        <rect
                            x="42"
                            y="18"
                            width="37"
                            height="34"
                            rx="5"
                            fill={`url(#${uid}-rubber)`}
                            stroke={stroke}
                            strokeWidth="2"
                        />

                        <rect
                            x="79"
                            y="24"
                            width="31"
                            height="22"
                            rx="2"
                            fill={`url(#${uid}-metal)`}
                            stroke="#f1f5f9"
                        />

                        <rect
                            x="84"
                            y="28"
                            width="22"
                            height="14"
                            rx="1"
                            fill={`url(#${uid}-cavity)`}
                        />

                        <rect
                            x="86"
                            y="34"
                            width="18"
                            height="6"
                            fill={
                                type === "keyboard"
                                    ? "#2563eb"
                                    : "#475569"
                            }
                        />

                        {[89, 94, 99].map((x) => (
                            <rect
                                key={x}
                                x={x}
                                y="35"
                                width="2"
                                height="4"
                                fill="#fbbf24"
                            />
                        ))}

                        <text
                            x="60"
                            y="39"
                            textAnchor="middle"
                            fill={`url(#${uid}-metal)`}
                            fontSize="10"
                            fontWeight="700"
                        >
                            USB
                        </text>
                    </>
                )}

            {/* IEC power connector */}

            {type === "power" && (
                <>
                    <path
                        d="
                            M42 15
                            H88
                            L99 25
                            V45
                            L88 55
                            H42
                            Z
                        "
                        fill={`url(#${uid}-rubber)`}
                        stroke={stroke}
                        strokeWidth="2"
                    />

                    <path
                        d="
                            M87 21
                            H107
                            L115 29
                            V41
                            L107 49
                            H87
                            Z
                        "
                        fill={`url(#${uid}-cavity)`}
                        stroke="#64748b"
                        strokeWidth="2"
                    />

                    <rect
                        x="97"
                        y="25"
                        width="4"
                        height="8"
                        rx="1"
                        fill={`url(#${uid}-cavity)`}
                        stroke="#94a3b8"
                    />

                    <rect
                        x="91"
                        y="37"
                        width="4"
                        height="8"
                        rx="1"
                        fill={`url(#${uid}-cavity)`}
                        stroke="#94a3b8"
                    />

                    <rect
                        x="104"
                        y="37"
                        width="4"
                        height="8"
                        rx="1"
                        fill={`url(#${uid}-cavity)`}
                        stroke="#94a3b8"
                    />

                    <text
                        x="64"
                        y="39"
                        textAnchor="middle"
                        fill={`url(#${uid}-metal)`}
                        fontSize="9"
                        fontWeight="700"
                    >
                        AC
                    </text>
                </>
            )}

            {connected && (
                <circle
                    cx="48"
                    cy="12"
                    r="4"
                    fill="#22c55e"
                />
            )}
        </svg>
    );
}


/* ============================================================
   SOCKET DRAWINGS
============================================================ */

function DesktopPortSocket({
    type,
    connected = false,
}) {
    const uid = React.useId().replace(/:/g, "");
    return (
        <svg
            viewBox="0 0 100 65"
            className="cc2-port-socket-svg"
            aria-hidden="true"
        >
            <defs>
                <linearGradient id={`${uid}-rubber`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#555b60"/><stop offset=".18" stopColor="#292d31"/><stop offset=".65" stopColor="#111417"/><stop offset="1" stopColor="#353a40"/></linearGradient>
                <linearGradient id={`${uid}-metal`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#f3f5f6"/><stop offset=".22" stopColor="#a7adb3"/><stop offset=".48" stopColor="#e1e4e7"/><stop offset=".8" stopColor="#747c83"/><stop offset="1" stopColor="#c3c8cc"/></linearGradient>
                <linearGradient id={`${uid}-cavity`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#030405"/><stop offset="1" stopColor="#24292e"/></linearGradient>
            </defs>
            <rect
                x="3"
                y="3"
                width="94"
                height="59"
                rx="8"
                fill={`url(#${uid}-metal)`}
                stroke={
                    connected
                        ? "#22c55e"
                        : "#64748b"
                }
                strokeWidth="2"
            />

            {type === "monitor" && (
                <>
                    <path
                        d="
                            M18 19
                            H82
                            V41
                            L73 49
                            H27
                            L18 41
                            Z
                        "
                        fill={`url(#${uid}-cavity)`}
                        stroke="#94a3b8"
                        strokeWidth="3"
                    />

                    <path
                        d="M26 30 H74"
                        stroke="#475569"
                        strokeWidth="5"
                    />

                    {Array.from({
                        length: 12,
                    }).map((_, index) => (
                        <rect
                            key={index}
                            x={28 + index * 3.8}
                            y="28"
                            width="1.5"
                            height="8"
                            fill="#fbbf24"
                        />
                    ))}
                </>
            )}

            {(type === "keyboard" ||
                type === "mouse") && (
                    <>
                        <rect
                            x="18"
                            y="18"
                            width="64"
                            height="30"
                            rx="3"
                            fill={`url(#${uid}-cavity)`}
                            stroke="#94a3b8"
                            strokeWidth="3"
                        />

                        <rect
                            x="25"
                            y="32"
                            width="50"
                            height="10"
                            rx="1"
                            fill={
                                type === "keyboard"
                                    ? "#2563eb"
                                    : "#475569"
                            }
                        />

                        {[31, 43, 55, 67].map((x) => (
                            <rect
                                key={x}
                                x={x}
                                y="32"
                                width="4"
                                height="7"
                                fill="#fbbf24"
                            />
                        ))}
                    </>
                )}

            {type === "power" && (
                <>
                    <path
                        d="
                            M22 13
                            H78
                            L87 24
                            V51
                            H13
                            V24
                            Z
                        "
                        fill={`url(#${uid}-cavity)`}
                        stroke="#94a3b8"
                        strokeWidth="3"
                    />

                    <rect
                        x="47"
                        y="20"
                        width="6"
                        height="13"
                        rx="1"
                        fill={`url(#${uid}-metal)`}
                    />

                    <rect
                        x="28"
                        y="34"
                        width="6"
                        height="13"
                        rx="1"
                        fill={`url(#${uid}-metal)`}
                    />

                    <rect
                        x="66"
                        y="34"
                        width="6"
                        height="13"
                        rx="1"
                        fill={`url(#${uid}-metal)`}
                    />
                </>
            )}

            {connected && (
                <circle
                    cx="90"
                    cy="10"
                    r="4"
                    fill="#22c55e"
                />
            )}
        </svg>
    );
}


/* ============================================================
   INTERACTIVE REAR PANEL
============================================================ */

function DesktopRearPanel({
    desktop,
    selectedCable,
    hoveredPort,
    disabled,
    onConnect,
    onDisconnect,
    onDragOver,
    onDragLeave,
    onDrop,
}) {
    const ports = [
        "power",
        "monitor",
        "keyboard",
        "mouse",
    ];

    return (
        <div className="cc2-rear-panel">
            <div className="cc2-rear-header">
                <div>
                    <span className="cc2-hardware-label">
                        FTA WORKSTATION
                    </span>

                    <strong>
                        System Unit — Rear Panel
                    </strong>
                </div>

                <span
                    className={
                        `cc2-led ${desktop.poweredOn
                            ? "cc2-led--on"
                            : ""
                        }`
                    }
                />
            </div>

            {/* Power supply ventilation */}

            <div className="cc2-psu">
                <div
                    className="cc2-fan"
                    aria-hidden="true"
                >
                    <div className="cc2-fan-inner">
                        {Array.from({
                            length: 7,
                        }).map((_, index) => (
                            <span
                                key={index}
                                style={{
                                    transform:
                                        `rotate(${index * (360 / 7)}deg)`,
                                }}
                            />
                        ))}

                        <i />
                    </div>

                    <div className="cc2-fan-grill" />
                </div>

                <div className="cc2-psu-label">
                    <Power size={16} />

                    <span>
                        POWER SUPPLY
                    </span>

                    <small>
                        AC INPUT
                    </small>
                </div>
            </div>

            {/* Motherboard connection area */}

            <div className="cc2-io-panel">
                {ports.map((id) => {
                    const details =
                        DESKTOP_PORT_DETAILS[id];

                    const connected =
                        desktop.connections[id] === true;

                    const highlighted =
                        selectedCable === id &&
                        !connected &&
                        !desktop.poweredOn &&
                        !disabled;

                    const hovered =
                        hoveredPort === id;

                    return (
                        <div
                            key={id}
                            className={`
                                cc2-port-row

                                ${connected
                                    ? "cc2-port-row--connected"
                                    : ""
                                }

                                ${highlighted
                                    ? "cc2-port-row--target"
                                    : ""
                                }

                                ${hovered
                                    ? "cc2-port-row--hovered"
                                    : ""
                                }
                            `}
                            style={{
                                "--cc2-port-color":
                                    details.color,
                            }}
                            onDragOver={(event) =>
                                onDragOver(
                                    event,
                                    id
                                )
                            }
                            onDragLeave={(event) =>
                                onDragLeave(
                                    event,
                                    id
                                )
                            }
                            onDrop={(event) =>
                                onDrop(
                                    event,
                                    id
                                )
                            }
                        >
                            <button
                                type="button"
                                className="cc2-port-button"
                                disabled={
                                    disabled ||
                                    desktop.poweredOn ||
                                    connected
                                }
                                onClick={() =>
                                    onConnect(id)
                                }
                                aria-label={
                                    `Connect cable to ${details.label} ${details.name}`
                                }
                            >
                                <DesktopPortSocket
                                    type={id}
                                    connected={
                                        connected
                                    }
                                />

                                <div className="cc2-port-info">
                                    <strong>
                                        {details.label}
                                    </strong>

                                    <span>
                                        {details.name}
                                    </span>

                                    <small>
                                        {connected
                                            ? "Connected"
                                            : highlighted
                                                ? "Click to connect"
                                                : "Available port"}
                                    </small>
                                </div>
                            </button>

                            {connected && (
                                <div className="cc2-port-attached">
                                    <DesktopCableConnector
                                        type={id}
                                        connected
                                    />

                                    <button
                                        type="button"
                                        className="cc2-remove-cable"
                                        disabled={
                                            disabled ||
                                            desktop.poweredOn
                                        }
                                        onClick={() =>
                                            onDisconnect(
                                                id
                                            )
                                        }
                                        title={
                                            desktop.poweredOn
                                                ? "Shut down the computer before disconnecting"
                                                : "Disconnect cable"
                                        }
                                        aria-label={
                                            `Disconnect ${details.label} cable`
                                        }
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Additional inactive expansion slots */}

            <div className="cc2-expansion-slots">
                <span>
                    EXPANSION SLOTS
                </span>

                {Array.from({
                    length: 4,
                }).map((_, index) => (
                    <div
                        key={index}
                        className="cc2-expansion-slot"
                    >
                        {Array.from({
                            length: 14,
                        }).map((__, hole) => (
                            <i key={hole} />
                        ))}
                    </div>
                ))}
            </div>

            <div className="cc2-rear-footer">
                <span>
                    AB TECH BRIDGE
                </span>

                <span>
                    VIRTUAL HARDWARE
                </span>
            </div>
        </div>
    );
}


/* ============================================================
   VISUAL WORKSTATION CONNECTION DIAGRAM
============================================================ */

function DesktopConnectionDiagram({
    desktop,
}) {
    const connections =
        desktop.connections;

    const powered =
        desktop.poweredOn;

    const routes = [
        {
            id: "monitor",
            path: "M205 125 H260 Q280 125 280 145 V190 H380",
            color: "#38bdf8",
        },
        {
            id: "keyboard",
            path: "M210 320 H300 Q320 320 320 300 V245 H380",
            color: "#a78bfa",
        },
        {
            id: "mouse",
            path: "M610 320 H550 Q530 320 530 300 V270 H470",
            color: "#f59e0b",
        },
        {
            id: "power",
            path: "M610 105 H550 Q530 105 530 125 V150 H470",
            color: "#22c55e",
        },
    ];

    return (
        <svg
            viewBox="0 0 700 410"
            className="cc2-connection-diagram"
            role="img"
            aria-label="Desktop workstation cable connection diagram"
        >
            <defs>
                <pattern
                    id="cc2-diagram-grid"
                    width="25"
                    height="25"
                    patternUnits="userSpaceOnUse"
                >
                    <path
                        d="M25 0 H0 V25"
                        fill="none"
                        stroke="#334155"
                        strokeWidth="0.6"
                    />
                </pattern>
            </defs>

            <rect
                width="700"
                height="410"
                rx="20"
                fill="#080f1c"
            />

            <rect
                width="700"
                height="410"
                rx="20"
                fill="url(#cc2-diagram-grid)"
                opacity=".6"
            />

            {/* Cable routes */}

            {routes.map((route) => (
                <g key={route.id}>
                    <path
                        d={route.path}
                        fill="none"
                        stroke="#020617"
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />

                    <path
                        d={route.path}
                        fill="none"
                        stroke={
                            connections[route.id]
                                ? route.color
                                : "#475569"
                        }
                        strokeWidth={
                            connections[route.id]
                                ? 5
                                : 2
                        }
                        strokeDasharray={
                            connections[route.id]
                                ? undefined
                                : "7 7"
                        }
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </g>
            ))}

            {/* Monitor */}

            <g>
                <rect
                    x="35"
                    y="55"
                    width="170"
                    height="115"
                    rx="8"
                    fill="#1e293b"
                    stroke="#64748b"
                    strokeWidth="3"
                />

                <rect
                    x="45"
                    y="65"
                    width="150"
                    height="95"
                    rx="3"
                    fill={
                        powered
                            ? "#075985"
                            : "#020617"
                    }
                />

                {powered && (
                    <>
                        <rect
                            x="58"
                            y="78"
                            width="124"
                            height="69"
                            rx="3"
                            fill="#0c4a6e"
                        />

                        <text
                            x="120"
                            y="105"
                            textAnchor="middle"
                            fill="#e0f2fe"
                            fontSize="11"
                            fontWeight="700"
                        >
                            AB DESKTOP
                        </text>

                        <text
                            x="120"
                            y="124"
                            textAnchor="middle"
                            fill="#86efac"
                            fontSize="10"
                        >
                            SYSTEM READY
                        </text>
                    </>
                )}

                <rect
                    x="108"
                    y="170"
                    width="24"
                    height="25"
                    fill="#475569"
                />

                <rect
                    x="76"
                    y="195"
                    width="88"
                    height="9"
                    rx="4"
                    fill="#64748b"
                />

                <text
                    x="120"
                    y="225"
                    textAnchor="middle"
                    fill="#cbd5e1"
                    fontSize="13"
                >
                    MONITOR
                </text>
            </g>

            {/* Keyboard */}

            <g>
                <rect
                    x="35"
                    y="285"
                    width="175"
                    height="65"
                    rx="7"
                    fill="#1e293b"
                    stroke="#64748b"
                    strokeWidth="2"
                />

                {Array.from({
                    length: 4,
                }).map((_, row) =>
                    Array.from({
                        length: 12,
                    }).map((__, column) => (
                        <rect
                            key={`${row}-${column}`}
                            x={45 + column * 13}
                            y={294 + row * 12}
                            width="10"
                            height="9"
                            rx="1.5"
                            fill={
                                connections.keyboard
                                    ? "#64748b"
                                    : "#334155"
                            }
                        />
                    ))
                )}

                <text
                    x="122"
                    y="375"
                    textAnchor="middle"
                    fill="#cbd5e1"
                    fontSize="13"
                >
                    KEYBOARD
                </text>
            </g>

            {/* System unit */}

            <g>
                <rect
                    x="380"
                    y="85"
                    width="90"
                    height="240"
                    rx="9"
                    fill="#1e293b"
                    stroke="#64748b"
                    strokeWidth="3"
                />

                <rect
                    x="392"
                    y="100"
                    width="66"
                    height="48"
                    rx="5"
                    fill="#0f172a"
                />

                <circle
                    cx="425"
                    cy="124"
                    r="13"
                    fill="#020617"
                    stroke={
                        powered
                            ? "#22c55e"
                            : "#64748b"
                    }
                    strokeWidth="2"
                />

                <path
                    d="M425 113 V124 M419 117 A9 9 0 1 0 431 117"
                    stroke={
                        powered
                            ? "#22c55e"
                            : "#94a3b8"
                    }
                    strokeWidth="2"
                    fill="none"
                    strokeLinecap="round"
                />

                {Array.from({
                    length: 12,
                }).map((_, index) => (
                    <rect
                        key={index}
                        x="394"
                        y={170 + index * 9}
                        width="62"
                        height="4"
                        rx="2"
                        fill="#334155"
                    />
                ))}

                <circle
                    cx="425"
                    cy="306"
                    r="4"
                    fill={
                        powered
                            ? "#22c55e"
                            : "#475569"
                    }
                />

                <text
                    x="425"
                    y="350"
                    textAnchor="middle"
                    fill="#cbd5e1"
                    fontSize="13"
                >
                    SYSTEM UNIT
                </text>
            </g>

            {/* Mouse */}

            <g>
                <rect
                    x="610"
                    y="280"
                    width="55"
                    height="85"
                    rx="25"
                    fill="#334155"
                    stroke="#94a3b8"
                    strokeWidth="2"
                />

                <path
                    d="M610 315 H665 M637.5 280 V315"
                    stroke="#0f172a"
                    strokeWidth="2"
                />

                <rect
                    x="634"
                    y="290"
                    width="7"
                    height="15"
                    rx="3"
                    fill="#94a3b8"
                />

                <text
                    x="638"
                    y="388"
                    textAnchor="middle"
                    fill="#cbd5e1"
                    fontSize="13"
                >
                    MOUSE
                </text>
            </g>

            {/* Power outlet */}

            <g>
                <rect
                    x="610"
                    y="65"
                    width="65"
                    height="80"
                    rx="7"
                    fill="#334155"
                    stroke="#94a3b8"
                    strokeWidth="2"
                />

                <circle
                    cx="642"
                    cy="105"
                    r="22"
                    fill="#0f172a"
                    stroke="#64748b"
                />

                <rect
                    x="638"
                    y="90"
                    width="7"
                    height="12"
                    rx="2"
                    fill="#020617"
                />

                <rect
                    x="626"
                    y="108"
                    width="10"
                    height="6"
                    rx="2"
                    fill="#020617"
                />

                <rect
                    x="649"
                    y="108"
                    width="10"
                    height="6"
                    rx="2"
                    fill="#020617"
                />

                <text
                    x="642"
                    y="166"
                    textAnchor="middle"
                    fill="#cbd5e1"
                    fontSize="12"
                >
                    POWER
                </text>
            </g>

            {/* Connection status */}

            <rect
                x="260"
                y="20"
                width="180"
                height="35"
                rx="17"
                fill={
                    powered
                        ? "#052e16"
                        : "#1e293b"
                }
                stroke={
                    powered
                        ? "#22c55e"
                        : "#475569"
                }
            />

            <text
                x="350"
                y="42"
                textAnchor="middle"
                fill={
                    powered
                        ? "#86efac"
                        : "#cbd5e1"
                }
                fontSize="12"
                fontWeight="700"
            >
                {powered
                    ? "WORKSTATION ONLINE"
                    : "WORKSTATION OFFLINE"}
            </text>
        </svg>
    );
}


/* ============================================================
   ENHANCED ACTIVITY 2
============================================================ */

function DesktopSetupActivity({
    workspace,
    commit,
    disabled,
}) {
    const [selectedCable, setSelectedCable] =
        useState("");

    const [hoveredPort, setHoveredPort] =
        useState("");

    const [selectedPart, setSelectedPart] =
        useState("");

    const [view, setView] =
        useState("front");

    const [feedback, setFeedback] =
        useState({
            type: "info",
            message:
                "Select a cable and connect it to its matching port.",
        });

    const [confirmReset, setConfirmReset] =
        useState(false);

    const desktop =
        workspace.desktop;

    const connectedCount =
        DESKTOP_CONNECTIONS.filter(
            ({ id }) =>
                desktop.connections[id] === true
        ).length;

    const totalConnections =
        DESKTOP_CONNECTIONS.length;

    const allConnected =
        connectedCount === totalConnections;

    const connectionLocked =
        disabled ||
        desktop.poweredOn;

    const selectedDefinition =
        DESKTOP_CONNECTIONS.find(
            (item) =>
                item.id === selectedCable
        );

    const selectedDetails =
        DESKTOP_PORT_DETAILS[selectedCable];

    function notify(type, message) {
        setFeedback({
            type,
            message,
        });
    }

    /* ========================================================
       SELECT A CABLE
    ======================================================== */

    function selectCable(id) {
        if (disabled) {
            return;
        }

        if (desktop.poweredOn) {
            notify(
                "warning",
                "Shut down the workstation before changing its connections."
            );

            return;
        }

        if (
            !DESKTOP_CONNECTIONS.some(
                (item) => item.id === id
            )
        ) {
            return;
        }

        if (
            desktop.connections[id] === true
        ) {
            notify(
                "info",
                "This cable is already connected. Disconnect it first if you want to reconnect it."
            );

            return;
        }

        if (selectedCable === id) {
            setSelectedCable("");

            notify(
                "info",
                "Cable selection cancelled."
            );

            return;
        }

        setSelectedCable(id);

        setView("rear");

        const details =
            DESKTOP_PORT_DETAILS[id];

        notify(
            "info",
            `${details.connector} cable selected. Choose its matching ${details.label} port.`
        );
    }

    /* ========================================================
       CONNECT CABLE

       Explicitly sets connection to true.
       Never toggles a successful connection.
    ======================================================== */

    function connectCable(
        cableId,
        portId
    ) {
        if (disabled) {
            return;
        }

        if (desktop.poweredOn) {
            notify(
                "warning",
                "Shut down the desktop before connecting another cable."
            );

            return;
        }

        const cable =
            DESKTOP_CONNECTIONS.find(
                (item) =>
                    item.id === cableId
            );

        const port =
            DESKTOP_PORT_DETAILS[portId];

        if (!cable) {
            notify(
                "warning",
                "Select a cable from the available cables first."
            );

            return;
        }

        if (!port) {
            notify(
                "error",
                "The selected port is not supported."
            );

            return;
        }

        if (cableId !== portId) {
            const expected =
                DESKTOP_PORT_DETAILS[cableId];

            notify(
                "error",
                `${cable.cable} does not match ${port.label}. Connect it to ${expected.label} instead.`
            );

            return;
        }

        if (
            desktop.connections[portId] === true
        ) {
            notify(
                "info",
                "This cable is already connected."
            );

            setSelectedCable("");

            return;
        }

        commit((previous) => {
            const current =
                previous.desktop;

            if (
                current.poweredOn ||
                current.connections[portId] === true
            ) {
                return {};
            }

            return {
                desktop: {
                    ...current,

                    connections: {
                        ...current.connections,

                        [portId]: true,
                    },

                    poweredOn: false,
                },
            };
        });

        setSelectedCable("");

        setHoveredPort("");

        const nextCount =
            connectedCount + 1;

        notify(
            "success",

            nextCount === totalConnections

                ? "All four cables are connected successfully. You can now power on the desktop."

                : `${cable.cable} connected successfully to ${port.label}. ${nextCount}/${totalConnections} connections complete.`
        );
    }

    /* ========================================================
       CLICK-TO-CONNECT
    ======================================================== */

    function connectSelected(portId) {
        connectCable(
            selectedCable,
            portId
        );
    }

    /* ========================================================
       DISCONNECT CABLE

       Explicitly sets connection to false.
    ======================================================== */

    function disconnectCable(id) {
        if (disabled) {
            return;
        }

        if (desktop.poweredOn) {
            notify(
                "warning",
                "Shut down the desktop before disconnecting a cable."
            );

            return;
        }

        if (
            desktop.connections[id] !== true
        ) {
            return;
        }

        const cable =
            DESKTOP_CONNECTIONS.find(
                (item) => item.id === id
            );

        if (!cable) {
            return;
        }

        commit((previous) => {
            const current =
                previous.desktop;

            if (current.poweredOn) {
                return {};
            }

            return {
                desktop: {
                    ...current,

                    connections: {
                        ...current.connections,

                        [id]: false,
                    },

                    poweredOn: false,

                    setupCompleted: false,

                    startedSuccessfully: false,
                },
            };
        });

        setSelectedCable("");

        setHoveredPort("");

        notify(
            "info",
            `${cable.cable} disconnected. Reconnect it before starting the desktop.`
        );
    }

    /* ========================================================
       DRAG-AND-DROP
    ======================================================== */

    function handleDragStart(
        event,
        id
    ) {
        if (
            connectionLocked ||
            desktop.connections[id]
        ) {
            event.preventDefault();

            return;
        }

        event.dataTransfer.effectAllowed =
            "move";

        event.dataTransfer.setData(
            "application/x-ab-desktop-cable",
            id
        );

        event.dataTransfer.setData(
            "text/plain",
            id
        );

        setSelectedCable(id);

        setView("rear");

        notify(
            "info",
            "Drag the cable onto its matching connection port."
        );
    }

    function handleDragOver(
        event,
        portId
    ) {
        if (
            connectionLocked ||
            desktop.connections[portId]
        ) {
            return;
        }

        /*
           Required for HTML drag-and-drop.

           Without preventDefault(), browsers
           normally reject the drop operation.
        */

        event.preventDefault();

        event.dataTransfer.dropEffect =
            "move";

        setHoveredPort(portId);
    }

    function handleDragLeave(
        event,
        portId
    ) {
        /*
           Ignore transitions between elements
           inside the same port.
        */

        if (
            event.relatedTarget instanceof Node &&
            event.currentTarget.contains(
                event.relatedTarget
            )
        ) {
            return;
        }

        setHoveredPort((current) =>
            current === portId
                ? ""
                : current
        );
    }

    function handleDrop(
        event,
        portId
    ) {
        event.preventDefault();

        event.stopPropagation();

        setHoveredPort("");

        if (connectionLocked) {
            return;
        }

        const cableId =
            event.dataTransfer.getData(
                "application/x-ab-desktop-cable"
            ) ||
            event.dataTransfer.getData(
                "text/plain"
            );

        /*
           Use the dragged cable ID directly.

           Do not depend on a potentially stale
           selectedCable state during a drop.
        */

        connectCable(
            cableId,
            portId
        );
    }

    function handleDragEnd() {
        setHoveredPort("");
    }

    /* ========================================================
       POWER CONTROL
    ======================================================== */

    function togglePower() {
        if (disabled) {
            return;
        }

        if (desktop.poweredOn) {
            commit((previous) => ({
                desktop: {
                    ...previous.desktop,

                    poweredOn: false,
                },
            }));

            notify(
                "info",
                "The desktop has been shut down safely. You may now change its cable connections."
            );

            return;
        }

        const missing =
            DESKTOP_CONNECTIONS.filter(
                ({ id }) =>
                    desktop.connections[id] !== true
            );

        if (missing.length > 0) {
            setView("rear");

            notify(
                "warning",
                "The desktop cannot start. Missing connections: " +
                missing
                    .map(
                        (item) => item.cable
                    )
                    .join(", ") +
                "."
            );

            return;
        }

        commit((previous) => {
            const current =
                previous.desktop;

            const ready =
                DESKTOP_CONNECTIONS.every(
                    ({ id }) =>
                        current.connections[id] === true
                );

            if (!ready) {
                return {};
            }

            return {
                desktop: {
                    ...current,

                    poweredOn: true,

                    setupCompleted: true,

                    startedSuccessfully: true,
                },
            };
        });

        setSelectedCable("");

        setHoveredPort("");

        setView("front");

        notify(
            "success",
            "Excellent! All connections are correct. The desktop has started successfully and the workstation is ready."
        );
    }

    /* ========================================================
       RESET ONLY DESKTOP ACTIVITY

       Does not reset other laboratory activities.
    ======================================================== */

    function resetDesktop() {
        if (disabled) {
            return;
        }

        commit((previous) => ({
            desktop: {
                ...previous.desktop,

                connections: {
                    monitor: false,
                    keyboard: false,
                    mouse: false,
                    power: false,
                },

                poweredOn: false,

                setupCompleted: false,

                startedSuccessfully: false,
            },
        }));

        setSelectedCable("");

        setHoveredPort("");

        setSelectedPart("");

        setView("rear");

        setConfirmReset(false);

        notify(
            "info",
            "Desktop setup has been reset. Select a cable to begin again."
        );
    }

    /* ========================================================
       RENDER
    ======================================================== */

    return (
        <div className="cc2-desktop-activity">

            <SectionHeading
                number="02"
                title="Set Up a Desktop Workstation"
                description="Connect the monitor, keyboard, mouse and power supply to their matching ports. Start the desktop after completing every connection."
            />

            {/* =================================================
                STATUS BAR
            ================================================= */}

            <div className="cc2-status-bar">
                <div className="cc2-status-main">
                    <span
                        className={`
                            cc2-status-icon

                            ${desktop.poweredOn
                                ? "cc2-status-icon--on"
                                : ""
                            }
                        `}
                    >
                        <Power size={22} />
                    </span>

                    <div>
                        <strong>
                            {desktop.poweredOn
                                ? "Workstation running"
                                : "Workstation powered off"}
                        </strong>

                        <small>
                            {connectedCount} of{" "}
                            {totalConnections} cables connected
                        </small>
                    </div>
                </div>

                <div className="cc2-status-actions">
                    <button
                        type="button"
                        className={`
                            cc2-action

                            ${desktop.poweredOn
                                ? "cc2-action--danger"
                                : "cc2-action--primary"
                            }
                        `}
                        disabled={disabled}
                        onClick={togglePower}
                    >
                        <Power size={17} />

                        {desktop.poweredOn
                            ? "Shut Down"
                            : "Power On"}
                    </button>

                    <button
                        type="button"
                        className="cc2-action"
                        disabled={disabled}
                        onClick={() =>
                            setConfirmReset(true)
                        }
                    >
                        <RotateCcw size={16} />

                        Reset Setup
                    </button>
                </div>
            </div>

            {/* =================================================
                PROGRESS
            ================================================= */}

            <div className="cc2-progress-panel">
                <div className="cc2-progress-heading">
                    <div>
                        <strong>
                            Workstation preparation
                        </strong>

                        <small>
                            Complete all connections
                            before starting the desktop.
                        </small>
                    </div>

                    <span>
                        {Math.round(
                            connectedCount /
                            totalConnections *
                            100
                        )}%
                    </span>
                </div>

                <ProgressBar
                    value={
                        connectedCount /
                        totalConnections *
                        100
                    }
                />

                <div className="cc2-progress-steps">
                    {DESKTOP_CONNECTIONS.map(
                        (item) => {
                            const Icon =
                                item.icon;

                            const complete =
                                desktop.connections[item.id];

                            return (
                                <div
                                    key={item.id}
                                    className={`
                                        cc2-progress-step

                                        ${complete
                                            ? "cc2-progress-step--done"
                                            : ""
                                        }
                                    `}
                                >
                                    <Icon size={19} />

                                    <span>
                                        {item.id === "monitor"
                                            ? "Monitor"
                                            : item.id === "keyboard"
                                                ? "Keyboard"
                                                : item.id === "mouse"
                                                    ? "Mouse"
                                                    : "Power"}
                                    </span>

                                    {complete ? (
                                        <CheckCircle2
                                            size={15}
                                        />
                                    ) : (
                                        <Circle
                                            size={15}
                                        />
                                    )}
                                </div>
                            );
                        }
                    )}
                </div>
            </div>

            {/* =================================================
                PERSISTENT FEEDBACK

                Visible before the cable area.
            ================================================= */}

            <div
                className={`
                    cc2-feedback
                    cc2-feedback--${feedback.type}
                `}
                role="status"
                aria-live="polite"
            >
                {feedback.type === "success" ? (
                    <CheckCircle2 size={21} />
                ) : feedback.type === "error" ||
                    feedback.type === "warning" ? (
                    <AlertCircle size={21} />
                ) : (
                    <Info size={21} />
                )}

                <div>
                    <strong>
                        {feedback.type === "success"
                            ? "Successful"
                            : feedback.type === "error"
                                ? "Incorrect connection"
                                : feedback.type === "warning"
                                    ? "Attention required"
                                    : "Laboratory instruction"}
                    </strong>

                    <p>
                        {feedback.message}
                    </p>
                </div>
            </div>

            {/* =================================================
                CONNECTION WORKSPACE
            ================================================= */}

            <div className="cc2-connection-workspace">

                {/* Cable tray */}

                <section className="cc2-cable-tray">
                    <div className="cc2-panel-heading">
                        <Cable size={23} />

                        <div>
                            <h3>
                                Cable Tray
                            </h3>

                            <p>
                                Select or drag a cable
                            </p>
                        </div>
                    </div>

                    <div className="cc2-cable-items">
                        {DESKTOP_CONNECTIONS.map(
                            (item) => {
                                const Icon =
                                    item.icon;

                                const connected =
                                    desktop.connections[item.id];

                                const selected =
                                    selectedCable === item.id;

                                const details =
                                    DESKTOP_PORT_DETAILS[item.id];

                                return (
                                    <button
                                        type="button"
                                        key={item.id}
                                        draggable={
                                            !connectionLocked &&
                                            !connected
                                        }
                                        disabled={
                                            connectionLocked ||
                                            connected
                                        }
                                        aria-pressed={
                                            selected
                                        }
                                        onClick={() =>
                                            selectCable(
                                                item.id
                                            )
                                        }
                                        onDragStart={(event) =>
                                            handleDragStart(
                                                event,
                                                item.id
                                            )
                                        }
                                        onDragEnd={
                                            handleDragEnd
                                        }
                                        className={`
                                            cc2-cable-card

                                            ${selected
                                                ? "cc2-cable-card--selected"
                                                : ""
                                            }

                                            ${connected
                                                ? "cc2-cable-card--connected"
                                                : ""
                                            }
                                        `}
                                        style={{
                                            "--cc2-cable-color":
                                                details.color,
                                        }}
                                    >
                                        <div className="cc2-cable-card-header">
                                            <Icon size={20} />

                                            <strong>
                                                {item.cable}
                                            </strong>

                                            {connected && (
                                                <CheckCircle2
                                                    size={18}
                                                />
                                            )}
                                        </div>

                                        <DesktopCableConnector
                                            type={item.id}
                                            connected={
                                                connected
                                            }
                                            selected={
                                                selected
                                            }
                                        />

                                        <div className="cc2-cable-card-footer">
                                            <span>
                                                {details.connector}
                                            </span>

                                            <small>
                                                {connected
                                                    ? "Connected"
                                                    : selected
                                                        ? "Selected"
                                                        : "Click or drag"}
                                            </small>
                                        </div>
                                    </button>
                                );
                            }
                        )}
                    </div>

                    {selectedDefinition && (
                        <div className="cc2-selected-cable">
                            <div>
                                <Cable size={19} />

                                <strong>
                                    Selected cable
                                </strong>
                            </div>

                            <p>
                                {selectedDefinition.cable}
                            </p>

                            <small>
                                {selectedDetails.description}
                            </small>

                            <button
                                type="button"
                                className="cc2-action"
                                onClick={() => {
                                    setSelectedCable("");

                                    notify(
                                        "info",
                                        "Cable selection cancelled."
                                    );
                                }}
                            >
                                <X size={15} />

                                Cancel Selection
                            </button>
                        </div>
                    )}
                </section>

                {/* System unit */}

                <section className="cc2-system-workspace">
                    <div className="cc2-panel-heading">
                        <Cpu size={24} />

                        <div>
                            <h3>
                                System Unit Connections
                            </h3>

                            <p>
                                Connect cables directly
                                to the rear ports.
                            </p>
                        </div>
                    </div>

                    <DesktopRearPanel
                        desktop={desktop}
                        selectedCable={
                            selectedCable
                        }
                        hoveredPort={
                            hoveredPort
                        }
                        disabled={
                            disabled
                        }
                        onConnect={
                            connectSelected
                        }
                        onDisconnect={
                            disconnectCable
                        }
                        onDragOver={
                            handleDragOver
                        }
                        onDragLeave={
                            handleDragLeave
                        }
                        onDrop={
                            handleDrop
                        }
                    />

                    {desktop.poweredOn && (
                        <div className="cc2-powered-notice">
                            <LockIndicator />

                            <span>
                                Workstation running.
                                Shut down before changing
                                cable connections.
                            </span>
                        </div>
                    )}
                </section>
            </div>

            {/* =================================================
                LIVE COMPUTER VIEWER
            ================================================= */}

            <section className="cc2-live-preview">
                <div className="cc2-preview-heading">
                    <div>
                        <h3>
                            Live Workstation Preview
                        </h3>

                        <p>
                            Observe how the connected
                            components form a working
                            desktop computer.
                        </p>
                    </div>

                    <div className="cc2-view-tabs">
                        <button
                            type="button"
                            className={
                                view === "front"
                                    ? "cc2-view-active"
                                    : ""
                            }
                            onClick={() =>
                                setView("front")
                            }
                        >
                            <Monitor size={16} />

                            Front View
                        </button>

                        <button
                            type="button"
                            className={
                                view === "rear"
                                    ? "cc2-view-active"
                                    : ""
                            }
                            onClick={() =>
                                setView("rear")
                            }
                        >
                            <Cable size={16} />

                            Connection View
                        </button>
                    </div>
                </div>

                {view === "front" ? (
                    <ComputerViewer
                        device="desktop"
                        desktop={desktop}
                        laptop={
                            workspace.laptop
                        }
                        selectedPart={
                            selectedPart
                        }
                        onInspect={
                            setSelectedPart
                        }
                        onPower={
                            togglePower
                        }
                        interactivePower
                        disabled={
                            disabled
                        }
                    >
                        <ActionButton
                            variant={
                                desktop.poweredOn
                                    ? "danger"
                                    : "primary"
                            }
                            disabled={
                                disabled
                            }
                            onClick={
                                togglePower
                            }
                        >
                            <Power size={18} />

                            {desktop.poweredOn
                                ? "Shut Down Desktop"
                                : "Start Desktop"}
                        </ActionButton>

                        <span className="cc-muted">
                            {connectedCount}/
                            {totalConnections}{" "}
                            connections ready
                        </span>
                    </ComputerViewer>
                ) : (
                    <DesktopConnectionDiagram
                        desktop={
                            desktop
                        }
                    />
                )}
            </section>

            {/* =================================================
                COMPLETION CHECKLIST
            ================================================= */}

            <section className="cc2-final-checklist">
                <div className="cc2-panel-heading">
                    <ClipboardCheck size={24} />

                    <div>
                        <h3>
                            Desktop Setup Checklist
                        </h3>

                        <p>
                            Complete every requirement
                        </p>
                    </div>
                </div>

                {DESKTOP_CONNECTIONS.map(
                    (item) => (
                        <Task
                            key={item.id}
                            complete={
                                desktop.connections[item.id]
                            }
                        >
                            {item.name}
                        </Task>
                    )
                )}

                <Task
                    complete={
                        allConnected &&
                        desktop.startedSuccessfully
                    }
                >
                    Start the desktop successfully
                </Task>

                {allConnected &&
                    desktop.setupCompleted &&
                    desktop.startedSuccessfully ? (
                    <div className="cc2-completed">
                        <Trophy size={32} />

                        <div>
                            <h3>
                                Desktop Setup Completed
                            </h3>

                            <p>
                                You have successfully
                                connected and started
                                the desktop workstation.
                                You may continue to the
                                laptop activity.
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="cc2-learning-note">
                        <Lightbulb size={22} />

                        <div>
                            <strong>
                                Learning objective
                            </strong>

                            <p>
                                Unlike a laptop, a
                                conventional desktop
                                workstation uses separate
                                components connected
                                through cables. The
                                monitor displays output,
                                the keyboard and mouse
                                provide input, and the
                                power supply provides
                                electrical power.
                            </p>
                        </div>
                    </div>
                )}
            </section>

            {/* =================================================
                RESET CONFIRMATION
            ================================================= */}

            {confirmReset && (
                <div className="cc2-reset-backdrop">
                    <div
                        className="cc2-reset-dialog"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="cc2-reset-title"
                    >
                        <div className="cc2-reset-heading">
                            <RotateCcw size={23} />

                            <h3 id="cc2-reset-title">
                                Reset Desktop Setup?
                            </h3>
                        </div>

                        <p>
                            This will disconnect all
                            desktop cables and turn off
                            the workstation. Your
                            exploration, laptop,
                            comparison and assessment
                            progress will remain saved.
                        </p>

                        <div className="cc2-reset-actions">
                            <button
                                type="button"
                                className="cc2-action"
                                onClick={() =>
                                    setConfirmReset(false)
                                }
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="cc2-action cc2-action--danger"
                                disabled={disabled}
                                onClick={
                                    resetDesktop
                                }
                            >
                                Reset Desktop
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}


/* ============================================================
   POWER SAFETY INDICATOR
============================================================ */

function LockIndicator() {
    return (
        <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <rect
                x="4"
                y="10"
                width="16"
                height="11"
                rx="2"
            />

            <path
                d="M8 10 V7 A4 4 0 0 1 16 7 V10"
            />

            <path
                d="M12 14 V17"
            />
        </svg>
    );
}

/* ============================================================
   ACTIVITY 3 — LAPTOP OPERATION
============================================================ */

function LaptopOperationActivity({
    workspace,
    commit,
    disabled,
}) {
    const [selectedPart, setSelectedPart] =
        useState("");

    const [message, setMessage] =
        useState("");

    const laptop = workspace.laptop;

    function toggleLid() {
        if (disabled) return;

        const opening =
            !laptop.lidOpen;

        commit((previous) => ({
            laptop: {
                ...previous.laptop,

                lidOpen: opening,

                openedLid:
                    previous.laptop.openedLid ||
                    opening,

                poweredOn:
                    opening
                        ? previous.laptop.poweredOn
                        : false,
            },
        }));

        setMessage(
            opening
                ? "The laptop is open. You can now access its screen, keyboard and touchpad."
                : "The laptop lid is closed. This simulation turns the screen and computer off."
        );
    }

    function toggleCharger() {
        if (disabled) return;

        const connecting =
            !laptop.chargerConnected;

        commit((previous) => {
            const nextLaptop = {
                ...previous.laptop,

                chargerConnected: connecting,

                connectedCharger:
                    previous.laptop.connectedCharger ||
                    connecting,
            };

            if (
                !connecting &&
                previous.laptop.poweredOn &&
                previous.laptop.batteryLevel > 0
            ) {
                nextLaptop.demonstratedBattery =
                    true;
            }

            if (
                !connecting &&
                previous.laptop.batteryLevel <= 0
            ) {
                nextLaptop.poweredOn = false;
            }

            nextLaptop.completed =
                nextLaptop.completed ||
                (
                    nextLaptop.openedLid &&
                    nextLaptop.connectedCharger &&
                    nextLaptop.startedSuccessfully &&
                    nextLaptop.demonstratedBattery
                );

            return {
                laptop: nextLaptop,
            };
        });

        setMessage(
            connecting
                ? "Charger connected. The laptop has access to external power."
                : laptop.poweredOn &&
                    laptop.batteryLevel > 0
                    ? "The charger is disconnected, but the laptop continues working using its built-in battery."
                    : "Charger disconnected. The battery remains available."
        );
    }

    function togglePower() {
        if (disabled) return;

        if (laptop.poweredOn) {
            commit((previous) => ({
                laptop: {
                    ...previous.laptop,

                    poweredOn: false,
                },
            }));

            setMessage(
                "The laptop has been shut down."
            );

            return;
        }

        if (!laptop.lidOpen) {
            setMessage(
                "Open the laptop lid before starting it."
            );

            return;
        }

        if (
            laptop.batteryLevel <= 0 &&
            !laptop.chargerConnected
        ) {
            setMessage(
                "The battery is empty. Connect the charger first."
            );

            return;
        }

        commit((previous) => ({
            laptop: {
                ...previous.laptop,

                poweredOn: true,

                startedSuccessfully: true,
            },
        }));

        setMessage(
            laptop.chargerConnected
                ? "Laptop started successfully with the charger connected."
                : "Laptop started successfully using its battery."
        );
    }

    const steps = [
        {
            complete: laptop.openedLid,

            text: "Open the laptop lid",
        },
        {
            complete:
                laptop.connectedCharger,

            text: "Connect the laptop charger",
        },
        {
            complete:
                laptop.startedSuccessfully,

            text: "Power on the laptop",
        },
        {
            complete:
                laptop.demonstratedBattery,

            text:
                "Disconnect the charger while the laptop is running",
        },
    ];

    return (
        <>
            <SectionHeading
                number="03"
                title="Operate a Laptop Computer"
                description="Open the laptop, connect its charger and start it. Then disconnect the charger to demonstrate portable battery operation."
            />

            <div className="cc-workspace-grid">
                <ComputerViewer
                    device="laptop"
                    desktop={workspace.desktop}
                    laptop={laptop}
                    selectedPart={selectedPart}
                    onInspect={setSelectedPart}
                    onPower={togglePower}
                    interactivePower
                    disabled={disabled}
                >
                    <div className="cc-laptop-controls">
                        <ActionButton
                            variant="secondary"
                            disabled={disabled}
                            onClick={toggleLid}
                        >
                            <Laptop size={18} />

                            {laptop.lidOpen
                                ? "Close Lid"
                                : "Open Lid"}
                        </ActionButton>

                        <ActionButton
                            variant="secondary"
                            disabled={disabled}
                            onClick={toggleCharger}
                        >
                            <Plug size={18} />

                            {laptop.chargerConnected
                                ? "Unplug Charger"
                                : "Connect Charger"}
                        </ActionButton>

                        <ActionButton
                            variant={
                                laptop.poweredOn
                                    ? "danger"
                                    : "primary"
                            }
                            disabled={
                                disabled ||
                                !laptop.lidOpen
                            }
                            onClick={togglePower}
                        >
                            <Power size={18} />

                            {laptop.poweredOn
                                ? "Shut Down"
                                : "Power On"}
                        </ActionButton>
                    </div>
                </ComputerViewer>

                <aside className="cc-panel">
                    <div className="cc-panel-heading">
                        <div>
                            <h3>Laptop Control Centre</h3>

                            <p>
                                Monitor the computer
                            </p>
                        </div>

                        <BatteryCharging size={25} />
                    </div>

                    <div className="cc-battery-card">
                        <div className="cc-battery-heading">
                            {laptop.chargerConnected ? (
                                <BatteryCharging
                                    size={29}
                                />
                            ) : (
                                <Battery size={29} />
                            )}

                            <div>
                                <strong>
                                    {laptop.batteryLevel}%
                                </strong>

                                <p>
                                    Battery available
                                </p>
                            </div>
                        </div>

                        <ProgressBar
                            value={
                                laptop.batteryLevel
                            }
                        />

                        <div className="cc-status-list">
                            <div>
                                <span>Charger</span>

                                <strong>
                                    {laptop.chargerConnected
                                        ? "Connected"
                                        : "Disconnected"}
                                </strong>
                            </div>

                            <div>
                                <span>Lid</span>

                                <strong>
                                    {laptop.lidOpen
                                        ? "Open"
                                        : "Closed"}
                                </strong>
                            </div>

                            <div>
                                <span>Power source</span>

                                <strong>
                                    {laptop.chargerConnected
                                        ? "External power"
                                        : "Battery"}
                                </strong>
                            </div>

                            <div>
                                <span>Computer</span>

                                <strong>
                                    {laptop.poweredOn
                                        ? "Running"
                                        : "Off"}
                                </strong>
                            </div>
                        </div>
                    </div>

                    <h3>Practical Tasks</h3>

                    {steps.map((step) => (
                        <Task
                            key={step.text}
                            complete={step.complete}
                        >
                            {step.text}
                        </Task>
                    ))}

                    {laptop.completed && (
                        <Feedback type="success">
                            Laptop operation activity
                            completed.
                        </Feedback>
                    )}
                </aside>
            </div>

            {message && (
                <Feedback
                    type={
                        laptop.completed
                            ? "success"
                            : "info"
                    }
                >
                    {message}
                </Feedback>
            )}

            <div className="cc-learning-note">
                <Lightbulb size={22} />

                <div>
                    <strong>
                        What makes a laptop portable?
                    </strong>

                    <p>
                        Its screen, keyboard,
                        touchpad and battery are
                        integrated into one compact
                        computer. This allows it to be
                        carried and used away from a
                        permanent workstation.
                    </p>
                </div>
            </div>
        </>
    );
}

/* ============================================================
   ACTIVITY 4 — COMPARISON
============================================================ */

function ComparisonActivity({
    workspace,
    commit,
    disabled,
}) {
    const [reviewIndex, setReviewIndex] =
        useState(0);

    const index = disabled
        ? reviewIndex
        : workspace.comparisonIndex;

    const question =
        COMPARISONS[index];

    const answer =
        workspace.comparisons[
        question.id
        ];

    const answeredCount =
        Object.keys(
            workspace.comparisons
        ).length;

    function navigate(index) {
        const next = clampIndex(
            index,
            COMPARISONS.length
        );

        if (disabled) {
            setReviewIndex(next);

            return;
        }

        commit({
            comparisonIndex: next,
        });
    }

    function selectAnswer(value) {
        if (disabled) return;

        commit((previous) => ({
            comparisons: {
                ...previous.comparisons,

                [question.id]: value,
            },
        }));
    }

    return (
        <>
            <SectionHeading
                number="04"
                title="Compare Both Computers"
                description="Study the characteristics of desktop and laptop computers, then identify which computer matches each feature."
            />

            <div className="cc-comparison-table-wrap">
                <table className="cc-comparison-table">
                    <thead>
                        <tr>
                            <th>Feature</th>

                            <th>
                                <Monitor size={20} />

                                Desktop
                            </th>

                            <th>
                                <Laptop size={20} />

                                Laptop
                            </th>
                        </tr>
                    </thead>

                    <tbody>
                        {[
                            [
                                "Portability",
                                "Usually stationary",
                                "Designed to be portable",
                            ],
                            [
                                "Screen",
                                "Usually separate",
                                "Built-in",
                            ],
                            [
                                "Keyboard",
                                "Usually separate",
                                "Built-in",
                            ],
                            [
                                "Pointer control",
                                "Usually external mouse",
                                "Built-in touchpad",
                            ],
                            [
                                "Power",
                                "External power source",
                                "Battery or charger",
                            ],
                            [
                                "Desk space",
                                "Usually more space",
                                "Usually less space",
                            ],
                            [
                                "Common tasks",
                                "Documents, learning and browsing",
                                "Documents, learning and browsing",
                            ],
                        ].map(
                            ([
                                feature,
                                desktop,
                                laptop,
                            ]) => (
                                <tr key={feature}>
                                    <th>{feature}</th>

                                    <td>{desktop}</td>

                                    <td>{laptop}</td>
                                </tr>
                            )
                        )}
                    </tbody>
                </table>
            </div>

            <div className="cc-question-panel">
                <div className="cc-question-top">
                    <span className="cc-eyebrow">
                        COMPARISON {index + 1} OF{" "}
                        {COMPARISONS.length}
                    </span>

                    <span className="cc-counter">
                        {answeredCount}/
                        {COMPARISONS.length}
                    </span>
                </div>

                <ProgressBar
                    value={
                        answeredCount /
                        COMPARISONS.length *
                        100
                    }
                />

                <h3>{question.title}</h3>

                <p>{question.question}</p>

                <div className="cc-answer-grid">
                    {question.options.map(
                        (option) => (
                            <button
                                key={option.id}
                                type="button"
                                disabled={disabled}
                                aria-pressed={
                                    answer ===
                                    option.id
                                }
                                className={
                                    `cc-answer ${answer ===
                                        option.id
                                        ? "cc-answer--selected"
                                        : ""
                                    }`
                                }
                                onClick={() =>
                                    selectAnswer(
                                        option.id
                                    )
                                }
                            >
                                {option.id ===
                                    "desktop" ? (
                                    <Monitor size={26} />
                                ) : option.id ===
                                    "laptop" ? (
                                    <Laptop size={26} />
                                ) : (
                                    <Layers size={26} />
                                )}

                                <strong>
                                    {option.label}
                                </strong>

                                {answer ===
                                    option.id && (
                                        <CheckCircle2
                                            size={19}
                                        />
                                    )}
                            </button>
                        )
                    )}
                </div>

                {answer && (
                    <Feedback
                        type={
                            answer ===
                                question.answer
                                ? "success"
                                : "warning"
                        }
                    >
                        <strong>
                            {answer ===
                                question.answer
                                ? "Correct!"
                                : "Consider the difference again."}
                        </strong>

                        {" "}

                        {question.explanation}
                    </Feedback>
                )}

                <div className="cc-question-navigation">
                    <ActionButton
                        variant="secondary"
                        disabled={index === 0}
                        onClick={() =>
                            navigate(index - 1)
                        }
                    >
                        <ArrowLeft size={17} />

                        Previous
                    </ActionButton>

                    <div className="cc-question-dots">
                        {COMPARISONS.map(
                            (item, position) => (
                                <button
                                    key={item.id}
                                    type="button"
                                    aria-label={
                                        `Comparison ${position + 1}`
                                    }
                                    className={
                                        `cc-question-dot ${position ===
                                            index
                                            ? "cc-question-dot--active"
                                            : ""
                                        } ${workspace.comparisons[
                                            item.id
                                        ]
                                            ? "cc-question-dot--answered"
                                            : ""
                                        }`
                                    }
                                    onClick={() =>
                                        navigate(
                                            position
                                        )
                                    }
                                >
                                    {position + 1}
                                </button>
                            )
                        )}
                    </div>

                    <ActionButton
                        disabled={
                            index ===
                            COMPARISONS.length - 1
                        }
                        onClick={() =>
                            navigate(index + 1)
                        }
                    >
                        Next

                        <ArrowRight size={17} />
                    </ActionButton>
                </div>
            </div>
        </>
    );
}

/* ============================================================
   ACTIVITY 5 — PRACTICAL ASSESSMENT
============================================================ */

function AssessmentActivity({
    workspace,
    commit,
    disabled,
    progress,
}) {
    const [reviewIndex, setReviewIndex] =
        useState(0);

    const index = disabled
        ? reviewIndex
        : workspace.assessmentIndex;

    const question =
        ASSESSMENT[index];

    const Icon =
        question.icon;

    const answer =
        workspace.assessment[
        question.id
        ];

    const answeredCount =
        Object.keys(
            workspace.assessment
        ).length;

    function navigate(index) {
        const next = clampIndex(
            index,
            ASSESSMENT.length
        );

        if (disabled) {
            setReviewIndex(next);

            return;
        }

        commit({
            assessmentIndex: next,
        });
    }

    function chooseAnswer(value) {
        if (disabled) return;

        commit((previous) => ({
            assessment: {
                ...previous.assessment,

                [question.id]: value,
            },
        }));
    }

    return (
        <>
            <SectionHeading
                number="05"
                title="Practical Assessment"
                description="Apply what you have learned. Read each situation carefully and choose the most suitable computer."
            />

            <div className="cc-assessment-layout">
                <div className="cc-question-panel">
                    <div className="cc-question-top">
                        <span className="cc-eyebrow">
                            SCENARIO {index + 1} OF{" "}
                            {ASSESSMENT.length}
                        </span>

                        <span className="cc-counter">
                            {answeredCount}/
                            {ASSESSMENT.length}
                        </span>
                    </div>

                    <ProgressBar
                        value={
                            answeredCount /
                            ASSESSMENT.length *
                            100
                        }
                    />

                    <div className="cc-scenario">
                        <div className="cc-scenario-icon">
                            <Icon size={42} />
                        </div>

                        <div>
                            <span className="cc-eyebrow">
                                REAL-LIFE SITUATION
                            </span>

                            <h3>
                                {question.title}
                            </h3>

                            <p>
                                {question.description}
                            </p>
                        </div>
                    </div>

                    <h3 className="cc-question-text">
                        {question.question}
                    </h3>

                    <div className="cc-answer-grid">
                        {question.options.map(
                            (option) => (
                                <button
                                    key={option.id}
                                    type="button"
                                    disabled={disabled}
                                    aria-pressed={
                                        answer ===
                                        option.id
                                    }
                                    className={
                                        `cc-answer ${answer ===
                                            option.id
                                            ? "cc-answer--selected"
                                            : ""
                                        }`
                                    }
                                    onClick={() =>
                                        chooseAnswer(
                                            option.id
                                        )
                                    }
                                >
                                    {option.id ===
                                        "desktop" ? (
                                        <Monitor
                                            size={29}
                                        />
                                    ) : option.id ===
                                        "laptop" ? (
                                        <Laptop
                                            size={29}
                                        />
                                    ) : (
                                        <Layers
                                            size={29}
                                        />
                                    )}

                                    <strong>
                                        {option.label}
                                    </strong>

                                    {answer ===
                                        option.id && (
                                            <CheckCircle2
                                                size={19}
                                            />
                                        )}
                                </button>
                            )
                        )}
                    </div>

                    {answer && (
                        <Feedback>
                            Your answer has been
                            recorded. You may change
                            it before submitting.
                        </Feedback>
                    )}

                    <div className="cc-question-navigation">
                        <ActionButton
                            variant="secondary"
                            disabled={index === 0}
                            onClick={() =>
                                navigate(index - 1)
                            }
                        >
                            <ArrowLeft size={17} />

                            Previous
                        </ActionButton>

                        <ActionButton
                            disabled={
                                index ===
                                ASSESSMENT.length - 1
                            }
                            onClick={() =>
                                navigate(index + 1)
                            }
                        >
                            Next Scenario

                            <ArrowRight size={17} />
                        </ActionButton>
                    </div>
                </div>

                <aside className="cc-panel">
                    <div className="cc-panel-heading">
                        <div>
                            <h3>Assessment Navigator</h3>

                            <p>
                                Review your answers
                            </p>
                        </div>

                        <ClipboardCheck size={24} />
                    </div>

                    {ASSESSMENT.map(
                        (item, position) => (
                            <button
                                key={item.id}
                                type="button"
                                className={
                                    `cc-assessment-item ${index ===
                                        position
                                        ? "cc-assessment-item--active"
                                        : ""
                                    }`
                                }
                                onClick={() =>
                                    navigate(position)
                                }
                            >
                                <span className="cc-question-number">
                                    {position + 1}
                                </span>

                                <span>
                                    {item.title}
                                </span>

                                {workspace.assessment[
                                    item.id
                                ] ? (
                                    <CheckCircle2
                                        size={18}
                                        className="cc-green"
                                    />
                                ) : (
                                    <Circle size={18} />
                                )}
                            </button>
                        )
                    )}

                    <div className="cc-assessment-summary">
                        <h3>
                            Laboratory Requirements
                        </h3>

                        <Task
                            complete={
                                progress.explored ===
                                10
                            }
                        >
                            Explore both computers
                        </Task>

                        <Task
                            complete={
                                progress.desktopComplete
                            }
                        >
                            Complete desktop setup
                        </Task>

                        <Task
                            complete={
                                progress.laptopComplete
                            }
                        >
                            Complete laptop operation
                        </Task>

                        <Task
                            complete={
                                progress.compared ===
                                COMPARISONS.length
                            }
                        >
                            Complete comparison
                        </Task>

                        <Task
                            complete={
                                answeredCount ===
                                ASSESSMENT.length
                            }
                        >
                            Answer all scenarios
                        </Task>
                    </div>
                </aside>
            </div>

            {progress.ready ? (
                <div className="cc-completion">
                    <div className="cc-completion-icon">
                        <Trophy size={34} />
                    </div>

                    <div>
                        <h3>
                            Laboratory Activities
                            Completed
                        </h3>

                        <p>
                            You have completed all
                            practical activities and
                            answered every assessment
                            question. Use the Submit
                            Laboratory button below
                            to receive your result.
                        </p>
                    </div>
                </div>
            ) : (
                <Feedback type="warning">
                    Complete every practical activity
                    and answer all questions before
                    submitting the laboratory.
                </Feedback>
            )}
        </>
    );
}

/* ============================================================
   MAIN ENGINE
============================================================ */

export default function ComputerComparisonLab({
    state = EMPTY_COMPARISON,

    configuration = {},

    disabled = false,

    onChange,
}) {
    const workspace = useMemo(
        () => normalizeState(state),
        [state]
    );

    const progress = useMemo(
        () => getProgress(workspace),
        [workspace]
    );

    const [reviewSection, setReviewSection] =
        useState(workspace.activeSection);

    const [showReset, setShowReset] =
        useState(false);

    const [engineError, setEngineError] =
        useState("");

    const readOnly =
        disabled ||
        typeof onChange !== "function";

    const activeSection = readOnly
        ? reviewSection
        : workspace.activeSection;

    const activeIndex =
        SECTIONS.findIndex(
            (section) =>
                section.id === activeSection
        );

    /*
       The shared session controller remains
       the source of truth.

       Every change emits a complete engine
       workspace through onChange.
    */

    function commit(change) {
        if (readOnly) return;

        try {
            const patch =
                typeof change === "function"
                    ? change(workspace)
                    : change;

            const next = normalizeState({
                ...workspace,

                ...patch,
            });

            onChange(next);

            setEngineError("");
        } catch (error) {
            setEngineError(
                error?.message ||
                "Unable to update the laboratory workspace."
            );
        }
    }

    function changeSection(section) {
        if (
            !SECTIONS.some(
                (item) =>
                    item.id === section
            )
        ) {
            return;
        }

        if (readOnly) {
            setReviewSection(section);

            return;
        }

        commit({
            activeSection: section,
        });
    }

    function resetLaboratory() {
        if (readOnly) return;

        try {
            onChange(
                normalizeState(
                    EMPTY_COMPARISON
                )
            );

            setShowReset(false);

            setEngineError("");
        } catch (error) {
            setEngineError(
                error?.message ||
                "Unable to reset the laboratory."
            );
        }
    }

    function sectionComplete(id) {
        switch (id) {
            case "explore":
                return progress.explored === 10;

            case "desktop":
                return progress.desktopComplete;

            case "laptop":
                return progress.laptopComplete;

            case "compare":
                return (
                    progress.compared ===
                    COMPARISONS.length
                );

            case "assessment":
                return (
                    progress.assessed ===
                    ASSESSMENT.length
                );

            default:
                return false;
        }
    }

    function continueActivity() {
        if (activeIndex < SECTIONS.length - 1) {
            changeSection(
                SECTIONS[activeIndex + 1].id
            );
        }
    }

    const title =
        typeof configuration?.title === "string"
            ? configuration.title
            : "Computer Comparison Laboratory";

    return (
        <div className="cc-lab">
            {/* Laboratory header */}

            <header className="cc-hero">
                <div className="cc-hero-content">
                    <div className="cc-fta-brand"><img src="/branding/logofirst.JPG" alt="First Tech Academy"/><div><strong>FIRST TECH ACADEMY</strong><small>Education. simplified.</small></div></div>
                    <span className="cc-eyebrow">
                        FORM 1 · TERM 1 · LESSON 4
                    </span>

                    <h1>{title}</h1>

                    <p>
                        Desktop and Laptop Computers
                    </p>

                    <div className="cc-hero-tags">
                        <span>
                            <Monitor size={15} />

                            Desktop Setup
                        </span>

                        <span>
                            <Laptop size={15} />

                            Laptop Operation
                        </span>

                        <span>
                            <ClipboardCheck size={15} />

                            Practical Assessment
                        </span>
                    </div>
                </div>

                <div className="cc-hero-icon">
                    <Monitor size={65} />

                    <Laptop size={55} />
                </div>
            </header>

            {/* Overall progress */}

            <div className="cc-overall-progress">
                <div className="cc-progress-heading">
                    <div>
                        <strong>
                            Laboratory Progress
                        </strong>

                        <p>
                            {progress.completed} of{" "}
                            {progress.total}
                            {" tasks completed"}
                        </p>
                    </div>

                    <strong className="cc-percentage">
                        {progress.percentage}%
                    </strong>
                </div>

                <ProgressBar
                    value={progress.percentage}
                />
            </div>

            {/* Read-only and error notices */}

            {typeof onChange !== "function" ? (
                <Feedback type="warning">
                    The laboratory is not connected
                    to its session controller.
                    Workspace editing is unavailable.
                </Feedback>
            ) : disabled ? (
                <Feedback>
                    This workspace is currently
                    read-only. You can inspect
                    components and review activities.
                    Use the shared laboratory retry
                    control to begin another attempt
                    when available.
                </Feedback>
            ) : null}

            {engineError && (
                <Feedback type="warning">
                    {engineError}
                </Feedback>
            )}

            {/* Activity navigation */}

            <nav
                className="cc-section-nav"
                aria-label="Laboratory activities"
            >
                {SECTIONS.map(
                    (section, index) => {
                        const Icon =
                            section.icon;

                        const complete =
                            sectionComplete(
                                section.id
                            );

                        return (
                            <button
                                key={section.id}
                                type="button"
                                className={
                                    `cc-section-tab ${activeSection ===
                                        section.id
                                        ? "cc-section-tab--active"
                                        : ""
                                    }`
                                }
                                aria-current={
                                    activeSection ===
                                        section.id
                                        ? "step"
                                        : undefined
                                }
                                onClick={() =>
                                    changeSection(
                                        section.id
                                    )
                                }
                            >
                                <div className="cc-tab-icon">
                                    <Icon size={21} />
                                </div>

                                <div className="cc-tab-text">
                                    <small>
                                        ACTIVITY{" "}
                                        {index + 1}
                                    </small>

                                    <strong>
                                        {section.title}
                                    </strong>

                                    <span>
                                        {
                                            section.description
                                        }
                                    </span>
                                </div>

                                {complete && (
                                    <CheckCircle2
                                        className="cc-green"
                                        size={17}
                                    />
                                )}
                            </button>
                        );
                    }
                )}
            </nav>

            {/* Active practical environment */}

            <main className="cc-activity">
                {activeSection === "explore" && (
                    <ExplorationActivity
                        workspace={workspace}
                        commit={commit}
                        disabled={readOnly}
                    />
                )}

                {activeSection === "desktop" && (
                    <DesktopSetupActivity
                        workspace={workspace}
                        commit={commit}
                        disabled={readOnly}
                    />
                )}

                {activeSection === "laptop" && (
                    <LaptopOperationActivity
                        workspace={workspace}
                        commit={commit}
                        disabled={readOnly}
                    />
                )}

                {activeSection === "compare" && (
                    <ComparisonActivity
                        workspace={workspace}
                        commit={commit}
                        disabled={readOnly}
                    />
                )}

                {activeSection === "assessment" && (
                    <AssessmentActivity
                        workspace={workspace}
                        commit={commit}
                        disabled={readOnly}
                        progress={progress}
                    />
                )}
            </main>

            {/* Navigation footer */}

            <footer className="cc-footer">
                <ActionButton
                    variant="secondary"
                    disabled={activeIndex <= 0}
                    onClick={() =>
                        changeSection(
                            SECTIONS[
                                activeIndex - 1
                            ].id
                        )
                    }
                >
                    <ArrowLeft size={18} />

                    Previous Activity
                </ActionButton>

                <ActionButton
                    variant="ghost"
                    disabled={readOnly}
                    onClick={() =>
                        setShowReset(true)
                    }
                >
                    <RotateCcw size={17} />

                    Reset Activities
                </ActionButton>

                {activeIndex <
                    SECTIONS.length - 1 ? (
                    <ActionButton
                        onClick={continueActivity}
                    >
                        Next Activity

                        <ArrowRight size={18} />
                    </ActionButton>
                ) : (
                    <span
                        className={
                            `cc-footer-status ${progress.ready
                                ? "cc-green"
                                : ""
                            }`
                        }
                    >
                        {progress.ready ? (
                            <CheckCircle2
                                size={19}
                            />
                        ) : (
                            <Circle size={19} />
                        )}

                        {progress.ready
                            ? "Ready to submit"
                            : "Activities remaining"}
                    </span>
                )}
            </footer>

            {/* Reset confirmation */}

            {showReset && !readOnly && (
                <div className="cc-reset-overlay">
                    <div
                        className="cc-reset-dialog"
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="cc-reset-title"
                    >
                        <div className="cc-reset-icon">
                            <RotateCcw size={30} />
                        </div>

                        <h2 id="cc-reset-title">
                            Reset this laboratory?
                        </h2>

                        <p>
                            This will clear your
                            current exploration,
                            computer setup, comparison
                            answers and assessment
                            answers. Your existing
                            completed attempts will
                            not be affected.
                        </p>

                        <div className="cc-reset-actions">
                            <ActionButton
                                variant="secondary"
                                onClick={() =>
                                    setShowReset(false)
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
                                Reset Activities
                            </ActionButton>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
