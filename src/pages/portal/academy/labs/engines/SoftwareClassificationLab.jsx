
import React, { useEffect, useRef, useState } from "react";
import {
    Monitor,
    Settings,
    ShieldCheck,
    Printer,
    FileText,
    Calculator,
    Globe,
    Database,
    Music,
    Power,
    CheckCircle2,
    Circle,
    ArrowRight,
    ArrowLeft,
    RotateCcw,
    Download,
    Play,
    Save,
    HardDrive,
    Cpu,
    Info,
    AlertTriangle,
    GraduationCap,
    Layers,
    Package,
    Check,
    Lock,
    Unlock,
} from "lucide-react";

import "./SoftwareClassificationLab.css";

// ============================================================
// SOFTWARE CATALOG
// ============================================================

const SOFTWARE = [
    {
        id: "operating_system",
        name: "Operating System",
        example: "AB Virtual OS",
        category: "system",
        icon: Monitor,
        color: "#38bdf8",
        description:
            "The operating system manages computer hardware, memory, files and applications.",
        purpose:
            "Provides an environment in which application software can run.",
    },
    {
        id: "device_driver",
        name: "Device Driver",
        example: "Printer Driver",
        category: "system",
        icon: Printer,
        color: "#a78bfa",
        description:
            "A device driver allows the operating system to communicate with a hardware device.",
        purpose:
            "Enables the computer to control devices such as printers and graphics cards.",
    },
    {
        id: "antivirus",
        name: "Antivirus",
        example: "AB Security",
        category: "system",
        icon: ShieldCheck,
        color: "#34d399",
        description:
            "Antivirus software detects, prevents and helps remove malicious software.",
        purpose:
            "Protects the computer and its files. It is commonly classified as utility software.",
    },
    {
        id: "word_processor",
        name: "Word Processor",
        example: "AB Writer",
        category: "application",
        icon: FileText,
        color: "#60a5fa",
        description:
            "A word processor is used to create, edit, format and save documents.",
        purpose:
            "Helps users write letters, assignments, reports and other documents.",
    },
    {
        id: "calculator",
        name: "Calculator",
        example: "AB Calculator",
        category: "application",
        icon: Calculator,
        color: "#fbbf24",
        description:
            "A calculator application performs mathematical calculations.",
        purpose:
            "Helps users solve arithmetic problems quickly.",
    },
    {
        id: "web_browser",
        name: "Web Browser",
        example: "AB Browser",
        category: "application",
        icon: Globe,
        color: "#22d3ee",
        description:
            "A web browser allows users to access and interact with websites.",
        purpose:
            "Provides access to online information and web applications.",
    },
    {
        id: "database",
        name: "Database Application",
        example: "AB Database",
        category: "application",
        icon: Database,
        color: "#f472b6",
        description:
            "Database software helps users organize, store and retrieve information.",
        purpose:
            "Manages records such as student information and inventory.",
    },
    {
        id: "media_player",
        name: "Media Player",
        example: "AB Media",
        category: "application",
        icon: Music,
        color: "#fb923c",
        description:
            "A media player plays audio and video files.",
        purpose:
            "Allows users to listen to music and watch videos.",
    },
];

const EXPLORE_IDS = [
    "operating_system",
    "device_driver",
    "antivirus",
    "word_processor",
    "calculator",
    "web_browser",
];

const APPLICATION_IDS = [
    "word_processor",
    "calculator",
    "web_browser",
];

const SECTIONS = [
    {
        id: "explore",
        title: "Explore Software",
        icon: Layers,
    },
    {
        id: "system",
        title: "System Software",
        icon: Settings,
    },
    {
        id: "applications",
        title: "Application Software",
        icon: Package,
    },
    {
        id: "classification",
        title: "Classification",
        icon: Database,
    },
    {
        id: "assessment",
        title: "Assessment",
        icon: GraduationCap,
    },
];

// ============================================================
// ASSESSMENT QUESTIONS
// Correct answers are graded on the backend.
// ============================================================

const QUESTIONS = [
    {
        id: "q1",
        question:
            "Which type of software manages computer hardware?",
        options: [
            { id: "a", text: "System software" },
            { id: "b", text: "Application software" },
            { id: "c", text: "Entertainment software" },
        ],
    },
    {
        id: "q2",
        question:
            "Which of the following is an example of application software?",
        options: [
            { id: "a", text: "Operating system" },
            { id: "b", text: "Word processor" },
            { id: "c", text: "Device driver" },
        ],
    },
    {
        id: "q3",
        question:
            "What is the main purpose of a device driver?",
        options: [
            { id: "a", text: "Create documents" },
            { id: "b", text: "Play music" },
            {
                id: "c",
                text: "Help the operating system communicate with hardware",
            },
        ],
    },
    {
        id: "q4",
        question:
            "Which software provides an environment for applications to run?",
        options: [
            { id: "a", text: "Operating system" },
            { id: "b", text: "Calculator" },
            { id: "c", text: "Word processor" },
        ],
    },
    {
        id: "q5",
        question:
            "Which software helps protect a computer from malware?",
        options: [
            { id: "a", text: "Media player" },
            { id: "b", text: "Antivirus software" },
            { id: "c", text: "Word processor" },
        ],
    },
    {
        id: "q6",
        question:
            "What is application software mainly designed to do?",
        options: [
            { id: "a", text: "Manufacture computer hardware" },
            { id: "b", text: "Supply electricity" },
            {
                id: "c",
                text: "Help users perform specific tasks",
            },
        ],
    },
    {
        id: "q7",
        question:
            "Which software would you use to prepare a school assignment?",
        options: [
            { id: "a", text: "Word processor" },
            { id: "b", text: "Printer driver" },
            { id: "c", text: "Operating system kernel" },
        ],
    },
    {
        id: "q8",
        question:
            "What is the relationship between system and application software?",
        options: [
            {
                id: "a",
                text: "Application software supplies electricity",
            },
            {
                id: "b",
                text: "System software supports the operation of application software",
            },
            {
                id: "c",
                text: "They are both physical computer components",
            },
        ],
    },
];

// ============================================================
// INITIAL WORKSPACE
// ============================================================

export const EMPTY_SOFTWARE = {
    activeSection: "explore",

    selectedSoftware: "operating_system",

    inspectedSoftware: [],

    system: {
        poweredOn: false,
        bootCompleted: false,
        bootedOnce: false,

        driverInstalled: false,
        printerConnected: false,
        printerTested: false,

        antivirusInstalled: true,
        scanCompleted: false,
        threatsDetected: 0,
        threatsRemoved: false,
    },

    applications: {
        installed: [],

        activeApp: "",

        document: {
            title: "",
            content: "",
            saved: null,
        },

        calculator: {
            expression: "",
            result: null,
            history: [],
        },

        browser: {
            address: "",
            visited: [],
        },
    },

    classification: {},

    answers: {},

    classificationIndex: 0,

    questionIndex: 0,
};

// ============================================================
// HELPERS
// ============================================================

function safeObject(value) {
    return value &&
        typeof value === "object" &&
        !Array.isArray(value)
        ? value
        : {};
}

function clone(value) {
    return JSON.parse(JSON.stringify(value));
}

function uniqueValues(values, allowed) {
    if (!Array.isArray(values)) return [];

    return [...new Set(values)].filter(
        (value) => allowed.includes(value)
    );
}

function clampIndex(value, length) {
    const index = Number(value);

    if (!Number.isInteger(index)) return 0;

    return Math.max(0, Math.min(length - 1, index));
}

function normalizeState(value) {
    const source = safeObject(value);

    const defaults = clone(EMPTY_SOFTWARE);

    const system = safeObject(source.system);

    const applications = safeObject(source.applications);

    return {
        ...defaults,
        ...source,

        activeSection: SECTIONS.some(
            (item) => item.id === source.activeSection
        )
            ? source.activeSection
            : "explore",

        selectedSoftware: SOFTWARE.some(
            (item) => item.id === source.selectedSoftware
        )
            ? source.selectedSoftware
            : "operating_system",

        inspectedSoftware: uniqueValues(
            source.inspectedSoftware,
            EXPLORE_IDS
        ),

        system: {
            ...defaults.system,
            ...system,
        },

        applications: {
            ...defaults.applications,
            ...applications,

            installed: uniqueValues(
                applications.installed,
                APPLICATION_IDS
            ),

            document: {
                ...defaults.applications.document,
                ...safeObject(applications.document),
            },

            calculator: {
                ...defaults.applications.calculator,
                ...safeObject(applications.calculator),

                history: Array.isArray(
                    applications.calculator?.history
                )
                    ? applications.calculator.history.slice(-20)
                    : [],
            },

            browser: {
                ...defaults.applications.browser,
                ...safeObject(applications.browser),

                visited: Array.isArray(
                    applications.browser?.visited
                )
                    ? applications.browser.visited.slice(-20)
                    : [],
            },
        },

        classification: safeObject(source.classification),

        answers: safeObject(source.answers),

        classificationIndex: clampIndex(
            source.classificationIndex,
            SOFTWARE.length
        ),

        questionIndex: clampIndex(
            source.questionIndex,
            QUESTIONS.length
        ),
    };
}

function hasSavedDocument(state) {
    const saved = state.applications.document.saved;

    return Boolean(
        saved &&
        typeof saved.title === "string" &&
        saved.title.trim().length >= 3 &&
        typeof saved.content === "string" &&
        saved.content.trim().length >= 20
    );
}

function hasCompletedCalculation(state) {
    return state.applications.calculator.history.some(
        (item) =>
            item.expression === "25+15" &&
            item.result === 40
    );
}

function hasVisitedWebsite(state) {
    return state.applications.browser.visited.includes(
        "https://academy.local"
    );
}

function systemReady(state) {
    return (
        state.system.poweredOn === true &&
        state.system.bootCompleted === true
    );
}

function getTasks(state) {
    return [
        ...EXPLORE_IDS.map((id) => ({
            id: `inspect-${id}`,
            title: `Inspect ${SOFTWARE.find((item) => item.id === id)?.name
                }`,
            done: state.inspectedSoftware.includes(id),
        })),

        {
            id: "boot",
            title: "Boot the operating system",
            done: state.system.bootedOnce === true,
        },
        {
            id: "driver",
            title: "Install the printer driver",
            done: state.system.driverInstalled === true,
        },
        {
            id: "printer",
            title: "Print a test page",
            done:
                state.system.driverInstalled === true &&
                state.system.printerConnected === true &&
                state.system.printerTested === true,
        },
        {
            id: "security",
            title: "Complete a security scan",
            done: state.system.scanCompleted === true,
        },
        {
            id: "remove-threats",
            title: "Remove detected threats",
            done: state.system.threatsRemoved === true,
        },

        ...APPLICATION_IDS.map((id) => ({
            id: `install-${id}`,
            title: `Install ${SOFTWARE.find((item) => item.id === id)?.name
                }`,
            done: state.applications.installed.includes(id),
        })),

        {
            id: "document",
            title: "Create and save a document",
            done: hasSavedDocument(state),
        },
        {
            id: "calculator",
            title: "Calculate 25 + 15",
            done: hasCompletedCalculation(state),
        },
        {
            id: "browser",
            title: "Visit the Academy website",
            done: hasVisitedWebsite(state),
        },

        ...SOFTWARE.map((item) => ({
            id: `classify-${item.id}`,
            title: `Classify ${item.name}`,
            done: ["system", "application"].includes(
                state.classification[item.id]
            ),
        })),

        ...QUESTIONS.map((question, index) => ({
            id: question.id,
            title: `Answer question ${index + 1}`,
            done: question.options.some(
                (option) =>
                    option.id === state.answers[question.id]
            ),
        })),
    ];
}

// ============================================================
// REGISTRY READINESS FUNCTION
// ============================================================

export function softwareReady(value) {
    const state = normalizeState(value);

    return (
        systemReady(state) &&
        getTasks(state).every((task) => task.done)
    );
}

// ============================================================
// WORKSPACE STATE MANAGEMENT
// Protects local updates from stale autosave responses.
// ============================================================

function useSoftwareWorkspace(state, onChange, disabled) {
    const [workspace, setWorkspace] = useState(() =>
        normalizeState(state)
    );

    const workspaceRef = useRef(workspace);

    const pendingSnapshots = useRef([]);

    const lastIncoming = useRef(
        JSON.stringify(normalizeState(state))
    );

    useEffect(() => {
        const incoming = normalizeState(state);

        const snapshot = JSON.stringify(incoming);

        const current = JSON.stringify(workspaceRef.current);

        if (snapshot === current) {
            pendingSnapshots.current = [];
            lastIncoming.current = snapshot;
            return;
        }

        if (
            !disabled &&
            pendingSnapshots.current.length > 0 &&
            (
                snapshot === lastIncoming.current ||
                pendingSnapshots.current.includes(snapshot)
            )
        ) {
            lastIncoming.current = snapshot;
            return;
        }

        lastIncoming.current = snapshot;
        pendingSnapshots.current = [];

        workspaceRef.current = incoming;

        setWorkspace(incoming);
    }, [state, disabled]);

    function commit(updater) {
        if (disabled) return false;

        const previous = workspaceRef.current;

        const next = normalizeState(
            typeof updater === "function"
                ? updater(previous)
                : updater
        );

        const snapshot = JSON.stringify(next);

        if (snapshot === JSON.stringify(previous)) {
            return true;
        }

        workspaceRef.current = next;

        setWorkspace(next);

        pendingSnapshots.current = [
            ...pendingSnapshots.current,
            snapshot,
        ].slice(-30);

        try {
            const accepted = onChange?.(next);

            if (accepted === false) {
                throw new Error("Workspace update rejected");
            }

            return true;
        } catch (error) {
            workspaceRef.current = previous;

            setWorkspace(previous);

            pendingSnapshots.current =
                pendingSnapshots.current.filter(
                    (item) => item !== snapshot
                );

            return false;
        }
    }

    return {
        workspace,
        commit,
    };
}

// ============================================================
// SHARED UI
// ============================================================

function Status({ done, children }) {
    return (
        <div className={`sc-status ${done ? "done" : ""}`}>
            {done ? (
                <CheckCircle2 size={17} />
            ) : (
                <Circle size={17} />
            )}

            <span>{children}</span>
        </div>
    );
}

function ActionButton({
    children,
    onClick,
    disabled,
    icon: Icon,
    secondary = false,
}) {
    return (
        <button
            type="button"
            className={`sc-button ${secondary ? "secondary" : ""
                }`}
            onClick={onClick}
            disabled={disabled}
        >
            {Icon && <Icon size={17} />}

            {children}
        </button>
    );
}

function SectionHeading({ title, description }) {
    return (
        <div className="sc-section-heading">
            <h2>{title}</h2>

            <p>{description}</p>
        </div>
    );
}

function InformationBox({ children }) {
    return (
        <div className="sc-information">
            <Info size={19} />

            <div>{children}</div>
        </div>
    );
}

// ============================================================
// ACTIVITY 1: EXPLORE SOFTWARE
// ============================================================

function ExploreSoftware({
    state,
    commit,
    disabled,
    selectedId,
    onSelect,
    notify,
}) {
    const selected =
        SOFTWARE.find((item) => item.id === selectedId) ||
        SOFTWARE[0];

    const SelectedIcon = selected.icon;

    const inspected = state.inspectedSoftware.includes(
        selected.id
    );

    function markInspected() {
        const success = commit((previous) => ({
            ...previous,

            inspectedSoftware: [
                ...new Set([
                    ...previous.inspectedSoftware,
                    selected.id,
                ]),
            ],
        }));

        if (success) {
            notify(`${selected.name} inspected.`);
        }
    }

    return (
        <section className="sc-section">
            <SectionHeading
                title="Activity 1: Explore Software"
                description="Select each software program to learn its purpose and category."
            />

            <div className="sc-explore-layout">
                <div className="sc-software-grid">
                    {SOFTWARE.filter((item) =>
                        EXPLORE_IDS.includes(item.id)
                    ).map((item) => {
                        const Icon = item.icon;

                        const completed =
                            state.inspectedSoftware.includes(
                                item.id
                            );

                        return (
                            <button
                                type="button"
                                key={item.id}
                                className={`sc-software-card ${selectedId === item.id
                                        ? "selected"
                                        : ""
                                    }`}
                                onClick={() => onSelect(item.id)}
                                style={{
                                    "--software-color":
                                        item.color,
                                }}
                            >
                                <div className="sc-software-icon">
                                    <Icon size={34} />
                                </div>

                                <strong>{item.name}</strong>

                                <small>{item.example}</small>

                                <span
                                    className={`sc-mini-status ${completed ? "done" : ""
                                        }`}
                                >
                                    {completed
                                        ? "Inspected"
                                        : "Explore"}
                                </span>
                            </button>
                        );
                    })}
                </div>

                <div className="sc-inspection-panel">
                    <div
                        className="sc-large-icon"
                        style={{
                            color: selected.color,
                            background: `${selected.color}18`,
                        }}
                    >
                        <SelectedIcon size={48} />
                    </div>

                    <h3>{selected.name}</h3>

                    <span className="sc-category">
                        {selected.category === "system"
                            ? "System software"
                            : "Application software"}
                    </span>

                    <p>{selected.description}</p>

                    <h4>Purpose</h4>

                    <p>{selected.purpose}</p>

                    <InformationBox>
                        Example: {selected.example}
                    </InformationBox>

                    <ActionButton
                        icon={CheckCircle2}
                        disabled={disabled || inspected}
                        onClick={markInspected}
                    >
                        {inspected
                            ? "Inspection completed"
                            : "Mark as inspected"}
                    </ActionButton>
                </div>
            </div>
        </section>
    );
}

// ============================================================
// ACTIVITY 2: SYSTEM SOFTWARE
// ============================================================

function SystemSoftware({
    state,
    commit,
    disabled,
    notify,
}) {
    const system = state.system;

    const ready = systemReady(state);

    function updateSystem(changes, message) {
        const success = commit((previous) => ({
            ...previous,

            system: {
                ...previous.system,
                ...changes,
            },
        }));

        if (success && message) {
            notify(message);
        }
    }

    function togglePower() {
        if (disabled) return;

        if (system.poweredOn) {
            commit((previous) => ({
                ...previous,

                system: {
                    ...previous.system,
                    poweredOn: false,
                    bootCompleted: false,
                },

                applications: {
                    ...previous.applications,
                    activeApp: "",
                },
            }));

            notify("Computer shut down.");
        } else {
            updateSystem(
                {
                    poweredOn: true,
                    bootCompleted: false,
                },
                "Computer powered on. Start the operating system."
            );
        }
    }

    function bootSystem() {
        if (!system.poweredOn || disabled) return;

        updateSystem(
            {
                bootCompleted: true,
                bootedOnce: true,
            },
            "Operating system started successfully."
        );
    }

    return (
        <section className="sc-section">
            <SectionHeading
                title="Activity 2: System Software"
                description="Start the computer and discover how system software manages hardware and security."
            />

            <div className="sc-system-layout">
                <div className="sc-monitor">
                    <div className="sc-monitor-screen">
                        {!system.poweredOn ? (
                            <div className="sc-screen-off">
                                <Power size={50} />

                                <h3>Computer is off</h3>

                                <p>Press the power button.</p>
                            </div>
                        ) : !system.bootCompleted ? (
                            <div className="sc-boot-screen">
                                <Cpu size={50} />

                                <h3>AB Virtual OS</h3>

                                <p>Hardware initialized</p>

                                <p>Operating system waiting</p>

                                <ActionButton
                                    icon={Play}
                                    disabled={disabled}
                                    onClick={bootSystem}
                                >
                                    Boot operating system
                                </ActionButton>
                            </div>
                        ) : (
                            <div className="sc-desktop-screen">
                                <div className="sc-desktop-header">
                                    <Monitor size={20} />

                                    AB Virtual OS

                                    <span className="sc-online">
                                        Online
                                    </span>
                                </div>

                                <div className="sc-desktop-icons">
                                    <div>
                                        <Settings size={35} />
                                        <span>System</span>
                                    </div>

                                    <div>
                                        <HardDrive size={35} />
                                        <span>Files</span>
                                    </div>

                                    <div>
                                        <ShieldCheck size={35} />
                                        <span>Security</span>
                                    </div>

                                    <div>
                                        <Printer size={35} />
                                        <span>Devices</span>
                                    </div>
                                </div>

                                <div className="sc-desktop-footer">
                                    <CheckCircle2 size={17} />

                                    Operating system running
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="sc-monitor-controls">
                        <span
                            className={`sc-power-light ${system.poweredOn ? "on" : ""
                                }`}
                        />

                        <span>AB Computer</span>

                        <ActionButton
                            icon={Power}
                            secondary
                            disabled={disabled}
                            onClick={togglePower}
                        >
                            {system.poweredOn
                                ? "Shut down"
                                : "Power on"}
                        </ActionButton>
                    </div>
                </div>

                <div className="sc-system-details">
                    <h3>Operating System</h3>

                    <p>
                        The operating system coordinates hardware,
                        memory, storage and running programs.
                    </p>

                    <Status done={system.poweredOn}>
                        Computer powered on
                    </Status>

                    <Status done={system.bootCompleted}>
                        Operating system loaded
                    </Status>

                    <Status done={system.bootedOnce}>
                        Startup activity completed
                    </Status>

                    <InformationBox>
                        Application software requires a suitable
                        operating environment to run.
                    </InformationBox>
                </div>
            </div>

            <div className="sc-two-columns">
                <div className="sc-panel">
                    <div className="sc-panel-heading">
                        <Printer size={27} />

                        <div>
                            <h3>Printer Driver</h3>

                            <small>Hardware communication</small>
                        </div>
                    </div>

                    <div className="sc-printer-visual">
                        <div className="sc-printer-paper">
                            AB TEST PAGE
                        </div>

                        <Printer size={90} />

                        <span
                            className={`sc-mini-status ${system.printerTested
                                    ? "done"
                                    : ""
                                }`}
                        >
                            {system.printerTested
                                ? "Test page printed"
                                : system.driverInstalled
                                    ? "Driver installed"
                                    : "Driver required"}
                        </span>
                    </div>

                    <Status done={system.printerConnected}>
                        Printer connected
                    </Status>

                    <Status done={system.driverInstalled}>
                        Driver installed
                    </Status>

                    <Status done={system.printerTested}>
                        Test page printed
                    </Status>

                    <div className="sc-action-stack">
                        <ActionButton
                            icon={Unlock}
                            disabled={
                                disabled ||
                                !ready ||
                                system.printerConnected
                            }
                            onClick={() =>
                                updateSystem(
                                    { printerConnected: true },
                                    "Printer connected."
                                )
                            }
                        >
                            Connect printer
                        </ActionButton>

                        <ActionButton
                            icon={Download}
                            disabled={
                                disabled ||
                                !ready ||
                                !system.printerConnected ||
                                system.driverInstalled
                            }
                            onClick={() =>
                                updateSystem(
                                    { driverInstalled: true },
                                    "Printer driver installed."
                                )
                            }
                        >
                            Install printer driver
                        </ActionButton>

                        <ActionButton
                            icon={Printer}
                            disabled={
                                disabled ||
                                !ready ||
                                !system.printerConnected ||
                                !system.driverInstalled ||
                                system.printerTested
                            }
                            onClick={() =>
                                updateSystem(
                                    { printerTested: true },
                                    "Test page printed successfully."
                                )
                            }
                        >
                            Print test page
                        </ActionButton>
                    </div>
                </div>

                <div className="sc-panel">
                    <div className="sc-panel-heading">
                        <ShieldCheck size={27} />

                        <div>
                            <h3>AB Security</h3>

                            <small>System utility software</small>
                        </div>
                    </div>

                    <div className="sc-security-visual">
                        <ShieldCheck size={75} />

                        <h3>
                            {system.threatsRemoved
                                ? "Computer protected"
                                : system.scanCompleted
                                    ? "Scan completed"
                                    : "Ready to scan"}
                        </h3>

                        <p>
                            {system.threatsRemoved
                                ? "No remaining simulated threats"
                                : system.scanCompleted
                                    ? `${system.threatsDetected} simulated threats detected`
                                    : "Scan the computer for threats"}
                        </p>
                    </div>

                    <Status done={system.scanCompleted}>
                        Security scan completed
                    </Status>

                    <Status done={system.threatsRemoved}>
                        Threats removed
                    </Status>

                    <div className="sc-action-stack">
                        <ActionButton
                            icon={Play}
                            disabled={
                                disabled ||
                                !ready ||
                                system.scanCompleted
                            }
                            onClick={() =>
                                updateSystem(
                                    {
                                        scanCompleted: true,
                                        threatsDetected: 2,
                                        threatsRemoved: false,
                                    },
                                    "Scan complete. Two simulated threats detected."
                                )
                            }
                        >
                            Run security scan
                        </ActionButton>

                        <ActionButton
                            icon={ShieldCheck}
                            disabled={
                                disabled ||
                                !ready ||
                                !system.scanCompleted ||
                                system.threatsRemoved
                            }
                            onClick={() =>
                                updateSystem(
                                    {
                                        threatsRemoved: true,
                                    },
                                    "All simulated threats removed."
                                )
                            }
                        >
                            Remove threats
                        </ActionButton>
                    </div>
                </div>
            </div>

            {!ready && (
                <InformationBox>
                    Start the operating system before installing
                    drivers or running security utilities.
                </InformationBox>
            )}
        </section>
    );
}

// ============================================================
// WORD PROCESSOR
// ============================================================

function WordProcessor({
    state,
    updateApplications,
    disabled,
    notify,
}) {
    const document = state.applications.document;

    const valid =
        typeof document.title === "string" &&
        document.title.trim().length >= 3 &&
        typeof document.content === "string" &&
        document.content.trim().length >= 20;

    function updateDocument(changes) {
        updateApplications((applications) => ({
            ...applications,

            document: {
                ...applications.document,
                ...changes,
            },
        }));
    }

    function saveDocument() {
        if (!valid || disabled) return;

        const success = updateApplications(
            (applications) => ({
                ...applications,

                document: {
                    ...applications.document,

                    saved: {
                        title:
                            applications.document.title.trim(),

                        content:
                            applications.document.content.trim(),

                        filename: "my-software-assignment.txt",
                    },
                },
            })
        );

        if (success) {
            notify("Document saved successfully.");
        }
    }

    return (
        <div className="sc-app-window">
            <div className="sc-app-titlebar">
                <FileText size={20} />

                AB Writer
            </div>

            <div className="sc-app-body">
                <InformationBox>
                    Create a document explaining the difference
                    between system software and application
                    software. Enter a title and at least 20
                    characters of content.
                </InformationBox>

                <label className="sc-field">
                    Document title

                    <input
                        value={document.title}
                        maxLength={100}
                        disabled={disabled}
                        placeholder="My Software Assignment"
                        onChange={(event) =>
                            updateDocument({
                                title: event.target.value,
                            })
                        }
                    />
                </label>

                <label className="sc-field">
                    Document content

                    <textarea
                        value={document.content}
                        maxLength={2000}
                        rows={8}
                        disabled={disabled}
                        placeholder="System software manages the computer..."
                        onChange={(event) =>
                            updateDocument({
                                content: event.target.value,
                            })
                        }
                    />
                </label>

                <div className="sc-document-footer">
                    <small>
                        {String(document.content || "").length}
                        {" / 2000 characters"}
                    </small>

                    <ActionButton
                        icon={Save}
                        disabled={disabled || !valid}
                        onClick={saveDocument}
                    >
                        Save document
                    </ActionButton>
                </div>

                {document.saved && (
                    <div className="sc-success-message">
                        <CheckCircle2 size={18} />

                        Saved: {document.saved.filename}
                    </div>
                )}
            </div>
        </div>
    );
}

// ============================================================
// SAFE CALCULATOR
// No eval() or Function().
// ============================================================

function calculateExpression(expression) {
    const match = String(expression).match(
        /^(-?\d+(?:\.\d+)?)([+\-*/])(-?\d+(?:\.\d+)?)$/
    );

    if (!match) return null;

    const first = Number(match[1]);

    const operator = match[2];

    const second = Number(match[3]);

    let result;

    switch (operator) {
        case "+":
            result = first + second;
            break;

        case "-":
            result = first - second;
            break;

        case "*":
            result = first * second;
            break;

        case "/":
            if (second === 0) return null;

            result = first / second;
            break;

        default:
            return null;
    }

    return Number.isFinite(result) ? result : null;
}

function CalculatorApplication({
    state,
    updateApplications,
    disabled,
    notify,
}) {
    const calculator = state.applications.calculator;

    const keys = [
        "7", "8", "9", "/",
        "4", "5", "6", "*",
        "1", "2", "3", "-",
        "0", ".", "=", "+",
    ];

    function updateCalculator(changes) {
        updateApplications((applications) => ({
            ...applications,

            calculator: {
                ...applications.calculator,
                ...changes,
            },
        }));
    }

    function handleKey(key) {
        if (disabled) return;

        if (key === "=") {
            const expression = String(
                calculator.expression || ""
            );

            const result = calculateExpression(expression);

            if (result === null) {
                notify("Enter a valid calculation.");
                return;
            }

            updateApplications((applications) => ({
                ...applications,

                calculator: {
                    ...applications.calculator,

                    result,

                    history: [
                        ...applications.calculator.history,
                        {
                            expression,
                            result,
                        },
                    ].slice(-20),
                },
            }));

            notify(`Calculation completed: ${result}`);

            return;
        }

        updateCalculator({
            expression:
                `${calculator.expression || ""}${key}`.slice(
                    0,
                    30
                ),

            result: null,
        });
    }

    return (
        <div className="sc-app-window">
            <div className="sc-app-titlebar">
                <Calculator size={20} />

                AB Calculator
            </div>

            <div className="sc-app-body">
                <InformationBox>
                    Use the calculator to solve 25 + 15.
                </InformationBox>

                <div className="sc-calculator">
                    <div className="sc-calculator-display">
                        <small>
                            {calculator.expression || "0"}
                        </small>

                        <strong>
                            {calculator.result ?? "0"}
                        </strong>
                    </div>

                    <button
                        type="button"
                        className="sc-calculator-clear"
                        disabled={disabled}
                        onClick={() =>
                            updateCalculator({
                                expression: "",
                                result: null,
                            })
                        }
                    >
                        Clear
                    </button>

                    <div className="sc-calculator-keys">
                        {keys.map((key) => (
                            <button
                                type="button"
                                key={key}
                                disabled={disabled}
                                className={
                                    key === "="
                                        ? "equals"
                                        : "+-*/".includes(key)
                                            ? "operator"
                                            : ""
                                }
                                onClick={() => handleKey(key)}
                            >
                                {key === "*"
                                    ? "×"
                                    : key === "/"
                                        ? "÷"
                                        : key}
                            </button>
                        ))}
                    </div>
                </div>

                <Status
                    done={hasCompletedCalculation(state)}
                >
                    Required calculation: 25 + 15 = 40
                </Status>

                <div className="sc-calculation-history">
                    <h4>Calculation history</h4>

                    {calculator.history.length === 0 ? (
                        <p>No calculations yet.</p>
                    ) : (
                        calculator.history
                            .slice()
                            .reverse()
                            .map((item, index) => (
                                <div key={index}>
                                    <span>
                                        {item.expression}
                                    </span>

                                    <strong>
                                        = {item.result}
                                    </strong>
                                </div>
                            ))
                    )}
                </div>
            </div>
        </div>
    );
}

// ============================================================
// SIMULATED WEB BROWSER
// ============================================================

function BrowserApplication({
    state,
    updateApplications,
    disabled,
    notify,
}) {
    const browser = state.applications.browser;

    const [page, setPage] = useState(
        browser.visited.includes("https://academy.local")
            ? "academy"
            : "home"
    );

    function navigate() {
        if (disabled) return;

        const address = String(browser.address || "")
            .trim()
            .toLowerCase()
            .replace(/\/+$/, "");

        if (
            address !== "academy.local" &&
            address !== "https://academy.local"
        ) {
            setPage("not-found");

            notify(
                "This simulated browser supports academy.local."
            );

            return;
        }

        const success = updateApplications(
            (applications) => ({
                ...applications,

                browser: {
                    ...applications.browser,

                    address: "https://academy.local",

                    visited: [
                        ...new Set([
                            ...applications.browser.visited,
                            "https://academy.local",
                        ]),
                    ],
                },
            })
        );

        if (success) {
            setPage("academy");

            notify("Academy website opened.");
        }
    }

    return (
        <div className="sc-app-window">
            <div className="sc-app-titlebar">
                <Globe size={20} />

                AB Browser
            </div>

            <div className="sc-browser-toolbar">
                <Lock size={16} />

                <input
                    value={browser.address}
                    disabled={disabled}
                    placeholder="academy.local"
                    maxLength={200}
                    onChange={(event) =>
                        updateApplications(
                            (applications) => ({
                                ...applications,

                                browser: {
                                    ...applications.browser,

                                    address:
                                        event.target.value,
                                },
                            })
                        )
                    }
                    onKeyDown={(event) => {
                        if (event.key === "Enter") {
                            navigate();
                        }
                    }}
                />

                <ActionButton
                    icon={ArrowRight}
                    disabled={disabled}
                    onClick={navigate}
                >
                    Go
                </ActionButton>
            </div>

            <div className="sc-browser-page">
                {page === "academy" ? (
                    <>
                        <GraduationCap size={65} />

                        <h2>AB Tech Bridge Academy</h2>

                        <p>
                            Welcome to the virtual learning
                            environment.
                        </p>

                        <div className="sc-browser-banner">
                            <strong>Computer Studies</strong>

                            <p>
                                System software manages the
                                computer. Application software
                                helps you perform specific tasks.
                            </p>
                        </div>
                    </>
                ) : page === "not-found" ? (
                    <>
                        <AlertTriangle size={48} />

                        <h3>Page unavailable</h3>

                        <p>
                            Enter academy.local to visit the
                            simulated Academy website.
                        </p>
                    </>
                ) : (
                    <>
                        <Globe size={60} />

                        <h3>Welcome to AB Browser</h3>

                        <p>
                            Enter academy.local in the address
                            bar and select Go.
                        </p>
                    </>
                )}
            </div>

            <div className="sc-app-body">
                <Status done={hasVisitedWebsite(state)}>
                    Academy website visited
                </Status>
            </div>
        </div>
    );
}

// ============================================================
// ACTIVITY 3: APPLICATION SOFTWARE
// ============================================================

function ApplicationSoftware({
    state,
    commit,
    disabled,
    notify,
}) {
    const applications = state.applications;

    const ready = systemReady(state);

    const [reviewApp, setReviewApp] = useState(
        applications.activeApp || "word_processor"
    );

    const activeApp = disabled
        ? reviewApp
        : applications.activeApp;

    function updateApplications(updater) {
        if (!ready || disabled) return false;

        return commit((previous) => ({
            ...previous,

            applications: updater(previous.applications),
        }));
    }

    function installApplication(id) {
        const success = updateApplications(
            (previous) => ({
                ...previous,

                installed: [
                    ...new Set([...previous.installed, id]),
                ],
            })
        );

        if (success) {
            notify("Application installed successfully.");
        }
    }

    function openApplication(id) {
        if (disabled) {
            setReviewApp(id);
            return;
        }

        if (!ready || !applications.installed.includes(id)) {
            return;
        }

        updateApplications((previous) => ({
            ...previous,
            activeApp: id,
        }));
    }

    const applicationProps = {
        state,
        updateApplications,
        disabled: disabled || !ready,
        notify,
    };

    return (
        <section className="sc-section">
            <SectionHeading
                title="Activity 3: Application Software"
                description="Install applications and use them to perform real tasks inside the simulated computer."
            />

            {!ready && (
                <InformationBox>
                    The operating system is not running. Return
                    to Activity 2 and boot the computer before
                    using applications.
                </InformationBox>
            )}

            <div className="sc-application-store">
                {SOFTWARE.filter((item) =>
                    APPLICATION_IDS.includes(item.id)
                ).map((item) => {
                    const Icon = item.icon;

                    const installed =
                        applications.installed.includes(item.id);

                    return (
                        <div
                            key={item.id}
                            className={`sc-store-card ${activeApp === item.id
                                    ? "active"
                                    : ""
                                }`}
                        >
                            <div
                                className="sc-store-icon"
                                style={{ color: item.color }}
                            >
                                <Icon size={36} />
                            </div>

                            <h3>{item.example}</h3>

                            <p>{item.name}</p>

                            <span
                                className={`sc-mini-status ${installed ? "done" : ""
                                    }`}
                            >
                                {installed
                                    ? "Installed"
                                    : "Not installed"}
                            </span>

                            {installed ? (
                                <ActionButton
                                    icon={Play}
                                    disabled={
                                        !disabled && !ready
                                    }
                                    onClick={() =>
                                        openApplication(item.id)
                                    }
                                >
                                    Open
                                </ActionButton>
                            ) : (
                                <ActionButton
                                    icon={Download}
                                    disabled={
                                        disabled || !ready
                                    }
                                    onClick={() =>
                                        installApplication(
                                            item.id
                                        )
                                    }
                                >
                                    Install
                                </ActionButton>
                            )}
                        </div>
                    );
                })}
            </div>

            {(ready || disabled) &&
                applications.installed.includes(activeApp) ? (
                <>
                    {activeApp === "word_processor" && (
                        <WordProcessor
                            {...applicationProps}
                        />
                    )}

                    {activeApp === "calculator" && (
                        <CalculatorApplication
                            {...applicationProps}
                        />
                    )}

                    {activeApp === "web_browser" && (
                        <BrowserApplication
                            {...applicationProps}
                        />
                    )}
                </>
            ) : (
                <div className="sc-empty-app">
                    <Package size={45} />

                    <h3>No application open</h3>

                    <p>
                        Install an application and select Open
                        to begin.
                    </p>
                </div>
            )}

            <div className="sc-panel">
                <h3>Application tasks</h3>

                <Status
                    done={applications.installed.includes(
                        "word_processor"
                    )}
                >
                    Word processor installed
                </Status>

                <Status
                    done={applications.installed.includes(
                        "calculator"
                    )}
                >
                    Calculator installed
                </Status>

                <Status
                    done={applications.installed.includes(
                        "web_browser"
                    )}
                >
                    Web browser installed
                </Status>

                <Status done={hasSavedDocument(state)}>
                    Document created and saved
                </Status>

                <Status done={hasCompletedCalculation(state)}>
                    Required calculation completed
                </Status>

                <Status done={hasVisitedWebsite(state)}>
                    Academy website visited
                </Status>
            </div>
        </section>
    );
}

// ============================================================
// ACTIVITY 4: SOFTWARE CLASSIFICATION
// ============================================================

function SoftwareClassification({
    state,
    commit,
    disabled,
}) {
    const [reviewIndex, setReviewIndex] = useState(0);

    const index = disabled
        ? reviewIndex
        : state.classificationIndex;

    const software = SOFTWARE[index];

    const Icon = software.icon;

    const selected = state.classification[software.id];

    const answered = SOFTWARE.filter((item) =>
        ["system", "application"].includes(
            state.classification[item.id]
        )
    ).length;

    function changeIndex(nextIndex) {
        const next = clampIndex(
            nextIndex,
            SOFTWARE.length
        );

        if (disabled) {
            setReviewIndex(next);
            return;
        }

        commit((previous) => ({
            ...previous,
            classificationIndex: next,
        }));
    }

    function classify(category) {
        if (disabled) return;

        commit((previous) => ({
            ...previous,

            classification: {
                ...previous.classification,

                [software.id]: category,
            },
        }));
    }

    return (
        <section className="sc-section">
            <SectionHeading
                title="Activity 4: Classify Software"
                description="Decide whether each software program is system software or application software."
            />

            <div className="sc-question-progress">
                <span>
                    Software {index + 1} of {SOFTWARE.length}
                </span>

                <strong>
                    {answered}/{SOFTWARE.length} classified
                </strong>
            </div>

            <div className="sc-question-card">
                <div
                    className="sc-large-icon"
                    style={{
                        color: software.color,
                        background: `${software.color}18`,
                    }}
                >
                    <Icon size={50} />
                </div>

                <h2>{software.name}</h2>

                <p>{software.description}</p>

                <h3>Which category does it belong to?</h3>

                <div className="sc-classification-options">
                    <button
                        type="button"
                        disabled={disabled}
                        className={
                            selected === "system"
                                ? "selected"
                                : ""
                        }
                        onClick={() => classify("system")}
                    >
                        <Settings size={34} />

                        <strong>System Software</strong>

                        <small>
                            Manages and supports the computer
                        </small>

                        {selected === "system" && (
                            <CheckCircle2 size={20} />
                        )}
                    </button>

                    <button
                        type="button"
                        disabled={disabled}
                        className={
                            selected === "application"
                                ? "selected"
                                : ""
                        }
                        onClick={() =>
                            classify("application")
                        }
                    >
                        <Package size={34} />

                        <strong>Application Software</strong>

                        <small>
                            Helps users perform specific tasks
                        </small>

                        {selected === "application" && (
                            <CheckCircle2 size={20} />
                        )}
                    </button>
                </div>
            </div>

            <div className="sc-navigation">
                <ActionButton
                    icon={ArrowLeft}
                    secondary
                    disabled={index === 0}
                    onClick={() => changeIndex(index - 1)}
                >
                    Previous
                </ActionButton>

                <div className="sc-question-dots">
                    {SOFTWARE.map((item, itemIndex) => (
                        <button
                            type="button"
                            key={item.id}
                            aria-label={`Software ${itemIndex + 1
                                }`}
                            className={`${itemIndex === index
                                    ? "active"
                                    : ""
                                } ${state.classification[item.id]
                                    ? "answered"
                                    : ""
                                }`}
                            onClick={() =>
                                changeIndex(itemIndex)
                            }
                        >
                            {itemIndex + 1}
                        </button>
                    ))}
                </div>

                <ActionButton
                    icon={ArrowRight}
                    disabled={index === SOFTWARE.length - 1}
                    onClick={() => changeIndex(index + 1)}
                >
                    Next
                </ActionButton>
            </div>
        </section>
    );
}

// ============================================================
// ACTIVITY 5: KNOWLEDGE ASSESSMENT
// ============================================================

function KnowledgeAssessment({
    state,
    commit,
    disabled,
}) {
    const [reviewIndex, setReviewIndex] = useState(0);

    const index = disabled
        ? reviewIndex
        : state.questionIndex;

    const question = QUESTIONS[index];

    const answered = QUESTIONS.filter((item) =>
        item.options.some(
            (option) =>
                option.id === state.answers[item.id]
        )
    ).length;

    function changeIndex(nextIndex) {
        const next = clampIndex(
            nextIndex,
            QUESTIONS.length
        );

        if (disabled) {
            setReviewIndex(next);
            return;
        }

        commit((previous) => ({
            ...previous,
            questionIndex: next,
        }));
    }

    function selectAnswer(answer) {
        if (disabled) return;

        commit((previous) => ({
            ...previous,

            answers: {
                ...previous.answers,
                [question.id]: answer,
            },
        }));
    }

    return (
        <section className="sc-section">
            <SectionHeading
                title="Activity 5: Knowledge Assessment"
                description="Answer all eight questions to demonstrate your understanding of software."
            />

            <div className="sc-question-progress">
                <span>
                    Question {index + 1} of {QUESTIONS.length}
                </span>

                <strong>
                    {answered}/{QUESTIONS.length} answered
                </strong>
            </div>

            <div className="sc-assessment-card">
                <span className="sc-question-label">
                    Question {index + 1}
                </span>

                <h2>{question.question}</h2>

                <div className="sc-answer-options">
                    {question.options.map((option) => {
                        const selected =
                            state.answers[question.id] ===
                            option.id;

                        return (
                            <button
                                type="button"
                                key={option.id}
                                disabled={disabled}
                                className={
                                    selected ? "selected" : ""
                                }
                                onClick={() =>
                                    selectAnswer(option.id)
                                }
                            >
                                <span className="sc-answer-letter">
                                    {option.id.toUpperCase()}
                                </span>

                                <span>{option.text}</span>

                                {selected && (
                                    <CheckCircle2 size={20} />
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="sc-navigation">
                <ActionButton
                    icon={ArrowLeft}
                    secondary
                    disabled={index === 0}
                    onClick={() => changeIndex(index - 1)}
                >
                    Previous
                </ActionButton>

                <div className="sc-question-dots">
                    {QUESTIONS.map((item, itemIndex) => (
                        <button
                            type="button"
                            key={item.id}
                            aria-label={`Question ${itemIndex + 1
                                }`}
                            className={`${index === itemIndex
                                    ? "active"
                                    : ""
                                } ${state.answers[item.id]
                                    ? "answered"
                                    : ""
                                }`}
                            onClick={() =>
                                changeIndex(itemIndex)
                            }
                        >
                            {itemIndex + 1}
                        </button>
                    ))}
                </div>

                <ActionButton
                    icon={ArrowRight}
                    disabled={index === QUESTIONS.length - 1}
                    onClick={() => changeIndex(index + 1)}
                >
                    Next
                </ActionButton>
            </div>

            <InformationBox>
                After submitting the laboratory, you will
                receive the correct answer and explanation
                for every assessment question.
            </InformationBox>
        </section>
    );
}

// ============================================================
// MAIN LABORATORY ENGINE
// ============================================================

export default function SoftwareClassificationLab({
    state,
    configuration = {},
    disabled = false,
    onChange,
}) {
    const { workspace, commit } = useSoftwareWorkspace(
        state,
        onChange,
        disabled
    );

    const [reviewSection, setReviewSection] = useState(
        workspace.activeSection
    );

    const [reviewSoftware, setReviewSoftware] = useState(
        workspace.selectedSoftware
    );

    const [notification, setNotification] = useState("");

    const [confirmReset, setConfirmReset] = useState(false);

    const notificationTimer = useRef(null);

    useEffect(() => {
        return () => {
            clearTimeout(notificationTimer.current);
        };
    }, []);

    const activeSection = disabled
        ? reviewSection
        : workspace.activeSection;

    const selectedSoftware = disabled
        ? reviewSoftware
        : workspace.selectedSoftware;

    const tasks = getTasks(workspace);

    const completedTasks = tasks.filter(
        (task) => task.done
    ).length;

    const progress = Math.round(
        (completedTasks / tasks.length) * 100
    );

    const ready = softwareReady(workspace);

    const sectionIndex = SECTIONS.findIndex(
        (item) => item.id === activeSection
    );

    function notify(message) {
        clearTimeout(notificationTimer.current);

        setNotification(message);

        notificationTimer.current = setTimeout(() => {
            setNotification("");
        }, 3500);
    }

    function changeSection(section) {
        if (disabled) {
            setReviewSection(section);
            return;
        }

        commit((previous) => ({
            ...previous,
            activeSection: section,
        }));
    }

    function selectSoftware(id) {
        if (disabled) {
            setReviewSoftware(id);
            return;
        }

        commit((previous) => ({
            ...previous,
            selectedSoftware: id,
        }));
    }

    function resetWorkspace() {
        if (disabled) return;

        if (commit(clone(EMPTY_SOFTWARE))) {
            setConfirmReset(false);

            notify("Laboratory reset successfully.");
        }
    }

    const sharedProps = {
        state: workspace,
        commit,
        disabled,
        notify,
    };

    return (
        <div className="sc-lab">
            <header className="sc-lab-header">
                <div className="sc-header-main">
                    <div className="sc-header-icon">
                        <Monitor size={32} />
                    </div>

                    <div>
                        <span className="sc-eyebrow">
                            AB TECH BRIDGE ACADEMY
                        </span>

                        <h1>
                            Software Management Laboratory
                        </h1>

                        <p>
                            {configuration.description ||
                                "Explore system software and application software through an interactive computer simulation."}
                        </p>
                    </div>
                </div>

                <div className="sc-header-actions">
                    {disabled ? (
                        <span className="sc-readonly">
                            <Lock size={16} />
                            Review mode
                        </span>
                    ) : (
                        <ActionButton
                            icon={RotateCcw}
                            secondary
                            onClick={() =>
                                setConfirmReset(true)
                            }
                        >
                            Reset
                        </ActionButton>
                    )}
                </div>
            </header>

            <div className="sc-progress-panel">
                <div className="sc-progress-heading">
                    <div>
                        <strong>Laboratory progress</strong>

                        <small>
                            {completedTasks} of {tasks.length}
                            {" tasks completed"}
                        </small>
                    </div>

                    <strong>{progress}%</strong>
                </div>

                <div
                    className="sc-progress-track"
                    role="progressbar"
                    aria-valuenow={progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Laboratory progress"
                >
                    <div
                        style={{
                            width: `${progress}%`,
                        }}
                    />
                </div>
            </div>

            <nav
                className="sc-section-nav"
                aria-label="Laboratory activities"
            >
                {SECTIONS.map((section, index) => {
                    const Icon = section.icon;

                    return (
                        <button
                            type="button"
                            key={section.id}
                            className={
                                activeSection === section.id
                                    ? "active"
                                    : ""
                            }
                            onClick={() =>
                                changeSection(section.id)
                            }
                        >
                            <span className="sc-nav-number">
                                {index + 1}
                            </span>

                            <Icon size={19} />

                            <span>{section.title}</span>
                        </button>
                    );
                })}
            </nav>

            <div className="sc-workspace">
                <div className="sc-main-content">
                    {activeSection === "explore" && (
                        <ExploreSoftware
                            {...sharedProps}
                            selectedId={selectedSoftware}
                            onSelect={selectSoftware}
                        />
                    )}

                    {activeSection === "system" && (
                        <SystemSoftware {...sharedProps} />
                    )}

                    {activeSection === "applications" && (
                        <ApplicationSoftware
                            {...sharedProps}
                        />
                    )}

                    {activeSection === "classification" && (
                        <SoftwareClassification
                            {...sharedProps}
                        />
                    )}

                    {activeSection === "assessment" && (
                        <KnowledgeAssessment
                            {...sharedProps}
                        />
                    )}

                    <div className="sc-section-footer">
                        <ActionButton
                            icon={ArrowLeft}
                            secondary
                            disabled={sectionIndex <= 0}
                            onClick={() =>
                                changeSection(
                                    SECTIONS[
                                        sectionIndex - 1
                                    ].id
                                )
                            }
                        >
                            Previous activity
                        </ActionButton>

                        <ActionButton
                            icon={ArrowRight}
                            disabled={
                                sectionIndex >=
                                SECTIONS.length - 1
                            }
                            onClick={() =>
                                changeSection(
                                    SECTIONS[
                                        sectionIndex + 1
                                    ].id
                                )
                            }
                        >
                            Next activity
                        </ActionButton>
                    </div>
                </div>

                <aside className="sc-task-sidebar">
                    <div className="sc-task-header">
                        <CheckCircle2 size={21} />

                        <h3>Activity checklist</h3>
                    </div>

                    <div className="sc-task-list">
                        {tasks.map((task) => (
                            <Status
                                key={task.id}
                                done={task.done}
                            >
                                {task.title}
                            </Status>
                        ))}
                    </div>

                    <div
                        className={`sc-readiness ${ready ? "ready" : ""
                            }`}
                    >
                        {ready ? (
                            <>
                                <CheckCircle2 size={25} />

                                <strong>
                                    Ready to submit
                                </strong>

                                <p>
                                    All required activities
                                    have been completed.
                                </p>
                            </>
                        ) : (
                            <>
                                <Info size={25} />

                                <strong>
                                    Activities remaining
                                </strong>

                                <p>
                                    Complete every task and
                                    keep the operating system
                                    running before submitting.
                                </p>
                            </>
                        )}
                    </div>
                </aside>
            </div>

            {notification && (
                <div
                    className="sc-notification"
                    role="status"
                >
                    <Info size={20} />

                    {notification}
                </div>
            )}

            {confirmReset && !disabled && (
                <div className="sc-modal-overlay">
                    <div
                        className="sc-reset-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="sc-reset-title"
                    >
                        <AlertTriangle size={36} />

                        <h2 id="sc-reset-title">
                            Reset laboratory?
                        </h2>

                        <p>
                            This will clear your current
                            activities, installed applications,
                            documents and assessment answers.
                        </p>

                        <div className="sc-modal-actions">
                            <ActionButton
                                secondary
                                onClick={() =>
                                    setConfirmReset(false)
                                }
                            >
                                Cancel
                            </ActionButton>

                            <ActionButton
                                icon={RotateCcw}
                                onClick={resetWorkspace}
                            >
                                Reset laboratory
                            </ActionButton>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
