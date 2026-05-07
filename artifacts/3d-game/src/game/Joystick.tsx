import { useRef, useEffect, useCallback } from "react";

export interface JoystickState {
  move: { x: number; y: number };
  look: { x: number; y: number };
  firing: boolean;
}

interface JoystickProps {
  joystickRef: React.MutableRefObject<JoystickState>;
}

const RADIUS = 56;
const THUMB_RADIUS = 24;
const FIRE_THRESHOLD = 0.25;

interface ThumbState {
  active: boolean;
  touchId: number | null;
  baseX: number;
  baseY: number;
  thumbX: number;
  thumbY: number;
  normX: number;
  normY: number;
}

function createThumbState(baseX: number, baseY: number): ThumbState {
  return { active: false, touchId: null, baseX, baseY, thumbX: baseX, thumbY: baseY, normX: 0, normY: 0 };
}

function JoystickPad({
  label,
  side,
  color,
  onUpdate,
}: {
  label: string;
  side: "left" | "right";
  color: string;
  onUpdate: (x: number, y: number, active: boolean) => void;
}) {
  const baseRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef<ThumbState | null>(null);

  const updateThumb = useCallback((clientX: number, clientY: number) => {
    const s = stateRef.current;
    if (!s || !thumbRef.current) return;

    const dx = clientX - s.baseX;
    const dy = clientY - s.baseY;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const clampedDist = Math.min(dist, RADIUS);
    const angle = Math.atan2(dy, dx);

    const tx = s.baseX + Math.cos(angle) * clampedDist;
    const ty = s.baseY + Math.sin(angle) * clampedDist;

    thumbRef.current.style.transform = `translate(${tx - s.baseX}px, ${ty - s.baseY}px)`;

    const normX = (clampedDist / RADIUS) * Math.cos(angle);
    const normY = (clampedDist / RADIUS) * Math.sin(angle);

    s.normX = normX;
    s.normY = normY;
    onUpdate(normX, normY, true);
  }, [onUpdate]);

  const resetThumb = useCallback(() => {
    const s = stateRef.current;
    if (!s || !thumbRef.current) return;
    thumbRef.current.style.transform = "translate(0, 0)";
    s.normX = 0;
    s.normY = 0;
    onUpdate(0, 0, false);
  }, [onUpdate]);

  useEffect(() => {
    const el = baseRef.current;
    if (!el) return;

    const getCenter = () => {
      const rect = el.getBoundingClientRect();
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    };

    const handleTouchStart = (e: TouchEvent) => {
      e.preventDefault();
      if (stateRef.current?.active) return;
      const touch = e.changedTouches[0];
      const center = getCenter();
      stateRef.current = { active: true, touchId: touch.identifier, baseX: center.x, baseY: center.y, thumbX: center.x, thumbY: center.y, normX: 0, normY: 0 };
      updateThumb(touch.clientX, touch.clientY);
    };

    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      const s = stateRef.current;
      if (!s?.active) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === s.touchId) {
          updateThumb(e.changedTouches[i].clientX, e.changedTouches[i].clientY);
          break;
        }
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      const s = stateRef.current;
      if (!s?.active) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === s.touchId) {
          s.active = false;
          s.touchId = null;
          resetThumb();
          break;
        }
      }
    };

    el.addEventListener("touchstart", handleTouchStart, { passive: false });
    el.addEventListener("touchmove", handleTouchMove, { passive: false });
    el.addEventListener("touchend", handleTouchEnd, { passive: false });
    el.addEventListener("touchcancel", handleTouchEnd, { passive: false });

    return () => {
      el.removeEventListener("touchstart", handleTouchStart);
      el.removeEventListener("touchmove", handleTouchMove);
      el.removeEventListener("touchend", handleTouchEnd);
      el.removeEventListener("touchcancel", handleTouchEnd);
    };
  }, [updateThumb, resetThumb]);

  const posClass = side === "left" ? "left-6" : "right-6";

  return (
    <div
      className={`absolute bottom-28 ${posClass} select-none`}
      style={{ touchAction: "none" }}
    >
      <div
        ref={baseRef}
        className="relative flex items-center justify-center rounded-full border-2 border-white/20 bg-white/5 backdrop-blur-sm"
        style={{ width: RADIUS * 2, height: RADIUS * 2 }}
      >
        {/* Inner ring guide */}
        <div
          className="absolute rounded-full border border-white/10"
          style={{ width: RADIUS * 1.2, height: RADIUS * 1.2 }}
        />
        {/* Label */}
        <span className="absolute -top-6 left-0 right-0 text-center text-white/40 text-xs font-mono pointer-events-none">
          {label}
        </span>
        {/* Thumb */}
        <div
          ref={thumbRef}
          className="absolute rounded-full"
          style={{
            width: THUMB_RADIUS * 2,
            height: THUMB_RADIUS * 2,
            background: color,
            boxShadow: `0 0 12px ${color}80`,
            transition: "transform 0.05s ease-out",
            left: "50%",
            top: "50%",
            marginLeft: -THUMB_RADIUS,
            marginTop: -THUMB_RADIUS,
          }}
        />
        {/* Fire indicator ring for right joystick */}
        {side === "right" && (
          <div
            className="absolute rounded-full border-2 border-red-500/40 pointer-events-none"
            style={{
              width: RADIUS * 2 * FIRE_THRESHOLD * 2,
              height: RADIUS * 2 * FIRE_THRESHOLD * 2,
              left: "50%",
              top: "50%",
              transform: "translate(-50%, -50%)",
            }}
          />
        )}
      </div>
    </div>
  );
}

export default function Joystick({ joystickRef }: JoystickProps) {
  const handleMoveUpdate = useCallback((x: number, y: number) => {
    joystickRef.current.move = { x, y };
  }, [joystickRef]);

  const handleLookUpdate = useCallback((x: number, y: number, active: boolean) => {
    joystickRef.current.look = { x, y };
    const mag = Math.sqrt(x * x + y * y);
    joystickRef.current.firing = active && mag > FIRE_THRESHOLD;
  }, [joystickRef]);

  return (
    <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 20 }}>
      <div className="pointer-events-auto absolute bottom-0 left-0 w-1/2 h-60">
        <JoystickPad
          label="MOZGÁS"
          side="left"
          color="rgba(96, 165, 250, 0.7)"
          onUpdate={handleMoveUpdate}
        />
      </div>
      <div className="pointer-events-auto absolute bottom-0 right-0 w-1/2 h-60">
        <JoystickPad
          label="CÉL + LŐ"
          side="right"
          color="rgba(248, 113, 113, 0.7)"
          onUpdate={handleLookUpdate}
        />
      </div>
    </div>
  );
}
