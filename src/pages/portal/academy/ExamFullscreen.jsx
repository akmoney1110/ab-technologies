import React, { useEffect, useRef, useState } from 'react';
import { Maximize, Minimize } from 'lucide-react';
import './ExamFullscreen.css';

export default function ExamFullscreen({ children }) {
    const workspace = useRef(null);
    const [fullscreen, setFullscreen] = useState(false);
    const [immersive, setImmersive] = useState(false);

    useEffect(() => {
        const sync = () => {
            setFullscreen(
                document.fullscreenElement === workspace.current
            );
        };

        document.addEventListener('fullscreenchange', sync);

        return () => {
            document.removeEventListener('fullscreenchange', sync);
        };
    }, []);

    useEffect(() => {
        if (!immersive) return;

        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const escape = event => {
            if (event.key === 'Escape') {
                setImmersive(false);
            }
        };

        window.addEventListener('keydown', escape);

        return () => {
            document.body.style.overflow = previous;
            window.removeEventListener('keydown', escape);
        };
    }, [immersive]);

    async function toggleFullscreen() {
        if (immersive) {
            setImmersive(false);
            return;
        }

        if (document.fullscreenElement === workspace.current) {
            await document.exitFullscreen();
            return;
        }

        try {
            if (!workspace.current?.requestFullscreen) {
                setImmersive(true);
                return;
            }

            await workspace.current.requestFullscreen();
        } catch {
            setImmersive(true);
        }
    }

    const expanded = fullscreen || immersive;

    return (
        <div
            ref={workspace}
            className={`fta-exam-fullscreen ${
                immersive ? 'fta-exam-immersive' : ''
            }`}
        >
            <div className="fta-exam-display-toolbar">
                <div className="fta-exam-display-label">
                    <span className="fta-exam-display-dot" />
                    Examination workspace
                </div>

                <button
                    type="button"
                    className="fta-exam-expand-button"
                    onClick={toggleFullscreen}
                    aria-pressed={expanded}
                >
                    {expanded
                        ? <Minimize size={17} />
                        : <Maximize size={17} />
                    }

                    {expanded
                        ? 'Exit full screen'
                        : 'Full screen'
                    }
                </button>
            </div>

            <div className="fta-exam-display-content">
                {children}
            </div>
        </div>
    );
}
