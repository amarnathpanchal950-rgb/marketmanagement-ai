import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export default function MotionBackground({ variant = 'hero' }) {
  const prefersReduced = useReducedMotion();
  const isSubtle = variant === 'subtle';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Aesthetic Infinity 3D Light Backdrop */}
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : {
                scale: [1.02, 1.07, 1.02],
                opacity: isSubtle ? [0.14, 0.19, 0.14] : [0.24, 0.32, 0.24],
              }
        }
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
        className={`absolute inset-0 bg-cover bg-center bg-no-repeat ${
          isSubtle ? 'opacity-[0.15] blur-[2px]' : 'opacity-[0.26] blur-[1px]'
        }`}
        style={{
          backgroundImage: "url('/bg-infinity.jpg')",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-50/85 via-slate-50/75 to-slate-50/90 dark:from-[#070b16]/80 dark:via-[#070b16]/70 dark:to-[#070b16]/90" />

      {/* Perspective 3D Grid Mesh */}
      <div
        className={`absolute inset-0 ${
          isSubtle ? 'opacity-[0.06] dark:opacity-[0.09]' : 'opacity-[0.10] dark:opacity-[0.16]'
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

      {/* Aurora Orb 1 (Teal) */}
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : {
                x: [0, 50, -20, 0],
                y: [0, -35, 25, 0],
                scale: [1, 1.12, 0.96, 1],
              }
        }
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        className={`absolute -top-28 left-[12%] rounded-full bg-teal-500/25 blur-3xl ${
          isSubtle ? 'h-72 w-72 opacity-50' : 'h-96 w-96'
        }`}
      />

      {/* Aurora Orb 2 (Violet) */}
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : {
                x: [0, -45, 25, 0],
                y: [0, 40, -20, 0],
                scale: [1, 0.92, 1.1, 1],
              }
        }
        transition={{ duration: 17, repeat: Infinity, ease: 'easeInOut' }}
        className={`absolute top-[25%] right-[10%] rounded-full bg-violet-500/25 blur-3xl ${
          isSubtle ? 'h-80 w-80 opacity-45' : 'h-[26rem] w-[26rem]'
        }`}
      />

      {/* Aurora Orb 3 (Emerald) */}
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : {
                x: [0, 35, -30, 0],
                y: [0, -25, 30, 0],
              }
        }
        transition={{ duration: 19, repeat: Infinity, ease: 'easeInOut' }}
        className={`absolute -bottom-24 left-[38%] rounded-full bg-emerald-500/20 blur-3xl ${
          isSubtle ? 'h-64 w-64 opacity-40' : 'h-80 w-80'
        }`}
      />

      {/* Floating 3D Geometric Rings (Hero & Auth only) */}
      {!isSubtle && (
        <>
          <motion.div
            animate={
              prefersReduced
                ? undefined
                : {
                    rotateZ: [0, 360],
                    rotateX: [55, 65, 55],
                    y: [0, -18, 0],
                  }
            }
            transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
            className="hidden md:block absolute top-28 right-[14%] h-40 w-40 rounded-full border border-teal-400/25 shadow-[0_0_30px_rgba(20,184,166,0.12)]"
            style={{ transformStyle: 'preserve-3d' }}
          />
          <motion.div
            animate={
              prefersReduced
                ? undefined
                : {
                    rotateZ: [360, 0],
                    rotateY: [45, 60, 45],
                    y: [0, 20, 0],
                  }
            }
            transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
            className="hidden md:block absolute bottom-28 left-[10%] h-32 w-32 rounded-3xl border border-violet-400/25 shadow-[0_0_30px_rgba(139,92,246,0.12)]"
            style={{ transformStyle: 'preserve-3d' }}
          />
        </>
      )}
    </div>
  );
}
