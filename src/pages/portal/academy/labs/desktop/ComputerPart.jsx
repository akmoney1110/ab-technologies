import React, {
    useEffect,
    useRef,
    useState,
} from "react";

import { Html } from "@react-three/drei";
import * as THREE from "three";

export default function ComputerPart({
    part,

    position = [0, 0, 0],
    rotation = [0, 0, 0],
    scale = [1, 1, 1],

    color = "#64748b",

    selected = false,
    showLabel = false,

    interactive = true,
    highlightEnabled = true,

    onSelect,
    children,
}) {
    const contentRef = useRef(null);

    const [hovered, setHovered] = useState(false);
    const [bounds, setBounds] = useState(null);

    // =====================================================
    // CALCULATE COMPONENT BOUNDING BOX
    // =====================================================

    useEffect(() => {
        const root = contentRef.current;

        if (!root) return;

        root.updateWorldMatrix(true, true);

        const inverseMatrix = new THREE.Matrix4()
            .copy(root.matrixWorld)
            .invert();

        const boundingBox = new THREE.Box3();

        root.traverse((object) => {
            if (!object.isMesh || !object.geometry) {
                return;
            }

            const geometry = object.geometry;

            if (!geometry.boundingBox) {
                geometry.computeBoundingBox();
            }

            if (!geometry.boundingBox) {
                return;
            }

            const localMatrix = new THREE.Matrix4()
                .multiplyMatrices(
                    inverseMatrix,
                    object.matrixWorld
                );

            const meshBox = geometry.boundingBox
                .clone()
                .applyMatrix4(localMatrix);

            boundingBox.union(meshBox);
        });

        if (boundingBox.isEmpty()) {
            setBounds(null);
            return;
        }

        const size = new THREE.Vector3();
        const center = new THREE.Vector3();

        boundingBox.getSize(size);
        boundingBox.getCenter(center);

        setBounds({
            center: center.toArray(),

            size: [
                Math.max(size.x + 0.08, 0.08),
                Math.max(size.y + 0.08, 0.08),
                Math.max(size.z + 0.08, 0.08),
            ],

            labelPosition: [
                center.x,
                boundingBox.max.y + 0.18,
                center.z,
            ],
        });
    }, [part?.id, children]);

    // =====================================================
    // POINTER INTERACTIONS
    // =====================================================

    const handleClick = (event) => {
        if (!interactive || !part) return;

        event.stopPropagation();

        onSelect?.(part);
    };

    const handlePointerOver = (event) => {
        if (!interactive) return;

        event.stopPropagation();

        setHovered(true);
    };

    const handlePointerOut = () => {
        setHovered(false);
    };

    // =====================================================
    // GUARD
    // =====================================================

    if (!part) return null;

    const showHighlight =
        highlightEnabled &&
        bounds &&
        (selected || (hovered && interactive));

    // =====================================================
    // COMPONENT
    // =====================================================

    return (
        <group
            name={part.modelNode || part.id}
            position={position}
            rotation={rotation}
            scale={scale}

            onClick={handleClick}
            onPointerOver={handlePointerOver}
            onPointerOut={handlePointerOut}
        >
            {/* ACTUAL COMPONENT MODEL */}

            <group ref={contentRef}>
                {children || (
                    <mesh
                        castShadow
                        receiveShadow
                    >
                        <boxGeometry
                            args={[1, 0.5, 0.5]}
                        />

                        <meshStandardMaterial
                            color={
                                selected
                                    ? "#f59e0b"
                                    : color
                            }
                            roughness={0.65}
                            metalness={0.15}
                        />
                    </mesh>
                )}
            </group>

            {/* DYNAMIC SELECTION HIGHLIGHT */}

            {showHighlight && (
                <mesh
                    position={bounds.center}
                    raycast={() => null}
                >
                    <boxGeometry
                        args={bounds.size}
                    />

                    <meshBasicMaterial
                        color={
                            selected
                                ? "#f59e0b"
                                : "#38bdf8"
                        }
                        wireframe
                        transparent
                        opacity={
                            selected ? 0.95 : 0.45
                        }
                        depthWrite={false}
                    />
                </mesh>
            )}

            {/* COMPONENT LABEL */}

            {showLabel && (
                <Html
                    position={
                        bounds?.labelPosition ||
                        [0, 0.55, 0]
                    }
                    center
                    distanceFactor={8}
                    occlude
                    style={{
                        pointerEvents: "none",
                    }}
                >
                    <div
                        style={{
                            background: selected
                                ? "#78350f"
                                : "#0f172a",

                            color: "#ffffff",

                            padding: "6px 10px",

                            borderRadius: "8px",

                            fontSize: "11px",

                            fontWeight: 600,

                            whiteSpace: "nowrap",

                            border: selected
                                ? "1px solid #f59e0b"
                                : "1px solid #475569",

                            boxShadow:
                                "0 4px 12px rgba(0,0,0,0.25)",

                            pointerEvents: "none",
                        }}
                    >
                        {part.name}
                    </div>
                </Html>
            )}
        </group>
    );
}