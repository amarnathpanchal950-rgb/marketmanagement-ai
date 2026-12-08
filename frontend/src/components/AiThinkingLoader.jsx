import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

export default function AiThinkingLoader({
  message = 'AI is thinking… crafting friendly ideas for your business',
  cards = 3,
}) {
  return (
    <div role="status" aria-live="polite" className="space-y-5">
      <div className="glass-card flex items-center gap-4 p-5 border-teal-500/30">
        <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
          <motion.div
            animate={{ scale: [1, 1.25, 1], opacity: [0.6, 0.25, 0.6] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-0 rounded-full bg-gradient-to-tr from-teal-400 via-emerald-400 to-violet-500 blur-md"
          />
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
            className="relative flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-tr from-teal-500 to-violet-500 text-white shadow-lg"
          >
            <Sparkles className="h-5 w-5" />
          </motion.div>
        </div>
        <div>
          <p className="font-heading text-base font-semibold text-slate-900 dark:text-white">
            {message}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Zero jargon, tailored to your shop and local customers…
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: cards }).map((_, idx) => (
          <div key={idx} className="glass-card p-5 space-y-3">
            <div className="h-5 w-2/3 rounded-lg skeleton-shimmer" />
            <div className="h-3.5 w-full rounded-lg skeleton-shimmer" />
            <div className="h-3.5 w-5/6 rounded-lg skeleton-shimmer" />
            <div className="h-3.5 w-4/6 rounded-lg skeleton-shimmer" />
            <div className="pt-2 flex gap-2">
              <div className="h-8 w-20 rounded-xl skeleton-shimmer" />
              <div className="h-8 w-20 rounded-xl skeleton-shimmer" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
