"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { Volume2, VolumeX, FastForward, Sparkles, Film, ArrowRight } from "lucide-react";
import { LiquidEngine, EngineOptions } from "./liquid-sculpture-hero";

export interface TrioIntroProps {
  /** Callback fired when the intro animation finishes and homepage should be shown */
  onComplete?: () => void;
  /** Whether to bypass localStorage check and always display intro (default: false) */
  alwaysShowIntro?: boolean;
}

/**
 * Procedurally generates a pristine, high-resolution PNG data URL
 * representing the iconic TRIO CINEMAS luxury monogram and typography.
 * Using an in-memory canvas guarantees zero CORS friction and zero network delay.
 */
function generateTrioLogoCanvas(): string {
  if (typeof document === "undefined") return "";

  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 640;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return "";

  ctx.clearRect(0, 0, 1600, 640);

  // 1. Center Anamorphic Light Beam Flare (Warm 70mm Golden Projector Beam)
  const flareGrad = ctx.createLinearGradient(400, 220, 1200, 220);
  flareGrad.addColorStop(0, "rgba(184, 141, 94, 0)");
  flareGrad.addColorStop(0.32, "rgba(184, 141, 94, 0.5)");
  flareGrad.addColorStop(0.5, "rgba(255, 250, 238, 0.98)");
  flareGrad.addColorStop(0.68, "rgba(212, 196, 161, 0.5)");
  flareGrad.addColorStop(1, "rgba(184, 141, 94, 0)");
  ctx.fillStyle = flareGrad;
  ctx.fillRect(400, 219, 800, 3);

  // Core apex radial glow (Warm Tungsten / Amber projector lens flare)
  const radialApex = ctx.createRadialGradient(800, 220, 0, 800, 220, 120);
  radialApex.addColorStop(0, "rgba(255, 250, 238, 0.85)");
  radialApex.addColorStop(0.25, "rgba(216, 183, 142, 0.5)");
  radialApex.addColorStop(0.55, "rgba(184, 141, 94, 0.22)");
  radialApex.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = radialApex;
  ctx.beginPath();
  ctx.arc(800, 220, 120, 0, Math.PI * 2);
  ctx.fill();

  // 2. Gradients for Monogram Sculptures (Symmetrical Brushed Bronze & Platinum Champagne)
  const leftArcGrad = ctx.createLinearGradient(520, 220, 800, 160);
  leftArcGrad.addColorStop(0, "#B88D5E");
  leftArcGrad.addColorStop(0.35, "#CFA675");
  leftArcGrad.addColorStop(0.7, "#E8DEC8");
  leftArcGrad.addColorStop(1, "#FFF5DC");

  const rightArcGrad = ctx.createLinearGradient(800, 160, 1080, 220);
  rightArcGrad.addColorStop(0, "#FFF5DC");
  rightArcGrad.addColorStop(0.3, "#E8DEC8");
  rightArcGrad.addColorStop(0.65, "#CFA675");
  rightArcGrad.addColorStop(1, "#B88D5E");

  const warmBronzeBeam = ctx.createLinearGradient(800, 120, 800, 380);
  warmBronzeBeam.addColorStop(0, "#FFF8E7");
  warmBronzeBeam.addColorStop(0.25, "#E8CF9B");
  warmBronzeBeam.addColorStop(0.6, "#B88D5E");
  warmBronzeBeam.addColorStop(1, "#704818");

  ctx.save();
  ctx.translate(0, 20);

  // Left Sweeping Film Arc Ribbon
  ctx.beginPath();
  ctx.moveTo(520, 310);
  ctx.bezierCurveTo(530, 220, 590, 140, 700, 120);
  ctx.bezierCurveTo(760, 110, 790, 140, 800, 170);
  ctx.bezierCurveTo(770, 150, 720, 145, 670, 165);
  ctx.bezierCurveTo(610, 190, 565, 240, 555, 310);
  ctx.closePath();
  ctx.fillStyle = leftArcGrad;
  ctx.fill();

  // Left Arc Rim Highlight
  ctx.beginPath();
  ctx.moveTo(535, 290);
  ctx.bezierCurveTo(545, 225, 595, 155, 690, 135);
  ctx.bezierCurveTo(740, 125, 780, 145, 795, 165);
  ctx.strokeStyle = "#FFF8EA";
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Right Sweeping Film Arc Ribbon
  ctx.beginPath();
  ctx.moveTo(1080, 310);
  ctx.bezierCurveTo(1070, 220, 1010, 140, 900, 120);
  ctx.bezierCurveTo(840, 110, 810, 140, 800, 170);
  ctx.bezierCurveTo(830, 150, 880, 145, 930, 165);
  ctx.bezierCurveTo(990, 190, 1035, 240, 1045, 310);
  ctx.closePath();
  ctx.fillStyle = rightArcGrad;
  ctx.fill();

  // Right Arc Rim Highlight
  ctx.beginPath();
  ctx.moveTo(1065, 290);
  ctx.bezierCurveTo(1055, 225, 1005, 155, 910, 135);
  ctx.bezierCurveTo(860, 125, 820, 145, 805, 165);
  ctx.strokeStyle = "#FFF8EA";
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Center Monolith / Vertical Keystone
  ctx.beginPath();
  ctx.moveTo(775, 130);
  ctx.lineTo(825, 130);
  ctx.lineTo(820, 290);
  ctx.bezierCurveTo(820, 335, 805, 355, 800, 360);
  ctx.bezierCurveTo(795, 355, 780, 335, 780, 290);
  ctx.closePath();
  ctx.fillStyle = warmBronzeBeam;
  ctx.fill();

  // Center Prismatic Aperture Diamond
  ctx.beginPath();
  ctx.moveTo(800, 150);
  ctx.lineTo(835, 195);
  ctx.lineTo(800, 240);
  ctx.lineTo(765, 195);
  ctx.closePath();
  ctx.fillStyle = "#FFFDF7";
  ctx.shadowColor = "rgba(216, 183, 142, 1.0)";
  ctx.shadowBlur = 22;
  ctx.fill();
  ctx.shadowBlur = 0;

  // Stardust Particles on Outer Arcs
  const dots = [
    { x: 590, y: 170, r: 4 },
    { x: 630, y: 145, r: 4.5 },
    { x: 680, y: 130, r: 5 },
    { x: 920, y: 130, r: 5 },
    { x: 970, y: 145, r: 4.5 },
    { x: 1010, y: 170, r: 4 },
  ];
  ctx.fillStyle = "#FFF6D8";
  for (const d of dots) {
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // 3. Luxury Cinema Typography
  const textGrad = ctx.createLinearGradient(800, 390, 800, 490);
  textGrad.addColorStop(0, "#FFFFFF");
  textGrad.addColorStop(0.28, "#FAF4E8");
  textGrad.addColorStop(0.65, "#E8DEC8");
  textGrad.addColorStop(0.88, "#D8B78E");
  textGrad.addColorStop(1, "#B88D5E");

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // "T R I O" Display Text
  ctx.font = "900 96px 'Cinzel', 'Manrope', serif, sans-serif";
  ctx.letterSpacing = "0.32em";
  ctx.fillStyle = textGrad;
  ctx.fillText("T R I O", 800, 435);

  // "C I N E M A S" Subtitle
  ctx.font = "700 24px 'Manrope', -apple-system, sans-serif";
  ctx.letterSpacing = "0.75em";
  ctx.fillStyle = "#D4C4A1";
  ctx.fillText("C  I  N  E  M  A  S", 800, 508);

  return canvas.toDataURL("image/png");
}

export default function TrioIntro({
  onComplete,
  alwaysShowIntro = false,
}: TrioIntroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<LiquidEngine | null>(null);

  // Intro flow states: starts with scatter, assembles, crystallizes, then STAYS interactive indefinitely!
  const [phase, setPhase] = useState<
    "scatter" | "assemble" | "crystallize" | "interactive" | "dissolve" | "done"
  >("scatter");
  const [isMuted, setIsMuted] = useState(true);
  const [audioPlayed, setAudioPlayed] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);

  const completeIntro = useCallback(() => {
    try {
      localStorage.setItem("trio_intro_seen", "true");
      sessionStorage.setItem("trio_intro_seen", "true");
    } catch {
      // ignore storage limitations
    }
    setPhase("done");
    if (onComplete) onComplete();
  }, [onComplete]);

  // Handle Enter / Exit to Homepage
  const handleEnter = useCallback(() => {
    setPhase("dissolve");
    setTimeout(completeIntro, 500);
  }, [completeIntro]);

  // Keyboard shortcut (Escape or Enter to enter website)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter") {
        handleEnter();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleEnter]);

  // Synthesize Cinematic Ambient Audio via Web Audio API
  const playCinematicSound = useCallback(() => {
    try {
      if (!audioContextRef.current) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        audioContextRef.current = new AudioCtx();
      }
      const ctx = audioContextRef.current;
      if (ctx.state === "suspended") {
        ctx.resume();
      }

      const now = ctx.currentTime;

      // 1. Deep Sub-Bass Theater Drone (Dolby Atmos feel)
      const subOsc = ctx.createOscillator();
      const subGain = ctx.createGain();
      subOsc.type = "sine";
      subOsc.frequency.setValueAtTime(38, now);
      subOsc.frequency.exponentialRampToValueAtTime(55, now + 2.5);
      subOsc.frequency.exponentialRampToValueAtTime(36, now + 5.0);

      subGain.gain.setValueAtTime(0.001, now);
      subGain.gain.exponentialRampToValueAtTime(0.28, now + 1.2);
      subGain.gain.exponentialRampToValueAtTime(0.22, now + 3.0);

      subOsc.connect(subGain);
      subGain.connect(ctx.destination);
      subOsc.start(now);

      // 2. Crystal Chime on Logo Crystallization (~2.6s)
      const chimeTime = now + 2.4;
      const chimeOsc = ctx.createOscillator();
      const chimeGain = ctx.createGain();
      chimeOsc.type = "triangle";
      chimeOsc.frequency.setValueAtTime(1046.5, chimeTime); // C6 note
      chimeOsc.frequency.exponentialRampToValueAtTime(2093, chimeTime + 0.15); // C7 chime sweep

      chimeGain.gain.setValueAtTime(0.001, chimeTime);
      chimeGain.gain.linearRampToValueAtTime(0.18, chimeTime + 0.08);
      chimeGain.gain.exponentialRampToValueAtTime(0.001, chimeTime + 1.4);

      chimeOsc.connect(chimeGain);
      chimeGain.connect(ctx.destination);
      chimeOsc.start(chimeTime);
      chimeOsc.stop(chimeTime + 1.5);
    } catch {
      // Audio playback restrictions fallback gracefully
    }
  }, []);

  const toggleAudio = () => {
    setIsMuted((prev) => {
      const next = !prev;
      if (!next && !audioPlayed) {
        setAudioPlayed(true);
        playCinematicSound();
      }
      return next;
    });
  };

  // Main Intro Sequence Lifecycle & WebGL Engine Initialization
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const canvas = document.createElement("canvas");
    canvas.className = "trio-intro-canvas";
    canvas.style.position = "absolute";
    canvas.style.inset = "0";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    canvas.style.zIndex = "1";
    canvas.style.pointerEvents = "auto";
    container.appendChild(canvas);

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reducedMotion = mq.matches;

    const opts: EngineOptions = {
      interactive: true,
      strength: 1.35,        // extra punchy reaction to cursor
      radius: 280,           // generous disturbance radius
      density: 1.3,          // rich 100k GPU particle cloud
      dotSize: 1.1,          // glowing particle heads
      spread: 1.3,           // fluid liquid waves
      turbulence: 1.45,      // fluid curl noise swirls
      liquid: 1.4,           // sculpture turns completely fluid under cursor
      streaks: true,         // liquid streak capsules
      restStyle: "image",
      returnSpeed: 1.15,     // elastic snap-back
      ambient: true,
      ambientIntensity: 0.85,
      speed: 1.25,
      intro: true,
      reducedMotion,
      bg: [0, 0, 0], // #000000 pure cinema black
      imgBg: [0, 0, 0],
    };

    let engine: LiquidEngine | null = null;
    try {
      engine = new LiquidEngine(canvas, opts, () => {
        // Fallback if WebGL fails
      });
      engineRef.current = engine;
    } catch {
      // WebGL unavailable fallback
    }

    // Generate high-resolution luxury logo data
    const logoDataUrl = generateTrioLogoCanvas();
    const logoImg = new Image();
    logoImg.crossOrigin = "anonymous";
    logoImg.onload = () => {
      if (!container || !engine) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      const rect = {
        x: (w - Math.min(w * 0.9, 1300)) / 2,
        y: (h - Math.min(w * 0.9, 1300) / 2.5) / 2 - 35,
        w: Math.min(w * 0.9, 1300),
        h: Math.min(w * 0.9, 1300) / 2.5,
      };
      engine.resize(w, h, rect);
      engine.setImage(logoImg);
      engine.startIntro();
    };
    logoImg.src = logoDataUrl;

    // Window resize observer
    const handleResize = () => {
      if (!container || !engine) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      const rect = {
        x: (w - Math.min(w * 0.9, 1300)) / 2,
        y: (h - Math.min(w * 0.9, 1300) / 2.5) / 2 - 35,
        w: Math.min(w * 0.9, 1300),
        h: Math.min(w * 0.9, 1300) / 2.5,
      };
      engine.resize(w, h, rect);
    };
    window.addEventListener("resize", handleResize);

    // Interactive pointer for liquid ripples on the assembled logo
    const pos = (e: PointerEvent) => {
      const b = container.getBoundingClientRect();
      return [e.clientX - b.left, e.clientY - b.top] as const;
    };
    const onMove = (e: PointerEvent) => {
      const [x, y] = pos(e);
      engine?.pointer("move", x, y, e.pointerType === "touch");
    };
    const onDown = (e: PointerEvent) => {
      const [x, y] = pos(e);
      engine?.pointer("down", x, y, e.pointerType === "touch");
    };
    const onUp = (e: PointerEvent) => {
      const [x, y] = pos(e);
      engine?.pointer("up", x, y, e.pointerType === "touch");
    };
    const onLeave = (e: PointerEvent) => {
      const [x, y] = pos(e);
      engine?.pointer("leave", x, y, e.pointerType === "touch");
    };

    container.addEventListener("pointermove", onMove, { passive: true });
    container.addEventListener("pointerdown", onDown, { passive: true });
    container.addEventListener("pointerup", onUp, { passive: true });
    container.addEventListener("pointercancel", onUp, { passive: true });
    container.addEventListener("pointerleave", onLeave, { passive: true });

    // Progress and phase timeline (NO time limit: locks in as interactive playground!)
    const startTime = performance.now();
    let animFrame = 0;

    const updateTimeline = () => {
      const elapsed = performance.now() - startTime;

      if (elapsed > 1000 && elapsed <= 2400) {
        setPhase("assemble");
      } else if (elapsed > 2400 && elapsed <= 3200) {
        setPhase("crystallize");
      } else if (elapsed > 3200) {
        setPhase("interactive"); // Stays in interactive mode indefinitely!
      }

      animFrame = requestAnimationFrame(updateTimeline);
    };

    animFrame = requestAnimationFrame(updateTimeline);

    return () => {
      cancelAnimationFrame(animFrame);
      window.removeEventListener("resize", handleResize);
      container.removeEventListener("pointermove", onMove);
      container.removeEventListener("pointerdown", onDown);
      container.removeEventListener("pointerup", onUp);
      container.removeEventListener("pointercancel", onUp);
      container.removeEventListener("pointerleave", onLeave);
      engine?.destroy();
      canvas.remove();
      if (audioContextRef.current) {
        try {
          audioContextRef.current.close();
        } catch {
          // ignore
        }
      }
    };
  }, [alwaysShowIntro]);

  if (phase === "done") {
    return null;
  }

  const isDissolving = phase === "dissolve";
  const showContent = phase === "crystallize" || phase === "interactive" || phase === "dissolve";

  return (
    <div
      ref={containerRef}
      className={`trio-cinemas-intro-root ${isDissolving ? "dissolving" : ""}`}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 99999,
        backgroundColor: "#000000",
        color: "#F6F7FA",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Manrope', -apple-system, BlinkMacSystemFont, sans-serif",
        userSelect: "none",
        cursor: "crosshair",
        transition: "opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1)",
        opacity: isDissolving ? 0 : 1,
      }}
    >
      <style>{`
        @keyframes trio-tagline-slide {
          0% { opacity: 0; transform: translateY(18px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes trio-btn-glow {
          0%, 100% {
            box-shadow: 0 4px 24px rgba(184, 141, 94, 0.5), 0 0 14px rgba(184, 141, 94, 0.28);
          }
          50% {
            box-shadow: 0 6px 36px rgba(216, 183, 142, 0.72), 0 0 28px rgba(184, 141, 94, 0.48);
          }
        }
        .trio-cinematic-backdrop {
          position: absolute;
          inset: 0;
          pointer-events: none;
          background: radial-gradient(circle at 50% 46%, rgba(184, 141, 94, 0.2) 0%, rgba(212, 196, 161, 0.08) 32%, rgba(24, 24, 24, 0.45) 58%, #000000 82%);
          z-index: 0;
        }
        .trio-giant-backdrop-text {
          position: absolute;
          top: 45%;
          left: 50%;
          transform: translate(-50%, -50%);
          font-family: 'Cinzel', serif;
          font-size: clamp(90px, 18vw, 240px);
          font-weight: 900;
          letter-spacing: 0.18em;
          color: rgba(216, 183, 142, 0.045);
          pointer-events: none;
          white-space: nowrap;
          z-index: 0;
        }
        .trio-tagline-container {
          position: absolute;
          bottom: clamp(24px, 6vh, 60px);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          z-index: 10;
          text-align: center;
          pointer-events: none;
        }
        .trio-tagline-text {
          font-family: 'Manrope', -apple-system, sans-serif;
          font-size: clamp(16px, 2.2vw, 24px);
          font-weight: 700;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: #F6F7FA;
          text-shadow: 0 0 24px rgba(184, 141, 94, 0.65), 0 2px 4px rgba(0, 0, 0, 0.9);
          animation: trio-tagline-slide 0.85s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .trio-badges-row {
          display: flex;
          align-items: center;
          gap: clamp(10px, 2vw, 20px);
          font-size: clamp(10px, 1.1vw, 12px);
          letter-spacing: 0.18em;
          color: #9499B0;
          text-transform: uppercase;
          font-weight: 600;
          opacity: 0.9;
          animation: trio-tagline-slide 1.1s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .trio-badge-pill {
          padding: 4px 12px;
          border-radius: 999px;
          border: 1px solid rgba(216, 183, 142, 0.32);
          background: rgba(24, 24, 24, 0.72);
          backdrop-filter: blur(8px);
          color: #E8DEC8;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .trio-cursor-hint {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 11px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #D4C4A1;
          opacity: 0.85;
          margin-top: 4px;
          pointer-events: none;
        }
        .trio-enter-cinema-btn {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          height: 48px;
          padding: 0 28px;
          border-radius: 999px;
          background: linear-gradient(135deg, #B88D5E 0%, #D8B78E 48%, #9E7445 100%);
          color: #000000;
          border: 1px solid rgba(255, 248, 230, 0.65);
          font-size: 14.5px;
          font-weight: 700;
          letter-spacing: 0.05em;
          cursor: pointer;
          animation: trio-btn-glow 3s ease-in-out infinite;
          transition: transform 0.25s cubic-bezier(0.2, 0.7, 0.2, 1), box-shadow 0.25s ease;
          pointer-events: auto;
          margin-top: 6px;
        }
        .trio-enter-cinema-btn:hover {
          transform: translateY(-2px) scale(1.02);
          box-shadow: 0 8px 36px rgba(216, 183, 142, 0.85), 0 0 30px rgba(184, 141, 94, 0.65);
        }
        .trio-enter-cinema-btn svg {
          transition: transform 0.25s ease;
        }
        .trio-enter-cinema-btn:hover svg {
          transform: translateX(3px);
        }
        .trio-controls-bar {
          position: absolute;
          top: 24px;
          width: 100%;
          padding: 0 clamp(20px, 4vw, 48px);
          display: flex;
          justifyContent: space-between;
          align-items: center;
          z-index: 20;
          box-sizing: border-box;
        }
        .trio-control-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          border-radius: 999px;
          background: rgba(24, 24, 24, 0.75);
          border: 1px solid rgba(255, 255, 255, 0.12);
          color: #F6F7FA;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          backdrop-filter: blur(12px);
          transition: all 0.25s ease;
        }
        .trio-control-btn:hover {
          background: rgba(184, 141, 94, 0.2);
          border-color: #B88D5E;
          color: #E8DEC8;
          transform: translateY(-1px);
        }
      `}</style>

      {/* Atmospheric Ambient Lighting & Architectural Backdrop */}
      <div className="trio-cinematic-backdrop" />
      <div className="trio-giant-backdrop-text">TRIO</div>

      {/* Top Bar with Studio Identifier, Audio Toggle & Direct Enter */}
      <div className="trio-controls-bar">
        <div style={{ display: "flex", alignItems: "center", gap: "8px", opacity: 0.85 }}>
          <Film size={16} color="#B88D5E" />
          <span style={{ fontSize: "11px", letterSpacing: "0.22em", textTransform: "uppercase", fontWeight: 700, color: "#E8DEC8" }}>
            Trio Cinemas Studio Opening
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <button
            type="button"
            onClick={toggleAudio}
            className="trio-control-btn"
            aria-label={isMuted ? "Unmute cinematic audio" : "Mute audio"}
          >
            {isMuted ? <VolumeX size={15} color="#9499B0" /> : <Volume2 size={15} color="#D4C4A1" />}
            <span>{isMuted ? "Sound: Off" : "Sound: On"}</span>
          </button>

          <button
            type="button"
            onClick={handleEnter}
            className="trio-control-btn"
            title="Enter Trio Cinemas Website [Esc]"
          >
            <span>Enter Website</span>
            <FastForward size={14} color="#D4C4A1" />
          </button>
        </div>
      </div>

      {/* Tagline, Badges & Interactive Enter Controls */}
      {showContent && (
        <div className="trio-tagline-container">
          <div className="trio-tagline-text">
            Experience Cinema Like Never Before
          </div>
          <div className="trio-badges-row">
            <span className="trio-badge-pill">
              <Sparkles size={11} color="#B88D5E" /> IMAX with Laser
            </span>
            <span className="trio-badge-pill">Dolby Atmos</span>
            <span className="trio-badge-pill">Luxury Recliners</span>
          </div>

          <div className="trio-cursor-hint">
            <Sparkles size={11} color="#D4C4A1" />
            <span>Move cursor across sculpture to turn into liquid particles</span>
          </div>

          <button
            type="button"
            onClick={handleEnter}
            className="trio-enter-cinema-btn"
          >
            <span>Enter Trio Cinemas</span>
            <ArrowRight size={16} color="#000000" strokeWidth={2.4} />
          </button>
        </div>
      )}
    </div>
  );
}
