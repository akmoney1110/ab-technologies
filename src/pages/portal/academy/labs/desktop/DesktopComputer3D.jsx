
import React, { useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import {
    ContactShadows,
    Environment,
    Html,
} from "@react-three/drei";

import DesktopExterior from "./DesktopExterior";
import DesktopInterior from "./DesktopInterior";
import ComputerCamera from "./ComputerCamera";

import {
    getComputerPart,
} from "./computerParts";

function LoadingMessage() {
    return (
        <Html center>
            <div className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-xl">
                Preparing computer laboratory...
            </div>
        </Html>
    );
}

function ComputerScene({
    configuration,
    selectedPartId,
    onPartSelect,
    showLabels,
    cameraRef,
    showInterior,
}) {
    const activities = configuration.activities || {};

    const rotationEnabled = activities.rotation !== false;
    const zoomEnabled = activities.zoom !== false;
    const panEnabled = activities.exploration !== false;

    return (
        <>
            <ambientLight intensity={0.8} />

            <directionalLight
                position={[5, 8, 6]}
                intensity={2}
                castShadow
            />

            <directionalLight
                position={[-5, 4, -5]}
                intensity={0.8}
            />

            <Environment preset="city" />

            <group position={[0, -0.7, 0]}>
                {!showInterior && (
                    <DesktopExterior
                        selectedPartId={selectedPartId}
                        onPartSelect={onPartSelect}
                        showLabels={showLabels}
                    />
                )}

                {showInterior && (
                    <group rotation={[0, -Math.PI / 2, 0]}>
                        <DesktopInterior
                            selectedPartId={selectedPartId}
                            onPartSelect={onPartSelect}
                            showLabels={showLabels}
                        />
                    </group>
                )}
            </group>

            <ContactShadows
                position={[0, -0.85, 0]}
                opacity={0.4}
                scale={9}
                blur={2.5}
                far={4}
            />

            <ComputerCamera
                ref={cameraRef}
                rotationEnabled={rotationEnabled}
                zoomEnabled={zoomEnabled}
                panEnabled={panEnabled}
                minDistance={2}
                maxDistance={12}
            />
        </>
    );
}

export default function DesktopComputer3D({
    configuration = {},
    onPartSelect,
    selectedPartId = null,
    showLabels = false,
    className = "",
}) {
    const [showInterior, setShowInterior] = useState(false);
    const cameraRef = useRef(null);

    const activities = configuration.activities || {};
    const model = configuration.model || {};

    const canViewInterior =
        model.showInternalView === true &&
        activities.componentInspection === true;

    const selectedPart = useMemo(
        () => getComputerPart(selectedPartId),
        [selectedPartId]
    );

    const handlePartSelect = (part) => {
        onPartSelect?.(part);
    };

    const setInterior = (value) => {
        if (!canViewInterior) return;

        setShowInterior(value);
        onPartSelect?.(null);
    };

    return (
        <div
            className={`overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-white/10 dark:bg-slate-950 ${className}`}
        >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-slate-900">
                <div>
                    <h3 className="font-extrabold text-slate-900 dark:text-white">
                        Virtual Desktop Computer
                    </h3>

                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Select a component to inspect it.
                    </p>
                </div>

                {canViewInterior && (
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={() => setInterior(false)}
                            className={`rounded-lg px-3 py-2 text-xs font-bold transition ${!showInterior
                                    ? "bg-blue-600 text-white"
                                    : "bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-300"
                                }`}
                        >
                            Exterior
                        </button>

                        <button
                            type="button"
                            onClick={() => setInterior(true)}
                            className={`rounded-lg px-3 py-2 text-xs font-bold transition ${showInterior
                                    ? "bg-blue-600 text-white"
                                    : "bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-300"
                                }`}
                        >
                            Internal parts
                        </button>
                    </div>
                )}
            </div>

            <div className="relative h-[430px] w-full">
                <Canvas
                    shadows
                    camera={{
                        position: [0, 2.5, 7],
                        fov: 42,
                    }}
                    dpr={[1, 2]}
                >
                    <React.Suspense fallback={<LoadingMessage />}>
                        <ComputerScene
                            configuration={configuration}
                            selectedPartId={selectedPartId}
                            onPartSelect={handlePartSelect}
                            showLabels={showLabels}
                            cameraRef={cameraRef}
                            showInterior={showInterior}
                        />
                    </React.Suspense>
                </Canvas>

                <div className="absolute bottom-3 left-3 rounded-lg bg-slate-950/80 px-3 py-2 text-xs text-white">
                    Drag to rotate · Scroll to zoom
                </div>

                {selectedPart && (
                    <div className="absolute right-3 top-3 max-w-[190px] rounded-lg bg-slate-950/85 px-3 py-2 text-xs text-white">
                        Selected: {selectedPart.name}
                    </div>
                )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white p-3 dark:border-white/10 dark:bg-slate-900">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                    {showInterior
                        ? "Viewing internal hardware"
                        : "Viewing external computer devices"}
                </span>

                <button
                    type="button"
                    onClick={() => cameraRef.current?.reset()}
                    className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-200 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
                >
                    Reset camera
                </button>
            </div>
        </div>
    );
}
