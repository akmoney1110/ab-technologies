import React, { Suspense, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import {
    OrbitControls,
    ContactShadows,
    RoundedBox,
    Text,
    Center,
} from "@react-three/drei";
import {
    ZoomIn,
    ZoomOut,
    RotateCcw,
} from "lucide-react";

const COLORS = {
    black: "#17191d",
    graphite: "#30343b",
    silver: "#a9afb7",
    glass: "#080e18",
    key: "#25282d",
};

function Box({
    size,
    position = [0, 0, 0],
    color = COLORS.black,
    radius = 0.025,
    metalness = 0.25,
    roughness = 0.45,
    rotation = [0, 0, 0],
    selected = false,
}) {
    return (
        <RoundedBox
            args={size}
            position={position}
            rotation={rotation}
            radius={radius}
            smoothness={4}
            castShadow
            receiveShadow
        >
            <meshStandardMaterial
                color={color}
                metalness={metalness}
                roughness={roughness}
                emissive={selected ? "#0284c7" : "#000000"}
                emissiveIntensity={selected ? 0.3 : 0}
            />
        </RoundedBox>
    );
}

function Part({
    id,
    selected,
    onSelect,
    children,
    position = [0, 0, 0],
}) {
    return (
        <group
            position={position}
            onClick={event => {
                if (!onSelect) return;
                event.stopPropagation();
                onSelect(id);
            }}
        >
            {children}
        </group>
    );
}

function Screen({ width, height, powered }) {
    return (
        <group>
            <mesh>
                <planeGeometry args={[width, height]} />
                <meshStandardMaterial
                    color={powered ? "#123c65" : "#080c12"}
                    emissive={powered ? "#164e83" : "#000000"}
                    emissiveIntensity={powered ? 0.8 : 0}
                    roughness={0.16}
                    metalness={0.25}
                />
            </mesh>

            {powered && (
                <group position={[0, 0, 0.012]}>
                    <Text
                        position={[0, 0.07, 0]}
                        fontSize={width * 0.075}
                        color="#ffffff"
                        anchorX="center"
                        anchorY="middle"
                    >
                        Computer
                    </Text>

                    <Text
                        position={[0, -0.12, 0]}
                        fontSize={width * 0.04}
                        color="#bae6fd"
                    >
                        Powered on
                    </Text>
                </group>
            )}
        </group>
    );
}

function Keyboard({
    width = 2.4,
    depth = 0.85,
    selected = false,
}) {
    const rows = [
        "1234567890",
        "QWERTYUIOP",
        "ASDFGHJKL",
        "ZXCVBNM",
    ];

    const step = width / 12;

    return (
        <group>
            <Box
                size={[width, 0.09, depth]}
                color="#25282c"
                selected={selected}
            />

            {rows.map((row, r) =>
                [...row].map((letter, c) => {
                    const x =
                        (c - (row.length - 1) / 2) * step;

                    const z =
                        -depth * 0.33 + r * depth * 0.18;

                    return (
                        <group
                            key={`${r}-${c}`}
                            position={[x, 0.065, z]}
                        >
                            <Box
                                size={[
                                    step * 0.82,
                                    0.045,
                                    depth * 0.145,
                                ]}
                                radius={0.008}
                                color={COLORS.key}
                            />

                            <Text
                                position={[0, 0.025, 0]}
                                rotation={[-Math.PI / 2, 0, 0]}
                                fontSize={step * 0.32}
                                color="#e2e8f0"
                            >
                                {letter}
                            </Text>
                        </group>
                    );
                })
            )}

            <Box
                size={[width * 0.42, 0.045, depth * 0.12]}
                position={[0, 0.065, depth * 0.38]}
                color={COLORS.key}
            />
        </group>
    );
}

function Mouse({ selected }) {
    return (
        <group>
            <mesh
                position={[0, 0.12, 0]}
                scale={[0.23, 0.15, 0.37]}
                castShadow
            >
                <sphereGeometry args={[1, 48, 32]} />
                <meshStandardMaterial
                    color="#292c31"
                    roughness={0.35}
                    emissive={selected ? "#0284c7" : "#000000"}
                    emissiveIntensity={selected ? 0.3 : 0}
                />
            </mesh>

            <Box
                size={[0.012, 0.012, 0.24]}
                position={[0, 0.25, -0.09]}
                color="#08090b"
            />

            <mesh
                position={[0, 0.265, -0.12]}
                rotation={[0, 0, Math.PI / 2]}
            >
                <cylinderGeometry args={[0.055, 0.055, 0.06, 24]} />
                <meshStandardMaterial color="#747b85" />
            </mesh>
        </group>
    );
}

function Desktop({ powered, selected, onSelect }) {
    return (
        <group>
            <Part
                id="monitor"
                selected={selected}
                onSelect={onSelect}
                position={[-0.65, 1.55, -0.45]}
            >
                <Box
                    size={[2.65, 1.6, 0.16]}
                    radius={0.045}
                    selected={selected === "monitor"}
                />

                <group position={[0, 0.02, 0.086]}>
                    <Screen
                        width={2.49}
                        height={1.39}
                        powered={powered}
                    />
                </group>

                <Box
                    size={[0.2, 0.65, 0.22]}
                    position={[0, -1.08, 0]}
                    color="#45494f"
                />

                <Box
                    size={[0.95, 0.075, 0.63]}
                    position={[0, -1.44, 0.05]}
                    color="#34383e"
                />

                <mesh position={[1.1, -0.72, 0.09]}>
                    <sphereGeometry args={[0.022, 16, 16]} />
                    <meshStandardMaterial
                        color={powered ? "#4ade80" : "#475569"}
                        emissive={powered ? "#22c55e" : "#000000"}
                        emissiveIntensity={powered ? 2 : 0}
                    />
                </mesh>
            </Part>

            <Part
                id="system_unit"
                onSelect={onSelect}
                position={[1.55, 1.02, -0.38]}
            >
                <Box
                    size={[0.85, 2.02, 1.22]}
                    radius={0.055}
                    color="#22252a"
                    selected={selected === "system_unit"}
                />

                <Box
                    size={[0.75, 1.91, 0.045]}
                    position={[0, 0, 0.63]}
                    color="#16191d"
                />

                {Array.from({ length: 20 }, (_, i) => (
                    <Box
                        key={i}
                        size={[0.58, 0.022, 0.025]}
                        position={[0, -0.78 + i * 0.058, 0.66]}
                        radius={0.004}
                        color="#080a0d"
                    />
                ))}

                <mesh
                    position={[0, 0.76, 0.66]}
                    rotation={[Math.PI / 2, 0, 0]}
                >
                    <cylinderGeometry args={[0.105, 0.105, 0.04, 32]} />
                    <meshStandardMaterial
                        color={powered ? "#22c55e" : "#535962"}
                        emissive={powered ? "#22c55e" : "#000000"}
                        emissiveIntensity={powered ? 0.8 : 0}
                    />
                </mesh>

                {[-0.17, 0.17].map(x => (
                    <group key={x} position={[x, 0.46, 0.66]}>
                        <Box
                            size={[0.15, 0.075, 0.025]}
                            color="#777d85"
                        />
                        <Box
                            size={[0.12, 0.045, 0.03]}
                            position={[0, 0, 0.018]}
                            color="#10151c"
                        />
                    </group>
                ))}
            </Part>

            <Part
                id="keyboard"
                onSelect={onSelect}
                position={[-0.65, 0.12, 1.02]}
            >
                <Keyboard selected={selected === "keyboard"} />
            </Part>

            <Part
                id="mouse"
                onSelect={onSelect}
                position={[1.1, 0.03, 1.03]}
            >
                <Mouse selected={selected === "mouse"} />
            </Part>
        </group>
    );
}

function Laptop({ powered, selected, onSelect }) {
    return (
        <group>
            <Box
                size={[3, 0.14, 2]}
                position={[0, 0.12, 0]}
                radius={0.06}
                color={COLORS.silver}
                metalness={0.75}
            />

            <group
                position={[0, 0.22, -0.94]}
                rotation={[-0.18, 0, 0]}
            >
                <Part id="screen" onSelect={onSelect}>
                    <Box
                        size={[3, 1.95, 0.1]}
                        position={[0, 0.98, 0]}
                        radius={0.055}
                        color={COLORS.graphite}
                        selected={selected === "screen"}
                    />

                    <group position={[0, 0.98, 0.056]}>
                        <Screen
                            width={2.83}
                            height={1.72}
                            powered={powered}
                        />
                    </group>

                    <mesh position={[0, 1.91, 0.058]}>
                        <sphereGeometry args={[0.024, 16, 16]} />
                        <meshStandardMaterial color="#080e18" />
                    </mesh>
                </Part>
            </group>

            <Part
                id="keyboard"
                onSelect={onSelect}
                position={[0, 0.22, -0.3]}
            >
                <Keyboard
                    width={2.7}
                    depth={1.05}
                    selected={selected === "keyboard"}
                />
            </Part>

            <Part
                id="touchpad"
                onSelect={onSelect}
                position={[0, 0.2, 0.62]}
            >
                <Box
                    size={[1.15, 0.025, 0.57]}
                    radius={0.045}
                    color="#939ba5"
                    metalness={0.65}
                    selected={selected === "touchpad"}
                />
            </Part>
        </group>
    );
}

function Mobile({
    phone,
    powered,
    selected,
    onSelect,
}) {
    const w = phone ? 1.3 : 3.1;
    const h = phone ? 2.7 : 2.1;

    return (
        <group position={[0, h / 2 + 0.08, 0]}>
            <Box
                size={[w, h, 0.14]}
                radius={0.075}
                color="#777e87"
                metalness={0.8}
                roughness={0.23}
            />

            <Box
                size={[w - 0.045, h - 0.045, 0.025]}
                position={[0, 0, 0.075]}
                radius={0.065}
                color="#0a0d13"
            />

            <Part
                id="touchscreen"
                onSelect={onSelect}
                position={[0, -0.015, 0.092]}
            >
                <Box
                    size={[w - 0.12, h - 0.19, 0.012]}
                    color="#080e18"
                    selected={selected === "touchscreen"}
                />

                <group position={[0, 0, 0.008]}>
                    <Screen
                        width={w - 0.15}
                        height={h - 0.23}
                        powered={powered}
                    />
                </group>
            </Part>

            <Part
                id="camera"
                onSelect={onSelect}
                position={[0, h / 2 - 0.055, 0.105]}
            >
                <mesh>
                    <sphereGeometry args={[0.036, 24, 24]} />
                    <meshStandardMaterial
                        color="#101827"
                        metalness={0.8}
                        roughness={0.1}
                        emissive={selected === "camera" ? "#0284c7" : "#000000"}
                    />
                </mesh>
            </Part>

            {[0.35, 0.65].map(y => (
                <Box
                    key={y}
                    size={[0.045, 0.19, 0.075]}
                    position={[w / 2, y, 0]}
                    color="#555c65"
                />
            ))}

            <Part
                id="camera"
                onSelect={onSelect}
                position={[-w / 2 + 0.22, h / 2 - 0.25, -0.095]}
            >
                <Box
                    size={[0.31, 0.35, 0.06]}
                    color="#303640"
                    radius={0.06}
                />

                <mesh position={[0, 0.055, -0.04]}>
                    <sphereGeometry args={[0.09, 32, 24]} />
                    <meshStandardMaterial
                        color="#0b1526"
                        metalness={0.8}
                        roughness={0.1}
                        emissive={selected === "camera" ? "#0284c7" : "#000000"}
                    />
                </mesh>
            </Part>
        </group>
    );
}

function Chair() {
    return (
        <group>
            <Box
                size={[1.3, 0.16, 1.25]}
                position={[0, 1.15, 0]}
                color="#85532e"
                radius={0.06}
                roughness={0.7}
            />

            {[-0.51, 0.51].flatMap(x =>
                [-0.48, 0.48].map(z => (
                    <Box
                        key={`${x}-${z}`}
                        size={[0.13, 1.1, 0.13]}
                        position={[x, 0.55, z]}
                        color="#674023"
                        roughness={0.7}
                    />
                ))
            )}

            {[-0.51, 0.51].map(x => (
                <Box
                    key={x}
                    size={[0.13, 1.35, 0.13]}
                    position={[x, 1.8, -0.51]}
                    color="#674023"
                />
            ))}

            <Box
                size={[1.3, 0.65, 0.14]}
                position={[0, 2.12, -0.51]}
                color="#85532e"
                radius={0.07}
                roughness={0.7}
            />
        </group>
    );
}

function Spoon() {
    const bowl = [];

    for (let i = 0; i <= 32; i++) {
        const r = i / 32;
        bowl.push(
            new THREE.Vector2(
                r * 0.38,
                0.14 * r * r
            )
        );
    }

    return (
        <group rotation={[0, 0, -0.35]}>
            <mesh
                position={[0, 0.8, 0]}
                scale={[1, 1, 1.45]}
                castShadow
            >
                <latheGeometry args={[bowl, 64]} />
                <meshStandardMaterial
                    color="#c4c9cf"
                    metalness={0.92}
                    roughness={0.2}
                    side={THREE.DoubleSide}
                />
            </mesh>

            <Box
                size={[0.17, 0.055, 1.8]}
                position={[0, 0.9, 1.38]}
                radius={0.025}
                color="#c4c9cf"
                metalness={0.92}
                roughness={0.2}
            />
        </group>
    );
}

import * as THREE from "three";

function Equipment({ device, powered, selected, onSelect }) {
    const props = { powered, selected, onSelect };

    switch (device) {
        case "desktop":
            return <Desktop {...props} />;
        case "laptop":
            return <Laptop {...props} />;
        case "tablet":
            return <Mobile {...props} phone={false} />;
        case "smartphone":
            return <Mobile {...props} phone />;
        case "chair":
            return <Chair />;
        case "spoon":
            return <Spoon />;
        default:
            return null;
    }
}

export default function DiscoveryDevice3D({
    device,
    powered = false,
    selected = "",
    onSelect,
}) {
    const controls = useRef(null);

    function zoom(factor) {
        const control = controls.current;
        if (!control) return;

        const offset = control.object.position
            .clone()
            .sub(control.target);

        const distance = THREE.MathUtils.clamp(
            offset.length() * factor,
            control.minDistance,
            control.maxDistance
        );

        offset.setLength(distance);

        control.object.position
            .copy(control.target)
            .add(offset);

        control.update();
    }

    return (
        <div className="cd-3d-viewer">
            <Canvas
                key={device}
                shadows
                dpr={[1, 1.75]}
                camera={{
                    position: [4.6, 3.1, 6.3],
                    fov: 38,
                    near: 0.1,
                    far: 100,
                }}
                gl={{ antialias: true }}
                fallback={<p>3D viewing requires WebGL support.</p>}
            >
                <ambientLight intensity={1.1} />

                <hemisphereLight
                    args={["#e8f3ff", "#475569", 1.5]}
                />

                <directionalLight
                    position={[5, 8, 6]}
                    intensity={3}
                    castShadow
                />

                <directionalLight
                    position={[-5, 3, -4]}
                    intensity={1.8}
                    color="#c4d9ff"
                />

                <Suspense fallback={null}>
                    <Center>
                        <Equipment
                            device={device}
                            powered={powered}
                            selected={selected}
                            onSelect={onSelect}
                        />
                    </Center>

                    <ContactShadows
                        position={[0, -1.55, 0]}
                        opacity={0.45}
                        scale={10}
                        blur={2.5}
                        far={5}
                    />
                </Suspense>

                <OrbitControls
                    ref={controls}
                    makeDefault
                    enableDamping
                    dampingFactor={0.08}
                    enablePan
                    enableZoom
                    enableRotate
                    minDistance={1.2}
                    maxDistance={15}
                />
            </Canvas>

            <div className="cd-3d-controls">
                <button
                    type="button"
                    title="Zoom in"
                    aria-label="Zoom in"
                    onClick={() => zoom(0.8)}
                >
                    <ZoomIn size={18} />
                </button>

                <button
                    type="button"
                    title="Zoom out"
                    aria-label="Zoom out"
                    onClick={() => zoom(1.25)}
                >
                    <ZoomOut size={18} />
                </button>

                <button
                    type="button"
                    title="Reset camera"
                    aria-label="Reset camera"
                    onClick={() => controls.current?.reset()}
                >
                    <RotateCcw size={18} />
                </button>
            </div>

            <div className="cd-3d-hint">
                Drag to rotate · Scroll or pinch to zoom
            </div>
        </div>
    );
}
