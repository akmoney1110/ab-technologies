
import React, {
    Suspense,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

import * as THREE from "three";

import {
    Canvas,
    useFrame,
    useThree,
} from "@react-three/fiber";

import {
    OrbitControls,
    RoundedBox,
    ContactShadows,
} from "@react-three/drei";

import {
    RotateCcw,
    RotateCw,
    ZoomIn,
    ZoomOut,
    Smartphone,
    Camera,
    Monitor,
    Volume2,
    Power,
    Plug,
    Move,
    Maximize2,
    Minimize2,
} from "lucide-react";

import "./MobileDevice3D.css";


/* ============================================================
   AB TECH BRIDGE ACADEMY

   MOBILE DEVICE HARDWARE EXPLORER

   Features:
   - Real 3D smartphone and tablet
   - Front and rear cameras
   - Glass touchscreen
   - Physical side buttons
   - USB-C charging socket
   - Speaker grilles
   - 360-degree orbit controls
   - Automatic component focusing
   - Zoom and reset
   - Component selection
============================================================ */


/* ============================================================
   DEVICE DIMENSIONS

   These are representative educational models,
   not exact measurements of commercial devices.
============================================================ */

const DEVICE_DIMENSIONS = {
    smartphone: {
        width: 2.15,
        height: 4.35,
        depth: 0.24,
        radius: 0.19,
        bezel: 0.115,
        color: "#52667c",
        backColor: "#26394e",
        name: "Smartphone",
    },

    tablet: {
        width: 3.85,
        height: 5.05,
        depth: 0.23,
        radius: 0.17,
        bezel: 0.22,
        color: "#8495a7",
        backColor: "#64788d",
        name: "Tablet",
    },
};


/* ============================================================
   COMPONENT VIEW CONFIGURATION
============================================================ */

const PART_VIEWS = {
    touchscreen: "front",
    camera: "back",
    speaker: "bottom",
    charging_port: "bottom",
    power_button: "right",
};

const PART_NAMES = {
    touchscreen: "Touchscreen",
    camera: "Camera",
    speaker: "Speaker",
    charging_port: "USB-C charging port",
    power_button: "Power button",
};

const VIEW_OPTIONS = [
    {
        id: "front",
        label: "Front",
    },
    {
        id: "back",
        label: "Back",
    },
    {
        id: "left",
        label: "Left",
    },
    {
        id: "right",
        label: "Right",
    },
    {
        id: "top",
        label: "Top",
    },
    {
        id: "bottom",
        label: "Bottom",
    },
];


/* ============================================================
   MATERIALS AND COLORS
============================================================ */

const COLORS = {
    glass: "#07111e",
    lens: "#081b32",
    metal: "#8c9caf",
    black: "#030712",
    selected: "#38bdf8",
    speaker: "#101820",
    gold: "#d6ae62",
};


/* ============================================================
   INTERACTIVE COMPONENT GROUP

   The actual hardware mesh receives pointer
   interactions. There are no numbered hotspots.
============================================================ */

function InteractivePart({
    id,
    selected,
    onSelect,
    children,
    position,
    rotation,
}) {
    return (
        <group
            position={position}
            rotation={rotation}
            onClick={(event) => {
                event.stopPropagation();

                /*
                   Ignore clicks generated at the end
                   of an orbit-drag gesture.
                */

                if (event.delta > 5) {
                    return;
                }

                onSelect?.(id);
            }}
        >
            {children}
        </group>
    );
}


/* ============================================================
   SELECTION MATERIAL

   Actual hardware parts glow when selected.
============================================================ */

function PartMaterial({
    selected = false,
    color = "#334155",
    metalness = 0.4,
    roughness = 0.35,
    emissiveIntensity = 0.45,
}) {
    return (
        <meshStandardMaterial
            color={color}
            metalness={metalness}
            roughness={roughness}
            emissive={
                selected
                    ? COLORS.selected
                    : "#000000"
            }
            emissiveIntensity={
                selected
                    ? emissiveIntensity
                    : 0
            }
        />
    );
}


/* ============================================================
   PROCEDURAL SCREEN TEXTURE

   Draws a realistic mobile home screen.

   No external images, URLs or font downloads.
============================================================ */

function createScreenTexture(isTablet) {
    const canvas =
        document.createElement("canvas");

    canvas.width =
        isTablet ? 768 : 512;

    canvas.height =
        isTablet ? 1024 : 1024;

    const ctx =
        canvas.getContext("2d");

    if (!ctx) {
        return null;
    }

    const width = canvas.width;
    const height = canvas.height;

    /* Wallpaper */

    const background =
        ctx.createLinearGradient(
            0,
            0,
            width,
            height
        );

    background.addColorStop(
        0,
        "#07152e"
    );

    background.addColorStop(
        0.45,
        "#123c6c"
    );

    background.addColorStop(
        1,
        "#25144e"
    );

    ctx.fillStyle = background;

    ctx.fillRect(
        0,
        0,
        width,
        height
    );

    /* Decorative wallpaper curves */

    const glow =
        ctx.createRadialGradient(
            width * 0.8,
            height * 0.3,
            10,
            width * 0.8,
            height * 0.3,
            width * 0.85
        );

    glow.addColorStop(
        0,
        "rgba(56,189,248,0.65)"
    );

    glow.addColorStop(
        1,
        "rgba(56,189,248,0)"
    );

    ctx.fillStyle = glow;

    ctx.fillRect(
        0,
        0,
        width,
        height
    );

    ctx.strokeStyle =
        "rgba(147,197,253,0.18)";

    ctx.lineWidth = 3;

    for (
        let index = 0;
        index < 12;
        index++
    ) {
        ctx.beginPath();

        ctx.ellipse(
            width * 0.75,
            height * 0.58,
            width * 0.6 +
            index * 18,
            height * 0.3 +
            index * 14,
            -0.7,
            0,
            Math.PI * 2
        );

        ctx.stroke();
    }

    /* Status bar */

    ctx.fillStyle = "#ffffff";

    ctx.font =
        "bold 23px Arial";

    ctx.textAlign = "left";

    ctx.fillText(
        "9:41",
        28,
        40
    );

    /* Signal bars */

    for (
        let index = 0;
        index < 4;
        index++
    ) {
        const barHeight =
            7 + index * 5;

        ctx.fillRect(
            width - 104 +
            index * 9,
            39 - barHeight,
            6,
            barHeight
        );
    }

    /* Battery */

    ctx.strokeStyle =
        "#ffffff";

    ctx.lineWidth = 2;

    ctx.strokeRect(
        width - 54,
        20,
        32,
        18
    );

    ctx.fillRect(
        width - 50,
        24,
        23,
        10
    );

    ctx.fillRect(
        width - 19,
        25,
        4,
        8
    );

    /* Clock */

    ctx.textAlign =
        "center";

    ctx.font =
        "bold 68px Arial";

    ctx.fillText(
        "09:41",
        width / 2,
        180
    );

    ctx.font =
        "24px Arial";

    ctx.fillStyle =
        "#cbd5e1";

    ctx.fillText(
        "AB Tech Bridge",
        width / 2,
        224
    );

    /* Application icons */

    const apps = [
        {
            name: "Camera",
            color: "#64748b",
            symbol: "camera",
        },
        {
            name: "Notes",
            color: "#eab308",
            symbol: "notes",
        },
        {
            name: "Calculator",
            color: "#334155",
            symbol: "calculator",
        },
        {
            name: "Gallery",
            color: "#8b5cf6",
            symbol: "gallery",
        },
        {
            name: "Settings",
            color: "#475569",
            symbol: "settings",
        },
        {
            name: "Browser",
            color: "#0284c7",
            symbol: "browser",
        },
    ];

    const columns =
        isTablet ? 3 : 2;

    const iconSize =
        isTablet ? 108 : 104;

    const cellWidth =
        width / columns;

    const firstRow =
        325;

    const rowHeight =
        165;

    function roundedRect(
        x,
        y,
        w,
        h,
        radius
    ) {
        ctx.beginPath();

        ctx.moveTo(
            x + radius,
            y
        );

        ctx.arcTo(
            x + w,
            y,
            x + w,
            y + h,
            radius
        );

        ctx.arcTo(
            x + w,
            y + h,
            x,
            y + h,
            radius
        );

        ctx.arcTo(
            x,
            y + h,
            x,
            y,
            radius
        );

        ctx.arcTo(
            x,
            y,
            x + w,
            y,
            radius
        );

        ctx.closePath();
    }

    apps.forEach(
        (app, index) => {
            const column =
                index % columns;

            const row =
                Math.floor(
                    index / columns
                );

            const x =
                cellWidth *
                column +
                cellWidth / 2 -
                iconSize / 2;

            const y =
                firstRow +
                row * rowHeight;

            roundedRect(
                x,
                y,
                iconSize,
                iconSize,
                24
            );

            ctx.fillStyle =
                app.color;

            ctx.fill();

            const cx =
                x + iconSize / 2;

            const cy =
                y + iconSize / 2;

            ctx.strokeStyle =
                "#ffffff";

            ctx.fillStyle =
                "#ffffff";

            ctx.lineWidth = 5;

            ctx.lineCap =
                "round";

            ctx.lineJoin =
                "round";

            if (
                app.symbol ===
                "camera"
            ) {
                roundedRect(
                    cx - 30,
                    cy - 20,
                    60,
                    42,
                    7
                );

                ctx.stroke();

                ctx.beginPath();

                ctx.arc(
                    cx,
                    cy,
                    14,
                    0,
                    Math.PI * 2
                );

                ctx.stroke();

                ctx.fillRect(
                    cx - 14,
                    cy - 28,
                    28,
                    8
                );
            }

            if (
                app.symbol ===
                "notes"
            ) {
                roundedRect(
                    cx - 25,
                    cy - 32,
                    50,
                    64,
                    6
                );

                ctx.stroke();

                for (
                    let line = 0;
                    line < 4;
                    line++
                ) {
                    ctx.beginPath();

                    ctx.moveTo(
                        cx - 15,
                        cy - 17 +
                        line * 12
                    );

                    ctx.lineTo(
                        cx + 15,
                        cy - 17 +
                        line * 12
                    );

                    ctx.stroke();
                }
            }

            if (
                app.symbol ===
                "calculator"
            ) {
                roundedRect(
                    cx - 26,
                    cy - 33,
                    52,
                    66,
                    6
                );

                ctx.stroke();

                ctx.fillRect(
                    cx - 16,
                    cy - 22,
                    32,
                    12
                );

                for (
                    let r = 0;
                    r < 3;
                    r++
                ) {
                    for (
                        let c = 0;
                        c < 3;
                        c++
                    ) {
                        ctx.fillRect(
                            cx - 16 +
                            c * 13,
                            cy - 1 +
                            r * 11,
                            7,
                            7
                        );
                    }
                }
            }

            if (
                app.symbol ===
                "gallery"
            ) {
                roundedRect(
                    cx - 30,
                    cy - 26,
                    60,
                    52,
                    5
                );

                ctx.stroke();

                ctx.beginPath();

                ctx.arc(
                    cx + 13,
                    cy - 11,
                    6,
                    0,
                    Math.PI * 2
                );

                ctx.fill();

                ctx.beginPath();

                ctx.moveTo(
                    cx - 26,
                    cy + 19
                );

                ctx.lineTo(
                    cx - 6,
                    cy - 4
                );

                ctx.lineTo(
                    cx + 9,
                    cy + 10
                );

                ctx.lineTo(
                    cx + 19,
                    cy + 1
                );

                ctx.lineTo(
                    cx + 28,
                    cy + 19
                );

                ctx.stroke();
            }

            if (
                app.symbol ===
                "settings"
            ) {
                ctx.beginPath();

                ctx.arc(
                    cx,
                    cy,
                    23,
                    0,
                    Math.PI * 2
                );

                ctx.stroke();

                ctx.beginPath();

                ctx.arc(
                    cx,
                    cy,
                    10,
                    0,
                    Math.PI * 2
                );

                ctx.stroke();

                for (
                    let tooth = 0;
                    tooth < 8;
                    tooth++
                ) {
                    const angle =
                        tooth *
                        Math.PI / 4;

                    ctx.beginPath();

                    ctx.moveTo(
                        cx +
                        Math.cos(
                            angle
                        ) * 23,
                        cy +
                        Math.sin(
                            angle
                        ) * 23
                    );

                    ctx.lineTo(
                        cx +
                        Math.cos(
                            angle
                        ) * 33,
                        cy +
                        Math.sin(
                            angle
                        ) * 33
                    );

                    ctx.stroke();
                }
            }

            if (
                app.symbol ===
                "browser"
            ) {
                ctx.beginPath();

                ctx.arc(
                    cx,
                    cy,
                    30,
                    0,
                    Math.PI * 2
                );

                ctx.stroke();

                ctx.beginPath();

                ctx.ellipse(
                    cx,
                    cy,
                    14,
                    30,
                    0,
                    0,
                    Math.PI * 2
                );

                ctx.stroke();

                ctx.beginPath();

                ctx.moveTo(
                    cx - 29,
                    cy
                );

                ctx.lineTo(
                    cx + 29,
                    cy
                );

                ctx.stroke();
            }

            ctx.fillStyle =
                "#ffffff";

            ctx.font =
                "20px Arial";

            ctx.textAlign =
                "center";

            ctx.fillText(
                app.name,
                cx,
                y + iconSize + 30
            );
        }
    );

    /* Navigation indicator */

    ctx.fillStyle =
        "rgba(255,255,255,0.85)";

    roundedRect(
        width / 2 - 65,
        height - 35,
        130,
        7,
        4
    );

    ctx.fill();

    const texture =
        new THREE.CanvasTexture(
            canvas
        );

    texture.colorSpace =
        THREE.SRGBColorSpace;

    texture.anisotropy = 8;

    return texture;
}


/* ============================================================
   TOUCHSCREEN
============================================================ */

function Touchscreen({
    dimensions,
    isTablet,
    selected,
    onSelect,
}) {
    const {
        width,
        height,
        depth,
        bezel,
    } = dimensions;

    const screenWidth =
        width - bezel * 2;

    const screenHeight =
        height - bezel * 2;

    const texture = useMemo(
        () =>
            createScreenTexture(
                isTablet
            ),
        [isTablet]
    );

    useEffect(() => {
        return () => {
            texture?.dispose();
        };
    }, [texture]);

    return (
        <InteractivePart
            id="touchscreen"
            selected={selected}
            onSelect={onSelect}
        >
            {/* Front glass panel */}

            <RoundedBox
                args={[
                    width - 0.035,
                    height - 0.035,
                    0.045,
                ]}
                radius={0.13}
                smoothness={5}
                position={[
                    0,
                    0,
                    depth / 2 +
                    0.012,
                ]}
            >
                <PartMaterial
                    selected={selected}
                    color="#050b13"
                    metalness={0.15}
                    roughness={0.18}
                    emissiveIntensity={0.25}
                />
            </RoundedBox>

            {/* Display */}

            <mesh
                position={[
                    0,
                    0,
                    depth / 2 +
                    0.038,
                ]}
            >
                <planeGeometry
                    args={[
                        screenWidth,
                        screenHeight,
                    ]}
                />

                <meshBasicMaterial
                    map={texture}
                    color={
                        selected
                            ? "#c7efff"
                            : "#ffffff"
                    }
                    toneMapped={false}
                />
            </mesh>

            {/* Glass reflection */}

            <mesh
                position={[
                    -screenWidth *
                    0.36,
                    screenHeight *
                    0.2,
                    depth / 2 +
                    0.04,
                ]}
                rotation={[
                    0,
                    0,
                    -0.12,
                ]}
            >
                <planeGeometry
                    args={[
                        screenWidth *
                        0.12,
                        screenHeight *
                        0.52,
                    ]}
                />

                <meshBasicMaterial
                    color="#ffffff"
                    transparent
                    opacity={0.045}
                    depthWrite={false}
                />
            </mesh>

            {/* Selected screen outline */}

            {selected && (
                <RoundedBox
                    args={[
                        width + 0.025,
                        height + 0.025,
                        0.022,
                    ]}
                    radius={0.14}
                    smoothness={4}
                    position={[
                        0,
                        0,
                        depth / 2 +
                        0.015,
                    ]}
                >
                    <meshStandardMaterial
                        color="#38bdf8"
                        emissive="#38bdf8"
                        emissiveIntensity={0.65}
                        transparent
                        opacity={0.35}
                        depthWrite={false}
                    />
                </RoundedBox>
            )}
        </InteractivePart>
    );
}


/* ============================================================
   REALISTIC CAMERA LENS

   Cylindrical lens housing
   Metallic outer ring
   Dark optical glass
   Inner aperture
   Light reflection
============================================================ */

function CameraLens({
    position = [0, 0, 0],
    radius = 0.18,
    rear = true,
    selected = false,
}) {
    const direction =
        rear ? -1 : 1;

    return (
        <group
            position={position}
            rotation={[
                Math.PI / 2,
                0,
                0,
            ]}
        >
            {/* Lens housing */}

            <mesh>
                <cylinderGeometry
                    args={[
                        radius,
                        radius,
                        0.075,
                        48,
                    ]}
                />

                <PartMaterial
                    selected={selected}
                    color="#182330"
                    metalness={0.8}
                    roughness={0.25}
                />
            </mesh>

            {/* Metallic lens ring */}

            <mesh
                position={[
                    0,
                    direction *
                    -0.046,
                    0,
                ]}
                rotation={[
                    Math.PI / 2,
                    0,
                    0,
                ]}
            >
                <torusGeometry
                    args={[
                        radius * 0.83,
                        radius * 0.09,
                        12,
                        48,
                    ]}
                />

                <PartMaterial
                    selected={selected}
                    color="#a1afbf"
                    metalness={0.85}
                    roughness={0.2}
                />
            </mesh>

            {/* Optical glass */}

            <mesh
                position={[
                    0,
                    direction *
                    -0.047,
                    0,
                ]}
            >
                <cylinderGeometry
                    args={[
                        radius * 0.74,
                        radius * 0.74,
                        0.016,
                        48,
                    ]}
                />

                <meshPhysicalMaterial
                    color="#07172d"
                    metalness={0.3}
                    roughness={0.09}
                    clearcoat={1}
                    clearcoatRoughness={0.08}
                />
            </mesh>

            {/* Inner aperture */}

            <mesh
                position={[
                    0,
                    direction *
                    -0.059,
                    0,
                ]}
            >
                <cylinderGeometry
                    args={[
                        radius * 0.35,
                        radius * 0.35,
                        0.01,
                        32,
                    ]}
                />

                <meshStandardMaterial
                    color="#020617"
                    metalness={0.5}
                    roughness={0.15}
                />
            </mesh>

            {/* Optical reflection */}

            <mesh
                position={[
                    radius * 0.19,
                    direction *
                    -0.066,
                    radius * 0.19,
                ]}
            >
                <sphereGeometry
                    args={[
                        radius * 0.15,
                        16,
                        12,
                    ]}
                />

                <meshStandardMaterial
                    color="#60a5fa"
                    emissive="#2563eb"
                    emissiveIntensity={0.4}
                    roughness={0.1}
                />
            </mesh>
        </group>
    );
}


/* ============================================================
   FRONT CAMERA
============================================================ */

function FrontCamera({
    dimensions,
    isTablet,
    selected,
    onSelect,
}) {
    const {
        height,
        depth,
    } = dimensions;

    const cameraY =
        height / 2 -
        (
            isTablet
                ? 0.12
                : 0.18
        );

    return (
        <InteractivePart
            id="camera"
            selected={selected}
            onSelect={onSelect}
            position={[
                0,
                cameraY,
                depth / 2 +
                0.055,
            ]}
        >
            {/* Front camera housing */}

            <RoundedBox
                args={[
                    isTablet
                        ? 0.22
                        : 0.38,
                    0.16,
                    0.025,
                ]}
                radius={0.07}
                smoothness={4}
            >
                <PartMaterial
                    selected={selected}
                    color="#030712"
                    roughness={0.2}
                />
            </RoundedBox>

            <CameraLens
                position={[
                    0,
                    0,
                    0.018,
                ]}
                radius={
                    isTablet
                        ? 0.052
                        : 0.055
                }
                rear={false}
                selected={selected}
            />
        </InteractivePart>
    );
}


/* ============================================================
   REAR CAMERA MODULE
============================================================ */

function RearCameraModule({
    dimensions,
    isTablet,
    selected,
    onSelect,
}) {
    const {
        width,
        height,
        depth,
    } = dimensions;

    const moduleWidth =
        isTablet
            ? 0.62
            : 0.98;

    const moduleHeight =
        isTablet
            ? 0.72
            : 1.06;

    return (
        <InteractivePart
            id="camera"
            selected={selected}
            onSelect={onSelect}
            position={[
                width / 2 -
                moduleWidth / 2 -
                0.16,

                height / 2 -
                moduleHeight / 2 -
                0.17,

                -depth / 2 -
                0.045,
            ]}
        >
            {/* Raised camera island */}

            <RoundedBox
                args={[
                    moduleWidth,
                    moduleHeight,
                    0.12,
                ]}
                radius={0.12}
                smoothness={6}
            >
                <PartMaterial
                    selected={selected}
                    color={
                        dimensions.backColor
                    }
                    metalness={0.65}
                    roughness={0.27}
                />
            </RoundedBox>

            {isTablet ? (
                <CameraLens
                    position={[
                        0,
                        0.12,
                        -0.105,
                    ]}
                    radius={0.19}
                    selected={selected}
                />
            ) : (
                <>
                    <CameraLens
                        position={[
                            -0.23,
                            0.25,
                            -0.105,
                        ]}
                        radius={0.205}
                        selected={selected}
                    />

                    <CameraLens
                        position={[
                            0.23,
                            0,
                            -0.105,
                        ]}
                        radius={0.205}
                        selected={selected}
                    />

                    <CameraLens
                        position={[
                            -0.23,
                            -0.25,
                            -0.105,
                        ]}
                        radius={0.205}
                        selected={selected}
                    />
                </>
            )}

            {/* LED camera flash */}

            <mesh
                position={[
                    isTablet
                        ? 0
                        : 0.24,

                    isTablet
                        ? -0.23
                        : 0.36,

                    -0.08,
                ]}
                rotation={[
                    Math.PI / 2,
                    0,
                    0,
                ]}
            >
                <cylinderGeometry
                    args={[
                        0.065,
                        0.065,
                        0.035,
                        32,
                    ]}
                />

                <meshStandardMaterial
                    color="#fff4cc"
                    emissive="#fef3c7"
                    emissiveIntensity={0.15}
                    roughness={0.3}
                />
            </mesh>

            {/* Camera microphone opening */}

            {!isTablet && (
                <mesh
                    position={[
                        0.24,
                        -0.36,
                        -0.075,
                    ]}
                    rotation={[
                        Math.PI / 2,
                        0,
                        0,
                    ]}
                >
                    <cylinderGeometry
                        args={[
                            0.035,
                            0.035,
                            0.018,
                            24,
                        ]}
                    />

                    <meshStandardMaterial
                        color="#020617"
                    />
                </mesh>
            )}
        </InteractivePart>
    );
}


/* ============================================================
   PHYSICAL POWER BUTTON
============================================================ */

function PowerButton({
    dimensions,
    selected,
    onSelect,
}) {
    return (
        <InteractivePart
            id="power_button"
            selected={selected}
            onSelect={onSelect}
            position={[
                dimensions.width /
                2 +
                0.015,

                dimensions.height *
                0.22,

                0,
            ]}
        >
            {/* Button base */}

            <RoundedBox
                args={[
                    0.085,
                    0.62,
                    0.13,
                ]}
                radius={0.035}
                smoothness={4}
            >
                <PartMaterial
                    selected={selected}
                    color="#8193a7"
                    metalness={0.85}
                    roughness={0.22}
                />
            </RoundedBox>

            {/* Button highlight */}

            <RoundedBox
                args={[
                    0.015,
                    0.46,
                    0.095,
                ]}
                radius={0.007}
                smoothness={3}
                position={[
                    0.045,
                    0,
                    0,
                ]}
            >
                <PartMaterial
                    selected={selected}
                    color="#b9c5d2"
                    metalness={0.7}
                    roughness={0.22}
                />
            </RoundedBox>
        </InteractivePart>
    );
}


/* ============================================================
   VOLUME BUTTONS

   Additional visible hardware.

   These do not introduce a new graded component
   identifier into the existing workspace.
============================================================ */

function VolumeButtons({
    dimensions,
}) {
    return (
        <group
            position={[
                -dimensions.width /
                2 -
                0.012,

                dimensions.height *
                0.22,

                0,
            ]}
        >
            {[
                0.24,
                -0.24,
            ].map(
                (y, index) => (
                    <RoundedBox
                        key={index}
                        args={[
                            0.075,
                            0.38,
                            0.12,
                        ]}
                        radius={0.03}
                        smoothness={4}
                        position={[
                            0,
                            y,
                            0,
                        ]}
                    >
                        <meshStandardMaterial
                            color="#8193a7"
                            metalness={0.8}
                            roughness={0.28}
                        />
                    </RoundedBox>
                )
            )}
        </group>
    );
}


/* ============================================================
   USB-C CHARGING PORT

   Dark recessed socket appearance,
   metallic surrounding frame,
   internal connector tongue and contacts.
============================================================ */

function ChargingPort({
    dimensions,
    selected,
    onSelect,
}) {
    return (
        <InteractivePart
            id="charging_port"
            selected={selected}
            onSelect={onSelect}
            position={[
                0,
                -dimensions.height /
                2 -
                0.012,
                0,
            ]}
        >
            {/* Socket surround */}

            <RoundedBox
                args={[
                    0.51,
                    0.025,
                    0.17,
                ]}
                radius={0.012}
                smoothness={5}
            >
                <PartMaterial
                    selected={selected}
                    color="#a5b2c0"
                    metalness={0.9}
                    roughness={0.22}
                />
            </RoundedBox>

            {/* Dark interior */}

            <RoundedBox
                args={[
                    0.43,
                    0.022,
                    0.125,
                ]}
                radius={0.01}
                smoothness={5}
                position={[
                    0,
                    -0.018,
                    0,
                ]}
            >
                <meshStandardMaterial
                    color="#01040a"
                    roughness={0.8}
                />
            </RoundedBox>

            {/* USB-C connector tongue */}

            <RoundedBox
                args={[
                    0.29,
                    0.018,
                    0.038,
                ]}
                radius={0.008}
                smoothness={3}
                position={[
                    0,
                    -0.032,
                    0,
                ]}
            >
                <PartMaterial
                    selected={selected}
                    color="#697888"
                    metalness={0.3}
                    roughness={0.5}
                />
            </RoundedBox>

            {/* Visible contacts */}

            {Array.from({
                length: 8,
            }).map(
                (_, index) => (
                    <mesh
                        key={index}
                        position={[
                            -0.115 +
                            index *
                            0.033,

                            -0.043,

                            0.005,
                        ]}
                    >
                        <boxGeometry
                            args={[
                                0.014,
                                0.008,
                                0.022,
                            ]}
                        />

                        <meshStandardMaterial
                            color={
                                COLORS.gold
                            }
                            metalness={0.8}
                            roughness={0.3}
                        />
                    </mesh>
                )
            )}
        </InteractivePart>
    );
}


/* ============================================================
   SPEAKER GRILLES
============================================================ */

function SpeakerGrille({
    dimensions,
    selected,
    onSelect,
    side = 1,
}) {
    return (
        <InteractivePart
            id="speaker"
            selected={selected}
            onSelect={onSelect}
            position={[
                side * 0.64,
                -dimensions.height /
                2 -
                0.013,
                0,
            ]}
        >
            {/* Speaker grille housing */}

            <RoundedBox
                args={[
                    0.53,
                    0.021,
                    0.12,
                ]}
                radius={0.009}
                smoothness={4}
            >
                <PartMaterial
                    selected={selected}
                    color={
                        dimensions.color
                    }
                    metalness={0.75}
                    roughness={0.3}
                />
            </RoundedBox>

            {/* Individual speaker openings */}

            {Array.from({
                length: 6,
            }).map(
                (_, index) => (
                    <group
                        key={index}
                        position={[
                            -0.205 +
                            index *
                            0.082,

                            -0.016,

                            0,
                        ]}
                    >
                        <mesh>
                            <cylinderGeometry
                                args={[
                                    0.031,
                                    0.031,
                                    0.018,
                                    24,
                                ]}
                            />

                            <PartMaterial
                                selected={selected}
                                color="#030712"
                                metalness={0.15}
                                roughness={0.8}
                                emissiveIntensity={0.25}
                            />
                        </mesh>

                        <mesh
                            position={[
                                0,
                                -0.012,
                                0,
                            ]}
                            rotation={[
                                Math.PI /
                                2,
                                0,
                                0,
                            ]}
                        >
                            <torusGeometry
                                args={[
                                    0.031,
                                    0.006,
                                    8,
                                    20,
                                ]}
                            />

                            <meshStandardMaterial
                                color="#a1afbf"
                                metalness={0.8}
                                roughness={0.25}
                            />
                        </mesh>
                    </group>
                )
            )}
        </InteractivePart>
    );
}


/* ============================================================
   REAR BRAND MARK

   Small procedural logo texture.
============================================================ */

function RearBrand({
    dimensions,
}) {
    const texture = useMemo(
        () => {
            const canvas =
                document.createElement(
                    "canvas"
                );

            canvas.width = 512;
            canvas.height = 256;

            const ctx =
                canvas.getContext("2d");

            if (!ctx) {
                return null;
            }

            ctx.clearRect(
                0,
                0,
                512,
                256
            );

            ctx.fillStyle =
                "#cbd5e1";

            ctx.textAlign =
                "center";

            ctx.font =
                "bold 110px Arial";

            ctx.fillText(
                "AB",
                256,
                126
            );

            ctx.font =
                "bold 25px Arial";

            ctx.fillText(
                "TECH BRIDGE",
                256,
                176
            );

            ctx.font =
                "18px Arial";

            ctx.fillText(
                "ACADEMY",
                256,
                207
            );

            const map =
                new THREE.CanvasTexture(
                    canvas
                );

            map.colorSpace =
                THREE.SRGBColorSpace;

            return map;
        },
        []
    );

    useEffect(() => {
        return () => {
            texture?.dispose();
        };
    }, [texture]);

    return (
        <mesh
            position={[
                0,
                -0.2,
                -dimensions.depth /
                2 -
                0.028,
            ]}
            rotation={[
                0,
                Math.PI,
                0,
            ]}
        >
            <planeGeometry
                args={[
                    dimensions.width *
                    0.62,
                    dimensions.width *
                    0.31,
                ]}
            />

            <meshBasicMaterial
                map={texture}
                transparent
                depthWrite={false}
                opacity={0.8}
                toneMapped={false}
            />
        </mesh>
    );
}


/* ============================================================
   COMPLETE 3D DEVICE MODEL
============================================================ */

function MobileHardwareModel({
    deviceId,
    selectedPart,
    onSelect,
}) {
    const isTablet =
        deviceId === "tablet";

    const dimensions =
        DEVICE_DIMENSIONS[
        deviceId
        ] ||
        DEVICE_DIMENSIONS.smartphone;

    const {
        width,
        height,
        depth,
        radius,
        color,
        backColor,
    } = dimensions;

    return (
        <group>
            {/* Main metallic device chassis */}

            <RoundedBox
                args={[
                    width,
                    height,
                    depth,
                ]}
                radius={radius}
                smoothness={6}
                castShadow
                receiveShadow
            >
                <meshStandardMaterial
                    color={color}
                    metalness={0.75}
                    roughness={0.32}
                />
            </RoundedBox>

            {/* Rear cover */}

            <RoundedBox
                args={[
                    width - 0.045,
                    height - 0.045,
                    0.035,
                ]}
                radius={radius - 0.015}
                smoothness={5}
                position={[
                    0,
                    0,
                    -depth / 2 -
                    0.008,
                ]}
            >
                <meshStandardMaterial
                    color={backColor}
                    metalness={0.45}
                    roughness={0.35}
                />
            </RoundedBox>

            {/* Touchscreen */}

            <Touchscreen
                dimensions={dimensions}
                isTablet={isTablet}
                selected={
                    selectedPart ===
                    "touchscreen"
                }
                onSelect={onSelect}
            />

            {/* Front camera */}

            <FrontCamera
                dimensions={dimensions}
                isTablet={isTablet}
                selected={
                    selectedPart ===
                    "camera"
                }
                onSelect={onSelect}
            />

            {/* Rear cameras */}

            <RearCameraModule
                dimensions={dimensions}
                isTablet={isTablet}
                selected={
                    selectedPart ===
                    "camera"
                }
                onSelect={onSelect}
            />

            {/* Physical power button */}

            <PowerButton
                dimensions={dimensions}
                selected={
                    selectedPart ===
                    "power_button"
                }
                onSelect={onSelect}
            />

            {/* Volume controls */}

            <VolumeButtons
                dimensions={dimensions}
            />

            {/* USB-C socket */}

            <ChargingPort
                dimensions={dimensions}
                selected={
                    selectedPart ===
                    "charging_port"
                }
                onSelect={onSelect}
            />

            {/* Speaker grilles */}

            <SpeakerGrille
                dimensions={dimensions}
                side={1}
                selected={
                    selectedPart ===
                    "speaker"
                }
                onSelect={onSelect}
            />

            {isTablet && (
                <SpeakerGrille
                    dimensions={dimensions}
                    side={-1}
                    selected={
                        selectedPart ===
                        "speaker"
                    }
                    onSelect={onSelect}
                />
            )}

            {/* Smartphone microphone */}

            {!isTablet && (
                <mesh
                    position={[
                        -0.65,
                        -height / 2 -
                        0.015,
                        0,
                    ]}
                >
                    <cylinderGeometry
                        args={[
                            0.035,
                            0.035,
                            0.02,
                            24,
                        ]}
                    />

                    <meshStandardMaterial
                        color="#030712"
                        roughness={0.7}
                    />
                </mesh>
            )}

            {/* Rear branding */}

            <RearBrand
                dimensions={dimensions}
            />
        </group>
    );
}


/* ============================================================
   CAMERA TARGETS

   The camera orbits around the model.

   Selecting a component moves the camera
   toward the relevant physical location.
============================================================ */

function getCameraPose(
    deviceId,
    view,
    focusPart,
    zoom
) {
    const dimensions =
        DEVICE_DIMENSIONS[
        deviceId
        ] ||
        DEVICE_DIMENSIONS.smartphone;

    const {
        width,
        height,
    } = dimensions;

    const isTablet =
        deviceId === "tablet";

    const distance =
        (
            isTablet
                ? 10.4
                : 8.6
        ) / zoom;

    let target =
        new THREE.Vector3(
            0,
            0,
            0
        );

    let direction =
        new THREE.Vector3(
            0.3,
            0.12,
            1
        );

    let focusDistance =
        distance;

    switch (view) {
        case "back":
            direction.set(
                -0.18,
                0.08,
                -1
            );

            break;

        case "left":
            direction.set(
                -1,
                0.08,
                0.2
            );

            break;

        case "right":
            direction.set(
                1,
                0.08,
                0.2
            );

            break;

        case "top":
            direction.set(
                0.12,
                1,
                0.24
            );

            break;

        case "bottom":
            direction.set(
                0.15,
                -1,
                0.28
            );

            break;

        default:
            direction.set(
                0.15,
                0.06,
                1
            );
    }

    if (
        focusPart === "camera"
    ) {
        if (view === "front") {
            target.set(
                0,
                height / 2 -
                0.18,
                0.12
            );

            direction.set(
                0.12,
                0.05,
                1
            );
        } else {
            target.set(
                width / 2 -
                (
                    isTablet
                        ? 0.47
                        : 0.65
                ),

                height / 2 -
                (
                    isTablet
                        ? 0.52
                        : 0.7
                ),

                -0.15
            );

            direction.set(
                0.12,
                0.12,
                -1
            );
        }

        focusDistance =
            3.3 / zoom;
    }

    if (
        focusPart ===
        "power_button"
    ) {
        target.set(
            width / 2,
            height * 0.22,
            0
        );

        direction.set(
            1,
            0.1,
            0.32
        );

        focusDistance =
            3.2 / zoom;
    }

    if (
        focusPart ===
        "charging_port" ||
        focusPart ===
        "speaker"
    ) {
        target.set(
            focusPart ===
                "speaker"
                ? 0.64
                : 0,

            -height / 2,
            0
        );

        direction.set(
            0.1,
            -1,
            0.3
        );

        focusDistance =
            3.1 / zoom;
    }

    if (
        focusPart ===
        "touchscreen"
    ) {
        target.set(
            0,
            0,
            0.1
        );

        direction.set(
            0.06,
            0.04,
            1
        );

        focusDistance =
            distance * 0.88;
    }

    const position =
        target.clone().add(
            direction
                .normalize()
                .multiplyScalar(
                    focusDistance
                )
        );

    return {
        target,
        position,
    };
}


/* ============================================================
   SMOOTH CAMERA MOVEMENT
============================================================ */

function CameraDirector({
    controlsRef,
    deviceId,
    view,
    focusPart,
    zoom,
    commandId,
}) {
    const { camera } =
        useThree();

    const animationRef =
        useRef(null);

    const positionRef =
        useRef(
            new THREE.Vector3()
        );

    useEffect(() => {
        const controls =
            controlsRef.current;

        if (!controls) {
            return;
        }

        const pose =
            getCameraPose(
                deviceId,
                view,
                focusPart,
                zoom
            );

        animationRef.current = {
            position:
                pose.position,

            target:
                pose.target,
        };
    }, [
        deviceId,
        view,
        focusPart,
        zoom,
        commandId,
        controlsRef,
    ]);

    useEffect(() => {
        const controls =
            controlsRef.current;

        if (!controls) {
            return;
        }

        function cancelAnimation() {
            animationRef.current =
                null;
        }

        controls.addEventListener(
            "start",
            cancelAnimation
        );

        return () => {
            controls.removeEventListener(
                "start",
                cancelAnimation
            );
        };
    }, [controlsRef]);

    useFrame(
        (_, delta) => {
            const animation =
                animationRef.current;

            const controls =
                controlsRef.current;

            if (
                !animation ||
                !controls
            ) {
                return;
            }

            const factor =
                1 -
                Math.exp(
                    -delta * 7
                );

            /*
               Interpolate the orbit direction
               instead of moving through the
               center of the device.
            */

            const currentOffset =
                positionRef.current
                    .copy(
                        camera.position
                    )
                    .sub(
                        controls.target
                    );

            const targetOffset =
                animation.position
                    .clone()
                    .sub(
                        animation.target
                    );

            const currentSpherical =
                new THREE.Spherical()
                    .setFromVector3(
                        currentOffset
                    );

            const targetSpherical =
                new THREE.Spherical()
                    .setFromVector3(
                        targetOffset
                    );

            let thetaDifference =
                targetSpherical.theta -
                currentSpherical.theta;

            thetaDifference =
                Math.atan2(
                    Math.sin(
                        thetaDifference
                    ),
                    Math.cos(
                        thetaDifference
                    )
                );

            currentSpherical.theta +=
                thetaDifference *
                factor;

            currentSpherical.phi =
                THREE.MathUtils.lerp(
                    currentSpherical.phi,
                    targetSpherical.phi,
                    factor
                );

            currentSpherical.radius =
                THREE.MathUtils.lerp(
                    currentSpherical.radius,
                    targetSpherical.radius,
                    factor
                );

            currentSpherical.makeSafe();

            controls.target.lerp(
                animation.target,
                factor
            );

            camera.position
                .setFromSpherical(
                    currentSpherical
                )
                .add(
                    controls.target
                );

            controls.update();

            const finished =
                camera.position
                    .distanceTo(
                        animation.position
                    ) < 0.015 &&
                controls.target
                    .distanceTo(
                        animation.target
                    ) < 0.015;

            if (finished) {
                camera.position.copy(
                    animation.position
                );

                controls.target.copy(
                    animation.target
                );

                controls.update();

                animationRef.current =
                    null;
            }
        }
    );

    return null;
}


/* ============================================================
   3D SCENE
============================================================ */

function MobileScene({
    deviceId,
    selectedPart,
    onSelect,
    view,
    focusPart,
    zoom,
    commandId,
    autoRotate,
}) {
    const controlsRef =
        useRef(null);

    const dimensions =
        DEVICE_DIMENSIONS[
        deviceId
        ] ||
        DEVICE_DIMENSIONS.smartphone;

    return (
        <>
            <color
                attach="background"
                args={[
                    "#07111f",
                ]}
            />

            {/* Soft ambient illumination */}

            <ambientLight
                intensity={1.45}
            />

            <hemisphereLight
                color="#dbeafe"
                groundColor="#182336"
                intensity={1.8}
            />

            {/* Main studio light */}

            <directionalLight
                position={[
                    5,
                    8,
                    7,
                ]}
                intensity={3}
                color="#ffffff"
            />

            {/* Rear camera illumination */}

            <directionalLight
                position={[
                    -5,
                    4,
                    -6,
                ]}
                intensity={2.5}
                color="#bfdbfe"
            />

            {/* Edge lighting */}

            <pointLight
                position={[
                    4,
                    -2,
                    -3,
                ]}
                intensity={12}
                color="#38bdf8"
                distance={12}
            />

            {/* Bottom port illumination */}

            <directionalLight
                position={[
                    0,
                    -6,
                    4,
                ]}
                intensity={2}
                color="#dbeafe"
            />

            <MobileHardwareModel
                deviceId={deviceId}
                selectedPart={
                    selectedPart
                }
                onSelect={onSelect}
            />

            <ContactShadows
                position={[
                    0,
                    -dimensions.height /
                    2 -
                    0.55,
                    0,
                ]}
                opacity={0.35}
                scale={9}
                blur={2.6}
                far={4}
                resolution={256}
                frames={1}
            />

            <OrbitControls
                ref={controlsRef}
                makeDefault
                enableDamping
                dampingFactor={0.08}
                enablePan
                enableZoom
                enableRotate
                rotateSpeed={0.7}
                zoomSpeed={0.8}
                panSpeed={0.6}
                minDistance={1.6}
                maxDistance={18}
                minPolarAngle={0.03}
                maxPolarAngle={
                    Math.PI - 0.03
                }
                autoRotate={autoRotate}
                autoRotateSpeed={1.3}
            />

            <CameraDirector
                controlsRef={
                    controlsRef
                }
                deviceId={deviceId}
                view={view}
                focusPart={
                    focusPart
                }
                zoom={zoom}
                commandId={
                    commandId
                }
            />
        </>
    );
}


/* ============================================================
   WEBGL ERROR BOUNDARY

   Prevents an unsupported graphics device
   from crashing the entire practical lab.
============================================================ */

class MobileViewerBoundary
    extends React.Component {

    constructor(props) {
        super(props);

        this.state = {
            failed: false,
        };
    }

    static getDerivedStateFromError() {
        return {
            failed: true,
        };
    }

    componentDidCatch(error) {
        console.error(
            "[MobileDevice3D]",
            error
        );
    }

    render() {
        if (this.state.failed) {
            return (
                <div className="md3d-fallback">
                    <Smartphone
                        size={56}
                    />

                    <h3>
                        3D viewer unavailable
                    </h3>

                    <p>
                        This browser could not
                        initialize the 3D graphics
                        environment. You can still
                        inspect components using
                        the component list.
                    </p>

                    <button
                        type="button"
                        className="md3d-button"
                        onClick={() =>
                            this.setState({
                                failed: false,
                            })
                        }
                    >
                        <RotateCcw
                            size={16}
                        />

                        Retry viewer
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}


/* ============================================================
   MAIN EXPORTED VIEWER
============================================================ */

export default function MobileDevice3D({
    deviceId = "smartphone",
    selectedPart = null,
    onSelectPart,
    focusRequest = null,
}) {
    const [view, setView] =
        useState("front");

    const [focusPart, setFocusPart] =
        useState(null);

    const [zoom, setZoom] =
        useState(1);

    const [commandId, setCommandId] =
        useState(0);

    const [autoRotate, setAutoRotate] =
        useState(false);

    const [expanded, setExpanded] =
        useState(false);

    const dimensions =
        DEVICE_DIMENSIONS[
        deviceId
        ] ||
        DEVICE_DIMENSIONS.smartphone;

    /* Reset when switching device */

    useEffect(() => {
        setView("front");

        setFocusPart(null);

        setZoom(1);

        setAutoRotate(false);

        setCommandId(
            (previous) =>
                previous + 1
        );
    }, [deviceId]);

    /*
       A request from the component list
       automatically focuses the hardware.
    */

    useEffect(() => {
        if (
            !focusRequest?.partId
        ) {
            return;
        }

        const partId =
            focusRequest.partId;

        const nextView =
            focusRequest.view ||
            PART_VIEWS[partId] ||
            "front";

        setAutoRotate(false);

        setView(nextView);

        setFocusPart(partId);

        setZoom(1);

        setCommandId(
            (previous) =>
                previous + 1
        );
    }, [focusRequest]);

    function changeView(nextView) {
        setAutoRotate(false);

        setView(nextView);

        setFocusPart(null);

        setZoom(1);

        setCommandId(
            (previous) =>
                previous + 1
        );
    }

    function changeZoom(amount) {
        setAutoRotate(false);

        setZoom(
            (previous) =>
                Math.max(
                    0.65,
                    Math.min(
                        1.75,
                        previous + amount
                    )
                )
        );

        setCommandId(
            (previous) =>
                previous + 1
        );
    }

    function resetView() {
        setAutoRotate(false);

        setView("front");

        setFocusPart(null);

        setZoom(1);

        setCommandId(
            (previous) =>
                previous + 1
        );
    }

    function toggleAutoRotate() {
        if (autoRotate) {
            setAutoRotate(false);

            return;
        }

        /*
           Return to a whole-device view
           before starting automatic orbit.
        */

        setFocusPart(null);

        setView("front");

        setZoom(1);

        setCommandId(
            (previous) =>
                previous + 1
        );

        setAutoRotate(true);
    }

    return (
        <section
            className={`
                md3d-viewer

                ${expanded
                    ? "md3d-viewer--expanded"
                    : ""
                }
            `}
        >
            {/* Viewer header */}

            <header className="md3d-header">
                <div>
                    <span className="md3d-eyebrow">
                        INTERACTIVE HARDWARE
                    </span>

                    <h3>
                        {dimensions.name}
                        {" "}3D Explorer
                    </h3>

                    <p>
                        Rotate, zoom and inspect
                        the physical components.
                    </p>
                </div>

                <button
                    type="button"
                    className="md3d-icon-button"
                    onClick={() =>
                        setExpanded(
                            (previous) =>
                                !previous
                        )
                    }
                    title={
                        expanded
                            ? "Reduce viewer"
                            : "Expand viewer"
                    }
                    aria-label={
                        expanded
                            ? "Reduce viewer"
                            : "Expand viewer"
                    }
                >
                    {expanded ? (
                        <Minimize2
                            size={18}
                        />
                    ) : (
                        <Maximize2
                            size={18}
                        />
                    )}
                </button>
            </header>

            {/* Camera view buttons */}

            <div className="md3d-view-tabs">
                {VIEW_OPTIONS.map(
                    (option) => (
                        <button
                            key={option.id}
                            type="button"
                            aria-pressed={
                                view ===
                                option.id
                            }
                            className={`
                                md3d-view-tab

                                ${view ===
                                    option.id
                                    ? "md3d-view-tab--active"
                                    : ""
                                }
                            `}
                            onClick={() =>
                                changeView(
                                    option.id
                                )
                            }
                        >
                            {option.label}
                        </button>
                    )
                )}
            </div>

            {/* Real 3D canvas */}

            <div className="md3d-stage">
                <div className="md3d-stage-label">
                    <span />

                    3D MODEL
                </div>

                {selectedPart && (
                    <div className="md3d-part-label">
                        {
                            PART_NAMES[
                            selectedPart
                            ]
                        }
                    </div>
                )}

                <MobileViewerBoundary>
                    <Canvas
                        dpr={[
                            1,
                            1.75,
                        ]}
                        camera={{
                            position: [
                                2.4,
                                1.2,
                                9,
                            ],

                            fov: 42,

                            near: 0.1,

                            far: 100,
                        }}
                        gl={{
                            antialias: true,

                            alpha: false,

                            powerPreference:
                                "high-performance",
                        }}
                        style={{
                            width: "100%",
                            height: "100%",
                            touchAction: "none",
                        }}
                        fallback={
                            <div className="md3d-fallback">
                                <Smartphone
                                    size={48}
                                />

                                <p>
                                    WebGL is not
                                    available on
                                    this device.
                                </p>
                            </div>
                        }
                    >
                        <Suspense
                            fallback={null}
                        >
                            <MobileScene
                                deviceId={
                                    deviceId
                                }
                                selectedPart={
                                    selectedPart
                                }
                                onSelect={
                                    onSelectPart
                                }
                                view={view}
                                focusPart={
                                    focusPart
                                }
                                zoom={zoom}
                                commandId={
                                    commandId
                                }
                                autoRotate={
                                    autoRotate
                                }
                            />
                        </Suspense>
                    </Canvas>
                </MobileViewerBoundary>

                {/* Interaction hint */}

                <div className="md3d-stage-hint">
                    <Move size={15} />

                    Drag to rotate
                    <span>·</span>
                    Scroll or pinch to zoom
                </div>
            </div>

            {/* Viewer controls */}

            <div className="md3d-toolbar">
                <button
                    type="button"
                    className="md3d-button"
                    onClick={() =>
                        changeZoom(0.2)
                    }
                    disabled={
                        zoom >= 1.75
                    }
                    aria-label="Zoom in"
                >
                    <ZoomIn
                        size={17}
                    />

                    <span>
                        Zoom in
                    </span>
                </button>

                <button
                    type="button"
                    className="md3d-button"
                    onClick={() =>
                        changeZoom(-0.2)
                    }
                    disabled={
                        zoom <= 0.65
                    }
                    aria-label="Zoom out"
                >
                    <ZoomOut
                        size={17}
                    />

                    <span>
                        Zoom out
                    </span>
                </button>

                <button
                    type="button"
                    aria-pressed={
                        autoRotate
                    }
                    className={`
                        md3d-button

                        ${autoRotate
                            ? "md3d-button--active"
                            : ""
                        }
                    `}
                    onClick={
                        toggleAutoRotate
                    }
                >
                    <RotateCw
                        size={17}
                    />

                    <span>
                        {autoRotate
                            ? "Stop rotation"
                            : "Auto rotate"}
                    </span>
                </button>

                <button
                    type="button"
                    className="md3d-button"
                    onClick={
                        resetView
                    }
                >
                    <RotateCcw
                        size={17}
                    />

                    <span>
                        Reset view
                    </span>
                </button>
            </div>

            {/* Direct camera shortcuts */}

            <div className="md3d-shortcuts">
                <span>
                    Quick inspection
                </span>

                <button
                    type="button"
                    onClick={() => {
                        setAutoRotate(false);

                        setView("front");

                        setFocusPart(
                            "camera"
                        );

                        setZoom(1);

                        setCommandId(
                            (previous) =>
                                previous + 1
                        );

                        onSelectPart?.(
                            "camera",
                            {
                                view: "front",
                                focus: false,
                            }
                        );
                    }}
                >
                    <Camera
                        size={15}
                    />

                    Front camera
                </button>

                <button
                    type="button"
                    onClick={() => {
                        setAutoRotate(false);

                        setView("back");

                        setFocusPart(
                            "camera"
                        );

                        setZoom(1);

                        setCommandId(
                            (previous) =>
                                previous + 1
                        );

                        onSelectPart?.(
                            "camera",
                            {
                                view: "back",
                                focus: false,
                            }
                        );
                    }}
                >
                    <Camera
                        size={15}
                    />

                    Rear camera
                </button>
            </div>

            <footer className="md3d-footer">
                Select the actual camera lens,
                screen, speaker, charging port
                or power button to learn about
                its function.
            </footer>
        </section>
    );
}
