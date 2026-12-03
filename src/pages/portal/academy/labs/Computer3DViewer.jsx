
import React, {
    Suspense,
    useEffect,
    useRef,
    useState,
} from "react";

import { Canvas, useThree } from "@react-three/fiber";

import {
    Bounds,
    Center,
    Clone,
    Html,
    OrbitControls,
    useGLTF,
} from "@react-three/drei";

import {
    Box,
    RotateCcw,
    RotateCw,
    ZoomIn,
    ZoomOut,
    Maximize2,
    Monitor,
    Smartphone,
    Laptop,
    Server,
    Eye,
    Info,
    Move3D,
    MousePointer2,
    AlertCircle,
    LoaderCircle,
} from "lucide-react";


/*
|--------------------------------------------------------------------------
| 3D MODEL REGISTRY
|--------------------------------------------------------------------------
|
| Each device has its own model file.
| Never reuse one device's model for another device.
|
*/

const COMPUTER_MODELS = {
    desktop: {
        path: "/models/academy/computers/desktop.glb",
        description:
            "A desktop computer with a separate monitor, system unit, keyboard and mouse.",
        parts: [
            "Monitor",
            "System unit",
            "Motherboard",
            "CPU",
            "RAM",
            "Storage drive",
            "Power supply",
            "Keyboard",
            "Mouse",
        ],
    },

    workstation: {
        path: "/models/academy/computers/workstation.glb",
        description:
            "A professional workstation designed for demanding engineering, design and computing tasks.",
        parts: [
            "Display",
            "Professional graphics card",
            "CPU",
            "RAM",
            "Storage",
            "Cooling system",
        ],
    },

    laptop: {
        path: "/models/academy/computers/laptop.glb",
        description:
            "A portable computer with an integrated screen, keyboard, battery and touchpad.",
        parts: [
            "Display",
            "Keyboard",
            "Touchpad",
            "Webcam",
            "Battery",
            "Motherboard",
            "RAM",
            "Storage",
        ],
    },

    server: {
        path: "/models/academy/computers/server.glb",
        description:
            "A server designed to provide services, applications and data to other computers.",
        parts: [
            "Server chassis",
            "Processors",
            "Memory modules",
            "Storage drives",
            "Network interfaces",
            "Cooling fans",
            "Power supplies",
        ],
    },

    mainframe: {
        path: "/models/academy/computers/mainframe.glb",
        description:
            "An enterprise computing system designed for large-scale transaction processing and reliability.",
        parts: [
            "Processing units",
            "Memory subsystem",
            "Input/output system",
            "Storage system",
            "Cooling system",
        ],
    },

    supercomputer: {
        path: "/models/academy/computers/supercomputer.glb",
        description:
            "A high-performance computing installation made up of many interconnected processing systems.",
        parts: [
            "Compute nodes",
            "Processors",
            "Accelerators",
            "High-speed interconnect",
            "Storage",
            "Cooling infrastructure",
        ],
    },

    tablet: {
        path: "/models/academy/computers/tablet.glb",
        description:
            "A portable touchscreen computer, generally operated using touch or a stylus.",
        parts: [
            "Touchscreen",
            "Front camera",
            "Rear camera",
            "Battery",
            "Processor",
            "Speakers",
        ],
    },

    smartphone: {
        path: "/models/academy/computers/smartphone.glb",
        description:
            "A handheld computer that combines communication, applications, cameras and internet access.",
        parts: [
            "Display",
            "Front camera",
            "Rear cameras",
            "Battery",
            "Processor",
            "SIM tray",
            "Speakers",
            "Charging port",
        ],
    },

    smartwatch: {
        path: "/models/academy/computers/smartwatch.glb",
        description:
            "A wearable computer worn on the wrist, often used for notifications, health and fitness features.",
        parts: [
            "Display",
            "Watch case",
            "Sensors",
            "Battery",
            "Charging contacts",
            "Watch strap",
        ],
    },

    "fitness-tracker": {
        path: "/models/academy/computers/fitness-tracker.glb",
        description:
            "A wearable device that tracks activity such as steps, movement and exercise.",
        parts: [
            "Display",
            "Activity sensors",
            "Heart-rate sensor",
            "Battery",
            "Wrist band",
        ],
    },

    embedded: {
        path: "/models/academy/computers/embedded.glb",
        description:
            "A computing system built into a larger machine or electronic device to perform a specific task.",
        parts: [
            "Circuit board",
            "Microcontroller",
            "Memory",
            "Input/output connectors",
            "Sensors",
            "Power circuit",
        ],
    },

    gaming: {
        path: "/models/academy/computers/gaming.glb",
        description:
            "A high-performance gaming computer with powerful graphics, processing and cooling hardware.",
        parts: [
            "Computer case",
            "Graphics card",
            "CPU",
            "RAM",
            "Motherboard",
            "Cooling fans",
            "Power supply",
            "Storage",
        ],
    },
};


/*
|--------------------------------------------------------------------------
| MODEL ERROR BOUNDARY
|--------------------------------------------------------------------------
*/

class ModelErrorBoundary extends React.Component {
    constructor(props) {
        super(props);

        this.state = {
            hasError: false,
        };
    }

    static getDerivedStateFromError() {
        return {
            hasError: true,
        };
    }

    render() {
        if (this.state.hasError) {
            return this.props.fallback;
        }

        return this.props.children;
    }
}


/*
|--------------------------------------------------------------------------
| MODEL LOADING INDICATOR
|--------------------------------------------------------------------------
*/

function ModelLoading() {
    return (
        <Html center>
            <div className="flex flex-col items-center gap-3 rounded-2xl bg-slate-950/90 px-6 py-5 text-white shadow-xl">
                <LoaderCircle className="h-7 w-7 animate-spin" />

                <span className="text-sm font-semibold">
                    Loading 3D model...
                </span>
            </div>
        </Html>
    );
}


/*
|--------------------------------------------------------------------------
| MODEL COMPONENT
|--------------------------------------------------------------------------
*/

function ComputerModel({
    modelPath,
    onPartSelect,
}) {
    const { scene } = useGLTF(modelPath);

    return (
        <Bounds
            fit
            clip
            observe
            margin={1.25}
        >
            <Center>
                <Clone
                    object={scene}
                    castShadow
                    receiveShadow
                    onClick={(event) => {
                        event.stopPropagation();

                        const objectName =
                            event.object?.name ||
                            event.object?.parent?.name ||
                            "Computer component";

                        onPartSelect(objectName);
                    }}
                />
            </Center>
        </Bounds>
    );
}


/*
|--------------------------------------------------------------------------
| CAMERA CONTROLLER
|--------------------------------------------------------------------------
*/

function CameraController({
    controlsRef,
    view,
}) {
    const { camera } = useThree();

    useEffect(() => {
        const positions = {
            default: [4, 3, 5],
            front: [0, 0, 8],
            back: [0, 0, -8],
            left: [-8, 0, 0],
            right: [8, 0, 0],
            top: [0, 8, 0.01],
        };

        const position =
            positions[view] || positions.default;

        camera.position.set(
            position[0],
            position[1],
            position[2]
        );

        camera.lookAt(0, 0, 0);

        if (controlsRef.current) {
            controlsRef.current.target.set(0, 0, 0);
            controlsRef.current.update();
        }
    }, [view, camera, controlsRef]);

    return null;
}


/*
|--------------------------------------------------------------------------
| MAIN VIEWER
|--------------------------------------------------------------------------
*/

export default function Computer3DViewer({
    device,
    onClose,
}) {
    const controlsRef = useRef(null);

    const [autoRotate, setAutoRotate] = useState(false);

    const [selectedPart, setSelectedPart] = useState("");

    const [view, setView] = useState("default");

    const [showParts, setShowParts] = useState(true);

    const deviceId =
        device?.id ||
        device?.slug ||
        "desktop";

    const model = COMPUTER_MODELS[deviceId];

    const modelPath =
        device?.modelPath ||
        model?.path;

    const deviceName =
        device?.name ||
        device?.title ||
        device?.label ||
        deviceId.replaceAll("-", " ");

    const deviceDescription =
        device?.description ||
        model?.description ||
        "Explore this computing device in interactive 3D.";

    const parts =
        device?.parts ||
        model?.parts ||
        [];

    const formattedPart = selectedPart
        .replaceAll("_", " ")
        .replaceAll("-", " ");

    function resetView() {
        setView("default");
        setAutoRotate(false);
        setSelectedPart("");
    }

    function zoomIn() {
        if (controlsRef.current) {
            controlsRef.current.dollyIn(1.25);
            controlsRef.current.update();
        }
    }

    function zoomOut() {
        if (controlsRef.current) {
            controlsRef.current.dollyOut(1.25);
            controlsRef.current.update();
        }
    }

    if (!modelPath) {
        return (
            <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6 text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
                <div className="flex items-center gap-3">
                    <AlertCircle className="h-6 w-6" />

                    <h3 className="font-bold">
                        3D model not configured
                    </h3>
                </div>

                <p className="mt-3 text-sm">
                    There is no 3D model registered for
                    this device yet.
                </p>
            </div>
        );
    }

    return (
        <div className="w-full overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl dark:border-white/10 dark:bg-[#0b1728]">

            {/* HEADER */}

            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-5 dark:border-white/10">

                <div>
                    <div className="flex items-center gap-2">
                        <Move3D className="h-5 w-5 text-indigo-500" />

                        <h2 className="text-xl font-extrabold capitalize text-slate-900 dark:text-white">
                            {deviceName} 3D Explorer
                        </h2>
                    </div>

                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Rotate, zoom and inspect the computer.
                    </p>
                </div>

                {onClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:text-white dark:hover:bg-white/10"
                    >
                        Close explorer
                    </button>
                )}
            </div>


            {/* DESCRIPTION */}

            <div className="px-5 pt-4">
                <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
                    {deviceDescription}
                </p>
            </div>


            {/* VIEWER */}

            <div className="relative mt-4 bg-gradient-to-b from-slate-100 to-slate-200 dark:from-[#101f35] dark:to-[#07111f]">

                <div className="h-[420px] w-full sm:h-[520px]">

                    <ModelErrorBoundary
                        key={modelPath}
                        fallback={
                            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                                <AlertCircle className="h-12 w-12 text-amber-500" />

                                <h3 className="mt-4 text-lg font-bold text-slate-800 dark:text-white">
                                    3D model unavailable
                                </h3>

                                <p className="mt-2 max-w-md text-sm leading-6 text-slate-600 dark:text-slate-300">
                                    We couldn't load this device's
                                    model. Check that the GLB file
                                    exists at:
                                </p>

                                <code className="mt-3 break-all rounded-lg bg-slate-200 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-white">
                                    {modelPath}
                                </code>
                            </div>
                        }
                    >
                        <Canvas
                            shadows
                            dpr={[1, 2]}
                            camera={{
                                position: [4, 3, 5],
                                fov: 45,
                                near: 0.1,
                                far: 1000,
                            }}
                            gl={{
                                antialias: true,
                                alpha: true,
                            }}
                        >
                            <ambientLight intensity={1.3} />

                            <directionalLight
                                position={[5, 8, 5]}
                                intensity={2}
                                castShadow
                                shadow-mapSize-width={2048}
                                shadow-mapSize-height={2048}
                            />

                            <directionalLight
                                position={[-5, 3, -5]}
                                intensity={0.8}
                            />

                            <pointLight
                                position={[0, 5, 0]}
                                intensity={0.5}
                            />

                            <Suspense fallback={<ModelLoading />}>
                                <ComputerModel
                                    modelPath={modelPath}
                                    onPartSelect={setSelectedPart}
                                />
                            </Suspense>

                            <OrbitControls
                                ref={controlsRef}
                                makeDefault
                                enableDamping
                                dampingFactor={0.06}
                                enableZoom
                                enablePan
                                minDistance={1.5}
                                maxDistance={25}
                                minPolarAngle={0.03}
                                maxPolarAngle={Math.PI - 0.03}
                                autoRotate={autoRotate}
                                autoRotateSpeed={1.5}
                            />

                            <CameraController
                                controlsRef={controlsRef}
                                view={view}
                            />
                        </Canvas>
                    </ModelErrorBoundary>

                </div>


                {/* INSTRUCTIONS */}

                <div className="pointer-events-none absolute bottom-4 left-4 rounded-xl bg-slate-950/75 px-3 py-2 text-xs text-white shadow-lg">
                    <div className="flex items-center gap-2">
                        <MousePointer2 className="h-4 w-4" />

                        Drag to rotate · Scroll to zoom
                    </div>
                </div>

            </div>


            {/* CAMERA CONTROLS */}

            <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 p-4 dark:border-white/10">

                <button
                    type="button"
                    onClick={() => setView("front")}
                    className={`rounded-xl px-3 py-2 text-xs font-bold ${view === "front"
                            ? "bg-indigo-600 text-white"
                            : "bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-white"
                        }`}
                >
                    Front
                </button>

                <button
                    type="button"
                    onClick={() => setView("back")}
                    className={`rounded-xl px-3 py-2 text-xs font-bold ${view === "back"
                            ? "bg-indigo-600 text-white"
                            : "bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-white"
                        }`}
                >
                    Back
                </button>

                <button
                    type="button"
                    onClick={() => setView("left")}
                    className={`rounded-xl px-3 py-2 text-xs font-bold ${view === "left"
                            ? "bg-indigo-600 text-white"
                            : "bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-white"
                        }`}
                >
                    Left
                </button>

                <button
                    type="button"
                    onClick={() => setView("right")}
                    className={`rounded-xl px-3 py-2 text-xs font-bold ${view === "right"
                            ? "bg-indigo-600 text-white"
                            : "bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-white"
                        }`}
                >
                    Right
                </button>

                <button
                    type="button"
                    onClick={() => setView("top")}
                    className={`rounded-xl px-3 py-2 text-xs font-bold ${view === "top"
                            ? "bg-indigo-600 text-white"
                            : "bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-white"
                        }`}
                >
                    Top
                </button>

                <button
                    type="button"
                    onClick={resetView}
                    className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
                >
                    <RotateCcw className="h-4 w-4" />
                    Reset
                </button>

                <div className="ml-auto flex items-center gap-2">

                    <button
                        type="button"
                        onClick={zoomOut}
                        title="Zoom out"
                        className="rounded-xl bg-slate-100 p-2.5 text-slate-700 hover:bg-slate-200 dark:bg-white/10 dark:text-white"
                    >
                        <ZoomOut className="h-4 w-4" />
                    </button>

                    <button
                        type="button"
                        onClick={zoomIn}
                        title="Zoom in"
                        className="rounded-xl bg-slate-100 p-2.5 text-slate-700 hover:bg-slate-200 dark:bg-white/10 dark:text-white"
                    >
                        <ZoomIn className="h-4 w-4" />
                    </button>

                    <button
                        type="button"
                        onClick={() => setAutoRotate(value => !value)}
                        className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold ${autoRotate
                                ? "bg-indigo-600 text-white"
                                : "bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-white"
                            }`}
                    >
                        <RotateCw className="h-4 w-4" />

                        {autoRotate ? "Stop" : "Auto rotate"}
                    </button>

                </div>
            </div>


            {/* PART INSPECTION */}

            <div className="grid gap-5 p-5 lg:grid-cols-[1fr_300px]">

                <div>
                    <div className="flex items-center gap-2">
                        <Eye className="h-5 w-5 text-indigo-500" />

                        <h3 className="font-extrabold text-slate-900 dark:text-white">
                            Inspect the device
                        </h3>
                    </div>

                    <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                        Select a visible component in the 3D
                        model to inspect its name. The model
                        should use meaningful mesh names for
                        accurate component identification.
                    </p>

                    {selectedPart && (
                        <div className="mt-4 rounded-2xl border border-indigo-200 bg-indigo-50 p-4 dark:border-indigo-500/30 dark:bg-indigo-500/10">
                            <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
                                Selected component
                            </div>

                            <div className="mt-1 text-lg font-extrabold capitalize text-slate-900 dark:text-white">
                                {formattedPart}
                            </div>
                        </div>
                    )}
                </div>


                <div className="rounded-2xl bg-slate-50 p-4 dark:bg-white/5">

                    <button
                        type="button"
                        onClick={() => setShowParts(value => !value)}
                        className="flex w-full items-center justify-between gap-2 text-left"
                    >
                        <span className="flex items-center gap-2 font-extrabold text-slate-900 dark:text-white">
                            <Box className="h-5 w-5 text-indigo-500" />

                            Device components
                        </span>

                        <Maximize2 className="h-4 w-4 text-slate-500" />
                    </button>

                    {showParts && (
                        <div className="mt-4 flex flex-wrap gap-2">
                            {parts.map((part, index) => (
                                <button
                                    type="button"
                                    key={`${part}-${index}`}
                                    onClick={() => setSelectedPart(part)}
                                    className={`rounded-lg px-3 py-2 text-xs font-semibold capitalize transition ${selectedPart.toLowerCase() === part.toLowerCase()
                                            ? "bg-indigo-600 text-white"
                                            : "bg-white text-slate-700 hover:bg-indigo-50 dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/20"
                                        }`}
                                >
                                    {part}
                                </button>
                            ))}
                        </div>
                    )}

                </div>

            </div>

        </div>
    );
}
