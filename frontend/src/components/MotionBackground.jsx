import React, { useEffect, useState } from 'react';
import { motion, useMotionTemplate, useReducedMotion, useSpring } from 'framer-motion';

export default function MotionBackground({ variant = 'hero' }) {
  const prefersReduced = useReducedMotion();
  const isSubtle = variant === 'subtle';
  const [pulseBoost, setPulseBoost] = useState(false);

  // Smooth spring-driven 3D parallax & cursor spotlight
  const springCfg = { stiffness: 90, damping: 20, mass: 0.6 };
  const tiltX = useSpring(0, springCfg);
  const tiltY = useSpring(0, springCfg);
  const moveX = useSpring(0, springCfg);
  const moveY = useSpring(0, springCfg);
  const spotX = useSpring(50, { stiffness: 120, damping: 25 });
  const spotY = useSpring(45, { stiffness: 120, damping: 25 });
  const spotlightBg = useMotionTemplate`radial-gradient(520px circle at ${spotX}% ${spotY}%, rgba(20, 184, 166, 0.22), transparent 65%)`;

  useEffect(() => {
    if (prefersReduced) return;

    const handleMove = (e) => {
      const nx = e.clientX / window.innerWidth - 0.5; // -0.5 .. 0.5
      const ny = e.clientY / window.innerHeight - 0.5;
      tiltY.set(nx * 18);
      tiltX.set(-ny * 14);
      moveX.set(nx * 36);
      moveY.set(ny * 26);
      spotX.set((e.clientX / window.innerWidth) * 100);
      spotY.set((e.clientY / window.innerHeight) * 100);
    };

    const handleDown = () => {
      setPulseBoost(true);
      setTimeout(() => setPulseBoost(false), 450);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerdown', handleDown, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handleDown);
    };
  }, [prefersReduced, tiltX, tiltY, moveX, moveY, spotX, spotY]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Crisp Infinity Artwork Layer */}
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : {
                scale: [1.01, 1.05, 1.01],
              }
        }
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        className={`absolute inset-0 bg-cover bg-center bg-no-repeat ${
          isSubtle
            ? 'opacity-35 dark:opacity-55'
            : 'opacity-45 dark:opacity-80'
        }`}
        style={{
          backgroundImage: "url('/bg-infinity.jpg')",
        }}
      />

      {/* Balanced Scrim: keeps text readable while preserving Infinity glow */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/55 via-white/35 to-white/65 dark:from-[#070b16]/45 dark:via-[#070b16]/25 dark:to-[#070b16]/60" />

      {/* Interactive Cursor-Tracking Glow Spotlight */}
      {!prefersReduced && (
        <motion.div
          className="absolute inset-0"
          style={{
            background: spotlightBg,
            opacity: pulseBoost ? 1 : 0.75,
            transition: 'opacity 250ms ease',
          }}
        />
      )}

      {/* Interactive 3D Glowing Vector Infinity Symbol (∞) */}
      <div className="absolute inset-0 flex items-center justify-center perspective-1000">
        <motion.div
          style={
            prefersReduced
              ? undefined
              : {
                  rotateX: tiltX,
                  rotateY: tiltY,
                  x: moveX,
                  y: moveY,
                  transformStyle: 'preserve-3d',
                }
          }
          animate={
            prefersReduced
              ? undefined
              : {
                  scale: pulseBoost ? 1.07 : 1,
                }
          }
          transition={{ duration: 0.35 }}
          className={`w-[92vw] max-w-[820px] ${
            isSubtle ? 'opacity-45 dark:opacity-55' : 'opacity-80 dark:opacity-90'
          }`}
        >
          <svg
            viewBox="0 0 800 360"
            fill="none"
            className="w-full h-auto drop-shadow-[0_0_28px_rgba(20,184,166,0.45)]"
          >
            <defs>
              <linearGradient id="infinityGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#14b8a6" />
                <stop offset="50%" stopColor="#10b981" />
                <stop offset="100%" stopColor="#8b5cf6" />
              </linearGradient>
              <filter id="infinityGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="8" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Outer Soft Glow Loop */}
            <path
              d="M400 180 C340 80, 160 80, 160 180 C160 280, 340 280, 400 180 C460 80, 640 80, 640 180 C640 280, 460 280, 400 180 Z"
              stroke="url(#infinityGrad)"
              strokeWidth="10"
              strokeOpacity="0.28"
              filter="url(#infinityGlow)"
            />

            {/* Crisp Main Infinity Path */}
            <path
              d="M400 180 C340 80, 160 80, 160 180 C160 280, 340 280, 400 180 C460 80, 640 80, 640 180 C640 280, 460 280, 400 180 Z"
              stroke="url(#infinityGrad)"
              strokeWidth="4.5"
              strokeLinecap="round"
            />

            {/* Animated Traveling Energy Pulse */}
            {!prefersReduced && (
              <motion.path
                d="M400 180 C340 80, 160 80, 160 180 C160 280, 340 280, 400 180 C460 80, 640 80, 640 180 C640 280, 460 280, 400 180 Z"
                stroke="#ffffff"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray="110 1180"
                animate={{ strokeDashoffset: [0, -1290] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'linear' }}
                opacity="0.85"
              />
            )}
          </svg>
        </motion.div>
      </div>

      {/* Perspective 3D Grid Mesh */}
      <div
        className={`absolute inset-0 ${
          isSubtle ? 'opacity-[0.05] dark:opacity-[0.08]' : 'opacity-[0.08] dark:opacity-[0.14]'
        }`}
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(20, 184, 166, 0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(139, 92, 246, 0.28) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          maskImage: 'radial-gradient(ellipse 80% 70% at 50% 35%, #000 40%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 80% 70% at 50% 35%, #000 40%, transparent 100%)',
          transform: 'perspective(900px) rotateX(18deg) scale(1.15)',
          transformOrigin: '50% 20%',
        }}
      />
    </div>
  );
}
