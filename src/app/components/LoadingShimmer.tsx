import { motion } from "motion/react";

export function LoadingShimmer() {
  return (
    <div className="space-y-3">
      <ShimmerBar width="100%" />
      <ShimmerBar width="80%" />
      <ShimmerBar width="60%" />
    </div>
  );
}

interface ShimmerBarProps {
  width: string;
}

function ShimmerBar({ width }: ShimmerBarProps) {
  return (
    <div
      className="h-4 rounded-lg bg-gradient-to-r from-zinc-200 via-zinc-300 to-zinc-200 dark:from-zinc-800 dark:via-zinc-700 dark:to-zinc-800 overflow-hidden"
      style={{ width }}
    >
      <motion.div
        className="h-full w-full bg-gradient-to-r from-transparent via-white/30 to-transparent"
        animate={{
          x: ["-100%", "200%"],
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: "linear",
        }}
      />
    </div>
  );
}

export function ProgressBar({ progress }: { progress: number }) {
  return (
    <div className="w-full h-1 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
      <motion.div
        className="h-full bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 shadow-lg shadow-indigo-500/50"
        initial={{ width: 0 }}
        animate={{ width: `${progress}%` }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      />
    </div>
  );
}
