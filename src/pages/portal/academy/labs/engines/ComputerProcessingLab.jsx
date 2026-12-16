
import React, {
    useMemo,
    useState,
} from "react";

import {
    ArrowRight,
    ArrowLeft,
    BookOpen,
    Check,
    CheckCircle2,
    ChevronRight,
    CircleHelp,
    Cpu,
    Database,
    FileText,
    FolderOpen,
    HardDrive,
    Keyboard,
    Lightbulb,
    LockKeyhole,
    Monitor,
    Mouse,
    Power,
    RotateCcw,
    Save,
    Server,
    Zap,
    GraduationCap,
    AlertCircle,
    Play,
    CircuitBoard,
    Activity,
    X,
} from "lucide-react";

import "./ComputerProcessingLab.css";
import ProcessingHardwareScene from "./ProcessingHardwareScene";
// FTA_PROCESSING_V3

/* ============================================================
   LABORATORY WORKSPACE

   All important practical progress is stored in this object.

   The shared StudentLabPage controller saves it under:

   workspace.processing
============================================================ */

export const EMPTY_PROCESSING = {
    version: 2,

    activeSection: "practical",

    poweredOn: false,

    stage: 0,

    first: "",

    second: "",

    operation: "+",

    result: null,

    cpuStep: 0,

    file: null,

    memoryCleared: false,

    retrieved: false,

    restarted: false,

    inputCompleted: false,

    processingCompleted: false,

    outputCompleted: false,

    storageCompleted: false,

    shutdownCompleted: false,

    assessment: {},
};

/* ============================================================
   PRACTICAL STAGES
============================================================ */

const PRACTICAL_STAGES = [
    {
        id: "power",
        title: "Power on",
        description: "Start the computer",
        icon: Power,
    },
    {
        id: "input",
        title: "Input",
        description: "Enter data",
        icon: Keyboard,
    },
    {
        id: "processing",
        title: "Processing",
        description: "Execute instruction",
        icon: Cpu,
    },
    {
        id: "output",
        title: "Output",
        description: "Display information",
        icon: Monitor,
    },
    {
        id: "storage",
        title: "Storage",
        description: "Save information",
        icon: HardDrive,
    },
    {
        id: "retrieval",
        title: "Retrieval",
        description: "Restart and recover",
        icon: FolderOpen,
    },
];

/* ============================================================
   CPU INSTRUCTION CYCLE
============================================================ */

const CPU_STEPS = [
    {
        id: "fetch",
        title: "Fetch",
        description:
            "The CPU retrieves the instruction and data from memory.",
        action: "Fetch instruction",
    },
    {
        id: "decode",
        title: "Decode",
        description:
            "The control unit determines which operation must be performed.",
        action: "Decode instruction",
    },
    {
        id: "execute",
        title: "Execute",
        description:
            "The arithmetic logic unit performs the calculation.",
        action: "Execute instruction",
    },
];

/* ============================================================
   COMPUTER COMPONENTS
============================================================ */

const COMPONENTS = {
    keyboard: {
        name: "Keyboard",

        category: "Input device",

        icon: Keyboard,

        color: "blue",

        description:
            "The keyboard allows a user to enter numbers, letters and instructions into a computer.",

        example:
            "Typing 25 and 15 into the calculator.",

        role:
            "Provides data and instructions to the computer.",
    },

    cpu: {
        name: "Central Processing Unit",

        category: "Processing device",

        icon: Cpu,

        color: "purple",

        description:
            "The CPU executes instructions and performs calculations. It controls the processing of data.",

        example:
            "Calculating the sum of 25 and 15.",

        role:
            "Transforms input data into useful information.",
    },

    ram: {
        name: "Random Access Memory",

        category: "Temporary memory",

        icon: Database,

        color: "cyan",

        description:
            "RAM temporarily stores data and instructions that the computer is currently using.",

        example:
            "Holding the two numbers while the CPU calculates their sum.",

        role:
            "Provides temporary working memory. Its contents are lost when power is removed.",
    },

    monitor: {
        name: "Monitor",

        category: "Output device",

        icon: Monitor,

        color: "green",

        description:
            "The monitor displays information produced by the computer.",

        example:
            "Showing the calculated answer of 40.",

        role:
            "Presents processed information to the user.",
    },

    storage: {
        name: "Solid State Drive",

        category: "Storage device",

        icon: HardDrive,

        color: "amber",

        description:
            "A storage device keeps files and information for future use, even when the computer is switched off.",

        example:
            "Saving the calculation in result.txt.",

        role:
            "Preserves information for later retrieval.",
    },
};

/* ============================================================
   KNOWLEDGE ASSESSMENT

   Answer IDs must match the Django assessment configuration.
============================================================ */

export const PROCESSING_QUESTIONS = [
    {
        id: "question_1",

        title:
            "Which device is used to enter numbers into the computer?",

        options: [
            {
                id: "monitor",
                label: "Monitor",
            },
            {
                id: "keyboard",
                label: "Keyboard",
            },
            {
                id: "speaker",
                label: "Speaker",
            },
            {
                id: "printer",
                label: "Printer",
            },
        ],
    },

    {
        id: "question_2",

        title:
            "What is the main purpose of the CPU?",

        options: [
            {
                id: "display",
                label: "Display pictures",
            },
            {
                id: "print",
                label: "Print documents",
            },
            {
                id: "process",
                label: "Process data and execute instructions",
            },
            {
                id: "permanent_storage",
                label: "Permanently store files",
            },
        ],
    },

    {
        id: "question_3",

        title:
            "Which component temporarily holds data while the computer is working?",

        options: [
            {
                id: "ram",
                label: "RAM",
            },
            {
                id: "monitor",
                label: "Monitor",
            },
            {
                id: "keyboard",
                label: "Keyboard",
            },
            {
                id: "mouse",
                label: "Mouse",
            },
        ],
    },

    {
        id: "question_4",

        title:
            "The calculated answer displayed on the monitor is an example of what?",

        options: [
            {
                id: "input",
                label: "Input",
            },
            {
                id: "storage",
                label: "Storage",
            },
            {
                id: "processing",
                label: "Processing",
            },
            {
                id: "output",
                label: "Output",
            },
        ],
    },

    {
        id: "question_5",

        title:
            "Which component keeps a saved file after the computer is switched off?",

        options: [
            {
                id: "ram",
                label: "RAM",
            },
            {
                id: "storage",
                label: "Storage drive",
            },
            {
                id: "keyboard",
                label: "Keyboard",
            },
            {
                id: "monitor",
                label: "Monitor",
            },
        ],
    },

    {
        id: "question_6",

        title:
            "What happens to the contents of ordinary RAM when the computer loses power?",

        options: [
            {
                id: "saved",
                label: "They are automatically saved forever",
            },
            {
                id: "printed",
                label: "They are printed",
            },
            {
                id: "cleared",
                label: "They are lost",
            },
            {
                id: "doubled",
                label: "They are doubled",
            },
        ],
    },

    {
        id: "question_7",

        title:
            "Which sequence correctly describes the computer operations cycle?",

        options: [
            {
                id: "ipos",
                label: "Input → Processing → Output → Storage",
            },
            {
                id: "osip",
                label: "Output → Storage → Input → Processing",
            },
            {
                id: "piso",
                label: "Processing → Input → Storage → Output",
            },
            {
                id: "sopi",
                label: "Storage → Output → Processing → Input",
            },
        ],
    },

    {
        id: "question_8",

        title:
            "Why were you able to open result.txt after restarting the computer?",

        options: [
            {
                id: "cpu_remembers",
                label: "The CPU remembered the answer permanently",
            },
            {
                id: "monitor_saved",
                label: "The monitor stored the file",
            },
            {
                id: "ram_permanent",
                label: "RAM never loses its contents",
            },
            {
                id: "persistent_storage",
                label: "The file was saved in persistent storage",
            },
        ],
    },
];

/* ============================================================
   KEYBOARD
============================================================ */

const KEYBOARD_ROWS = [
    ["7", "8", "9", "/"],
    ["4", "5", "6", "*"],
    ["1", "2", "3", "-"],
    ["0", ".", "Backspace", "+"],
];

const OPERATION_LABELS = {
    "+": "Addition",
    "-": "Subtraction",
    "*": "Multiplication",
    "/": "Division",
};

const OPERATION_SYMBOLS = {
    "+": "+",
    "-": "−",
    "*": "×",
    "/": "÷",
};

/* ============================================================
   HELPERS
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

function isNumericInput(value) {
    if (
        typeof value !== "string" &&
        typeof value !== "number"
    ) {
        return false;
    }

    const text = String(value).trim();

    if (!text) {
        return false;
    }

    if (
        !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)
    ) {
        return false;
    }

    const number = Number(text);

    return (
        Number.isFinite(number) &&
        Math.abs(number) <= 1e9
    );
}

/* ============================================================
   CALCULATION ENGINE
============================================================ */

export function calculate(
    first,
    second,
    operation
) {
    if (
        !isNumericInput(first) ||
        !isNumericInput(second)
    ) {
        return null;
    }

    const a = Number(first);

    const b = Number(second);

    let result;

    switch (operation) {
        case "+":
            result = a + b;
            break;

        case "-":
            result = a - b;
            break;

        case "*":
            result = a * b;
            break;

        case "/":
            if (b === 0) {
                return null;
            }

            result = a / b;
            break;

        default:
            return null;
    }

    if (
        !Number.isFinite(result) ||
        Math.abs(result) > 1e9
    ) {
        return null;
    }

    return result;
}

function formatNumber(value) {
    if (
        value === null ||
        value === undefined
    ) {
        return "—";
    }

    if (!Number.isFinite(Number(value))) {
        return "—";
    }

    return new Intl.NumberFormat("en-US", {
        maximumFractionDigits: 8,
    }).format(Number(value));
}

function numbersEqual(a, b) {
    if (
        typeof a !== "number" ||
        typeof b !== "number" ||
        !Number.isFinite(a) ||
        !Number.isFinite(b)
    ) {
        return false;
    }

    return (
        Math.abs(a - b) <=
        Math.max(
            1e-9,
            Math.abs(b) * 1e-9
        )
    );
}

function normalizeChallenge(configuration) {
    const challenge = safeObject(
        configuration?.challenge
    );

    const first = isNumericInput(challenge.first)
        ? Number(challenge.first)
        : 25;

    const second = isNumericInput(challenge.second)
        ? Number(challenge.second)
        : 15;

    const operation =
        Object.prototype.hasOwnProperty.call(
            OPERATION_LABELS,
            challenge.operation
        )
            ? challenge.operation
            : "+";

    if (
        calculate(first, second, operation) === null
    ) {
        return {
            first: 25,
            second: 15,
            operation: "+",
        };
    }

    return {
        first,
        second,
        operation,
    };
}

/* ============================================================
   NORMALIZE SAVED WORKSPACE
============================================================ */

function normalizeProcessingState(value) {
    const source = safeObject(value);

    const state = {
        ...EMPTY_PROCESSING,
        ...source,
    };

    const assessment = safeObject(
        source.assessment
    );

    const validAssessment = {};

    PROCESSING_QUESTIONS.forEach(question => {
        const answer = assessment[question.id];

        if (
            question.options.some(
                option => option.id === answer
            )
        ) {
            validAssessment[question.id] = answer;
        }
    });

    const operation =
        Object.prototype.hasOwnProperty.call(
            OPERATION_LABELS,
            state.operation
        )
            ? state.operation
            : "+";

    const stage = Number.isInteger(state.stage)
        ? Math.min(4, Math.max(0, state.stage))
        : 0;

    const cpuStep = Number.isInteger(state.cpuStep)
        ? Math.min(3, Math.max(0, state.cpuStep))
        : 0;

    return {
        ...state,

        version: 2,

        activeSection:
            state.activeSection === "assessment"
                ? "assessment"
                : "practical",

        first:
            typeof state.first === "string" ||
                typeof state.first === "number"
                ? String(state.first)
                : "",

        second:
            typeof state.second === "string" ||
                typeof state.second === "number"
                ? String(state.second)
                : "",

        operation,

        stage,

        cpuStep,

        poweredOn: state.poweredOn === true,

        inputCompleted:
            state.inputCompleted === true,

        processingCompleted:
            state.processingCompleted === true,

        outputCompleted:
            state.outputCompleted === true,

        storageCompleted:
            state.storageCompleted === true,

        shutdownCompleted:
            state.shutdownCompleted === true,

        memoryCleared:
            state.memoryCleared === true,

        restarted:
            state.restarted === true,

        retrieved:
            state.retrieved === true,

        result:
            typeof state.result === "number" &&
                Number.isFinite(state.result)
                ? state.result
                : null,

        file:
            state.file &&
                typeof state.file === "object" &&
                !Array.isArray(state.file)
                ? state.file
                : null,

        assessment: validAssessment,
    };
}

/* ============================================================
   PRACTICAL COMPLETION CHECK
============================================================ */

export function processingPracticalReady(
    value,
    configuration = {}
) {
    const state = normalizeProcessingState(value);

    const challenge = normalizeChallenge(
        configuration
    );

    const result = calculate(
        state.first,
        state.second,
        state.operation
    );

    return Boolean(
        state.stage === 4 &&

        result !== null &&
        Number(state.first) === challenge.first &&
        Number(state.second) === challenge.second &&
        state.operation === challenge.operation &&

        

        

        

        state.inputCompleted &&

        state.processingCompleted &&

        state.cpuStep === 3 &&

        state.outputCompleted &&

        state.storageCompleted &&

        state.shutdownCompleted &&

        state.memoryCleared &&

        state.restarted &&

        state.retrieved &&

        numbersEqual(
            state.result,
            result
        ) &&

        state.file?.name === "result.txt" &&

        numbersEqual(
            state.file?.value,
            result
        )
    );
}

/* ============================================================
   ASSESSMENT COMPLETION CHECK
============================================================ */

export function processingReady(
    value,
    configuration = {}
) {
    const state = normalizeProcessingState(value);

    const practicalReady =
        processingPracticalReady(
            state,
            configuration
        );

    const assessmentReady =
        PROCESSING_QUESTIONS.every(question =>
            question.options.some(
                option =>
                    option.id ===
                    state.assessment[question.id]
            )
        );

    return practicalReady && assessmentReady;
}

/* ============================================================
   REUSABLE BUTTON
============================================================ */

function LabButton({
    children,
    onClick,
    disabled = false,
    variant = "primary",
    className = "",
    type = "button",
}) {
    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={[
                "cpl-button",
                `cpl-button--${variant}`,
                className,
            ].join(" ")}
        >
            {children}
        </button>
    );
}

/* ============================================================
   STATUS INDICATOR
============================================================ */

function StatusLight({
    active,
    children,
}) {
    return (
        <span className="cpl-status">
            <span
                className={[
                    "cpl-status-light",
                    active
                        ? "cpl-status-light--active"
                        : "",
                ].join(" ")}
            />

            {children}
        </span>
    );
}

/* ============================================================
   SECTION HEADING
============================================================ */

function SectionHeading({
    icon: Icon,
    title,
    description,
}) {
    return (
        <div className="cpl-section-heading">

            <div className="cpl-section-icon">
                <Icon size={21} />
            </div>

            <div>
                <h3>{title}</h3>

                {description && (
                    <p>{description}</p>
                )}
            </div>

        </div>
    );
}

/* ============================================================
   COMPONENT INSPECTOR
============================================================ */

function ComponentInspector({
    component,
    onClose,
}) {
    const information = COMPONENTS[component];

    if (!information) {
        return null;
    }

    const Icon = information.icon;

    return (
        <div className="cpl-inspector">

            <div className="cpl-inspector-header">

                <div
                    className={
                        `cpl-component-icon cpl-color-${information.color}`
                    }
                >
                    <Icon size={25} />
                </div>

                <button
                    type="button"
                    className="cpl-icon-button"
                    aria-label="Close component information"
                    onClick={onClose}
                >
                    <X size={18} />
                </button>

            </div>

            <span className="cpl-eyebrow">
                {information.category}
            </span>

            <h3>{information.name}</h3>

            <p>{information.description}</p>

            <div className="cpl-information-block">

                <strong>What it does</strong>

                <p>{information.role}</p>

            </div>

            <div className="cpl-information-block">

                <strong>In this practical</strong>

                <p>{information.example}</p>

            </div>

        </div>
    );
}

/* ============================================================
   PRACTICAL PROGRESS
============================================================ */

function PracticalProgress({
    state,
    practicalReady,
}) {
    const completed = [
        state.poweredOn ||
        state.inputCompleted ||
        state.shutdownCompleted,

        state.inputCompleted,

        state.processingCompleted,

        state.outputCompleted,

        state.storageCompleted,

        practicalReady,
    ];

    const currentIndex = completed.findIndex(
        value => !value
    );

    return (
        <div className="cpl-progress-grid">

            {PRACTICAL_STAGES.map(
                (item, index) => {
                    const Icon = item.icon;

                    const isComplete =
                        completed[index];

                    const isActive =
                        index === currentIndex;

                    return (
                        <div
                            key={item.id}
                            className={[
                                "cpl-progress-step",

                                isComplete
                                    ? "cpl-progress-step--complete"
                                    : "",

                                isActive
                                    ? "cpl-progress-step--active"
                                    : "",
                            ].join(" ")}
                        >

                            <div className="cpl-progress-icon">

                                {isComplete ? (
                                    <CheckCircle2 size={20} />
                                ) : (
                                    <Icon size={20} />
                                )}

                            </div>

                            <div>
                                <strong>
                                    {index + 1}. {item.title}
                                </strong>

                                <span>
                                    {item.description}
                                </span>
                            </div>

                        </div>
                    );
                }
            )}

        </div>
    );
}

/* ============================================================
   LIVE DATA FLOW
============================================================ */

function DataFlow({
    state,
}) {
    const nodes = [
        {
            id: "input",
            title: "Input",
            subtitle: state.inputCompleted
                ? `${state.first}, ${state.second}`
                : "Waiting",
            icon: Keyboard,
            active:
                state.poweredOn &&
                state.stage === 0,
            complete:
                state.inputCompleted,
        },

        {
            id: "processing",
            title: "Processing",
            subtitle: state.processingCompleted
                ? "Calculated"
                : state.stage === 1
                    ? "CPU working"
                    : "Waiting",
            icon: Cpu,
            active:
                state.poweredOn &&
                state.stage === 1,
            complete:
                state.processingCompleted,
        },

        {
            id: "output",
            title: "Output",
            subtitle: state.outputCompleted
                ? formatNumber(state.result)
                : "Waiting",
            icon: Monitor,
            active:
                state.poweredOn &&
                state.stage === 2,
            complete:
                state.outputCompleted,
        },

        {
            id: "storage",
            title: "Storage",
            subtitle: state.file
                ? "result.txt"
                : "Empty",
            icon: HardDrive,
            active:
                state.poweredOn &&
                state.stage === 3,
            complete:
                state.storageCompleted,
        },
    ];

    return (
        <div className="cpl-data-flow">

            {nodes.map(
                (node, index) => {
                    const Icon = node.icon;

                    return (
                        <React.Fragment key={node.id}>

                            <div
                                className={[
                                    "cpl-flow-node",

                                    node.active
                                        ? "cpl-flow-node--active"
                                        : "",

                                    node.complete
                                        ? "cpl-flow-node--complete"
                                        : "",
                                ].join(" ")}
                            >

                                <Icon size={22} />

                                <strong>{node.title}</strong>

                                <span>{node.subtitle}</span>

                            </div>

                            {index < nodes.length - 1 && (
                                <div className="cpl-flow-arrow">
                                    <ArrowRight size={18} />
                                </div>
                            )}

                        </React.Fragment>
                    );
                }
            )}

        </div>
    );
}

/* ============================================================
   VIRTUAL COMPUTER MONITOR
============================================================ */

function ComputerMonitor({
    freePractice,
    state,
    challenge,
    disabled,
    activeInput,
    setActiveInput,
    onInputChange,
    onOperationChange,
    onSendInput,
    onDisplayOutput,
    onSaveFile,
    onOpenFile,
    showFile,
    onCloseFile,
    onInspect,
}) {
    const inputLocked =
        disabled ||
        !state.poweredOn ||
        state.stage !== 0;

    const operationSymbol =
        OPERATION_SYMBOLS[state.operation];

    return (
        <div className="cpl-monitor-assembly">

            <div className="cpl-monitor-frame">

                <div className="cpl-monitor-top">

                    <span className="cpl-monitor-camera" />

                    <button
                        type="button"
                        className="cpl-monitor-info"
                        onClick={() => onInspect("monitor")}
                        aria-label="Learn about the monitor"
                    >
                        <CircleHelp size={15} />
                    </button>

                </div>

                <div className="cpl-monitor-screen">

                    {!state.poweredOn ? (

                        <div className="cpl-screen-off">

                            <Power size={48} />

                            <h3>Computer switched off</h3>

                            <p>
                                Press the power button on the
                                system unit to start.
                            </p>

                            {state.file && (
                                <span className="cpl-screen-note">
                                    Saved files remain in storage.
                                </span>
                            )}

                        </div>

                    ) : (

                        <>

                            <div className="cpl-os-topbar">

                                <div>
                                    <span className="cpl-os-logo">
        <img
            src="/branding/logofirst.JPG"
            alt="FTA"
        />
    </span>

                                    <span>
                                        Virtual Computer
                                    </span>
                                </div>

                                <StatusLight active>
                                    Online
                                </StatusLight>

                            </div>

                            <div className="cpl-screen-content">

                                {/* ====================================
                                    RETRIEVED FILE
                                ==================================== */}

                                {showFile ? (

                                    <div className="cpl-app-window">

                                        <div className="cpl-app-title">

                                            <FileText size={17} />

                                            <span>result.txt</span>

                                            <button
                                                type="button"
                                                className="cpl-icon-button"
                                                onClick={onCloseFile}
                                                aria-label="Close file"
                                            >
                                                <X size={17} />
                                            </button>

                                        </div>

                                        <div className="cpl-file-content">

                                            <span className="cpl-eyebrow">
                                                Saved calculation
                                            </span>

                                            <h3>
                                                {state.file?.first ??
                                                    state.first}

                                                {" "}

                                                {OPERATION_SYMBOLS[
                                                    state.file?.operation ??
                                                    state.operation
                                                ]}

                                                {" "}

                                                {state.file?.second ??
                                                    state.second}

                                                {" = "}

                                                {formatNumber(
                                                    state.file?.value
                                                )}
                                            </h3>

                                            <p>
                                                This information was
                                                loaded from persistent
                                                storage.
                                            </p>

                                            {state.retrieved && (
                                                <div className="cpl-inline-success">
                                                    <CheckCircle2 size={17} />

                                                    File successfully
                                                    recovered after restart.
                                                </div>
                                            )}

                                        </div>

                                    </div>

                                ) : state.restarted ? (

                                    /* =================================
                                       RESTARTED COMPUTER
                                    ================================= */

                                    <div className="cpl-restart-screen">

                                        <FolderOpen size={42} />

                                        <h3>Welcome back</h3>

                                        <p>
                                            The computer has restarted.
                                            RAM is empty, but your saved
                                            file is still available.
                                        </p>

                                        <LabButton
                                            disabled={!state.file}
                                            onClick={onOpenFile}
                                        >
                                            <FileText size={18} />

                                            Open result.txt
                                        </LabButton>

                                    </div>

                                ) : state.stage === 0 ? (

                                    /* =================================
                                       CALCULATOR INPUT
                                    ================================= */

                                    <div className="cpl-app-window">

                                        <div className="cpl-app-title">

                                            <Monitor size={17} />

                                            <span>
                                                Practical Calculator
                                            </span>

                                        </div>

                                        <div className="cpl-calculator">

                                            <div className="cpl-calculator-challenge" hidden={freePractice}>

                                                <Lightbulb size={17} />

                                                <span>
                                                    Guided task:{" "}

                                                    {challenge.first}

                                                    {" "}

                                                    {OPERATION_SYMBOLS[
                                                        challenge.operation
                                                    ]}

                                                    {" "}

                                                    {challenge.second}
                                                </span>

                                            </div>

                                            <div className="cpl-calculator-fields">

                                                <label>

                                                    First number

                                                    <input
                                                        type="text"
                                                        inputMode="decimal"
                                                        maxLength={20}
                                                        value={state.first}
                                                        disabled={inputLocked}
                                                        onFocus={() =>
                                                            setActiveInput(
                                                                "first"
                                                            )
                                                        }
                                                        onChange={event =>
                                                            onInputChange(
                                                                "first",
                                                                event.target.value
                                                            )
                                                        }
                                                        className={
                                                            activeInput ===
                                                                "first"
                                                                ? "cpl-input-active"
                                                                : ""
                                                        }
                                                        placeholder="Enter A"
                                                    />

                                                </label>

                                                <div className="cpl-operation-symbol">
                                                    {operationSymbol}
                                                </div>

                                                <label>

                                                    Second number

                                                    <input
                                                        type="text"
                                                        inputMode="decimal"
                                                        maxLength={20}
                                                        value={state.second}
                                                        disabled={inputLocked}
                                                        onFocus={() =>
                                                            setActiveInput(
                                                                "second"
                                                            )
                                                        }
                                                        onChange={event =>
                                                            onInputChange(
                                                                "second",
                                                                event.target.value
                                                            )
                                                        }
                                                        className={
                                                            activeInput ===
                                                                "second"
                                                                ? "cpl-input-active"
                                                                : ""
                                                        }
                                                        placeholder="Enter B"
                                                    />

                                                </label>

                                            </div>

                                            <div className="cpl-operation-buttons">

                                                {Object.keys(
                                                    OPERATION_LABELS
                                                ).map(operation => (
                                                    <button
                                                        key={operation}
                                                        type="button"
                                                        disabled={inputLocked}
                                                        onClick={() =>
                                                            onOperationChange(
                                                                operation
                                                            )
                                                        }
                                                        aria-label={
                                                            OPERATION_LABELS[
                                                            operation
                                                            ]
                                                        }
                                                        aria-pressed={
                                                            state.operation ===
                                                            operation
                                                        }
                                                        className={
                                                            state.operation ===
                                                                operation
                                                                ? "cpl-operation-active"
                                                                : ""
                                                        }
                                                    >
                                                        {
                                                            OPERATION_SYMBOLS[
                                                            operation
                                                            ]
                                                        }
                                                    </button>
                                                ))}

                                            </div>

                                            <LabButton
                                                disabled={inputLocked}
                                                onClick={onSendInput}
                                                className="cpl-full-width"
                                            >
                                                Send data to memory

                                                <ArrowRight size={17} />
                                            </LabButton>

                                        </div>

                                    </div>

                                ) : state.stage === 1 ? (

                                    /* =================================
                                       PROCESSING DISPLAY
                                    ================================= */

                                    <div className="cpl-processing-screen">

                                        <div className="cpl-cpu-animation">
                                            <Cpu size={48} />
                                        </div>

                                        <span className="cpl-eyebrow">
                                            CPU instruction cycle
                                        </span>

                                        <h3>
                                            Processing data
                                        </h3>

                                        <div className="cpl-expression">
                                            {state.first}

                                            {" "}

                                            {operationSymbol}

                                            {" "}

                                            {state.second}
                                        </div>

                                        <p>
                                            {
                                                CPU_STEPS[
                                                    Math.min(
                                                        state.cpuStep,
                                                        2
                                                    )
                                                ].description
                                            }
                                        </p>

                                        <div className="cpl-screen-progress">

                                            <div
                                                style={{
                                                    width:
                                                        `${state.cpuStep /
                                                        3 *
                                                        100
                                                        }%`,
                                                }}
                                            />

                                        </div>

                                        <span className="cpl-screen-note">
                                            Use the CPU controls on the
                                            system unit.
                                        </span>

                                    </div>

                                ) : (

                                    /* =================================
                                       CALCULATED OUTPUT
                                    ================================= */

                                    <div className="cpl-output-screen">

                                        <div className="cpl-output-icon">
                                            <CheckCircle2 size={28} />
                                        </div>

                                        <span className="cpl-eyebrow">
                                            Processed information
                                        </span>

                                        <p className="cpl-expression">
                                            {state.first}

                                            {" "}

                                            {operationSymbol}

                                            {" "}

                                            {state.second}

                                            {" ="}
                                        </p>

                                        <div className="cpl-output-number">
                                            {formatNumber(state.result)}
                                        </div>

                                        {state.stage === 2 && (
                                            <LabButton
                                                disabled={disabled}
                                                onClick={onDisplayOutput}
                                            >
                                                Confirm output

                                                <Check size={17} />
                                            </LabButton>
                                        )}

                                        {state.stage === 3 && (
                                            <LabButton
                                                disabled={disabled}
                                                onClick={onSaveFile}
                                            >
                                                <Save size={17} />

                                                Save result.txt
                                            </LabButton>
                                        )}

                                        {state.stage === 4 && (
                                            <div className="cpl-inline-success">
                                                <CheckCircle2 size={17} />

                                                Result saved successfully
                                            </div>
                                        )}

                                    </div>

                                )}

                            </div>

                            <div className="cpl-os-taskbar">

                                <span>
                                    <Monitor size={14} />

                                    Calculator
                                </span>

                                <span>
                                    <HardDrive size={14} />

                                    {state.file
                                        ? "1 saved file"
                                        : "No files"}
                                </span>

                            </div>

                        </>

                    )}

                </div>

                <div className="cpl-monitor-bottom">

                    <strong className="cpl-fta-device-brand">FIRST TECH ACADEMY</strong>

                    <span
                        className={
                            state.poweredOn
                                ? "cpl-monitor-led cpl-monitor-led--on"
                                : "cpl-monitor-led"
                        }
                    />

                </div>

            </div>

            <div className="cpl-monitor-stand" />

            <div className="cpl-monitor-base" />

        </div>
    );
}

/* ============================================================
   VIRTUAL KEYBOARD
============================================================ */

function VirtualKeyboard({
    state,
    disabled,
    activeInput,
    onSelectInput,
    onKey,
    onInspect,
}) {
    const locked =
        disabled ||
        !state.poweredOn ||
        state.stage !== 0;

    return (
        <div className="cpl-keyboard">

            <div className="cpl-keyboard-header">

                <div>
                    <Keyboard size={19} />

                    <strong>Input keyboard</strong>
                </div>

                <button
                    type="button"
                    className="cpl-icon-button"
                    onClick={() => onInspect("keyboard")}
                    aria-label="Learn about the keyboard"
                >
                    <CircleHelp size={17} />
                </button>

            </div>

            <div className="cpl-keyboard-target">

                <span>Enter data into:</span>

                <button
                    type="button"
                    disabled={locked}
                    onClick={() => onSelectInput("first")}
                    className={
                        activeInput === "first"
                            ? "cpl-keyboard-target-active"
                            : ""
                    }
                >
                    Number A
                </button>

                <button
                    type="button"
                    disabled={locked}
                    onClick={() => onSelectInput("second")}
                    className={
                        activeInput === "second"
                            ? "cpl-keyboard-target-active"
                            : ""
                    }
                >
                    Number B
                </button>

            </div>

            <div className="cpl-keyboard-grid">

                {KEYBOARD_ROWS.flat().map(key => (

                    <button
                        key={key}
                        type="button"
                        disabled={locked}
                        onClick={() => onKey(key)}
                        className={[
                            "cpl-key",

                            Object.keys(
                                OPERATION_LABELS
                            ).includes(key)
                                ? "cpl-key--operation"
                                : "",
                        ].join(" ")}
                        aria-label={
                            key === "Backspace"
                                ? "Delete last digit"
                                : key
                        }
                    >

                        {key === "Backspace"
                            ? "⌫"
                            : OPERATION_SYMBOLS[key] || key}

                    </button>

                ))}

            </div>

            <div className="cpl-keyboard-footer">

                <LabButton
                    variant="secondary"
                    disabled={locked}
                    onClick={() => onKey("clear")}
                >
                    Clear
                </LabButton>

                <LabButton
                    variant="secondary"
                    disabled={locked}
                    onClick={() => onKey("negative")}
                >
                    + / −
                </LabButton>

                <LabButton
                    disabled={locked}
                    onClick={() => onKey("enter")}
                >
                    Enter

                    <ArrowRight size={16} />
                </LabButton>

            </div>

            <p className="cpl-muted">
                Use this virtual keyboard or your
                physical keyboard to enter data.
            </p>

        </div>
    );
}

/* ============================================================
   SYSTEM UNIT
============================================================ */

function SystemUnit({
    state,
    disabled,
    onPower,
    onCpuStep,
    onInspect,
    onOpenFile,
}) {
    const cpuActive =
        state.poweredOn &&
        state.stage === 1;

    const memoryHasData =
        state.poweredOn &&
        !state.memoryCleared &&
        state.inputCompleted;

    const canPower =
        !disabled &&
        (
            !state.poweredOn ||
            state.storageCompleted
        );

    return (
        <div className="cpl-system-unit">

            <div className="cpl-system-header">

                <div>

                    <span className="cpl-eyebrow">
                        Computer system
                    </span>

                    <h3>System unit</h3>

                </div>

                <button
                    type="button"
                    className={[
                        "cpl-power-button",

                        state.poweredOn
                            ? "cpl-power-button--on"
                            : "",
                    ].join(" ")}
                    onClick={onPower}
                    disabled={!canPower}
                    aria-label={
                        state.poweredOn
                            ? "Shut down computer"
                            : "Switch on computer"
                    }
                >
                    <Power size={23} />
                </button>

            </div>

            <div className="cpl-system-status">

                <StatusLight active={state.poweredOn}>
                    {state.poweredOn
                        ? "System running"
                        : "System off"}
                </StatusLight>

                <span>Virtual hardware</span>

            </div>

            {/* ================================================
                MOTHERBOARD VISUALIZATION
            ================================================ */}

            <div className="cpl-motherboard">

                <div className="cpl-board-title">

                    <CircuitBoard size={17} />

                    Motherboard

                </div>

                <div className="cpl-board-grid">

                    <button
                        type="button"
                        className={[
                            "cpl-hardware-chip",
                            "cpl-cpu-chip",

                            cpuActive
                                ? "cpl-hardware-chip--active"
                                : "",
                        ].join(" ")}
                        onClick={() => onInspect("cpu")}
                    >

                        <Cpu size={34} />

                        <strong>CPU</strong>

                        <span>
                            {cpuActive
                                ? "Processing"
                                : state.poweredOn
                                    ? "Ready"
                                    : "Inactive"}
                        </span>

                    </button>

                    <button
                        type="button"
                        className={[
                            "cpl-hardware-chip",
                            "cpl-ram-chip",

                            memoryHasData
                                ? "cpl-hardware-chip--active"
                                : "",
                        ].join(" ")}
                        onClick={() => onInspect("ram")}
                    >

                        <Database size={30} />

                        <strong>RAM</strong>

                        <div className="cpl-ram-modules">
                            <i />
                            <i />
                            <i />
                            <i />
                        </div>

                        <span>
                            {memoryHasData
                                ? "Data loaded"
                                : "Empty"}
                        </span>

                    </button>

                </div>

                <div className="cpl-board-bus">

                    <span />

                    <Activity size={15} />

                    <span />

                </div>

                <button
                    type="button"
                    className="cpl-storage-chip"
                    onClick={() => onInspect("storage")}
                >

                    <HardDrive size={27} />

                    <div>
                        <strong>SSD storage</strong>

                        <span>
                            {state.file
                                ? "1 saved file"
                                : "No saved files"}
                        </span>
                    </div>

                    <span
                        className={
                            state.file
                                ? "cpl-storage-led cpl-storage-led--on"
                                : "cpl-storage-led"
                        }
                    />

                </button>

            </div>

            {/* ================================================
                LIVE RAM CONTENTS
            ================================================ */}

            <div className="cpl-memory-panel">

                <div className="cpl-panel-heading">

                    <Database size={18} />

                    <strong>Live RAM contents</strong>

                </div>

                {memoryHasData ? (

                    <div className="cpl-memory-values">

                        <div>
                            <span>Data A</span>

                            <strong>{state.first}</strong>
                        </div>

                        <div>
                            <span>Data B</span>

                            <strong>{state.second}</strong>
                        </div>

                        <div>
                            <span>Instruction</span>

                            <strong>
                                {OPERATION_LABELS[
                                    state.operation
                                ]}
                            </strong>
                        </div>

                        {state.processingCompleted && (
                            <div>
                                <span>Result</span>

                                <strong>
                                    {formatNumber(
                                        state.result
                                    )}
                                </strong>
                            </div>
                        )}

                    </div>

                ) : (

                    <p className="cpl-memory-empty">
                        {state.memoryCleared
                            ? "RAM was cleared during shutdown."
                            : "No working data in memory."}
                    </p>

                )}

            </div>

            {/* ================================================
                CPU CONTROLS
            ================================================ */}

            <div className="cpl-cpu-controls">

                <div className="cpl-panel-heading">

                    <Cpu size={18} />

                    <strong>CPU instruction controls</strong>

                </div>

                <div className="cpl-cpu-cycle">

                    {CPU_STEPS.map(
                        (step, index) => (

                            <div
                                key={step.id}
                                className={[
                                    "cpl-cpu-cycle-step",

                                    state.cpuStep > index
                                        ? "cpl-cpu-cycle-step--complete"
                                        : "",

                                    cpuActive &&
                                        state.cpuStep === index
                                        ? "cpl-cpu-cycle-step--active"
                                        : "",
                                ].join(" ")}
                            >

                                <span>
                                    {state.cpuStep > index
                                        ? <Check size={13} />
                                        : index + 1}
                                </span>

                                {step.title}

                            </div>

                        )
                    )}

                </div>

                <p className="cpl-muted">
                    {cpuActive
                        ? CPU_STEPS[
                            Math.min(
                                state.cpuStep,
                                2
                            )
                        ].description
                        : state.processingCompleted
                            ? "The instruction has been executed."
                            : "Send input data before executing an instruction."}
                </p>

                <LabButton
                    className="cpl-full-width"
                    disabled={
                        disabled ||
                        !cpuActive ||
                        state.cpuStep >= 3
                    }
                    onClick={onCpuStep}
                >

                    <Cpu size={17} />

                    {cpuActive
                        ? CPU_STEPS[
                            Math.min(
                                state.cpuStep,
                                2
                            )
                        ].action
                        : "CPU waiting"}

                </LabButton>

            </div>

            {/* ================================================
                STORAGE FILES
            ================================================ */}

            <div className="cpl-storage-panel">

                <div className="cpl-panel-heading">

                    <HardDrive size={18} />

                    <strong>Saved files</strong>

                </div>

                {state.file ? (

                    <button
                        type="button"
                        className="cpl-saved-file"
                        disabled={!state.poweredOn}
                        onClick={onOpenFile}
                    >

                        <FileText size={22} />

                        <div>

                            <strong>
                                {state.file.name}
                            </strong>

                            <span>
                                Saved calculation
                            </span>

                        </div>

                        <ChevronRight size={18} />

                    </button>

                ) : (

                    <p className="cpl-muted">
                        Your saved result will appear here.
                    </p>

                )}

            </div>

            <div className="cpl-system-vents">
                {Array.from(
                    { length: 12 },
                    (_, index) => (
                        <span key={index} />
                    )
                )}
            </div>

        </div>
    );
}

/* ============================================================
   GUIDED PRACTICAL INSTRUCTIONS
============================================================ */

function PracticalGuide({
    freePractice,
    state,
    challenge,
    practicalReady,
}) {
    let title;

    let description;

    let explanation;

    if (practicalReady) {

        title = "Practical experiment completed";

        description =
            "You have successfully entered, processed, displayed, saved and retrieved information.";

        explanation =
            "You can complete the knowledge assessment or practise another calculation.";

    } else if (!state.poweredOn) {

        if (state.shutdownCompleted) {

            title = "Restart the computer";

            description =
                "Press the system unit power button again.";

            explanation =
                "The computer starts with empty working memory, while saved files remain in storage.";

        } else {

            title = "Switch on the computer";

            description =
                "Locate the power button on the system unit and press it.";

            explanation =
                "A computer needs electrical power to operate.";

        }

    } else if (state.restarted) {

        title = "Retrieve your saved information";

        description =
            "Open result.txt from the monitor or the saved files panel.";

        explanation =
            "Persistent storage retains saved information even after the computer loses power.";

    } else if (state.stage === 0) {

        title = "Enter your input data";

        description =
            freePractice ? "Enter any two numbers, choose an operation and send the data to memory." : `Enter ${challenge.first} and ${challenge.second}, choose ${OPERATION_LABELS[challenge.operation].toLowerCase()}, then send the data to memory.`;

        explanation =
            "Input is raw data or instructions supplied to a computer.";

    } else if (state.stage === 1) {

        title =
            CPU_STEPS[
                Math.min(
                    state.cpuStep,
                    2
                )
            ].title + " the instruction";

        description =
            CPU_STEPS[
                Math.min(
                    state.cpuStep,
                    2
                )
            ].description;

        explanation =
            "The CPU processes data by executing instructions. Use the CPU control button to continue.";

    } else if (state.stage === 2) {

        title = "Observe the output";

        description =
            "Look at the calculated answer displayed on the monitor and confirm the output.";

        explanation =
            "Output is the useful information produced after processing.";

    } else if (state.stage === 3) {

        title = "Save the result";

        description =
            "Click Save result.txt to store the calculated information on the virtual SSD.";

        explanation =
            "Storage allows information to be kept for future use.";

    } else {

        title = "Test persistent storage";

        description =
            "Press the power button to shut down the computer. Observe what happens to RAM and the saved file.";

        explanation =
            "RAM is volatile, but saved files remain in non-volatile storage.";

    }

    return (
        <div className="cpl-guide">

            <div className="cpl-guide-icon">

                {practicalReady
                    ? <CheckCircle2 size={26} />
                    : <Lightbulb size={26} />}

            </div>

            <div className="cpl-guide-content">

                <span className="cpl-eyebrow">
                    {practicalReady
                        ? "Experiment complete"
                        : "Your next practical task"}
                </span>

                <h3>{title}</h3>

                <p>{description}</p>

                <div className="cpl-guide-explanation">

                    <BookOpen size={16} />

                    <span>{explanation}</span>

                </div>

            </div>

        </div>
    );
}

/* ============================================================
   PRACTICAL EVIDENCE CHECKLIST
============================================================ */

function EvidenceChecklist({
    state,
}) {
    const evidence = [
        {
            label: "Input data entered",
            done: state.inputCompleted,
        },
        {
            label: "CPU instruction executed",
            done:
                state.processingCompleted &&
                state.cpuStep === 3,
        },
        {
            label: "Output displayed and confirmed",
            done: state.outputCompleted,
        },
        {
            label: "Information saved to storage",
            done:
                state.storageCompleted &&
                Boolean(state.file),
        },
        {
            label: "Computer shut down",
            done:
                state.shutdownCompleted &&
                state.memoryCleared,
        },
        {
            label: "Computer restarted",
            done: state.restarted,
        },
        {
            label: "Saved information retrieved",
            done: state.retrieved,
        },
    ];

    return (
        <div className="cpl-panel">

            <SectionHeading
                icon={CheckCircle2}
                title="Practical evidence"
                description="Complete each operation."
            />

            <div className="cpl-evidence-list">

                {evidence.map(item => (

                    <div
                        key={item.label}
                        className={[
                            "cpl-evidence-item",

                            item.done
                                ? "cpl-evidence-item--done"
                                : "",
                        ].join(" ")}
                    >

                        {item.done ? (
                            <CheckCircle2 size={19} />
                        ) : (
                            <span className="cpl-empty-circle" />
                        )}

                        <span>{item.label}</span>

                        {item.done && (
                            <span className="cpl-evidence-complete">
                                Done
                            </span>
                        )}

                    </div>

                ))}

            </div>

        </div>
    );
}

/* ============================================================
   KNOWLEDGE ASSESSMENT
============================================================ */

function ProcessingAssessment({
    state,
    disabled,
    practicalReady,
    onAnswer,
    onBack,
}) {
    const [questionIndex, setQuestionIndex] =
        useState(0);

    const answered = PROCESSING_QUESTIONS.filter(
        question =>
            question.options.some(
                option =>
                    option.id ===
                    state.assessment[question.id]
            )
    ).length;

    const currentQuestion =
        PROCESSING_QUESTIONS[questionIndex];

    const currentAnswer =
        state.assessment[currentQuestion.id];

    const allAnswered =
        answered === PROCESSING_QUESTIONS.length;

    const locked =
        !practicalReady &&
        !disabled;

    return (
        <div className="cpl-assessment">

            <div className="cpl-assessment-header">

                <div className="cpl-assessment-icon">
                    <GraduationCap size={32} />
                </div>

                <div>

                    <span className="cpl-eyebrow">
                        Lesson 3 assessment
                    </span>

                    <h2>
                        How a computer works
                    </h2>

                    <p>
                        Demonstrate what you learned
                        from the practical experiment.
                    </p>

                </div>

            </div>

            {locked ? (

                <div className="cpl-assessment-locked">

                    <LockKeyhole size={42} />

                    <h3>
                        Complete the practical first
                    </h3>

                    <p>
                        Finish the input, processing,
                        output, storage and retrieval
                        activities before answering the
                        assessment questions.
                    </p>

                    <LabButton onClick={onBack}>

                        <ArrowLeft size={17} />

                        Return to practical

                    </LabButton>

                </div>

            ) : (

                <>

                    <div className="cpl-assessment-summary">

                        <div>

                            <span>Questions answered</span>

                            <strong>
                                {answered} /{" "}
                                {PROCESSING_QUESTIONS.length}
                            </strong>

                        </div>

                        <div>

                            <span>Knowledge assessment</span>

                            <strong>40 points</strong>

                        </div>

                        <div>

                            <span>Practical experiment</span>

                            <strong>60 points</strong>

                        </div>

                    </div>

                    <div className="cpl-assessment-progress">

                        <div
                            style={{
                                width:
                                    `${answered /
                                    PROCESSING_QUESTIONS.length *
                                    100
                                    }%`,
                            }}
                        />

                    </div>

                    <div className="cpl-question-navigation">

                        {PROCESSING_QUESTIONS.map(
                            (question, index) => (

                                <button
                                    key={question.id}
                                    type="button"
                                    onClick={() =>
                                        setQuestionIndex(index)
                                    }
                                    aria-label={
                                        `Question ${index + 1}`
                                    }
                                    aria-current={
                                        index === questionIndex
                                            ? "step"
                                            : undefined
                                    }
                                    className={[
                                        "cpl-question-number",

                                        state.assessment[
                                            question.id
                                        ]
                                            ? "cpl-question-number--answered"
                                            : "",

                                        index === questionIndex
                                            ? "cpl-question-number--active"
                                            : "",
                                    ].join(" ")}
                                >
                                    {index + 1}
                                </button>

                            )
                        )}

                    </div>

                    <div className="cpl-question-card">

                        <div className="cpl-question-meta">

                            <span>
                                Question {questionIndex + 1}{" "}
                                of {PROCESSING_QUESTIONS.length}
                            </span>

                            <span>5 points</span>

                        </div>

                        <h3>
                            {currentQuestion.title}
                        </h3>

                        <div className="cpl-question-options">

                            {currentQuestion.options.map(
                                (option, index) => (

                                    <button
                                        key={option.id}
                                        type="button"
                                        disabled={disabled}
                                        aria-pressed={
                                            currentAnswer ===
                                            option.id
                                        }
                                        onClick={() =>
                                            onAnswer(
                                                currentQuestion.id,
                                                option.id
                                            )
                                        }
                                        className={[
                                            "cpl-question-option",

                                            currentAnswer ===
                                                option.id
                                                ? "cpl-question-option--selected"
                                                : "",
                                        ].join(" ")}
                                    >

                                        <span className="cpl-option-letter">
                                            {
                                                String.fromCharCode(
                                                    65 + index
                                                )
                                            }
                                        </span>

                                        <span>
                                            {option.label}
                                        </span>

                                        {currentAnswer ===
                                            option.id && (
                                                <CheckCircle2
                                                    size={20}
                                                />
                                            )}

                                    </button>

                                )
                            )}

                        </div>

                    </div>

                    <div className="cpl-question-actions">

                        <LabButton
                            variant="secondary"
                            disabled={questionIndex === 0}
                            onClick={() =>
                                setQuestionIndex(
                                    index =>
                                        Math.max(
                                            0,
                                            index - 1
                                        )
                                )
                            }
                        >
                            <ArrowLeft size={17} />

                            Previous
                        </LabButton>

                        <LabButton
                            disabled={
                                questionIndex ===
                                PROCESSING_QUESTIONS.length - 1
                            }
                            onClick={() =>
                                setQuestionIndex(
                                    index =>
                                        Math.min(
                                            PROCESSING_QUESTIONS.length - 1,
                                            index + 1
                                        )
                                )
                            }
                        >
                            Next question

                            <ArrowRight size={17} />
                        </LabButton>

                    </div>

                    {allAnswered && practicalReady && (

                        <div className="cpl-assessment-ready">

                            <CheckCircle2 size={30} />

                            <div>

                                <h3>
                                    Ready for submission
                                </h3>

                                <p>
                                    You have completed the
                                    practical experiment and
                                    answered all eight questions.
                                    Use the laboratory submission
                                    button below to receive your
                                    assessment result.
                                </p>

                            </div>

                        </div>

                    )}

                </>

            )}

        </div>
    );
}

/* ============================================================
   MAIN COMPUTER PROCESSING LABORATORY
============================================================ */

function ProcessingWorkspace({
    freePractice = false,
    state,
    onChange,
    configuration = {},
    disabled = false,
}) {
    /* ========================================================
       LOCAL UI STATE

       Only temporary interface preferences belong here.

       Practical progress belongs to the shared workspace.
    ======================================================== */

    const [error, setError] = useState("");

    const [activeInput, setActiveInput] =
        useState("first");

    const [selectedComponent, setSelectedComponent] =
        useState(null);

    const [showFile, setShowFile] =
        useState(false);

    const [showResetConfirmation, setShowResetConfirmation] =
        useState(false);

    const [reviewSection, setReviewSection] =
        useState("practical");

    /* ========================================================
       NORMALIZED WORKSPACE
    ======================================================== */

    const s = useMemo(
        () => normalizeProcessingState(state),
        [state]
    );

    const challenge = useMemo(
        () => normalizeChallenge(freePractice ? {challenge: {first: s.first, second: s.second, operation: s.operation}} : configuration),
        [configuration, freePractice, s.first, s.second, s.operation]
    );

    const connected =
        typeof onChange === "function";

    const locked =
        disabled || !connected;

    const activeSection =
        disabled
            ? reviewSection
            : s.activeSection;

    /* ========================================================
       COMPLETION
    ======================================================== */

    const practicalReady =
        processingPracticalReady(
            s,
            freePractice ? {challenge} : configuration
        );

    const ready =
        processingReady(
            s,
            freePractice ? {challenge} : configuration
        );

    const answeredCount =
        PROCESSING_QUESTIONS.filter(
            question =>
                Boolean(
                    s.assessment[question.id]
                )
        ).length;

    const practicalChecks = [
        s.inputCompleted,

        s.processingCompleted &&
        s.cpuStep === 3,

        s.outputCompleted,

        s.storageCompleted,

        s.shutdownCompleted,

        s.restarted,

        s.retrieved,
    ];

    const practicalCompletedCount =
        practicalChecks.filter(Boolean).length;

    const progress = Math.round(
        (
            practicalCompletedCount +
            answeredCount
        ) /
        (
            practicalChecks.length +
            PROCESSING_QUESTIONS.length
        ) *
        100
    );

    /* ========================================================
       WORKSPACE UPDATE

       Always send a complete engine workspace.

       Never create a separate persistence system.
    ======================================================== */

    function update(patch) {

        if (locked) {
            return false;
        }

        setError("");

        const nextState =
            normalizeProcessingState({
                ...s,
                ...patch,
            });

        try {

            onChange(nextState);

            return true;

        } catch (updateError) {

            console.error(
                "[ComputerProcessingLab] Workspace update failed:",
                updateError
            );

            setError(
                "Unable to update the practical workspace."
            );

            return false;
        }
    }

    /* ========================================================
       NAVIGATION
    ======================================================== */

    function changeSection(section) {

        if (disabled) {

            setReviewSection(section);

            return;
        }

        update({
            activeSection: section,
        });
    }

    /* ========================================================
       POWER CONTROL
    ======================================================== */

    function handlePower() {

        if (locked) {
            return;
        }

        setShowFile(false);

        // --------------------------------------------
        // POWER ON OR RESTART
        // --------------------------------------------

        if (!s.poweredOn) {

            update({
                poweredOn: true,

                restarted:
                    s.shutdownCompleted
                        ? true
                        : s.restarted,
            });

            return;
        }

        // --------------------------------------------
        // GUIDED SHUTDOWN
        // --------------------------------------------

        if (!s.storageCompleted || !s.file) {

            setError(
                "Save your calculated result before shutting down the computer."
            );

            return;
        }

        // --------------------------------------------
        // CLEAR SIMULATED WORKING MEMORY
        //
        // Historical result remains in the workspace
        // as assessment evidence, not as live RAM.
        // --------------------------------------------

        update({
            poweredOn: false,

            memoryCleared: true,

            shutdownCompleted: true,

            restarted: false,

            retrieved: false,
        });
    }

    /* ========================================================
       INPUT CONTROL
    ======================================================== */

    function handleInputChange(field, value) {

        if (
            locked ||
            !s.poweredOn ||
            s.stage !== 0
        ) {
            return;
        }

        if (
            field !== "first" &&
            field !== "second"
        ) {
            return;
        }

        if (
            !/^-?\d*\.?\d*$/.test(value) ||
            value.length > 20
        ) {
            return;
        }

        update({
            [field]: value,
        });
    }

    /* ========================================================
       OPERATION CONTROL
    ======================================================== */

    function handleOperationChange(operation) {

        if (
            locked ||
            !s.poweredOn ||
            s.stage !== 0
        ) {
            return;
        }

        if (
            !Object.prototype.hasOwnProperty.call(
                OPERATION_LABELS,
                operation
            )
        ) {
            return;
        }

        update({
            operation,
        });
    }

    /* ========================================================
       VIRTUAL KEYBOARD CONTROL
    ======================================================== */

    function handleKey(key) {

        if (
            locked ||
            !s.poweredOn ||
            s.stage !== 0
        ) {
            return;
        }

        if (key === "enter") {

            if (activeInput === "first") {

                setActiveInput("second");

            } else {

                handleSendInput();

            }

            return;
        }

        if (
            Object.prototype.hasOwnProperty.call(
                OPERATION_LABELS,
                key
            )
        ) {

            handleOperationChange(key);

            return;
        }

        const currentValue =
            s[activeInput] || "";

        if (key === "clear") {

            handleInputChange(
                activeInput,
                ""
            );

            return;
        }

        if (key === "Backspace") {

            handleInputChange(
                activeInput,
                currentValue.slice(0, -1)
            );

            return;
        }

        if (key === "negative") {

            handleInputChange(
                activeInput,

                currentValue.startsWith("-")
                    ? currentValue.slice(1)
                    : `-${currentValue}`
            );

            return;
        }

        if (
            key === "." &&
            currentValue.includes(".")
        ) {
            return;
        }

        handleInputChange(
            activeInput,
            currentValue + key
        );
    }

    /* ========================================================
       SEND INPUT DATA TO MEMORY
    ======================================================== */

    function handleSendInput() {

        if (
            locked ||
            !s.poweredOn ||
            s.stage !== 0
        ) {
            return;
        }

        const result = calculate(
            s.first,
            s.second,
            s.operation
        );

        if (result === null) {

            setError(
                "Enter two valid numbers and select a valid operation. Division by zero is not allowed."
            );

            return;
        }

        if (!freePractice && (Number(s.first) !== challenge.first || Number(s.second) !== challenge.second || s.operation !== challenge.operation)) {
            setError(`For the guided experiment, enter ${challenge.first} ${challenge.operation} ${challenge.second}. Switch to Free practice to use other numbers.`);
            return;
        }
        update({
            stage: 1,

            inputCompleted: true,

            cpuStep: 0,

            result: null,

            file: null,

            processingCompleted: false,

            outputCompleted: false,

            storageCompleted: false,

            memoryCleared: false,

            shutdownCompleted: false,

            restarted: false,

            retrieved: false,
        });
    }

    /* ========================================================
       CPU INSTRUCTION CYCLE
    ======================================================== */

    function handleCpuStep() {

        if (
            locked ||
            !s.poweredOn ||
            s.stage !== 1 ||
            !s.inputCompleted
        ) {
            return;
        }

        // --------------------------------------------
        // FETCH
        // --------------------------------------------

        if (s.cpuStep === 0) {

            update({
                cpuStep: 1,
            });

            return;
        }

        // --------------------------------------------
        // DECODE
        // --------------------------------------------

        if (s.cpuStep === 1) {

            update({
                cpuStep: 2,
            });

            return;
        }

        // --------------------------------------------
        // EXECUTE
        // --------------------------------------------

        if (s.cpuStep === 2) {

            const result = calculate(
                s.first,
                s.second,
                s.operation
            );

            if (result === null) {

                setError(
                    "The CPU could not execute the instruction. Reset the experiment and try again."
                );

                return;
            }

            update({
                cpuStep: 3,

                result,

                stage: 2,

                processingCompleted: true,
            });
        }
    }

    /* ========================================================
       CONFIRM OUTPUT
    ======================================================== */

    function handleDisplayOutput() {

        if (
            locked ||
            !s.poweredOn ||
            s.stage !== 2 ||
            !s.processingCompleted ||
            s.result === null
        ) {
            return;
        }

        update({
            stage: 3,

            outputCompleted: true,
        });
    }

    /* ========================================================
       SAVE INFORMATION
    ======================================================== */

    function handleSaveFile() {

        if (
            locked ||
            !s.poweredOn ||
            s.stage !== 3 ||
            !s.outputCompleted ||
            s.result === null
        ) {
            return;
        }

        update({
            stage: 4,

            storageCompleted: true,

            file: {
                name: "result.txt",

                first: s.first,

                second: s.second,

                operation: s.operation,

                value: s.result,

                type: "text/plain",

                savedAt: new Date().toISOString(),
            },
        });
    }

    /* ========================================================
       RETRIEVE INFORMATION
    ======================================================== */

    function handleOpenFile() {

        if (
            !s.poweredOn ||
            !s.file
        ) {
            return;
        }

        setShowFile(true);

        if (
            !locked &&
            s.shutdownCompleted &&
            s.memoryCleared &&
            s.restarted
        ) {

            update({
                retrieved: true,
            });
        }
    }

    /* ========================================================
       ASSESSMENT ANSWER
    ======================================================== */

    function handleAnswer(
        questionId,
        answerId
    ) {

        if (
            locked ||
            !practicalReady
        ) {
            return;
        }

        const question =
            PROCESSING_QUESTIONS.find(
                item => item.id === questionId
            );

        if (
            !question ||
            !question.options.some(
                option => option.id === answerId
            )
        ) {
            return;
        }

        update({
            assessment: {
                ...s.assessment,

                [questionId]: answerId,
            },
        });
    }

    /* ========================================================
       RESET
    ======================================================== */

    function handleNewCalculation() {
        if (locked || !practicalReady) {
            return;
        }

        setShowFile(false);
        setSelectedComponent(null);
        setActiveInput("first");
        setError("");

        update({
            ...EMPTY_PROCESSING,
            poweredOn: true,
            activeSection: "practical",
            assessment: { ...s.assessment },
        });
    }

    function handleReset() {

        if (locked) {
            return;
        }

        setShowFile(false);

        setSelectedComponent(null);

        setActiveInput("first");

        setShowResetConfirmation(false);

        setError("");

        update({
            ...EMPTY_PROCESSING,

            assessment: {},
        });
    }

    /* ========================================================
       RENDER
    ======================================================== */

    return (
        <section className="cpl-lab fta3-lab">

            {freePractice && practicalReady && !locked && (
                <div className="cpl-fta-repeat">
                    <div>
                        <strong>Experiment completed</strong>
                        <span>
                            Practise again using different numbers
                            and operations.
                        </span>
                    </div>

                    <LabButton
                        variant="secondary"
                        onClick={handleNewCalculation}
                    >
                        <RotateCcw size={17} />
                        New calculation
                    </LabButton>
                </div>
            )}


            {/* ================================================
                HERO
            ================================================ */}

            <header className="fta3-header">
                <img src="/branding/logofirst.JPG" alt="First Tech Academy" />
                <div><small>FIRST TECH ACADEMY · FORM 1 / TERM 1 / LESSON 3</small>
                <h1>How a Computer Works</h1><p>Education. simplified. · {freePractice ? "Free practice" : "Guided experiment"}</p></div>
            </header>

            {/* ================================================
                CONNECTION WARNING
            ================================================ */}

            {!connected && (

                <div className="cpl-error" role="alert">

                    <AlertCircle size={21} />

                    <div>

                        <strong>
                            Workspace connection missing
                        </strong>

                        <p>
                            The shared laboratory controller
                            must provide an onChange callback.
                        </p>

                    </div>

                </div>

            )}

            {/* ================================================
                REVIEW MODE
            ================================================ */}

            {disabled && (

                <div className="cpl-review-notice">

                    <LockKeyhole size={19} />

                    <div>

                        <strong>Read-only laboratory</strong>

                        <p>
                            You can inspect components and
                            review your answers. Start a new
                            attempt to repeat the experiment.
                        </p>

                    </div>

                </div>

            )}

            {/* ================================================
                OVERALL PROGRESS
            ================================================ */}

            <div className="cpl-overall-progress">

                <div>

                    <span>
                        Laboratory progress
                    </span>

                    <strong>
                        {progress}%
                    </strong>

                </div>

                <div
                    className="cpl-progress-track"
                    role="progressbar"
                    aria-valuenow={progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Laboratory completion"
                >

                    <div
                        style={{
                            width: `${progress}%`,
                        }}
                    />

                </div>

                <span className="cpl-muted">
                    {practicalCompletedCount} of 7 practical
                    operations completed · {answeredCount} of 8
                    assessment questions answered
                </span>

            </div>

            {/* ================================================
                MAIN NAVIGATION
            ================================================ */}

            <div className="cpl-tabs">

                <button
                    type="button"
                    onClick={() =>
                        changeSection("practical")
                    }
                    className={
                        activeSection === "practical"
                            ? "cpl-tab-active"
                            : ""
                    }
                >

                    <Monitor size={19} />

                    Practical environment

                    {practicalReady && (
                        <CheckCircle2 size={16} />
                    )}

                </button>

                <button
                    type="button"
                    onClick={() =>
                        changeSection("assessment")
                    }
                    className={
                        activeSection === "assessment"
                            ? "cpl-tab-active"
                            : ""
                    }
                >

                    <GraduationCap size={19} />

                    Assessment

                    {!practicalReady &&
                        !disabled && (
                            <LockKeyhole size={15} />
                        )}

                    {ready && (
                        <CheckCircle2 size={16} />
                    )}

                </button>

            </div>

            {/* ================================================
                PRACTICAL ENVIRONMENT
            ================================================ */}

            {activeSection === "practical" && (

                <>

                    <PracticalProgress
                        state={s}
                        practicalReady={practicalReady}
                    />

                    <PracticalGuide
                        freePractice={freePractice}
                        state={s}
                        challenge={challenge}
                        practicalReady={practicalReady}
                    />

                    {error && (

                        <div
                            className="cpl-error"
                            role="alert"
                        >

                            <AlertCircle size={20} />

                            <span>{error}</span>

                            <button
                                type="button"
                                className="cpl-icon-button"
                                onClick={() => setError("")}
                                aria-label="Dismiss error"
                            >
                                <X size={17} />
                            </button>

                        </div>

                    )}

                    <div className="cpl-workstation">

                        <div className="cpl-workstation-header">

                            <div>

                                <span className="cpl-eyebrow">
                                    Live practical environment
                                </span>

                                <h2>
                                    Virtual computer workstation
                                </h2>

                            </div>

                            <StatusLight
                                active={s.poweredOn}
                            >
                                {s.poweredOn
                                    ? "Powered on"
                                    : "Powered off"}
                            </StatusLight>

                        </div>

                        <ProcessingHardwareScene state={s} onInspect={setSelectedComponent} onPower={handlePower} disabled={locked || (s.poweredOn && !s.storageCompleted)} />
                        <div className="cpl-workstation-grid" data-stage={s.stage}>

                            {/* ================================
                                DESKTOP WORKSPACE
                            ================================ */}

                            <div className="cpl-desktop">

                                <ComputerMonitor
                                    freePractice={freePractice}
                                    state={s}
                                    challenge={challenge}
                                    disabled={locked}
                                    activeInput={activeInput}
                                    setActiveInput={setActiveInput}
                                    onInputChange={handleInputChange}
                                    onOperationChange={handleOperationChange}
                                    onSendInput={handleSendInput}
                                    onDisplayOutput={handleDisplayOutput}
                                    onSaveFile={handleSaveFile}
                                    onOpenFile={handleOpenFile}
                                    showFile={showFile}
                                    onCloseFile={() =>
                                        setShowFile(false)
                                    }
                                    onInspect={setSelectedComponent}
                                />

                                <VirtualKeyboard
                                    state={s}
                                    disabled={locked}
                                    activeInput={activeInput}
                                    onSelectInput={setActiveInput}
                                    onKey={handleKey}
                                    onInspect={setSelectedComponent}
                                />

                                <div className="cpl-mouse-area">

                                    <Mouse size={29} />

                                    <span>
                                        Select the interactive
                                        controls to operate
                                        the computer.
                                    </span>

                                </div>

                            </div>

                            {/* ================================
                                SYSTEM UNIT
                            ================================ */}

                            <SystemUnit
                                state={s}
                                disabled={locked}
                                onPower={handlePower}
                                onCpuStep={handleCpuStep}
                                onInspect={setSelectedComponent}
                                onOpenFile={handleOpenFile}
                            />

                        </div>

                    </div>

                    {/* ========================================
                        DATA FLOW VISUALIZATION
                    ======================================== */}

                    <div className="cpl-panel">

                        <SectionHeading
                            icon={Activity}
                            title="Live computer operations cycle"
                            description="Observe how data moves through the computer."
                        />

                        <DataFlow state={s} />

                    </div>

                    {/* ========================================
                        LEARNING AND PRACTICAL EVIDENCE
                    ======================================== */}

                    <details className="fta3-details"><summary>Explore components and experiment evidence</summary><div className="cpl-learning-grid">

                        <EvidenceChecklist
                            state={s}
                        />

                        <div className="cpl-panel">

                            <SectionHeading
                                icon={BookOpen}
                                title="Explore computer components"
                                description="Select a component to learn about its role."
                            />

                            <div className="cpl-component-list">

                                {Object.entries(
                                    COMPONENTS
                                ).map(
                                    ([key, item]) => {
                                        const Icon = item.icon;

                                        return (
                                            <button
                                                key={key}
                                                type="button"
                                                onClick={() =>
                                                    setSelectedComponent(
                                                        key
                                                    )
                                                }
                                                className="cpl-component-list-item"
                                            >

                                                <div
                                                    className={
                                                        `cpl-component-icon cpl-color-${item.color}`
                                                    }
                                                >
                                                    <Icon size={21} />
                                                </div>

                                                <div>

                                                    <strong>
                                                        {item.name}
                                                    </strong>

                                                    <span>
                                                        {item.category}
                                                    </span>

                                                </div>

                                                <ChevronRight size={18} />

                                            </button>
                                        );
                                    }
                                )}

                            </div>

                        </div>

                    </div>

                    {/* ========================================
                        STORAGE EXPERIMENT RESULT
                    ======================================== */}

                    </details>
                    {s.shutdownCompleted && (

                        <div className="cpl-panel">

                            <SectionHeading
                                icon={Zap}
                                title="What happened when power was removed?"
                                description="Compare temporary memory with persistent storage."
                            />

                            <div className="cpl-memory-comparison">

                                <div>

                                    <Database size={28} />

                                    <h3>RAM</h3>

                                    <span className="cpl-comparison-status cpl-comparison-status--empty">
                                        Working data lost
                                    </span>

                                    <p>
                                        RAM needs power to
                                        retain its contents.
                                        The working data was
                                        cleared during shutdown.
                                    </p>

                                </div>

                                <div>

                                    <HardDrive size={28} />

                                    <h3>Storage</h3>

                                    <span className="cpl-comparison-status cpl-comparison-status--saved">
                                        File preserved
                                    </span>

                                    <p>
                                        Your saved result.txt
                                        remains available
                                        even after power
                                        is removed.
                                    </p>

                                </div>

                            </div>

                        </div>

                    )}

                    {/* ========================================
                        CONTINUE TO ASSESSMENT
                    ======================================== */}

                    <div className="cpl-continue-panel">

                        <div>

                            <h3>
                                {practicalReady
                                    ? "Excellent! Practical completed."
                                    : "Complete the computer experiment"}
                            </h3>

                            <p>
                                {practicalReady
                                    ? "Continue to the knowledge assessment to demonstrate your understanding."
                                    : "Finish all practical operations before continuing to the assessment."}
                            </p>

                        </div>

                        <LabButton
                            disabled={
                                !practicalReady &&
                                !disabled
                            }
                            onClick={() =>
                                changeSection(
                                    "assessment"
                                )
                            }
                        >

                            <GraduationCap size={19} />

                            Continue to assessment

                            <ArrowRight size={17} />

                        </LabButton>

                    </div>

                </>

            )}

            {/* ================================================
                ASSESSMENT
            ================================================ */}

            {activeSection === "assessment" && (

                <ProcessingAssessment
                    state={s}
                    disabled={locked}
                    practicalReady={practicalReady}
                    onAnswer={handleAnswer}
                    onBack={() =>
                        changeSection("practical")
                    }
                />

            )}

            {/* ================================================
                FOOTER
            ================================================ */}

            <div className="cpl-footer">

                <div>

                    <BookOpen size={18} />

                    <span>
                        Computer Operations Laboratory
                    </span>

                </div>

                {!disabled && (

                    <LabButton
                        variant="secondary"
                        disabled={locked}
                        onClick={() =>
                            setShowResetConfirmation(
                                true
                            )
                        }
                    >

                        <RotateCcw size={17} />

                        Reset experiment

                    </LabButton>

                )}

            </div>

            {/* ================================================
                COMPONENT INSPECTOR
            ================================================ */}

            {selectedComponent && (

                <div className="cpl-modal-backdrop">

                    <div
                        className="cpl-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Computer component information"
                    >

                        <ComponentInspector
                            component={selectedComponent}
                            onClose={() =>
                                setSelectedComponent(
                                    null
                                )
                            }
                        />

                    </div>

                </div>

            )}

            {/* ================================================
                RESET CONFIRMATION
            ================================================ */}

            {showResetConfirmation && (

                <div className="cpl-modal-backdrop">

                    <div
                        className="cpl-modal cpl-reset-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="cpl-reset-title"
                    >

                        <div className="cpl-reset-icon">
                            <RotateCcw size={29} />
                        </div>

                        <h3 id="cpl-reset-title">
                            Reset this experiment?
                        </h3>

                        <p>
                            Your current practical progress
                            and assessment answers will be
                            cleared. Previous submitted
                            attempts will not be affected.
                        </p>

                        <div className="cpl-modal-actions">

                            <LabButton
                                variant="secondary"
                                onClick={() =>
                                    setShowResetConfirmation(
                                        false
                                    )
                                }
                            >
                                Cancel
                            </LabButton>

                            <LabButton
                                variant="danger"
                                onClick={handleReset}
                            >
                                Reset experiment
                            </LabButton>

                        </div>

                    </div>

                </div>

            )}

        </section>
    );
}

export default function ComputerProcessingLab(props) {
    const [mode, setMode] = useState("guided");
    const [practice, setPractice] = useState(() => ({...EMPTY_PROCESSING, assessment: {}}));
    const free = mode === "free" && !props.disabled;
    return <div className="fta3-shell">
        {!props.disabled && <nav className="fta3-modes" aria-label="Laboratory mode">
            <button type="button" aria-pressed={!free} onClick={() => setMode("guided")}>Guided experiment <small>Official progress</small></button>
            <button type="button" aria-pressed={free} onClick={() => setMode("free")}>Free practice <small>Any numbers · not submitted</small></button>
            {free && <button type="button" onClick={() => setPractice({...EMPTY_PROCESSING, assessment: {}})}>New calculation</button>}
        </nav>}
        {free ? <ProcessingWorkspace key="free" {...props} freePractice state={practice} onChange={setPractice} /> : <ProcessingWorkspace key="guided" {...props} />}
    </div>;
}
