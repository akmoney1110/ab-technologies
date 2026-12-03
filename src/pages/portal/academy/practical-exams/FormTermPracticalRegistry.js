
const TERM_COMPONENTS = new Map();

const VALID_FORMS = new Set([1, 2, 3, 4, 5, 6]);
const VALID_TERMS = new Set([1, 2, 3]);

export function registerFormTermPractical(
    formNumber,
    termNumber,
    component
) {
    if (
        !VALID_FORMS.has(formNumber) ||
        !VALID_TERMS.has(termNumber) ||
        typeof component !== "function"
    ) {
        throw new Error("Invalid practical examination registration.");
    }

    TERM_COMPONENTS.set(
        `${formNumber}:${termNumber}`,
        component
    );
}

function readNumber(...values) {
    for (const value of values) {
        const number = Number(value);
        if (Number.isInteger(number) && number > 0) {
            return number;
        }
    }
    return null;
}

export function resolvePracticalIdentity(data) {
    const assessment = data?.assessment || {};
    const enrollment = data?.enrollment || {};

    const formNumber = readNumber(
        assessment.form_number,
        assessment.level?.level_number,
        enrollment.level?.level_number,
        data?.form_number
    );

    const termNumber = readNumber(
        assessment.term_number,
        assessment.term?.term_number,
        data?.term_number
    );

    const mode = String(
        data?.delivery_mode ||
        assessment.delivery_mode ||
        data?.mode ||
        ""
    ).toUpperCase();

    return {
        formNumber,
        termNumber,
        isTerm: assessment.scope === "TERM",
        isPractical: [
            "PRACTICAL_EXAM",
            "FRONTEND_PRACTICAL_EXAM"
        ].includes(mode)
    };
}

export function resolveFormTermPractical(data) {
    const identity = resolvePracticalIdentity(data);

    if (!identity.isTerm || !identity.isPractical) {
        return null;
    }

    return TERM_COMPONENTS.get(
        `${identity.formNumber}:${identity.termNumber}`
    ) || null;
}
