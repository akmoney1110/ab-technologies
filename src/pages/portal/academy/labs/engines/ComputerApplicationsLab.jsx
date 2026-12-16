
import React, {
    useEffect,
    useRef,
    useState,
} from "react";

import {
    ArrowLeft,
    ArrowRight,
    BookOpen,
    Building2,
    Calculator,
    CheckCircle2,
    CircleHelp,
    ClipboardList,
    GraduationCap,
    HeartPulse,
    Landmark,
    Lightbulb,
    Monitor,
    Plus,
    Minus,
    Receipt,
    RotateCcw,
    ShoppingCart,
    Target,
    Trophy,
    Wallet,
    X,
} from "lucide-react";

import "./ComputerApplicationsLab.css";

/* ============================================================
   AB TECH BRIDGE ACADEMY

   FORM 1 · TERM 1 · LESSON 2

   WHY DO WE USE COMPUTERS?

   COMPUTER APPLICATIONS LABORATORY
============================================================ */

/* ============================================================
   WORKPLACE DEFINITIONS
============================================================ */

const WORKPLACES = [
    {
        id: "school",
        name: "School",
        icon: GraduationCap,
        emoji: "🏫",
        color: "#2563eb",

        role: "School administrator",

        description:
            "Computers help teachers and students learn, prepare lessons, calculate results and keep school records.",

        benefits: [
            "Calculate student results quickly",
            "Keep student records organized",
            "Support learning and research",
            "Reduce repetitive paperwork",
        ],

        mission:
            "Enter the three examination scores and calculate the student's total and average.",
    },

    {
        id: "hospital",
        name: "Hospital",
        icon: HeartPulse,
        emoji: "🏥",
        color: "#e11d48",

        role: "Hospital receptionist",

        description:
            "Computers help hospitals organize patient records, arrange appointments and retrieve important information.",

        benefits: [
            "Find patient records quickly",
            "Organize appointments",
            "Keep information accessible",
            "Reduce paperwork",
        ],

        mission:
            "Register the fictional patient and book an appointment.",
    },

    {
        id: "bank",
        name: "Bank",
        icon: Landmark,
        emoji: "🏦",
        color: "#059669",

        role: "Bank teller",

        description:
            "Computers help banks record transactions, calculate account balances and manage customer information.",

        benefits: [
            "Calculate balances accurately",
            "Record deposits and withdrawals",
            "Retrieve account information",
            "Process transactions quickly",
        ],

        mission:
            "Deposit ₦2,000 into the demonstration account, then withdraw ₦1,000.",
    },

    {
        id: "supermarket",
        name: "Supermarket",
        icon: ShoppingCart,
        emoji: "🛒",
        color: "#d97706",

        role: "Cashier",

        description:
            "Computers help shops calculate prices, record sales, prepare receipts and manage product information.",

        benefits: [
            "Calculate shopping bills",
            "Record sales",
            "Prepare receipts",
            "Keep product records",
        ],

        mission:
            "Add two notebooks and one pen to the basket, then generate a receipt.",
    },
];

/* ============================================================
   PRACTICAL DATA
============================================================ */

const SCHOOL_SUBJECTS = [
    {
        id: "english",
        name: "English",
        score: 75,
    },
    {
        id: "mathematics",
        name: "Mathematics",
        score: 80,
    },
    {
        id: "computer",
        name: "Computer Studies",
        score: 90,
    },
];

const PRODUCTS = [
    {
        id: "notebook",
        name: "Notebook",
        emoji: "📒",
        price: 500,
    },
    {
        id: "pen",
        name: "Pen",
        emoji: "🖊️",
        price: 200,
    },
    {
        id: "pencil",
        name: "Pencil",
        emoji: "✏️",
        price: 100,
    },
    {
        id: "ruler",
        name: "Ruler",
        emoji: "📏",
        price: 300,
    },
];

const PATIENT = {
    name: "Alex Student",
    age: 14,
    department: "General consultation",
    appointment: "10:00",
};

const BANK_INITIAL_BALANCE = 5000;

/* ============================================================
   KNOWLEDGE CHALLENGE
============================================================ */

const QUESTIONS = [
    {
        id: "q1",

        question:
            "Why does a school use computers to calculate examination results?",

        options: [
            {
                id: "a",
                label:
                    "To calculate results quickly and accurately",
            },
            {
                id: "b",
                label:
                    "To make students stop learning",
            },
            {
                id: "c",
                label:
                    "To replace every teacher",
            },
        ],

        correct: "a",

        explanation:
            "Computers help teachers calculate and organize examination results efficiently.",
    },

    {
        id: "q2",

        question:
            "Which workplace uses computers to organize patient records?",

        options: [
            {
                id: "a",
                label: "Supermarket",
            },
            {
                id: "b",
                label: "Hospital",
            },
            {
                id: "c",
                label: "Bank",
            },
        ],

        correct: "b",

        explanation:
            "Hospitals use computers to organize patient information and appointments.",
    },

    {
        id: "q3",

        question:
            "How do computers help a supermarket cashier?",

        options: [
            {
                id: "a",
                label:
                    "They manufacture the products",
            },
            {
                id: "b",
                label:
                    "They grow vegetables",
            },
            {
                id: "c",
                label:
                    "They calculate bills and record sales",
            },
        ],

        correct: "c",

        explanation:
            "Computers help cashiers calculate shopping bills and produce receipts.",
    },

    {
        id: "q4",

        question:
            "Which task is commonly performed using a computer in a bank?",

        options: [
            {
                id: "a",
                label:
                    "Recording deposits and withdrawals",
            },
            {
                id: "b",
                label:
                    "Treating sick patients",
            },
            {
                id: "c",
                label:
                    "Marking classroom attendance",
            },
        ],

        correct: "a",

        explanation:
            "Banks use computers to maintain account records and process transactions.",
    },

    {
        id: "q5",

        question:
            "What is an important advantage of using computers?",

        options: [
            {
                id: "a",
                label:
                    "Computers never need correct information",
            },
            {
                id: "b",
                label:
                    "Computers can perform many tasks quickly",
            },
            {
                id: "c",
                label:
                    "Computers make every decision correctly",
            },
        ],

        correct: "b",

        explanation:
            "Computers can perform many tasks quickly, but their results depend on correct information and instructions.",
    },

    {
        id: "q6",

        question:
            "What happens when incorrect information is entered into a computer?",

        options: [
            {
                id: "a",
                label:
                    "The computer always corrects it automatically",
            },
            {
                id: "b",
                label:
                    "The information becomes correct immediately",
            },
            {
                id: "c",
                label:
                    "The computer may produce incorrect results",
            },
        ],

        correct: "c",

        explanation:
            "Computers depend on the information and instructions supplied to them.",
    },
];

/* ============================================================
   INITIAL WORKSPACE

   Stored under workspace.applications
============================================================ */

export const EMPTY_APPLICATIONS = {
    activeSection: "explore",

    selectedWorkplace: "school",

    exploredWorkplaces: [],

    school: {
        english: "",
        mathematics: "",
        computer: "",
        result: null,
    },

    hospital: {
        name: "",
        age: "",
        department: "",
        appointment: "",
        registration: null,
    },

    bank: {
        balance: BANK_INITIAL_BALANCE,
        amount: "",
        transactions: [],
    },

    supermarket: {
        cart: {},
        receipt: null,
    },

    answers: {},
};

/* ============================================================
   WORKSPACE NORMALIZATION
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

function normalizeState(value) {
    const raw = safeObject(value);

    return {
        ...EMPTY_APPLICATIONS,
        ...raw,

        exploredWorkplaces:
            Array.isArray(raw.exploredWorkplaces)
                ? raw.exploredWorkplaces
                : [],

        school: {
            ...EMPTY_APPLICATIONS.school,
            ...safeObject(raw.school),
        },

        hospital: {
            ...EMPTY_APPLICATIONS.hospital,
            ...safeObject(raw.hospital),
        },

        bank: {
            ...EMPTY_APPLICATIONS.bank,
            ...safeObject(raw.bank),

            transactions:
                Array.isArray(raw.bank?.transactions)
                    ? raw.bank.transactions
                    : [],
        },

        supermarket: {
            ...EMPTY_APPLICATIONS.supermarket,
            ...safeObject(raw.supermarket),

            cart:
                safeObject(raw.supermarket?.cart),
        },

        answers:
            safeObject(raw.answers),
    };
}

function money(value) {
    return new Intl.NumberFormat(
        "en-NG",
        {
            style: "currency",
            currency: "NGN",
            maximumFractionDigits: 0,
        }
    ).format(Number(value) || 0);
}

function isValidMark(value) {
    if (
        value === "" ||
        value === null ||
        value === undefined
    ) {
        return false;
    }

    const number = Number(value);

    return (
        Number.isInteger(number) &&
        number >= 0 &&
        number <= 100
    );
}

function getSchoolResult(school) {
    const values = SCHOOL_SUBJECTS.map(
        subject =>
            school[subject.id]
    );

    if (!values.every(isValidMark)) {
        return null;
    }

    const total = values.reduce(
        (sum, value) =>
            sum + Number(value),
        0
    );

    return {
        total,

        average:
            Math.round(
                total / values.length * 100
            ) / 100,
    };
}

function getCartTotal(cart) {
    return PRODUCTS.reduce(
        (total, product) =>
            total +
            product.price *
            (Number(cart[product.id]) || 0),
        0
    );
}

/* ============================================================
   TASK COMPLETION

   A completed task must match its required mission.
============================================================ */

function schoolCompleted(school) {
    const calculated =
        getSchoolResult(school);

    return (
        SCHOOL_SUBJECTS.every(
            subject =>
                Number(school[subject.id]) ===
                subject.score
        ) &&
        Boolean(calculated) &&
        school.result?.total ===
        calculated.total &&
        school.result?.average ===
        calculated.average
    );
}

function hospitalCompleted(hospital) {
    const record =
        hospital.registration;

    return (
        hospital.name.trim() === PATIENT.name &&
        Number(hospital.age) === PATIENT.age &&
        hospital.department === PATIENT.department &&
        hospital.appointment === PATIENT.appointment &&
        record?.name === PATIENT.name &&
        record?.age === PATIENT.age &&
        record?.department === PATIENT.department &&
        record?.appointment === PATIENT.appointment
    );
}

function bankCompleted(bank) {
    const transactions =
        bank.transactions;

    return (
        transactions.length === 2 &&

        transactions[0]?.type === "deposit" &&
        transactions[0]?.amount === 2000 &&
        transactions[0]?.balance === 7000 &&

        transactions[1]?.type === "withdrawal" &&
        transactions[1]?.amount === 1000 &&
        transactions[1]?.balance === 6000 &&

        bank.balance === 6000
    );
}

function supermarketCompleted(supermarket) {
    const cart =
        supermarket.cart;

    const receipt =
        supermarket.receipt;

    const correctCart =
        Number(cart.notebook || 0) === 2 &&
        Number(cart.pen || 0) === 1 &&
        Number(cart.pencil || 0) === 0 &&
        Number(cart.ruler || 0) === 0;

    return (
        correctCart &&
        receipt?.total === 1200 &&
        Number(receipt?.items?.notebook || 0) === 2 &&
        Number(receipt?.items?.pen || 0) === 1 &&
        Number(receipt?.items?.pencil || 0) === 0 &&
        Number(receipt?.items?.ruler || 0) === 0
    );
}

function getCompletedTasks(state) {
    return {
        school:
            schoolCompleted(state.school),

        hospital:
            hospitalCompleted(state.hospital),

        bank:
            bankCompleted(state.bank),

        supermarket:
            supermarketCompleted(state.supermarket),
    };
}

/* ============================================================
   ENGINE COMPLETION VALIDATOR

   Used by StudentLabPage before submission.
============================================================ */

export function applicationsReady(value) {
    const state =
        normalizeState(value);

    const tasks =
        getCompletedTasks(state);

    const explored =
        WORKPLACES.every(
            workplace =>
                state.exploredWorkplaces.includes(
                    workplace.id
                )
        );

    const practicalComplete =
        Object.values(tasks).every(Boolean);

    const answered =
        QUESTIONS.every(
            question =>
                question.options.some(
                    option =>
                        option.id ===
                        state.answers[question.id]
                )
        );

    return (
        explored &&
        practicalComplete &&
        answered
    );
}

/* ============================================================
   SHARED WORKSPACE HOOK

   The engine updates its own UI immediately.

   Every change is also sent to StudentLabPage as a complete
   applications workspace object.
============================================================ */

function useApplicationsWorkspace(
    state,
    onChange,
    disabled
) {
    const [workspace, setWorkspace] =
        useState(() =>
            normalizeState(state)
        );

    const latest =
        useRef(workspace);

    useEffect(() => {
        const next =
            normalizeState(state);

        latest.current = next;

        setWorkspace(next);
    }, [state]);

    function update(patch) {
        if (
            disabled ||
            typeof onChange !== "function"
        ) {
            return;
        }

        const current =
            latest.current;

        const resolved =
            typeof patch === "function"
                ? patch(current)
                : patch;

        const next =
            normalizeState({
                ...current,
                ...resolved,
            });

        latest.current = next;

        setWorkspace(next);

        onChange(next);
    }

    function updateGroup(group, patch) {
        update(current => ({
            [group]: {
                ...current[group],

                ...(
                    typeof patch === "function"
                        ? patch(current[group])
                        : patch
                ),
            },
        }));
    }

    return {
        workspace,
        update,
        updateGroup,
    };
}

/* ============================================================
   SHARED UI COMPONENTS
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
            disabled={disabled}
            onClick={onClick}
            className={`
                ca-button
                ca-button-${variant}
                ${className}
            `}
        >
            {children}
        </button>
    );
}

function Field({
    label,
    value,
    onChange,
    disabled,
    type = "text",
    placeholder,
    min,
    max,
}) {
    return (
        <label className="ca-field">
            <span>{label}</span>

            <input
                type={type}
                value={value ?? ""}
                disabled={disabled}
                placeholder={placeholder}
                min={min}
                max={max}
                onChange={event =>
                    onChange(event.target.value)
                }
            />
        </label>
    );
}

function SelectField({
    label,
    value,
    onChange,
    options,
    disabled,
}) {
    return (
        <label className="ca-field">
            <span>{label}</span>

            <select
                value={value}
                disabled={disabled}
                onChange={event =>
                    onChange(event.target.value)
                }
            >
                <option value="">
                    Select an option
                </option>

                {options.map(option => (
                    <option
                        key={option.value}
                        value={option.value}
                    >
                        {option.label}
                    </option>
                ))}
            </select>
        </label>
    );
}

function Feedback({
    children,
    success = false,
}) {
    return (
        <div
            role="status"
            className={`
                ca-feedback
                ${success
                    ? "ca-feedback-success"
                    : ""
                }
            `}
        >
            {success
                ? <CheckCircle2 size={20} />
                : <Lightbulb size={20} />
            }

            <div>{children}</div>
        </div>
    );
}

function Mission({
    workplace,
    completed,
}) {
    return (
        <div className="ca-mission">
            <div className="ca-mission-icon">
                {completed
                    ? <CheckCircle2 size={25} />
                    : <Target size={25} />
                }
            </div>

            <div>
                <span className="ca-eyebrow">
                    {completed
                        ? "Mission completed"
                        : "Your mission"
                    }
                </span>

                <h3>{workplace.role}</h3>

                <p>{workplace.mission}</p>
            </div>
        </div>
    );
}

function ComputerWindow({
    title,
    subtitle,
    icon: Icon,
    children,
}) {
    return (
        <div className="ca-computer">
            <div className="ca-computer-top">
                <div className="ca-window-dots">
                    <i />
                    <i />
                    <i />
                </div>

                <span>
                    First Tech Academy · Workplace Simulator
                </span>

                <Monitor size={16} />
            </div>

            <div className="ca-computer-content">
                <div className="ca-window-heading">
                    <div className="ca-window-icon">
                        <Icon size={26} />
                    </div>

                    <div>
                        <h3>{title}</h3>
                        <p>{subtitle}</p>
                    </div>
                </div>

                {children}
            </div>

            <div className="ca-computer-bottom">
                <span className="ca-online-dot" />

                Virtual training environment
            </div>
        </div>
    );
}

/* ============================================================
   SCHOOL SIMULATOR
============================================================ */

function SchoolSimulator({
    state,
    update,
    disabled,
}) {
    const [message, setMessage] =
        useState("");

    function calculateResult() {
        const result =
            getSchoolResult(state);

        if (!result) {
            setMessage(
                "Enter a valid whole-number score from 0 to 100 for every subject."
            );

            return;
        }

        update({ result });

        setMessage("");
    }

    const completed =
        schoolCompleted(state);

    return (
        <ComputerWindow
            title="School Result Manager"
            subtitle="Student examination records"
            icon={GraduationCap}
        >
            <div className="ca-record">
                <div className="ca-record-avatar">
                    AS
                </div>

                <div>
                    <strong>Alex Student</strong>
                    <p>Form 1 · Student 001</p>
                </div>
            </div>

            <div className="ca-instruction">
                Enter the examination scores
                from the teacher's mark sheet.
            </div>

            <div className="ca-score-sheet">
                {SCHOOL_SUBJECTS.map(subject => (
                    <div
                        className="ca-score-row"
                        key={subject.id}
                    >
                        <div>
                            <strong>
                                {subject.name}
                            </strong>

                            <span>
                                Teacher's score: {subject.score}
                            </span>
                        </div>

                        <input
                            type="number"
                            min="0"
                            max="100"
                            aria-label={`${subject.name} score`}
                            placeholder="0"
                            disabled={disabled}
                            value={
                                state[subject.id]
                            }
                            onChange={event => {
                                update({
                                    [subject.id]:
                                        event.target.value,

                                    result: null,
                                });

                                setMessage("");
                            }}
                        />
                    </div>
                ))}
            </div>

            <ActionButton
                disabled={disabled}
                onClick={calculateResult}
            >
                <Calculator size={18} />

                Calculate result
            </ActionButton>

            {message && (
                <Feedback>
                    {message}
                </Feedback>
            )}

            {state.result && (
                <div className="ca-result-grid">
                    <div className="ca-result">
                        <span>Total score</span>

                        <strong>
                            {state.result.total}
                        </strong>

                        <small>Out of 300</small>
                    </div>

                    <div className="ca-result">
                        <span>Average score</span>

                        <strong>
                            {state.result.average}%
                        </strong>

                        <small>
                            Calculated automatically
                        </small>
                    </div>
                </div>
            )}

            {completed && (
                <Feedback success>
                    Excellent! The computer
                    calculated the student's result
                    quickly and accurately.

                    The teacher can now use this
                    information without calculating
                    every score manually.
                </Feedback>
            )}

            {state.result && !completed && (
                <Feedback>
                    Your result has been calculated.
                    Check that the scores match the
                    teacher's mark sheet.
                </Feedback>
            )}
        </ComputerWindow>
    );
}

/* ============================================================
   HOSPITAL SIMULATOR
============================================================ */

function HospitalSimulator({
    state,
    update,
    disabled,
}) {
    const [message, setMessage] =
        useState("");

    function changeField(key, value) {
        update({
            [key]: value,

            registration: null,
        });

        setMessage("");
    }

    function registerPatient() {
        const age =
            Number(state.age);

        if (
            !state.name.trim() ||
            !state.age ||
            !Number.isInteger(age) ||
            age < 1 ||
            age > 120 ||
            !state.department ||
            !state.appointment
        ) {
            setMessage(
                "Complete every patient field using valid information."
            );

            return;
        }

        update({
            registration: {
                id: "PT-001",

                name:
                    state.name.trim(),

                age,

                department:
                    state.department,

                appointment:
                    state.appointment,
            },
        });

        setMessage("");
    }

    const completed =
        hospitalCompleted(state);

    return (
        <ComputerWindow
            title="Hospital Reception"
            subtitle="Patient registration and appointments"
            icon={HeartPulse}
        >
            <div className="ca-reference">
                <span className="ca-eyebrow">
                    Fictional patient information
                </span>

                <div className="ca-reference-grid">
                    <div>
                        <span>Patient</span>
                        <strong>{PATIENT.name}</strong>
                    </div>

                    <div>
                        <span>Age</span>
                        <strong>{PATIENT.age} years</strong>
                    </div>

                    <div>
                        <span>Department</span>
                        <strong>
                            {PATIENT.department}
                        </strong>
                    </div>

                    <div>
                        <span>Appointment</span>
                        <strong>10:00 AM</strong>
                    </div>
                </div>
            </div>

            <div className="ca-form-grid">
                <Field
                    label="Patient name"
                    value={state.name}
                    disabled={disabled}
                    placeholder="Enter fictional patient name"
                    onChange={value =>
                        changeField("name", value)
                    }
                />

                <Field
                    label="Age"
                    type="number"
                    min={1}
                    max={120}
                    value={state.age}
                    disabled={disabled}
                    placeholder="Enter age"
                    onChange={value =>
                        changeField("age", value)
                    }
                />

                <SelectField
                    label="Department"
                    value={state.department}
                    disabled={disabled}
                    onChange={value =>
                        changeField(
                            "department",
                            value
                        )
                    }
                    options={[
                        {
                            value: "General consultation",
                            label: "General consultation",
                        },
                        {
                            value: "Dental clinic",
                            label: "Dental clinic",
                        },
                        {
                            value: "Eye clinic",
                            label: "Eye clinic",
                        },
                    ]}
                />

                <SelectField
                    label="Appointment time"
                    value={state.appointment}
                    disabled={disabled}
                    onChange={value =>
                        changeField(
                            "appointment",
                            value
                        )
                    }
                    options={[
                        {
                            value: "09:00",
                            label: "9:00 AM",
                        },
                        {
                            value: "10:00",
                            label: "10:00 AM",
                        },
                        {
                            value: "11:00",
                            label: "11:00 AM",
                        },
                    ]}
                />
            </div>

            <ActionButton
                disabled={disabled}
                onClick={registerPatient}
            >
                <ClipboardList size={18} />

                Register patient
            </ActionButton>

            {message && (
                <Feedback>
                    {message}
                </Feedback>
            )}

            {state.registration && (
                <div className="ca-document">
                    <div className="ca-document-heading">
                        <CheckCircle2 size={23} />

                        <div>
                            <h4>
                                Patient record created
                            </h4>

                            <span>
                                {state.registration.id}
                            </span>
                        </div>
                    </div>

                    <dl>
                        <div>
                            <dt>Name</dt>

                            <dd>
                                {state.registration.name}
                            </dd>
                        </div>

                        <div>
                            <dt>Age</dt>

                            <dd>
                                {state.registration.age}
                            </dd>
                        </div>

                        <div>
                            <dt>Department</dt>

                            <dd>
                                {state.registration.department}
                            </dd>
                        </div>

                        <div>
                            <dt>Appointment</dt>

                            <dd>
                                {state.registration.appointment}
                            </dd>
                        </div>
                    </dl>
                </div>
            )}

            {completed && (
                <Feedback success>
                    Patient registered successfully!

                    Computers help hospital staff
                    organize information and retrieve
                    patient records quickly.
                </Feedback>
            )}

            {state.registration && !completed && (
                <Feedback>
                    The record has been created,
                    but some information does not
                    match the mission.

                    Review the fictional patient
                    information and try again.
                </Feedback>
            )}
        </ComputerWindow>
    );
}

/* ============================================================
   BANK SIMULATOR
============================================================ */

function BankSimulator({
    state,
    update,
    disabled,
}) {
    const [message, setMessage] =
        useState("");

    const completed =
        bankCompleted(state);

    function performTransaction(type) {
        const amount =
            Number(state.amount);

        if (
            !state.amount ||
            !Number.isSafeInteger(amount) ||
            amount <= 0 ||
            amount > 100000
        ) {
            setMessage(
                "Enter a valid positive whole-number amount."
            );

            return;
        }

        if (
            state.transactions.length >= 10
        ) {
            setMessage(
                "The training transaction limit has been reached. Reset this activity and try again."
            );

            return;
        }

        const currentBalance =
            Number(state.balance);

        if (
            type === "withdrawal" &&
            amount > currentBalance
        ) {
            setMessage(
                "Insufficient virtual funds. Enter a smaller amount."
            );

            return;
        }

        const balance =
            type === "deposit"
                ? currentBalance + amount
                : currentBalance - amount;

        update({
            balance,

            amount: "",

            transactions: [
                ...state.transactions,
                {
                    id:
                        state.transactions.length + 1,

                    type,

                    amount,

                    balance,
                },
            ],
        });

        setMessage(
            type === "deposit"
                ? "Deposit recorded successfully."
                : "Withdrawal recorded successfully."
        );
    }

    function resetBank() {
        update({
            ...EMPTY_APPLICATIONS.bank,

            transactions: [],
        });

        setMessage("");
    }

    return (
        <ComputerWindow
            title="Virtual Banking System"
            subtitle="Demonstration account · No real money"
            icon={Landmark}
        >
            <div className="ca-bank-card">
                <div className="ca-bank-card-top">
                    <span>FTA Training Bank</span>

                    <Wallet size={24} />
                </div>

                <span className="ca-bank-label">
                    Available virtual balance
                </span>

                <strong>
                    {money(state.balance)}
                </strong>

                <div className="ca-bank-card-bottom">
                    <span>Alex Student</span>

                    <span>•••• 0001</span>
                </div>
            </div>

            <div className="ca-instruction">
                <strong>Transaction instructions</strong>

                <p>
                    1. Deposit ₦2,000.
                </p>

                <p>
                    2. Withdraw ₦1,000.
                </p>
            </div>

            <Field
                label="Transaction amount (₦)"
                type="number"
                min={1}
                max={100000}
                value={state.amount}
                disabled={disabled || completed}
                placeholder="Enter amount"
                onChange={value => {
                    update({
                        amount: value,
                    });

                    setMessage("");
                }}
            />

            <div className="ca-action-grid">
                <ActionButton
                    disabled={disabled || completed}
                    onClick={() =>
                        performTransaction("deposit")
                    }
                >
                    <Plus size={18} />

                    Deposit
                </ActionButton>

                <ActionButton
                    variant="secondary"
                    disabled={disabled || completed}
                    onClick={() =>
                        performTransaction("withdrawal")
                    }
                >
                    <Minus size={18} />

                    Withdraw
                </ActionButton>
            </div>

            {message && (
                <Feedback>
                    {message}
                </Feedback>
            )}

            <div className="ca-transaction-list">
                <h4>Transaction history</h4>

                <div className="ca-transaction">
                    <div>
                        <strong>Opening balance</strong>

                        <span>Training account</span>
                    </div>

                    <strong>
                        {money(BANK_INITIAL_BALANCE)}
                    </strong>
                </div>

                {state.transactions.map(transaction => (
                    <div
                        className="ca-transaction"
                        key={transaction.id}
                    >
                        <div>
                            <strong>
                                {transaction.type === "deposit"
                                    ? "Deposit"
                                    : "Withdrawal"
                                }
                            </strong>

                            <span>
                                Balance:{" "}
                                {money(transaction.balance)}
                            </span>
                        </div>

                        <strong
                            className={
                                transaction.type === "deposit"
                                    ? "ca-positive"
                                    : "ca-negative"
                            }
                        >
                            {transaction.type === "deposit"
                                ? "+"
                                : "−"
                            }

                            {money(transaction.amount)}
                        </strong>
                    </div>
                ))}
            </div>

            {completed && (
                <Feedback success>
                    Mission completed!

                    Your balance is ₦6,000.
                    The computer recorded both
                    transactions and updated the
                    account balance automatically.
                </Feedback>
            )}

            {state.transactions.length > 0 &&
                !completed && (
                    <Feedback>
                        Follow the required transaction
                        order and amounts.

                        You can reset this banking
                        activity without resetting
                        the other workplaces.
                    </Feedback>
                )
            }

            <ActionButton
                variant="secondary"
                disabled={disabled}
                onClick={resetBank}
            >
                <RotateCcw size={16} />

                Reset bank activity
            </ActionButton>
        </ComputerWindow>
    );
}

/* ============================================================
   SUPERMARKET SIMULATOR
============================================================ */

function SupermarketSimulator({
    state,
    update,
    disabled,
}) {
    const cart =
        state.cart;

    const total =
        getCartTotal(cart);

    const completed =
        supermarketCompleted(state);

    function changeQuantity(productId, amount) {
        const current =
            Number(cart[productId]) || 0;

        const next =
            Math.max(
                0,
                Math.min(20, current + amount)
            );

        const nextCart = {
            ...cart,

            [productId]: next,
        };

        update({
            cart: nextCart,

            receipt: null,
        });
    }

    function generateReceipt() {
        if (total <= 0) {
            return;
        }

        update({
            receipt: {
                id: "SALE-001",

                items: {
                    ...cart,
                },

                total,
            },
        });
    }

    return (
        <ComputerWindow
            title="Supermarket Checkout"
            subtitle="Virtual point-of-sale system"
            icon={ShoppingCart}
        >
            <div className="ca-instruction">
                Customer shopping list:

                <strong>
                    {" "}2 notebooks and 1 pen.
                </strong>
            </div>

            <div className="ca-product-grid">
                {PRODUCTS.map(product => {
                    const quantity =
                        Number(cart[product.id]) || 0;

                    return (
                        <div
                            className="ca-product"
                            key={product.id}
                        >
                            <div className="ca-product-image">
                                {product.emoji}
                            </div>

                            <h4>{product.name}</h4>

                            <strong>
                                {money(product.price)}
                            </strong>

                            <div className="ca-quantity">
                                <button
                                    type="button"
                                    disabled={
                                        disabled ||
                                        quantity <= 0
                                    }
                                    aria-label={`Remove ${product.name}`}
                                    onClick={() =>
                                        changeQuantity(
                                            product.id,
                                            -1
                                        )
                                    }
                                >
                                    <Minus size={16} />
                                </button>

                                <span>{quantity}</span>

                                <button
                                    type="button"
                                    disabled={
                                        disabled ||
                                        quantity >= 20
                                    }
                                    aria-label={`Add ${product.name}`}
                                    onClick={() =>
                                        changeQuantity(
                                            product.id,
                                            1
                                        )
                                    }
                                >
                                    <Plus size={16} />
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="ca-basket">
                <div className="ca-basket-heading">
                    <ShoppingCart size={20} />

                    <h4>Shopping basket</h4>
                </div>

                {PRODUCTS.filter(
                    product =>
                        Number(cart[product.id]) > 0
                ).length === 0 && (
                        <p className="ca-muted">
                            Your basket is empty.
                            Select products above.
                        </p>
                    )}

                {PRODUCTS.filter(
                    product =>
                        Number(cart[product.id]) > 0
                ).map(product => (
                    <div
                        className="ca-basket-row"
                        key={product.id}
                    >
                        <span>
                            {product.name} ×{" "}
                            {cart[product.id]}
                        </span>

                        <strong>
                            {money(
                                product.price *
                                cart[product.id]
                            )}
                        </strong>
                    </div>
                ))}

                <div className="ca-basket-total">
                    <span>Total bill</span>

                    <strong>
                        {money(total)}
                    </strong>
                </div>
            </div>

            <ActionButton
                disabled={
                    disabled ||
                    total <= 0
                }
                onClick={generateReceipt}
            >
                <Receipt size={18} />

                Generate receipt
            </ActionButton>

            {state.receipt && (
                <div className="ca-receipt">
                    <div className="ca-receipt-title">
                        <ShoppingCart size={25} />

                        <h3>FTA Training Store</h3>

                        <p>
                            Virtual sales receipt
                        </p>

                        <span>
                            {state.receipt.id}
                        </span>
                    </div>

                    <div className="ca-receipt-items">
                        {PRODUCTS.filter(
                            product =>
                                Number(
                                    state.receipt.items?.[product.id]
                                ) > 0
                        ).map(product => (
                            <div
                                className="ca-basket-row"
                                key={product.id}
                            >
                                <span>
                                    {product.name} ×{" "}
                                    {
                                        state.receipt.items[
                                        product.id
                                        ]
                                    }
                                </span>

                                <strong>
                                    {money(
                                        product.price *
                                        state.receipt.items[
                                        product.id
                                        ]
                                    )}
                                </strong>
                            </div>
                        ))}
                    </div>

                    <div className="ca-basket-total">
                        <span>Total</span>

                        <strong>
                            {money(state.receipt.total)}
                        </strong>
                    </div>

                    <p className="ca-receipt-footer">
                        Thank you for shopping!
                    </p>
                </div>
            )}

            {completed && (
                <Feedback success>
                    Correct! The computer calculated
                    the total bill of ₦1,200 and
                    prepared the customer's receipt.

                    This helps the cashier work
                    quickly and reduces calculation
                    errors.
                </Feedback>
            )}

            {state.receipt && !completed && (
                <Feedback>
                    Your receipt has been generated.

                    Check the shopping list and make
                    sure you have exactly two
                    notebooks and one pen.
                </Feedback>
            )}
        </ComputerWindow>
    );
}

/* ============================================================
   EXPLORE WORKPLACES
============================================================ */

function WorkplaceScene({
    workplace,
}) {
    const Icon =
        workplace.icon;

    return (
        <div
            className="ca-workplace-scene"
            style={{
                "--workplace-color":
                    workplace.color,
            }}
        >
            <div className="ca-scene-label">
                <Icon size={17} />

                {workplace.name}
            </div>

            <div className="ca-scene-decoration">
                {workplace.emoji}
            </div>

            <div className="ca-scene-desk">
                <div className="ca-scene-monitor">
                    <div className="ca-scene-screen">
                        <div className="ca-scene-screen-top">
                            <i />
                            <i />
                            <i />
                        </div>

                        <Icon size={40} />

                        <strong>
                            {workplace.name} computer
                        </strong>

                        <div className="ca-scene-lines">
                            <i />
                            <i />
                            <i />
                        </div>
                    </div>
                </div>

                <div className="ca-monitor-stand" />

                <div className="ca-monitor-base" />

                <div className="ca-scene-keyboard" />
            </div>

            <div className="ca-scene-floor" />
        </div>
    );
}

function ExploreSection({
    workplace,
    explored,
    onExplore,
    onPractice,
    disabled,
}) {
    return (
        <div className="ca-explore-grid">
            <WorkplaceScene
                workplace={workplace}
            />

            <div className="ca-panel ca-workplace-info">
                <span className="ca-eyebrow">
                    Computers in everyday life
                </span>

                <h2>
                    Computers in the{" "}
                    {workplace.name.toLowerCase()}
                </h2>

                <p className="ca-description">
                    {workplace.description}
                </p>

                <h3>Why are computers useful here?</h3>

                <div className="ca-benefits">
                    {workplace.benefits.map(benefit => (
                        <div key={benefit}>
                            <CheckCircle2 size={19} />

                            <span>{benefit}</span>
                        </div>
                    ))}
                </div>

                <div className="ca-explore-actions">
                    <ActionButton
                        disabled={disabled || explored}
                        onClick={onExplore}
                        variant={
                            explored
                                ? "secondary"
                                : "primary"
                        }
                    >
                        <CheckCircle2 size={18} />

                        {explored
                            ? "Workplace explored"
                            : "Mark as explored"
                        }
                    </ActionButton>

                    <ActionButton
                        variant="secondary"
                        onClick={onPractice}
                    >
                        Start practical

                        <ArrowRight size={18} />
                    </ActionButton>
                </div>
            </div>
        </div>
    );
}

/* ============================================================
   KNOWLEDGE CHALLENGE
============================================================ */

function ChallengeSection({
    answers,
    onAnswer,
    disabled,
}) {
    const [index, setIndex] =
        useState(0);

    const question =
        QUESTIONS[index];

    const selected =
        answers[question.id];

    const answered =
        QUESTIONS.filter(
            item =>
                item.options.some(
                    option =>
                        option.id === answers[item.id]
                )
        ).length;

    return (
        <div className="ca-panel ca-challenge">
            <div className="ca-challenge-top">
                <div>
                    <span className="ca-eyebrow">
                        Knowledge challenge
                    </span>

                    <h2>
                        Test your understanding
                    </h2>
                </div>

                <div className="ca-question-counter">
                    {index + 1}/{QUESTIONS.length}
                </div>
            </div>

            <div className="ca-question-nav">
                {QUESTIONS.map((item, position) => (
                    <button
                        type="button"
                        key={item.id}
                        aria-label={`Question ${position + 1}`}
                        aria-current={
                            position === index
                                ? "step"
                                : undefined
                        }
                        onClick={() =>
                            setIndex(position)
                        }
                        className={`
                            ${position === index
                                ? "ca-current"
                                : ""
                            }

                            ${answers[item.id]
                                ? "ca-answered"
                                : ""
                            }
                        `}
                    >
                        {position + 1}
                    </button>
                ))}
            </div>

            <div className="ca-question">
                <div className="ca-question-icon">
                    <CircleHelp size={28} />
                </div>

                <h3>{question.question}</h3>
            </div>

            <div className="ca-options">
                {question.options.map((option, position) => (
                    <button
                        type="button"
                        key={option.id}
                        disabled={disabled}
                        aria-pressed={
                            selected === option.id
                        }
                        onClick={() =>
                            onAnswer(
                                question.id,
                                option.id
                            )
                        }
                        className={`
                            ca-option

                            ${selected === option.id
                                ? "ca-option-selected"
                                : ""
                            }
                        `}
                    >
                        <span className="ca-option-letter">
                            {String.fromCharCode(
                                65 + position
                            )}
                        </span>

                        <span className="ca-option-label">
                            {option.label}
                        </span>

                        {selected === option.id && (
                            <CheckCircle2 size={20} />
                        )}
                    </button>
                ))}
            </div>

            {selected && (
                <Feedback
                    success={
                        selected === question.correct
                    }
                >
                    <strong>
                        {selected === question.correct
                            ? "Correct!"
                            : "Think about it again."
                        }
                    </strong>

                    <p>
                        {question.explanation}
                    </p>
                </Feedback>
            )}

            <div className="ca-challenge-footer">
                <ActionButton
                    variant="secondary"
                    disabled={index === 0}
                    onClick={() =>
                        setIndex(
                            previous =>
                                previous - 1
                        )
                    }
                >
                    <ArrowLeft size={17} />

                    Previous
                </ActionButton>

                <span>
                    {answered}/{QUESTIONS.length} answered
                </span>

                <ActionButton
                    disabled={
                        index === QUESTIONS.length - 1
                    }
                    onClick={() =>
                        setIndex(
                            previous =>
                                previous + 1
                        )
                    }
                >
                    Next

                    <ArrowRight size={17} />
                </ActionButton>
            </div>
        </div>
    );
}

/* ============================================================
   MAIN COMPUTER APPLICATIONS LABORATORY
============================================================ */

export default function ComputerApplicationsLab({
    state,
    onChange,
    configuration = {},
    disabled = false,
}) {
    const {
        workspace,
        update,
        updateGroup,
    } = useApplicationsWorkspace(
        state,
        onChange,
        disabled
    );

    const [section, setSection] =
        useState(
            workspace.activeSection || "explore"
        );

    const [selectedWorkplace, setSelectedWorkplace] =
        useState(
            workspace.selectedWorkplace || "school"
        );

    const [showReset, setShowReset] =
        useState(false);

    useEffect(() => {
        if (
            ["explore", "practice", "challenge"]
                .includes(workspace.activeSection)
        ) {
            setSection(
                workspace.activeSection
            );
        }

        if (
            WORKPLACES.some(
                workplace =>
                    workplace.id ===
                    workspace.selectedWorkplace
            )
        ) {
            setSelectedWorkplace(
                workspace.selectedWorkplace
            );
        }
    }, [
        workspace.activeSection,
        workspace.selectedWorkplace,
    ]);

    const workplace =
        WORKPLACES.find(
            item =>
                item.id === selectedWorkplace
        ) || WORKPLACES[0];

    const completedTasks =
        getCompletedTasks(workspace);

    const exploredCount =
        WORKPLACES.filter(
            item =>
                workspace.exploredWorkplaces.includes(
                    item.id
                )
        ).length;

    const practicalCount =
        Object.values(completedTasks)
            .filter(Boolean)
            .length;

    const answeredCount =
        QUESTIONS.filter(
            question =>
                question.options.some(
                    option =>
                        option.id ===
                        workspace.answers[question.id]
                )
        ).length;

    const totalActivities =
        WORKPLACES.length * 2 +
        QUESTIONS.length;

    const completedActivities =
        exploredCount +
        practicalCount +
        answeredCount;

    const percentage =
        Math.round(
            completedActivities /
            totalActivities *
            100
        );

    const ready =
        applicationsReady(workspace);

    function changeSection(nextSection) {
        setSection(nextSection);

        if (!disabled) {
            update({
                activeSection: nextSection,
            });
        }
    }

    function chooseWorkplace(id) {
        setSelectedWorkplace(id);

        if (!disabled) {
            update({
                selectedWorkplace: id,
            });
        }
    }

    function markExplored() {
        update(current => ({
            exploredWorkplaces: [
                ...new Set([
                    ...current.exploredWorkplaces,
                    workplace.id,
                ]),
            ],
        }));
    }

    function answerQuestion(questionId, optionId) {
        update(current => ({
            answers: {
                ...current.answers,

                [questionId]: optionId,
            },
        }));
    }

    function resetLaboratory() {
        if (disabled) {
            return;
        }

        update(
            JSON.parse(
                JSON.stringify(
                    EMPTY_APPLICATIONS
                )
            )
        );

        setSection("explore");

        setSelectedWorkplace("school");

        setShowReset(false);
    }

    function renderSimulator() {
        const props = {
            state:
                workspace[workplace.id],

            update:
                patch =>
                    updateGroup(
                        workplace.id,
                        patch
                    ),

            disabled,
        };

        switch (workplace.id) {
            case "school":
                return (
                    <SchoolSimulator
                        {...props}
                    />
                );

            case "hospital":
                return (
                    <HospitalSimulator
                        {...props}
                    />
                );

            case "bank":
                return (
                    <BankSimulator
                        {...props}
                    />
                );

            case "supermarket":
                return (
                    <SupermarketSimulator
                        {...props}
                    />
                );

            default:
                return null;
        }
    }

    const tabs = [
        {
            id: "explore",
            label: "Explore workplaces",
            icon: Building2,
            count:
                `${exploredCount}/4`,
        },
        {
            id: "practice",
            label: "Practical tasks",
            icon: Monitor,
            count:
                `${practicalCount}/4`,
        },
        {
            id: "challenge",
            label: "Challenge",
            icon: Trophy,
            count:
                `${answeredCount}/6`,
        },
    ];

    return (
        <section className="ca-lab">
            {/* ============================================
                LABORATORY HEADER
            ============================================ */}

            <header className="ca-hero">
                <div className="ca-hero-content">
                    <div className="ca-academy-brand">
                        <img
                            src="/branding/logofirst.JPG"
                            alt="First Tech Academy"
                        />
                        <div>
                            <strong>FIRST TECH ACADEMY</strong>
                            <small>Education. simplified.</small>
                        </div>
                    </div>
                    <div className="ca-hero-badge">
                        <BookOpen size={15} />

                        Form 1 · Term 1 · Lesson 2
                    </div>

                    <h1>
                        Computer Applications
                        Laboratory
                    </h1>

                    <p>
                        {configuration.description ||
                            "Discover how computers help people at school, in hospitals, at banks and in supermarkets. Complete real-life simulated tasks and learn why computers are useful."
                        }
                    </p>

                    <div className="ca-hero-tags">
                        <span>4 workplaces</span>
                        <span>4 practical missions</span>
                        <span>6 challenges</span>
                    </div>
                </div>

                <div className="ca-hero-progress">
                    <div className="ca-progress-ring">
                        <svg viewBox="0 0 120 120">
                            <circle
                                cx="60"
                                cy="60"
                                r="50"
                                fill="none"
                                stroke="rgba(255,255,255,.15)"
                                strokeWidth="9"
                            />

                            <circle
                                cx="60"
                                cy="60"
                                r="50"
                                fill="none"
                                stroke="#C5A66B"
                                strokeWidth="9"
                                strokeLinecap="round"
                                strokeDasharray={
                                    `${percentage * 3.14159} 314.159`
                                }
                                transform="rotate(-90 60 60)"
                            />
                        </svg>

                        <strong>
                            {percentage}%
                        </strong>
                    </div>

                    <span>
                        {completedActivities}/
                        {totalActivities} activities
                    </span>
                </div>
            </header>

            {/* ============================================
                REVIEW MODE
            ============================================ */}

            {disabled && (
                <Feedback>
                    This workspace is currently
                    read-only.

                    You can explore the laboratory
                    and review your answers.
                    Use the shared laboratory
                    controller to start a new attempt.
                </Feedback>
            )}

            {/* ============================================
                LEARNING SECTION NAVIGATION
            ============================================ */}

            <nav
                className="ca-tabs"
                aria-label="Laboratory activities"
            >
                {tabs.map(tab => {
                    const Icon =
                        tab.icon;

                    return (
                        <button
                            type="button"
                            key={tab.id}
                            aria-pressed={
                                section === tab.id
                            }
                            className={`
                                ca-tab

                                ${section === tab.id
                                    ? "ca-tab-active"
                                    : ""
                                }
                            `}
                            onClick={() =>
                                changeSection(tab.id)
                            }
                        >
                            <Icon size={20} />

                            <span>
                                {tab.label}
                            </span>

                            <small>
                                {tab.count}
                            </small>
                        </button>
                    );
                })}
            </nav>

            {/* ============================================
                WORKPLACE SELECTOR
            ============================================ */}

            {section !== "challenge" && (
                <div className="ca-workplace-grid">
                    {WORKPLACES.map(item => {
                        const Icon =
                            item.icon;

                        const active =
                            workplace.id === item.id;

                        const done =
                            section === "practice"
                                ? completedTasks[item.id]
                                : workspace.exploredWorkplaces.includes(
                                    item.id
                                );

                        return (
                            <button
                                type="button"
                                key={item.id}
                                aria-pressed={active}
                                onClick={() =>
                                    chooseWorkplace(item.id)
                                }
                                className={`
                                    ca-workplace-button

                                    ${active
                                        ? "ca-workplace-active"
                                        : ""
                                    }
                                `}
                                style={{
                                    "--workplace-color":
                                        item.color,
                                }}
                            >
                                <div className="ca-workplace-icon">
                                    <Icon size={25} />
                                </div>

                                <div className="ca-workplace-name">
                                    <strong>
                                        {item.name}
                                    </strong>

                                    <small>
                                        {done
                                            ? "Completed"
                                            : "Explore"
                                        }
                                    </small>
                                </div>

                                {done && (
                                    <CheckCircle2
                                        size={17}
                                        className="ca-done"
                                    />
                                )}
                            </button>
                        );
                    })}
                </div>
            )}

            {/* ============================================
                EXPLORE
            ============================================ */}

            {section === "explore" && (
                <ExploreSection
                    workplace={workplace}
                    explored={
                        workspace.exploredWorkplaces.includes(
                            workplace.id
                        )
                    }
                    onExplore={markExplored}
                    onPractice={() =>
                        changeSection("practice")
                    }
                    disabled={disabled}
                />
            )}

            {/* ============================================
                PRACTICAL WORKSPACE
            ============================================ */}

            {section === "practice" && (
                <div className="ca-practice-layout">
                    <Mission
                        workplace={workplace}
                        completed={
                            completedTasks[workplace.id]
                        }
                    />

                    {renderSimulator()}

                    <div className="ca-panel ca-learning-note">
                        <Lightbulb size={25} />

                        <div>
                            <h3>
                                What have you learned?
                            </h3>

                            <p>
                                {workplace.description}
                            </p>

                            <p>
                                Computers help people
                                perform tasks efficiently,
                                but people must still
                                provide correct information
                                and instructions.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* ============================================
                CHALLENGE
            ============================================ */}

            {section === "challenge" && (
                <ChallengeSection
                    answers={workspace.answers}
                    onAnswer={answerQuestion}
                    disabled={disabled}
                />
            )}

            {/* ============================================
                COMPLETION SUMMARY
            ============================================ */}

            <div className="ca-panel ca-summary">
                <div className="ca-summary-heading">
                    <div className="ca-summary-icon">
                        <Trophy size={26} />
                    </div>

                    <div>
                        <h3>
                            Your laboratory progress
                        </h3>

                        <p>
                            Complete every required
                            activity before submitting.
                        </p>
                    </div>
                </div>

                <div className="ca-summary-grid">
                    <div>
                        <span>Workplaces</span>

                        <strong>
                            {exploredCount}/4
                        </strong>
                    </div>

                    <div>
                        <span>Practical tasks</span>

                        <strong>
                            {practicalCount}/4
                        </strong>
                    </div>

                    <div>
                        <span>Questions</span>

                        <strong>
                            {answeredCount}/6
                        </strong>
                    </div>
                </div>

                <div
                    className="ca-progress-track"
                    role="progressbar"
                    aria-label="Activity completion"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={percentage}
                >
                    <div
                        style={{
                            width: `${percentage}%`,
                        }}
                    />
                </div>

                {ready ? (
                    <Feedback success>
                        All required activities are
                        completed!

                        You can now use the Submit
                        Assessment button in the
                        laboratory controller.
                    </Feedback>
                ) : (
                    <p className="ca-muted">
                        {totalActivities - completedActivities}
                        {" "}activities remaining.
                    </p>
                )}

                {!disabled && (
                    <ActionButton
                        variant="secondary"
                        onClick={() =>
                            setShowReset(true)
                        }
                    >
                        <RotateCcw size={16} />

                        Reset this workspace
                    </ActionButton>
                )}
            </div>

            {/* ============================================
                RESET CONFIRMATION
            ============================================ */}

            {showReset && !disabled && (
                <div
                    role="alertdialog"
                    aria-label="Reset laboratory workspace"
                    className="ca-reset-dialog"
                >
                    <div className="ca-reset-heading">
                        <RotateCcw size={24} />

                        <button
                            type="button"
                            aria-label="Cancel reset"
                            onClick={() =>
                                setShowReset(false)
                            }
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <h3>
                        Reset your current workspace?
                    </h3>

                    <p>
                        This clears the current
                        workplace activities,
                        transactions, records and
                        answers.

                        Previously submitted attempts
                        will not be deleted.
                    </p>

                    <div className="ca-action-grid">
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
                            onClick={resetLaboratory}
                        >
                            Reset workspace
                        </ActionButton>
                    </div>
                </div>
            )}
        </section>
    );
}
