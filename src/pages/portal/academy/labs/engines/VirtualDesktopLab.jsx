import React, {
    useEffect,
    useRef,
    useState,
} from "react";

import {
    Monitor,
    Power,
    Calculator,
    FileText,
    FolderOpen,
    Settings,
    CheckCircle2,
    Circle,
    X,
    Minus,
    Maximize2,
    Save,
    Trash2,
    Edit3,
    ArrowLeft,
    ArrowRight,
    BookOpen,
    GraduationCap,
    RotateCcw,
    Info,
    HardDrive,
    Sun,
    Moon,
    LayoutGrid,
    Search,
    Check,
    AlertCircle,
    Play,
    Wifi,
    Volume2,
    Clock,
} from "lucide-react";

import "./VirtualDesktopLab.css";

// ============================================================
// APPLICATION DEFINITIONS
// ============================================================

const APPLICATIONS = [
    {
        id: "calculator",
        name: "Calculator",
        icon: Calculator,
        color: "#38bdf8",
        type: "Application Software",
        description:
            "Performs mathematical calculations.",
    },
    {
        id: "text_editor",
        name: "Text Editor",
        icon: FileText,
        color: "#34d399",
        type: "Application Software",
        description:
            "Creates and edits text documents.",
    },
    {
        id: "file_manager",
        name: "File Manager",
        icon: FolderOpen,
        color: "#fbbf24",
        type: "System Utility",
        description:
            "Organizes and manages files and folders.",
    },
    {
        id: "settings",
        name: "Settings",
        icon: Settings,
        color: "#a78bfa",
        type: "System Utility",
        description:
            "Controls the operating system configuration.",
    },
];

const SECTIONS = [
    {
        id: "desktop",
        title: "Virtual Desktop",
        icon: Monitor,
    },
    {
        id: "learn",
        title: "Learn Software",
        icon: BookOpen,
    },
    {
        id: "assessment",
        title: "Assessment",
        icon: GraduationCap,
    },
];

const WALLPAPERS = [
    {
        id: "ocean",
        name: "Ocean",
        background:
            "radial-gradient(circle at 20% 20%, #0ea5e9, transparent 35%), linear-gradient(135deg, #020617, #172554, #0c4a6e)",
    },
    {
        id: "aurora",
        name: "Aurora",
        background:
            "radial-gradient(circle at 20% 30%, #10b981, transparent 40%), radial-gradient(circle at 80% 70%, #8b5cf6, transparent 40%), #020617",
    },
    {
        id: "sunset",
        name: "Sunset",
        background:
            "radial-gradient(circle at 75% 25%, #f59e0b, transparent 35%), linear-gradient(135deg, #4c0519, #7c2d12, #1e1b4b)",
    },
    {
        id: "space",
        name: "Space",
        background:
            "radial-gradient(circle at 70% 30%, #4338ca, transparent 35%), radial-gradient(circle at 20% 80%, #0891b2, transparent 30%), #020617",
    },
];

const SOFTWARE_CONCEPTS = [
    {
        id: "software",
        title: "What is software?",
        icon: Monitor,
        description:
            "Software is a collection of programs and instructions that tell a computer what to do.",
        examples: [
            "Operating systems",
            "Web browsers",
            "Word processors",
            "Computer games",
        ],
    },
    {
        id: "system",
        title: "System Software",
        icon: Settings,
        description:
            "System software manages computer hardware and provides a platform for applications.",
        examples: [
            "Windows",
            "Linux",
            "macOS",
            "Device drivers",
        ],
    },
    {
        id: "application",
        title: "Application Software",
        icon: LayoutGrid,
        description:
            "Application software helps users perform specific tasks.",
        examples: [
            "Calculator",
            "Microsoft Word",
            "Web browsers",
            "Media players",
        ],
    },
    {
        id: "utility",
        title: "Utility Software",
        icon: HardDrive,
        description:
            "Utility software helps maintain, manage and protect a computer.",
        examples: [
            "File managers",
            "Antivirus software",
            "Backup tools",
            "Disk cleanup tools",
        ],
    },
];

// ============================================================
// ASSESSMENT QUESTIONS
// Correct answers are stored on the backend.
// ============================================================

const QUESTIONS = [
    {
        id: "q1",
        question: "What is computer software?",
        options: [
            {
                id: "a",
                text: "Programs and instructions that tell a computer what to do.",
            },
            {
                id: "b",
                text: "The physical parts of a computer.",
            },
            {
                id: "c",
                text: "Only the computer monitor.",
            },
        ],
    },
    {
        id: "q2",
        question:
            "Which of the following is an example of system software?",
        options: [
            {
                id: "a",
                text: "Calculator application.",
            },
            {
                id: "b",
                text: "An operating system.",
            },
            {
                id: "c",
                text: "A text document.",
            },
        ],
    },
    {
        id: "q3",
        question:
            "What is the main purpose of application software?",
        options: [
            {
                id: "a",
                text: "To replace computer hardware.",
            },
            {
                id: "b",
                text: "To supply electrical power.",
            },
            {
                id: "c",
                text: "To help users perform specific tasks.",
            },
        ],
    },
    {
        id: "q4",
        question:
            "Which application is used to create and edit text documents?",
        options: [
            {
                id: "a",
                text: "Text Editor.",
            },
            {
                id: "b",
                text: "Calculator.",
            },
            {
                id: "c",
                text: "Display Settings.",
            },
        ],
    },
    {
        id: "q5",
        question:
            "What does a file manager help you do?",
        options: [
            {
                id: "a",
                text: "Increase the physical size of the computer.",
            },
            {
                id: "b",
                text: "Organize, open, rename and delete files.",
            },
            {
                id: "c",
                text: "Generate electrical power.",
            },
        ],
    },
    {
        id: "q6",
        question:
            "What is the relationship between hardware and software?",
        options: [
            {
                id: "a",
                text: "They are exactly the same thing.",
            },
            {
                id: "b",
                text: "Software is a physical component.",
            },
            {
                id: "c",
                text: "Software provides instructions that hardware executes.",
            },
        ],
    },
];

// ============================================================
// INITIAL WORKSPACE
// ============================================================

const INITIAL_FILES = [
    {
        id: "welcome",
        name: "Welcome.txt",
        content:
            "Welcome to AB Virtual OS!\n\nSoftware is a collection of programs and instructions that tell a computer what to do.",
        createdAt: "",
    },
    {
        id: "practice",
        name: "Practice.txt",
        content:
            "This is a practice file. Delete this file during the File Manager activity.",
        createdAt: "",
    },
];

export const EMPTY_VIRTUAL_DESKTOP = {
    activeSection: "desktop",

    computer: {
        poweredOn: false,
        booted: false,
        bootCompleted: false,
    },

    openedApplications: [],

    windows: [],

    activeWindow: "",

    calculator: {
        expression: "",
        result: null,
        history: [],
    },

    editor: {
        fileId: "",
        filename: "My Document.txt",
        content: "",
    },

    files: INITIAL_FILES,

    fileManager: {
        selectedFileId: "",
        search: "",
    },

    settings: {
        wallpaper: "ocean",
        theme: "dark",
        brightness: 100,
        volume: 70,
    },

    activities: {
        calculated: false,
        documentSaved: false,
        fileOpened: false,
        fileRenamed: false,
        fileDeleted: false,
        wallpaperChanged: false,
        brightnessChanged: false,
    },

    evidence: {
        calculation: null,
        savedDocument: null,
        openedFileId: "",
        renamedFile: null,
        deletedFileId: "",
        wallpaper: "",
        brightness: null,
    },

    studiedConcepts: [],

    answers: {},

    questionIndex: 0,
};

// ============================================================
// STATE UTILITIES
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

function clamp(value, min, max, fallback) {
    const number = Number(value);

    return Number.isFinite(number)
        ? Math.min(max, Math.max(min, number))
        : fallback;
}

function unique(values) {
    return [...new Set(values)];
}

function normalizeState(value) {
    const source = safeObject(value);
    const defaults = clone(EMPTY_VIRTUAL_DESKTOP);

    const validAppIds = APPLICATIONS.map(
        (app) => app.id
    );

    const windows = Array.isArray(source.windows)
        ? source.windows
            .filter(
                (item) =>
                    item &&
                    validAppIds.includes(item.id)
            )
            .map((item) => ({
                id: item.id,
                minimized: Boolean(item.minimized),
                maximized: Boolean(item.maximized),
            }))
        : [];

    const uniqueWindows = windows.filter(
        (item, index, array) =>
            array.findIndex(
                (window) => window.id === item.id
            ) === index
    );

    const files = Array.isArray(source.files)
        ? source.files
            .filter(
                (file) =>
                    file &&
                    typeof file.id === "string" &&
                    typeof file.name === "string"
            )
            .map((file) => ({
                id: file.id,
                name: file.name.slice(0, 100),
                content:
                    typeof file.content === "string"
                        ? file.content.slice(0, 20000)
                        : "",
                createdAt: file.createdAt || "",
            }))
        : defaults.files;

    const settings = {
        ...defaults.settings,
        ...safeObject(source.settings),
    };

    settings.wallpaper = WALLPAPERS.some(
        (item) => item.id === settings.wallpaper
    )
        ? settings.wallpaper
        : "ocean";

    settings.theme =
        settings.theme === "light"
            ? "light"
            : "dark";

    settings.brightness = clamp(
        settings.brightness,
        40,
        100,
        100
    );

    settings.volume = clamp(
        settings.volume,
        0,
        100,
        70
    );

    return {
        ...defaults,
        ...source,

        activeSection: SECTIONS.some(
            (section) =>
                section.id === source.activeSection
        )
            ? source.activeSection
            : "desktop",

        computer: {
            ...defaults.computer,
            ...safeObject(source.computer),
        },

        openedApplications: unique(
            Array.isArray(source.openedApplications)
                ? source.openedApplications.filter(
                    (id) => validAppIds.includes(id)
                )
                : []
        ),

        windows: uniqueWindows,

        activeWindow: uniqueWindows.some(
            (window) =>
                window.id === source.activeWindow &&
                !window.minimized
        )
            ? source.activeWindow
            : "",

        calculator: {
            ...defaults.calculator,
            ...safeObject(source.calculator),
            history: Array.isArray(
                source.calculator?.history
            )
                ? source.calculator.history.slice(-20)
                : [],
        },

        editor: {
            ...defaults.editor,
            ...safeObject(source.editor),
        },

        files,

        fileManager: {
            ...defaults.fileManager,
            ...safeObject(source.fileManager),
        },

        settings,

        activities: {
            ...defaults.activities,
            ...safeObject(source.activities),
        },

        evidence: {
            ...defaults.evidence,
            ...safeObject(source.evidence),
        },

        studiedConcepts: unique(
            Array.isArray(source.studiedConcepts)
                ? source.studiedConcepts.filter(
                    (id) =>
                        SOFTWARE_CONCEPTS.some(
                            (item) => item.id === id
                        )
                )
                : []
        ),

        answers: safeObject(source.answers),

        questionIndex: Math.trunc(
            clamp(
                source.questionIndex,
                0,
                QUESTIONS.length - 1,
                0
            )
        ),
    };
}

// ============================================================
// PRACTICAL TASKS
// ============================================================

function getTasks(value) {
    const state = normalizeState(value);

    const activities = state.activities;
    const evidence = state.evidence;

    return [
        {
            id: "boot",
            title: "Start AB Virtual OS",
            points: 10,
            completed:
                state.computer.poweredOn === true &&
                state.computer.booted === true &&
                state.computer.bootCompleted === true,
        },
        {
            id: "explore",
            title: "Open all four applications",
            points: 10,
            completed: APPLICATIONS.every(
                (app) =>
                    state.openedApplications.includes(
                        app.id
                    )
            ),
        },
        {
            id: "calculate",
            title: "Calculate 25 + 15 = 40",
            points: 10,
            completed:
                activities.calculated === true &&
                evidence.calculation?.expression ===
                "25+15" &&
                evidence.calculation?.result === 40,
        },
        {
            id: "save",
            title: "Create and save a document",
            points: 15,
            completed:
                activities.documentSaved === true &&
                Boolean(evidence.savedDocument?.id) &&
                typeof evidence.savedDocument?.content ===
                "string" &&
                evidence.savedDocument.content.trim()
                    .length >= 10,
        },
        {
            id: "open",
            title: "Open Welcome.txt",
            points: 5,
            completed:
                activities.fileOpened === true &&
                evidence.openedFileId === "welcome",
        },
        {
            id: "rename",
            title: "Rename Welcome.txt to My Notes.txt",
            points: 5,
            completed:
                activities.fileRenamed === true &&
                evidence.renamedFile?.id === "welcome" &&
                evidence.renamedFile?.newName ===
                "My Notes.txt",
        },
        {
            id: "delete",
            title: "Delete Practice.txt",
            points: 5,
            completed:
                activities.fileDeleted === true &&
                evidence.deletedFileId === "practice" &&
                !state.files.some(
                    (file) => file.id === "practice"
                ),
        },
        {
            id: "wallpaper",
            title: "Change the desktop wallpaper",
            points: 5,
            completed:
                activities.wallpaperChanged === true &&
                WALLPAPERS.some(
                    (item) =>
                        item.id === evidence.wallpaper &&
                        item.id !== "ocean"
                ),
        },
        {
            id: "brightness",
            title: "Adjust display brightness",
            points: 5,
            completed:
                activities.brightnessChanged === true &&
                typeof evidence.brightness === "number" &&
                evidence.brightness >= 40 &&
                evidence.brightness < 100,
        },
    ];
}

function getAnsweredCount(state) {
    return QUESTIONS.filter((question) =>
        question.options.some(
            (option) =>
                option.id === state.answers[question.id]
        )
    ).length;
}

export function virtualDesktopReady(value) {
    const state = normalizeState(value);

    return (
        getTasks(state).every(
            (task) => task.completed
        ) &&
        getAnsweredCount(state) === QUESTIONS.length
    );
}

// ============================================================
// WORKSPACE HOOK
// Supports complete-state updates and stale autosave protection.
// ============================================================

function useDesktopWorkspace(
    incomingState,
    onChange,
    disabled
) {
    const [workspace, setWorkspace] = useState(
        () => normalizeState(incomingState)
    );

    const workspaceRef = useRef(workspace);

    const pendingSnapshotsRef = useRef([]);

    useEffect(() => {
        const next = normalizeState(incomingState);

        const snapshot = JSON.stringify(next);

        const current = JSON.stringify(
            workspaceRef.current
        );

        if (snapshot === current) {
            pendingSnapshotsRef.current = [];
            return;
        }

        const pendingIndex =
            pendingSnapshotsRef.current.indexOf(
                snapshot
            );

        if (pendingIndex >= 0) {
            pendingSnapshotsRef.current.splice(
                0,
                pendingIndex + 1
            );

            return;
        }

        pendingSnapshotsRef.current = [];

        workspaceRef.current = next;
        setWorkspace(next);
    }, [incomingState]);

    function update(updater) {
        if (disabled) {
            return false;
        }

        const previous = workspaceRef.current;

        const draft = clone(previous);

        const result =
            typeof updater === "function"
                ? updater(draft)
                : updater;

        const next = normalizeState(
            result === undefined ? draft : result
        );

        const snapshot = JSON.stringify(next);

        if (
            snapshot === JSON.stringify(previous)
        ) {
            return true;
        }

        pendingSnapshotsRef.current = [
            ...pendingSnapshotsRef.current,
            JSON.stringify(previous),
            snapshot,
        ].slice(-40);

        workspaceRef.current = next;
        setWorkspace(next);

        try {
            const accepted = onChange?.(next);

            if (accepted === false) {
                workspaceRef.current = previous;
                setWorkspace(previous);

                return false;
            }

            return true;
        } catch (error) {
            console.error(
                "Virtual desktop workspace update failed:",
                error
            );

            workspaceRef.current = previous;
            setWorkspace(previous);

            return false;
        }
    }

    return {
        workspace,
        update,
    };
}

// ============================================================
// SHARED COMPONENTS
// ============================================================

function AppIcon({
    app,
    size = 24,
}) {
    const Icon = app.icon;

    return (
        <span
            className="vd-app-icon"
            style={{
                "--app-color": app.color,
            }}
        >
            <Icon size={size} />
        </span>
    );
}

function ActivityChecklist({
    workspace,
}) {
    const tasks = getTasks(workspace);

    const completed = tasks.filter(
        (task) => task.completed
    ).length;

    const answered = getAnsweredCount(workspace);

    return (
        <aside className="vd-checklist">
            <div className="vd-checklist-heading">
                <div>
                    <span className="vd-eyebrow">
                        PRACTICAL ACTIVITIES
                    </span>

                    <h3>Learning objectives</h3>
                </div>

                <span className="vd-count">
                    {completed}/{tasks.length}
                </span>
            </div>

            <div className="vd-progress-track">
                <div
                    style={{
                        width: `${(completed /
                                tasks.length) *
                            100
                            }%`,
                    }}
                />
            </div>

            <div className="vd-task-list">
                {tasks.map((task) => (
                    <div
                        key={task.id}
                        className={`vd-task ${task.completed
                                ? "completed"
                                : ""
                            }`}
                    >
                        {task.completed ? (
                            <CheckCircle2 size={18} />
                        ) : (
                            <Circle size={18} />
                        )}

                        <div>
                            <strong>
                                {task.title}
                            </strong>

                            <small>
                                {task.points} points
                            </small>
                        </div>
                    </div>
                ))}
            </div>

            <div className="vd-assessment-progress">
                <GraduationCap size={20} />

                <div>
                    <strong>
                        Knowledge assessment
                    </strong>

                    <small>
                        {answered}/{QUESTIONS.length}{" "}
                        questions answered
                    </small>
                </div>
            </div>

            {virtualDesktopReady(workspace) && (
                <div className="vd-ready">
                    <CheckCircle2 size={20} />

                    <div>
                        <strong>
                            Ready to submit
                        </strong>

                        <p>
                            All practical activities
                            and assessment questions
                            are complete.
                        </p>
                    </div>
                </div>
            )}
        </aside>
    );
}

// ============================================================
// CALCULATOR
// ============================================================

function evaluateExpression(expression) {
    const input = expression
        .replace(/\s+/g, "")
        .replace(/×/g, "*")
        .replace(/÷/g, "/");

    // Deliberately support one binary operation at a time.
    // Never use eval() or Function().

    const match = input.match(
        /^(-?\d+(?:\.\d+)?)([+\-*/])(-?\d+(?:\.\d+)?)$/
    );

    if (!match) {
        throw new Error(
            "Enter two numbers and an operator."
        );
    }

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
            if (second === 0) {
                throw new Error(
                    "Cannot divide by zero."
                );
            }

            result = first / second;
            break;

        default:
            throw new Error(
                "Unsupported operation."
            );
    }

    if (!Number.isFinite(result)) {
        throw new Error(
            "The result is outside the supported range."
        );
    }

    return {
        expression: input,
        result: Number(result.toFixed(8)),
    };
}

function CalculatorApplication({
    workspace,
    update,
    disabled,
    notify,
}) {
    const calculator = workspace.calculator;

    const buttons = [
        "AC",
        "⌫",
        "÷",
        "×",
        "7",
        "8",
        "9",
        "-",
        "4",
        "5",
        "6",
        "+",
        "1",
        "2",
        "3",
        "=",
        "0",
        ".",
    ];

    function calculate() {
        if (disabled) return;

        try {
            const calculation = evaluateExpression(
                calculator.expression
            );

            update((draft) => {
                draft.calculator.result =
                    calculation.result;

                draft.calculator.history.push(
                    calculation
                );

                if (
                    calculation.expression ===
                    "25+15" &&
                    calculation.result === 40
                ) {
                    draft.activities.calculated =
                        true;

                    draft.evidence.calculation =
                        calculation;
                }
            });

            if (
                calculation.expression ===
                "25+15" &&
                calculation.result === 40
            ) {
                notify(
                    "Calculator activity completed!"
                );
            }
        } catch (error) {
            notify(error.message, "error");
        }
    }

    function press(key) {
        if (disabled) return;

        if (key === "=") {
            calculate();
            return;
        }

        update((draft) => {
            if (key === "AC") {
                draft.calculator.expression = "";
                draft.calculator.result = null;
                return;
            }

            if (key === "⌫") {
                draft.calculator.expression =
                    draft.calculator.expression.slice(
                        0,
                        -1
                    );

                draft.calculator.result = null;

                return;
            }

            if (
                draft.calculator.result !== null &&
                /^\d$/.test(key)
            ) {
                draft.calculator.expression = key;
            } else if (
                draft.calculator.result !== null &&
                ["+", "-", "×", "÷"].includes(key)
            ) {
                draft.calculator.expression =
                    String(
                        draft.calculator.result
                    ) + key;
            } else {
                draft.calculator.expression = (
                    draft.calculator.expression + key
                ).slice(0, 60);
            }

            draft.calculator.result = null;
        });
    }

    return (
        <div className="vd-calculator-app">
            <div className="vd-app-instruction">
                <Info size={17} />

                <span>
                    Your task: calculate{" "}
                    <strong>25 + 15</strong>.
                </span>
            </div>

            <div className="vd-calculator-display">
                <input
                    aria-label="Calculator expression"
                    value={calculator.expression}
                    disabled={disabled}
                    placeholder="0"
                    onChange={(event) => {
                        const value =
                            event.target.value;

                        if (
                            /^[0-9+\-*/×÷.\s]*$/.test(
                                value
                            )
                        ) {
                            update((draft) => {
                                draft.calculator.expression =
                                    value.slice(0, 60);

                                draft.calculator.result =
                                    null;
                            });
                        }
                    }}
                    onKeyDown={(event) => {
                        if (
                            event.key === "Enter"
                        ) {
                            calculate();
                        }
                    }}
                />

                <strong>
                    {calculator.result ?? "0"}
                </strong>
            </div>

            <div className="vd-calculator-grid">
                {buttons.map((button) => (
                    <button
                        type="button"
                        key={button}
                        disabled={disabled}
                        onClick={() => press(button)}
                        className={[
                            "vd-calculator-key",
                            button === "="
                                ? "equals"
                                : "",
                            [
                                "+",
                                "-",
                                "×",
                                "÷",
                            ].includes(button)
                                ? "operator"
                                : "",
                            button === "0"
                                ? "zero"
                                : "",
                        ].join(" ")}
                    >
                        {button}
                    </button>
                ))}
            </div>

            {calculator.history.length > 0 && (
                <div className="vd-history">
                    <h4>Calculation history</h4>

                    {calculator.history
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
                        ))}
                </div>
            )}
        </div>
    );
}

// ============================================================
// TEXT EDITOR
// ============================================================

function TextEditorApplication({
    workspace,
    update,
    disabled,
    notify,
}) {
    const editor = workspace.editor;

    function saveDocument() {
        if (disabled) return;

        const content =
            String(editor.content || "").trim();

        let filename =
            String(editor.filename || "").trim();

        if (!filename) {
            notify(
                "Enter a document filename.",
                "error"
            );

            return;
        }

        if (
            /[\\/:*?"<>|]/.test(filename)
        ) {
            notify(
                "The filename contains invalid characters.",
                "error"
            );

            return;
        }

        if (
            !filename.toLowerCase().endsWith(".txt")
        ) {
            filename += ".txt";
        }

        if (content.length < 10) {
            notify(
                "Write at least 10 characters before saving.",
                "error"
            );

            return;
        }

        const duplicate = workspace.files.find(
            (file) =>
                file.name.toLowerCase() ===
                filename.toLowerCase() &&
                file.id !== editor.fileId
        );

        if (duplicate) {
            notify(
                "A file with that name already exists.",
                "error"
            );

            return;
        }

        const existing = workspace.files.find(
            (file) => file.id === editor.fileId
        );

        if (
            !existing &&
            workspace.files.length >= 30
        ) {
            notify(
                "The virtual workspace supports up to 30 files.",
                "error"
            );

            return;
        }

        const id =
            existing?.id ||
            `document-${Date.now()}-${Math.random()
                .toString(36)
                .slice(2, 8)}`;

        const document = {
            id,
            name: filename.slice(0, 100),
            content: content.slice(0, 20000),
            createdAt:
                existing?.createdAt ||
                new Date().toISOString(),
        };

        update((draft) => {
            const index = draft.files.findIndex(
                (file) => file.id === id
            );

            if (index >= 0) {
                draft.files[index] = document;
            } else {
                draft.files.push(document);
            }

            draft.editor.fileId = id;
            draft.editor.filename =
                document.name;

            draft.editor.content =
                document.content;

            // Only a newly created student document
            // completes the document creation activity.

            if (
                id !== "welcome" &&
                id !== "practice"
            ) {
                draft.activities.documentSaved =
                    true;

                draft.evidence.savedDocument = {
                    ...document,
                };
            }
        });

        notify(
            `${document.name} saved successfully.`
        );
    }

    function newDocument() {
        update((draft) => {
            draft.editor = {
                fileId: "",
                filename: "My Document.txt",
                content: "",
            };
        });

        notify("New document created.");
    }

    return (
        <div className="vd-editor-app">
            <div className="vd-app-instruction">
                <Info size={17} />

                <span>
                    Create a document explaining
                    what computer software is,
                    then save it.
                </span>
            </div>

            <div className="vd-app-toolbar">
                <button
                    type="button"
                    disabled={disabled}
                    onClick={newDocument}
                >
                    <FileText size={16} />
                    New
                </button>

                <button
                    type="button"
                    className="vd-primary-button"
                    disabled={disabled}
                    onClick={saveDocument}
                >
                    <Save size={16} />
                    Save document
                </button>
            </div>

            <label className="vd-field">
                <span>Filename</span>

                <input
                    value={editor.filename}
                    disabled={disabled}
                    maxLength={90}
                    onChange={(event) =>
                        update((draft) => {
                            draft.editor.filename =
                                event.target.value;
                        })
                    }
                />
            </label>

            <textarea
                className="vd-text-editor"
                aria-label="Document content"
                placeholder="Software is a collection of programs and instructions..."
                value={editor.content}
                disabled={disabled}
                maxLength={20000}
                onChange={(event) =>
                    update((draft) => {
                        draft.editor.content =
                            event.target.value;
                    })
                }
            />

            <div className="vd-editor-status">
                <span>
                    Plain text document
                </span>

                <span>
                    {editor.content.length} characters
                </span>
            </div>
        </div>
    );
}

// ============================================================
// FILE MANAGER
// ============================================================

function FileManagerApplication({
    workspace,
    update,
    disabled,
    notify,
    openApplication,
}) {
    const [renameValue, setRenameValue] =
        useState("");

    const [renaming, setRenaming] =
        useState(false);

    const [confirmDelete, setConfirmDelete] =
        useState(false);

    const manager = workspace.fileManager;

    const selected = workspace.files.find(
        (file) =>
            file.id === manager.selectedFileId
    );

    const filteredFiles =
        workspace.files.filter((file) =>
            file.name
                .toLowerCase()
                .includes(
                    String(
                        manager.search || ""
                    ).toLowerCase()
                )
        );

    function openFile(file) {
        if (!file || disabled) return;

        update((draft) => {
            draft.editor = {
                fileId: file.id,
                filename: file.name,
                content: file.content,
            };

            if (file.id === "welcome") {
                draft.activities.fileOpened = true;

                draft.evidence.openedFileId =
                    "welcome";
            }
        });

        openApplication("text_editor");

        notify(`${file.name} opened.`);
    }

    function renameFile() {
        if (!selected || disabled) return;

        let name = renameValue.trim();

        if (!name) {
            notify(
                "Enter a new filename.",
                "error"
            );

            return;
        }

        if (/[\\/:*?"<>|]/.test(name)) {
            notify(
                "Invalid filename.",
                "error"
            );

            return;
        }

        if (
            !name.toLowerCase().endsWith(".txt")
        ) {
            name += ".txt";
        }

        if (
            workspace.files.some(
                (file) =>
                    file.id !== selected.id &&
                    file.name.toLowerCase() ===
                    name.toLowerCase()
            )
        ) {
            notify(
                "A file with that name already exists.",
                "error"
            );

            return;
        }

        const oldName = selected.name;

        update((draft) => {
            const file = draft.files.find(
                (item) =>
                    item.id === selected.id
            );

            if (!file) return;

            file.name = name.slice(0, 100);

            if (
                draft.editor.fileId === file.id
            ) {
                draft.editor.filename =
                    file.name;
            }

            if (
                file.id === "welcome" &&
                name === "My Notes.txt"
            ) {
                draft.activities.fileRenamed =
                    true;

                draft.evidence.renamedFile = {
                    id: file.id,
                    oldName,
                    newName: name,
                };
            }
        });

        setRenaming(false);

        notify("File renamed successfully.");
    }

    function deleteFile() {
        if (!selected || disabled) return;

        const id = selected.id;

        update((draft) => {
            draft.files = draft.files.filter(
                (file) => file.id !== id
            );

            draft.fileManager.selectedFileId =
                "";

            if (
                draft.editor.fileId === id
            ) {
                draft.editor = {
                    fileId: "",
                    filename:
                        "My Document.txt",
                    content: "",
                };
            }

            if (id === "practice") {
                draft.activities.fileDeleted =
                    true;

                draft.evidence.deletedFileId =
                    "practice";
            }
        });

        setConfirmDelete(false);

        notify("File deleted successfully.");
    }

    return (
        <div className="vd-file-manager">
            <div className="vd-app-instruction">
                <Info size={17} />

                <div>
                    Open Welcome.txt, rename it to{" "}
                    <strong>My Notes.txt</strong>,
                    and delete Practice.txt.
                </div>
            </div>

            <div className="vd-file-location">
                <HardDrive size={18} />

                <span>
                    This Computer
                </span>

                <span>/</span>

                <strong>Documents</strong>
            </div>

            <div className="vd-app-toolbar">
                <button
                    type="button"
                    disabled={
                        disabled || !selected
                    }
                    onClick={() =>
                        openFile(selected)
                    }
                >
                    <FolderOpen size={16} />
                    Open
                </button>

                <button
                    type="button"
                    disabled={
                        disabled || !selected
                    }
                    onClick={() => {
                        setRenameValue(
                            selected.name
                        );

                        setRenaming(true);
                        setConfirmDelete(false);
                    }}
                >
                    <Edit3 size={16} />
                    Rename
                </button>

                <button
                    type="button"
                    className="vd-danger-button"
                    disabled={
                        disabled || !selected
                    }
                    onClick={() => {
                        setConfirmDelete(true);
                        setRenaming(false);
                    }}
                >
                    <Trash2 size={16} />
                    Delete
                </button>
            </div>

            <div className="vd-file-search">
                <Search size={17} />

                <input
                    aria-label="Search files"
                    placeholder="Search documents..."
                    value={manager.search}
                    disabled={disabled}
                    onChange={(event) =>
                        update((draft) => {
                            draft.fileManager.search =
                                event.target.value;
                        })
                    }
                />
            </div>

            {renaming && selected && (
                <div className="vd-inline-dialog">
                    <strong>Rename file</strong>

                    <input
                        aria-label="New filename"
                        value={renameValue}
                        maxLength={90}
                        onChange={(event) =>
                            setRenameValue(
                                event.target.value
                            )
                        }
                    />

                    <div className="vd-app-toolbar">
                        <button
                            type="button"
                            onClick={() =>
                                setRenaming(false)
                            }
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            className="vd-primary-button"
                            disabled={disabled}
                            onClick={renameFile}
                        >
                            Save name
                        </button>
                    </div>
                </div>
            )}

            {confirmDelete && selected && (
                <div className="vd-inline-dialog">
                    <strong>
                        Delete {selected.name}?
                    </strong>

                    <p>
                        This removes the file from
                        the virtual workspace.
                    </p>

                    <div className="vd-app-toolbar">
                        <button
                            type="button"
                            onClick={() =>
                                setConfirmDelete(
                                    false
                                )
                            }
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            className="vd-danger-button"
                            disabled={disabled}
                            onClick={deleteFile}
                        >
                            Confirm delete
                        </button>
                    </div>
                </div>
            )}

            <div className="vd-files-grid">
                {filteredFiles.map((file) => (
                    <button
                        type="button"
                        key={file.id}
                        disabled={disabled}
                        className={`vd-file-item ${manager.selectedFileId ===
                                file.id
                                ? "selected"
                                : ""
                            }`}
                        onClick={() => {
                            setRenaming(false);
                            setConfirmDelete(false);

                            update((draft) => {
                                draft.fileManager.selectedFileId =
                                    file.id;
                            });
                        }}
                        onDoubleClick={() =>
                            openFile(file)
                        }
                    >
                        <FileText size={38} />

                        <strong>
                            {file.name}
                        </strong>

                        <small>
                            {new TextEncoder().encode(
                                file.content
                            ).length}{" "}
                            bytes
                        </small>
                    </button>
                ))}
            </div>

            {!filteredFiles.length && (
                <div className="vd-empty">
                    <FolderOpen size={36} />

                    <p>No files found.</p>
                </div>
            )}

            <div className="vd-editor-status">
                {workspace.files.length} files
            </div>
        </div>
    );
}

// ============================================================
// SETTINGS APPLICATION
// ============================================================

function SettingsApplication({
    workspace,
    update,
    disabled,
    notify,
}) {
    const settings = workspace.settings;

    function changeWallpaper(id) {
        update((draft) => {
            draft.settings.wallpaper = id;

            if (id !== "ocean") {
                draft.activities.wallpaperChanged =
                    true;

                draft.evidence.wallpaper = id;
            }
        });

        notify("Desktop wallpaper updated.");
    }

    function changeBrightness(value) {
        const brightness = Number(value);

        update((draft) => {
            draft.settings.brightness =
                brightness;

            if (brightness < 100) {
                draft.activities.brightnessChanged =
                    true;

                draft.evidence.brightness =
                    brightness;
            }
        });
    }

    return (
        <div className="vd-settings-app">
            <div className="vd-app-instruction">
                <Info size={17} />

                <span>
                    Change the wallpaper and
                    reduce the display brightness.
                </span>
            </div>

            <div className="vd-setting-section">
                <h3>
                    <Monitor size={20} />
                    Personalization
                </h3>

                <p>
                    Choose a desktop background.
                </p>

                <div className="vd-wallpaper-grid">
                    {WALLPAPERS.map((wallpaper) => (
                        <button
                            type="button"
                            key={wallpaper.id}
                            disabled={disabled}
                            className={`vd-wallpaper-option ${settings.wallpaper ===
                                    wallpaper.id
                                    ? "selected"
                                    : ""
                                }`}
                            onClick={() =>
                                changeWallpaper(
                                    wallpaper.id
                                )
                            }
                        >
                            <span
                                className="vd-wallpaper-preview"
                                style={{
                                    background:
                                        wallpaper.background,
                                }}
                            >
                                {settings.wallpaper ===
                                    wallpaper.id && (
                                        <CheckCircle2
                                            size={22}
                                        />
                                    )}
                            </span>

                            <strong>
                                {wallpaper.name}
                            </strong>
                        </button>
                    ))}
                </div>
            </div>

            <div className="vd-setting-section">
                <h3>
                    <Sun size={20} />
                    Display brightness
                </h3>

                <div className="vd-range-heading">
                    <span>
                        Brightness
                    </span>

                    <strong>
                        {settings.brightness}%
                    </strong>
                </div>

                <input
                    aria-label="Display brightness"
                    type="range"
                    min="40"
                    max="100"
                    step="5"
                    disabled={disabled}
                    value={settings.brightness}
                    onChange={(event) =>
                        changeBrightness(
                            event.target.value
                        )
                    }
                />
            </div>

            <div className="vd-setting-section">
                <h3>
                    <Moon size={20} />
                    Appearance
                </h3>

                <div className="vd-theme-options">
                    {["dark", "light"].map(
                        (theme) => (
                            <button
                                type="button"
                                key={theme}
                                disabled={disabled}
                                className={
                                    settings.theme ===
                                        theme
                                        ? "selected"
                                        : ""
                                }
                                onClick={() =>
                                    update(
                                        (draft) => {
                                            draft.settings.theme =
                                                theme;
                                        }
                                    )
                                }
                            >
                                {theme ===
                                    "dark" ? (
                                    <Moon size={18} />
                                ) : (
                                    <Sun size={18} />
                                )}

                                {theme === "dark"
                                    ? "Dark"
                                    : "Light"}
                            </button>
                        )
                    )}
                </div>
            </div>

            <div className="vd-setting-section">
                <h3>
                    <Volume2 size={20} />
                    Sound
                </h3>

                <div className="vd-range-heading">
                    <span>Volume</span>

                    <strong>
                        {settings.volume}%
                    </strong>
                </div>

                <input
                    aria-label="System volume"
                    type="range"
                    min="0"
                    max="100"
                    disabled={disabled}
                    value={settings.volume}
                    onChange={(event) =>
                        update((draft) => {
                            draft.settings.volume =
                                Number(
                                    event.target.value
                                );
                        })
                    }
                />

                <small>
                    This controls the simulated
                    system volume setting.
                </small>
            </div>

            <div className="vd-system-information">
                <Monitor size={30} />

                <div>
                    <strong>
                        AB Virtual OS
                    </strong>

                    <p>
                        Version 1.0 · Education Edition
                    </p>

                    <small>
                        Virtual operating system
                        for computer studies.
                    </small>
                </div>
            </div>
        </div>
    );
}

// ============================================================
// APPLICATION WINDOW
// ============================================================

function ApplicationWindow({
    app,
    windowState,
    workspace,
    update,
    disabled,
    notify,
    openApplication,
    closeApplication,
    minimizeApplication,
    toggleMaximize,
    focusApplication,
    active,
    index,
}) {
    if (windowState.minimized) {
        return null;
    }

    const applicationProps = {
        workspace,
        update,
        disabled,
        notify,
        openApplication,
    };

    let content = null;

    switch (app.id) {
        case "calculator":
            content = (
                <CalculatorApplication
                    {...applicationProps}
                />
            );
            break;

        case "text_editor":
            content = (
                <TextEditorApplication
                    {...applicationProps}
                />
            );
            break;

        case "file_manager":
            content = (
                <FileManagerApplication
                    {...applicationProps}
                />
            );
            break;

        case "settings":
            content = (
                <SettingsApplication
                    {...applicationProps}
                />
            );
            break;

        default:
            break;
    }

    return (
        <section
            className={[
                "vd-window",
                `vd-window-${app.id}`,
                active ? "active" : "",
                windowState.maximized
                    ? "maximized"
                    : "",
            ].join(" ")}
            style={{
                "--window-offset": `${index * 14}px`,
                zIndex: active ? 30 : 10 + index,
            }}
            onPointerDown={() =>
                focusApplication(app.id)
            }
        >
            <header className="vd-window-titlebar">
                <div className="vd-window-title">
                    <app.icon size={18} />

                    <span>{app.name}</span>
                </div>

                <div className="vd-window-controls">
                    <button
                        type="button"
                        title="Minimize"
                        aria-label={`Minimize ${app.name}`}
                        onClick={() =>
                            minimizeApplication(
                                app.id
                            )
                        }
                    >
                        <Minus size={16} />
                    </button>

                    <button
                        type="button"
                        title="Maximize or restore"
                        aria-label={`Maximize ${app.name}`}
                        onClick={() =>
                            toggleMaximize(
                                app.id
                            )
                        }
                    >
                        <Maximize2 size={15} />
                    </button>

                    <button
                        type="button"
                        className="vd-window-close"
                        title="Close"
                        aria-label={`Close ${app.name}`}
                        onClick={() =>
                            closeApplication(
                                app.id
                            )
                        }
                    >
                        <X size={17} />
                    </button>
                </div>
            </header>

            <div className="vd-window-content">
                {content}
            </div>
        </section>
    );
}

// ============================================================
// VIRTUAL DESKTOP
// ============================================================

function VirtualDesktop({
    workspace,
    update,
    disabled,
    notify,
}) {
    const [startMenuOpen, setStartMenuOpen] =
        useState(false);

    const [booting, setBooting] =
        useState(false);

    const [currentTime, setCurrentTime] =
        useState(new Date());

    const bootTimerRef = useRef(null);

    const computer = workspace.computer;

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000 * 30);

        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        return () => {
            clearTimeout(bootTimerRef.current);
        };
    }, []);

    const wallpaper =
        WALLPAPERS.find(
            (item) =>
                item.id ===
                workspace.settings.wallpaper
        ) || WALLPAPERS[0];

    function powerOn() {
        if (disabled || booting) return;

        setBooting(true);

        const accepted = update((draft) => {
            draft.computer.poweredOn = true;
            draft.computer.booted = false;
        });

        if (!accepted) {
            setBooting(false);
            return;
        }

        bootTimerRef.current = setTimeout(() => {
            update((draft) => {
                draft.computer.poweredOn = true;
                draft.computer.booted = true;
                draft.computer.bootCompleted = true;
            });

            setBooting(false);

            notify(
                "AB Virtual OS started successfully."
            );
        }, 1400);
    }

    function powerOff() {
        if (disabled) return;

        clearTimeout(bootTimerRef.current);

        setBooting(false);
        setStartMenuOpen(false);

        update((draft) => {
            draft.computer.poweredOn = false;
            draft.computer.booted = false;
            draft.windows = [];
            draft.activeWindow = "";
        });

        notify(
            "The virtual computer has shut down."
        );
    }

    function openApplication(id) {
        if (
            disabled ||
            !computer.poweredOn ||
            !computer.booted
        ) {
            return;
        }

        if (
            !APPLICATIONS.some(
                (app) => app.id === id
            )
        ) {
            return;
        }

        update((draft) => {
            const existing = draft.windows.find(
                (window) => window.id === id
            );

            if (existing) {
                existing.minimized = false;
            } else {
                draft.windows.push({
                    id,
                    minimized: false,
                    maximized: false,
                });
            }

            draft.activeWindow = id;

            if (
                !draft.openedApplications.includes(
                    id
                )
            ) {
                draft.openedApplications.push(
                    id
                );
            }
        });

        setStartMenuOpen(false);
    }

    function focusApplication(id) {
        if (
            workspace.activeWindow === id ||
            disabled
        ) {
            return;
        }

        update((draft) => {
            draft.activeWindow = id;
        });
    }

    function closeApplication(id) {
        if (disabled) return;

        update((draft) => {
            draft.windows =
                draft.windows.filter(
                    (window) => window.id !== id
                );

            if (
                draft.activeWindow === id
            ) {
                const remaining =
                    draft.windows.filter(
                        (window) =>
                            !window.minimized
                    );

                draft.activeWindow =
                    remaining.at(-1)?.id || "";
            }
        });
    }

    function minimizeApplication(id) {
        if (disabled) return;

        update((draft) => {
            const window = draft.windows.find(
                (item) => item.id === id
            );

            if (window) {
                window.minimized = true;
            }

            if (
                draft.activeWindow === id
            ) {
                const remaining =
                    draft.windows.filter(
                        (item) =>
                            !item.minimized
                    );

                draft.activeWindow =
                    remaining.at(-1)?.id || "";
            }
        });
    }

    function toggleMaximize(id) {
        if (disabled) return;

        update((draft) => {
            const window = draft.windows.find(
                (item) => item.id === id
            );

            if (window) {
                window.maximized =
                    !window.maximized;

                draft.activeWindow = id;
            }
        });
    }

    return (
        <div className="vd-monitor">
            <div className="vd-monitor-top">
                <div>
                    <span
                        className={`vd-monitor-led ${computer.poweredOn
                                ? "on"
                                : ""
                            }`}
                    />

                    <strong>
                        AB Virtual Computer
                    </strong>
                </div>

                <button
                    type="button"
                    className={`vd-power-button ${computer.poweredOn
                            ? "powered"
                            : ""
                        }`}
                    disabled={disabled || booting}
                    onClick={
                        computer.poweredOn &&
                            computer.booted
                            ? powerOff
                            : powerOn
                    }
                    title="Computer power"
                >
                    <Power size={18} />

                    {computer.poweredOn &&
                        computer.booted
                        ? "Shut down"
                        : "Power on"}
                </button>
            </div>

            <div
                className={`vd-screen ${workspace.settings.theme ===
                        "light"
                        ? "light-theme"
                        : "dark-theme"
                    }`}
            >
                {!computer.poweredOn ? (
                    <div className="vd-powered-off">
                        <Monitor size={74} />

                        <h2>
                            Computer is powered off
                        </h2>

                        <p>
                            Start the computer to load
                            the operating system.
                        </p>

                        <button
                            type="button"
                            className="vd-primary-button"
                            disabled={disabled}
                            onClick={powerOn}
                        >
                            <Power size={19} />
                            Start computer
                        </button>
                    </div>
                ) : !computer.booted ? (
                    <div className="vd-boot-screen">
                        <div className="vd-os-logo">
                            AB
                        </div>

                        <h2>AB Virtual OS</h2>

                        <p>
                            {booting
                                ? "Loading operating system..."
                                : "Operating system is not loaded."}
                        </p>

                        {booting ? (
                            <div className="vd-boot-progress">
                                <span />
                            </div>
                        ) : (
                            <button
                                type="button"
                                className="vd-primary-button"
                                disabled={disabled}
                                onClick={powerOn}
                            >
                                <Play size={17} />
                                Continue startup
                            </button>
                        )}
                    </div>
                ) : (
                    <div
                        className="vd-desktop"
                        style={{
                            background:
                                wallpaper.background,
                        }}
                    >
                        <div
                            className="vd-desktop-brightness"
                            style={{
                                filter: `brightness(${workspace.settings
                                        .brightness / 100
                                    })`,
                            }}
                        >
                            <div className="vd-desktop-brand">
                                <div className="vd-os-logo">
                                    AB
                                </div>

                                <h2>
                                    AB Virtual OS
                                </h2>

                                <p>
                                    Education Edition
                                </p>
                            </div>

                            <div className="vd-desktop-icons">
                                {APPLICATIONS.map(
                                    (app) => (
                                        <button
                                            type="button"
                                            key={app.id}
                                            className="vd-desktop-shortcut"
                                            disabled={
                                                disabled
                                            }
                                            onClick={() =>
                                                openApplication(
                                                    app.id
                                                )
                                            }
                                        >
                                            <AppIcon
                                                app={app}
                                                size={28}
                                            />

                                            <span>
                                                {
                                                    app.name
                                                }
                                            </span>
                                        </button>
                                    )
                                )}
                            </div>

                            {workspace.windows.map(
                                (
                                    windowState,
                                    index
                                ) => {
                                    const app =
                                        APPLICATIONS.find(
                                            (item) =>
                                                item.id ===
                                                windowState.id
                                        );

                                    if (!app) {
                                        return null;
                                    }

                                    return (
                                        <ApplicationWindow
                                            key={
                                                app.id
                                            }
                                            app={app}
                                            windowState={
                                                windowState
                                            }
                                            workspace={
                                                workspace
                                            }
                                            update={
                                                update
                                            }
                                            disabled={
                                                disabled
                                            }
                                            notify={
                                                notify
                                            }
                                            openApplication={
                                                openApplication
                                            }
                                            closeApplication={
                                                closeApplication
                                            }
                                            minimizeApplication={
                                                minimizeApplication
                                            }
                                            toggleMaximize={
                                                toggleMaximize
                                            }
                                            focusApplication={
                                                focusApplication
                                            }
                                            active={
                                                workspace.activeWindow ===
                                                app.id
                                            }
                                            index={
                                                index
                                            }
                                        />
                                    );
                                }
                            )}

                            {startMenuOpen && (
                                <div className="vd-start-menu">
                                    <div className="vd-start-header">
                                        <div className="vd-os-logo">
                                            AB
                                        </div>

                                        <div>
                                            <strong>
                                                Student
                                            </strong>

                                            <small>
                                                AB Virtual OS
                                            </small>
                                        </div>
                                    </div>

                                    <h4>
                                        Applications
                                    </h4>

                                    {APPLICATIONS.map(
                                        (app) => (
                                            <button
                                                type="button"
                                                key={
                                                    app.id
                                                }
                                                disabled={
                                                    disabled
                                                }
                                                onClick={() =>
                                                    openApplication(
                                                        app.id
                                                    )
                                                }
                                            >
                                                <AppIcon
                                                    app={
                                                        app
                                                    }
                                                    size={
                                                        20
                                                    }
                                                />

                                                <span>
                                                    {
                                                        app.name
                                                    }
                                                </span>
                                            </button>
                                        )
                                    )}

                                    <div className="vd-start-footer">
                                        <button
                                            type="button"
                                            disabled={
                                                disabled
                                            }
                                            onClick={
                                                powerOff
                                            }
                                        >
                                            <Power
                                                size={
                                                    18
                                                }
                                            />

                                            Shut down
                                        </button>
                                    </div>
                                </div>
                            )}

                            <footer className="vd-taskbar">
                                <button
                                    type="button"
                                    className={`vd-start-button ${startMenuOpen
                                            ? "selected"
                                            : ""
                                        }`}
                                    aria-label="Open start menu"
                                    onClick={() =>
                                        setStartMenuOpen(
                                            (value) =>
                                                !value
                                        )
                                    }
                                >
                                    <LayoutGrid
                                        size={22}
                                    />
                                </button>

                                <div className="vd-taskbar-apps">
                                    {APPLICATIONS.map(
                                        (app) => {
                                            const isOpen =
                                                workspace.windows.some(
                                                    (
                                                        window
                                                    ) =>
                                                        window.id ===
                                                        app.id
                                                );

                                            return (
                                                <button
                                                    type="button"
                                                    key={
                                                        app.id
                                                    }
                                                    disabled={
                                                        disabled
                                                    }
                                                    title={
                                                        app.name
                                                    }
                                                    aria-label={`Open ${app.name}`}
                                                    className={[
                                                        "vd-taskbar-app",
                                                        isOpen
                                                            ? "open"
                                                            : "",
                                                        workspace.activeWindow ===
                                                            app.id
                                                            ? "active"
                                                            : "",
                                                    ].join(
                                                        " "
                                                    )}
                                                    onClick={() =>
                                                        openApplication(
                                                            app.id
                                                        )
                                                    }
                                                >
                                                    <app.icon
                                                        size={
                                                            20
                                                        }
                                                    />
                                                </button>
                                            );
                                        }
                                    )}
                                </div>

                                <div className="vd-system-tray">
                                    <Wifi
                                        size={16}
                                    />

                                    <Volume2
                                        size={16}
                                    />

                                    <div className="vd-clock">
                                        <strong>
                                            {currentTime.toLocaleTimeString(
                                                [],
                                                {
                                                    hour: "2-digit",
                                                    minute: "2-digit",
                                                }
                                            )}
                                        </strong>

                                        <small>
                                            {currentTime.toLocaleDateString()}
                                        </small>
                                    </div>
                                </div>
                            </footer>
                        </div>
                    </div>
                )}
            </div>

            <div className="vd-monitor-bottom">
                <span>
                    AB TECHNOLOGIES
                </span>

                <span>
                    {computer.poweredOn
                        ? "SYSTEM ONLINE"
                        : "STANDBY"}
                </span>
            </div>
        </div>
    );
}

// ============================================================
// LEARNING SECTION
// ============================================================

function LearningSection({
    workspace,
    update,
    disabled,
}) {
    return (
        <div className="vd-learning-section">
            <div className="vd-section-intro">
                <span className="vd-eyebrow">
                    UNDERSTANDING SOFTWARE
                </span>

                <h2>
                    What makes a computer work?
                </h2>

                <p>
                    Hardware is the physical part
                    of a computer. Software is the
                    collection of programs and
                    instructions that makes the
                    hardware perform useful tasks.
                </p>
            </div>

            <div className="vd-concept-grid">
                {SOFTWARE_CONCEPTS.map(
                    (concept) => {
                        const Icon = concept.icon;

                        const studied =
                            workspace.studiedConcepts.includes(
                                concept.id
                            );

                        return (
                            <article
                                key={concept.id}
                                className="vd-concept-card"
                            >
                                <div className="vd-concept-icon">
                                    <Icon size={27} />
                                </div>

                                <h3>
                                    {concept.title}
                                </h3>

                                <p>
                                    {
                                        concept.description
                                    }
                                </p>

                                <div className="vd-example-list">
                                    <strong>
                                        Examples
                                    </strong>

                                    {concept.examples.map(
                                        (example) => (
                                            <span
                                                key={
                                                    example
                                                }
                                            >
                                                <Check
                                                    size={
                                                        14
                                                    }
                                                />

                                                {
                                                    example
                                                }
                                            </span>
                                        )
                                    )}
                                </div>

                                <button
                                    type="button"
                                    disabled={
                                        disabled ||
                                        studied
                                    }
                                    className={
                                        studied
                                            ? "vd-studied-button"
                                            : "vd-secondary-button"
                                    }
                                    onClick={() =>
                                        update(
                                            (draft) => {
                                                draft.studiedConcepts.push(
                                                    concept.id
                                                );
                                            }
                                        )
                                    }
                                >
                                    {studied ? (
                                        <>
                                            <CheckCircle2
                                                size={
                                                    17
                                                }
                                            />
                                            Studied
                                        </>
                                    ) : (
                                        <>
                                            <BookOpen
                                                size={
                                                    17
                                                }
                                            />
                                            Mark as studied
                                        </>
                                    )}
                                </button>
                            </article>
                        );
                    }
                )}
            </div>

            <div className="vd-relationship">
                <h3>
                    How hardware and software work together
                </h3>

                <div className="vd-relationship-flow">
                    <div>
                        <Monitor size={32} />

                        <strong>
                            Hardware
                        </strong>

                        <small>
                            CPU, RAM, storage
                        </small>
                    </div>

                    <ArrowRight size={24} />

                    <div>
                        <Settings size={32} />

                        <strong>
                            System Software
                        </strong>

                        <small>
                            Operating system
                        </small>
                    </div>

                    <ArrowRight size={24} />

                    <div>
                        <LayoutGrid size={32} />

                        <strong>
                            Applications
                        </strong>

                        <small>
                            Calculator, editor
                        </small>
                    </div>

                    <ArrowRight size={24} />

                    <div>
                        <CheckCircle2 size={32} />

                        <strong>
                            User Tasks
                        </strong>

                        <small>
                            Work and learning
                        </small>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ============================================================
// ASSESSMENT
// ============================================================

function AssessmentSection({
    workspace,
    update,
    disabled,
}) {
    const [reviewIndex, setReviewIndex] =
        useState(workspace.questionIndex);

    const index = disabled
        ? reviewIndex
        : workspace.questionIndex;

    const question = QUESTIONS[index];

    const answered = getAnsweredCount(workspace);

    function navigate(nextIndex) {
        const next = Math.max(
            0,
            Math.min(
                QUESTIONS.length - 1,
                nextIndex
            )
        );

        if (disabled) {
            setReviewIndex(next);
        } else {
            update((draft) => {
                draft.questionIndex = next;
            });
        }
    }

    return (
        <div className="vd-assessment">
            <div className="vd-section-intro">
                <span className="vd-eyebrow">
                    KNOWLEDGE ASSESSMENT
                </span>

                <h2>
                    Test your understanding
                </h2>

                <p>
                    Answer all six questions about
                    computer software. Each question
                    is worth five points.
                </p>
            </div>

            <div className="vd-question-navigation">
                {QUESTIONS.map(
                    (item, questionIndex) => (
                        <button
                            type="button"
                            key={item.id}
                            className={[
                                index === questionIndex
                                    ? "active"
                                    : "",
                                workspace.answers[
                                    item.id
                                ]
                                    ? "answered"
                                    : "",
                            ].join(" ")}
                            onClick={() =>
                                navigate(
                                    questionIndex
                                )
                            }
                        >
                            {questionIndex + 1}

                            {workspace.answers[
                                item.id
                            ] && (
                                    <Check size={13} />
                                )}
                        </button>
                    )
                )}
            </div>

            <div className="vd-question-card">
                <div className="vd-question-meta">
                    <span>
                        Question {index + 1} of{" "}
                        {QUESTIONS.length}
                    </span>

                    <span>5 points</span>
                </div>

                <h3>{question.question}</h3>

                <div className="vd-question-options">
                    {question.options.map(
                        (option) => {
                            const selected =
                                workspace.answers[
                                question.id
                                ] === option.id;

                            return (
                                <button
                                    type="button"
                                    key={option.id}
                                    disabled={disabled}
                                    className={`vd-answer-option ${selected
                                            ? "selected"
                                            : ""
                                        }`}
                                    onClick={() =>
                                        update(
                                            (draft) => {
                                                draft.answers[
                                                    question.id
                                                ] =
                                                    option.id;
                                            }
                                        )
                                    }
                                >
                                    <span className="vd-option-letter">
                                        {option.id.toUpperCase()}
                                    </span>

                                    <span>
                                        {option.text}
                                    </span>

                                    {selected ? (
                                        <CheckCircle2
                                            size={21}
                                        />
                                    ) : (
                                        <Circle
                                            size={21}
                                        />
                                    )}
                                </button>
                            );
                        }
                    )}
                </div>

                <div className="vd-question-footer">
                    <button
                        type="button"
                        className="vd-secondary-button"
                        disabled={index === 0}
                        onClick={() =>
                            navigate(index - 1)
                        }
                    >
                        <ArrowLeft size={17} />

                        Previous
                    </button>

                    <span>
                        {answered}/{QUESTIONS.length}{" "}
                        answered
                    </span>

                    <button
                        type="button"
                        className="vd-primary-button"
                        disabled={
                            index ===
                            QUESTIONS.length - 1
                        }
                        onClick={() =>
                            navigate(index + 1)
                        }
                    >
                        Next

                        <ArrowRight size={17} />
                    </button>
                </div>
            </div>

            {answered === QUESTIONS.length && (
                <div className="vd-ready">
                    <CheckCircle2 size={24} />

                    <div>
                        <strong>
                            Assessment completed
                        </strong>

                        <p>
                            Complete any remaining
                            practical activities and
                            submit your laboratory
                            using the main submission
                            button.
                        </p>
                    </div>
                </div>
            )}

            <div className="vd-information">
                <Info size={20} />

                <p>
                    After submission, you will see
                    your selected answers, the
                    correct answers and explanations
                    for all six questions.
                </p>
            </div>
        </div>
    );
}

// ============================================================
// MAIN LABORATORY ENGINE
// ============================================================

export default function VirtualDesktopLab({
    state,
    configuration = {},
    disabled = false,
    onChange,
}) {
    const { workspace, update } =
        useDesktopWorkspace(
            state,
            onChange,
            disabled
        );

    const [notification, setNotification] =
        useState(null);

    const [confirmReset, setConfirmReset] =
        useState(false);

    const [reviewSection, setReviewSection] =
        useState(workspace.activeSection);

    const notificationTimerRef = useRef(null);

    const section = disabled
        ? reviewSection
        : workspace.activeSection;

    const tasks = getTasks(workspace);

    const completed = tasks.filter(
        (task) => task.completed
    ).length;

    const answered = getAnsweredCount(workspace);

    const progress = Math.round(
        ((completed + answered) /
            (tasks.length + QUESTIONS.length)) *
        100
    );

    useEffect(() => {
        return () => {
            clearTimeout(
                notificationTimerRef.current
            );
        };
    }, []);

    function notify(
        message,
        type = "success"
    ) {
        clearTimeout(
            notificationTimerRef.current
        );

        setNotification({
            message,
            type,
        });

        notificationTimerRef.current =
            setTimeout(() => {
                setNotification(null);
            }, 3500);
    }

    function changeSection(id) {
        if (disabled) {
            setReviewSection(id);
        } else {
            update((draft) => {
                draft.activeSection = id;
            });
        }
    }

    function resetLaboratory() {
        if (disabled) return;

        update(
            clone(EMPTY_VIRTUAL_DESKTOP)
        );

        setConfirmReset(false);

        notify("Laboratory workspace reset.");
    }

    return (
        <div className="vd-lab">
            <header className="vd-lab-header">
                <div className="vd-header-content">
                    <div className="vd-header-icon">
                        <Monitor size={32} />
                    </div>

                    <div>
                        <span className="vd-eyebrow">
                            AB TECH BRIDGE ACADEMY
                        </span>

                        <h1>
                            AB Virtual OS Laboratory
                        </h1>

                        <p>
                            {configuration.description ||
                                "Explore computer software through a working virtual operating system."}
                        </p>
                    </div>
                </div>

                <div className="vd-header-actions">
                    <div className="vd-progress-ring">
                        <svg
                            viewBox="0 0 48 48"
                            aria-hidden="true"
                        >
                            <circle
                                cx="24"
                                cy="24"
                                r="20"
                                fill="none"
                                stroke="#1e293b"
                                strokeWidth="4"
                            />

                            <circle
                                cx="24"
                                cy="24"
                                r="20"
                                fill="none"
                                stroke="#38bdf8"
                                strokeWidth="4"
                                strokeLinecap="round"
                                strokeDasharray={`${(progress / 100) *
                                    125.66
                                    } 125.66`}
                                transform="rotate(-90 24 24)"
                            />
                        </svg>

                        <strong>
                            {progress}%
                        </strong>
                    </div>

                    {!disabled && (
                        <button
                            type="button"
                            className="vd-reset-button"
                            onClick={() =>
                                setConfirmReset(
                                    true
                                )
                            }
                        >
                            <RotateCcw size={17} />

                            Reset
                        </button>
                    )}
                </div>
            </header>

            {disabled && (
                <div className="vd-review-notice">
                    <Info size={18} />

                    Completed attempt — your saved
                    workspace is available for
                    review.
                </div>
            )}

            <nav
                className="vd-section-tabs"
                aria-label="Laboratory sections"
            >
                {SECTIONS.map((item) => {
                    const Icon = item.icon;

                    return (
                        <button
                            type="button"
                            key={item.id}
                            className={
                                section === item.id
                                    ? "active"
                                    : ""
                            }
                            onClick={() =>
                                changeSection(
                                    item.id
                                )
                            }
                        >
                            <Icon size={19} />

                            {item.title}
                        </button>
                    );
                })}
            </nav>

            <div className="vd-lab-layout">
                <div className="vd-main-content">
                    {section === "desktop" && (
                        <VirtualDesktop
                            workspace={workspace}
                            update={update}
                            disabled={disabled}
                            notify={notify}
                        />
                    )}

                    {section === "learn" && (
                        <LearningSection
                            workspace={workspace}
                            update={update}
                            disabled={disabled}
                        />
                    )}

                    {section === "assessment" && (
                        <AssessmentSection
                            workspace={workspace}
                            update={update}
                            disabled={disabled}
                        />
                    )}
                </div>

                <ActivityChecklist
                    workspace={workspace}
                />
            </div>

            {notification && (
                <div
                    role="status"
                    className={`vd-notification ${notification.type}`}
                >
                    {notification.type ===
                        "error" ? (
                        <AlertCircle size={21} />
                    ) : (
                        <CheckCircle2 size={21} />
                    )}

                    <span>
                        {notification.message}
                    </span>

                    <button
                        type="button"
                        aria-label="Dismiss notification"
                        onClick={() =>
                            setNotification(null)
                        }
                    >
                        <X size={17} />
                    </button>
                </div>
            )}

            {confirmReset && (
                <div className="vd-reset-overlay">
                    <div
                        className="vd-reset-dialog"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Reset laboratory"
                    >
                        <RotateCcw size={34} />

                        <h3>
                            Reset laboratory?
                        </h3>

                        <p>
                            This will clear your
                            virtual computer,
                            documents, activities and
                            assessment answers for
                            this attempt.
                        </p>

                        <div className="vd-app-toolbar">
                            <button
                                type="button"
                                onClick={() =>
                                    setConfirmReset(
                                        false
                                    )
                                }
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="vd-danger-button"
                                onClick={
                                    resetLaboratory
                                }
                            >
                                Reset workspace
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}