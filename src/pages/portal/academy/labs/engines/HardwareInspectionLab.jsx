
import React, {
    useEffect,
    useRef,
    useState,
} from "react";

import {
    Monitor,
    Keyboard,
    Mouse,
    Cpu,
    MemoryStick,
    HardDrive,
    CircuitBoard,
    Power,
    Plug,
    Box,
    CheckCircle2,
    ChevronRight,
    ChevronLeft,
    RotateCcw,
    ShieldCheck,
    Layers,
    ClipboardCheck,
    Info,
    X,
    Lock,
    Fan,
    Eye,
} from "lucide-react";

import "./HardwareInspectionLab.css";


/* ============================================================
   HARDWARE COMPONENT DEFINITIONS
============================================================ */

const COMPONENTS = [
    {
        id: "monitor",
        name: "Monitor",
        location: "external",
        category: "output",
        icon: Monitor,
        description:
            "The monitor displays text, images, videos and other information produced by the computer.",
        function:
            "Displays visual information to the user.",
        example:
            "Viewing a document or watching a video.",
        fact:
            "A monitor is an output device because information travels from the computer to the screen.",
    },
    {
        id: "keyboard",
        name: "Keyboard",
        location: "external",
        category: "input",
        icon: Keyboard,
        description:
            "The keyboard contains keys used to enter letters, numbers, symbols and commands.",
        function:
            "Enters text and commands.",
        example:
            "Typing a school assignment.",
        fact:
            "The keyboard sends information into the computer.",
    },
    {
        id: "mouse",
        name: "Mouse",
        location: "external",
        category: "input",
        icon: Mouse,
        description:
            "The mouse controls the pointer and allows users to select, move and open items.",
        function:
            "Controls the pointer and selects items.",
        example:
            "Opening a folder by double-clicking.",
        fact:
            "A mouse is a pointing input device.",
    },
    {
        id: "system_unit",
        name: "System Unit",
        location: "external",
        category: "enclosure",
        icon: Box,
        description:
            "The system unit is the enclosure containing the main internal hardware of a desktop computer.",
        function:
            "Houses and protects internal components.",
        example:
            "Protecting the motherboard and processor.",
        fact:
            "The system unit is not the same thing as the CPU. The CPU is a component inside it.",
    },
    {
        id: "motherboard",
        name: "Motherboard",
        location: "internal",
        category: "interconnection",
        icon: CircuitBoard,
        description:
            "The motherboard is the main circuit board that connects the computer's internal components.",
        function:
            "Allows hardware components to communicate.",
        example:
            "Connecting the CPU to RAM and storage.",
        fact:
            "The motherboard contains sockets, slots, connectors and electrical pathways.",
    },
    {
        id: "cpu",
        name: "CPU / Processor",
        location: "internal",
        category: "processing",
        icon: Cpu,
        description:
            "The Central Processing Unit executes program instructions and performs calculations.",
        function:
            "Processes instructions and data.",
        example:
            "Calculating the result of 25 + 15.",
        fact:
            "The CPU is usually covered by a heat sink and cooling fan.",
    },
    {
        id: "ram",
        name: "RAM",
        location: "internal",
        category: "memory",
        icon: MemoryStick,
        description:
            "Random Access Memory temporarily stores instructions and data that are currently being used.",
        function:
            "Provides temporary working memory.",
        example:
            "Holding an open application while it runs.",
        fact:
            "RAM is volatile. Its contents are lost when the computer loses power.",
    },
    {
        id: "storage",
        name: "Storage Device",
        location: "internal",
        category: "storage",
        icon: HardDrive,
        description:
            "Storage devices such as SSDs and HDDs retain programs, documents and other files.",
        function:
            "Stores data for long-term use.",
        example:
            "Keeping a saved school assignment.",
        fact:
            "Unlike RAM, storage retains its data when power is removed.",
    },
    {
        id: "power_supply",
        name: "Power Supply Unit",
        location: "internal",
        category: "power",
        icon: Power,
        description:
            "The PSU converts incoming electrical power into the voltages needed by computer hardware.",
        function:
            "Supplies electrical power to internal components.",
        example:
            "Providing power to the motherboard and storage devices.",
        fact:
            "Never open the power supply itself. It can contain dangerous stored electrical energy.",
    },
];


const EXTERNAL_COMPONENTS =
    COMPONENTS.filter(
        (component) =>
            component.location === "external"
    );


const INTERNAL_COMPONENTS =
    COMPONENTS.filter(
        (component) =>
            component.location === "internal"
    );


const CLASSIFICATION_OPTIONS = [
    {
        id: "input",
        label: "Input",
        description: "Enters information",
    },
    {
        id: "output",
        label: "Output",
        description: "Presents information",
    },
    {
        id: "processing",
        label: "Processing",
        description: "Executes instructions",
    },
    {
        id: "memory",
        label: "Memory",
        description: "Temporary working data",
    },
    {
        id: "storage",
        label: "Storage",
        description: "Long-term data",
    },
    {
        id: "power",
        label: "Power",
        description: "Supplies electricity",
    },
    {
        id: "interconnection",
        label: "Interconnection",
        description: "Connects components",
    },
    {
        id: "enclosure",
        label: "Enclosure",
        description: "Houses components",
    },
];


const QUESTIONS = [
    {
        id: "q1",
        question:
            "Which statement best describes computer hardware?",
        options: [
            {
                id: "a",
                label:
                    "The physical components of a computer",
            },
            {
                id: "b",
                label:
                    "Only the programs installed on a computer",
            },
            {
                id: "c",
                label:
                    "Information stored on the internet",
            },
        ],
    },
    {
        id: "q2",
        question:
            "Which component executes program instructions?",
        options: [
            {
                id: "a",
                label: "Monitor",
            },
            {
                id: "b",
                label: "CPU",
            },
            {
                id: "c",
                label: "Keyboard",
            },
        ],
    },
    {
        id: "q3",
        question:
            "Which component temporarily holds data that is currently being used?",
        options: [
            {
                id: "a",
                label: "Power supply",
            },
            {
                id: "b",
                label: "Monitor",
            },
            {
                id: "c",
                label: "RAM",
            },
        ],
    },
    {
        id: "q4",
        question:
            "A student wants to keep an assignment after switching off the computer. Which component stores the file?",
        options: [
            {
                id: "a",
                label: "SSD or HDD",
            },
            {
                id: "b",
                label: "RAM",
            },
            {
                id: "c",
                label: "CPU",
            },
        ],
    },
    {
        id: "q5",
        question:
            "What should you do before opening a desktop computer's system unit?",
        options: [
            {
                id: "a",
                label:
                    "Leave the computer running",
            },
            {
                id: "b",
                label:
                    "Switch it off and disconnect its power cable",
            },
            {
                id: "c",
                label:
                    "Open the power supply unit",
            },
        ],
    },
    {
        id: "q6",
        question:
            "Which component connects the processor, RAM and other internal hardware?",
        options: [
            {
                id: "a",
                label: "Mouse",
            },
            {
                id: "b",
                label: "Monitor",
            },
            {
                id: "c",
                label: "Motherboard",
            },
        ],
    },
];


const SECTIONS = [
    {
        id: "external",
        label: "External Hardware",
        icon: Monitor,
        description: "Inspect the desktop computer",
    },
    {
        id: "inside",
        label: "Open System Unit",
        icon: ShieldCheck,
        description: "Practise safe hardware access",
    },
    {
        id: "internal",
        label: "Internal Hardware",
        icon: CircuitBoard,
        description: "Inspect internal components",
    },
    {
        id: "classification",
        label: "Classification",
        icon: Layers,
        description: "Classify computer hardware",
    },
    {
        id: "assessment",
        label: "Assessment",
        icon: ClipboardCheck,
        description: "Test your understanding",
    },
];


/* ============================================================
   INITIAL WORKSPACE
============================================================ */

export const EMPTY_HARDWARE = {
    activeSection: "external",

    selectedComponent: "monitor",

    inspectedExternal: [],

    inspectedInternal: [],

    computer: {
        poweredOn: true,
        powerConnected: true,
        caseOpen: false,
    },

    safety: {
        shutdownCompleted: false,
        powerDisconnected: false,
        caseOpenedSafely: false,
        caseClosedSafely: false,
        powerRestored: false,
    },

    classification: {},

    answers: {},

    questionIndex: 0,

    classificationIndex: 0,
};


/* ============================================================
   WORKSPACE HELPERS
============================================================ */

function safeObject(value) {
    return (
        value &&
        typeof value === "object" &&
        !Array.isArray(value)
    )
        ? value
        : {};
}


function safeIds(value, allowedIds) {
    if (!Array.isArray(value)) {
        return [];
    }

    return [
        ...new Set(
            value.filter(
                (item) =>
                    allowedIds.includes(item)
            )
        ),
    ];
}


function normalizeState(value) {
    const source = safeObject(value);

    const computer =
        safeObject(source.computer);

    const safety =
        safeObject(source.safety);

    const rawClassification =
        safeObject(source.classification);

    const rawAnswers =
        safeObject(source.answers);

    const classification = {};

    const answers = {};


    COMPONENTS.forEach((component) => {
        const answer =
            rawClassification[component.id];

        if (
            CLASSIFICATION_OPTIONS.some(
                (option) =>
                    option.id === answer
            )
        ) {
            classification[component.id] =
                answer;
        }
    });


    QUESTIONS.forEach((question) => {
        const answer =
            rawAnswers[question.id];

        if (
            question.options.some(
                (option) =>
                    option.id === answer
            )
        ) {
            answers[question.id] = answer;
        }
    });


    const caseOpen =
        computer.caseOpen === true;

    const powerConnected =
        !caseOpen &&
        computer.powerConnected !== false;

    const poweredOn =
        powerConnected &&
        computer.poweredOn !== false;


    return {
        activeSection:
            SECTIONS.some(
                (section) =>
                    section.id ===
                    source.activeSection
            )
                ? source.activeSection
                : "external",

        selectedComponent:
            COMPONENTS.some(
                (component) =>
                    component.id ===
                    source.selectedComponent
            )
                ? source.selectedComponent
                : "monitor",

        inspectedExternal:
            safeIds(
                source.inspectedExternal,
                EXTERNAL_COMPONENTS.map(
                    (component) =>
                        component.id
                )
            ),

        inspectedInternal:
            safeIds(
                source.inspectedInternal,
                INTERNAL_COMPONENTS.map(
                    (component) =>
                        component.id
                )
            ),

        computer: {
            poweredOn,
            powerConnected,
            caseOpen,
        },

        safety: {
            shutdownCompleted:
                safety.shutdownCompleted === true,

            powerDisconnected:
                safety.powerDisconnected === true,

            caseOpenedSafely:
                safety.caseOpenedSafely === true,

            caseClosedSafely:
                safety.caseClosedSafely === true,

            powerRestored:
                safety.powerRestored === true,
        },

        classification,

        answers,

        questionIndex:
            Math.max(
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

        classificationIndex:
            Math.max(
                0,
                Math.min(
                    COMPONENTS.length - 1,
                    Number.isInteger(
                        source.classificationIndex
                    )
                        ? source.classificationIndex
                        : 0
                )
            ),
    };
}


/* ============================================================
   COMPLETION AND PROGRESS
============================================================ */

function getProgress(value) {
    const state =
        normalizeState(value);

    const external =
        state.inspectedExternal.length;

    const internal =
        state.inspectedInternal.length;

    const safety =
        Object.values(
            state.safety
        ).filter(Boolean).length;

    const classification =
        Object.keys(
            state.classification
        ).length;

    const assessment =
        Object.keys(
            state.answers
        ).length;

    const completed =
        external +
        internal +
        safety +
        classification +
        assessment;

    const total =
        EXTERNAL_COMPONENTS.length +
        INTERNAL_COMPONENTS.length +
        5 +
        COMPONENTS.length +
        QUESTIONS.length;

    return {
        external,
        internal,
        safety,
        classification,
        assessment,
        completed,
        total,

        percentage:
            Math.round(
                (completed / total) * 100
            ),
    };
}


export function hardwareReady(value) {
    const state =
        normalizeState(value);

    const progress =
        getProgress(state);

    return (
        progress.completed ===
        progress.total &&

        state.computer.caseOpen === false &&

        state.computer.powerConnected === true &&

        state.computer.poweredOn === true
    );
}


/* ============================================================
   PERSISTENT WORKSPACE HOOK

   Keeps the current engine connected to the
   shared StudentLabPage autosave controller.
============================================================ */

function useHardwareWorkspace(
    incomingState,
    onChange,
    disabled
) {
    const [workspace, setWorkspace] =
        useState(
            () =>
                normalizeState(
                    incomingState
                )
        );

    const workspaceRef =
        useRef(workspace);

    const incomingSnapshotRef =
        useRef(
            JSON.stringify(workspace)
        );

    const pendingSnapshotsRef =
        useRef([]);


    useEffect(() => {
        const next =
            normalizeState(
                incomingState
            );

        const snapshot =
            JSON.stringify(next);

        if (
            snapshot ===
            incomingSnapshotRef.current
        ) {
            return;
        }

        incomingSnapshotRef.current =
            snapshot;

        const currentSnapshot =
            JSON.stringify(
                workspaceRef.current
            );

        if (
            snapshot ===
            currentSnapshot
        ) {
            pendingSnapshotsRef.current =
                [];

            return;
        }

        const pendingIndex =
            pendingSnapshotsRef.current
                .indexOf(snapshot);

        if (pendingIndex >= 0) {
            pendingSnapshotsRef.current =
                pendingSnapshotsRef.current.slice(
                    pendingIndex + 1
                );

            return;
        }

        pendingSnapshotsRef.current =
            [];

        workspaceRef.current =
            next;

        setWorkspace(next);

    }, [incomingState]);


    function commit(update) {
        if (
            disabled ||
            typeof onChange !== "function"
        ) {
            return false;
        }

        const previous =
            workspaceRef.current;

        const updated =
            typeof update === "function"
                ? update(previous)
                : update;

        const next =
            normalizeState({
                ...previous,
                ...updated,
            });

        const snapshot =
            JSON.stringify(next);

        if (
            snapshot ===
            JSON.stringify(previous)
        ) {
            return true;
        }

        workspaceRef.current =
            next;

        setWorkspace(next);

        pendingSnapshotsRef.current = [
            ...pendingSnapshotsRef.current,
            snapshot,
        ].slice(-30);

        try {
            onChange(next);

            return true;

        } catch (error) {
            workspaceRef.current =
                previous;

            setWorkspace(previous);

            pendingSnapshotsRef.current =
                pendingSnapshotsRef.current.filter(
                    (item) =>
                        item !== snapshot
                );

            console.error(
                "[HardwareInspectionLab] Workspace update failed:",
                error
            );

            return false;
        }
    }


    return {
        workspace,
        commit,
    };
}


/* ============================================================
   REUSABLE SVG INTERACTIVE COMPONENT
============================================================ */

function HardwareHotspot({
    children,
    id,
    label,
    selected,
    onSelect,
}) {
    return (
        <g
            className={[
                "hi-hotspot",

                selected
                    ? "hi-hotspot--selected"
                    : "",
            ].join(" ")}

            role="button"

            tabIndex={0}

            aria-label={`Inspect ${label}`}

            aria-pressed={selected}

            onClick={() =>
                onSelect(id)
            }

            onKeyDown={(event) => {
                if (
                    event.key === "Enter" ||
                    event.key === " "
                ) {
                    event.preventDefault();

                    onSelect(id);
                }
            }}
        >
            <title>
                {label}
            </title>

            {children}
        </g>
    );
}


/* ============================================================
   EXTERNAL DESKTOP MODEL
============================================================ */

function DesktopModel({
    selected,
    onSelect,
    poweredOn,
}) {
    return (
        <svg
            viewBox="0 0 760 470"

            className="hi-desktop-svg"

            aria-label="Interactive desktop computer hardware"
        >
            <defs>
                <linearGradient
                    id="hi-monitor-frame"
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
                        stopColor="#111827"
                    />
                </linearGradient>

                <linearGradient
                    id="hi-monitor-screen"
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="1"
                >
                    <stop
                        offset="0%"
                        stopColor="#075985"
                    />

                    <stop
                        offset="100%"
                        stopColor="#172554"
                    />
                </linearGradient>

                <linearGradient
                    id="hi-tower-body"
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="1"
                >
                    <stop
                        offset="0%"
                        stopColor="#475569"
                    />

                    <stop
                        offset="100%"
                        stopColor="#0f172a"
                    />
                </linearGradient>
            </defs>


            {/* Workbench */}

            <ellipse
                cx="380"
                cy="414"
                rx="350"
                ry="33"
                fill="#020617"
                opacity=".7"
            />


            {/* Monitor */}

            <HardwareHotspot
                id="monitor"
                label="Monitor"
                selected={selected === "monitor"}
                onSelect={onSelect}
            >
                <rect
                    x="45"
                    y="45"
                    width="445"
                    height="276"
                    rx="14"
                    fill="url(#hi-monitor-frame)"
                    stroke="#64748b"
                    strokeWidth="3"
                    className="hi-part-outline"
                />

                <rect
                    x="60"
                    y="60"
                    width="415"
                    height="238"
                    rx="5"
                    fill={
                        poweredOn
                            ? "url(#hi-monitor-screen)"
                            : "#020617"
                    }
                />

                {poweredOn && (
                    <g pointerEvents="none">
                        <circle
                            cx="350"
                            cy="100"
                            r="135"
                            fill="#38bdf8"
                            opacity=".08"
                        />

                        <rect
                            x="82"
                            y="83"
                            width="31"
                            height="30"
                            rx="5"
                            fill="#38bdf8"
                        />

                        <rect
                            x="82"
                            y="127"
                            width="31"
                            height="30"
                            rx="5"
                            fill="#fbbf24"
                        />

                        <rect
                            x="82"
                            y="171"
                            width="31"
                            height="30"
                            rx="5"
                            fill="#a78bfa"
                        />

                        <text
                            x="268"
                            y="170"
                            textAnchor="middle"
                            fill="#e0f2fe"
                            fontSize="22"
                            fontWeight="700"
                        >
                            AB Virtual OS
                        </text>

                        <text
                            x="268"
                            y="194"
                            textAnchor="middle"
                            fill="#bae6fd"
                            fontSize="12"
                        >
                            Hardware Laboratory
                        </text>

                        <rect
                            x="60"
                            y="275"
                            width="415"
                            height="23"
                            fill="#0f172a"
                            opacity=".85"
                        />
                    </g>
                )}

                <circle
                    cx="464"
                    cy="309"
                    r="3"
                    fill={
                        poweredOn
                            ? "#4ade80"
                            : "#64748b"
                    }
                />

                <rect
                    x="239"
                    y="321"
                    width="55"
                    height="38"
                    rx="4"
                    fill="#475569"
                />

                <rect
                    x="179"
                    y="355"
                    width="175"
                    height="13"
                    rx="6"
                    fill="#64748b"
                />
            </HardwareHotspot>


            {/* System unit */}

            <HardwareHotspot
                id="system_unit"
                label="System Unit"
                selected={
                    selected === "system_unit"
                }
                onSelect={onSelect}
            >
                <polygon
                    points="543,48 685,48 719,73 575,73"
                    fill="#64748b"
                />

                <polygon
                    points="685,48 719,73 719,353 685,375"
                    fill="#1e293b"
                />

                <rect
                    x="543"
                    y="48"
                    width="142"
                    height="327"
                    rx="7"
                    fill="url(#hi-tower-body)"
                    stroke="#64748b"
                    strokeWidth="3"
                    className="hi-part-outline"
                />

                <circle
                    cx="614"
                    cy="88"
                    r="15"
                    fill="#111827"
                    stroke="#64748b"
                    strokeWidth="2"
                />

                <path
                    d="M614 78 V88 M607 83 A10 10 0 1 0 621 83"
                    fill="none"
                    stroke={
                        poweredOn
                            ? "#4ade80"
                            : "#94a3b8"
                    }
                    strokeWidth="2.5"
                    strokeLinecap="round"
                />

                <rect
                    x="560"
                    y="121"
                    width="108"
                    height="13"
                    rx="3"
                    fill="#020617"
                />

                <rect
                    x="560"
                    y="145"
                    width="108"
                    height="13"
                    rx="3"
                    fill="#020617"
                />

                {[0, 1, 2].map((item) => (
                    <rect
                        key={item}
                        x={564 + item * 31}
                        y="179"
                        width="21"
                        height="11"
                        rx="2"
                        fill="#0f172a"
                        stroke="#94a3b8"
                    />
                ))}

                {Array.from(
                    { length: 15 },
                    (_, index) => (
                        <rect
                            key={index}
                            x="565"
                            y={220 + index * 8}
                            width="98"
                            height="3"
                            rx="1"
                            fill="#020617"
                        />
                    )
                )}

                <rect
                    x="554"
                    y="375"
                    width="30"
                    height="8"
                    rx="3"
                    fill="#111827"
                />

                <rect
                    x="643"
                    y="375"
                    width="30"
                    height="8"
                    rx="3"
                    fill="#111827"
                />
            </HardwareHotspot>


            {/* Keyboard */}

            <HardwareHotspot
                id="keyboard"
                label="Keyboard"
                selected={
                    selected === "keyboard"
                }
                onSelect={onSelect}
            >
                <rect
                    x="68"
                    y="385"
                    width="386"
                    height="64"
                    rx="8"
                    fill="#334155"
                    stroke="#64748b"
                    strokeWidth="2"
                    className="hi-part-outline"
                />

                {Array.from(
                    { length: 4 },
                    (_, row) =>
                        Array.from(
                            { length: 17 },
                            (_, column) => (
                                <rect
                                    key={`${row}-${column}`}
                                    x={78 + column * 21}
                                    y={392 + row * 12}
                                    width="17"
                                    height="9"
                                    rx="2"
                                    fill="#0f172a"
                                    stroke="#64748b"
                                    strokeWidth=".5"
                                />
                            )
                        )
                )}

                <rect
                    x="183"
                    y="430"
                    width="135"
                    height="10"
                    rx="2"
                    fill="#475569"
                />
            </HardwareHotspot>


            {/* Mouse */}

            <HardwareHotspot
                id="mouse"
                label="Mouse"
                selected={
                    selected === "mouse"
                }
                onSelect={onSelect}
            >
                <rect
                    x="480"
                    y="390"
                    width="65"
                    height="62"
                    rx="29"
                    fill="#334155"
                    stroke="#64748b"
                    strokeWidth="2"
                    className="hi-part-outline"
                />

                <path
                    d="M512 391 V420 M481 419 H544"
                    stroke="#0f172a"
                    strokeWidth="2"
                />

                <rect
                    x="508"
                    y="399"
                    width="8"
                    height="15"
                    rx="4"
                    fill="#94a3b8"
                />
            </HardwareHotspot>

        </svg>
    );
}


/* ============================================================
   INTERNAL COMPUTER CASE MODEL

   The components are drawn separately so
   students can select the actual hardware.
============================================================ */

function SystemUnitModel({
    computer,
    selected,
    onSelect,
}) {
    const {
        caseOpen,
        poweredOn,
    } = computer;

    return (
        <svg
            viewBox="0 0 620 530"

            className="hi-case-svg"

            aria-label={
                caseOpen
                    ? "Open desktop computer case"
                    : "Closed desktop computer case"
            }
        >
            <defs>
                <linearGradient
                    id="hi-case-metal"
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
                    id="hi-board-green"
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="1"
                >
                    <stop
                        offset="0%"
                        stopColor="#14532d"
                    />

                    <stop
                        offset="100%"
                        stopColor="#123c35"
                    />
                </linearGradient>
            </defs>

            <ellipse
                cx="310"
                cy="500"
                rx="245"
                ry="22"
                fill="#020617"
                opacity=".65"
            />

            {/* Case frame */}

            <polygon
                points="83,38 475,38 535,76 143,76"
                fill="#64748b"
            />

            <polygon
                points="475,38 535,76 535,455 475,487"
                fill="#1e293b"
                stroke="#64748b"
                strokeWidth="2"
            />

            <rect
                x="83"
                y="38"
                width="392"
                height="449"
                rx="9"
                fill="#0b1220"
                stroke="#64748b"
                strokeWidth="7"
            />


            {/* Front panel */}

            <circle
                cx="505"
                cy="102"
                r="8"
                fill={
                    poweredOn
                        ? "#4ade80"
                        : "#475569"
                }
            />

            {[0, 1, 2].map((item) => (
                <rect
                    key={item}
                    x="491"
                    y={132 + item * 21}
                    width="25"
                    height="12"
                    rx="2"
                    fill="#020617"
                    stroke="#64748b"
                />
            ))}


            {caseOpen ? (
                <>

                    {/* Motherboard */}

                    <HardwareHotspot
                        id="motherboard"
                        label="Motherboard"
                        selected={
                            selected === "motherboard"
                        }
                        onSelect={onSelect}
                    >
                        <rect
                            x="110"
                            y="65"
                            width="283"
                            height="317"
                            rx="4"
                            fill="url(#hi-board-green)"
                            stroke="#6b8d80"
                            strokeWidth="2"
                            className="hi-part-outline"
                        />

                        {Array.from(
                            { length: 12 },
                            (_, index) => (
                                <path
                                    key={index}
                                    d={`M${122 + index * 21} 80 V${270 + index * 7} H${160 + index * 17}`}
                                    stroke="#79a895"
                                    strokeWidth=".8"
                                    fill="none"
                                    opacity=".5"
                                />
                            )
                        )}

                        {[0, 1, 2].map(
                            (index) => (
                                <rect
                                    key={index}
                                    x="135"
                                    y={278 + index * 25}
                                    width="183"
                                    height="13"
                                    rx="2"
                                    fill="#d1d5db"
                                    stroke="#64748b"
                                />
                            )
                        )}

                        <rect
                            x="325"
                            y="285"
                            width="48"
                            height="48"
                            rx="4"
                            fill="#334155"
                            stroke="#94a3b8"
                        />

                        <text
                            x="251"
                            y="363"
                            textAnchor="middle"
                            fill="#d1fae5"
                            fontSize="13"
                            fontWeight="700"
                        >
                            MOTHERBOARD
                        </text>
                    </HardwareHotspot>


                    {/* Processor cooling assembly */}

                    <HardwareHotspot
                        id="cpu"
                        label="CPU underneath cooler"
                        selected={
                            selected === "cpu"
                        }
                        onSelect={onSelect}
                    >
                        <rect
                            x="150"
                            y="108"
                            width="126"
                            height="126"
                            rx="7"
                            fill="#64748b"
                            stroke="#cbd5e1"
                            strokeWidth="3"
                            className="hi-part-outline"
                        />

                        {Array.from(
                            { length: 12 },
                            (_, index) => (
                                <rect
                                    key={index}
                                    x={156 + index * 10}
                                    y="114"
                                    width="4"
                                    height="114"
                                    fill="#cbd5e1"
                                />
                            )
                        )}

                        <circle
                            cx="213"
                            cy="171"
                            r="52"
                            fill="#111827"
                            stroke="#475569"
                            strokeWidth="5"
                        />

                        {Array.from(
                            { length: 7 },
                            (_, index) => (
                                <path
                                    key={index}
                                    d="M213 170 Q235 128 251 150 Q245 174 213 170"
                                    fill="#64748b"
                                    transform={`rotate(${index * (360 / 7)} 213 171)`}
                                />
                            )
                        )}

                        <circle
                            cx="213"
                            cy="171"
                            r="16"
                            fill="#334155"
                            stroke="#94a3b8"
                            strokeWidth="2"
                        />

                        <text
                            x="213"
                            y="250"
                            textAnchor="middle"
                            fill="#e2e8f0"
                            fontSize="11"
                        >
                            CPU under cooler
                        </text>
                    </HardwareHotspot>


                    {/* RAM modules */}

                    <HardwareHotspot
                        id="ram"
                        label="RAM"
                        selected={
                            selected === "ram"
                        }
                        onSelect={onSelect}
                    >
                        {[0, 1].map((item) => (
                            <g
                                key={item}
                                transform={`translate(${item * 31} 0)`}
                            >
                                <rect
                                    x="302"
                                    y="91"
                                    width="25"
                                    height="165"
                                    rx="3"
                                    fill="#1e40af"
                                    stroke="#93c5fd"
                                    strokeWidth="2"
                                    className="hi-part-outline"
                                />

                                {Array.from(
                                    { length: 6 },
                                    (_, index) => (
                                        <rect
                                            key={index}
                                            x="306"
                                            y={100 + index * 24}
                                            width="17"
                                            height="18"
                                            rx="2"
                                            fill="#0f172a"
                                            stroke="#475569"
                                        />
                                    )
                                )}

                                <rect
                                    x="302"
                                    y="251"
                                    width="25"
                                    height="5"
                                    fill="#d4a84b"
                                />
                            </g>
                        ))}

                        <text
                            x="330"
                            y="272"
                            textAnchor="middle"
                            fill="#bfdbfe"
                            fontSize="12"
                        >
                            RAM
                        </text>
                    </HardwareHotspot>


                    {/* Storage device */}

                    <HardwareHotspot
                        id="storage"
                        label="SSD storage"
                        selected={
                            selected === "storage"
                        }
                        onSelect={onSelect}
                    >
                        <rect
                            x="403"
                            y="197"
                            width="58"
                            height="117"
                            rx="6"
                            fill="#64748b"
                            stroke="#cbd5e1"
                            strokeWidth="2"
                            className="hi-part-outline"
                        />

                        <rect
                            x="409"
                            y="213"
                            width="46"
                            height="79"
                            rx="4"
                            fill="#1e293b"
                        />

                        <text
                            x="432"
                            y="246"
                            textAnchor="middle"
                            fill="#f8fafc"
                            fontSize="16"
                            fontWeight="800"
                        >
                            SSD
                        </text>

                        <text
                            x="432"
                            y="263"
                            textAnchor="middle"
                            fill="#94a3b8"
                            fontSize="9"
                        >
                            STORAGE
                        </text>

                        <rect
                            x="415"
                            y="304"
                            width="35"
                            height="7"
                            fill="#d4a84b"
                        />
                    </HardwareHotspot>


                    {/* Power supply */}

                    <HardwareHotspot
                        id="power_supply"
                        label="Power supply unit"
                        selected={
                            selected === "power_supply"
                        }
                        onSelect={onSelect}
                    >
                        <rect
                            x="107"
                            y="396"
                            width="226"
                            height="76"
                            rx="5"
                            fill="#374151"
                            stroke="#94a3b8"
                            strokeWidth="2"
                            className="hi-part-outline"
                        />

                        <circle
                            cx="150"
                            cy="434"
                            r="29"
                            fill="#111827"
                            stroke="#64748b"
                            strokeWidth="3"
                        />

                        {Array.from(
                            { length: 8 },
                            (_, index) => (
                                <line
                                    key={index}
                                    x1="150"
                                    y1="407"
                                    x2="150"
                                    y2="461"
                                    stroke="#64748b"
                                    strokeWidth="2"
                                    transform={`rotate(${index * 22.5} 150 434)`}
                                />
                            )
                        )}

                        <text
                            x="253"
                            y="430"
                            textAnchor="middle"
                            fill="#f8fafc"
                            fontSize="16"
                            fontWeight="700"
                        >
                            PSU
                        </text>

                        <text
                            x="253"
                            y="449"
                            textAnchor="middle"
                            fill="#94a3b8"
                            fontSize="10"
                        >
                            POWER SUPPLY
                        </text>
                    </HardwareHotspot>


                    {/* Internal wiring */}

                    <g pointerEvents="none">
                        <path
                            d="M333 428 C400 425 380 340 388 310"
                            fill="none"
                            stroke="#020617"
                            strokeWidth="9"
                        />

                        <path
                            d="M333 428 C400 425 380 340 388 310"
                            fill="none"
                            stroke="#eab308"
                            strokeWidth="3"
                        />

                        <path
                            d="M335 442 C440 440 450 350 435 313"
                            fill="none"
                            stroke="#020617"
                            strokeWidth="7"
                        />

                        <path
                            d="M335 442 C440 440 450 350 435 313"
                            fill="none"
                            stroke="#ef4444"
                            strokeWidth="2"
                        />
                    </g>

                </>
            ) : (
                <>

                    {/* Installed side panel */}

                    <rect
                        x="95"
                        y="50"
                        width="368"
                        height="425"
                        rx="6"
                        fill="url(#hi-case-metal)"
                        stroke="#94a3b8"
                        strokeWidth="2"
                    />

                    <rect
                        x="147"
                        y="120"
                        width="264"
                        height="248"
                        rx="10"
                        fill="#1e293b"
                        stroke="#64748b"
                        strokeWidth="2"
                    />

                    {Array.from(
                        { length: 25 },
                        (_, index) => (
                            <rect
                                key={index}
                                x="166"
                                y={136 + index * 9}
                                width="226"
                                height="4"
                                rx="2"
                                fill="#0f172a"
                            />
                        )
                    )}

                    {[
                        [109, 64],
                        [449, 64],
                        [109, 461],
                        [449, 461],
                    ].map(([x, y], index) => (
                        <g key={index}>
                            <circle
                                cx={x}
                                cy={y}
                                r="5"
                                fill="#94a3b8"
                            />

                            <line
                                x1={x - 3}
                                y1={y}
                                x2={x + 3}
                                y2={y}
                                stroke="#334155"
                                strokeWidth="2"
                            />
                        </g>
                    ))}

                    <text
                        x="279"
                        y="414"
                        textAnchor="middle"
                        fill="#e2e8f0"
                        fontSize="18"
                        fontWeight="700"
                    >
                        SYSTEM UNIT
                    </text>

                    <text
                        x="279"
                        y="435"
                        textAnchor="middle"
                        fill="#94a3b8"
                        fontSize="12"
                    >
                        Side panel installed
                    </text>

                </>
            )}

        </svg>
    );
}


/* ============================================================
   INDIVIDUAL HARDWARE VISUALS

   Used in the inspection and classification
   sections.
============================================================ */

function ComponentVisual({
    component,
}) {
    const Icon =
        component.icon;

    return (
        <div className="hi-component-visual">

            {component.id === "cpu" ? (
                <svg viewBox="0 0 220 160">
                    <rect
                        x="40"
                        y="12"
                        width="140"
                        height="136"
                        rx="6"
                        fill="#176345"
                        stroke="#86efac"
                        strokeWidth="2"
                    />

                    {Array.from(
                        { length: 14 },
                        (_, index) => (
                            <g key={index}>
                                <rect
                                    x={48 + index * 9}
                                    y="17"
                                    width="5"
                                    height="10"
                                    fill="#d4a84b"
                                />

                                <rect
                                    x={48 + index * 9}
                                    y="133"
                                    width="5"
                                    height="10"
                                    fill="#d4a84b"
                                />
                            </g>
                        )
                    )}

                    <rect
                        x="56"
                        y="29"
                        width="108"
                        height="102"
                        rx="5"
                        fill="#94a3b8"
                        stroke="#e2e8f0"
                        strokeWidth="3"
                    />

                    <rect
                        x="65"
                        y="38"
                        width="90"
                        height="84"
                        rx="3"
                        fill="#cbd5e1"
                    />

                    <text
                        x="110"
                        y="77"
                        textAnchor="middle"
                        fill="#334155"
                        fontSize="22"
                        fontWeight="800"
                    >
                        CPU
                    </text>

                    <text
                        x="110"
                        y="98"
                        textAnchor="middle"
                        fill="#475569"
                        fontSize="10"
                    >
                        PROCESSOR
                    </text>
                </svg>
            ) : component.id === "ram" ? (
                <svg viewBox="0 0 240 120">
                    <rect
                        x="12"
                        y="28"
                        width="216"
                        height="66"
                        rx="4"
                        fill="#166534"
                        stroke="#86efac"
                        strokeWidth="2"
                    />

                    {Array.from(
                        { length: 8 },
                        (_, index) => (
                            <rect
                                key={index}
                                x={22 + index * 25}
                                y="39"
                                width="20"
                                height="34"
                                rx="2"
                                fill="#111827"
                                stroke="#64748b"
                            />
                        )
                    )}

                    {Array.from(
                        { length: 29 },
                        (_, index) => (
                            <rect
                                key={index}
                                x={18 + index * 7}
                                y="84"
                                width="4"
                                height="10"
                                fill="#d4a84b"
                            />
                        )
                    )}

                    <rect
                        x="122"
                        y="84"
                        width="7"
                        height="12"
                        fill="#101b2d"
                    />
                </svg>
            ) : component.id === "storage" ? (
                <svg viewBox="0 0 220 160">
                    <rect
                        x="35"
                        y="12"
                        width="150"
                        height="135"
                        rx="12"
                        fill="#64748b"
                        stroke="#cbd5e1"
                        strokeWidth="3"
                    />

                    <rect
                        x="47"
                        y="25"
                        width="126"
                        height="104"
                        rx="8"
                        fill="#1e293b"
                    />

                    <text
                        x="110"
                        y="68"
                        textAnchor="middle"
                        fill="#f8fafc"
                        fontSize="30"
                        fontWeight="800"
                    >
                        SSD
                    </text>

                    <text
                        x="110"
                        y="89"
                        textAnchor="middle"
                        fill="#94a3b8"
                        fontSize="11"
                    >
                        SOLID STATE DRIVE
                    </text>

                    <text
                        x="110"
                        y="112"
                        textAnchor="middle"
                        fill="#7dd3fc"
                        fontSize="12"
                    >
                        512 GB
                    </text>
                </svg>
            ) : (
                <Icon
                    size={94}
                    strokeWidth={1.2}
                    aria-hidden="true"
                />
            )}

        </div>
    );
}


/* ============================================================
   COMPONENT INFORMATION PANEL
============================================================ */

function ComponentInformation({
    component,
    inspected,
    onInspect,
    disabled,
}) {
    const Icon =
        component.icon;

    return (
        <aside className="hi-information">

            <div className="hi-information-heading">
                <div className="hi-icon-box">
                    <Icon size={23} />
                </div>

                <div>
                    <span className="hi-eyebrow">
                        Hardware component
                    </span>

                    <h3>
                        {component.name}
                    </h3>
                </div>
            </div>

            <ComponentVisual
                component={component}
            />

            <p className="hi-description">
                {component.description}
            </p>

            <div className="hi-detail">
                <span>
                    Main function
                </span>

                <strong>
                    {component.function}
                </strong>
            </div>

            <div className="hi-detail">
                <span>
                    Real-life example
                </span>

                <strong>
                    {component.example}
                </strong>
            </div>

            <div className="hi-fact">
                <Info size={17} />

                <p>
                    {component.fact}
                </p>
            </div>

            <button
                type="button"

                className={[
                    "hi-button",

                    inspected
                        ? "hi-button--success"
                        : "hi-button--primary",
                ].join(" ")}

                disabled={
                    disabled ||
                    inspected
                }

                onClick={() =>
                    onInspect(component.id)
                }
            >
                <CheckCircle2 size={17} />

                {inspected
                    ? "Component inspected"
                    : "Mark as inspected"}
            </button>

        </aside>
    );
}


/* ============================================================
   COMPONENT SELECTOR
============================================================ */

function ComponentSelector({
    components,
    selected,
    inspected,
    onSelect,
    disabled = false,
}) {
    return (
        <div className="hi-component-list">

            {components.map((component) => {
                const Icon =
                    component.icon;

                const done =
                    inspected.includes(
                        component.id
                    );

                return (
                    <button
                        key={component.id}

                        type="button"

                        disabled={disabled}

                        className={[
                            "hi-component-option",

                            selected === component.id
                                ? "hi-component-option--active"
                                : "",
                        ].join(" ")}

                        onClick={() =>
                            onSelect(component.id)
                        }
                    >
                        <Icon size={19} />

                        <span>
                            {component.name}
                        </span>

                        {done ? (
                            <CheckCircle2
                                size={17}
                                className="hi-text-success"
                            />
                        ) : (
                            <ChevronRight size={15} />
                        )}
                    </button>
                );
            })}

        </div>
    );
}


/* ============================================================
   EXTERNAL INSPECTION ACTIVITY
============================================================ */

function ExternalActivity({
    workspace,
    selected,
    onSelect,
    onInspect,
    disabled,
    onContinue,
}) {
    const component =
        EXTERNAL_COMPONENTS.find(
            (item) =>
                item.id === selected
        ) ||
        EXTERNAL_COMPONENTS[0];

    const completed =
        workspace.inspectedExternal.length ===
        EXTERNAL_COMPONENTS.length;

    return (
        <section className="hi-section">

            <div className="hi-section-heading">
                <span className="hi-eyebrow">
                    Activity 1
                </span>

                <h2>
                    Explore external hardware
                </h2>

                <p>
                    Select a physical component
                    of the desktop computer.
                    Read its function and mark
                    it as inspected.
                </p>
            </div>

            <div className="hi-explorer">

                <div className="hi-stage-panel">

                    <div className="hi-stage-toolbar">
                        <span>
                            Desktop workstation
                        </span>

                        <span className="hi-stage-count">
                            {
                                workspace
                                    .inspectedExternal
                                    .length
                            }
                            /4 inspected
                        </span>
                    </div>

                    <div className="hi-model-stage">

                        <DesktopModel
                            selected={component.id}

                            onSelect={onSelect}

                            poweredOn={
                                workspace
                                    .computer
                                    .poweredOn
                            }
                        />

                    </div>

                    <div className="hi-stage-hint">
                        <Mouse size={15} />

                        Select the monitor,
                        keyboard, mouse or
                        system unit directly.
                    </div>

                    <ComponentSelector
                        components={
                            EXTERNAL_COMPONENTS
                        }

                        selected={component.id}

                        inspected={
                            workspace.inspectedExternal
                        }

                        onSelect={onSelect}
                    />

                </div>

                <ComponentInformation
                    component={component}

                    inspected={
                        workspace.inspectedExternal.includes(
                            component.id
                        )
                    }

                    onInspect={onInspect}

                    disabled={disabled}
                />

            </div>

            <div className="hi-section-footer">
                <span>
                    {completed
                        ? "All external components inspected."
                        : "Inspect all four external components."}
                </span>

                <button
                    type="button"

                    className="hi-button hi-button--primary"

                    onClick={onContinue}
                >
                    Open system unit

                    <ChevronRight size={17} />
                </button>
            </div>

        </section>
    );
}


/* ============================================================
   SAFETY ACTIVITY
============================================================ */

function SafetyActivity({
    workspace,
    disabled,
    onPower,
    onCable,
    onCase,
    onContinue,
}) {
    const computer =
        workspace.computer;

    const safety =
        workspace.safety;

    const steps = [
        {
            label:
                "Switch off the computer",
            done:
                safety.shutdownCompleted,
        },
        {
            label:
                "Disconnect the power cable",
            done:
                safety.powerDisconnected,
        },
        {
            label:
                "Open the system unit safely",
            done:
                safety.caseOpenedSafely,
        },
        {
            label:
                "Close the case after inspection",
            done:
                safety.caseClosedSafely,
        },
        {
            label:
                "Reconnect power and switch on",
            done:
                safety.powerRestored,
        },
    ];


    return (
        <section className="hi-section">

            <div className="hi-section-heading">
                <span className="hi-eyebrow">
                    Activity 2
                </span>

                <h2>
                    Safely open the system unit
                </h2>

                <p>
                    Follow the correct safety
                    procedure before examining
                    internal hardware.
                </p>
            </div>

            <div className="hi-safety-notice">
                <ShieldCheck size={24} />

                <div>
                    <strong>
                        Hardware safety
                    </strong>

                    <p>
                        Shut down the computer,
                        disconnect power and use
                        appropriate antistatic
                        precautions before handling
                        internal hardware. Never
                        open the PSU itself.
                    </p>
                </div>
            </div>

            <div className="hi-explorer">

                <div className="hi-stage-panel">

                    <div className="hi-stage-toolbar">
                        <span>
                            System unit
                        </span>

                        <span
                            className={[
                                "hi-power-status",

                                computer.poweredOn
                                    ? "hi-power-status--on"
                                    : "",
                            ].join(" ")}
                        >
                            <i />

                            {computer.poweredOn
                                ? "Powered on"
                                : "Powered off"}
                        </span>
                    </div>

                    <div className="hi-model-stage hi-model-stage--case">
                        <SystemUnitModel
                            computer={computer}

                            selected=""

                            onSelect={() => { }}
                        />
                    </div>

                    <div className="hi-hardware-controls">

                        <button
                            type="button"

                            className="hi-button hi-button--secondary"

                            disabled={
                                disabled ||
                                computer.caseOpen ||
                                (
                                    !computer.powerConnected &&
                                    !computer.poweredOn
                                )
                            }

                            onClick={onPower}
                        >
                            <Power size={18} />

                            {computer.poweredOn
                                ? "Switch off"
                                : "Switch on"}
                        </button>

                        <button
                            type="button"

                            className="hi-button hi-button--secondary"

                            disabled={
                                disabled ||
                                computer.poweredOn ||
                                computer.caseOpen
                            }

                            onClick={onCable}
                        >
                            <Plug size={18} />

                            {computer.powerConnected
                                ? "Disconnect power"
                                : "Connect power"}
                        </button>

                        <button
                            type="button"

                            className="hi-button hi-button--primary"

                            disabled={
                                disabled ||
                                computer.poweredOn ||
                                computer.powerConnected
                            }

                            onClick={onCase}
                        >
                            <Box size={18} />

                            {computer.caseOpen
                                ? "Close case"
                                : "Open case"}
                        </button>

                    </div>

                    <div className="hi-state-grid">

                        <div>
                            <span>
                                Computer
                            </span>

                            <strong>
                                {computer.poweredOn
                                    ? "On"
                                    : "Off"}
                            </strong>
                        </div>

                        <div>
                            <span>
                                Power cable
                            </span>

                            <strong>
                                {computer.powerConnected
                                    ? "Connected"
                                    : "Disconnected"}
                            </strong>
                        </div>

                        <div>
                            <span>
                                Side panel
                            </span>

                            <strong>
                                {computer.caseOpen
                                    ? "Open"
                                    : "Closed"}
                            </strong>
                        </div>

                    </div>

                </div>

                <aside className="hi-information">

                    <div className="hi-information-heading">

                        <div className="hi-icon-box">
                            <ShieldCheck size={24} />
                        </div>

                        <div>
                            <span className="hi-eyebrow">
                                Practical procedure
                            </span>

                            <h3>
                                Safety checklist
                            </h3>
                        </div>

                    </div>

                    <div className="hi-checklist">

                        {steps.map((step, index) => (
                            <div
                                key={step.label}

                                className={[
                                    "hi-checklist-item",

                                    step.done
                                        ? "hi-checklist-item--done"
                                        : "",
                                ].join(" ")}
                            >
                                {step.done ? (
                                    <CheckCircle2
                                        size={20}
                                    />
                                ) : (
                                    <span className="hi-step-number">
                                        {index + 1}
                                    </span>
                                )}

                                <span>
                                    {step.label}
                                </span>
                            </div>
                        ))}

                    </div>

                    <div className="hi-fact">
                        <Info size={18} />

                        <p>
                            {computer.poweredOn
                                ? "Switch off the computer first."
                                : computer.powerConnected
                                    ? "Disconnect the power cable before opening the case."
                                    : computer.caseOpen
                                        ? "The internal components are now accessible. Continue to the inspection activity."
                                        : "The computer is disconnected from power. You may open the case."}
                        </p>
                    </div>

                    <button
                        type="button"

                        className="hi-button hi-button--primary"

                        disabled={
                            !computer.caseOpen &&
                            !disabled
                        }

                        onClick={onContinue}
                    >
                        Inspect internal hardware

                        <ChevronRight size={17} />
                    </button>

                </aside>

            </div>

        </section>
    );
}


/* ============================================================
   INTERNAL INSPECTION ACTIVITY
============================================================ */

function InternalActivity({
    workspace,
    selected,
    onSelect,
    onInspect,
    disabled,
    onSafety,
    onContinue,
}) {
    const component =
        INTERNAL_COMPONENTS.find(
            (item) =>
                item.id === selected
        ) ||
        INTERNAL_COMPONENTS[0];

    const accessible =
        workspace.computer.caseOpen ||
        disabled;

    const completed =
        workspace.inspectedInternal.length ===
        INTERNAL_COMPONENTS.length;

    const displayComputer =
        disabled
            ? {
                poweredOn: false,
                powerConnected: false,
                caseOpen: true,
            }
            : workspace.computer;


    return (
        <section className="hi-section">

            <div className="hi-section-heading">
                <span className="hi-eyebrow">
                    Activity 3
                </span>

                <h2>
                    Inspect internal hardware
                </h2>

                <p>
                    Examine the motherboard,
                    processor, RAM, storage
                    device and power supply.
                </p>
            </div>

            {!accessible ? (
                <div className="hi-locked-panel">

                    <Lock size={42} />

                    <h3>
                        System unit is closed
                    </h3>

                    <p>
                        Complete the safe shutdown
                        procedure and open the
                        computer case before
                        inspecting its internal
                        components.
                    </p>

                    <button
                        type="button"

                        className="hi-button hi-button--primary"

                        onClick={onSafety}
                    >
                        Return to safety activity
                    </button>

                </div>
            ) : (
                <div className="hi-explorer">

                    <div className="hi-stage-panel">

                        <div className="hi-stage-toolbar">
                            <span>
                                Internal hardware
                            </span>

                            <span className="hi-stage-count">
                                {
                                    workspace
                                        .inspectedInternal
                                        .length
                                }
                                /5 inspected
                            </span>
                        </div>

                        <div className="hi-model-stage hi-model-stage--case">

                            <SystemUnitModel
                                computer={
                                    displayComputer
                                }

                                selected={
                                    component.id
                                }

                                onSelect={
                                    onSelect
                                }
                            />

                        </div>

                        <div className="hi-stage-hint">
                            <Eye size={16} />

                            Select the actual
                            component inside
                            the computer.
                        </div>

                        <ComponentSelector
                            components={
                                INTERNAL_COMPONENTS
                            }

                            selected={
                                component.id
                            }

                            inspected={
                                workspace
                                    .inspectedInternal
                            }

                            onSelect={
                                onSelect
                            }
                        />

                    </div>

                    <ComponentInformation
                        component={component}

                        inspected={
                            workspace.inspectedInternal.includes(
                                component.id
                            )
                        }

                        onInspect={onInspect}

                        disabled={disabled}
                    />

                </div>
            )}

            {completed && (
                <div className="hi-completion-notice">
                    <CheckCircle2 size={22} />

                    <div>
                        <strong>
                            Internal inspection completed
                        </strong>

                        <p>
                            Return to Activity 2
                            to close the case,
                            reconnect the power
                            cable and switch the
                            computer back on.
                        </p>
                    </div>

                    <button
                        type="button"

                        className="hi-button hi-button--secondary"

                        onClick={onSafety}
                    >
                        Restore computer
                    </button>
                </div>
            )}

            <div className="hi-section-footer">
                <span>
                    Next: classify the
                    components by function.
                </span>

                <button
                    type="button"

                    className="hi-button hi-button--primary"

                    onClick={onContinue}
                >
                    Hardware classification

                    <ChevronRight size={17} />
                </button>
            </div>

        </section>
    );
}


/* ============================================================
   HARDWARE CLASSIFICATION ACTIVITY
============================================================ */

function ClassificationActivity({
    workspace,
    index,
    disabled,
    onSelect,
    onNavigate,
    onContinue,
}) {
    const component =
        COMPONENTS[index];

    const answer =
        workspace.classification[
        component.id
        ];

    return (
        <section className="hi-section">

            <div className="hi-section-heading">
                <span className="hi-eyebrow">
                    Activity 4
                </span>

                <h2>
                    Classify computer hardware
                </h2>

                <p>
                    Identify the category that
                    best describes each hardware
                    component's main function.
                </p>
            </div>

            <div className="hi-question-navigation">

                {COMPONENTS.map((item, itemIndex) => (
                    <button
                        key={item.id}

                        type="button"

                        className={[
                            "hi-question-number",

                            itemIndex === index
                                ? "hi-question-number--active"
                                : "",

                            workspace.classification[item.id]
                                ? "hi-question-number--answered"
                                : "",
                        ].join(" ")}

                        onClick={() =>
                            onNavigate(itemIndex)
                        }
                    >
                        {itemIndex + 1}
                    </button>
                ))}

            </div>

            <div className="hi-classification-layout">

                <div className="hi-classification-component">

                    <span className="hi-eyebrow">
                        Component {index + 1}
                        {" "}of {COMPONENTS.length}
                    </span>

                    <ComponentVisual
                        component={component}
                    />

                    <h3>
                        {component.name}
                    </h3>

                    <p>
                        {component.function}
                    </p>

                </div>

                <div className="hi-category-grid">

                    {CLASSIFICATION_OPTIONS.map(
                        (option) => (
                            <button
                                key={option.id}

                                type="button"

                                disabled={disabled}

                                aria-pressed={
                                    answer === option.id
                                }

                                className={[
                                    "hi-category-option",

                                    answer === option.id
                                        ? "hi-category-option--selected"
                                        : "",
                                ].join(" ")}

                                onClick={() =>
                                    onSelect(
                                        component.id,
                                        option.id
                                    )
                                }
                            >
                                <span className="hi-option-radio">
                                    {answer === option.id
                                        ? "✓"
                                        : ""}
                                </span>

                                <div>
                                    <strong>
                                        {option.label}
                                    </strong>

                                    <small>
                                        {option.description}
                                    </small>
                                </div>
                            </button>
                        )
                    )}

                </div>

            </div>

            <div className="hi-question-footer">

                <button
                    type="button"

                    className="hi-button hi-button--secondary"

                    disabled={index === 0}

                    onClick={() =>
                        onNavigate(index - 1)
                    }
                >
                    <ChevronLeft size={17} />

                    Previous
                </button>

                <span>
                    {
                        Object.keys(
                            workspace.classification
                        ).length
                    }
                    /9 classified
                </span>

                <button
                    type="button"

                    className="hi-button hi-button--primary"

                    onClick={() => {
                        if (
                            index <
                            COMPONENTS.length - 1
                        ) {
                            onNavigate(index + 1);
                        } else {
                            onContinue();
                        }
                    }}
                >
                    {index <
                        COMPONENTS.length - 1
                        ? "Next component"
                        : "Assessment"}

                    <ChevronRight size={17} />
                </button>

            </div>

        </section>
    );
}


/* ============================================================
   ASSESSMENT ACTIVITY
============================================================ */

function AssessmentActivity({
    workspace,
    index,
    disabled,
    onAnswer,
    onNavigate,
}) {
    const question =
        QUESTIONS[index];

    const answer =
        workspace.answers[
        question.id
        ];

    const ready =
        hardwareReady(workspace);

    const progress =
        getProgress(workspace);


    return (
        <section className="hi-section">

            <div className="hi-section-heading">
                <span className="hi-eyebrow">
                    Activity 5
                </span>

                <h2>
                    Hardware assessment
                </h2>

                <p>
                    Answer the questions using
                    what you have learned from
                    the practical activities.
                </p>
            </div>

            <div className="hi-question-navigation">

                {QUESTIONS.map(
                    (item, itemIndex) => (
                        <button
                            key={item.id}

                            type="button"

                            className={[
                                "hi-question-number",

                                itemIndex === index
                                    ? "hi-question-number--active"
                                    : "",

                                workspace.answers[item.id]
                                    ? "hi-question-number--answered"
                                    : "",
                            ].join(" ")}

                            onClick={() =>
                                onNavigate(itemIndex)
                            }
                        >
                            {itemIndex + 1}
                        </button>
                    )
                )}

            </div>

            <div className="hi-question-card">

                <span className="hi-eyebrow">
                    Question {index + 1}
                    {" "}of {QUESTIONS.length}
                </span>

                <h3>
                    {question.question}
                </h3>

                <div className="hi-answer-list">

                    {question.options.map(
                        (option) => (
                            <button
                                key={option.id}

                                type="button"

                                disabled={disabled}

                                aria-pressed={
                                    answer === option.id
                                }

                                className={[
                                    "hi-answer-option",

                                    answer === option.id
                                        ? "hi-answer-option--selected"
                                        : "",
                                ].join(" ")}

                                onClick={() =>
                                    onAnswer(
                                        question.id,
                                        option.id
                                    )
                                }
                            >
                                <span className="hi-answer-letter">
                                    {
                                        option.id.toUpperCase()
                                    }
                                </span>

                                <span>
                                    {option.label}
                                </span>

                                {answer === option.id && (
                                    <CheckCircle2
                                        size={20}
                                    />
                                )}

                            </button>
                        )
                    )}

                </div>

            </div>

            <div className="hi-question-footer">

                <button
                    type="button"

                    className="hi-button hi-button--secondary"

                    disabled={index === 0}

                    onClick={() =>
                        onNavigate(index - 1)
                    }
                >
                    <ChevronLeft size={17} />

                    Previous
                </button>

                <span>
                    {progress.assessment}/6 answered
                </span>

                <button
                    type="button"

                    className="hi-button hi-button--primary"

                    disabled={
                        index === QUESTIONS.length - 1
                    }

                    onClick={() =>
                        onNavigate(index + 1)
                    }
                >
                    Next question

                    <ChevronRight size={17} />
                </button>

            </div>

            <div className="hi-assessment-summary">

                <h3>
                    Laboratory completion
                </h3>

                <div className="hi-summary-grid">

                    {[
                        {
                            label: "External inspection",
                            value: progress.external,
                            total: 4,
                        },
                        {
                            label: "Safety procedure",
                            value: progress.safety,
                            total: 5,
                        },
                        {
                            label: "Internal inspection",
                            value: progress.internal,
                            total: 5,
                        },
                        {
                            label: "Classification",
                            value: progress.classification,
                            total: 9,
                        },
                        {
                            label: "Assessment",
                            value: progress.assessment,
                            total: 6,
                        },
                    ].map((item) => (
                        <div
                            key={item.label}

                            className="hi-summary-item"
                        >
                            <span>
                                {item.label}
                            </span>

                            <strong>
                                {item.value}/{item.total}
                            </strong>

                            {item.value === item.total && (
                                <CheckCircle2
                                    size={17}
                                    className="hi-text-success"
                                />
                            )}
                        </div>
                    ))}

                </div>

                <div
                    className={[
                        "hi-fact",

                        ready
                            ? "hi-fact--success"
                            : "",
                    ].join(" ")}
                >
                    {ready ? (
                        <CheckCircle2 size={21} />
                    ) : (
                        <Info size={21} />
                    )}

                    <p>
                        {ready
                            ? "All practical activities are complete. Use the shared Submit Assessment button to receive your result."
                            : "Complete all inspections, classifications and questions. Ensure the system unit is closed and the computer is powered on before submitting."}
                    </p>
                </div>

            </div>

        </section>
    );
}


/* ============================================================
   MAIN HARDWARE INSPECTION ENGINE
============================================================ */

export default function HardwareInspectionLab({
    state,

    configuration = {},

    disabled = false,

    onChange,
}) {
    const readOnly =
        disabled ||
        typeof onChange !== "function";

    const {
        workspace,
        commit,
    } = useHardwareWorkspace(
        state,
        onChange,
        readOnly
    );


    const [notice, setNotice] =
        useState("");

    const [showReset, setShowReset] =
        useState(false);

    const [reviewSection, setReviewSection] =
        useState(null);

    const [reviewComponent, setReviewComponent] =
        useState(null);

    const [reviewQuestion, setReviewQuestion] =
        useState(null);

    const [
        reviewClassification,
        setReviewClassification,
    ] = useState(null);


    const activeSection =
        readOnly && reviewSection
            ? reviewSection
            : workspace.activeSection;

    const selectedComponent =
        readOnly && reviewComponent
            ? reviewComponent
            : workspace.selectedComponent;

    const questionIndex =
        readOnly &&
            reviewQuestion !== null
            ? reviewQuestion
            : workspace.questionIndex;

    const classificationIndex =
        readOnly &&
            reviewClassification !== null
            ? reviewClassification
            : workspace.classificationIndex;

    const progress =
        getProgress(workspace);

    const ready =
        hardwareReady(workspace);


    /* ========================================================
       UPDATE HELPER
    ======================================================== */

    function update(change) {
        const successful =
            commit(change);

        if (!successful) {
            setNotice(
                "Unable to update the laboratory workspace."
            );
        }

        return successful;
    }


    /* ========================================================
       SECTION NAVIGATION
    ======================================================== */

    function navigate(section) {
        setNotice("");

        if (readOnly) {
            setReviewSection(section);

            if (section === "external") {
                setReviewComponent("monitor");
            }

            if (section === "internal") {
                setReviewComponent("motherboard");
            }

            return;
        }

        update((previous) => ({
            activeSection: section,

            selectedComponent:
                section === "external"
                    ? "monitor"
                    : section === "internal"
                        ? "motherboard"
                        : previous.selectedComponent,
        }));
    }


    /* ========================================================
       SELECT COMPONENT
    ======================================================== */

    function selectComponent(id) {
        const component =
            COMPONENTS.find(
                (item) =>
                    item.id === id
            );

        if (!component) {
            return;
        }

        if (readOnly) {
            setReviewComponent(id);

            return;
        }

        if (
            component.location === "internal" &&
            !workspace.computer.caseOpen
        ) {
            setNotice(
                "Open the system unit before inspecting internal components."
            );

            return;
        }

        update({
            selectedComponent: id,
        });
    }


    /* ========================================================
       RECORD COMPONENT INSPECTION
    ======================================================== */

    function inspectComponent(id) {
        if (readOnly) {
            return;
        }

        const component =
            COMPONENTS.find(
                (item) =>
                    item.id === id
            );

        if (!component) {
            return;
        }

        if (
            component.location === "internal" &&
            !workspace.computer.caseOpen
        ) {
            setNotice(
                "The computer case must be open."
            );

            return;
        }

        const field =
            component.location === "external"
                ? "inspectedExternal"
                : "inspectedInternal";

        const successful =
            update((previous) => ({
                [field]: [
                    ...new Set([
                        ...previous[field],
                        id,
                    ]),
                ],
            }));

        if (successful) {
            setNotice(
                `${component.name} inspected successfully.`
            );
        }
    }


    /* ========================================================
       POWER SWITCH

       Prevents powering the computer on
       while its case is open or its power
       cable is disconnected.
    ======================================================== */

    function togglePower() {
        if (readOnly) {
            return;
        }

        const computer =
            workspace.computer;

        if (computer.caseOpen) {
            setNotice(
                "Close the computer case before switching on."
            );

            return;
        }

        if (!computer.powerConnected) {
            setNotice(
                "Connect the power cable first."
            );

            return;
        }

        const nextPoweredOn =
            !computer.poweredOn;

        const successful =
            update((previous) => ({
                computer: {
                    ...previous.computer,

                    poweredOn:
                        nextPoweredOn,
                },

                safety: {
                    ...previous.safety,

                    shutdownCompleted:
                        previous.safety.shutdownCompleted ||
                        !nextPoweredOn,

                    powerRestored:
                        previous.safety.powerRestored ||
                        (
                            nextPoweredOn &&
                            previous.safety.caseClosedSafely &&
                            previous.safety.caseOpenedSafely &&
                            previous.inspectedInternal.length ===
                            INTERNAL_COMPONENTS.length
                        ),
                },
            }));

        if (successful) {
            setNotice(
                nextPoweredOn
                    ? "Computer switched on successfully."
                    : "Computer switched off. You may now disconnect its power cable."
            );
        }
    }


    /* ========================================================
       POWER CABLE
    ======================================================== */

    function toggleCable() {
        if (readOnly) {
            return;
        }

        const computer =
            workspace.computer;

        if (computer.poweredOn) {
            setNotice(
                "Switch off the computer before disconnecting its power."
            );

            return;
        }

        if (computer.caseOpen) {
            setNotice(
                "Close the system unit before reconnecting power."
            );

            return;
        }

        const connected =
            !computer.powerConnected;

        const successful =
            update((previous) => ({
                computer: {
                    ...previous.computer,

                    powerConnected:
                        connected,

                    poweredOn: false,
                },

                safety: {
                    ...previous.safety,

                    powerDisconnected:
                        previous.safety.powerDisconnected ||
                        (
                            !connected &&
                            previous.safety.shutdownCompleted
                        ),
                },
            }));

        if (successful) {
            setNotice(
                connected
                    ? "Power cable connected."
                    : "Power disconnected. The system unit can now be opened."
            );
        }
    }


    /* ========================================================
       OPEN / CLOSE CASE
    ======================================================== */

    function toggleCase() {
        if (readOnly) {
            return;
        }

        const computer =
            workspace.computer;

        if (
            computer.poweredOn ||
            computer.powerConnected
        ) {
            setNotice(
                "Switch off the computer and disconnect its power before opening the case."
            );

            return;
        }

        const open =
            !computer.caseOpen;

        const successful =
            update((previous) => ({
                computer: {
                    ...previous.computer,

                    caseOpen: open,
                },

                safety: {
                    ...previous.safety,

                    caseOpenedSafely:
                        previous.safety.caseOpenedSafely ||
                        (
                            open &&
                            previous.safety.shutdownCompleted &&
                            previous.safety.powerDisconnected
                        ),

                    caseClosedSafely:
                        previous.safety.caseClosedSafely ||
                        (
                            !open &&
                            previous.safety.caseOpenedSafely &&
                            previous.inspectedInternal.length ===
                            INTERNAL_COMPONENTS.length
                        ),
                },
            }));

        if (successful) {
            setNotice(
                open
                    ? "System unit opened safely. Continue to internal hardware inspection."
                    : "System unit closed. You can reconnect its power cable."
            );
        }
    }


    /* ========================================================
       CLASSIFICATION
    ======================================================== */

    function classifyComponent(
        componentId,
        categoryId
    ) {
        if (readOnly) {
            return;
        }

        update((previous) => ({
            classification: {
                ...previous.classification,

                [componentId]:
                    categoryId,
            },
        }));
    }


    function navigateClassification(index) {
        if (readOnly) {
            setReviewClassification(index);

            return;
        }

        update({
            classificationIndex: index,
        });
    }


    /* ========================================================
       ASSESSMENT
    ======================================================== */

    function answerQuestion(
        questionId,
        optionId
    ) {
        if (readOnly) {
            return;
        }

        update((previous) => ({
            answers: {
                ...previous.answers,

                [questionId]:
                    optionId,
            },
        }));
    }


    function navigateQuestion(index) {
        if (readOnly) {
            setReviewQuestion(index);

            return;
        }

        update({
            questionIndex: index,
        });
    }


    /* ========================================================
       RESET CURRENT WORKSPACE

       Does not delete previous attempts
       or modify the database directly.
    ======================================================== */

    function resetWorkspace() {
        if (readOnly) {
            return;
        }

        if (
            update(
                normalizeState(
                    EMPTY_HARDWARE
                )
            )
        ) {
            setShowReset(false);

            setNotice(
                "The current hardware activity has been reset."
            );
        }
    }


    /* ========================================================
       SECTION COMPLETION
    ======================================================== */

    function sectionComplete(id) {
        switch (id) {
            case "external":
                return progress.external === 4;

            case "inside":
                return progress.safety === 5;

            case "internal":
                return progress.internal === 5;

            case "classification":
                return progress.classification === 9;

            case "assessment":
                return progress.assessment === 6;

            default:
                return false;
        }
    }


    /* ========================================================
       RENDER ACTIVE ACTIVITY
    ======================================================== */

    function renderActivity() {
        switch (activeSection) {
            case "external":
                return (
                    <ExternalActivity
                        workspace={workspace}

                        selected={
                            selectedComponent
                        }

                        onSelect={
                            selectComponent
                        }

                        onInspect={
                            inspectComponent
                        }

                        disabled={readOnly}

                        onContinue={() =>
                            navigate("inside")
                        }
                    />
                );

            case "inside":
                return (
                    <SafetyActivity
                        workspace={workspace}

                        disabled={readOnly}

                        onPower={togglePower}

                        onCable={toggleCable}

                        onCase={toggleCase}

                        onContinue={() =>
                            navigate("internal")
                        }
                    />
                );

            case "internal":
                return (
                    <InternalActivity
                        workspace={workspace}

                        selected={
                            selectedComponent
                        }

                        onSelect={
                            selectComponent
                        }

                        onInspect={
                            inspectComponent
                        }

                        disabled={readOnly}

                        onSafety={() =>
                            navigate("inside")
                        }

                        onContinue={() =>
                            navigate(
                                "classification"
                            )
                        }
                    />
                );

            case "classification":
                return (
                    <ClassificationActivity
                        workspace={workspace}

                        index={
                            classificationIndex
                        }

                        disabled={readOnly}

                        onSelect={
                            classifyComponent
                        }

                        onNavigate={
                            navigateClassification
                        }

                        onContinue={() =>
                            navigate("assessment")
                        }
                    />
                );

            case "assessment":
                return (
                    <AssessmentActivity
                        workspace={workspace}

                        index={questionIndex}

                        disabled={readOnly}

                        onAnswer={
                            answerQuestion
                        }

                        onNavigate={
                            navigateQuestion
                        }
                    />
                );

            default:
                return null;
        }
    }


    /* ========================================================
       MAIN RENDER
    ======================================================== */

    return (
        <div className="hi-lab">

            {/* Laboratory heading */}

            <header className="hi-header">

                <div className="hi-header-content">

                    <div className="hi-header-icon">
                        <CircuitBoard size={28} />
                    </div>

                    <div>
                        <span className="hi-eyebrow">
                            Form 1 · Term 1 · Lesson 6
                        </span>

                        <h1>
                            Computer Hardware Laboratory
                        </h1>

                        <p>
                            {
                                configuration.description ||
                                "Explore the physical components of a computer and practise safe hardware inspection."
                            }
                        </p>
                    </div>

                </div>

                <button
                    type="button"

                    className="hi-button hi-button--secondary"

                    disabled={readOnly}

                    onClick={() =>
                        setShowReset(true)
                    }
                >
                    <RotateCcw size={16} />

                    Reset
                </button>

            </header>


            {/* Progress */}

            <div className="hi-progress-panel">

                <div className="hi-progress-heading">

                    <span>
                        Practical progress
                    </span>

                    <strong>
                        {progress.percentage}%
                    </strong>

                </div>

                <div
                    className="hi-progress-track"

                    role="progressbar"

                    aria-label="Laboratory progress"

                    aria-valuemin={0}

                    aria-valuemax={100}

                    aria-valuenow={
                        progress.percentage
                    }
                >
                    <div
                        style={{
                            width:
                                `${progress.percentage}%`,
                        }}
                    />
                </div>

                <div className="hi-progress-meta">
                    <span>
                        {progress.completed}
                        {" "}of {progress.total}
                        {" "}tasks completed
                    </span>

                    <span>
                        {ready
                            ? "Ready to submit"
                            : "In progress"}
                    </span>
                </div>

            </div>


            {/* Activity navigation */}

            <nav
                className="hi-navigation"

                aria-label="Hardware laboratory activities"
            >

                {SECTIONS.map((section, index) => {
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

                            aria-current={
                                activeSection === section.id
                                    ? "step"
                                    : undefined
                            }

                            className={[
                                "hi-navigation-item",

                                activeSection === section.id
                                    ? "hi-navigation-item--active"
                                    : "",
                            ].join(" ")}

                            onClick={() =>
                                navigate(section.id)
                            }
                        >
                            <Icon size={20} />

                            <div>
                                <small>
                                    Activity {index + 1}
                                </small>

                                <strong>
                                    {section.label}
                                </strong>
                            </div>

                            {complete && (
                                <CheckCircle2
                                    size={16}

                                    className="hi-text-success"
                                />
                            )}
                        </button>
                    );
                })}

            </nav>


            {/* Read-only notice */}

            {readOnly && (
                <div className="hi-readonly">
                    <Lock size={16} />

                    Review mode. You can
                    inspect the laboratory
                    without changing the
                    saved attempt.
                </div>
            )}


            {/* Active activity */}

            <main className="hi-workspace">
                {renderActivity()}
            </main>


            {/* Feedback */}

            {notice && (
                <div
                    className="hi-notice"

                    role="status"
                >
                    <Info size={18} />

                    <span>
                        {notice}
                    </span>

                    <button
                        type="button"

                        aria-label="Dismiss message"

                        onClick={() =>
                            setNotice("")
                        }
                    >
                        <X size={17} />
                    </button>
                </div>
            )}


            {/* Reset confirmation */}

            {showReset && (
                <div className="hi-reset-confirmation">

                    <div className="hi-reset-card">

                        <RotateCcw size={28} />

                        <h3>
                            Reset this laboratory?
                        </h3>

                        <p>
                            This clears the
                            inspection progress,
                            classifications and
                            answers in your current
                            attempt. Previous
                            completed attempts
                            are not affected.
                        </p>

                        <div className="hi-reset-actions">

                            <button
                                type="button"

                                className="hi-button hi-button--secondary"

                                onClick={() =>
                                    setShowReset(false)
                                }
                            >
                                Cancel
                            </button>

                            <button
                                type="button"

                                className="hi-button hi-button--danger"

                                disabled={readOnly}

                                onClick={
                                    resetWorkspace
                                }
                            >
                                Reset activity
                            </button>

                        </div>

                    </div>

                </div>
            )}

        </div>
    );
}
