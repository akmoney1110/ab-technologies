
import React from "react";
import ComputerPart from "./ComputerPart";
import { getComputerPart } from "./computerParts";

export default function DesktopInterior({
    onPartSelect,
    selectedPartId,
    showLabels = false,
}) {
    const handleSelect = (part) => {
        onPartSelect?.(part);
    };

    const isSelected = (id) => selectedPartId === id;

    return (
        <group name="desktop-interior">

            {/* MOTHERBOARD */}
            <ComputerPart
                part={getComputerPart("motherboard")}
                position={[0, 0, 0]}
                selected={isSelected("motherboard")}
                showLabel={showLabels}
                onSelect={handleSelect}
            >
                <group>
                    {/* Main circuit board */}
                    <mesh castShadow receiveShadow>
                        <boxGeometry args={[1.65, 0.08, 2.15]} />
                        <meshStandardMaterial
                            color="#176b45"
                            roughness={0.65}
                        />
                    </mesh>

                    {/* Circuit pathways */}
                    {Array.from({ length: 7 }).map((_, i) => (
                        <mesh
                            key={i}
                            position={[-0.55 + i * 0.18, 0.045, 0]}
                        >
                            <boxGeometry args={[0.018, 0.008, 1.7]} />
                            <meshBasicMaterial color="#d4af37" />
                        </mesh>
                    ))}

                    {/* RAM slots */}
                    {[-0.4, -0.18, 0.04, 0.26].map((z) => (
                        <mesh
                            key={z}
                            position={[0.55, 0.07, z]}
                        >
                            <boxGeometry args={[0.1, 0.06, 0.16]} />
                            <meshStandardMaterial color="#111827" />
                        </mesh>
                    ))}

                    {/* Expansion slots */}
                    {[-0.65, -0.48, -0.31].map((z) => (
                        <mesh
                            key={z}
                            position={[-0.45, 0.07, z]}
                        >
                            <boxGeometry args={[0.65, 0.045, 0.07]} />
                            <meshStandardMaterial color="#cbd5e1" />
                        </mesh>
                    ))}

                    {/* Capacitors */}
                    {[
                        [-0.6, -0.55],
                        [-0.6, -0.35],
                        [0.55, 0.7],
                        [0.55, 0.85],
                    ].map(([x, z], i) => (
                        <mesh
                            key={i}
                            position={[x, 0.12, z]}
                        >
                            <cylinderGeometry args={[0.055, 0.055, 0.15, 16]} />
                            <meshStandardMaterial color="#94a3b8" />
                        </mesh>
                    ))}
                </group>
            </ComputerPart>

            {/* CPU */}
            <ComputerPart
                part={getComputerPart("cpu")}
                position={[-0.05, 0.19, -0.05]}
                selected={isSelected("cpu")}
                showLabel={showLabels}
                onSelect={handleSelect}
            >
                <group>
                    {/* CPU package */}
                    <mesh castShadow>
                        <boxGeometry args={[0.52, 0.12, 0.52]} />
                        <meshStandardMaterial
                            color="#64748b"
                            metalness={0.7}
                            roughness={0.3}
                        />
                    </mesh>

                    {/* CPU heat spreader */}
                    <mesh position={[0, 0.065, 0]}>
                        <boxGeometry args={[0.43, 0.018, 0.43]} />
                        <meshStandardMaterial
                            color="#cbd5e1"
                            metalness={0.85}
                            roughness={0.2}
                        />
                    </mesh>
                </group>
            </ComputerPart>

            {/* RAM */}
            <ComputerPart
                part={getComputerPart("ram")}
                position={[0.58, 0.19, 0.25]}
                selected={isSelected("ram")}
                showLabel={showLabels}
                onSelect={handleSelect}
            >
                <group>
                    <mesh castShadow>
                        <boxGeometry args={[0.15, 0.1, 0.95]} />
                        <meshStandardMaterial
                            color="#15803d"
                            roughness={0.5}
                        />
                    </mesh>

                    {/* Memory chips */}
                    {Array.from({ length: 6 }).map((_, i) => (
                        <mesh
                            key={i}
                            position={[0.08, 0.055, -0.37 + i * 0.145]}
                        >
                            <boxGeometry args={[0.035, 0.035, 0.09]} />
                            <meshStandardMaterial color="#1e293b" />
                        </mesh>
                    ))}

                    {/* Gold contact edge */}
                    <mesh position={[0, -0.055, 0]}>
                        <boxGeometry args={[0.15, 0.015, 0.8]} />
                        <meshStandardMaterial
                            color="#eab308"
                            metalness={0.9}
                        />
                    </mesh>
                </group>
            </ComputerPart>

            {/* GPU */}
            <ComputerPart
                part={getComputerPart("gpu")}
                position={[-0.38, 0.27, -0.9]}
                selected={isSelected("gpu")}
                showLabel={showLabels}
                onSelect={handleSelect}
            >
                <group>
                    {/* Graphics card body */}
                    <mesh castShadow>
                        <boxGeometry args={[0.62, 0.16, 1.15]} />
                        <meshStandardMaterial
                            color="#1e293b"
                            metalness={0.4}
                        />
                    </mesh>

                    {/* Cooling fans */}
                    {[-0.32, 0.32].map((z) => (
                        <group key={z} position={[0, 0.09, z]}>
                            <mesh>
                                <cylinderGeometry args={[0.19, 0.19, 0.04, 32]} />
                                <meshStandardMaterial color="#475569" />
                            </mesh>

                            <mesh position={[0, 0.03, 0]}>
                                <cylinderGeometry args={[0.055, 0.055, 0.03, 24]} />
                                <meshStandardMaterial color="#94a3b8" />
                            </mesh>
                        </group>
                    ))}
                </group>
            </ComputerPart>

            {/* STORAGE DRIVE */}
            <ComputerPart
                part={getComputerPart("storage")}
                position={[0.45, 0.22, 0.9]}
                selected={isSelected("storage")}
                showLabel={showLabels}
                onSelect={handleSelect}
            >
                <group>
                    <mesh castShadow>
                        <boxGeometry args={[0.72, 0.22, 0.95]} />
                        <meshStandardMaterial
                            color="#64748b"
                            metalness={0.6}
                            roughness={0.35}
                        />
                    </mesh>

                    <mesh position={[0, 0.115, 0]}>
                        <boxGeometry args={[0.55, 0.015, 0.7]} />
                        <meshStandardMaterial color="#94a3b8" />
                    </mesh>

                    <mesh position={[0, 0.125, 0.32]}>
                        <boxGeometry args={[0.32, 0.008, 0.08]} />
                        <meshBasicMaterial color="#1e293b" />
                    </mesh>
                </group>
            </ComputerPart>

            {/* POWER SUPPLY */}
            <ComputerPart
                part={getComputerPart("power_supply")}
                position={[0.35, 0.55, -0.9]}
                selected={isSelected("power_supply")}
                showLabel={showLabels}
                onSelect={handleSelect}
            >
                <group>
                    <mesh castShadow>
                        <boxGeometry args={[0.85, 0.55, 0.75]} />
                        <meshStandardMaterial
                            color="#334155"
                            metalness={0.55}
                            roughness={0.45}
                        />
                    </mesh>

                    {/* PSU ventilation grille */}
                    <mesh position={[0, 0.285, 0]}>
                        <boxGeometry args={[0.62, 0.02, 0.55]} />
                        <meshStandardMaterial color="#0f172a" />
                    </mesh>

                    {/* Power supply fan */}
                    <mesh position={[0, 0.3, 0]}>
                        <cylinderGeometry args={[0.17, 0.17, 0.025, 32]} />
                        <meshStandardMaterial color="#64748b" />
                    </mesh>
                </group>
            </ComputerPart>

            {/* COOLING FAN */}
            <ComputerPart
                part={getComputerPart("cooling_fan")}
                position={[-0.05, 0.65, -0.05]}
                selected={isSelected("cooling_fan")}
                showLabel={showLabels}
                onSelect={handleSelect}
            >
                <group>
                    <mesh castShadow>
                        <boxGeometry args={[0.65, 0.12, 0.65]} />
                        <meshStandardMaterial color="#334155" />
                    </mesh>

                    <mesh position={[0, 0.08, 0]}>
                        <cylinderGeometry args={[0.23, 0.23, 0.06, 32]} />
                        <meshStandardMaterial color="#64748b" />
                    </mesh>

                    <mesh position={[0, 0.12, 0]}>
                        <cylinderGeometry args={[0.07, 0.07, 0.04, 24]} />
                        <meshStandardMaterial color="#cbd5e1" />
                    </mesh>
                </group>
            </ComputerPart>

        </group>
    );
}
