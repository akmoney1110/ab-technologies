
import React, {
    useCallback,
    useEffect,
    useId,
    useLayoutEffect,
    useRef,
    useState,
} from "react";

import {
    Maximize,
    Minimize,
    Maximize2,
    Minimize2,
    X,
    Monitor,
    FlaskConical,
} from "lucide-react";

import "./LabFullscreenWrapper.css";


/* ============================================================
   AB TECH BRIDGE ACADEMY

   SHARED LABORATORY FULLSCREEN WRAPPER

   Features:
   - Fullscreen modal using the native dialog element
   - Optional browser fullscreen
   - Preserves the original engine instance
   - Supports all existing and future engines
   - Escape keyboard support
   - Focus restoration
   - Responsive laboratory workspace
   - Background scroll protection
   - Compatible with React Three Fiber
   - No changes to engine state or database
============================================================ */


/* ============================================================
   HELPERS
============================================================ */

function getFullscreenElement() {
    if (typeof document === "undefined") {
        return null;
    }

    return document.fullscreenElement || null;
}


function browserFullscreenSupported(element) {
    return Boolean(
        typeof document !== "undefined" &&
        document.fullscreenEnabled &&
        element &&
        typeof element.requestFullscreen === "function"
    );
}


function getErrorMessage(error, fallback) {
    if (
        error &&
        typeof error.message === "string" &&
        error.message.trim()
    ) {
        return error.message;
    }

    return fallback;
}


/* ============================================================
   MAIN FULLSCREEN WRAPPER
============================================================ */

export default function LabFullscreenWrapper({
    children,

    title = "Practical Laboratory",

    engineId = "",

    className = "",

    disabled = false,

    allowBrowserFullscreen = true,

    onFullscreenChange,
}) {
    /* ========================================================
       REFERENCES
    ======================================================== */

    const dialogRef = useRef(null);

    const surfaceRef = useRef(null);

    const workspaceRef = useRef(null);

    const fullscreenButtonRef = useRef(null);

    const exitButtonRef = useRef(null);

    const previousFocusRef = useRef(null);

    const previousScrollRef = useRef(0);

    const modalOpenRef = useRef(false);

    const operationRef = useRef(false);

    const mountedRef = useRef(false);

    const animationFrameRef = useRef(null);

    const onFullscreenChangeRef = useRef(
        onFullscreenChange
    );


    /* ========================================================
       LOCAL UI STATE

       None of these values are part of the
       student's saved laboratory workspace.
    ======================================================== */

    const [isFullscreen, setIsFullscreen] =
        useState(false);

    const [isBrowserFullscreen, setIsBrowserFullscreen] =
        useState(false);

    const [supportsBrowserFullscreen, setSupportsBrowserFullscreen] =
        useState(false);

    const [isTransitioning, setIsTransitioning] =
        useState(false);

    const [error, setError] =
        useState("");

    const titleId = useId();

    const descriptionId = useId();


    /* ========================================================
       KEEP CALLBACK CURRENT
    ======================================================== */

    useEffect(() => {
        onFullscreenChangeRef.current =
            onFullscreenChange;
    }, [onFullscreenChange]);


    /* ========================================================
       NOTIFY OPTIONAL PARENT CALLBACK
    ======================================================== */

    const notifyFullscreenChange = useCallback(
        (nextValue) => {
            try {
                onFullscreenChangeRef.current?.(
                    nextValue
                );
            } catch (callbackError) {
                console.error(
                    "[LabFullscreenWrapper] Callback error:",
                    callbackError
                );
            }
        },
        []
    );


    /* ========================================================
       SCHEDULE FOCUS

       Wait until React has updated the toolbar
       before focusing its newly visible control.
    ======================================================== */

    const scheduleFocus = useCallback(
        (elementRef) => {
            if (animationFrameRef.current !== null) {
                cancelAnimationFrame(
                    animationFrameRef.current
                );
            }

            animationFrameRef.current =
                requestAnimationFrame(() => {
                    animationFrameRef.current = null;

                    if (!mountedRef.current) {
                        return;
                    }

                    const element =
                        elementRef.current;

                    if (
                        element &&
                        typeof element.focus === "function"
                    ) {
                        element.focus({
                            preventScroll: true,
                        });
                    }
                });
        },
        []
    );


    /* ========================================================
       INITIALIZE THE DIALOG

       The dialog is initially opened as a
       non-modal element using show().

       Its children remain mounted throughout
       the normal and fullscreen transitions.
    ======================================================== */

    useLayoutEffect(() => {
        mountedRef.current = true;

        const dialog =
            dialogRef.current;

        const surface =
            surfaceRef.current;

        if (!dialog) {
            return undefined;
        }

        /*
           Start in the normal laboratory layout.

           Do not use showModal() here.
        */

        if (!dialog.open) {
            if (typeof dialog.show === "function") {
                dialog.show();
            } else {
                dialog.setAttribute(
                    "open",
                    ""
                );
            }
        }

        setSupportsBrowserFullscreen(
            browserFullscreenSupported(surface)
        );

        return () => {
            mountedRef.current = false;

            modalOpenRef.current = false;

            operationRef.current = false;

            if (
                animationFrameRef.current !== null
            ) {
                cancelAnimationFrame(
                    animationFrameRef.current
                );

                animationFrameRef.current = null;
            }

            /*
               If the engine is removed while
               browser fullscreen is active,
               release fullscreen when possible.
            */

            if (
                getFullscreenElement() === surface &&
                typeof document.exitFullscreen === "function"
            ) {
                try {
                    Promise.resolve(
                        document.exitFullscreen()
                    ).catch(() => { });
                } catch {
                    // Browser may already be exiting.
                }
            }

            if (
                dialog.open &&
                typeof dialog.close === "function"
            ) {
                dialog.close();
            }
        };
    }, []);


    /* ========================================================
       ENTER FULLSCREEN MODAL
    ======================================================== */

    const enterFullscreen = useCallback(() => {
        if (
            disabled ||
            operationRef.current ||
            modalOpenRef.current
        ) {
            return;
        }

        const dialog =
            dialogRef.current;

        const workspace =
            workspaceRef.current;

        if (!dialog) {
            return;
        }

        if (
            typeof dialog.showModal !== "function" ||
            typeof dialog.close !== "function"
        ) {
            setError(
                "Fullscreen laboratory mode is not supported by this browser. Please use an updated browser."
            );

            return;
        }

        operationRef.current = true;

        setIsTransitioning(true);

        setError("");

        /*
           Remember the focused element so that
           keyboard navigation can resume normally
           when fullscreen is closed.
        */

        previousFocusRef.current =
            document.activeElement;

        previousScrollRef.current =
            workspace?.scrollTop || 0;

        try {
            /*
               The dialog must first be closed
               before switching from non-modal
               mode to modal mode.

               This does NOT unmount its children.
            */

            if (dialog.open) {
                dialog.close();
            }

            dialog.showModal();

            modalOpenRef.current = true;

            setIsFullscreen(true);

            notifyFullscreenChange(true);

            scheduleFocus(exitButtonRef);

        } catch (fullscreenError) {
            modalOpenRef.current = false;

            setIsFullscreen(false);

            /*
               Restore the normal laboratory
               if opening the modal fails.
            */

            if (!dialog.open) {
                try {
                    dialog.show();
                } catch {
                    dialog.setAttribute(
                        "open",
                        ""
                    );
                }
            }

            setError(
                getErrorMessage(
                    fullscreenError,
                    "Unable to open the fullscreen laboratory."
                )
            );

            console.error(
                "[LabFullscreenWrapper] Open error:",
                fullscreenError
            );

        } finally {
            operationRef.current = false;

            setIsTransitioning(false);
        }
    }, [
        disabled,
        notifyFullscreenChange,
        scheduleFocus,
    ]);


    /* ========================================================
       EXIT BROWSER FULLSCREEN

       Only exit fullscreen if it belongs
       to this laboratory wrapper.
    ======================================================== */

    const exitBrowserFullscreen =
        useCallback(async () => {
            const surface =
                surfaceRef.current;

            const fullscreenElement =
                getFullscreenElement();

            if (
                !surface ||
                fullscreenElement !== surface
            ) {
                return true;
            }

            if (
                typeof document.exitFullscreen !==
                "function"
            ) {
                return false;
            }

            try {
                await document.exitFullscreen();

                return true;

            } catch (fullscreenError) {
                if (mountedRef.current) {
                    setError(
                        getErrorMessage(
                            fullscreenError,
                            "Unable to exit browser fullscreen."
                        )
                    );
                }

                return false;
            }
        }, []);


    /* ========================================================
       EXIT FULLSCREEN MODAL
    ======================================================== */

    const exitFullscreen = useCallback(async () => {
        if (
            operationRef.current ||
            !modalOpenRef.current
        ) {
            return;
        }

        const dialog =
            dialogRef.current;

        if (!dialog) {
            return;
        }

        operationRef.current = true;

        setIsTransitioning(true);

        setError("");

        try {
            /*
               Exit native browser fullscreen
               before returning the dialog to
               its normal inline position.
            */

            const exitedBrowser =
                await exitBrowserFullscreen();

            if (!mountedRef.current) {
                return;
            }

            if (!exitedBrowser) {
                return;
            }

            /*
               Remove the dialog from the
               browser's modal top layer.
            */

            if (dialog.open) {
                dialog.close();
            }

            /*
               Reopen the SAME dialog in its
               original non-modal position.
            */

            dialog.show();

            modalOpenRef.current = false;

            setIsFullscreen(false);

            setIsBrowserFullscreen(false);

            notifyFullscreenChange(false);

            /*
               Restore the original inline
               workspace scroll position.
            */

            if (workspaceRef.current) {
                workspaceRef.current.scrollTop =
                    previousScrollRef.current;
            }

            /*
               Restore keyboard focus to the
               original fullscreen button.
            */

            const previousFocus =
                previousFocusRef.current;

            if (
                previousFocus &&
                previousFocus.isConnected &&
                typeof previousFocus.focus === "function"
            ) {
                previousFocus.focus({
                    preventScroll: true,
                });
            } else {
                scheduleFocus(
                    fullscreenButtonRef
                );
            }

            previousFocusRef.current = null;

        } catch (fullscreenError) {
            if (!mountedRef.current) {
                return;
            }

            /*
               Ensure the engine stays visible
               even if restoring the dialog fails.
            */

            modalOpenRef.current = false;

            setIsFullscreen(false);

            setIsBrowserFullscreen(false);

            if (!dialog.open) {
                dialog.setAttribute(
                    "open",
                    ""
                );
            }

            notifyFullscreenChange(false);

            setError(
                getErrorMessage(
                    fullscreenError,
                    "Unable to restore the normal laboratory layout."
                )
            );

            console.error(
                "[LabFullscreenWrapper] Close error:",
                fullscreenError
            );

        } finally {
            operationRef.current = false;

            if (mountedRef.current) {
                setIsTransitioning(false);
            }
        }
    }, [
        exitBrowserFullscreen,
        notifyFullscreenChange,
        scheduleFocus,
    ]);


    /* ========================================================
       TOGGLE NATIVE BROWSER FULLSCREEN

       This is optional.

       The modal already covers the application.
       Native fullscreen additionally hides the
       browser's own toolbar and tabs.
    ======================================================== */

    const toggleBrowserFullscreen =
        useCallback(async () => {
            if (
                !modalOpenRef.current ||
                operationRef.current
            ) {
                return;
            }

            const surface =
                surfaceRef.current;

            if (!surface) {
                return;
            }

            setError("");

            operationRef.current = true;

            setIsTransitioning(true);

            try {
                if (
                    getFullscreenElement() ===
                    surface
                ) {
                    await exitBrowserFullscreen();

                    return;
                }

                if (
                    !browserFullscreenSupported(
                        surface
                    )
                ) {
                    setError(
                        "Browser fullscreen is not available on this device. You can continue using the fullscreen laboratory modal."
                    );

                    return;
                }

                /*
                   Request fullscreen on the
                   inner surface, not the dialog.

                   A dialog element itself is not
                   eligible for requestFullscreen().
                */

                await surface.requestFullscreen();

            } catch (fullscreenError) {
                if (mountedRef.current) {
                    setError(
                        getErrorMessage(
                            fullscreenError,
                            "The browser could not enter native fullscreen."
                        )
                    );
                }

            } finally {
                operationRef.current = false;

                if (mountedRef.current) {
                    setIsTransitioning(false);
                }
            }
        }, [exitBrowserFullscreen]);


    /* ========================================================
       SYNCHRONIZE BROWSER FULLSCREEN STATE

       Handles:
       - Browser Escape key
       - Browser fullscreen controls
       - External fullscreen changes
    ======================================================== */

    useEffect(() => {
        function handleFullscreenChange() {
            if (!mountedRef.current) {
                return;
            }

            const active =
                getFullscreenElement() ===
                surfaceRef.current;

            setIsBrowserFullscreen(active);
        }

        document.addEventListener(
            "fullscreenchange",
            handleFullscreenChange
        );

        return () => {
            document.removeEventListener(
                "fullscreenchange",
                handleFullscreenChange
            );
        };
    }, []);


    /* ========================================================
       ESCAPE KEY HANDLING

       Native dialog cancel events provide
       keyboard dismissal for modal mode.

       If native browser fullscreen is active,
       Escape exits browser fullscreen first.
    ======================================================== */

    const handleCancel = useCallback(
        (event) => {
            event.preventDefault();

            if (!modalOpenRef.current) {
                return;
            }

            if (
                getFullscreenElement() ===
                surfaceRef.current
            ) {
                void exitBrowserFullscreen();

                return;
            }

            void exitFullscreen();
        },
        [
            exitBrowserFullscreen,
            exitFullscreen,
        ]
    );


    /* ========================================================
       BACKGROUND SCROLL LOCK

       The native modal already makes the
       surrounding document inert.

       This additionally prevents the document
       from scrolling behind the laboratory.
    ======================================================== */

    useLayoutEffect(() => {
        if (!isFullscreen) {
            return undefined;
        }

        const body =
            document.body;

        const root =
            document.documentElement;

        const previousBodyOverflow =
            body.style.overflow;

        const previousRootOverflow =
            root.style.overflow;

        const previousOverscroll =
            body.style.overscrollBehavior;

        body.style.overflow = "hidden";

        root.style.overflow = "hidden";

        body.style.overscrollBehavior = "none";

        return () => {
            body.style.overflow =
                previousBodyOverflow;

            root.style.overflow =
                previousRootOverflow;

            body.style.overscrollBehavior =
                previousOverscroll;
        };
    }, [isFullscreen]);


    /* ========================================================
       RESIZE NOTIFICATION

       Most modern canvases, including React
       Three Fiber, observe their container size.

       Dispatch a resize event as an additional
       compatibility measure for older engines.
    ======================================================== */

    useEffect(() => {
        const frame =
            requestAnimationFrame(() => {
                window.dispatchEvent(
                    new Event("resize")
                );
            });

        return () => {
            cancelAnimationFrame(frame);
        };
    }, [
        isFullscreen,
        isBrowserFullscreen,
    ]);


    /* ========================================================
       TOGGLE MODAL
    ======================================================== */

    const toggleFullscreen = useCallback(() => {
        if (modalOpenRef.current) {
            void exitFullscreen();

            return;
        }

        enterFullscreen();
    }, [
        enterFullscreen,
        exitFullscreen,
    ]);


    /* ========================================================
       RENDER

       IMPORTANT:

       There is exactly ONE children element.

       The laboratory is not duplicated,
       conditionally mounted or moved into
       another React tree.
    ======================================================== */

    return (
        <div
            className={[
                "labfs-wrapper",
                className,
            ]
                .filter(Boolean)
                .join(" ")
            }
            data-lab-fullscreen={
                isFullscreen
                    ? "active"
                    : "inactive"
            }
            data-engine-id={engineId}
        >
            <dialog
                ref={dialogRef}

                className={[
                    "labfs-dialog",

                    isFullscreen
                        ? "labfs-dialog--fullscreen"
                        : "labfs-dialog--inline",
                ].join(" ")}

                aria-labelledby={
                    isFullscreen
                        ? titleId
                        : undefined
                }

                aria-describedby={
                    isFullscreen
                        ? descriptionId
                        : undefined
                }

                aria-modal={
                    isFullscreen
                        ? true
                        : undefined
                }

                role={
                    isFullscreen
                        ? "dialog"
                        : "region"
                }

                onCancel={handleCancel}
            >
                <div
                    ref={surfaceRef}
                    className="labfs-surface"
                >
                    {/* ========================================
                        SHARED LABORATORY TOOLBAR
                    ======================================== */}

                    <header className="labfs-toolbar">

                        {/* Laboratory title */}

                        <div className="labfs-toolbar-info">

                            <span className="labfs-toolbar-icon">
                                <FlaskConical
                                    size={20}
                                    aria-hidden="true"
                                />
                            </span>

                            <div className="labfs-toolbar-text">

                                <h2 id={titleId}>
                                    {title}
                                </h2>

                                <p id={descriptionId}>
                                    {isFullscreen
                                        ? "Immersive practical workspace"
                                        : "Interactive laboratory workspace"}
                                </p>

                            </div>

                        </div>


                        {/* ====================================
                            FULLSCREEN CONTROLS
                        ==================================== */}

                        <div className="labfs-toolbar-actions">

                            {/* Normal fullscreen button */}

                            {!isFullscreen && (
                                <button
                                    ref={fullscreenButtonRef}

                                    type="button"

                                    className="
                                        labfs-button
                                        labfs-button--primary
                                    "

                                    onClick={
                                        enterFullscreen
                                    }

                                    disabled={
                                        disabled ||
                                        isTransitioning
                                    }

                                    title="Open fullscreen laboratory"

                                    aria-label="Open fullscreen laboratory"

                                    aria-expanded={false}
                                >
                                    <Maximize2
                                        size={17}
                                        aria-hidden="true"
                                    />

                                    <span>
                                        Full screen
                                    </span>
                                </button>
                            )}


                            {/* Native browser fullscreen */}

                            {isFullscreen &&
                                allowBrowserFullscreen &&
                                supportsBrowserFullscreen && (
                                    <button
                                        type="button"

                                        className="
                                            labfs-button
                                            labfs-button--secondary
                                        "

                                        onClick={
                                            toggleBrowserFullscreen
                                        }

                                        disabled={
                                            isTransitioning
                                        }

                                        aria-pressed={
                                            isBrowserFullscreen
                                        }

                                        title={
                                            isBrowserFullscreen
                                                ? "Restore browser window"
                                                : "Hide browser toolbar"
                                        }

                                        aria-label={
                                            isBrowserFullscreen
                                                ? "Exit browser fullscreen"
                                                : "Enter browser fullscreen"
                                        }
                                    >
                                        {isBrowserFullscreen ? (
                                            <Minimize
                                                size={17}
                                                aria-hidden="true"
                                            />
                                        ) : (
                                            <Monitor
                                                size={17}
                                                aria-hidden="true"
                                            />
                                        )}

                                        <span>
                                            {isBrowserFullscreen
                                                ? "Restore browser"
                                                : "Browser fullscreen"}
                                        </span>
                                    </button>
                                )}


                            {/* Exit fullscreen modal */}

                            {isFullscreen && (
                                <button
                                    ref={exitButtonRef}

                                    type="button"

                                    className="
                                        labfs-button
                                        labfs-button--exit
                                    "

                                    onClick={
                                        toggleFullscreen
                                    }

                                    disabled={
                                        isTransitioning
                                    }

                                    title="Exit fullscreen laboratory"

                                    aria-label="Exit fullscreen laboratory"

                                    aria-expanded={true}
                                >
                                    <Minimize2
                                        size={17}
                                        aria-hidden="true"
                                    />

                                    <span>
                                        Exit fullscreen
                                    </span>

                                    <kbd>
                                        Esc
                                    </kbd>
                                </button>
                            )}

                        </div>

                    </header>


                    {/* ========================================
                        FULLSCREEN STATUS
                    ======================================== */}

                    {isFullscreen && (
                        <div className="labfs-statusbar">

                            <div className="labfs-status-info">

                                <span
                                    className="labfs-status-dot"
                                    aria-hidden="true"
                                />

                                <span>
                                    Fullscreen mode
                                </span>

                                <span className="labfs-status-separator">
                                    ·
                                </span>

                                <span className="labfs-status-description">
                                    Your current activity is preserved
                                </span>

                            </div>

                            <span className="labfs-status-hint">
                                Press Esc to exit
                            </span>

                        </div>
                    )}


                    {/* ========================================
                        NON-BLOCKING ERROR MESSAGE
                    ======================================== */}

                    {error && (
                        <div
                            className="labfs-error"
                            role="alert"
                        >
                            <span>
                                {error}
                            </span>

                            <button
                                type="button"

                                className="labfs-error-dismiss"

                                aria-label="Dismiss fullscreen message"

                                onClick={() =>
                                    setError("")
                                }
                            >
                                <X
                                    size={17}
                                    aria-hidden="true"
                                />
                            </button>
                        </div>
                    )}


                    {/* ========================================
                        ORIGINAL LABORATORY ENGINE

                        DO NOT replace this with
                        separate normal and fullscreen
                        engine instances.
                    ======================================== */}

                    <main
                        ref={workspaceRef}

                        className="labfs-workspace"
                    >
                        <div className="labfs-engine-content">
                            {children}
                        </div>
                    </main>


                    {/* ========================================
                        FULLSCREEN FOOTER
                    ======================================== */}

                    {isFullscreen && (
                        <footer className="labfs-footer">

                            <div className="labfs-footer-info">
                                <FlaskConical
                                    size={15}
                                    aria-hidden="true"
                                />

                                <span>
                                    AB Tech Bridge Academy
                                </span>
                            </div>

                            <button
                                type="button"

                                className="labfs-footer-exit"

                                onClick={() =>
                                    void exitFullscreen()
                                }

                                disabled={
                                    isTransitioning
                                }
                            >
                                Return to laboratory
                            </button>

                        </footer>
                    )}

                </div>
            </dialog>
        </div>
    );
}
