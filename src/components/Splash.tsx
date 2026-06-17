import { useEffect, useState } from "react";
import { motion } from "motion/react";
import Logo from "./Logo";

interface SplashProps {
  onComplete: () => void;
}

export default function Splash({ onComplete }: SplashProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Fill loader progress bar smoothly
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 2.5;
      });
    }, 70);

    // Auto complete splash after progress fills
    const timeout = setTimeout(() => {
      onComplete();
    }, 3800);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      className="fixed inset-0 z-50 flex flex-col justify-between bg-primary p-8 text-secondary select-none"
      id="modeva-splash"
    >
      {/* Decorative High-Fashion Grid lines */}
      <div className="absolute inset-0 bg-[radial-gradient(#D4AF37_1px,transparent_1px)] [background-size:32px_32px] opacity-10 pointer-events-none" />
      
      {/* Header Accent */}
      <div className="flex justify-between items-center text-[10px] uppercase tracking-[0.25em] text-neutral-gray" id="splash-top">
        <span>GLOBAL COUTURE INTEL</span>
        <span>MVP v1.1.2</span>
      </div>

      {/* Centerpiece Branding */}
      <div className="flex flex-col items-center text-center space-y-6 max-w-sm mx-auto my-auto z-10" id="splash-center">
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="text-highlight"
        >
          <Logo size={96} glow={true} />
        </motion.div>

        <div className="space-y-3">
          <motion.h1 
            initial={{ letterSpacing: "0.2em", opacity: 0 }}
            animate={{ letterSpacing: "0.5em", opacity: 1 }}
            transition={{ duration: 1.4 }}
            className="font-serif text-5xl md:text-6xl tracking-[0.5em] font-light uppercase mr-[-0.5em]"
            id="splash-title"
          >
            MODEVA
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            transition={{ delay: 0.8, duration: 1 }}
            className="text-[10px] font-sans tracking-[0.3em] uppercase text-secondary/80"
          >
            SYSTEMIC STYLE EVOLUTION
          </motion.p>
        </div>

        {/* Tactile loader progress */}
        <div className="w-48 space-y-2 pt-4" id="splash-loader">
          <div className="h-[2px] bg-secondary/15 relative overflow-hidden rounded-full">
            <div 
              className="absolute h-full bg-highlight transition-all duration-75 ease-out"
              style={{ width: `${progress}%` }}
              id="splash-loader-bar"
            />
          </div>
          <div className="flex justify-between text-[8px] font-mono tracking-widest text-[#A0A0A0]" id="splash-status">
            <span>PREPARING MODELS</span>
            <span>{Math.round(progress)}%</span>
          </div>
        </div>
      </div>

      {/* Bottom control row */}
      <div className="flex justify-between items-center z-10" id="splash-bottom">
        <p className="font-mono text-[9px] text-neutral-gray tracking-wider">
          MULITILINGUAL NATURAL LANGUAGE READY
        </p>
        <button
          onClick={onComplete}
          className="text-[10px] font-bold text-highlight hover:text-secondary uppercase tracking-[0.2em] border border-highlight/10 px-5 py-2 hover:border-highlight/50 transition-all cursor-pointer relative"
          id="splash-skip-btn"
        >
          Skip Intro
        </button>
      </div>
    </motion.div>
  );
}
