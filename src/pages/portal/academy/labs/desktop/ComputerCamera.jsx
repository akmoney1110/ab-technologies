
import React, {
    forwardRef,
    useImperativeHandle,
    useRef,
} from "react";

import { useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";

const ComputerCamera = forwardRef(function ComputerCamera(
    {
        rotationEnabled = true,
        zoomEnabled = true,
        panEnabled = true,
        autoRotate = false,
        minDistance = 2,
        maxDistance = 12,
    },
    forwardedRef
) {
    const controlsRef = useRef(null);
    const { camera } = useThree();

    useImperativeHandle(forwardedRef, () => ({
        reset() {
            controlsRef.current?.reset();
        },

        front() {
            camera.position.set(0, 2.5, 7);
            controlsRef.current?.target.set(0, 0.5, 0);
            controlsRef.current?.update();
        },

        side() {
            camera.position.set(7, 2.5, 0);
            controlsRef.current?.target.set(0, 0.5, 0);
            controlsRef.current?.update();
        },

        back() {
            camera.position.set(0, 2.5, -7);
            controlsRef.current?.target.set(0, 0.5, 0);
            controlsRef.current?.update();
        },

        top() {
            camera.position.set(0, 9, 0.01);
            controlsRef.current?.target.set(0, 0, 0);
            controlsRef.current?.update();
        },

        update() {
            controlsRef.current?.update();
        },
    }));

    return (
        <OrbitControls
            ref={controlsRef}
            makeDefault
            enableDamping
            dampingFactor={0.08}
            enableRotate={rotationEnabled}
            enableZoom={zoomEnabled}
            enablePan={panEnabled}
            autoRotate={autoRotate}
            autoRotateSpeed={1}
            minDistance={minDistance}
            maxDistance={maxDistance}
            minPolarAngle={0.05}
            maxPolarAngle={Math.PI - 0.05}
            rotateSpeed={0.8}
            zoomSpeed={0.9}
            panSpeed={0.8}
            screenSpacePanning
        />
    );
});

export default ComputerCamera;
