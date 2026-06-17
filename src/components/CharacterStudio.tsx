import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, 
  ArrowLeft, 
  Check, 
  RotateCcw, 
  Film, 
  BookOpen, 
  Tag, 
  Sliders,
  History
} from "lucide-react";
import { CharacterWardrobe } from "../types";

interface CharacterStudioProps {
  onBack: () => void;
  onSaveWardrobe: (wardrobe: CharacterWardrobe) => void;
  savedWardrobes: CharacterWardrobe[];
}

const PRESET_CHARACTERS = [
  {
    desc: "A cynical Parisian detective solving mysteries in damp autumn cobblestone streets",
    traits: "Analytical, quiet, deeply melancholic, haunted by his past",
    background: "1970s neo-noir timeline, constant overcast skies and heavy drizzle",
    tone: "Somber, gritty, deeply nostalgic",
    setting: "Realistic film-noir grit"
  },
  {
    desc: "A rebellious cyber-herbalist royal princess escaping a technological neon mega-palace",
    traits: "Daring, inventive, royal but grounded, highly athletic",
    background: "Neo-Shanghai year 2088 dystopian future, tech neon versus organic green sanctuaries",
    tone: "Electric, high-octane, noble yet streetwise",
    setting: "Futuristic sci-fi neon"
  }
];

export default function CharacterStudio({ onBack, onSaveWardrobe, savedWardrobes }: CharacterStudioProps) {
  const [characterDescription, setCharacterDescription] = useState("");
  const [traits, setTraits] = useState("");
  const [storyBackground, setStoryBackground] = useState("");
  const [tone, setTone] = useState("Moody & cinematic");
  const [setting, setSetting] = useState("Realistic");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wardrobe, setWardrobe] = useState<CharacterWardrobe | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // AI Generated Character Scene states
  const [sceneImages, setSceneImages] = useState<Record<number, string>>({});
  const [sceneLoading, setSceneLoading] = useState<Record<number, boolean>>({});
  const [sceneError, setSceneError] = useState<Record<number, string>>({});

  const handleGenerateSceneImage = async (scene: any, index: number, charName: string) => {
    setSceneLoading(prev => ({ ...prev, [index]: true }));
    setSceneError(prev => ({ ...prev, [index]: "" }));
    try {
      const promptText = `Cinematic costume design illustration for ${charName}. Scene title: "${scene.title}". Outfit details: ${scene.outfitDetails}. Mood: ${scene.emotionalTone}. Color concept: ${scene.colorPsychology}`;
      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: promptText,
          aspectRatio: "3:4"
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to generate costume sketch");
      }

      const data = await response.json();
      setSceneImages(prev => ({ ...prev, [index]: data.imageUrl }));
    } catch (err: any) {
      console.error(err);
      const query = encodeURIComponent(`${charName}-${scene.title}`);
      setSceneImages(prev => ({ ...prev, [index]: `https://picsum.photos/seed/${query}/300/400?grayscale` }));
      setSceneError(prev => ({ ...prev, [index]: "Using draft storyboard outline" }));
    } finally {
      setSceneLoading(prev => ({ ...prev, [index]: false }));
    }
  };

  const applyPreset = (preset: typeof PRESET_CHARACTERS[0]) => {
    setCharacterDescription(preset.desc);
    setTraits(preset.traits);
    setStoryBackground(preset.background);
    setTone(preset.tone);
    setSetting(preset.setting);
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!characterDescription.trim()) {
      setError("Please input a description of your character.");
      return;
    }

    setLoading(true);
    setError(null);
    setWardrobe(null);
    setSavedSuccess(false);
    setSceneImages({});
    setSceneLoading({});
    setSceneError({});

    try {
      const response = await fetch("/api/character", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          characterDescription,
          traits,
          storyBackground,
          tone,
          setting
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to structure production wardrobe");
      }

      const data = await response.json();
      setWardrobe(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred in character clothing rendering.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (!wardrobe) return;
    onSaveWardrobe(wardrobe);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto px-4" id="character-production-studio">
      {/* Header bar */}
      <div className="flex items-center justify-between border-b border-primary/10 pb-4 mb-6">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-xs text-primary/70 hover:text-primary uppercase tracking-[0.2em] font-bold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Exit Production</span>
        </button>
        <span className="font-serif text-lg italic text-[#D4AF37]">Cinematic Lookbook Canvas</span>
      </div>

      <AnimatePresence mode="wait">
        {!loading && !wardrobe && (
          <motion.div 
            key="input-screen"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 md:grid-cols-12 gap-8"
          >
            {/* Left side parameters guide */}
            <div className="md:col-span-4 space-y-6">
              <div className="space-y-2">
                <span className="text-[10px] font-mono tracking-widest text-[#7C5CFF] uppercase block">Studio Channel 03</span>
                <h3 className="font-serif text-3xl font-light text-primary">Costume Production</h3>
                <p className="text-xs text-neutral-gray leading-relaxed font-light">
                  Tailored specifically for international film costumers, theatrical designers, and character novelists. Align textile mechanics with internal character arc trajectories, narrative backgrounds, and color psychology blueprints.
                </p>
              </div>

              {/* Character presets list */}
              <div className="bg-[#FAF8F5] border border-primary/10 p-5 space-y-3">
                <span className="text-[9px] uppercase tracking-widest text-neutral-gray font-mono block border-b border-primary/5 pb-2">Cinematic Presets</span>
                <div className="flex flex-col gap-2">
                  {PRESET_CHARACTERS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      className="text-left text-[11px] p-2.5 bg-white hover:bg-primary/5 hover:border-primary/20 border border-primary/5 transition-all text-primary rounded-none cursor-pointer"
                    >
                      {preset.desc.slice(0, 52)}...
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Form right column */}
            <form onSubmit={handleGenerate} className="md:col-span-8 bg-white border border-primary/10 p-6 md:p-10 space-y-6" id="character-input-form-control">
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest font-bold text-primary block">
                  01. Character Profile Description
                </label>
                <textarea
                  required
                  rows={2}
                  value={characterDescription}
                  onChange={(e) => setCharacterDescription(e.target.value)}
                  placeholder="e.g. A young female violinist escaping war-torn Vienna, or an optimistic intergalactic merchant..."
                  className="w-full bg-[#FAF8F5] border border-primary/10 px-4 py-3 text-xs text-primary placeholder:text-neutral-gray/60 focus:outline-none focus:border-accent rounded-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest font-bold text-primary block">
                    02. Psychological traits
                  </label>
                  <input
                    type="text"
                    value={traits}
                    onChange={(e) => setTraits(e.target.value)}
                    placeholder="e.g. proud, fragile, secretly guilt-ridden"
                    className="w-full bg-[#FAF8F5] border border-primary/10 px-4 py-3 text-xs text-primary"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest font-bold text-primary block">
                    03. Emotional Tone / Color Frequency
                  </label>
                  <input
                    type="text"
                    value={tone}
                    onChange={(e) => setTone(e.target.value)}
                    placeholder="e.g. Melancholic, celebratory, gritty noir"
                    className="w-full bg-[#FAF8F5] border border-primary/10 px-4 py-3 text-xs text-primary"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest font-bold text-primary block">
                  04. Storybackdrop setting
                </label>
                <input
                  type="text"
                  value={storyBackground}
                  onChange={(e) => setStoryBackground(e.target.value)}
                  placeholder="e.g. Late Victorian London cobbles, or high tech corporate neon capsule hotels"
                  className="w-full bg-[#FAF8F5] border border-primary/10 px-4 py-3 text-xs text-primary"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest font-bold text-primary block">
                  05. Production Universe Backdrop
                </label>
                <select
                  value={setting}
                  onChange={(e) => setSetting(e.target.value)}
                  className="w-full bg-[#FAF8F5] border border-primary/10 px-4 py-3 text-xs text-primary outline-none rounded-none"
                >
                  <option value="Realistic / Contemporary">Realistic / Contemporary</option>
                  <option value="Cinematic Victorian / Historical">Cinematic Victorian / Historical</option>
                  <option value="Cyberpunk Sci-fi / Space Future">Cyberpunk Sci-fi / Space Future</option>
                  <option value="Epic Fantasy Mythology">Epic Fantasy Mythology</option>
                  <option value="High-Couture Theater Stage">High-Couture Theater Stage</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-primary text-secondary hover:bg-accent duration-300 py-4 font-bold text-xs uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 rounded-none cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                <span>Synchronize Wardrobe Identity</span>
              </button>
            </form>
          </motion.div>
        )}

        {/* LOADING STATE SCREEN */}
        {loading && (
          <motion.div 
            key="loaddes"
            className="flex flex-col items-center justify-center py-20 text-center space-y-6 max-w-sm mx-auto"
          >
            <div className="relative w-16 h-16 flex items-center justify-center">
              <div className="absolute inset-0 border-2 border-primary/10 rounded-full" />
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                className="absolute inset-0 border-2 border-t-[#7C5CFF] rounded-full"
              />
              <Film className="w-5 h-5 text-[#D4AF37] animate-pulse" />
            </div>
            <div className="space-y-2">
              <h3 className="font-serif text-xl font-light">Composing Character Costume Codex</h3>
              <p className="text-xs text-neutral-gray leading-relaxed font-light">
                Analyzing psychometrics and background environments to compile signature garments, color psychology, and chronological act lookbooks.
              </p>
            </div>
          </motion.div>
        )}

        {/* ERROR SCREEN */}
        {error && (
          <motion.div key="err" className="text-center p-8 max-w-md mx-auto bg-white border border-primary/10 space-y-4">
            <p className="text-xs text-red-500">{error}</p>
            <button onClick={() => {setError(null); setWardrobe(null);}} className="bg-primary text-white text-xs px-4 py-2 rounded-none cursor-pointer">Retry</button>
          </motion.div>
        )}

        {/* VISUAL CINEMATIC REPORT */}
        {!loading && !error && wardrobe && (
          <motion.div 
            key="wardrobe-results"
            className="space-y-8"
            id="character-lookbook-report"
          >
            {/* Header branding card */}
            <div className="bg-[#FAF8F5] border border-primary/10 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <span className="text-[8px] font-mono tracking-widest text-[#7C5CFF] uppercase block">Modeva Character Lookbook</span>
                <h3 className="font-serif text-3xl font-light text-primary">Wardrobe for <span className="italic font-normal">&quot;{wardrobe.characterName}&quot;</span></h3>
                <p className="text-xs text-[#606060] mt-1 italic font-light">
                  {wardrobe.storySetting}
                </p>
              </div>

              <div className="flex gap-2 w-full md:w-auto">
                <button
                  onClick={() => { setWardrobe(null); setError(null); }}
                  className="flex-1 md:flex-none border border-primary/10 bg-white hover:bg-primary/5 py-3 px-5 text-xs font-bold uppercase tracking-widest rounded-none cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 text-neutral-gray" />
                </button>
                <button
                  onClick={handleSave}
                  className="flex-1 md:flex-none bg-primary text-secondary hover:bg-[#7C5CFF] py-3 px-5 text-xs font-bold uppercase tracking-widest inline-flex items-center justify-center gap-1.5 rounded-none cursor-pointer"
                >
                  <Check className="w-4 h-4 text-[#D4AF37]" />
                  <span>{savedSuccess ? "Archived!" : "Archive Lookbook"}</span>
                </button>
              </div>
            </div>

            {/* Core profile values */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              
              {/* Profile card left (4 Cols) */}
              <div className="md:col-span-4 bg-white border border-primary/10 p-6 space-y-5">
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#606060] border-b border-primary/5 pb-1 block">WARDROBE STRATEGY</span>
                <div className="space-y-3 font-light text-xs">
                  <p className="text-primary leading-relaxed font-normal">
                    {wardrobe.overview}
                  </p>
                  <div className="bg-[#FAF8F5] p-3 border-l-2 border-[#7C5CFF] space-y-1 rounded-none">
                    <span className="text-[8px] tracking-wider uppercase font-mono text-[#7C5CFF] font-bold">Psychological Garment Mapping</span>
                    <p className="text-primary/90 text-[11px] leading-relaxed italic">{wardrobe.personalityAesthetics}</p>
                  </div>
                </div>

                <div className="space-y-2 border-t border-primary/5 pt-4">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#606060] block">SIGNATURE MOTIFS</span>
                  <div className="flex flex-col gap-1.5" id="character-signature-elements">
                    {wardrobe.keyElements.map((el, i) => (
                      <span key={i} className="text-[11px] p-2 bg-[#FAF8F5] border border-primary/5 text-primary italic font-serif">
                        ✦ {el}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sequential Acts lookbook right (8 Cols) */}
              <div className="md:col-span-8 bg-white border border-primary/10 p-6 space-y-5">
                <span className="text-[11px] font-mono uppercase tracking-widest text-[#606060] border-b border-primary/5 pb-1 block">CHRONOLOGICAL PRODUCTION ACTS</span>

                <div className="space-y-6" id="production-acts">
                  {wardrobe.scenes.map((scene, idx) => (
                    <div 
                      key={idx} 
                      className="bg-[#FAF8F5] p-5 border border-primary/5 flex flex-col sm:flex-row justify-between gap-4 relative rounded-none hover:border-accent hover:shadow-md transition-all duration-300"
                    >
                      {/* Act numbering accent badge */}
                      <div className="absolute top-0 right-0 p-2.5 bg-primary text-secondary tracking-widest font-mono text-[8.5px] uppercase rounded-none">
                        ACT {idx + 1}
                      </div>

                      {/* Costume conceptual render slot */}
                      <div className="w-full sm:w-36 h-48 bg-white border border-primary/5 flex items-center justify-center relative overflow-hidden shrink-0" style={{ minWidth: "9rem" }}>
                        {sceneImages[idx] ? (
                          <div className="relative w-full h-full group">
                            <img 
                              src={sceneImages[idx]} 
                              alt={scene.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0F]/65 via-transparent to-transparent opacity-85" />
                            <div className="absolute bottom-1 right-1">
                              <button
                                type="button"
                                onClick={() => handleGenerateSceneImage(scene, idx, wardrobe.characterName)}
                                disabled={sceneLoading[idx]}
                                className="text-[7.5px] uppercase tracking-widest font-mono text-secondary hover:text-white bg-[#7C5CFF]/90 hover:bg-[#7C5CFF] px-1.5 py-0.5 font-bold duration-200 cursor-pointer"
                              >
                                {sceneLoading[idx] ? "Sync..." : "Regen"}
                              </button>
                            </div>
                            {sceneError[idx] && (
                              <span className="absolute top-1 left-1 text-[7px] text-white/95 uppercase font-mono tracking-wider bg-black/60 px-1 py-0.5">
                                Draft concept
                              </span>
                            )}
                          </div>
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center p-3 text-center space-y-1 bg-white">
                            {sceneLoading[idx] ? (
                              <div className="flex flex-col items-center space-y-1.5">
                                <div className="w-5 h-5 border border-t-[#7C5CFF] border-[#7C5CFF]/10 rounded-full animate-spin" />
                                <span className="text-[7.5px] uppercase tracking-widest font-mono text-[#7C5CFF] font-bold animate-pulse">
                                  Sketching...
                                </span>
                              </div>
                            ) : (
                              <>
                                <Sparkles className="w-3.5 h-3.5 text-[#D4AF37] animate-pulse" />
                                <span className="text-[8px] uppercase tracking-widest font-mono text-neutral-gray text-center leading-normal">
                                  No Sketch
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleGenerateSceneImage(scene, idx, wardrobe.characterName)}
                                  className="px-2 py-1 bg-primary hover:bg-[#7C5CFF] text-secondary hover:text-white transition-all text-[8px] uppercase tracking-widest font-bold cursor-pointer font-sans"
                                >
                                  Generate Visual
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="space-y-2.5 max-w-sm flex-1">
                        <div className="space-y-0.5">
                          <span className="text-[8px] font-mono tracking-widest text-[#7C5CFF] font-bold uppercase">Scene Sequence</span>
                          <h4 className="font-serif text-lg font-semibold text-primary">{scene.title}</h4>
                        </div>
                        <div className="space-y-1">
                          <span className="text-[9px] uppercase tracking-widest text-neutral-gray bloack">Garment Aesthetics:</span>
                          <p className="text-xs text-primary leading-relaxed font-light">{scene.outfitDetails}</p>
                        </div>
                      </div>

                      <div className="w-full sm:w-48 p-4 bg-white border border-primary/5 flex flex-col justify-between space-y-2 rounded-none self-stretch">
                        <div className="space-y-1">
                          <span className="text-[8px] font-mono text-neutral-gray uppercase font-bold tracking-widest">Psychology</span>
                          <p className="text-[11px] text-primary italic leading-relaxed font-serif font-light">{scene.colorPsychology}</p>
                        </div>
                        <div className="border-t border-primary/5 pt-2 flex items-center justify-between text-[8px] font-mono uppercase text-neutral-gray tracking-wider">
                          <span>Emotional tone</span>
                          <span className="text-accent font-bold">{scene.emotionalTone}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
