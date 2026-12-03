import React, {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import {
    Monitor,
    Laptop,
    Tablet,
    Smartphone,
    Power,
    RotateCcw,
    CheckCircle2,
    ChevronRight,
    ChevronLeft,
    MousePointer2,
    Compass,
    Trophy,
    Info,
    Lightbulb,
    Maximize2,
    Minimize2,
    X,
    Lock,
    AlertCircle,
    BookOpen,
} from "lucide-react";

import "./ComputerDiscoveryLab.css";

/* ============================================================
   AB TECH BRIDGE ACADEMY

   FORM 1 · TERM 1 · LESSON 1
   WHAT IS A COMPUTER?

   Dedicated interactive computer discovery laboratory.
============================================================ */

const DEVICES = [
    {
        id: "desktop",
        name: "Desktop",
        title: "Desktop computer",
        icon: Monitor,

        description:
            "A desktop is a computer designed to be used in one place, usually on a desk.",

        fact:
            "A desktop is a computer because it can follow instructions and process data.",

        parts: [
            {
                id: "monitor",
                name: "Monitor",
                description:
                    "The screen where information is displayed.",
            },
            {
                id: "system_unit",
                name: "System unit",
                description:
                    "The main box containing the electronic components of the computer.",
            },
            {
                id: "keyboard",
                name: "Keyboard",
                description:
                    "Allows you to enter letters and numbers.",
            },
            {
                id: "mouse",
                name: "Mouse",
                description:
                    "Allows you to point at and select things on the screen.",
            },
        ],
    },

    {
        id: "laptop",
        name: "Laptop",
        title: "Laptop computer",
        icon: Laptop,

        description:
            "A laptop is a portable computer with a screen and keyboard built into one device.",

        fact:
            "A laptop is a computer even though it is smaller and easier to carry than a desktop.",

        parts: [
            {
                id: "screen",
                name: "Screen",
                description:
                    "Displays information on the laptop.",
            },
            {
                id: "keyboard",
                name: "Keyboard",
                description:
                    "Allows you to enter letters and numbers.",
            },
            {
                id: "touchpad",
                name: "Touchpad",
                description:
                    "Allows you to control the pointer with your finger.",
            },
        ],
    },

    {
        id: "tablet",
        name: "Tablet",
        title: "Tablet computer",
        icon: Tablet,

        description:
            "A tablet is a portable computer that can be operated by touching its screen.",

        fact:
            "A computer does not need a separate keyboard or mouse to be a computer.",

        parts: [
            {
                id: "touchscreen",
                name: "Touchscreen",
                description:
                    "Displays information and responds to your touch.",
            },
            {
                id: "camera",
                name: "Camera",
                description:
                    "Allows the tablet to capture pictures.",
            },
        ],
    },

    {
        id: "smartphone",
        name: "Smartphone",
        title: "Smartphone",
        icon: Smartphone,

        description:
            "A smartphone is a small handheld computer that can also make phone calls.",

        fact:
            "A smartphone is a computer because it follows instructions and processes information.",

        parts: [
            {
                id: "touchscreen",
                name: "Touchscreen",
                description:
                    "Displays information and responds to your finger.",
            },
            {
                id: "camera",
                name: "Camera",
                description:
                    "Allows the smartphone to capture pictures.",
            },
        ],
    },
];

/* ============================================================
   RECOGNITION ACTIVITY
============================================================ */

const OBJECTS = [
    {
        id: "desktop",
        name: "Desktop computer",
        icon: Monitor,
        computer: true,
        explanation:
            "A desktop is an electronic device that follows instructions and processes data.",
    },
    {
        id: "chair",
        name: "Chair",
        emoji: "🪑",
        computer: false,
        explanation:
            "An ordinary chair is furniture. It does not follow computer instructions or process data.",
    },
    {
        id: "laptop",
        name: "Laptop",
        icon: Laptop,
        computer: true,
        explanation:
            "A laptop is a portable computer. It can follow instructions and process information.",
    },
    {
        id: "spoon",
        name: "Spoon",
        emoji: "🥄",
        computer: false,
        explanation:
            "An ordinary spoon is an eating utensil. It cannot process data according to instructions.",
    },
    {
        id: "tablet",
        name: "Tablet",
        icon: Tablet,
        computer: true,
        explanation:
            "A tablet is a computer that can be operated using its touchscreen.",
    },
    {
        id: "smartphone",
        name: "Smartphone",
        icon: Smartphone,
        computer: true,
        explanation:
            "A smartphone is a small handheld computer. Its size does not stop it from being a computer.",
    },
];

/* ============================================================
   ASSESSMENT

   IMPORTANT:
   Existing question IDs and answer values are preserved.
============================================================ */

const QUESTIONS = [
    {
        id: "identify_1",
        group: "identification",

        text:
            "Which computer is usually kept on a desk and may have a separate monitor?",

        hint:
            "Think about the computer that normally stays in one place.",

        options: [
            ["desktop", "Desktop"],
            ["laptop", "Laptop"],
            ["tablet", "Tablet"],
            ["smartphone", "Smartphone"],
        ],
    },

    {
        id: "identify_2",
        group: "identification",

        text:
            "Which computer has a built-in keyboard and can be folded closed?",

        hint:
            "Think about the portable computer with a screen attached to its keyboard.",

        options: [
            ["tablet", "Tablet"],
            ["desktop", "Desktop"],
            ["laptop", "Laptop"],
            ["smartphone", "Smartphone"],
        ],
    },

    {
        id: "desktop",
        group: "matching",

        text:
            "Choose the description that matches a desktop computer.",

        hint:
            "A desktop computer is usually designed to remain in one place.",

        options: [
            ["office", "Usually kept on a desk"],
            [
                "portable",
                "Portable with a built-in keyboard",
            ],
        ],
    },

    {
        id: "laptop",
        group: "matching",

        text:
            "Choose the description that matches a laptop.",

        hint:
            "A laptop can be carried from one place to another.",

        options: [
            ["office", "Usually kept on a desk"],
            [
                "portable",
                "Portable with a built-in keyboard",
            ],
        ],
    },

    {
        id: "scenario_1",
        group: "scenarios",

        text:
            "Which computer can a student easily carry to school and use with its built-in physical keyboard?",

        hint:
            "Think about a portable computer with a screen and physical keyboard built together.",

        options: [
            ["desktop", "Desktop"],
            ["smartphone", "Smartphone"],
            ["laptop", "Laptop"],
            ["tablet", "Tablet"],
        ],
    },

    {
        id: "scenario_2",
        group: "scenarios",

        text:
            "Which of these computers normally fits inside your pocket?",

        hint:
            "Think about the smallest computer you explored.",

        options: [
            ["desktop", "Desktop"],
            ["laptop", "Laptop"],
            ["smartphone", "Smartphone"],
            ["tablet", "Tablet"],
        ],
    },
];

const SECTION_IDS = [
    "discover",
    "recognize",
    "challenge",
];

/* ============================================================
   WORKSPACE UTILITIES
============================================================ */

export const EMPTY_DISCOVERY = {
    activeSection: "discover",

    selectedDevice: "desktop",

    selectedPart: "",

    exploredDevices: [],

    inspectedParts: [],

    poweredDevices: {},

    classification: {},

    identification: {},

    matching: {},

    scenarios: {},

    classificationIndex: 0,

    questionIndex: 0,
};

function createEmptyWorkspace() {
    return {
        ...EMPTY_DISCOVERY,

        exploredDevices: [],

        inspectedParts: [],

        poweredDevices: {},

        classification: {},

        identification: {},

        matching: {},

        scenarios: {},
    };
}

function safeObject(value) {
    return (
        value &&
        typeof value === "object" &&
        !Array.isArray(value)
    )
        ? value
        : {};
}

function safeArray(value) {
    return Array.isArray(value)
        ? value
        : [];
}

function uniqueArray(value) {
    return [
        ...new Set(
            safeArray(value)
        ),
    ];
}

function clampIndex(value, length) {
    const index = Number(value);

    if (!Number.isInteger(index)) {
        return 0;
    }

    return Math.max(
        0,
        Math.min(index, length - 1)
    );
}

function normalizeState(value) {
    const source = safeObject(value);

    const selectedDevice =
        DEVICES.some(
            item =>
                item.id === source.selectedDevice
        )
            ? source.selectedDevice
            : "desktop";

    const device =
        DEVICES.find(
            item =>
                item.id === selectedDevice
        ) || DEVICES[0];

    const selectedPart =
        device.parts.some(
            part =>
                part.id === source.selectedPart
        )
            ? source.selectedPart
            : "";

    return {
        ...createEmptyWorkspace(),

        ...source,

        activeSection:
            SECTION_IDS.includes(
                source.activeSection
            )
                ? source.activeSection
                : "discover",

        selectedDevice,

        selectedPart,

        exploredDevices:
            uniqueArray(
                source.exploredDevices
            ).filter(id =>
                DEVICES.some(
                    item => item.id === id
                )
            ),

        inspectedParts:
            uniqueArray(
                source.inspectedParts
            ),

        poweredDevices: {
            ...safeObject(
                source.poweredDevices
            ),
        },

        classification: {
            ...safeObject(
                source.classification
            ),
        },

        identification: {
            ...safeObject(
                source.identification
            ),
        },

        matching: {
            ...safeObject(
                source.matching
            ),
        },

        scenarios: {
            ...safeObject(
                source.scenarios
            ),
        },

        classificationIndex:
            clampIndex(
                source.classificationIndex,
                OBJECTS.length
            ),

        questionIndex:
            clampIndex(
                source.questionIndex,
                QUESTIONS.length
            ),
    };
}

function snapshot(value) {
    return JSON.stringify(value);
}

function hasValidAnswer(
    workspace,
    question
) {
    const answer =
        workspace[question.group]?.[
        question.id
        ];

    return question.options.some(
        ([value]) => value === answer
    );
}

/* ============================================================
   PROGRESS AND COMPLETION
============================================================ */

function getProgress(workspace) {
    const s = normalizeState(workspace);

    const exploredCount =
        DEVICES.filter(item =>
            s.exploredDevices.includes(
                item.id
            )
        ).length;

    const classifiedCount =
        OBJECTS.filter(
            item =>
                typeof s.classification[
                item.id
                ] === "boolean"
        ).length;

    const correctClassificationCount =
        OBJECTS.filter(
            item =>
                s.classification[item.id] ===
                item.computer
        ).length;

    const answeredCount =
        QUESTIONS.filter(question =>
            hasValidAnswer(s, question)
        ).length;

    const total =
        DEVICES.length +
        OBJECTS.length +
        QUESTIONS.length;

    const completed =
        exploredCount +
        classifiedCount +
        answeredCount;

    return {
        exploredCount,

        classifiedCount,

        correctClassificationCount,

        answeredCount,

        total,

        completed,

        percentage:
            Math.round(
                (completed / total) * 100
            ),

        ready:
            exploredCount === DEVICES.length &&
            classifiedCount === OBJECTS.length &&
            answeredCount === QUESTIONS.length,
    };
}

export function discoveryReady(state) {
    return getProgress(state).ready;
}

/* ============================================================
   INTERACTIVE WORKSPACE HOOK

   This is the important interaction correction.

   1. Update the workspace reference immediately.
   2. Update the local UI immediately.
   3. Send the complete engine object to the parent.
   4. Synchronize restored server state.
============================================================ */

function useDiscoveryWorkspace({
    state,
    onChange,
    disabled,
}) {
    const [workspace, setWorkspace] =
        useState(() =>
            normalizeState(state)
        );

    const workspaceRef = useRef(workspace);

    const onChangeRef = useRef(onChange);

    const disabledRef = useRef(disabled);

    const incomingSnapshotRef =
        useRef(
            snapshot(
                normalizeState(state)
            )
        );

    const pendingSnapshotsRef =
        useRef([]);

    const [syncError, setSyncError] =
        useState("");

    useEffect(() => {
        onChangeRef.current = onChange;
    }, [onChange]);

    useEffect(() => {
        disabledRef.current = disabled;
    }, [disabled]);

    /*
     * Restore externally supplied workspace state.
     *
     * Parent acknowledgements must not overwrite
     * a more recent local interaction.
     */

    useEffect(() => {
        const incoming =
            normalizeState(state);

        const incomingSnapshot =
            snapshot(incoming);

        if (
            incomingSnapshot ===
            incomingSnapshotRef.current
        ) {
            return;
        }

        incomingSnapshotRef.current =
            incomingSnapshot;

        const currentSnapshot =
            snapshot(
                workspaceRef.current
            );

        if (
            incomingSnapshot ===
            currentSnapshot
        ) {
            pendingSnapshotsRef.current = [];
            return;
        }

        const pendingIndex =
            pendingSnapshotsRef.current.indexOf(
                incomingSnapshot
            );

        if (pendingIndex !== -1) {
            pendingSnapshotsRef.current =
                pendingSnapshotsRef.current.slice(
                    pendingIndex + 1
                );

            return;
        }

        /*
         * An external restore or reset.
         */

        pendingSnapshotsRef.current = [];

        workspaceRef.current = incoming;

        setWorkspace(incoming);

        setSyncError("");
    }, [state]);

    const commit = useCallback(
        (change, options = {}) => {
            if (disabledRef.current) {
                return false;
            }

            if (
                typeof onChangeRef.current !==
                "function"
            ) {
                setSyncError(
                    "The laboratory workspace is not connected. Please reload the laboratory."
                );

                return false;
            }

            const previous =
                workspaceRef.current;

            let resolved;

            try {
                resolved =
                    typeof change === "function"
                        ? change(previous)
                        : change;
            } catch (error) {
                console.error(
                    "Discovery workspace update failed:",
                    error
                );

                setSyncError(
                    "Unable to update this activity."
                );

                return false;
            }

            const next =
                normalizeState(
                    options.replace
                        ? resolved
                        : {
                            ...previous,
                            ...safeObject(resolved),
                        }
                );

            const nextSnapshot =
                snapshot(next);

            if (
                nextSnapshot ===
                snapshot(previous)
            ) {
                return true;
            }

            /*
             * Update immediately.
             */

            workspaceRef.current = next;

            setWorkspace(next);

            setSyncError("");

            pendingSnapshotsRef.current = [
                ...pendingSnapshotsRef.current,
                nextSnapshot,
            ].slice(-30);

            /*
             * Send an OBJECT to StudentLabPage.
             */

            try {
                onChangeRef.current(next);

                return true;
            } catch (error) {
                console.error(
                    "Parent workspace synchronization failed:",
                    error
                );

                pendingSnapshotsRef.current = [];

                workspaceRef.current =
                    previous;

                setWorkspace(previous);

                setSyncError(
                    "Your activity could not be synchronized. Please try again."
                );

                return false;
            }
        },
        []
    );

    const reset = useCallback(() => {
        return commit(
            createEmptyWorkspace(),
            {
                replace: true,
            }
        );
    }, [commit]);

    return {
        workspace,

        workspaceRef,

        commit,

        reset,

        syncError,
    };
}

/* ============================================================
   SVG HOTSPOT
============================================================ */

function Hotspot({
    id,
    label,
    selected,
    onSelect,
    children,
}) {
    const active = selected === id;

    function activate(event) {
        event.stopPropagation();

        onSelect?.(id);
    }

    return (
        <g
            role="button"
            tabIndex={0}
            aria-label={`Inspect ${label}`}
            aria-pressed={active}
            className={
                `cd-hotspot ${active
                    ? "cd-hotspot-active"
                    : ""
                }`
            }
            onClick={activate}
            onKeyDown={event => {
                if (
                    event.key === "Enter" ||
                    event.key === " "
                ) {
                    event.preventDefault();

                    activate(event);
                }
            }}
        >
            <title>{label}</title>

            {children}
        </g>
    );
}

/* ============================================================
   COMPUTER SCREEN

   Simple power demonstration.

   No operating systems or applications.
============================================================ */

function ComputerScreen({
    x,
    y,
    width,
    height,
    powered,
}) {
    const centerX =
        x + width / 2;

    const centerY =
        y + height / 2;

    const radius =
        Math.min(width, height);

    return (
        <g pointerEvents="none">
            <rect
                x={x}
                y={y}
                width={width}
                height={height}
                rx={8}
                fill={
                    powered
                        ? "#123f75"
                        : "#070e1a"
                }
                className="cd-screen"
            />

            {powered ? (
                <g className="cd-screen-content">
                    <circle
                        cx={centerX}
                        cy={y + height * 0.35}
                        r={radius * 0.17}
                        fill="#38bdf8"
                        opacity=".15"
                    />

                    <circle
                        cx={centerX}
                        cy={y + height * 0.35}
                        r={radius * 0.09}
                        fill="#38bdf8"
                        opacity=".4"
                    />

                    <circle
                        cx={centerX}
                        cy={y + height * 0.35}
                        r={radius * 0.045}
                        fill="#e0f2fe"
                    />

                    <text
                        x={centerX}
                        y={y + height * 0.64}
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize={
                            Math.min(
                                20,
                                width / 8
                            )
                        }
                        fontWeight="700"
                    >
                        Computer
                    </text>

                    <text
                        x={centerX}
                        y={y + height * 0.79}
                        textAnchor="middle"
                        fill="#bae6fd"
                        fontSize={
                            Math.min(
                                13,
                                width / 11
                            )
                        }
                    >
                        Powered on
                    </text>
                </g>
            ) : (
                <text
                    x={centerX}
                    y={centerY}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#64748b"
                    fontSize={
                        Math.min(
                            15,
                            width / 9
                        )
                    }
                >
                    Powered off
                </text>
            )}
        </g>
    );
}

/* ============================================================
   DESKTOP COMPUTER
============================================================ */

function DesktopModel({
    selected,
    powered,
    onSelect,
}) {
    return (
        <>
            {/* Floor shadow */}

            <ellipse
                cx="320"
                cy="367"
                rx="280"
                ry="24"
                fill="#000"
                opacity=".28"
            />

            {/* Monitor stand */}

            <rect
                x="220"
                y="244"
                width="46"
                height="63"
                rx="6"
                fill="#64748b"
            />

            <rect
                x="173"
                y="298"
                width="140"
                height="15"
                rx="7"
                fill="#94a3b8"
            />

            {/* Monitor */}

            <Hotspot
                id="monitor"
                label="Monitor"
                selected={selected}
                onSelect={onSelect}
            >
                <rect
                    className="cd-part-outline"
                    x="66"
                    y="53"
                    width="350"
                    height="207"
                    rx="15"
                    fill="#263449"
                    stroke="#64748b"
                    strokeWidth="3"
                />

                <ComputerScreen
                    x={80}
                    y={67}
                    width={322}
                    height={170}
                    powered={powered}
                />

                <circle
                    cx="242"
                    cy="248"
                    r="4"
                    fill={
                        powered
                            ? "#4ade80"
                            : "#475569"
                    }
                />
            </Hotspot>

            {/* System unit */}

            <Hotspot
                id="system_unit"
                label="System unit"
                selected={selected}
                onSelect={onSelect}
            >
                <path
                    d="
                        M456 68
                        L490 46
                        L590 46
                        L558 68 Z
                    "
                    fill="#475569"
                />

                <path
                    d="
                        M558 68
                        L590 46
                        L590 292
                        L558 315 Z
                    "
                    fill="#172033"
                />

                <rect
                    className="cd-part-outline"
                    x="456"
                    y="68"
                    width="102"
                    height="247"
                    rx="9"
                    fill="#253247"
                    stroke="#64748b"
                    strokeWidth="3"
                />

                <circle
                    cx="507"
                    cy="99"
                    r="13"
                    fill="#101827"
                    stroke={
                        powered
                            ? "#4ade80"
                            : "#64748b"
                    }
                    strokeWidth="3"
                />

                <path
                    d="
                        M507 91 V99
                        M501 94
                        A8 8 0 1 0 513 94
                    "
                    fill="none"
                    stroke={
                        powered
                            ? "#86efac"
                            : "#94a3b8"
                    }
                    strokeWidth="2"
                    strokeLinecap="round"
                />

                <rect
                    x="476"
                    y="129"
                    width="62"
                    height="9"
                    rx="3"
                    fill="#0f172a"
                />

                {[0, 1, 2, 3, 4].map(
                    index => (
                        <rect
                            key={index}
                            x="475"
                            y={190 + index * 15}
                            width="64"
                            height="5"
                            rx="2"
                            fill="#0f172a"
                        />
                    )
                )}

                <circle
                    cx="507"
                    cy="285"
                    r="3"
                    fill={
                        powered
                            ? "#38bdf8"
                            : "#475569"
                    }
                />
            </Hotspot>

            {/* Keyboard */}

            <Hotspot
                id="keyboard"
                label="Keyboard"
                selected={selected}
                onSelect={onSelect}
            >
                <path
                    className="cd-part-outline"
                    d="
                        M100 323
                        L374 323
                        L410 370
                        L68 370 Z
                    "
                    fill="#334155"
                    stroke="#64748b"
                    strokeWidth="3"
                />

                {Array.from({
                    length: 36,
                }).map((_, index) => {
                    const row =
                        Math.floor(index / 12);

                    const col =
                        index % 12;

                    return (
                        <rect
                            key={index}
                            x={105 + col * 23}
                            y={330 + row * 10}
                            width="17"
                            height="7"
                            rx="2"
                            fill="#94a3b8"
                        />
                    );
                })}

                <rect
                    x="172"
                    y="360"
                    width="125"
                    height="6"
                    rx="3"
                    fill="#cbd5e1"
                />
            </Hotspot>

            {/* Mouse */}

            <Hotspot
                id="mouse"
                label="Mouse"
                selected={selected}
                onSelect={onSelect}
            >
                <rect
                    className="cd-part-outline"
                    x="438"
                    y="327"
                    width="45"
                    height="58"
                    rx="22"
                    fill="#64748b"
                    stroke="#94a3b8"
                    strokeWidth="3"
                />

                <path
                    d="M460 330 V350"
                    stroke="#1e293b"
                    strokeWidth="2"
                />

                <rect
                    x="456"
                    y="334"
                    width="8"
                    height="13"
                    rx="4"
                    fill="#cbd5e1"
                />
            </Hotspot>
        </>
    );
}

/* ============================================================
   LAPTOP COMPUTER
============================================================ */

function LaptopModel({
    selected,
    powered,
    onSelect,
}) {
    return (
        <>
            <ellipse
                cx="320"
                cy="372"
                rx="275"
                ry="22"
                fill="#000"
                opacity=".28"
            />

            <Hotspot
                id="screen"
                label="Laptop screen"
                selected={selected}
                onSelect={onSelect}
            >
                <rect
                    className="cd-part-outline"
                    x="120"
                    y="35"
                    width="400"
                    height="251"
                    rx="17"
                    fill="#334155"
                    stroke="#94a3b8"
                    strokeWidth="3"
                />

                <ComputerScreen
                    x={136}
                    y={53}
                    width={368}
                    height={216}
                    powered={powered}
                />

                <circle
                    cx="320"
                    cy="44"
                    r="3"
                    fill="#0f172a"
                />
            </Hotspot>

            {/* Base */}

            <path
                d="
                    M120 285
                    L520 285
                    L588 370
                    L52 370 Z
                "
                fill="#94a3b8"
                stroke="#cbd5e1"
                strokeWidth="3"
            />

            <path
                d="
                    M52 370
                    L588 370
                    L572 382
                    L68 382 Z
                "
                fill="#475569"
            />

            {/* Keyboard */}

            <Hotspot
                id="keyboard"
                label="Laptop keyboard"
                selected={selected}
                onSelect={onSelect}
            >
                <path
                    className="cd-part-outline"
                    d="
                        M135 294
                        L505 294
                        L535 332
                        L105 332 Z
                    "
                    fill="#334155"
                    stroke="#64748b"
                    strokeWidth="2"
                />

                {Array.from({
                    length: 42,
                }).map((_, index) => (
                    <rect
                        key={index}
                        x={
                            143 +
                            (index % 14) * 25
                        }
                        y={
                            299 +
                            Math.floor(
                                index / 14
                            ) * 10
                        }
                        width="19"
                        height="7"
                        rx="2"
                        fill="#94a3b8"
                    />
                ))}
            </Hotspot>

            {/* Touchpad */}

            <Hotspot
                id="touchpad"
                label="Touchpad"
                selected={selected}
                onSelect={onSelect}
            >
                <rect
                    className="cd-part-outline"
                    x="258"
                    y="339"
                    width="124"
                    height="25"
                    rx="5"
                    fill="#64748b"
                    stroke="#cbd5e1"
                    strokeWidth="2"
                />
            </Hotspot>

            <circle
                cx="540"
                cy="348"
                r="3"
                fill={
                    powered
                        ? "#4ade80"
                        : "#475569"
                }
            />
        </>
    );
}

/* ============================================================
   TABLET AND SMARTPHONE
============================================================ */

function MobileModel({
    phone,
    selected,
    powered,
    onSelect,
}) {
    const x = phone ? 228 : 116;

    const y = phone ? 18 : 65;

    const width = phone ? 184 : 408;

    const height = phone ? 364 : 270;

    const screenX = x + 13;

    const screenY = y + 28;

    const screenWidth = width - 26;

    const screenHeight = height - 45;

    return (
        <>
            <ellipse
                cx="320"
                cy="382"
                rx={phone ? 110 : 225}
                ry="15"
                fill="#000"
                opacity=".28"
            />

            <rect
                x={x}
                y={y}
                width={width}
                height={height}
                rx={phone ? 28 : 20}
                fill="#334155"
                stroke="#94a3b8"
                strokeWidth="3"
            />

            <rect
                x={x + width}
                y={y + 75}
                width="5"
                height="35"
                rx="2"
                fill="#94a3b8"
            />

            <Hotspot
                id="touchscreen"
                label="Touchscreen"
                selected={selected}
                onSelect={onSelect}
            >
                <rect
                    className="cd-part-outline"
                    x={screenX}
                    y={screenY}
                    width={screenWidth}
                    height={screenHeight}
                    rx="12"
                    fill="#070e1a"
                    stroke="#475569"
                    strokeWidth="3"
                />

                <ComputerScreen
                    x={screenX + 3}
                    y={screenY + 3}
                    width={screenWidth - 6}
                    height={screenHeight - 6}
                    powered={powered}
                />
            </Hotspot>

            <Hotspot
                id="camera"
                label="Camera"
                selected={selected}
                onSelect={onSelect}
            >
                <circle
                    className="cd-part-outline"
                    cx="320"
                    cy={y + 14}
                    r="8"
                    fill="#0f172a"
                    stroke="#64748b"
                    strokeWidth="2"
                />

                <circle
                    cx="320"
                    cy={y + 14}
                    r="3"
                    fill="#38bdf8"
                />
            </Hotspot>

            <rect
                x={
                    x +
                    width / 2 -
                    25
                }
                y={y + height - 9}
                width="50"
                height="4"
                rx="2"
                fill="#94a3b8"
            />
        </>
    );
}

/* ============================================================
   RESPONSIVE COMPUTER VIEWER
============================================================ */

function ComputerViewer({
    device,
    powered,
    selectedPart,
    onSelect,
    onPower,
    disabled,
    expanded,
    onExpand,
}) {
    return (
        <div className="cd-viewer">
            <div className="cd-viewer-toolbar">
                <div className="cd-viewer-title">
                    <span
                        className={
                            `cd-status-dot ${powered
                                ? "is-on"
                                : ""
                            }`
                        }
                    />

                    <span>{device.title}</span>
                </div>

                <button
                    type="button"
                    className="cd-icon-button"
                    onClick={onExpand}
                    aria-pressed={expanded}
                    aria-label={
                        expanded
                            ? "Reduce computer viewer"
                            : "Expand computer viewer"
                    }
                    title={
                        expanded
                            ? "Reduce viewer"
                            : "Expand viewer"
                    }
                >
                    {expanded ? (
                        <Minimize2 size={18} />
                    ) : (
                        <Maximize2 size={18} />
                    )}
                </button>
            </div>

            <div className="cd-scene">
                <svg
                    viewBox="0 0 640 410"
                    preserveAspectRatio="xMidYMid meet"
                    className="cd-computer-svg"
                    aria-label={
                        `Interactive ${device.title}`
                    }
                >
                    {device.id === "desktop" && (
                        <DesktopModel
                            selected={selectedPart}
                            powered={powered}
                            onSelect={onSelect}
                        />
                    )}

                    {device.id === "laptop" && (
                        <LaptopModel
                            selected={selectedPart}
                            powered={powered}
                            onSelect={onSelect}
                        />
                    )}

                    {device.id === "tablet" && (
                        <MobileModel
                            phone={false}
                            selected={selectedPart}
                            powered={powered}
                            onSelect={onSelect}
                        />
                    )}

                    {device.id === "smartphone" && (
                        <MobileModel
                            phone
                            selected={selectedPart}
                            powered={powered}
                            onSelect={onSelect}
                        />
                    )}
                </svg>
            </div>

            <div className="cd-viewer-controls">
                <button
                    type="button"
                    disabled={disabled}
                    onClick={onPower}
                    aria-pressed={powered}
                    className={
                        `cd-power-button ${powered
                            ? "is-on"
                            : ""
                        }`
                    }
                >
                    <Power size={20} />

                    {powered
                        ? "Turn off"
                        : "Turn on"}
                </button>

                <div
                    className="cd-power-status"
                    aria-live="polite"
                >
                    <span
                        className={
                            `cd-status-dot ${powered
                                ? "is-on"
                                : ""
                            }`
                        }
                    />

                    {powered
                        ? "Computer is on"
                        : "Computer is off"}
                </div>
            </div>

            <div className="cd-viewer-hint">
                <MousePointer2 size={16} />

                <span>
                    Tap or click any visible part
                    of the computer.
                </span>
            </div>
        </div>
    );
}

/* ============================================================
   REUSABLE QUESTION NAVIGATION
============================================================ */

function QuestionNavigation({
    items,
    currentIndex,
    onSelect,
    isAnswered,
    label,
}) {
    return (
        <div
            className="cd-question-navigation"
            aria-label={`${label} navigation`}
        >
            {items.map((item, index) => {
                const active =
                    currentIndex === index;

                const answered =
                    isAnswered(item);

                return (
                    <button
                        key={
                            `${item.group || label}-${item.id}`
                        }
                        type="button"
                        aria-label={
                            `${label} ${index + 1}${answered
                                ? ", answered"
                                : ""
                            }`
                        }
                        aria-current={
                            active
                                ? "step"
                                : undefined
                        }
                        onClick={() =>
                            onSelect(index)
                        }
                        className={
                            `cd-number-button ${active
                                ? "is-active"
                                : ""
                            } ${answered
                                ? "is-answered"
                                : ""
                            }`
                        }
                    >
                        {index + 1}
                    </button>
                );
            })}
        </div>
    );
}

/* ============================================================
   PROGRESS PANEL
============================================================ */

function ProgressPanel({
    progress,
}) {
    return (
        <section className="cd-progress-panel">
            <div className="cd-progress-heading">
                <div>
                    <strong>
                        Discovery progress
                    </strong>

                    <p>
                        {progress.completed} of{" "}
                        {progress.total} activities
                    </p>
                </div>

                <span className="cd-progress-number">
                    {progress.percentage}%
                </span>
            </div>

            <div
                className="cd-progress-track"
                role="progressbar"
                aria-label="Discovery progress"
                aria-valuenow={progress.percentage}
                aria-valuemin={0}
                aria-valuemax={100}
            >
                <div
                    className="cd-progress-fill"
                    style={{
                        width:
                            `${progress.percentage}%`,
                    }}
                />
            </div>

            <div className="cd-progress-details">
                <span>
                    <Monitor size={15} />

                    {progress.exploredCount}/
                    {DEVICES.length} devices
                </span>

                <span>
                    <MousePointer2 size={15} />

                    {progress.classifiedCount}/
                    {OBJECTS.length} objects
                </span>

                <span>
                    <Trophy size={15} />

                    {progress.answeredCount}/
                    {QUESTIONS.length} answers
                </span>
            </div>
        </section>
    );
}

/* ============================================================
   MAIN LABORATORY
============================================================ */

export default function ComputerDiscoveryLab({
    state,
    onChange,
    configuration = {},
    disabled = false,
}) {
    const {
        workspace: s,

        commit,

        reset,

        syncError,
    } = useDiscoveryWorkspace({
        state,
        onChange,
        disabled,
    });

    /*
     * Review navigation is separate from saved answers.
     *
     * A completed attempt can still be explored,
     * but submitted answers cannot be modified.
     */

    const [reviewSection, setReviewSection] =
        useState(null);

    const [reviewDevice, setReviewDevice] =
        useState(null);

    const [reviewPart, setReviewPart] =
        useState(null);

    const [reviewQuestion, setReviewQuestion] =
        useState(null);

    const [
        reviewClassification,
        setReviewClassification,
    ] = useState(null);

    const [expanded, setExpanded] =
        useState(false);

    const [showHint, setShowHint] =
        useState(false);

    const [confirmReset, setConfirmReset] =
        useState(false);

    const section =
        disabled
            ? reviewSection || s.activeSection
            : s.activeSection;

    const selectedDevice =
        disabled
            ? reviewDevice || s.selectedDevice
            : s.selectedDevice;

    const selectedPart =
        disabled
            ? reviewPart ?? s.selectedPart
            : s.selectedPart;

    const questionIndex =
        disabled
            ? reviewQuestion ?? s.questionIndex
            : s.questionIndex;

    const classificationIndex =
        disabled
            ? reviewClassification ??
            s.classificationIndex
            : s.classificationIndex;

    const device =
        DEVICES.find(
            item =>
                item.id === selectedDevice
        ) || DEVICES[0];

    const part =
        device.parts.find(
            item =>
                item.id === selectedPart
        );

    const powered =
        s.poweredDevices[device.id] === true;

    const currentObject =
        OBJECTS[
        clampIndex(
            classificationIndex,
            OBJECTS.length
        )
        ];

    const currentQuestion =
        QUESTIONS[
        clampIndex(
            questionIndex,
            QUESTIONS.length
        )
        ];

    const classificationAnswer =
        s.classification[currentObject.id];

    const classificationCorrect =
        classificationAnswer ===
        currentObject.computer;

    const currentAnswer =
        s[currentQuestion.group]?.[
        currentQuestion.id
        ];

    const progress =
        getProgress(s);

    const ready =
        progress.ready;

    const connected =
        typeof onChange === "function";

    const editingDisabled =
        disabled || !connected;

    /* ========================================================
       CLEAR TEMPORARY REVIEW STATE
    ======================================================== */

    useEffect(() => {
        if (!disabled) {
            setReviewSection(null);

            setReviewDevice(null);

            setReviewPart(null);

            setReviewQuestion(null);

            setReviewClassification(null);
        }
    }, [disabled]);

    /* ========================================================
       SECTION NAVIGATION
    ======================================================== */

    function navigateSection(next) {
        if (!SECTION_IDS.includes(next)) {
            return;
        }

        setShowHint(false);

        if (disabled) {
            setReviewSection(next);

            return;
        }

        commit({
            activeSection: next,
        });
    }

    /* ========================================================
       DEVICE SELECTION
    ======================================================== */

    function selectDevice(id) {
        if (
            !DEVICES.some(
                item => item.id === id
            )
        ) {
            return;
        }

        if (disabled) {
            setReviewDevice(id);

            setReviewPart("");

            return;
        }

        commit(previous => ({
            selectedDevice: id,

            selectedPart: "",

            exploredDevices: [
                ...new Set([
                    ...previous.exploredDevices,
                    id,
                ]),
            ],
        }));
    }

    /* ========================================================
       PART INSPECTION
    ======================================================== */

    function inspectPart(id) {
        if (
            !device.parts.some(
                item => item.id === id
            )
        ) {
            return;
        }

        if (disabled) {
            setReviewPart(id);

            return;
        }

        commit(previous => ({
            selectedPart: id,

            exploredDevices: [
                ...new Set([
                    ...previous.exploredDevices,
                    device.id,
                ]),
            ],

            inspectedParts: [
                ...new Set([
                    ...previous.inspectedParts,
                    `${device.id}:${id}`,
                ]),
            ],
        }));
    }

    /* ========================================================
       POWER CONTROL

       Uses the latest workspace instead of stale props.
    ======================================================== */

    function togglePower() {
        if (editingDisabled) {
            return;
        }

        commit(previous => {
            const nextPowered =
                previous.poweredDevices[
                device.id
                ] !== true;

            return {
                poweredDevices: {
                    ...previous.poweredDevices,

                    [device.id]: nextPowered,
                },

                exploredDevices: [
                    ...new Set([
                        ...previous.exploredDevices,
                        device.id,
                    ]),
                ],
            };
        });
    }

    /* ========================================================
       CLASSIFICATION

       Both true AND false are valid student answers.
    ======================================================== */

    function classify(value) {
        if (editingDisabled) {
            return;
        }

        if (typeof value !== "boolean") {
            return;
        }

        commit(previous => ({
            classification: {
                ...previous.classification,

                [currentObject.id]: value,
            },
        }));
    }

    function goToObject(index) {
        const next =
            clampIndex(
                index,
                OBJECTS.length
            );

        if (disabled) {
            setReviewClassification(next);

            return;
        }

        commit({
            classificationIndex: next,
        });
    }

    function previousObject() {
        if (classificationIndex > 0) {
            goToObject(
                classificationIndex - 1
            );
        } else {
            navigateSection("discover");
        }
    }

    function nextObject() {
        if (
            !disabled &&
            typeof classificationAnswer !==
            "boolean"
        ) {
            return;
        }

        if (
            classificationIndex <
            OBJECTS.length - 1
        ) {
            goToObject(
                classificationIndex + 1
            );
        } else {
            navigateSection("challenge");
        }
    }

    /* ========================================================
       CHALLENGE ANSWERS
    ======================================================== */

    function answerQuestion(value) {
        if (editingDisabled) {
            return;
        }

        const valid =
            currentQuestion.options.some(
                ([optionValue]) =>
                    optionValue === value
            );

        if (!valid) {
            return;
        }

        const group =
            currentQuestion.group;

        const id =
            currentQuestion.id;

        commit(previous => ({
            [group]: {
                ...previous[group],

                [id]: value,
            },
        }));
    }

    function goToQuestion(index) {
        const next =
            clampIndex(
                index,
                QUESTIONS.length
            );

        setShowHint(false);

        if (disabled) {
            setReviewQuestion(next);

            return;
        }

        commit({
            questionIndex: next,
        });
    }

    function previousQuestion() {
        if (questionIndex > 0) {
            goToQuestion(
                questionIndex - 1
            );
        } else {
            navigateSection("recognize");
        }
    }

    function nextQuestion() {
        if (
            !disabled &&
            !hasValidAnswer(
                s,
                currentQuestion
            )
        ) {
            return;
        }

        if (
            questionIndex <
            QUESTIONS.length - 1
        ) {
            goToQuestion(
                questionIndex + 1
            );
        }
    }

    /* ========================================================
       RESET CURRENT ATTEMPT
    ======================================================== */

    function resetPractice() {
        if (editingDisabled) {
            return;
        }

        const success = reset();

        if (!success) {
            return;
        }

        setShowHint(false);

        setExpanded(false);

        setConfirmReset(false);

        setReviewSection(null);

        setReviewDevice(null);

        setReviewPart(null);

        setReviewQuestion(null);

        setReviewClassification(null);
    }

    /* ========================================================
       FIND NEXT UNFINISHED ACTIVITY
    ======================================================== */

    function continuePractice() {
        if (
            progress.exploredCount <
            DEVICES.length
        ) {
            const missingDevice =
                DEVICES.find(
                    item =>
                        !s.exploredDevices.includes(
                            item.id
                        )
                );

            navigateSection("discover");

            if (missingDevice) {
                selectDevice(
                    missingDevice.id
                );
            }

            return;
        }

        if (
            progress.classifiedCount <
            OBJECTS.length
        ) {
            const index =
                OBJECTS.findIndex(
                    item =>
                        typeof s.classification[
                        item.id
                        ] !== "boolean"
                );

            navigateSection("recognize");

            goToObject(
                Math.max(0, index)
            );

            return;
        }

        if (
            progress.answeredCount <
            QUESTIONS.length
        ) {
            const index =
                QUESTIONS.findIndex(
                    question =>
                        !hasValidAnswer(
                            s,
                            question
                        )
                );

            navigateSection("challenge");

            goToQuestion(
                Math.max(0, index)
            );
        }
    }

    const activities = [
        {
            id: "discover",

            title: "Discover",

            icon: Compass,

            completed:
                progress.exploredCount ===
                DEVICES.length,
        },
        {
            id: "recognize",

            title: "Recognize",

            icon: MousePointer2,

            completed:
                progress.classifiedCount ===
                OBJECTS.length,
        },
        {
            id: "challenge",

            title: "Challenge",

            icon: Trophy,

            completed:
                progress.answeredCount ===
                QUESTIONS.length,
        },
    ];

    const ObjectIcon =
        currentObject.icon;

    /* ========================================================
       RENDER
    ======================================================== */

    return (
        <div className="cd-lab">
            {/* LESSON HEADER */}

            <section className="cd-hero">
                <div className="cd-hero-top">
                    <span className="cd-eyebrow">
                        FORM 1 · TERM 1 · LESSON 1
                    </span>

                    {!editingDisabled && (
                        <button
                            type="button"
                            className="cd-reset-button"
                            onClick={() =>
                                setConfirmReset(true)
                            }
                        >
                            <RotateCcw size={16} />

                            Reset practice
                        </button>
                    )}
                </div>

                <div className="cd-hero-content">
                    <div>
                        <span className="cd-hero-kicker">
                            <BookOpen size={16} />

                            Computer Discovery Laboratory
                        </span>

                        <h2>
                            What Is a Computer?
                        </h2>

                        <p>
                            A computer is an electronic
                            device that accepts data,
                            follows instructions,
                            processes data and produces
                            information.
                        </p>
                    </div>

                    <div
                        className="cd-hero-icon"
                        aria-hidden="true"
                    >
                        <Monitor
                            size={60}
                            strokeWidth={1.2}
                        />
                    </div>
                </div>

                <div className="cd-hero-bottom">
                    <span>
                        Learn by exploring
                    </span>

                    <span>
                        3 interactive activities
                    </span>
                </div>
            </section>

            {/* LOCKED / REVIEW MODE */}

            {disabled && (
                <div
                    className="cd-notice"
                    role="status"
                >
                    <Lock size={21} />

                    <div>
                        <strong>
                            Laboratory is read-only
                        </strong>

                        <p>
                            You can browse the computers
                            and review your answers.
                            If you have completed this
                            attempt, use the laboratory's
                            Try again button to start a
                            new editable attempt.
                        </p>
                    </div>
                </div>
            )}

            {/* CONNECTION ERROR */}

            {!connected && (
                <div
                    className="cd-error"
                    role="alert"
                >
                    <AlertCircle size={21} />

                    <div>
                        <strong>
                            Workspace connection missing
                        </strong>

                        <p>
                            The shared laboratory controller
                            must provide an onChange
                            callback before students can
                            interact with this activity.
                        </p>
                    </div>
                </div>
            )}

            {syncError && (
                <div
                    className="cd-error"
                    role="alert"
                >
                    <AlertCircle size={20} />

                    <p>{syncError}</p>
                </div>
            )}

            {/* PROGRESS */}

            <ProgressPanel
                progress={progress}
            />

            {/* ACTIVITY NAVIGATION */}

            <nav
                className="cd-navigation"
                aria-label="Discovery activities"
            >
                {activities.map(
                    (activity, index) => {
                        const Icon =
                            activity.icon;

                        const active =
                            section === activity.id;

                        return (
                            <button
                                key={activity.id}
                                type="button"
                                onClick={() =>
                                    navigateSection(
                                        activity.id
                                    )
                                }
                                aria-current={
                                    active
                                        ? "step"
                                        : undefined
                                }
                                className={
                                    `cd-nav-button ${active
                                        ? "is-active"
                                        : ""
                                    }`
                                }
                            >
                                <Icon size={21} />

                                <span>
                                    {index + 1}.{" "}
                                    {activity.title}
                                </span>

                                {activity.completed && (
                                    <CheckCircle2
                                        size={16}
                                        className="cd-nav-check"
                                    />
                                )}
                            </button>
                        );
                    }
                )}
            </nav>

            {/* ================================================
                ACTIVITY 1 — DISCOVER
            ================================================ */}

            {section === "discover" && (
                <section className="cd-section">
                    <div className="cd-section-heading">
                        <span className="cd-small-label">
                            ACTIVITY 01
                        </span>

                        <h3>
                            Explore a computer
                        </h3>

                        <p>
                            Choose a computer, turn it on
                            and explore what it looks like.
                        </p>
                    </div>

                    {/* DEVICE SELECTOR */}

                    <div className="cd-device-grid">
                        {DEVICES.map(item => {
                            const Icon =
                                item.icon;

                            const active =
                                device.id === item.id;

                            const explored =
                                s.exploredDevices.includes(
                                    item.id
                                );

                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() =>
                                        selectDevice(
                                            item.id
                                        )
                                    }
                                    className={
                                        `cd-device-button ${active
                                            ? "is-active"
                                            : ""
                                        }`
                                    }
                                >
                                    {explored && (
                                        <CheckCircle2
                                            size={16}
                                            className="cd-device-check"
                                        />
                                    )}

                                    <Icon
                                        size={32}
                                        strokeWidth={1.6}
                                    />

                                    <strong>
                                        {item.name}
                                    </strong>

                                    <span className="cd-device-state">
                                        {active
                                            ? "Selected"
                                            : explored
                                                ? "Explored"
                                                : "Explore"}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {/* INTERACTIVE WORKSPACE */}

                    <div
                        className={
                            `cd-workspace ${expanded
                                ? "is-expanded"
                                : ""
                            }`
                        }
                    >
                        <div className="cd-viewer-column">
                            <ComputerViewer
                                device={device}
                                powered={powered}
                                selectedPart={
                                    selectedPart
                                }
                                onSelect={inspectPart}
                                onPower={togglePower}
                                disabled={
                                    editingDisabled
                                }
                                expanded={expanded}
                                onExpand={() =>
                                    setExpanded(
                                        previous =>
                                            !previous
                                    )
                                }
                            />

                            <div className="cd-device-description">
                                <h4>
                                    {device.title}
                                </h4>

                                <p>
                                    {device.description}
                                </p>

                                <div className="cd-inline-note">
                                    <CheckCircle2
                                        size={17}
                                    />

                                    This is a computer.
                                </div>
                            </div>
                        </div>

                        {/* VISIBLE PARTS */}

                        <aside className="cd-inspector">
                            <div className="cd-inspector-heading">
                                <Compass size={21} />

                                <h4>
                                    Discover its parts
                                </h4>
                            </div>

                            <p className="cd-muted">
                                Select a visible part to
                                learn its name.
                            </p>

                            <div className="cd-part-buttons">
                                {device.parts.map(item => {
                                    const inspected =
                                        s.inspectedParts.includes(
                                            `${device.id}:${item.id}`
                                        );

                                    const active =
                                        selectedPart ===
                                        item.id;

                                    return (
                                        <button
                                            key={item.id}
                                            type="button"
                                            aria-pressed={
                                                active
                                            }
                                            onClick={() =>
                                                inspectPart(
                                                    item.id
                                                )
                                            }
                                            className={
                                                `cd-part-button ${active
                                                    ? "is-active"
                                                    : ""
                                                }`
                                            }
                                        >
                                            <span>
                                                {item.name}
                                            </span>

                                            {inspected ? (
                                                <CheckCircle2
                                                    size={17}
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

                            <div
                                className="cd-part-information"
                                aria-live="polite"
                            >
                                {part ? (
                                    <>
                                        <span className="cd-small-label">
                                            SELECTED PART
                                        </span>

                                        <h4>
                                            {part.name}
                                        </h4>

                                        <p>
                                            {part.description}
                                        </p>
                                    </>
                                ) : (
                                    <>
                                        <Info size={25} />

                                        <h4>
                                            Select a part
                                        </h4>

                                        <p>
                                            Click a part on
                                            the computer or
                                            select its name
                                            above.
                                        </p>
                                    </>
                                )}
                            </div>

                            <div className="cd-fact">
                                <Lightbulb size={21} />

                                <div>
                                    <strong>
                                        Remember
                                    </strong>

                                    <p>
                                        {device.fact}
                                    </p>
                                </div>
                            </div>
                        </aside>
                    </div>

                    {/* DISCOVERY SUMMARY */}

                    <div className="cd-discovery-note">
                        <Lightbulb size={22} />

                        <div>
                            <strong>
                                Computers come in
                                different shapes and sizes.
                            </strong>

                            <p>
                                A computer is identified
                                by its ability to follow
                                instructions and process
                                data, not simply by its
                                appearance.
                            </p>
                        </div>
                    </div>

                    <div className="cd-section-actions">
                        <span className="cd-muted">
                            {progress.exploredCount} of{" "}
                            {DEVICES.length} computers
                            explored
                        </span>

                        <button
                            type="button"
                            className="cd-primary"
                            onClick={() =>
                                navigateSection(
                                    "recognize"
                                )
                            }
                        >
                            Recognize computers

                            <ChevronRight size={18} />
                        </button>
                    </div>
                </section>
            )}

            {/* ================================================
                ACTIVITY 2 — RECOGNIZE
            ================================================ */}

            {section === "recognize" && (
                <section className="cd-section">
                    <div className="cd-section-heading">
                        <span className="cd-small-label">
                            ACTIVITY 02
                        </span>

                        <h3>
                            Is this a computer?
                        </h3>

                        <p>
                            Look at each object and decide
                            whether it is a computer.
                        </p>
                    </div>

                    <QuestionNavigation
                        items={OBJECTS}
                        currentIndex={
                            classificationIndex
                        }
                        onSelect={goToObject}
                        label="Object"
                        isAnswered={item =>
                            typeof s.classification[
                            item.id
                            ] === "boolean"
                        }
                    />

                    <div className="cd-object-card">
                        <span className="cd-small-label">
                            OBJECT{" "}
                            {classificationIndex + 1}
                            {" "}OF {OBJECTS.length}
                        </span>

                        <div
                            className="cd-object-visual"
                            key={currentObject.id}
                        >
                            {ObjectIcon ? (
                                <ObjectIcon
                                    size={110}
                                    strokeWidth={1.25}
                                />
                            ) : (
                                <span className="cd-object-emoji">
                                    {currentObject.emoji}
                                </span>
                            )}
                        </div>

                        <h3>
                            {currentObject.name}
                        </h3>

                        <p>
                            Is this object a computer?
                        </p>

                        <div className="cd-choice-grid">
                            <button
                                type="button"
                                disabled={
                                    editingDisabled
                                }
                                aria-pressed={
                                    classificationAnswer ===
                                    true
                                }
                                onClick={() =>
                                    classify(true)
                                }
                                className={
                                    `cd-choice ${classificationAnswer ===
                                        true
                                        ? "is-active"
                                        : ""
                                    }`
                                }
                            >
                                <CheckCircle2 size={22} />

                                <span>
                                    Computer
                                </span>
                            </button>

                            <button
                                type="button"
                                disabled={
                                    editingDisabled
                                }
                                aria-pressed={
                                    classificationAnswer ===
                                    false
                                }
                                onClick={() =>
                                    classify(false)
                                }
                                className={
                                    `cd-choice ${classificationAnswer ===
                                        false
                                        ? "is-active"
                                        : ""
                                    }`
                                }
                            >
                                <X size={22} />

                                <span>
                                    Not a computer
                                </span>
                            </button>
                        </div>

                        {typeof classificationAnswer ===
                            "boolean" && (
                                <div
                                    className={
                                        `cd-feedback ${classificationCorrect
                                            ? "is-correct"
                                            : "is-incorrect"
                                        }`
                                    }
                                    aria-live="polite"
                                >
                                    {classificationCorrect ? (
                                        <CheckCircle2
                                            size={24}
                                        />
                                    ) : (
                                        <Lightbulb
                                            size={24}
                                        />
                                    )}

                                    <div>
                                        <strong>
                                            {classificationCorrect
                                                ? "Correct!"
                                                : "Not quite. Try again."}
                                        </strong>

                                        <p>
                                            {currentObject.explanation}
                                        </p>
                                    </div>
                                </div>
                            )}

                        {typeof classificationAnswer !==
                            "boolean" && (
                                <div className="cd-answer-hint">
                                    Choose one of the two
                                    answers above.
                                </div>
                            )}
                    </div>

                    <div className="cd-recognition-score">
                        <span>
                            Objects answered
                        </span>

                        <strong>
                            {progress.classifiedCount}/
                            {OBJECTS.length}
                        </strong>

                        <span>
                            Correct classifications
                        </span>

                        <strong>
                            {progress.correctClassificationCount}/
                            {OBJECTS.length}
                        </strong>
                    </div>

                    <div className="cd-section-actions">
                        <button
                            type="button"
                            className="cd-secondary"
                            onClick={previousObject}
                        >
                            <ChevronLeft size={18} />

                            Previous
                        </button>

                        <button
                            type="button"
                            className="cd-primary"
                            disabled={
                                !disabled &&
                                typeof classificationAnswer !==
                                "boolean"
                            }
                            onClick={nextObject}
                        >
                            {classificationIndex ===
                                OBJECTS.length - 1
                                ? "Start challenge"
                                : "Next object"}

                            <ChevronRight size={18} />
                        </button>
                    </div>
                </section>
            )}

            {/* ================================================
                ACTIVITY 3 — CHALLENGE
            ================================================ */}

            {section === "challenge" && (
                <section className="cd-section">
                    <div className="cd-section-heading">
                        <span className="cd-small-label">
                            ACTIVITY 03
                        </span>

                        <h3>
                            Computer discovery challenge
                        </h3>

                        <p>
                            Test what you have discovered.
                            Select one answer for each
                            question.
                        </p>
                    </div>

                    <QuestionNavigation
                        items={QUESTIONS}
                        currentIndex={questionIndex}
                        onSelect={goToQuestion}
                        label="Question"
                        isAnswered={question =>
                            hasValidAnswer(
                                s,
                                question
                            )
                        }
                    />

                    <div className="cd-challenge-card">
                        <div className="cd-question-heading">
                            <span className="cd-small-label">
                                QUESTION{" "}
                                {questionIndex + 1}
                                {" "}OF {QUESTIONS.length}
                            </span>

                            <button
                                type="button"
                                className="cd-secondary"
                                aria-expanded={showHint}
                                onClick={() =>
                                    setShowHint(
                                        previous =>
                                            !previous
                                    )
                                }
                            >
                                <Lightbulb size={17} />

                                {showHint
                                    ? "Hide hint"
                                    : "Hint"}
                            </button>
                        </div>

                        <h3>
                            {currentQuestion.text}
                        </h3>

                        {showHint && (
                            <div className="cd-fact">
                                <Lightbulb size={21} />

                                <p>
                                    {currentQuestion.hint}
                                </p>
                            </div>
                        )}

                        <div
                            className="cd-answer-list"
                            role="group"
                            aria-label="Answer choices"
                        >
                            {currentQuestion.options.map(
                                (
                                    [value, label],
                                    index
                                ) => {
                                    const selected =
                                        currentAnswer ===
                                        value;

                                    return (
                                        <button
                                            key={value}
                                            type="button"
                                            disabled={
                                                editingDisabled
                                            }
                                            aria-pressed={
                                                selected
                                            }
                                            onClick={() =>
                                                answerQuestion(
                                                    value
                                                )
                                            }
                                            className={
                                                `cd-answer ${selected
                                                    ? "is-active"
                                                    : ""
                                                }`
                                            }
                                        >
                                            <span className="cd-answer-letter">
                                                {String.fromCharCode(
                                                    65 + index
                                                )}
                                            </span>

                                            <span className="cd-answer-text">
                                                {label}
                                            </span>

                                            {selected && (
                                                <CheckCircle2
                                                    size={22}
                                                    className="cd-answer-check"
                                                />
                                            )}
                                        </button>
                                    );
                                }
                            )}
                        </div>

                        {hasValidAnswer(
                            s,
                            currentQuestion
                        ) && (
                                <div
                                    className="cd-answer-saved"
                                    aria-live="polite"
                                >
                                    <CheckCircle2 size={18} />

                                    <span>
                                        {disabled
                                            ? "Recorded answer"
                                            : "Answer selected. You can change it before submitting."}
                                    </span>
                                </div>
                            )}
                    </div>

                    <div className="cd-section-actions">
                        <button
                            type="button"
                            className="cd-secondary"
                            onClick={previousQuestion}
                        >
                            <ChevronLeft size={18} />

                            Previous
                        </button>

                        {questionIndex <
                            QUESTIONS.length - 1 && (
                                <button
                                    type="button"
                                    disabled={
                                        !disabled &&
                                        !hasValidAnswer(
                                            s,
                                            currentQuestion
                                        )
                                    }
                                    className="cd-primary"
                                    onClick={nextQuestion}
                                >
                                    Next question

                                    <ChevronRight size={18} />
                                </button>
                            )}

                        {questionIndex ===
                            QUESTIONS.length - 1 &&
                            !ready &&
                            !disabled && (
                                <button
                                    type="button"
                                    className="cd-primary"
                                    onClick={
                                        continuePractice
                                    }
                                >
                                    Complete remaining tasks

                                    <ChevronRight size={18} />
                                </button>
                            )}
                    </div>

                    {ready && (
                        <div className="cd-complete">
                            <div className="cd-complete-icon">
                                <Trophy size={30} />
                            </div>

                            <div>
                                <strong>
                                    All activities completed!
                                </strong>

                                <p>
                                    {disabled
                                        ? "You have completed the computer discovery activities."
                                        : "Your practical assessment is ready. Use the laboratory's Submit assessment button when you are satisfied with your answers."}
                                </p>
                            </div>
                        </div>
                    )}

                    {!ready &&
                        questionIndex ===
                        QUESTIONS.length - 1 && (
                            <div className="cd-fact">
                                <Info size={21} />

                                <div>
                                    <strong>
                                        A few activities remain
                                    </strong>

                                    <p>
                                        Explore all computers,
                                        classify all objects and
                                        answer every challenge
                                        question before submitting.
                                    </p>
                                </div>
                            </div>
                        )}
                </section>
            )}

            {/* ================================================
                KEY LESSON
            ================================================ */}

            <section className="cd-summary">
                <Lightbulb size={25} />

                <div>
                    <h4>
                        Key lesson
                    </h4>

                    <p>
                        A computer is an electronic
                        device that follows instructions
                        to process data. Desktops,
                        laptops, tablets and smartphones
                        are all examples of computers.
                    </p>
                </div>
            </section>

            {/* ================================================
                RESET CONFIRMATION
            ================================================ */}

            {confirmReset && (
                <div className="cd-modal-overlay">
                    <div
                        className="cd-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="cd-reset-title"
                    >
                        <div className="cd-modal-icon">
                            <RotateCcw size={29} />
                        </div>

                        <h3 id="cd-reset-title">
                            Reset this practice?
                        </h3>

                        <p>
                            Your current unfinished
                            discoveries and answers
                            will be cleared.
                            Previously submitted
                            attempts will not be deleted.
                        </p>

                        <div className="cd-modal-actions">
                            <button
                                type="button"
                                className="cd-secondary"
                                onClick={() =>
                                    setConfirmReset(false)
                                }
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="cd-primary"
                                onClick={resetPractice}
                            >
                                Reset practice
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}