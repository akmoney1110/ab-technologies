
import {
    useEffect,
    useRef,
    useState,
} from "react";

import {
    Cpu,
    MemoryStick,
    CircuitBoard,
    Power,
    Plug,
    CheckCircle2,
    Circle,
    ArrowRight,
    ArrowLeft,
    Play,
    RotateCcw,
    Lock,
    Unlock,
    Monitor,
    BookOpen,
    GraduationCap,
    Activity,
    Zap,
    AlertTriangle,
    Check,
    Info,
    Binary,
    Database,
    Layers,
    X,
} from "lucide-react";

import "./ComputerArchitectureLab.css";

// ============================================================
// COMPONENT DEFINITIONS
// ============================================================

const COMPONENTS = {

    motherboard: {
        id: "motherboard",
        name: "Motherboard",
        icon: CircuitBoard,
        description:
            "The main circuit board connecting the CPU, RAM, storage and other computer components.",
        function:
            "Provides communication pathways, sockets, connectors and power distribution.",
        fact:
            "The motherboard determines which processors and memory types are compatible.",
    },

    cpu: {
        id: "cpu",
        name: "Central Processing Unit",
        icon: Cpu,
        description:
            "The processor responsible for executing computer instructions.",
        function:
            "Fetches, decodes and executes instructions, performs calculations and controls operations.",
        fact:
            "Modern CPUs contain multiple cores that can process instructions concurrently.",
    },

    ram: {
        id: "ram",
        name: "Random Access Memory",
        icon: MemoryStick,
        description:
            "Temporary working memory used by programs while the computer is running.",
        function:
            "Stores instructions and data that the processor needs to access quickly.",
        fact:
            "RAM is volatile. Its contents are normally lost when power is removed.",
    },
};

// ============================================================
// ACTIVITIES
// ============================================================

const SECTIONS = [

    {
        id: "explore",
        title: "Explore",
        description: "Identify the architecture",
        icon: CircuitBoard,
    },

    {
        id: "install",
        title: "Installation",
        description: "Install CPU and RAM",
        icon: Layers,
    },

    {
        id: "boot",
        title: "Boot Computer",
        description: "Power and POST checks",
        icon: Power,
    },

    {
        id: "process",
        title: "Processing",
        description: "Execute instructions",
        icon: Activity,
    },

    {
        id: "assessment",
        title: "Assessment",
        description: "Test your knowledge",
        icon: GraduationCap,
    },
];

// ============================================================
// SIMULATED PROGRAMS
// ============================================================

const PROGRAMS = {

    addition: {
        id: "addition",
        label: "Addition",
        instruction: "ADD 25, 15",
        first: 25,
        second: 15,
        operator: "+",
        result: 40,
        description: "Add two numbers together.",
    },

    subtraction: {
        id: "subtraction",
        label: "Subtraction",
        instruction: "SUB 80, 30",
        first: 80,
        second: 30,
        operator: "-",
        result: 50,
        description: "Subtract one number from another.",
    },

    multiplication: {
        id: "multiplication",
        label: "Multiplication",
        instruction: "MUL 6, 7",
        first: 6,
        second: 7,
        operator: "×",
        result: 42,
        description: "Multiply two numbers.",
    },
};

// ============================================================
// ASSESSMENT QUESTIONS
//
// Correct answers are not included in this frontend definition.
// They are returned by the backend after submission.
// ============================================================

const QUESTIONS = [

    {
        id: "q1",
        question:
            "Which component executes computer instructions?",
        options: [
            { id: "a", text: "Central Processing Unit" },
            { id: "b", text: "Random Access Memory" },
            { id: "c", text: "Motherboard" },
        ],
    },

    {
        id: "q2",
        question:
            "Which component temporarily stores data used by running programs?",
        options: [
            { id: "a", text: "Power supply" },
            { id: "b", text: "Random Access Memory" },
            { id: "c", text: "Monitor" },
        ],
    },

    {
        id: "q3",
        question:
            "What is the main function of the motherboard?",
        options: [
            { id: "a", text: "Display images" },
            { id: "b", text: "Permanently store files" },
            {
                id: "c",
                text: "Connect computer components and allow communication",
            },
        ],
    },

    {
        id: "q4",
        question:
            "What is the correct order of the CPU instruction cycle?",
        options: [
            { id: "a", text: "Fetch, decode, execute" },
            { id: "b", text: "Execute, fetch, decode" },
            { id: "c", text: "Decode, execute, fetch" },
        ],
    },

    {
        id: "q5",
        question:
            "What normally happens to data stored in RAM when power is removed?",
        options: [
            { id: "a", text: "It remains permanently stored" },
            { id: "b", text: "It is lost" },
            { id: "c", text: "It becomes part of the CPU" },
        ],
    },
];

// ============================================================
// INITIAL WORKSPACE
// ============================================================

export const EMPTY_ARCHITECTURE = {

    activeSection: "explore",

    selectedComponent: "motherboard",

    inspectedComponents: [],

    installation: {
        socketOpen: false,
        cpuAligned: false,
        cpuInstalled: false,
        socketLocked: false,
        ramInstalled: false,
        ramSlot: "",
        coolerInstalled: false,
    },

    boot: {
        powerConnected: false,
        poweredOn: false,
        postCompleted: false,
        bootCompleted: false,
    },

    processing: {
        selectedProgram: "addition",
        stage: "idle",
        ramInstruction: "",
        cpuInstruction: "",
        decodedOperation: "",
        result: null,
        ramResult: null,
        completedPrograms: {},
    },

    answers: {},

    questionIndex: 0,
};

// ============================================================
// HELPERS
// ============================================================

function clone(value) {
    return JSON.parse(JSON.stringify(value));
}

function safeObject(value) {
    return value &&
        typeof value === "object" &&
        !Array.isArray(value)
        ? value
        : {};
}

function normalizeState(value) {

    const source = safeObject(value);

    const initial = clone(EMPTY_ARCHITECTURE);

    return {
        ...initial,
        ...source,

        activeSection:
            SECTIONS.some(
                item => item.id === source.activeSection
            )
                ? source.activeSection
                : "explore",

        selectedComponent:
            Object.prototype.hasOwnProperty.call(
                COMPONENTS,
                source.selectedComponent
            )
                ? source.selectedComponent
                : "motherboard",

        inspectedComponents:
            Array.isArray(source.inspectedComponents)
                ? [
                    ...new Set(
                        source.inspectedComponents.filter(
                            id =>
                                Object.prototype.hasOwnProperty.call(
                                    COMPONENTS,
                                    id
                                )
                        )
                    ),
                ]
                : [],

        installation: {
            ...initial.installation,
            ...safeObject(source.installation),
        },

        boot: {
            ...initial.boot,
            ...safeObject(source.boot),
        },

        processing: {
            ...initial.processing,
            ...safeObject(source.processing),

            completedPrograms: safeObject(
                source.processing?.completedPrograms
            ),
        },

        answers: safeObject(source.answers),

        questionIndex:
            Number.isInteger(source.questionIndex)
                ? Math.max(
                    0,
                    Math.min(
                        QUESTIONS.length - 1,
                        source.questionIndex
                    )
                )
                : 0,
    };
}

function installationReady(state) {

    const installation = state.installation;

    return (
        installation.cpuAligned === true &&
        installation.cpuInstalled === true &&
        installation.socketLocked === true &&
        installation.socketOpen === false &&
        installation.ramInstalled === true &&
        installation.ramSlot === "A2" &&
        installation.coolerInstalled === true
    );
}

function getTasks(state) {

    return [

        {
            id: "motherboard",
            label: "Inspect the motherboard",
            complete:
                state.inspectedComponents.includes(
                    "motherboard"
                ),
        },

        {
            id: "cpu",
            label: "Inspect the CPU",
            complete:
                state.inspectedComponents.includes("cpu"),
        },

        {
            id: "ram",
            label: "Inspect the RAM",
            complete:
                state.inspectedComponents.includes("ram"),
        },

        {
            id: "cpu_installation",
            label: "Install and lock the CPU",
            complete:
                state.installation.cpuAligned === true &&
                state.installation.cpuInstalled === true &&
                state.installation.socketLocked === true &&
                state.installation.socketOpen === false,
        },

        {
            id: "ram_installation",
            label: "Install RAM in slot A2",
            complete:
                state.installation.ramInstalled === true &&
                state.installation.ramSlot === "A2",
        },

        {
            id: "cooler",
            label: "Install the CPU cooler",
            complete:
                state.installation.coolerInstalled === true,
        },

        {
            id: "boot",
            label: "Complete POST and computer startup",
            complete:
                installationReady(state) &&
                state.boot.powerConnected === true &&
                state.boot.poweredOn === true &&
                state.boot.postCompleted === true &&
                state.boot.bootCompleted === true,
        },

        ...Object.values(PROGRAMS).map(program => ({
            id: program.id,
            label: `Execute ${program.instruction}`,
            complete:
                state.processing.completedPrograms[
                    program.id
                ]?.result === program.result &&
                state.processing.completedPrograms[
                    program.id
                ]?.completed === true,
        })),
    ];
}

export function architectureReady(value) {

    const state = normalizeState(value);

    const practicalComplete =
        getTasks(state).every(task => task.complete);

    const assessmentComplete =
        QUESTIONS.every(question =>
            question.options.some(
                option =>
                    option.id === state.answers[question.id]
            )
        );

    return practicalComplete && assessmentComplete;
}

// ============================================================
// REUSABLE BUTTON
// ============================================================

function LabButton({
    children,
    icon: Icon,
    onClick,
    disabled = false,
    variant = "primary",
}) {

    return (
        <button
            type="button"
            className={`ca-button ca-button-${variant}`}
            onClick={onClick}
            disabled={disabled}
        >
            {Icon && <Icon size={17} />}

            {children}
        </button>
    );
}

// ============================================================
// MOTHERBOARD VISUALIZATION
// ============================================================

function MotherboardView({
    state,
    selectedComponent,
    onSelect,
    showInstalled = false,
    processing = false,
}) {

    const installation = state.installation;

    const cpuVisible =
        !showInstalled || installation.cpuInstalled;

    const ramVisible =
        !showInstalled || installation.ramInstalled;

    const powered =
        state.boot.poweredOn &&
        state.boot.powerConnected;

    const stage = state.processing.stage;

    const movingToCPU =
        processing &&
        ["fetched", "decoded"].includes(stage);

    const movingToRAM =
        processing &&
        stage === "written";

    function interactiveProps(id) {

        return {
            role: "button",
            tabIndex: 0,
            "aria-label": `Inspect ${COMPONENTS[id].name}`,
            onClick: () => onSelect?.(id),
            onKeyDown: event => {
                if (
                    event.key === "Enter" ||
                    event.key === " "
                ) {
                    event.preventDefault();
                    onSelect?.(id);
                }
            },
        };
    }

    return (

        <div className="ca-board-stage">

            <svg
                viewBox="0 0 800 570"
                className="ca-motherboard"
                aria-label="Interactive computer motherboard"
            >

                <defs>

                    <linearGradient
                        id="ca-board-gradient"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                    >
                        <stop
                            offset="0%"
                            stopColor="#153e35"
                        />

                        <stop
                            offset="100%"
                            stopColor="#071e1b"
                        />
                    </linearGradient>

                    <linearGradient
                        id="ca-metal-gradient"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                    >
                        <stop
                            offset="0%"
                            stopColor="#e2e8f0"
                        />

                        <stop
                            offset="100%"
                            stopColor="#64748b"
                        />
                    </linearGradient>

                    <pattern
                        id="ca-pcb-grid"
                        width="20"
                        height="20"
                        patternUnits="userSpaceOnUse"
                    >
                        <path
                            d="M 20 0 H 0 V 20"
                            fill="none"
                            stroke="#4ade80"
                            strokeWidth=".45"
                            opacity=".13"
                        />
                    </pattern>

                    <pattern
                        id="ca-socket-pins"
                        width="7"
                        height="7"
                        patternUnits="userSpaceOnUse"
                    >
                        <circle
                            cx="3.5"
                            cy="3.5"
                            r="1.1"
                            fill="#d6b65e"
                        />
                    </pattern>

                </defs>

                {/* PCB */}

                <g
                    {...interactiveProps("motherboard")}
                    className="ca-svg-component"
                >

                    <rect
                        x="35"
                        y="25"
                        width="730"
                        height="520"
                        rx="16"
                        fill="url(#ca-board-gradient)"
                        stroke={
                            selectedComponent === "motherboard"
                                ? "#38bdf8"
                                : "#397c67"
                        }
                        strokeWidth="3"
                    />

                    <rect
                        x="45"
                        y="35"
                        width="710"
                        height="500"
                        rx="10"
                        fill="url(#ca-pcb-grid)"
                    />

                    {Array.from(
                        { length: 17 },
                        (_, index) => (

                            <path
                                key={index}
                                d={
                                    `M ${65 + index * 7} 45
                                    V ${160 + index * 13}
                                    H ${320 + index * 17}
                                    V ${500 - index * 5}`
                                }
                                fill="none"
                                stroke="#a6b96c"
                                strokeWidth="1.2"
                                opacity=".24"
                            />

                        )
                    )}

                    {[
                        [55, 45],
                        [745, 45],
                        [55, 525],
                        [745, 525],
                    ].map(([x, y], index) => (

                        <circle
                            key={index}
                            cx={x}
                            cy={y}
                            r="8"
                            fill="#0f172a"
                            stroke="#a3b3b0"
                            strokeWidth="3"
                        />

                    ))}

                    <text
                        x="400"
                        y="524"
                        fill="#8bc8b2"
                        textAnchor="middle"
                        fontSize="13"
                        letterSpacing="3"
                    >
                        AB TECH BRIDGE • ARCHITECTURE
                    </text>

                </g>

                {/* REAR IO */}

                <g>

                    {[0, 1, 2, 3, 4].map(index => (

                        <g key={index}>

                            <rect
                                x="48"
                                y={80 + index * 62}
                                width="65"
                                height="46"
                                rx="4"
                                fill="#94a3b8"
                                stroke="#cbd5e1"
                                strokeWidth="2"
                            />

                            <rect
                                x="56"
                                y={88 + index * 62}
                                width="48"
                                height="30"
                                rx="2"
                                fill="#111827"
                            />

                        </g>

                    ))}

                    <text
                        x="80"
                        y="400"
                        fill="#94a3b8"
                        fontSize="10"
                        textAnchor="middle"
                    >
                        REAR I/O
                    </text>

                </g>

                {/* VRM HEATSINK */}

                <rect
                    x="140"
                    y="50"
                    width="250"
                    height="40"
                    rx="4"
                    fill="#334155"
                    stroke="#64748b"
                />

                {Array.from(
                    { length: 17 },
                    (_, index) => (

                        <rect
                            key={index}
                            x={145 + index * 14}
                            y="53"
                            width="8"
                            height="34"
                            rx="1"
                            fill="#64748b"
                        />

                    )
                )}

                {/* CPU SOCKET */}

                <g
                    {...interactiveProps("cpu")}
                    className="ca-svg-component"
                >

                    <rect
                        x="155"
                        y="125"
                        width="240"
                        height="230"
                        rx="8"
                        fill="#1e293b"
                        stroke={
                            selectedComponent === "cpu"
                                ? "#38bdf8"
                                : "#94a3b8"
                        }
                        strokeWidth="4"
                    />

                    <rect
                        x="173"
                        y="143"
                        width="204"
                        height="194"
                        rx="5"
                        fill="#101827"
                        stroke="#64748b"
                        strokeWidth="2"
                    />

                    <rect
                        x="185"
                        y="155"
                        width="180"
                        height="170"
                        fill="url(#ca-socket-pins)"
                    />

                    {cpuVisible && (

                        <g>

                            <rect
                                x="182"
                                y="152"
                                width="186"
                                height="176"
                                rx="5"
                                fill="#2d694d"
                                stroke="#8cc9a5"
                                strokeWidth="2"
                            />

                            <rect
                                x="194"
                                y="164"
                                width="162"
                                height="152"
                                rx="7"
                                fill="url(#ca-metal-gradient)"
                                stroke="#f1f5f9"
                                strokeWidth="2"
                            />

                            <path
                                d="M 198 168 L 218 168 L 198 188 Z"
                                fill="#eab308"
                            />

                            <text
                                x="275"
                                y="220"
                                textAnchor="middle"
                                fill="#0f172a"
                                fontSize="27"
                                fontWeight="800"
                            >
                                AB CPU
                            </text>

                            <text
                                x="275"
                                y="245"
                                textAnchor="middle"
                                fill="#334155"
                                fontSize="13"
                            >
                                CENTRAL PROCESSOR
                            </text>

                            <text
                                x="275"
                                y="268"
                                textAnchor="middle"
                                fill="#334155"
                                fontSize="12"
                            >
                                4 CORE • SIMULATED
                            </text>

                        </g>

                    )}

                    {!cpuVisible && (

                        <text
                            x="275"
                            y="245"
                            textAnchor="middle"
                            fill="#e2e8f0"
                            fontSize="15"
                            fontWeight="bold"
                        >
                            EMPTY CPU SOCKET
                        </text>

                    )}

                    <path
                        d={
                            showInstalled &&
                                installation.socketOpen
                                ? "M 392 320 L 425 265 L 425 190"
                                : "M 392 160 V 320 H 405"
                        }
                        stroke="#cbd5e1"
                        strokeWidth="7"
                        strokeLinecap="round"
                        fill="none"
                    />

                    {showInstalled &&
                        installation.coolerInstalled && (

                            <g>

                                <circle
                                    cx="275"
                                    cy="240"
                                    r="92"
                                    fill="#1e293b"
                                    stroke="#64748b"
                                    strokeWidth="5"
                                />

                                <g
                                    className={
                                        powered
                                            ? "ca-spinning-fan"
                                            : ""
                                    }
                                    style={{
                                        transformOrigin:
                                            "275px 240px",
                                    }}
                                >

                                    {Array.from(
                                        { length: 7 },
                                        (_, index) => (

                                            <path
                                                key={index}
                                                d="M 275 240 Q 242 180 275 161 Q 315 172 292 232 Z"
                                                fill="#94a3b8"
                                                stroke="#475569"
                                                transform={
                                                    `rotate(
                                                    ${index * 360 / 7}
                                                    275 240
                                                )`
                                                }
                                            />

                                        )
                                    )}

                                </g>

                                <circle
                                    cx="275"
                                    cy="240"
                                    r="22"
                                    fill="#0f172a"
                                    stroke="#94a3b8"
                                    strokeWidth="3"
                                />

                                <text
                                    x="275"
                                    y="244"
                                    textAnchor="middle"
                                    fill="#38bdf8"
                                    fontSize="11"
                                    fontWeight="bold"
                                >
                                    AB
                                </text>

                            </g>

                        )}

                    <text
                        x="275"
                        y="375"
                        fill="#cbd5e1"
                        textAnchor="middle"
                        fontSize="13"
                        fontWeight="bold"
                    >
                        CPU SOCKET
                    </text>

                </g>

                {/* RAM SLOTS */}

                <g
                    {...interactiveProps("ram")}
                    className="ca-svg-component"
                >

                    <rect
                        x="445"
                        y="67"
                        width="215"
                        height="306"
                        rx="7"
                        fill="transparent"
                        stroke={
                            selectedComponent === "ram"
                                ? "#38bdf8"
                                : "transparent"
                        }
                        strokeWidth="3"
                    />

                    {["A1", "A2", "B1", "B2"].map(
                        (slot, index) => {

                            const x = 455 + index * 50;

                            const installed =
                                ramVisible &&
                                slot === "A2";

                            return (

                                <g key={slot}>

                                    <text
                                        x={x + 17}
                                        y="62"
                                        fill="#cbd5e1"
                                        fontSize="12"
                                        textAnchor="middle"
                                    >
                                        {slot}
                                    </text>

                                    <rect
                                        x={x}
                                        y="80"
                                        width="34"
                                        height="275"
                                        rx="3"
                                        fill={
                                            index % 2
                                                ? "#475569"
                                                : "#111827"
                                        }
                                        stroke="#94a3b8"
                                        strokeWidth="1.5"
                                    />

                                    <rect
                                        x={x + 13}
                                        y="95"
                                        width="8"
                                        height="245"
                                        fill="#050b15"
                                    />

                                    <rect
                                        x={x - 3}
                                        y="77"
                                        width="40"
                                        height="14"
                                        rx="2"
                                        fill="#94a3b8"
                                    />

                                    <rect
                                        x={x - 3}
                                        y="345"
                                        width="40"
                                        height="14"
                                        rx="2"
                                        fill="#94a3b8"
                                    />

                                    {installed && (

                                        <g>

                                            <rect
                                                x={x - 4}
                                                y="91"
                                                width="42"
                                                height="254"
                                                rx="3"
                                                fill="#32865b"
                                                stroke="#86efac"
                                                strokeWidth="2"
                                            />

                                            {[110, 160, 210, 260].map(
                                                y => (

                                                    <rect
                                                        key={y}
                                                        x={x + 2}
                                                        y={y}
                                                        width="30"
                                                        height="38"
                                                        rx="3"
                                                        fill="#111827"
                                                        stroke="#64748b"
                                                    />

                                                )
                                            )}

                                            <rect
                                                x={x + 2}
                                                y="322"
                                                width="30"
                                                height="12"
                                                fill="#d4b65c"
                                            />

                                        </g>

                                    )}

                                </g>

                            );

                        }
                    )}

                    <text
                        x="548"
                        y="390"
                        textAnchor="middle"
                        fill="#cbd5e1"
                        fontSize="13"
                        fontWeight="bold"
                    >
                        DDR MEMORY SLOTS
                    </text>

                </g>

                {/* ATX POWER CONNECTOR */}

                <g>

                    <rect
                        x="696"
                        y="110"
                        width="40"
                        height="160"
                        rx="4"
                        fill="#111827"
                        stroke="#94a3b8"
                        strokeWidth="2"
                    />

                    {Array.from(
                        { length: 24 },
                        (_, index) => (

                            <rect
                                key={index}
                                x={702 + (index % 2) * 15}
                                y={117 + Math.floor(index / 2) * 12}
                                width="10"
                                height="9"
                                rx="1"
                                fill="#64748b"
                            />

                        )
                    )}

                    <text
                        x="716"
                        y="287"
                        fill="#94a3b8"
                        textAnchor="middle"
                        fontSize="10"
                    >
                        ATX
                    </text>

                </g>

                {/* EXPANSION SLOTS */}

                {[418, 460].map((y, index) => (

                    <g key={y}>

                        <rect
                            x="145"
                            y={y}
                            width={index ? 325 : 390}
                            height="18"
                            rx="3"
                            fill="#cbd5e1"
                            stroke="#64748b"
                        />

                        <rect
                            x="155"
                            y={y + 6}
                            width={index ? 300 : 365}
                            height="5"
                            fill="#1e293b"
                        />

                    </g>

                ))}

                {/* CHIPSET */}

                <rect
                    x="600"
                    y="425"
                    width="105"
                    height="68"
                    rx="5"
                    fill="#334155"
                    stroke="#64748b"
                    strokeWidth="2"
                />

                <text
                    x="652"
                    y="454"
                    textAnchor="middle"
                    fill="#e2e8f0"
                    fontSize="11"
                    fontWeight="bold"
                >
                    CHIPSET
                </text>

                <text
                    x="652"
                    y="471"
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="9"
                >
                    CONTROLLER
                </text>

                {/* POWER INDICATOR */}

                <circle
                    cx="725"
                    cy="320"
                    r="7"
                    fill={powered ? "#4ade80" : "#334155"}
                    className={
                        powered ? "ca-power-led" : ""
                    }
                />

                {/* SIMULATED MEMORY BUS */}

                {processing && (

                    <g>

                        <path
                            d="M 400 205 H 445"
                            stroke="#38bdf8"
                            strokeWidth="3"
                            strokeDasharray="6 4"
                            fill="none"
                        />

                        <path
                            d="M 400 280 H 445"
                            stroke="#fbbf24"
                            strokeWidth="3"
                            strokeDasharray="6 4"
                            fill="none"
                        />

                        {movingToCPU && (

                            <circle
                                r="6"
                                fill="#38bdf8"
                            >
                                <animateMotion
                                    dur="1s"
                                    repeatCount="indefinite"
                                    path="M 445 205 H 400"
                                />
                            </circle>

                        )}

                        {movingToRAM && (

                            <circle
                                r="6"
                                fill="#fbbf24"
                            >
                                <animateMotion
                                    dur="1s"
                                    repeatCount="indefinite"
                                    path="M 400 280 H 445"
                                />
                            </circle>

                        )}

                    </g>

                )}

            </svg>

            <div className="ca-board-caption">

                <span>
                    <span
                        className={
                            `ca-status-dot ${powered ? "active" : ""
                            }`
                        }
                    />

                    {powered
                        ? "System powered on"
                        : "System powered off"}
                </span>

                <span>
                    Interactive motherboard simulation
                </span>

            </div>

        </div>
    );
}

// ============================================================
// ACTIVITY 1: EXPLORE
// ============================================================

function ExploreActivity({
    state,
    commit,
    disabled,
    selectedComponent,
    selectComponent,
}) {

    const component = COMPONENTS[selectedComponent];

    const Icon = component.icon;

    const inspected =
        state.inspectedComponents.includes(
            selectedComponent
        );

    function inspect() {

        if (disabled || inspected) return;

        commit(current => ({
            ...current,

            inspectedComponents: [
                ...current.inspectedComponents,
                selectedComponent,
            ],
        }));
    }

    return (

        <div className="ca-activity">

            <div className="ca-section-heading">

                <span className="ca-eyebrow">
                    ACTIVITY 01
                </span>

                <h2>Explore the computer architecture</h2>

                <p>
                    Select the CPU, RAM or motherboard
                    to discover how each component works.
                </p>

            </div>

            <div className="ca-two-column">

                <MotherboardView
                    state={state}
                    selectedComponent={selectedComponent}
                    onSelect={selectComponent}
                />

                <div className="ca-panel">

                    <div className="ca-component-list">

                        {Object.values(COMPONENTS).map(
                            item => {

                                const ItemIcon = item.icon;

                                const complete =
                                    state.inspectedComponents.includes(
                                        item.id
                                    );

                                return (

                                    <button
                                        type="button"
                                        key={item.id}
                                        className={
                                            `ca-component-button ${selectedComponent === item.id
                                                ? "selected"
                                                : ""
                                            }`
                                        }
                                        onClick={() =>
                                            selectComponent(item.id)
                                        }
                                    >

                                        <ItemIcon size={21} />

                                        <span>{item.name}</span>

                                        {complete
                                            ? <CheckCircle2 size={18} />
                                            : <Circle size={18} />}

                                    </button>

                                );

                            }
                        )}

                    </div>

                    <div className="ca-component-information">

                        <div className="ca-icon-box">
                            <Icon size={30} />
                        </div>

                        <h3>{component.name}</h3>

                        <p>{component.description}</p>

                        <h4>Main function</h4>

                        <p>{component.function}</p>

                        <div className="ca-info-box">

                            <Info size={18} />

                            <div>

                                <strong>Did you know?</strong>

                                <p>{component.fact}</p>

                            </div>

                        </div>

                        <LabButton
                            icon={CheckCircle2}
                            disabled={disabled || inspected}
                            onClick={inspect}
                        >
                            {inspected
                                ? "Component inspected"
                                : "Mark as inspected"}
                        </LabButton>

                    </div>

                </div>

            </div>

        </div>
    );
}

// ============================================================
// ACTIVITY 2: INSTALLATION
// ============================================================

function InstallationActivity({
    state,
    commit,
    disabled,
    notify,
}) {

    const installation = state.installation;

    const locked =
        disabled ||
        state.boot.powerConnected ||
        state.boot.poweredOn;

    function updateInstallation(patch) {

        if (locked) return;

        commit(current => ({
            ...current,

            installation: {
                ...current.installation,
                ...patch,
            },
        }));
    }

    function installCPU() {

        if (
            locked ||
            !installation.socketOpen ||
            !installation.cpuAligned
        ) return;

        updateInstallation({
            cpuInstalled: true,
        });

        notify("CPU installed correctly.");
    }

    function installRAM(slot) {

        if (locked || installation.ramInstalled) return;

        if (slot !== "A2") {

            notify(
                "For this simulated motherboard, use slot A2 for a single RAM module.",
                "error"
            );

            return;
        }

        updateInstallation({
            ramInstalled: true,
            ramSlot: slot,
        });

        notify("RAM installed in slot A2.");
    }

    const steps = [

        {
            id: "socket",
            title: "Open the CPU socket",
            description:
                "Release the retention lever before installing the processor.",
            complete:
                installation.socketOpen ||
                installation.cpuInstalled,
            action: "Open socket",
            icon: Unlock,
            disabled:
                locked ||
                installation.socketOpen ||
                installation.cpuInstalled,
            run: () =>
                updateInstallation({
                    socketOpen: true,
                    socketLocked: false,
                }),
        },

        {
            id: "align",
            title: "Align the CPU",
            description:
                "Match the triangular alignment mark on the CPU with the socket marker.",
            complete: installation.cpuAligned,
            action: "Align processor",
            icon: Cpu,
            disabled:
                locked ||
                !installation.socketOpen ||
                installation.cpuAligned,
            run: () =>
                updateInstallation({
                    cpuAligned: true,
                }),
        },

        {
            id: "install",
            title: "Place CPU into socket",
            description:
                "Place the processor gently into its socket without forcing it.",
            complete: installation.cpuInstalled,
            action: "Install CPU",
            icon: Cpu,
            disabled:
                locked ||
                !installation.socketOpen ||
                !installation.cpuAligned ||
                installation.cpuInstalled,
            run: installCPU,
        },

        {
            id: "lock",
            title: "Secure the processor",
            description:
                "Close the retention mechanism and lock the socket lever.",
            complete: installation.socketLocked,
            action: "Lock socket",
            icon: Lock,
            disabled:
                locked ||
                !installation.cpuInstalled ||
                installation.socketLocked,
            run: () =>
                updateInstallation({
                    socketOpen: false,
                    socketLocked: true,
                }),
        },

        {
            id: "cooler",
            title: "Install CPU cooling",
            description:
                "Install the simulated heatsink and cooling fan before applying power.",
            complete: installation.coolerInstalled,
            action: "Install cooler",
            icon: Activity,
            disabled:
                locked ||
                !installation.socketLocked ||
                installation.coolerInstalled,
            run: () =>
                updateInstallation({
                    coolerInstalled: true,
                }),
        },
    ];

    return (

        <div className="ca-activity">

            <div className="ca-section-heading">

                <span className="ca-eyebrow">
                    ACTIVITY 02
                </span>

                <h2>Install the processor and memory</h2>

                <p>
                    Assemble the motherboard correctly
                    before connecting the power supply.
                </p>

            </div>

            <div className="ca-warning-box">

                <AlertTriangle size={20} />

                <div>

                    <strong>Hardware safety</strong>

                    <p>
                        Never install or remove components
                        while a computer is connected to power.
                        Real installations require compatible
                        components and antistatic precautions.
                    </p>

                </div>

            </div>

            <div className="ca-two-column">

                <div className="ca-stack">

                    <MotherboardView
                        state={state}
                        selectedComponent="cpu"
                        showInstalled
                    />

                    <div className="ca-panel">

                        <h3>Memory installation</h3>

                        <p>
                            Select the correct DIMM slot for
                            this simulated motherboard.
                        </p>

                        <div className="ca-ram-preview">

                            <div className="ca-ram-module">

                                {[1, 2, 3, 4].map(id => (
                                    <span key={id} />
                                ))}

                            </div>

                            <strong>8 GB DDR4 RAM</strong>

                        </div>

                        <div className="ca-slot-grid">

                            {["A1", "A2", "B1", "B2"].map(
                                slot => (

                                    <button
                                        type="button"
                                        key={slot}
                                        disabled={
                                            locked ||
                                            installation.ramInstalled
                                        }
                                        className={
                                            `ca-slot-button ${installation.ramSlot === slot
                                                ? "installed"
                                                : ""
                                            }`
                                        }
                                        onClick={() =>
                                            installRAM(slot)
                                        }
                                    >

                                        <MemoryStick size={22} />

                                        <strong>{slot}</strong>

                                        <small>
                                            {installation.ramSlot === slot
                                                ? "Installed"
                                                : "Empty"}
                                        </small>

                                    </button>

                                )
                            )}

                        </div>

                        <div className="ca-info-box">

                            <Info size={17} />

                            <p>
                                The simulated board recommends
                                A2 for one memory module.
                                Always consult the manual for
                                a real motherboard.
                            </p>

                        </div>

                    </div>

                </div>

                <div className="ca-panel">

                    <h3>Installation sequence</h3>

                    <div className="ca-installation-steps">

                        {steps.map((step, index) => (

                            <div
                                className={
                                    `ca-installation-step ${step.complete
                                        ? "complete"
                                        : ""
                                    }`
                                }
                                key={step.id}
                            >

                                <div className="ca-step-number">

                                    {step.complete
                                        ? <Check size={18} />
                                        : index + 1}

                                </div>

                                <div className="ca-step-content">

                                    <h4>{step.title}</h4>

                                    <p>{step.description}</p>

                                    <LabButton
                                        icon={step.icon}
                                        disabled={step.disabled}
                                        onClick={step.run}
                                        variant={
                                            step.complete
                                                ? "secondary"
                                                : "primary"
                                        }
                                    >
                                        {step.complete
                                            ? "Completed"
                                            : step.action}
                                    </LabButton>

                                </div>

                            </div>

                        ))}

                    </div>

                    {installationReady(state) && (

                        <div className="ca-success-box">

                            <CheckCircle2 size={23} />

                            <div>

                                <strong>
                                    Installation complete
                                </strong>

                                <p>
                                    CPU, cooling system and RAM
                                    are ready for startup.
                                </p>

                            </div>

                        </div>

                    )}

                </div>

            </div>

        </div>
    );
}

// ============================================================
// ACTIVITY 3: BOOT COMPUTER
// ============================================================

function BootActivity({
    state,
    commit,
    disabled,
    notify,
}) {

    const boot = state.boot;

    const installed = installationReady(state);

    function updateBoot(patch) {

        if (disabled) return;

        commit(current => ({
            ...current,

            boot: {
                ...current.boot,
                ...patch,
            },
        }));
    }

    function powerOn() {

        if (
            disabled ||
            !boot.powerConnected ||
            !installed
        ) return;

        updateBoot({
            poweredOn: true,
            postCompleted: false,
            bootCompleted: false,
        });

        notify("Power applied. Run POST checks.");
    }

    function powerOff() {

        if (disabled) return;

        commit(current => ({

            ...current,

            boot: {
                ...current.boot,
                poweredOn: false,
                postCompleted: false,
                bootCompleted: false,
            },

            processing: {
                ...clone(EMPTY_ARCHITECTURE.processing),

                completedPrograms: {
                    ...current.processing.completedPrograms,
                },
            },
        }));

        notify(
            "Computer powered off. Temporary RAM contents cleared."
        );
    }

    function runPOST() {

        if (
            disabled ||
            !boot.poweredOn ||
            !installed
        ) return;

        updateBoot({
            postCompleted: true,
        });

        notify("POST completed successfully.");
    }

    function bootSystem() {

        if (
            disabled ||
            !boot.poweredOn ||
            !boot.postCompleted
        ) return;

        updateBoot({
            bootCompleted: true,
        });

        notify("Computer startup completed.");
    }

    return (

        <div className="ca-activity">

            <div className="ca-section-heading">

                <span className="ca-eyebrow">
                    ACTIVITY 03
                </span>

                <h2>Start the computer</h2>

                <p>
                    Connect power, start the system and
                    perform a simulated Power-On Self-Test.
                </p>

            </div>

            {!installed && (

                <div className="ca-warning-box">

                    <AlertTriangle size={20} />

                    Complete the CPU, RAM and cooler
                    installation before starting the computer.

                </div>

            )}

            <div className="ca-two-column">

                <div className="ca-stack">

                    <MotherboardView
                        state={state}
                        selectedComponent="motherboard"
                        showInstalled
                    />

                    <div className="ca-monitor">

                        <div className="ca-monitor-header">

                            <Monitor size={17} />

                            AB SYSTEM DISPLAY

                        </div>

                        <div className="ca-monitor-screen">

                            {!boot.poweredOn ? (

                                <div className="ca-screen-off">

                                    <Power size={38} />

                                    <span>No signal</span>

                                </div>

                            ) : (

                                <div className="ca-terminal">

                                    <strong>
                                        AB BIOS SIMULATOR v1.0
                                    </strong>

                                    <p>
                                        Initializing hardware...
                                    </p>

                                    <p>
                                        CPU: 4-core processor detected
                                    </p>

                                    <p>
                                        Memory: 8192 MB DDR4
                                    </p>

                                    <p>
                                        CPU cooling: OK
                                    </p>

                                    <p>
                                        Motherboard: AB Architecture
                                    </p>

                                    {boot.postCompleted && (

                                        <p className="ca-terminal-success">
                                            POST: All checks passed
                                        </p>

                                    )}

                                    {boot.bootCompleted && (

                                        <div className="ca-boot-success">

                                            <CheckCircle2 size={32} />

                                            <strong>
                                                SYSTEM READY
                                            </strong>

                                            <span>
                                                Processor and memory
                                                available
                                            </span>

                                        </div>

                                    )}

                                </div>

                            )}

                        </div>

                    </div>

                </div>

                <div className="ca-panel ca-stack">

                    <h3>Power controls</h3>

                    <div className="ca-power-device">

                        <Zap size={40} />

                        <strong>ATX Power Supply</strong>

                        <span>Simulated power connection</span>

                        <div
                            className={
                                `ca-power-cable ${boot.powerConnected
                                    ? "connected"
                                    : ""
                                }`
                            }
                        >

                            <Plug size={28} />

                            <div />

                            <CircuitBoard size={28} />

                        </div>

                    </div>

                    <LabButton
                        icon={Plug}
                        disabled={
                            disabled ||
                            !installed ||
                            boot.poweredOn
                        }
                        onClick={() =>
                            updateBoot({
                                powerConnected:
                                    !boot.powerConnected,
                            })
                        }
                    >
                        {boot.powerConnected
                            ? "Disconnect power"
                            : "Connect power cable"}
                    </LabButton>

                    <LabButton
                        icon={Power}
                        disabled={
                            disabled ||
                            !boot.powerConnected ||
                            !installed
                        }
                        variant={
                            boot.poweredOn
                                ? "danger"
                                : "primary"
                        }
                        onClick={
                            boot.poweredOn
                                ? powerOff
                                : powerOn
                        }
                    >
                        {boot.poweredOn
                            ? "Switch off computer"
                            : "Switch on computer"}
                    </LabButton>

                    <div className="ca-divider" />

                    <h3>Startup diagnostics</h3>

                    {[
                        ["CPU installed", installed],
                        [
                            "Memory detected",
                            state.installation.ramInstalled,
                        ],
                        [
                            "Power connected",
                            boot.powerConnected,
                        ],
                        [
                            "System powered on",
                            boot.poweredOn,
                        ],
                        [
                            "POST successful",
                            boot.postCompleted,
                        ],
                        [
                            "Startup complete",
                            boot.bootCompleted,
                        ],
                    ].map(([label, complete]) => (

                        <div
                            className="ca-check-row"
                            key={label}
                        >

                            {complete
                                ? <CheckCircle2 size={19} />
                                : <Circle size={19} />}

                            <span>{label}</span>

                        </div>

                    ))}

                    <LabButton
                        icon={Activity}
                        disabled={
                            disabled ||
                            !boot.poweredOn ||
                            boot.postCompleted ||
                            !installed
                        }
                        onClick={runPOST}
                    >
                        Run POST diagnostics
                    </LabButton>

                    <LabButton
                        icon={Play}
                        disabled={
                            disabled ||
                            !boot.postCompleted ||
                            !boot.poweredOn ||
                            boot.bootCompleted
                        }
                        onClick={bootSystem}
                    >
                        Complete startup
                    </LabButton>

                </div>

            </div>

        </div>
    );
}

// ============================================================
// ACTIVITY 4: CPU PROCESSING
// ============================================================

const PROCESS_STAGES = [

    {
        id: "loaded",
        title: "Load into RAM",
        description:
            "The instruction and operands are placed in working memory.",
    },

    {
        id: "fetched",
        title: "Fetch",
        description:
            "The CPU retrieves the instruction from memory.",
    },

    {
        id: "decoded",
        title: "Decode",
        description:
            "The control unit interprets the instruction.",
    },

    {
        id: "executed",
        title: "Execute",
        description:
            "The arithmetic logic unit performs the calculation.",
    },

    {
        id: "written",
        title: "Write result",
        description:
            "The calculated result is written back to memory.",
    },
];

function ProcessingActivity({
    state,
    commit,
    disabled,
    notify,
}) {

    const processing = state.processing;

    const program =
        PROGRAMS[processing.selectedProgram] ||
        PROGRAMS.addition;

    const ready =
        installationReady(state) &&
        state.boot.powerConnected &&
        state.boot.poweredOn &&
        state.boot.postCompleted &&
        state.boot.bootCompleted;

    const locked = disabled || !ready;

    const stageIndex =
        PROCESS_STAGES.findIndex(
            item => item.id === processing.stage
        );

    function updateProcessing(patch) {

        if (locked) return;

        commit(current => ({
            ...current,

            processing: {
                ...current.processing,
                ...patch,
            },
        }));
    }

    function selectProgram(id) {

        if (
            locked ||
            !Object.prototype.hasOwnProperty.call(
                PROGRAMS,
                id
            )
        ) return;

        updateProcessing({
            selectedProgram: id,
            stage: "idle",
            ramInstruction: "",
            cpuInstruction: "",
            decodedOperation: "",
            result: null,
            ramResult: null,
        });
    }

    function executeNext() {

        if (locked) return;

        switch (processing.stage) {

            case "idle":

                updateProcessing({
                    stage: "loaded",
                    ramInstruction: program.instruction,
                });

                break;

            case "loaded":

                updateProcessing({
                    stage: "fetched",
                    cpuInstruction:
                        processing.ramInstruction,
                });

                break;

            case "fetched":

                updateProcessing({
                    stage: "decoded",
                    decodedOperation:
                        program.instruction.split(" ")[0],
                });

                break;

            case "decoded":

                updateProcessing({
                    stage: "executed",
                    result: program.result,
                });

                break;

            case "executed":

                commit(current => ({

                    ...current,

                    processing: {
                        ...current.processing,

                        stage: "written",

                        ramResult:
                            current.processing.result,

                        completedPrograms: {

                            ...current.processing.completedPrograms,

                            [program.id]: {
                                instruction:
                                    program.instruction,

                                result:
                                    current.processing.result,

                                completed: true,
                            },
                        },
                    },
                }));

                notify(
                    `${program.instruction} completed successfully.`
                );

                break;

            default:

                break;
        }
    }

    const nextStage =
        PROCESS_STAGES[stageIndex + 1];

    return (

        <div className="ca-activity">

            <div className="ca-section-heading">

                <span className="ca-eyebrow">
                    ACTIVITY 04
                </span>

                <h2>Watch the CPU execute instructions</h2>

                <p>
                    Complete all three programs by loading
                    instructions into RAM and stepping through
                    the CPU instruction cycle.
                </p>

            </div>

            {!ready && (

                <div className="ca-warning-box">

                    <AlertTriangle size={20} />

                    Complete computer startup in Activity 3
                    before running instructions.

                </div>

            )}

            <div className="ca-program-grid">

                {Object.values(PROGRAMS).map(item => (

                    <button
                        type="button"
                        key={item.id}
                        disabled={locked}
                        className={
                            `ca-program-card ${program.id === item.id
                                ? "selected"
                                : ""
                            }`
                        }
                        onClick={() =>
                            selectProgram(item.id)
                        }
                    >

                        <Binary size={23} />

                        <strong>{item.label}</strong>

                        <code>{item.instruction}</code>

                        <small>{item.description}</small>

                        {processing.completedPrograms[
                            item.id
                        ]?.completed && (

                                <span className="ca-program-complete">

                                    <CheckCircle2 size={15} />

                                    Completed

                                </span>

                            )}

                    </button>

                ))}

            </div>

            <MotherboardView
                state={state}
                selectedComponent="cpu"
                showInstalled
                processing
            />

            <div className="ca-data-flow">

                <div className="ca-memory-panel">

                    <div className="ca-flow-heading">

                        <MemoryStick size={25} />

                        <div>

                            <strong>RAM</strong>

                            <small>Working memory</small>

                        </div>

                    </div>

                    <div className="ca-register">

                        <span>Instruction address 0x1000</span>

                        <code>
                            {processing.ramInstruction || "EMPTY"}
                        </code>

                    </div>

                    <div className="ca-register">

                        <span>Operand A</span>

                        <code>
                            {processing.ramInstruction
                                ? program.first
                                : "—"}
                        </code>

                    </div>

                    <div className="ca-register">

                        <span>Operand B</span>

                        <code>
                            {processing.ramInstruction
                                ? program.second
                                : "—"}
                        </code>

                    </div>

                    <div className="ca-register ca-result-register">

                        <span>Result address 0x1004</span>

                        <code>
                            {processing.ramResult ?? "EMPTY"}
                        </code>

                    </div>

                </div>

                <div className="ca-bus-panel">

                    <span>Memory bus</span>

                    <div
                        className={
                            `ca-bus-line ${["fetched", "decoded"].includes(
                                processing.stage
                            )
                                ? "moving-right"
                                : ""
                            }`
                        }
                    >

                        <ArrowRight size={24} />

                    </div>

                    <small>Instruction / data</small>

                    <div
                        className={
                            `ca-bus-line return ${processing.stage === "written"
                                ? "moving-left"
                                : ""
                            }`
                        }
                    >

                        <ArrowLeft size={24} />

                    </div>

                    <small>Result</small>

                </div>

                <div className="ca-cpu-panel">

                    <div className="ca-flow-heading">

                        <Cpu size={25} />

                        <div>

                            <strong>CPU</strong>

                            <small>Processing unit</small>

                        </div>

                    </div>

                    <div className="ca-register">

                        <span>Instruction register</span>

                        <code>
                            {processing.cpuInstruction || "EMPTY"}
                        </code>

                    </div>

                    <div className="ca-register">

                        <span>Control unit</span>

                        <code>
                            {processing.decodedOperation || "WAITING"}
                        </code>

                    </div>

                    <div className="ca-register">

                        <span>Arithmetic logic unit</span>

                        <code>

                            {stageIndex >= 2
                                ? `${program.first} ${program.operator} ${program.second}`
                                : "WAITING"}

                        </code>

                    </div>

                    <div className="ca-register ca-result-register">

                        <span>Result register</span>

                        <code>
                            {processing.result ?? "EMPTY"}
                        </code>

                    </div>

                </div>

            </div>

            <div className="ca-panel">

                <h3>Instruction execution cycle</h3>

                <div className="ca-cycle-grid">

                    {PROCESS_STAGES.map((stage, index) => (

                        <div
                            key={stage.id}
                            className={
                                `ca-cycle-stage ${index <= stageIndex
                                    ? "complete"
                                    : ""
                                } ${index === stageIndex
                                    ? "current"
                                    : ""
                                }`
                            }
                        >

                            <div className="ca-cycle-number">

                                {index <= stageIndex
                                    ? <Check size={17} />
                                    : index + 1}

                            </div>

                            <strong>{stage.title}</strong>

                            <p>{stage.description}</p>

                        </div>

                    ))}

                </div>

                <div className="ca-action-row">

                    <LabButton
                        icon={Play}
                        disabled={
                            locked ||
                            processing.stage === "written"
                        }
                        onClick={executeNext}
                    >
                        {nextStage
                            ? nextStage.title
                            : "Program completed"}
                    </LabButton>

                    <LabButton
                        icon={RotateCcw}
                        variant="secondary"
                        disabled={locked}
                        onClick={() =>
                            selectProgram(program.id)
                        }
                    >
                        Restart program
                    </LabButton>

                </div>

                {processing.stage === "written" && (

                    <div className="ca-success-box">

                        <CheckCircle2 size={23} />

                        <div>

                            <strong>
                                Program executed successfully
                            </strong>

                            <p>
                                {program.first}{" "}
                                {program.operator}{" "}
                                {program.second} ={" "}
                                {processing.ramResult}.
                                The result is now stored in RAM.
                            </p>

                        </div>

                    </div>

                )}

            </div>

        </div>
    );
}

// ============================================================
// ACTIVITY 5: ASSESSMENT
// ============================================================

function AssessmentActivity({
    state,
    commit,
    disabled,
}) {

    const [reviewIndex, setReviewIndex] = useState(
        state.questionIndex
    );

    const index =
        disabled
            ? reviewIndex
            : state.questionIndex;

    const question = QUESTIONS[index] || QUESTIONS[0];

    const answered = QUESTIONS.filter(item =>
        item.options.some(
            option =>
                option.id === state.answers[item.id]
        )
    ).length;

    function goToQuestion(nextIndex) {

        if (
            nextIndex < 0 ||
            nextIndex >= QUESTIONS.length
        ) return;

        if (disabled) {

            setReviewIndex(nextIndex);

            return;
        }

        commit(current => ({
            ...current,
            questionIndex: nextIndex,
        }));
    }

    function chooseAnswer(optionId) {

        if (disabled) return;

        commit(current => ({
            ...current,

            answers: {
                ...current.answers,
                [question.id]: optionId,
            },
        }));
    }

    return (

        <div className="ca-activity">

            <div className="ca-section-heading">

                <span className="ca-eyebrow">
                    ACTIVITY 05
                </span>

                <h2>Architecture knowledge assessment</h2>

                <p>
                    Answer all five questions.
                    Correct answers and explanations will
                    be available after successful submission.
                </p>

            </div>

            <div className="ca-assessment-layout">

                <div className="ca-panel">

                    <div className="ca-assessment-top">

                        <span>
                            Question {index + 1} of{" "}
                            {QUESTIONS.length}
                        </span>

                        <strong>5 marks</strong>

                    </div>

                    <div className="ca-progress-track">

                        <div
                            style={{
                                width:
                                    `${answered / QUESTIONS.length * 100}%`,
                            }}
                        />

                    </div>

                    <h3 className="ca-question">

                        {question.question}

                    </h3>

                    <div className="ca-answer-list">

                        {question.options.map(option => (

                            <button
                                type="button"
                                key={option.id}
                                disabled={disabled}
                                className={
                                    `ca-answer-option ${state.answers[question.id] === option.id
                                        ? "selected"
                                        : ""
                                    }`
                                }
                                onClick={() =>
                                    chooseAnswer(option.id)
                                }
                            >

                                <span className="ca-option-letter">

                                    {option.id.toUpperCase()}

                                </span>

                                <span>{option.text}</span>

                                {state.answers[question.id] === option.id && (

                                    <CheckCircle2 size={20} />

                                )}

                            </button>

                        ))}

                    </div>

                    <div className="ca-assessment-navigation">

                        <LabButton
                            icon={ArrowLeft}
                            variant="secondary"
                            disabled={index === 0}
                            onClick={() =>
                                goToQuestion(index - 1)
                            }
                        >
                            Previous
                        </LabButton>

                        <LabButton
                            icon={ArrowRight}
                            disabled={
                                index === QUESTIONS.length - 1
                            }
                            onClick={() =>
                                goToQuestion(index + 1)
                            }
                        >
                            Next question
                        </LabButton>

                    </div>

                </div>

                <div className="ca-panel ca-stack">

                    <GraduationCap size={34} />

                    <h3>Question navigator</h3>

                    <div className="ca-question-grid">

                        {QUESTIONS.map((item, itemIndex) => (

                            <button
                                type="button"
                                key={item.id}
                                className={
                                    `ca-question-number ${state.answers[item.id]
                                        ? "answered"
                                        : ""
                                    } ${index === itemIndex
                                        ? "current"
                                        : ""
                                    }`
                                }
                                onClick={() =>
                                    goToQuestion(itemIndex)
                                }
                            >

                                {itemIndex + 1}

                            </button>

                        ))}

                    </div>

                    <strong>
                        {answered} / {QUESTIONS.length} answered
                    </strong>

                    <p>
                        Knowledge assessment: 25 marks.
                        Practical activities: 75 marks.
                    </p>

                    {answered === QUESTIONS.length && (

                        <div className="ca-success-box">

                            <CheckCircle2 size={20} />

                            All questions answered.

                        </div>

                    )}

                    {architectureReady(state) && (

                        <div className="ca-info-box">

                            <Info size={20} />

                            Your laboratory is ready.
                            Use the shared Submit Assessment
                            button to receive your results.

                        </div>

                    )}

                </div>

            </div>

        </div>
    );
}

// ============================================================
// MAIN LABORATORY ENGINE
// ============================================================

export default function ComputerArchitectureLab({

    state,

    configuration = {},

    onChange,

    disabled = false,

}) {

    const [workspace, setWorkspace] = useState(
        () => normalizeState(state)
    );

    const workspaceRef = useRef(workspace);

    const [notice, setNotice] = useState(null);

    const [showReset, setShowReset] = useState(false);

    const [reviewSection, setReviewSection] = useState(
        workspace.activeSection
    );

    const [reviewComponent, setReviewComponent] = useState(
        workspace.selectedComponent
    );

    useEffect(() => {

        const next = normalizeState(state);

        workspaceRef.current = next;

        setWorkspace(next);

    }, [state]);

    useEffect(() => {

        if (!notice) return;

        const timer = setTimeout(
            () => setNotice(null),
            4500
        );

        return () => clearTimeout(timer);

    }, [notice]);

    function notify(message, type = "success") {

        setNotice({
            message,
            type,
        });
    }

    function commit(updater) {

        if (
            disabled ||
            typeof onChange !== "function"
        ) return false;

        const previous = workspaceRef.current;

        const next = normalizeState(
            typeof updater === "function"
                ? updater(previous)
                : updater
        );

        workspaceRef.current = next;

        setWorkspace(next);

        try {

            const accepted = onChange(next);

            if (accepted === false) {

                workspaceRef.current = previous;

                setWorkspace(previous);

                return false;
            }

            return true;

        } catch (error) {

            workspaceRef.current = previous;

            setWorkspace(previous);

            notify(
                "Unable to update the laboratory workspace.",
                "error"
            );

            return false;
        }
    }

    const activeSection =
        disabled
            ? reviewSection
            : workspace.activeSection;

    const selectedComponent =
        disabled
            ? reviewComponent
            : workspace.selectedComponent;

    function selectSection(id) {

        if (disabled) {

            setReviewSection(id);

            return;
        }

        commit(current => ({
            ...current,
            activeSection: id,
        }));
    }

    function selectComponent(id) {

        if (disabled) {

            setReviewComponent(id);

            return;
        }

        commit(current => ({
            ...current,
            selectedComponent: id,
        }));
    }

    const tasks = getTasks(workspace);

    const answered = QUESTIONS.filter(question =>
        question.options.some(
            option =>
                option.id === workspace.answers[question.id]
        )
    ).length;

    const completedTasks =
        tasks.filter(task => task.complete).length;

    const totalTasks =
        tasks.length + QUESTIONS.length;

    const progress = Math.round(
        (completedTasks + answered) / totalTasks * 100
    );

    function resetLaboratory() {

        if (disabled) return;

        if (commit(clone(EMPTY_ARCHITECTURE))) {

            setShowReset(false);

            notify("Laboratory workspace reset.");
        }
    }

    const activeIndex =
        SECTIONS.findIndex(
            section => section.id === activeSection
        );

    return (

        <div className="ca-laboratory">

            <header className="ca-header">

                <div className="ca-header-content">

                    <div className="ca-header-icon">

                        <CircuitBoard size={35} />

                    </div>

                    <div>

                        <div className="ca-eyebrow">

                            AB TECH BRIDGE ACADEMY

                        </div>

                        <h1>
                            Computer Architecture Laboratory
                        </h1>

                        <p>

                            {configuration.description ||
                                "Discover how the CPU, RAM and motherboard work together."}

                        </p>

                    </div>

                </div>

                <div className="ca-header-actions">

                    {disabled && (

                        <span className="ca-review-label">

                            <Lock size={15} />

                            Read-only workspace

                        </span>

                    )}

                    <LabButton
                        icon={RotateCcw}
                        variant="secondary"
                        disabled={disabled}
                        onClick={() =>
                            setShowReset(true)
                        }
                    >
                        Reset lab
                    </LabButton>

                </div>

            </header>

            <div className="ca-progress-panel">

                <div className="ca-progress-heading">

                    <div>

                        <strong>Laboratory progress</strong>

                        <p>
                            {completedTasks + answered} of{" "}
                            {totalTasks} tasks completed
                        </p>

                    </div>

                    <strong className="ca-progress-value">

                        {progress}%

                    </strong>

                </div>

                <div className="ca-progress-track">

                    <div
                        style={{
                            width: `${progress}%`,
                        }}
                    />

                </div>

            </div>

            <nav
                className="ca-navigation"
                aria-label="Laboratory activities"
            >

                {SECTIONS.map((section, index) => {

                    const Icon = section.icon;

                    return (

                        <button
                            type="button"
                            key={section.id}
                            className={
                                `ca-navigation-item ${activeSection === section.id
                                    ? "active"
                                    : ""
                                }`
                            }
                            onClick={() =>
                                selectSection(section.id)
                            }
                        >

                            <Icon size={22} />

                            <div>

                                <small>
                                    ACTIVITY {index + 1}
                                </small>

                                <strong>{section.title}</strong>

                                <span>
                                    {section.description}
                                </span>

                            </div>

                        </button>

                    );

                })}

            </nav>

            {notice && (

                <div
                    role="status"
                    className={
                        notice.type === "error"
                            ? "ca-warning-box"
                            : "ca-success-box"
                    }
                >

                    {notice.type === "error"
                        ? <AlertTriangle size={20} />
                        : <CheckCircle2 size={20} />}

                    <span>{notice.message}</span>

                    <button
                        type="button"
                        className="ca-dismiss-button"
                        onClick={() => setNotice(null)}
                        aria-label="Dismiss notification"
                    >
                        <X size={17} />
                    </button>

                </div>

            )}

            <main className="ca-main">

                {activeSection === "explore" && (

                    <ExploreActivity
                        state={workspace}
                        commit={commit}
                        disabled={disabled}
                        selectedComponent={selectedComponent}
                        selectComponent={selectComponent}
                    />

                )}

                {activeSection === "install" && (

                    <InstallationActivity
                        state={workspace}
                        commit={commit}
                        disabled={disabled}
                        notify={notify}
                    />

                )}

                {activeSection === "boot" && (

                    <BootActivity
                        state={workspace}
                        commit={commit}
                        disabled={disabled}
                        notify={notify}
                    />

                )}

                {activeSection === "process" && (

                    <ProcessingActivity
                        state={workspace}
                        commit={commit}
                        disabled={disabled}
                        notify={notify}
                    />

                )}

                {activeSection === "assessment" && (

                    <AssessmentActivity
                        state={workspace}
                        commit={commit}
                        disabled={disabled}
                    />

                )}

            </main>

            <footer className="ca-footer">

                <LabButton
                    icon={ArrowLeft}
                    variant="secondary"
                    disabled={activeIndex <= 0}
                    onClick={() =>
                        selectSection(
                            SECTIONS[activeIndex - 1].id
                        )
                    }
                >
                    Previous activity
                </LabButton>

                <LabButton
                    icon={ArrowRight}
                    disabled={
                        activeIndex >= SECTIONS.length - 1
                    }
                    onClick={() =>
                        selectSection(
                            SECTIONS[activeIndex + 1].id
                        )
                    }
                >
                    Next activity
                </LabButton>

            </footer>

            <details className="ca-panel ca-checklist">

                <summary>

                    <CheckCircle2 size={20} />

                    Practical completion checklist

                    <span>
                        {completedTasks}/{tasks.length}
                    </span>

                </summary>

                <div className="ca-checklist-content">

                    {tasks.map(task => (

                        <div
                            className={
                                `ca-check-row ${task.complete
                                    ? "complete"
                                    : ""
                                }`
                            }
                            key={task.id}
                        >

                            {task.complete
                                ? <CheckCircle2 size={18} />
                                : <Circle size={18} />}

                            <span>{task.label}</span>

                        </div>

                    ))}

                </div>

            </details>

            {architectureReady(workspace) && (

                <div className="ca-success-box">

                    <CheckCircle2 size={26} />

                    <div>

                        <strong>
                            Laboratory ready for submission
                        </strong>

                        <p>
                            All practical activities and
                            assessment questions are complete.
                        </p>

                    </div>

                </div>

            )}

            {showReset && (

                <div className="ca-reset-overlay">

                    <div
                        className="ca-reset-dialog"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="ca-reset-title"
                    >

                        <AlertTriangle size={38} />

                        <h3 id="ca-reset-title">

                            Reset laboratory?

                        </h3>

                        <p>
                            This will clear the current
                            workspace progress and assessment
                            answers. Previous submitted attempts
                            will not be deleted.
                        </p>

                        <div className="ca-action-row">

                            <LabButton
                                variant="secondary"
                                onClick={() =>
                                    setShowReset(false)
                                }
                            >
                                Cancel
                            </LabButton>

                            <LabButton
                                icon={RotateCcw}
                                variant="danger"
                                onClick={resetLaboratory}
                            >
                                Reset workspace
                            </LabButton>

                        </div>

                    </div>

                </div>

            )}

        </div>
    );
}
