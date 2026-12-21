import {FTA6A_COMPONENTS} from "./form6a/Workspace";
import {FTA5CT3_COMPONENTS} from "./form5c/term3/Workspace";
import {FTA5CT2_COMPONENTS} from "./form5c/term2/Workspace";
import {FTA5CT1_COMPONENTS} from "./form5c/term1/Workspace";
import {FTA5BT3_COMPONENTS} from "./form5b/term3/Workspace";
import {FTA5BT2_COMPONENTS} from "./form5b/term2/Workspace";
import {FTA5BT1_COMPONENTS} from "./form5b/term1/Workspace";
import {FTA5AT3_COMPONENTS} from "./form5a/term3/Workspace";
import {FTA5AT2_COMPONENTS} from "./form5a/term2/Workspace";
import {FTA5AT1_COMPONENTS} from "./form5a/term1/Workspace";
import {FTA4CT3_COMPONENTS} from "./form4c/term3/Workspace";
import {FTA4CT2_COMPONENTS} from "./form4c/term2/Workspace";
import {FTA4CT1_COMPONENTS} from "./form4c/term1/Workspace";
import {FTA4BT3_COMPONENTS} from "./form4b/term3/Workspace";
import {FTA4BT2_COMPONENTS} from "./form4b/term2/Workspace";
import {FTA4BT1_COMPONENTS} from "./form4b/term1/Workspace";
import {FTA4AT3_COMPONENTS} from "./form4a/term3/Workspace";
import {FTA4AT2_COMPONENTS} from "./form4a/term2/Workspace";
import {FTA4AT1_COMPONENTS} from "./form4a/term1/Workspace";
import {FTA3T3_COMPONENTS} from "./form3/term3/Workspace";
import {FTA3T2_COMPONENTS} from "./form3/term2/Workspace";
import {FTA3T1_COMPONENTS} from "./form3/term1/Workspace";
import {FTA2T3_COMPONENTS} from "./form2/term3/Workspace";
import {FTA2T2_COMPONENTS} from "./form2/term2/Workspace";
import AcademyCloudLab from "./form2/term1/AcademyCloudLab";
import FileTransferLab from "./form2/term1/FileTransferLab";
import MobileDataLab from "./form2/term1/MobileDataLab";
import WifiLab from "./form2/term1/WifiLab";
import IPLab from "./form2/term1/IPLab";
import DomainLab from "./form2/term1/DomainLab";
import UrlLab from "./form2/term1/UrlLab";
import SearchLab from "./form2/term1/SearchLab";
import BrowserLab from "./form2/term1/BrowserLab";
import WebsiteLab from "./form2/term1/WebsiteLab";
import InternetLab from "./form2/term1/InternetLab";

import React, {
    Component,
    useEffect,
} from "react";
import ComputerArchitectureLab from "./engines/ComputerArchitectureLab";
import VirtualDesktopLab from "./engines/VirtualDesktopLab";
import SoftwareClassificationLab from "./engines/SoftwareClassificationLab";
import InputDevicesLab from "./engines/InputDevicesLab";
import PeripheralsLab from "./engines/PeripheralsLab";
import {
    TERM3_COMPONENTS
} from "./term3";
import {
    AlertCircle,
    FlaskConical,
    RotateCcw,
} from "lucide-react";

import HardwareInspectionLab
    from "./engines/HardwareInspectionLab";
/* ============================================================
   DEDICATED LABORATORY ENGINES
============================================================ */

import ComputerDiscoveryLab
    from "./engines/ComputerDiscoveryLab";

import ComputerApplicationsLab
    from "./engines/ComputerApplicationsLab";

import ComputerProcessingLab
    from "./engines/ComputerProcessingLab";

import ComputerComparisonLab
    from "./engines/ComputerComparisonLab";

import MobileDeviceLab
    from "./engines/MobileDeviceLab";
import HardwareAssemblyLab
    from "./engines/HardwareAssemblyLab";
import StorageLab from "./engines/StorageLab";
/* ============================================================
   SHARED LABORATORY COMPONENTS
============================================================ */

import LabFullscreenWrapper
    from "./engines/LabFullscreenWrapper";

import {
    getLabEngine,
} from "./labEngineRegistry";

import {
    TERM2_COMPONENTS,
} from "./term2";
/* ============================================================
   AB TECH BRIDGE ACADEMY

   SHARED LABORATORY ENGINE RENDERER

   Responsibilities:

   1. Resolve the requested laboratory engine.
   2. Connect the engine to its saved workspace.
   3. Pass laboratory configuration.
   4. Support editable and read-only attempts.
   5. Protect the application from engine errors.
   6. Provide shared fullscreen functionality.
   7. Preserve the engine during fullscreen transitions.
   8. Support future dedicated laboratory engines.

   IMPORTANT:

   All laboratory engines are rendered through
   this shared component.

   Do not create separate laboratory controllers
   for individual engines.
============================================================ */


/* ============================================================
   REGISTERED LABORATORY ENGINES
============================================================ */

const ENGINE_COMPONENTS = Object.freeze({

    /* ========================================================
       FORM 1 · TERM 1 · LESSON 1

       WHAT IS A COMPUTER?
    ======================================================== */

    computer_discovery:
        ComputerDiscoveryLab,


    /* ========================================================
       FORM 1 · TERM 1 · LESSON 2

       WHY DO WE USE COMPUTERS?
    ======================================================== */

    computer_applications:
        ComputerApplicationsLab,


    /* ========================================================
       FORM 1 · TERM 1 · LESSON 3

       HOW A COMPUTER WORKS
    ======================================================== */

    computer_processing:
        ComputerProcessingLab,


    /* ========================================================
       FORM 1 · TERM 1 · LESSON 4

       DESKTOP AND LAPTOP COMPUTERS
    ======================================================== */

    computer_comparison:
        ComputerComparisonLab,


    /* ========================================================
       FORM 1 · TERM 1 · LESSON 5

       MOBILE AND TABLET COMPUTERS
    ======================================================== */

    mobile_device:
        MobileDeviceLab,
    hardware_inspection:
        HardwareInspectionLab,
    computer_architecture:
        ComputerArchitectureLab,
    hardware_assembly: HardwareAssemblyLab,
    storage: StorageLab,
    virtual_desktop: VirtualDesktopLab,
    software_classification: SoftwareClassificationLab,
    input_devices: InputDevicesLab,
    peripherals: PeripheralsLab,
    ...TERM2_COMPONENTS,
    ...TERM3_COMPONENTS,
    ...FTA6A_COMPONENTS,
    ...FTA5CT3_COMPONENTS,
    ...FTA5CT2_COMPONENTS,
    ...FTA5CT1_COMPONENTS,
    ...FTA5BT3_COMPONENTS,
    ...FTA5BT2_COMPONENTS,
    ...FTA5BT1_COMPONENTS,
    ...FTA5AT3_COMPONENTS,
    ...FTA5AT2_COMPONENTS,
    ...FTA5AT1_COMPONENTS,
    ...FTA4CT3_COMPONENTS,
    ...FTA4CT2_COMPONENTS,
    ...FTA4CT1_COMPONENTS,
    ...FTA4BT3_COMPONENTS,
    ...FTA4BT2_COMPONENTS,
    ...FTA4BT1_COMPONENTS,
    ...FTA4AT3_COMPONENTS,
    ...FTA4AT2_COMPONENTS,
    ...FTA4AT1_COMPONENTS,
    ...FTA3T3_COMPONENTS,
    ...FTA3T2_COMPONENTS,
    ...FTA3T1_COMPONENTS,
    ...FTA2T3_COMPONENTS,
    ...FTA2T2_COMPONENTS,
    academy_cloud_studio: AcademyCloudLab,
    file_transfer_studio: FileTransferLab,
    mobile_data_connectivity: MobileDataLab,
    wifi_connectivity: WifiLab,
    ip_network: IPLab,
    domain_dns: DomainLab,
    url_exploration: UrlLab,
    search_research: SearchLab,
    browser_mastery: BrowserLab,
    website_exploration: WebsiteLab,
    internet_fundamentals: InternetLab,



    /* ========================================================
       FUTURE LABORATORY ENGINES

       Add new imports above and register
       the corresponding engine here.

       Examples:

       hardware_inspection:
           HardwareInspectionLab,

       hardware_assembly:
           HardwareAssemblyLab,

       storage:
           ComputerStorageLab,

       virtual_desktop:
           VirtualDesktopLab,

       software:
           SoftwareClassificationLab,

       input_devices:
           InputDevicesLab,

       peripherals:
           PeripheralDevicesLab,

       networking:
           NetworkingLab,
    ======================================================== */

});


/* ============================================================
   HELPERS
============================================================ */


/* ============================================================
   SAFE OBJECT

   Prevent invalid workspace or configuration
   values from reaching laboratory engines.
============================================================ */

function safeObject(value) {
    return (
        value !== null &&
        typeof value === "object" &&
        !Array.isArray(value)
    )
        ? value
        : {};
}


/* ============================================================
   NORMALIZE ENGINE IDENTIFIER
============================================================ */

function normalizeEngineId(value) {
    if (typeof value !== "string") {
        return "";
    }

    return value
        .trim()
        .toLowerCase();
}


/* ============================================================
   RESOLVE REGISTERED ENGINE

   Only explicitly registered engine
   identifiers are accepted.
============================================================ */

function resolveEngineComponent(engineId) {
    if (!engineId) {
        return null;
    }

    if (
        !Object.prototype.hasOwnProperty.call(
            ENGINE_COMPONENTS,
            engineId
        )
    ) {
        return null;
    }

    return ENGINE_COMPONENTS[engineId];
}


/* ============================================================
   RESOLVE LABORATORY TITLE

   Prefer the exercise configuration,
   then the shared engine registry.
============================================================ */

function resolveLaboratoryTitle(
    engineId,
    configuration
) {
    const safeConfiguration =
        safeObject(configuration);

    const engineDefinition =
        getLabEngine(engineId);

    const candidates = [

        safeConfiguration.laboratory_name,

        safeConfiguration.title,

        safeConfiguration.name,

        engineDefinition?.name,

        engineDefinition?.shortName,

    ];

    for (const candidate of candidates) {
        if (
            typeof candidate === "string" &&
            candidate.trim()
        ) {
            return candidate.trim();
        }
    }

    return "Practical Laboratory";
}


/* ============================================================
   ENGINE ERROR BOUNDARY

   Prevent an individual laboratory engine
   from crashing the entire student portal.

   The error boundary also supports reloading
   the affected engine.
============================================================ */

class LabEngineErrorBoundary extends Component {

    constructor(props) {
        super(props);

        this.state = {
            failed: false,

            errorMessage: "",

            resetVersion: 0,
        };
    }


    /* ========================================================
       CAPTURE RENDERING ERRORS
    ======================================================== */

    static getDerivedStateFromError(error) {
        return {
            failed: true,

            errorMessage:
                error?.message ||
                "An unexpected laboratory error occurred.",
        };
    }


    /* ========================================================
       LOG ERROR DETAILS
    ======================================================== */

    componentDidCatch(error, errorInfo) {
        console.error(
            "[LabEngineRenderer] Engine crashed:",
            {
                engine:
                    this.props.engineId,

                error,

                errorInfo,
            }
        );
    }


    /* ========================================================
       RELOAD FAILED LABORATORY

       The parent controller remains mounted.

       Saved workspace state is passed back
       into the engine when it is rendered again.
    ======================================================== */

    handleReload = () => {
        this.setState((previousState) => ({
            failed: false,

            errorMessage: "",

            resetVersion:
                previousState.resetVersion + 1,
        }));
    };


    /* ========================================================
       RENDER
    ======================================================== */

    render() {

        if (this.state.failed) {

            return (
                <section
                    role="alert"

                    className="
                        w-full
                        min-w-0
                        rounded-2xl
                        border
                        border-red-500/20
                        bg-red-500/5
                        p-6
                        text-center
                    "
                >

                    {/* Error icon */}

                    <div
                        className="
                            mx-auto
                            flex
                            h-16
                            w-16
                            items-center
                            justify-center
                            rounded-2xl
                            bg-red-500/10
                        "
                    >
                        <AlertCircle
                            size={34}

                            className="
                                text-red-500
                            "

                            aria-hidden="true"
                        />
                    </div>


                    {/* Error heading */}

                    <h3
                        className="
                            mt-4
                            text-lg
                            font-black
                            text-slate-900
                            dark:text-white
                        "
                    >
                        Laboratory display error
                    </h3>


                    {/* Error description */}

                    <p
                        className="
                            mx-auto
                            mt-2
                            max-w-lg
                            text-sm
                            leading-6
                            text-slate-500
                            dark:text-slate-400
                        "
                    >
                        The laboratory encountered an
                        unexpected display problem.

                        You can reload the practical
                        environment without leaving
                        this lesson.
                    </p>


                    {/* Technical error details */}

                    {import.meta.env.DEV && (
                        <div
                            className="
                                mx-auto
                                mt-4
                                max-w-xl
                                rounded-xl
                                border
                                border-red-500/20
                                bg-red-500/5
                                p-4
                                text-left
                            "
                        >
                            <p
                                className="
                                    text-xs
                                    font-bold
                                    text-red-500
                                "
                            >
                                Development error
                            </p>

                            <p
                                className="
                                    mt-2
                                    break-all
                                    text-xs
                                    leading-6
                                    text-slate-500
                                    dark:text-slate-400
                                "
                            >
                                {
                                    this.state
                                        .errorMessage
                                }
                            </p>

                            <p
                                className="
                                    mt-2
                                    break-all
                                    text-xs
                                    text-slate-500
                                "
                            >
                                Engine:{" "}

                                {
                                    this.props.engineId ||
                                    "Unknown"
                                }
                            </p>
                        </div>
                    )}


                    {/* Reload button */}

                    <button
                        type="button"

                        onClick={
                            this.handleReload
                        }

                        className="
                            mt-5
                            inline-flex
                            min-h-[44px]
                            items-center
                            justify-center
                            gap-2
                            rounded-xl
                            bg-violet-600
                            px-5
                            py-3
                            text-sm
                            font-bold
                            text-white
                            transition-colors
                            hover:bg-violet-500
                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-violet-500
                            focus-visible:ring-offset-2
                        "
                    >
                        <RotateCcw
                            size={16}
                            aria-hidden="true"
                        />

                        Reload laboratory
                    </button>


                    {/* Workspace information */}

                    <p
                        className="
                            mt-4
                            text-xs
                            leading-5
                            text-slate-500
                        "
                    >
                        Your saved workspace will
                        be restored when the
                        laboratory reloads.
                    </p>

                </section>
            );
        }


        /* ====================================================
           NORMAL ENGINE RENDER
        ==================================================== */

        return (
            <React.Fragment
                key={
                    this.state.resetVersion
                }
            >
                {this.props.children}
            </React.Fragment>
        );
    }
}


/* ============================================================
   UNKNOWN LABORATORY ENGINE

   Display a clear message if an exercise
   has not been connected to a supported
   dedicated laboratory.
============================================================ */

function UnknownEngine({
    engineId,
}) {
    return (
        <section
            className="
                w-full
                min-w-0
                rounded-2xl
                border
                border-slate-200
                bg-white
                p-6
                text-center
                dark:border-white/10
                dark:bg-[#101c30]
            "
        >

            {/* Laboratory icon */}

            <div
                className="
                    mx-auto
                    flex
                    h-16
                    w-16
                    items-center
                    justify-center
                    rounded-2xl
                    bg-violet-500/10
                "
            >
                <FlaskConical
                    size={36}

                    className="
                        text-violet-500
                    "

                    aria-hidden="true"
                />
            </div>


            {/* Heading */}

            <h3
                className="
                    mt-4
                    text-lg
                    font-black
                    text-slate-900
                    dark:text-white
                "
            >
                Laboratory not registered
            </h3>


            {/* Description */}

            <p
                className="
                    mx-auto
                    mt-2
                    max-w-lg
                    text-sm
                    leading-6
                    text-slate-500
                    dark:text-slate-400
                "
            >
                This exercise has not been connected
                to a supported dedicated laboratory
                engine.
            </p>


            {/* Engine identifier */}

            <div
                className="
                    mx-auto
                    mt-4
                    max-w-md
                    rounded-xl
                    bg-slate-100
                    p-3
                    dark:bg-white/5
                "
            >
                <p
                    className="
                        break-all
                        text-xs
                        font-bold
                        text-violet-500
                    "
                >
                    Engine:{" "}

                    {
                        engineId ||
                        "Not configured"
                    }
                </p>
            </div>


            {/* Developer instructions */}

            {import.meta.env.DEV && (
                <div
                    className="
                        mx-auto
                        mt-4
                        max-w-xl
                        rounded-xl
                        border
                        border-slate-200
                        p-4
                        text-left
                        dark:border-white/10
                    "
                >
                    <p
                        className="
                            text-xs
                            font-bold
                            text-slate-700
                            dark:text-slate-200
                        "
                    >
                        Development information
                    </p>

                    <p
                        className="
                            mt-2
                            text-xs
                            leading-6
                            text-slate-500
                            dark:text-slate-400
                        "
                    >
                        Verify that the exercise
                        starter_data.engine value
                        matches an engine registered
                        in labEngineRegistry.js and
                        LabEngineRenderer.jsx.
                    </p>

                    <p
                        className="
                            mt-3
                            text-xs
                            font-bold
                            text-slate-600
                            dark:text-slate-300
                        "
                    >
                        Registered engines:
                    </p>

                    <div
                        className="
                            mt-2
                            flex
                            flex-wrap
                            gap-2
                        "
                    >
                        {
                            Object.keys(
                                ENGINE_COMPONENTS
                            ).map((registeredEngine) => (
                                <span
                                    key={
                                        registeredEngine
                                    }

                                    className="
                                        break-all
                                        rounded-lg
                                        bg-violet-500/10
                                        px-2
                                        py-1
                                        text-[10px]
                                        font-semibold
                                        text-violet-500
                                    "
                                >
                                    {
                                        registeredEngine
                                    }
                                </span>
                            ))
                        }
                    </div>
                </div>
            )}

        </section>
    );
}


/* ============================================================
   WORKSPACE CONNECTION ERROR

   The laboratory must receive an onChange
   callback from StudentLabPage.

   Without this callback, the engine cannot
   safely update the student's workspace.
============================================================ */

function WorkspaceConnectionError({
    engineId,

    onChange,

    receivedProps = [],
}) {
    return (
        <section
            role="alert"

            className="
                w-full
                min-w-0
                rounded-2xl
                border
                border-red-500/20
                bg-red-500/10
                p-5
            "
        >
            <div
                className="
                    flex
                    items-start
                    gap-3
                "
            >

                {/* Error icon */}

                <AlertCircle
                    size={25}

                    className="
                        shrink-0
                        text-red-500
                    "

                    aria-hidden="true"
                />


                {/* Error content */}

                <div
                    className="
                        min-w-0
                        flex-1
                    "
                >

                    <h3
                        className="
                            text-base
                            font-black
                            text-red-500
                        "
                    >
                        Workspace connection missing
                    </h3>

                    <p
                        className="
                            mt-2
                            text-sm
                            leading-6
                            text-slate-500
                            dark:text-slate-400
                        "
                    >
                        The laboratory controller
                        did not provide a valid
                        workspace update callback.
                    </p>

                    <p
                        className="
                            mt-2
                            text-sm
                            leading-6
                            text-slate-500
                            dark:text-slate-400
                        "
                    >
                        The practical environment
                        cannot be opened safely
                        because its progress would
                        not be connected to the
                        student workspace.
                    </p>


                    {/* Development details */}

                    {import.meta.env.DEV && (
                        <div
                            className="
                                mt-4
                                space-y-2
                                rounded-xl
                                bg-black/10
                                p-4
                                text-xs
                                dark:bg-white/5
                            "
                        >

                            <p
                                className="
                                    break-all
                                "
                            >
                                <strong>
                                    Engine:
                                </strong>

                                {" "}

                                {
                                    engineId ||
                                    "Not configured"
                                }
                            </p>

                            <p>
                                <strong>
                                    Callback type:
                                </strong>

                                {" "}

                                {
                                    typeof onChange
                                }
                            </p>

                            <p
                                className="
                                    break-all
                                "
                            >
                                <strong>
                                    Received props:
                                </strong>

                                {" "}

                                {
                                    receivedProps
                                        .join(", ")
                                }
                            </p>

                            <p
                                className="
                                    mt-2
                                    font-bold
                                    leading-5
                                    text-red-500
                                "
                            >
                                Check the
                                LabEngineRenderer
                                call inside
                                StudentLabPage.jsx.
                            </p>

                        </div>
                    )}

                </div>
            </div>
        </section>
    );
}


/* ============================================================
   MAIN LABORATORY ENGINE RENDERER

   Expected props:

   engine:
       Registered laboratory engine identifier.

   state:
       Current saved engine workspace.

   configuration:
       Laboratory configuration.

   disabled:
       Prevent workspace modifications when
       reviewing a completed attempt or when
       the controller is busy.

   onChange:
       Callback for updating the engine workspace.

   allowBrowserFullscreen:
       Enable optional native browser fullscreen.

   onFullscreenChange:
       Optional callback when the laboratory
       enters or exits its fullscreen modal.
============================================================ */

export default function LabEngineRenderer(props) {

    /* ========================================================
       EXTRACT PROPS
    ======================================================== */

    const {
        engine,

        state,

        configuration,

        disabled = false,

        onChange,

        allowBrowserFullscreen = true,

        onFullscreenChange,

    } = props;


    /* ========================================================
       NORMALIZE ENGINE IDENTIFIER
    ======================================================== */

    const engineId =
        normalizeEngineId(engine);


    /* ========================================================
       RESOLVE ENGINE COMPONENT
    ======================================================== */

    const EngineComponent =
        resolveEngineComponent(
            engineId
        );


    /* ========================================================
       VALIDATE WORKSPACE CONNECTION
    ======================================================== */

    const connected =
        typeof onChange === "function";


    /* ========================================================
       NORMALIZE WORKSPACE STATE
    ======================================================== */

    const safeState =
        safeObject(state);


    /* ========================================================
       NORMALIZE LABORATORY CONFIGURATION
    ======================================================== */

    const safeConfiguration =
        safeObject(configuration);


    /* ========================================================
       RESOLVE LABORATORY DISPLAY TITLE
    ======================================================== */

    const laboratoryTitle =
        resolveLaboratoryTitle(
            engineId,
            safeConfiguration
        );


    /* ========================================================
       NORMALIZE READ-ONLY STATE
    ======================================================== */

    const readOnly =
        Boolean(disabled);


    /* ========================================================
       DEVELOPMENT CONNECTION DEBUGGING

       These messages are only displayed
       while running the development server.
    ======================================================== */

    useEffect(() => {

        if (!import.meta.env.DEV) {
            return;
        }

        console.debug(
            "[LabEngineRenderer] Connection:",
            {
                engine:
                    engineId,

                registered:
                    Boolean(
                        EngineComponent
                    ),

                connected,

                onChangeType:
                    typeof onChange,

                disabled:
                    readOnly,

                fullscreenEnabled:
                    true,

                browserFullscreenEnabled:
                    Boolean(
                        allowBrowserFullscreen
                    ),
            }
        );


        /* ====================================================
           WARN ABOUT UNKNOWN ENGINE
        ==================================================== */

        if (!EngineComponent) {

            console.warn(
                "[LabEngineRenderer] Unknown laboratory engine:",
                {
                    engine:
                        engineId,

                    registeredEngines:
                        Object.keys(
                            ENGINE_COMPONENTS
                        ),
                }
            );
        }


        /* ====================================================
           WARN ABOUT MISSING WORKSPACE CALLBACK
        ==================================================== */

        if (!connected) {

            console.error(
                "[LabEngineRenderer] Missing onChange callback.",
                {
                    engine:
                        engineId,

                    onChangeType:
                        typeof onChange,
                }
            );
        }

    }, [
        engineId,

        EngineComponent,

        connected,

        readOnly,

        onChange,

        allowBrowserFullscreen,
    ]);


    /* ========================================================
       HANDLE FULLSCREEN CHANGE

       Fullscreen is local presentation state.

       It must never replace or modify the
       student's laboratory workspace.
    ======================================================== */

    function handleFullscreenChange(
        fullscreen
    ) {
        const active =
            Boolean(fullscreen);


        /* Development debugging */

        if (import.meta.env.DEV) {

            console.debug(
                "[LabEngineRenderer] Fullscreen:",
                {
                    engine:
                        engineId,

                    fullscreen:
                        active,

                    laboratory:
                        laboratoryTitle,
                }
            );
        }


        /* Notify optional parent callback */

        if (
            typeof onFullscreenChange ===
            "function"
        ) {
            onFullscreenChange(active);
        }
    }


    /* ========================================================
       UNKNOWN LABORATORY ENGINE
    ======================================================== */

    if (!EngineComponent) {

        return (
            <UnknownEngine
                engineId={
                    engineId
                }
            />
        );
    }


    /* ========================================================
       WORKSPACE CONNECTION ERROR
    ======================================================== */

    if (!connected) {

        return (
            <WorkspaceConnectionError

                engineId={
                    engineId
                }

                onChange={
                    onChange
                }

                receivedProps={
                    Object.keys(props)
                }

            />
        );
    }


    /* ========================================================
       RENDER CONNECTED LABORATORY ENGINE

       Architecture:

       LabEngineErrorBoundary
           └── LabFullscreenWrapper
                   └── Engine container
                           └── EngineComponent

       IMPORTANT:

       There is only one instance of
       EngineComponent.

       Entering fullscreen does not create
       a second laboratory instance.

       The original workspace state,
       current activity, selected component,
       assessment answers and autosave
       connection remain active.

       The error boundary is keyed by the
       engine identifier, not fullscreen state.

       This prevents unnecessary remounting
       during fullscreen transitions.
    ======================================================== */

    return (
        <LabEngineErrorBoundary

            key={
                engineId
            }

            engineId={
                engineId
            }

        >

            {/* ================================================
                SHARED FULLSCREEN WRAPPER

                All existing and future engines
                automatically receive fullscreen.

                Read-only engines can still
                enter fullscreen for review.
            ================================================ */}

            <LabFullscreenWrapper

                engineId={
                    engineId
                }

                title={
                    laboratoryTitle
                }

                allowBrowserFullscreen={
                    Boolean(
                        allowBrowserFullscreen
                    )
                }

                onFullscreenChange={
                    handleFullscreenChange
                }

            >

                {/* ============================================
                    RESPONSIVE ENGINE CONTAINER

                    Container queries allow the
                    engine to respond to the
                    available laboratory width.
                ============================================ */}

                <div

                    className="
                        relative
                        w-full
                        min-w-0
                        max-w-full
                    "

                    style={{
                        containerType:
                            "inline-size",
                    }}

                    data-lab-engine={
                        engineId
                    }

                    data-workspace-connected="true"

                    data-lab-readonly={
                        readOnly
                            ? "true"
                            : "false"
                    }

                >

                    {/* ========================================
                        DEDICATED LABORATORY ENGINE

                        The original engine
                        rendering contract is
                        preserved.

                        Do not add fullscreen
                        to this component's key.
                    ======================================== */}

                    <EngineComponent

                        state={
                            safeState
                        }

                        configuration={
                            safeConfiguration
                        }

                        disabled={
                            readOnly
                        }

                        onChange={
                            onChange
                        }

                    />

                </div>

            </LabFullscreenWrapper>

        </LabEngineErrorBoundary>
    );
}


/* ============================================================
   OPTIONAL SHARED ENGINE EXPORTS

   Useful for development tools and future
   laboratory management features.
============================================================ */


/* ============================================================
   GET ALL REGISTERED ENGINE IDENTIFIERS
============================================================ */

export function getRenderedLabEngineIds() {
    return Object.keys(
        ENGINE_COMPONENTS
    );
}


/* ============================================================
   CHECK WHETHER AN ENGINE CAN BE RENDERED
============================================================ */

export function hasRenderedLabEngine(
    engine
) {
    const engineId =
        normalizeEngineId(engine);

    return Boolean(
        resolveEngineComponent(
            engineId
        )
    );
}


/* ============================================================
   GET A REGISTERED ENGINE COMPONENT
============================================================ */

export function getRenderedLabEngine(
    engine
) {
    const engineId =
        normalizeEngineId(engine);

    return resolveEngineComponent(
        engineId
    );
}
