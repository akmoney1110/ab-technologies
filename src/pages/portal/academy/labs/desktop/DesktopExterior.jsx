
import React from "react";
import ComputerPart from "./ComputerPart";
import { getComputerPart } from "./computerParts";

export default function DesktopExterior({
    onPartSelect,
    selectedPartId,
    showLabels = false,
}) {
    const handleSelect = (part) => {
        onPartSelect?.(part);
    };

    const isSelected = (id) => selectedPartId === id;

    return (
        <group name="desktop-exterior">

            {/* DESK / DISPLAY BASE */}

            <mesh
                position={[0, -0.08, 0]}
                receiveShadow
            >
                <boxGeometry args={[6.5, 0.12, 3.5]} />
                <meshStandardMaterial
                    color="#64748b"
                    roughness={0.8}
                />
            </mesh>

            {/* MONITOR */}

            <ComputerPart
                part={getComputerPart("monitor")}
                position={[-1.25, 1.25, -0.65]}
                selected={isSelected("monitor")}
                showLabel={showLabels}
                onSelect={handleSelect}
            >
                <group>
                    {/* Monitor outer frame */}
                    <mesh castShadow>
                        <boxGeometry args={[1.85, 1.25, 0.13]} />
                        <meshStandardMaterial
                            color="#202938"
                            metalness={0.35}
                            roughness={0.4}
                        />
                    </mesh>

                    {/* Display screen */}
                    <mesh position={[0, 0, 0.071]}>
                        <boxGeometry args={[1.69, 1.08, 0.012]} />
                        <meshStandardMaterial
                            color="#123c65"
                            emissive="#0b2947"
                            emissiveIntensity={0.45}
                            roughness={0.2}
                        />
                    </mesh>

                    {/* Screen reflection / visual detail */}
                    <mesh position={[-0.35, 0.2, 0.079]}>
                        <boxGeometry args={[0.45, 0.025, 0.005]} />
                        <meshBasicMaterial color="#60a5fa" />
                    </mesh>

                    {/* Monitor neck */}
                    <mesh
                        position={[0, -0.78, -0.02]}
                        castShadow
                    >
                        <boxGeometry args={[0.18, 0.42, 0.17]} />
                        <meshStandardMaterial color="#475569" />
                    </mesh>

                    {/* Monitor stand */}
                    <mesh
                        position={[0, -1.02, 0.02]}
                        castShadow
                    >
                        <boxGeometry args={[0.75, 0.07, 0.42]} />
                        <meshStandardMaterial color="#334155" />
                    </mesh>

                    {/* Power indicator */}
                    <mesh position={[0.75, -0.55, 0.078]}>
                        <sphereGeometry args={[0.025, 12, 12]} />
                        <meshBasicMaterial color="#22c55e" />
                    </mesh>
                </group>
            </ComputerPart>

            {/* SYSTEM UNIT */}

            <ComputerPart
                part={getComputerPart("system_unit")}
                position={[2.0, 0.85, -0.5]}
                selected={isSelected("system_unit")}
                showLabel={showLabels}
                onSelect={handleSelect}
            >
                <group>
                    {/* Main tower case */}
                    <mesh castShadow receiveShadow>
                        <boxGeometry args={[0.85, 1.65, 1.0]} />
                        <meshStandardMaterial
                            color="#263445"
                            metalness={0.35}
                            roughness={0.55}
                        />
                    </mesh>

                    {/* Front panel */}
                    <mesh position={[0, 0, 0.506]}>
                        <boxGeometry args={[0.72, 1.48, 0.025]} />
                        <meshStandardMaterial
                            color="#111827"
                            metalness={0.2}
                            roughness={0.4}
                        />
                    </mesh>

                    {/* Power button */}
                    <mesh position={[0.22, 0.58, 0.526]}>
                        <cylinderGeometry args={[0.055, 0.055, 0.025, 24]} />
                        <meshStandardMaterial
                            color="#22c55e"
                            emissive="#16a34a"
                            emissiveIntensity={0.4}
                        />
                    </mesh>

                    {/* USB ports */}
                    {[-0.35, -0.18].map((x) => (
                        <mesh
                            key={x}
                            position={[x, 0.48, 0.524]}
                        >
                            <boxGeometry args={[0.09, 0.045, 0.02]} />
                            <meshStandardMaterial color="#94a3b8" />
                        </mesh>
                    ))}

                    {/* Optical drive */}
                    <mesh position={[0, 0.25, 0.524]}>
                        <boxGeometry args={[0.52, 0.08, 0.025]} />
                        <meshStandardMaterial color="#64748b" />
                    </mesh>

                    {/* Lower ventilation area */}
                    <mesh position={[0, -0.35, 0.524]}>
                        <boxGeometry args={[0.55, 0.45, 0.025]} />
                        <meshStandardMaterial color="#0f172a" />
                    </mesh>
                </group>
            </ComputerPart>

            {/* KEYBOARD */}

            <ComputerPart
                part={getComputerPart("keyboard")}
                position={[-1.15, 0.05, 0.75]}
                selected={isSelected("keyboard")}
                showLabel={showLabels}
                onSelect={handleSelect}
            >
                <group>
                    {/* Keyboard body */}
                    <mesh castShadow>
                        <boxGeometry args={[1.65, 0.09, 0.58]} />
                        <meshStandardMaterial
                            color="#1e293b"
                            roughness={0.7}
                        />
                    </mesh>

                    {/* Keyboard keys */}
                    {Array.from({ length: 5 }).map((_, row) =>
                        Array.from({ length: 13 }).map((_, col) => (
                            <mesh
                                key={`${row}-${col}`}
                                position={[
                                    -0.72 + col * 0.12,
                                    0.055,
                                    -0.22 + row * 0.105,
                                ]}
                                castShadow
                            >
                                <boxGeometry args={[0.085, 0.035, 0.075]} />
                                <meshStandardMaterial
                                    color="#94a3b8"
                                    roughness={0.65}
                                />
                            </mesh>
                        ))
                    )}

                    {/* Space bar */}
                    <mesh position={[0, 0.06, 0.31]}>
                        <boxGeometry args={[0.55, 0.035, 0.07]} />
                        <meshStandardMaterial color="#cbd5e1" />
                    </mesh>
                </group>
            </ComputerPart>

            {/* MOUSE */}

            <ComputerPart
                part={getComputerPart("mouse")}
                position={[0.25, 0.13, 0.75]}
                selected={isSelected("mouse")}
                showLabel={showLabels}
                onSelect={handleSelect}
            >
                <group>
                    {/* Mouse body */}
                    <mesh
                        castShadow
                        rotation={[0, 0, 0]}
                    >
                        <sphereGeometry
                            args={[0.22, 24, 16]}
                            scale={[0.85, 0.42, 1.25]}
                        />
                        <meshStandardMaterial
                            color="#334155"
                            roughness={0.45}
                        />
                    </mesh>

                    {/* Scroll wheel */}
                    <mesh position={[0, 0.09, -0.035]}>
                        <boxGeometry args={[0.055, 0.025, 0.13]} />
                        <meshStandardMaterial color="#94a3b8" />
                    </mesh>

                    {/* Centre dividing line */}
                    <mesh position={[0, 0.09, -0.12]}>
                        <boxGeometry args={[0.012, 0.008, 0.19]} />
                        <meshBasicMaterial color="#0f172a" />
                    </mesh>
                </group>
            </ComputerPart>

        </group>
    );
}
