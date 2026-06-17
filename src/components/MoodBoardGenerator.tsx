import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, 
  ArrowLeft, 
  Check, 
  RotateCcw, 
  Layers, 
  Palette, 
  Camera, 
  Grid,
  Info,
  FolderHeart,
  Share2
} from "lucide-react";
import { MoodBoard } from "../types";

interface MoodBoardGeneratorProps {
  onBack: () => void;
  onSaveMoodBoard: (board: MoodBoard) => void;
  savedMoodBoards: MoodBoard[];
  currentLanguage: string;
}

const PRESETS = [
  "Aura of Terracotta & Damp Clay",
  "Cyberpunk Hanfu Adaptations",
  "Gilded Age Industrialism",
  "Nordic Forest Minimal",
  "Sicilian Lemon Orchard & Linen Dusk"
];

export default function MoodBoardGenerator({ onBack, onSaveMoodBoard, savedMoodBoards }: MoodBoardGeneratorProps) {
  const [prompt, setPrompt] = useState("");
  const [stylePreference, setStylePreference] = useState("Vogue Avant-Garde");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [moodBoard, setMoodBoard] = useState<MoodBoard | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // AI Visual board state
  const [boardImage, setBoardImage] = useState<string>("");
  const [boardImageLoading, setBoardImageLoading] = useState(false);
  const [boardImageError, setBoardImageError] = useState("");

  const handleGenerateBoardImage = async (board: MoodBoard) => {
    setBoardImageLoading(true);
    setBoardImageError("");
    try {
      const promptText = `Fashion Moodboard concept: "${board.title}". Aesthetic atmosphere: ${board.conceptStatement}. Recommended color palette shades: ${board.colorPalette.name}. Key fabric styling: ${board.fabrics.map(f => f.name).join(", ")}`;
      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: promptText,
          aspectRatio: "16:9"
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to generate visual theme");
      }

      const data = await response.json();
      setBoardImage(data.imageUrl);
    } catch (err: any) {
      console.error(err);
      const query = encodeURIComponent(board.title || "fashion atmosphere");
      setBoardImage(`https://picsum.photos/seed/${query}/800/450`);
      setBoardImageError("Using template layout style");
    } finally {
      setBoardImageLoading(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) {
      setError("Please suggest a theme prompt first.");
      return;
    }

    setLoading(true);
    setError(null);
    setMoodBoard(null);
    setSavedSuccess(false);
    setBoardImage("");
    setBoardImageError("");
    setBoardImageLoading(false);

    try {
      const response = await fetch("/api/moodboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, stylePreference })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to organize mood board");
      }

      const data = await response.json();
      setMoodBoard(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An issue occurred while organizing mood boards.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (!moodBoard) return;
    onSaveMoodBoard(moodBoard);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto px-4" id="mood-board-generator">
      {/* Navigation header bar */}
      <div className="flex items-center justify-between border-b border-primary/10 pb-4 mb-6">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-xs text-primary/70 hover:text-primary uppercase tracking-[0.2em] font-bold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Exit Generator</span>
        </button>
        <span className="font-serif text-lg italic text-[#D4AF37]">Tactile Board Studio</span>
      </div>

      <AnimatePresence mode="wait">
        {!loading && !moodBoard && (
          <motion.div 
            key="input-form"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 md:grid-cols-12 gap-8"
          >
            {/* Guide left */}
            <div className="md:col-span-4 space-y-6">
              <div className="space-y-2">
                <span className="text-[10px] font-mono tracking-widest text-[#7C5CFF] uppercase block">Studio Channel 02</span>
                <h3 className="font-serif text-3xl font-light text-primary">Tactile Mood Architect</h3>
                <p className="text-xs text-neutral-gray leading-relaxed font-light">
                  Input abstract themes, textures, cinematic coordinates, or atmospheres in any language. Our digital atelier compiles high-fashion color palette hexes, fabric weaves, tactile previews, and styling summaries mapped like a physical textile layout board.
                </p>
              </div>

              {/* Theme chips */}
              <div className="bg-[#FAF8F5] border border-primary/10 p-5 space-y-4">
                <span className="text-[9px] uppercase tracking-widest text-neutral-gray font-mono block border-b border-primary/5 pb-2">Vogue Curator Presets</span>
                <div className="flex flex-wrap gap-2">
                  {PRESETS.map((p, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setPrompt(p)}
                      className="text-[11px] px-3 py-1.5 bg-white hover:bg-primary/5 border border-primary/5 transition-all text-primary rounded-none cursor-pointer"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Input card right */}
            <form onSubmit={handleGenerate} className="md:col-span-8 bg-white border border-primary/10 p-6 md:p-10 space-y-6">
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest font-bold text-primary block">
                  01. Theme / Concept Atmosphere
                </label>
                <input
                  type="text"
                  required
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g. Kyoto Cherry Blossom at dusk, warm raw copper, or industrial leather minimalism"
                  className="w-full bg-[#FAF8F5] border border-primary/10 px-4 py-3 text-sm text-primary"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest font-bold text-primary block">
                  02. Aesthetic Vision Angle
                </label>
                <select
                  value={stylePreference}
                  onChange={(e) => setStylePreference(e.target.value)}
                  className="w-full bg-[#FAF8F5] border border-primary/10 px-4 py-3 text-xs text-primary outline-none rounded-none"
                >
                  <option value="High-Couture Minimalist">High-Couture Minimalist (Inter / Vogue style)</option>
                  <option value="Kinfolk Organic Warmth">Kinfolk Organic Warmth (Beiges, brushed linen)</option>
                  <option value="Cyberpunk Avant-Garde">Cyberpunk Avant-Garde (Tonal black, chrome hardware)</option>
                  <option value="Heritage Traditional Adaptation">Heritage Traditional Adaptation (Rich colors, weaves)</option>
                  <option value="Artisanal Brutalist">Artisanal Brutalist (High contrasts, raw wool, dark stones)</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-primary text-secondary hover:bg-accent duration-300 py-4 font-bold text-xs uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 rounded-none cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                <span>Initialize Board Synthesis</span>
              </button>
            </form>
          </motion.div>
        )}

        {/* LOADING LOOPS */}
        {loading && (
          <motion.div 
            key="loader"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-20 text-center space-y-6 max-w-sm mx-auto"
          >
            <div className="relative w-16 h-16 flex items-center justify-center">
              <div className="absolute inset-0 border-2 border-primary/10 rounded-full" />
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}
                className="absolute inset-0 border-2 border-t-highlight rounded-full"
              />
              <Grid className="w-5 h-5 text-accent animate-pulse" />
            </div>
            <div className="space-y-2">
              <h3 className="font-serif text-xl font-light">Compiling Visio-Textual Aesthetics</h3>
              <p className="text-xs text-neutral-gray leading-relaxed font-light">
                Our design model is picking harmonized palette hexes, describing textile weave touch-points, and writing Vogue stylist recommendations for <span className="text-accent">"{prompt}"</span>.
              </p>
            </div>
          </motion.div>
        )}

        {/* ERROR SCREEN */}
        {error && (
          <motion.div 
            key="error"
            className="bg-white border border-primary/10 p-8 max-w-md mx-auto text-center space-y-4"
          >
            <p className="text-xs text-neutral-gray">{error}</p>
            <button
              onClick={() => { setError(null); }}
              className="px-6 py-2 bg-primary text-secondary text-xs uppercase tracking-wider rounded-none cursor-pointer"
            >
              Retry
            </button>
          </motion.div>
        )}

        {/* BEAUTIFUL MOOD BOARD GRID REPORT */}
        {!loading && !error && moodBoard && (
          <motion.div
            key="moodboard-display"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-8"
            id="vogue-board-grid"
          >
            {/* Board Header panel */}
            <div className="bg-[#FAF8F5] border border-primary/10 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <span className="text-[8px] font-mono tracking-widest text-[#7C5CFF] uppercase block">Modeva Vision Collection</span>
                <h3 className="font-serif text-3xl font-light text-primary italic">&quot;{moodBoard.title}&quot;</h3>
                <p className="text-xs text-neutral-gray mt-1 max-w-xl font-light leading-relaxed">
                  {moodBoard.conceptStatement}
                </p>
              </div>

              <div className="flex gap-2 w-full md:w-auto self-end md:self-auto">
                <button
                  onClick={() => { setMoodBoard(null); setError(null); }}
                  className="flex-1 md:flex-none border border-primary/10 bg-white hover:bg-[#FAF8F5] text-xs font-bold uppercase tracking-widest py-3 px-5 rounded-none cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 text-neutral-gray" />
                </button>
                <button
                  onClick={handleSave}
                  className="flex-1 md:flex-none bg-primary text-secondary hover:bg-[#7C5CFF] text-xs font-bold uppercase tracking-widest py-3 px-5 inline-flex items-center justify-center gap-1.5 rounded-none cursor-pointer"
                >
                  <Check className="w-4 h-4 text-[#D4AF37]" />
                  <span>{savedSuccess ? "Saved!" : "Save Vision"}</span>
                </button>
              </div>
            </div>

            {/* AI Atmospheric Vision Render Banner */}
            <div className="bg-white border border-primary/10 overflow-hidden" id="ai-moodboard-banner-render">
              {boardImage ? (
                <div className="relative group">
                  <img 
                    src={boardImage} 
                    alt={moodBoard.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-80 object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0F]/80 via-[#0B0B0F]/30 to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-4 font-sans">
                    <div className="space-y-1">
                      <span className="text-[9px] uppercase tracking-widest font-mono text-secondary bg-[#7C5CFF] px-2.5 py-1 font-bold">
                        {boardImageError ? "Designer Abstract Slate" : "Atmospheric Concept Render"}
                      </span>
                      <h4 className="font-serif text-2xl text-secondary font-light">Visual Studio Generation</h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleGenerateBoardImage(moodBoard)}
                      disabled={boardImageLoading}
                      className="px-5 py-2.5 bg-secondary hover:bg-white text-primary text-xs uppercase tracking-widest font-bold duration-200 cursor-pointer rounded-none border border-white/20 font-mono"
                    >
                      {boardImageLoading ? "Running Synthesis..." : "Regenerate Vision"}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="py-16 px-6 flex flex-col items-center justify-center text-center space-y-4 bg-[#FAF8F5]">
                  {boardImageLoading ? (
                    <div className="flex flex-col items-center space-y-3">
                      <div className="w-8 h-8 border-2 border-t-[#7C5CFF] border-[#7C5CFF]/10 rounded-full animate-spin" />
                      <span className="text-xs uppercase tracking-widest font-mono text-[#7C5CFF] font-bold animate-pulse">
                        Rendering Scenic Atmosphere...
                      </span>
                    </div>
                  ) : (
                    <>
                      <div className="w-12 h-12 rounded-none border border-primary/10 flex items-center justify-center bg-white shadow-xs">
                        <Sparkles className="w-5 h-5 text-[#D4AF37] animate-pulse" />
                      </div>
                      <div className="space-y-2 max-w-lg">
                        <h4 className="font-serif text-lg font-semibold text-primary">Aesthetic Atmospheric Rendering</h4>
                        <p className="text-xs text-neutral-gray leading-relaxed font-light">
                          Synthesize a custom cinematic fashion mood-board banner displaying textiles, color vibrations, and high-elegance styling elements for <b className="font-semibold text-primary">&quot;{moodBoard.title}&quot;</b>.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleGenerateBoardImage(moodBoard)}
                        className="px-6 py-3 bg-primary hover:bg-[#7C5CFF] text-secondary hover:text-white transition-all text-xs uppercase tracking-[0.18em] font-bold cursor-pointer font-sans"
                      >
                        Generate Mood Render
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Pinterest Style Bento grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              
              {/* Box 1: Color Palette (Hex grid) (4 Cols) */}
              <div className="md:col-span-4 bg-white border border-primary/10 p-6 space-y-4">
                <div className="flex items-center gap-1.5 border-b border-primary/5 pb-2">
                  <Palette className="w-4 h-4 text-accent" />
                  <span className="text-[10px] font-mono uppercase tracking-widest font-bold">I. Palette Swatch</span>
                </div>
                <div className="space-y-3">
                  <h4 className="font-serif text-base italic">{moodBoard.colorPalette.name}</h4>
                  <div className="flex flex-col gap-2">
                    {moodBoard.colorPalette.hexes.map((hex, index) => (
                      <div key={index} className="flex items-center gap-3 bg-[#FAF8F5] p-2 border border-primary/5">
                        <div 
                          className="w-8 h-8 rounded-none border border-primary/10 shadow-xs" 
                          style={{ backgroundColor: hex }} 
                        />
                        <div>
                          <p className="text-[10px] font-mono tracking-widest uppercase font-bold text-primary">{hex}</p>
                          <p className="text-[8px] text-neutral-gray uppercase tracking-wider font-mono">CODE {index + 1}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Box 2: Fabrics and Textures (8 Cols) */}
              <div className="md:col-span-8 bg-white border border-primary/10 p-6 space-y-4">
                <div className="flex items-center gap-1.5 border-b border-primary/5 pb-2">
                  <Layers className="w-4 h-4 text-[#D4AF37]" />
                  <span className="text-[10px] font-mono uppercase tracking-widest font-bold">II. Tactile Materials</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {moodBoard.fabrics.map((fabric, idx) => {
                    const seedVal = `${fabric.imageUrl || fabric.name}-${idx}`;
                    return (
                      <div key={idx} className="bg-[#FAF8F5] p-4 border border-primary/5 flex flex-col justify-between h-56 rounded-none">
                        {/* Material thumbnail mockup using high quality picsum textile placeholder */}
                        <div className="h-24 bg-primary/5 relative overflow-hidden mb-3 border border-primary/5">
                          <img 
                            src={`https://picsum.photos/seed/${seedVal}/300/200?blur=1`}
                            alt={fabric.name} 
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover grayscale opacity-75 contrast-125"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-primary/70 via-transparent to-transparent" />
                          <span className="absolute bottom-1 right-2 text-[8px] text-white/90 font-mono tracking-widest uppercase">WEAVE {idx+1}</span>
                        </div>
                        <div>
                          <h5 className="font-serif text-xs font-semibold leading-relaxed text-primary">{fabric.name}</h5>
                          <p className="text-[10px] text-neutral-gray font-light mt-1.5 line-clamp-2">
                            {fabric.textureDescription}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Box 3: Key Aesthetic Cues tags & garments guidelines (12 Cols) */}
              <div className="md:col-span-5 bg-[#FAF8F5] border border-primary/10 p-6 space-y-4">
                <div className="flex items-center gap-1.5 border-b border-primary/5 pb-2">
                  <Grid className="w-4 h-4 text-primary" />
                  <span className="text-[10px] font-mono uppercase tracking-widest font-bold">III. Vision coordinates</span>
                </div>

                <div className="space-y-4 text-xs font-light">
                  {/* Aesthetic tags */}
                  <div className="space-y-1.5">
                    <span className="text-[9px] uppercase tracking-widest font-mono text-neutral-gray">Key vibes:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {moodBoard.aestheticKeys.map((k, i) => (
                        <span key={i} className="text-[9px] uppercase tracking-wider bg-primary/5 text-primary border border-primary/10 px-2.5 py-1">
                          {k}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Icon outlines garments formulation */}
                  <div className="space-y-1.5 border-t border-primary/5 pt-3">
                    <span className="text-[9px] uppercase tracking-widest font-mono text-neutral-gray block">Staple Silhouettes:</span>
                    <ul className="list-disc list-inside space-y-1 text-primary">
                      {moodBoard.keyGarments.map((g, i) => (
                        <li key={i}>{g}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Box 4: Editorial styling summary quote (7 Cols) */}
              <div className="md:col-span-7 bg-white border border-primary/10 p-6 flex flex-col justify-between h-56 rounded-none">
                <div className="flex items-center gap-1.5 border-b border-primary/5 pb-2">
                  <Info className="w-4 h-4 text-accent" />
                  <span className="text-[10px] font-mono uppercase tracking-widest font-bold">IV. Vogue Editor Styling Advice</span>
                </div>
                <div className="p-4 bg-[#FAF8F5] border-l-2 border-[#D4AF37] italic font-serif text-xs md:text-sm leading-relaxed text-primary max-w-xl">
                  &quot;{moodBoard.summary}&quot;
                </div>
                <p className="text-[9px] font-mono text-neutral-gray tracking-widest align-bottom font-bold uppercase">
                  MODEVA EXPERT PANEL CURATION ━━━━━━━━
                </p>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
