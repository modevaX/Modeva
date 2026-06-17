import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, 
  ArrowLeft, 
  Check, 
  RotateCcw, 
  Share2, 
  Languages, 
  Heart,
  Shirt,
  Info,
  Sliders,
  DollarSign,
  AlertCircle
} from "lucide-react";
import { Outfit, FashionStyle, AppView } from "../types";

interface OutfitCreatorProps {
  onBack: () => void;
  onSave: (outfit: Outfit, style: string) => void;
  savedOutfits: { outfit: Outfit; style: string; date: string }[];
  currentLanguage: string;
}

const PRESET_SUGGESTIONS = [
  { label: "🌸 Summer Soirée Wedding", occasion: "A Traditional guest look for an afternoon summer garden wedding", notes: "Linen weaves or floaty georgettes, pastel tones and breathable fits" },
  { label: "💼 Boardroom Keynote", occasion: "Critical business presentation pitch to venture capital executives", notes: "Sharp lines, commanding respect, modern minimalist watch accents" },
  { label: "🕯️ Romantic Anniversary", occasion: "Intimate anniversary rooftop dinner date", notes: "Elegant, premium silhouette, jewel tones and subtle accessories" },
  { label: "✨ Cultural Eid/Diwali Festival", occasion: "Family festive evening celebration", notes: "Heritage textiles paired with modern adaptation cuts" },
  { label: "☕ Paris Bistro Sunday", occasion: "Casual weekend cafe brunch with peers", notes: "Effortlessly stylish, organic neutral palettes, relaxed linen" }
];

const SILHOUETTES: { label: string; value: FashionStyle; desc: string }[] = [
  { label: "Eastern", value: "Eastern", desc: "Kurtas, Shalwars, Kaftans, draped saris, and cultural embroidery" },
  { label: "Western", value: "Western", desc: "Suits, tailored blazers, shifts, contemporary geometric cuts" },
  { label: "Fusion", value: "Fusion", desc: "Blending traditional textiles or weaves with modern structure" },
  { label: "Streetwear", value: "Streetwear", desc: "Relaxed shapes, high-density hoodies, cargos, raw denim, hoodies" },
  { label: "Luxury", value: "Luxury", desc: "High-end bespoke suits, silk wraps, red-carpet evening elegance" }
];

const BUDGET_RANGES = [
  { label: "Flexible", desc: "Focus strictly on premium design aesthetics regardless of cost" },
  { label: "Sustainable", desc: "Curating easily accessible linen, fine organic weaves, or cottons" },
  { label: "Bespoke Luxury", desc: "Incorporating highest tier pure silks, custom embroidery, and fine metals" }
];

export default function OutfitCreator({ onBack, onSave, savedOutfits, currentLanguage }: OutfitCreatorProps) {
  // Input states
  const [occasion, setOccasion] = useState("");
  const [silhouette, setSilhouette] = useState<FashionStyle>("Fusion");
  const [customStyle, setCustomStyle] = useState("");
  const [bodyType, setBodyType] = useState("Prefer not to say");
  const [stylePreference, setStylePreference] = useState("Elegant");
  const [budget, setBudget] = useState(500);
  const [description, setDescription] = useState("");
  const [preferLang, setPreferLang] = useState(currentLanguage);

  // Flow states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [shareAllSuccess, setShareAllSuccess] = useState(false);

  // AI Generated Image states
  const [generatedImages, setGeneratedImages] = useState<Record<number, string>>({});
  const [imageLoading, setImageLoading] = useState<Record<number, boolean>>({});
  const [imageError, setImageError] = useState<Record<number, string>>({});

  const handleGenerateImage = async (outfit: Outfit, index: number) => {
    setImageLoading(prev => ({ ...prev, [index]: true }));
    setImageError(prev => ({ ...prev, [index]: "" }));
    try {
      const promptText = `Professional couture design look named "${outfit.name}". Garment details: ${outfit.clothingDescription}. Fabrics and materials suggested: ${outfit.fabricSuggestion || "linen/silk luxury weaves"}. Colors: ${outfit.colorCombination}. Accessories: ${outfit.accessories || ""}`;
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
        throw new Error(errData.error || "Failed to generate visual representation");
      }

      const data = await response.json();
      setGeneratedImages(prev => ({ ...prev, [index]: data.imageUrl }));
    } catch (err: any) {
      console.error(err);
      // Beautiful robust fallback
      const query = encodeURIComponent(`${outfit.name || "fashion"}`);
      const fallbackUrl = `https://picsum.photos/seed/${query}-${index}/300/400`;
      setGeneratedImages(prev => ({ ...prev, [index]: fallbackUrl }));
      setImageError(prev => ({ ...prev, [index]: "Using designer layout concept" }));
    } finally {
      setImageLoading(prev => ({ ...prev, [index]: false }));
    }
  };

  // Quick preset loader
  const applyPreset = (preset: typeof PRESET_SUGGESTIONS[0]) => {
    setOccasion(preset.occasion);
    setDescription(preset.notes);
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!occasion.trim()) {
      setError("Please state your occasion.");
      return;
    }

    setLoading(true);
    setError(null);
    setOutfits([]);
    setGeneratedImages({});
    setImageError({});
    setImageLoading({});

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          occasion,
          style: silhouette,
          customStyle,
          bodyType,
          stylePreference,
          budget,
          description,
          preferLanguage: preferLang
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to customize outfit options");
      }

      const data = await response.json();
      if (!data.outfits || !Array.isArray(data.outfits)) {
        throw new Error("Invalid output layout returned from styling engine.");
      }

      setOutfits(data.outfits);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected issue occurred while tailoring outfits.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopySingle = (outfit: Outfit, idx: number) => {
    const text = `👗 MODEVA STYLE RECOMMENDATION: ${outfit.name}
━━━━━━━━━━━━━━━━━━━━━━━━
📍 Silhouette: ${silhouette}
📌 Material: ${outfit.fabricSuggestion || "Linen/Silk Blend"}
📝 Clothing: ${outfit.clothingDescription}
🎨 Color palette: ${outfit.colorCombination}
💍 Accessories: ${outfit.accessories}
💡 Guide: ${outfit.styleExplanation}
💌 Note: ${outfit.comfortConfidence}
━━━━━━━━━━━━━━━━━━━━━━━━
Curated instantly with Modeva AI.`;

    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleShareAll = () => {
    let text = `✨ MODEVA WORLD CLASS COUTURE PRESET ✨\nOccasion: ${occasion}\n\n`;
    outfits.forEach((o, i) => {
      text += `[OPTION ${i + 1}] ${o.name}\n- Fabrics: ${o.fabricSuggestion || "Classic"}\n- Details: ${o.clothingDescription}\n- Accessories: ${o.accessories}\n- Color Blocking: ${o.colorCombination}\n\n`;
    });
    text += `Developed via Modeva Fashion Intelligence.`;
    navigator.clipboard.writeText(text);
    setShareAllSuccess(true);
    setTimeout(() => setShareAllSuccess(false), 2000);
  };

  // Helper mock palette calculator for swatch preview
  const getSubPalette = (colorString: string) => {
    const colors = ["#2C2C2C", "#DDD8CF", "#D4AF37", "#7C5CFF"];
    if (colorString.toLowerCase().includes("red") || colorString.toLowerCase().includes("burgundy")) {
      return ["#800020", "#FAF8F5", "#D4AF37"];
    }
    if (colorString.toLowerCase().includes("green") || colorString.toLowerCase().includes("emerald")) {
      return ["#043927", "#E2D3C4", "#AB8351"];
    }
    if (colorString.toLowerCase().includes("blue") || colorString.toLowerCase().includes("navy")) {
      return ["#000080", "#FAF8F5", "#AB8351"];
    }
    if (colorString.toLowerCase().includes("pink") || colorString.toLowerCase().includes("gold")) {
      return ["#FFC0CB", "#FAF8F5", "#D4AF37"];
    }
    return colors;
  };

  return (
    <div className="max-w-6xl mx-auto px-4" id="outfit-creator">
      {/* Upper navigation header bar */}
      <div className="flex items-center justify-between border-b border-primary/10 pb-4 mb-6" id="creator-header">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-xs text-primary/70 hover:text-primary uppercase tracking-[0.2em] font-bold transition-all cursor-pointer"
          id="back-home-button"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Exit Studio</span>
        </button>
        <span className="font-serif text-lg italic text-highlight">Bespoke Couture Engine</span>
      </div>

      <AnimatePresence mode="wait">
        {/* INPUT STATE SCREEN */}
        {!loading && outfits.length === 0 && (
          <motion.div 
            key="input-screen"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 md:grid-cols-12 gap-8"
            id="style-input-form"
          >
            {/* Left side column: Presets and context guidance */}
            <div className="md:col-span-4 space-y-6">
              <div className="space-y-2">
                <span className="text-[10px] font-mono tracking-widest text-accent uppercase block">Studio Channel 01</span>
                <h3 className="font-serif text-3xl font-light text-primary">Wardrobe Architect</h3>
                <p className="text-xs text-neutral-gray leading-relaxed font-light">
                  Input your exact coordinates. Our global couturier model integrates cultural silhouettes, matching color-blocks, fabrics, and accessories with infinite fashion respect. Feel free to type in your own language natively.
                </p>
              </div>

              {/* Inspiration Presets list */}
              <div className="bg-[#FAF8F5] border border-primary/10 p-5 space-y-4">
                <span className="text-[9px] uppercase tracking-widest text-[#A0A0A0] font-mono block border-b border-primary/5 pb-2 font-bold">Quick Inspiration Presets</span>
                <div className="flex flex-col gap-2.5" id="presets-list">
                  {PRESET_SUGGESTIONS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      className="text-left text-[11px] p-2.5 bg-white hover:bg-primary/5 hover:border-primary/20 border border-primary/5 transition-all text-primary block rounded-none cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right side column: Main Questionnaire Form */}
            <form onSubmit={handleGenerate} className="md:col-span-8 bg-white border border-primary/10 p-6 md:p-10 space-y-8" id="style-creator-form">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* 1. Occasion */}
                <div className="md:col-span-2 space-y-2">
                  <label htmlFor="occasion-input" className="text-xs uppercase tracking-widest font-bold text-primary block">
                    01. Occasion/Setting <span className="text-accent">*</span>
                  </label>
                  <input
                    id="occasion-input"
                    type="text"
                    required
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value)}
                    placeholder="e.g. Traditional Mehndi ceremony in Lahore, or corporate key presentation in Seattle"
                    className="w-full bg-[#FAF8F5] border border-primary/10 px-4 py-3 text-sm text-primary placeholder:text-neutral-gray/60 focus:outline-none focus:border-accent transition-all rounded-none"
                  />
                </div>

                {/* 2. Silhouette Framework */}
                <div className="md:col-span-2 space-y-3">
                  <label className="text-xs uppercase tracking-widest font-bold text-primary block">
                    02. Silhouette Framework <span className="text-accent">*</span>
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-2" id="silhouette-selectors">
                    {SILHOUETTES.map((sil) => {
                      const isSelected = silhouette === sil.value;
                      return (
                        <button
                          key={sil.value}
                          type="button"
                          onClick={() => setSilhouette(sil.value)}
                          className={`p-3 text-left border flex flex-col justify-between transition-all h-24 rounded-none cursor-pointer ${
                            isSelected 
                            ? "bg-primary text-secondary border-primary shadow-md"
                            : "bg-white hover:bg-[#FAF8F5] text-primary border-primary/10"
                          }`}
                        >
                          <span className="font-serif text-sm font-semibold inline-flex items-center gap-1">
                            {sil.label}
                            {isSelected && <Check className="w-3.5 h-3.5 text-highlight animate-pulse" />}
                          </span>
                          <span className="text-[8px] uppercase opacity-75">{sil.value} Cut</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom Silhouette override */}
                {silhouette === "Other" && (
                  <div className="md:col-span-2 space-y-2">
                    <label htmlFor="custom-style" className="text-xs uppercase tracking-widest text-[#A0A0A0]">Specify Silhouette</label>
                    <input 
                      id="custom-style"
                      type="text"
                      value={customStyle}
                      onChange={(e) => setCustomStyle(e.target.value)}
                      placeholder="e.g. Hanfu adapter, traditional Kaftan, vintage corsetry"
                      className="w-full bg-[#FAF8F5] border border-primary/10 px-4 py-2.5 text-xs text-primary"
                    />
                  </div>
                )}

                {/* 3. Body Line Type */}
                <div className="space-y-2">
                  <label htmlFor="bodytype-select" className="text-xs uppercase tracking-widest font-bold text-primary block">
                    03. Accentuating Line Preference
                  </label>
                  <select 
                    id="bodytype-select"
                    value={bodyType}
                    onChange={(e) => setBodyType(e.target.value)}
                    className="w-full bg-[#FAF8F5] border border-primary/10 px-4 py-3 text-xs text-primary focus:outline-none focus:border-accent rounded-none"
                  >
                    <option value="Symmetric proportions">Symmetric proportions (Average)</option>
                    <option value="Tall and fluid contours">Tall & fluid contours (Slim)</option>
                    <option value="Graceful drapes and curves">Graceful curves & drapes (Curvy)</option>
                    <option value="Bold shoulder and strong structure">Structured lines (Athletic)</option>
                    <option value="Custom tailored lines">Custom tailored ratios</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>

                {/* 4. Style Preference Tribe */}
                <div className="space-y-2">
                  <label htmlFor="preference-select" className="text-xs uppercase tracking-widest font-bold text-primary block">
                    04. Style Preference Tribe
                  </label>
                  <select 
                    id="preference-select"
                    value={stylePreference}
                    onChange={(e) => setStylePreference(e.target.value)}
                    className="w-full bg-[#FAF8F5] border border-primary/10 px-4 py-3 text-xs text-primary focus:outline-none focus:border-accent rounded-none"
                  >
                    <option value="Elegant">Classic Elegance</option>
                    <option value="Minimalist">Minimalist Modern</option>
                    <option value="Trendy">Streetwear Trend</option>
                    <option value="Modest">Modest Fashion</option>
                    <option value="Bold">Bold Avant-Garde</option>
                    <option value="Artistic">Artistic Heritage</option>
                    <option value="Cinematic">Cinematic Drama</option>
                    <option value="Comfortable">Pure Comfortable Ease</option>
                  </select>
                </div>

                {/* 5. Budget context slider */}
                <div className="md:col-span-2 space-y-3">
                  <div className="flex justify-between text-xs uppercase tracking-widest font-bold">
                    <span>05. Scale of Garment Detail</span>
                    <span className="text-highlight font-mono">${budget} {budget > 800 ? "Elite Bespoke" : budget > 300 ? "Mid-Tier Premium" : "Affordable Design"}</span>
                  </div>
                  <input 
                    type="range"
                    min={50}
                    max={1500}
                    step={50}
                    value={budget}
                    onChange={(e) => setBudget(Number(e.target.value))}
                    className="w-full accent-highlight cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-neutral-gray uppercase">
                    <span>Minimal Hardware</span>
                    <span>Intricate Handwork & Pure Silks</span>
                  </div>
                </div>

                {/* 6. Custom Text Area Prompt */}
                <div className="md:col-span-2 space-y-2">
                  <div className="flex justify-between items-center">
                    <label htmlFor="custom-notes" className="text-xs uppercase tracking-widest font-bold text-primary block">
                      06. Personalized Details / Color choices
                    </label>
                    <span className="text-[10px] text-neutral-gray italic">Supports input in foreign alphabets</span>
                  </div>
                  <textarea
                    id="custom-notes"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="e.g. 'I prefer green and copper tones, no leather please', or 'مجھے گہرا نیلا رنگ اور ریشمی کپڑا پسند ہے'"
                    className="w-full bg-[#FAF8F5] border border-primary/10 px-4 py-3 text-xs text-primary placeholder:text-neutral-gray/60 focus:outline-none focus:border-accent rounded-none"
                  />
                </div>

                {/* 7. Output Response Language Preference */}
                <div className="md:col-span-2 space-y-2">
                  <label htmlFor="lang-prefer-select" className="text-xs uppercase tracking-widest font-bold text-primary block">
                    07. Preferred Response Language
                  </label>
                  <div className="inline-flex items-center gap-2 bg-[#FAF8F5] border border-primary/10 px-3 py-1.5 w-full">
                    <Languages className="w-4 h-4 text-accent" />
                    <select
                      id="lang-prefer-select"
                      value={preferLang}
                      onChange={(e) => setPreferLang(e.target.value)}
                      className="bg-transparent text-xs text-primary outline-none cursor-pointer w-full"
                    >
                      <option value="Auto-detect">Auto-detect from input languages (Default)</option>
                      <option value="English">English</option>
                      <option value="Français">Français (French)</option>
                      <option value="Urdu / اردو">Urdu / اردو</option>
                      <option value="العربية">العربية (Arabic)</option>
                      <option value="Español">Español (Spanish)</option>
                      <option value="中文/Mandarin">中文/Mandarin (Chinese)</option>
                      <option value="हिन्दी">हिन्दी (Hindi)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Submit triggers generation */}
              <button
                type="submit"
                className="w-full bg-primary text-secondary hover:bg-accent duration-300 py-4 font-bold text-xs uppercase tracking-[0.2em] shadow-md transition-all flex items-center justify-center gap-2 rounded-none cursor-pointer"
                id="submit-generate"
              >
                <Sparkles className="w-4 h-4 text-highlight animate-pulse" />
                <span>Instantiate Modeva AI</span>
              </button>
            </form>
          </motion.div>
        )}

        {/* LOADING ANIMATED LOOPS SCREEN */}
        {loading && (
          <motion.div 
            key="loading-screen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-20 text-center space-y-6 max-w-md mx-auto"
            id="styling-loader-container"
          >
            <div className="relative w-16 h-16 flex items-center justify-center">
              <div className="absolute inset-0 border-2 border-primary/10 rounded-full" />
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1.4, ease: "linear" }}
                className="absolute inset-0 border-2 border-t-accent rounded-full"
              />
              <Shirt className="w-5 h-5 text-highlight animate-pulse" />
            </div>

            <div className="space-y-2">
              <h3 className="font-serif text-2xl font-light tracking-wide text-primary">Aligning Fabrics & Weaves</h3>
              <p className="text-xs text-neutral-gray leading-relaxed font-light">
                Generative models are matching silhouette structures, color palettes, accessory ratios, and composing tailored descriptions for <span className="text-accent italic">"{occasion}"</span> in the requested language.
              </p>
            </div>
          </motion.div>
        )}

        {/* ERROR SCREEN */}
        {error && (
          <motion.div 
            key="error-screen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white border border-red-500/10 p-8 max-w-md mx-auto text-center space-y-5 shadow-lg"
            id="styling-error-card"
          >
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
            <div>
              <h4 className="font-serif text-lg text-primary">Couture Interrupted</h4>
              <p className="text-xs text-neutral-gray mt-2 leading-relaxed font-light">
                {error}
              </p>
            </div>
            <button
              onClick={() => { setError(null); setOutfits([]); }}
              className="bg-primary text-secondary px-6 py-2 text-xs uppercase tracking-wider font-bold hover:bg-highlight hover:text-primary transition-all rounded-none cursor-pointer"
            >
              Adjust settings & retry
            </button>
          </motion.div>
        )}

        {/* OUTFITS RESULT RENDER MODULE */}
        {!loading && !error && outfits.length > 0 && (
          <motion.div 
            key="results-screen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-8"
            id="styling-results"
          >
            {/* Header controller bar */}
            <div className="bg-[#FAF8F5] border border-primary/10 p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4" id="results-meta-header">
              <div>
                <span className="text-[8px] font-mono tracking-widest text-accent uppercase block">Modeva styling portfolio</span>
                <h3 className="font-serif text-2xl text-primary font-light">
                  Suggestions for <span className="italic font-normal">"{occasion}"</span>
                </h3>
                <div className="flex flex-wrap gap-3 mt-1.5 items-center">
                  <span className="text-[9px] uppercase tracking-wider bg-accent/10 text-accent font-bold px-2 py-0.5 border border-accent/20">
                    {silhouette} Framework
                  </span>
                  {stylePreference && (
                    <span className="text-[9px] text-[#A0A0A0] uppercase font-mono tracking-wider">
                      Preference: {stylePreference}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex gap-2 w-full sm:w-auto" id="results-meta-actions">
                <button
                  onClick={() => { setOutfits([]); setError(null); }}
                  className="flex-1 sm:flex-none border border-primary/10 bg-white hover:bg-[#FAF8F5] transition-all text-primary text-xs font-bold py-3 px-5 uppercase tracking-wider rounded-none inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 text-neutral-gray" />
                  <span>Start New Look</span>
                </button>
                <button
                  onClick={handleShareAll}
                  className="flex-1 sm:flex-none bg-primary text-secondary hover:bg-accent transition-all text-xs font-bold py-3 px-5 uppercase tracking-wider rounded-none inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Share2 className="w-4 h-4 text-highlight" />
                  <span>{shareAllSuccess ? "Copied suite!" : "Share Suite"}</span>
                </button>
              </div>
            </div>

            {/* Outfits grid mapping */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="outfits-cards-grid">
              {outfits.map((outfit, index) => {
                const subPalette = getSubPalette(outfit.colorCombination);
                // Check if this outfit is already bookmark-saved
                const isFavorite = savedOutfits.some(saved => saved.outfit.name === outfit.name);

                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.15 }}
                    className="bg-white border border-primary/10 flex flex-col justify-between hover:border-accent hover:shadow-xl transition-all duration-300 relative rounded-none"
                    id={`outfit-card-${index}`}
                  >
                    {/* Header bar row */}
                    <div className="bg-primary text-secondary p-4 flex justify-between items-center bg-gradient-to-r from-primary to-primary/95">
                      <div className="space-y-0.5">
                        <span className="text-[8px] font-mono tracking-widest text-[#A0A0A0] uppercase block">Modeva styling preset</span>
                        <h4 className="font-serif text-sm font-semibold tracking-wider text-[#FAF8F5]">{outfit.name || `Couture Outfit ${index + 1}`}</h4>
                      </div>
                      <button
                        onClick={() => onSave(outfit, silhouette)}
                        className={`hover:text-red-400 transition-colors cursor-pointer p-1 rounded-full ${
                          isFavorite ? "text-red-500" : "text-secondary/70"
                        }`}
                        title="Favorite look"
                      >
                        <Heart className={`w-43.5 h-4.5 ${isFavorite ? "fill-red-500 text-red-500" : ""}`} />
                      </button>
                    </div>

                    {/* Image visualizer slot */}
                    <div className="border-b border-primary/5 bg-[#FAF8F5] relative overflow-hidden" style={{ minHeight: "220px" }}>
                      {generatedImages[index] ? (
                        <div className="relative group">
                          <img 
                            src={generatedImages[index]} 
                            alt={outfit.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-64 object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0F]/65 via-transparent to-transparent opacity-85" />
                          <div className="absolute bottom-3 left-3 right-3 flex justify-between items-center whitespace-nowrap">
                            <span className="text-[8px] uppercase tracking-widest font-mono text-secondary bg-[#0B0B0F]/80 px-2 py-0.5 font-bold">
                              {imageError[index] ? "Editorial Sketch" : "AI ILLUSTRATION"}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleGenerateImage(outfit, index)}
                              disabled={imageLoading[index]}
                              className="text-[8.5px] uppercase tracking-widest font-mono text-secondary hover:text-white bg-[#7C5CFF]/85 hover:bg-[#7C5CFF] px-2.5 py-1 font-bold duration-200 cursor-pointer"
                            >
                              {imageLoading[index] ? "Syncing..." : "Regenerate"}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="h-56 flex flex-col items-center justify-center p-6 text-center space-y-3 bg-[#FAF8F5]">
                          {imageLoading[index] ? (
                            <div className="flex flex-col items-center space-y-2">
                              <div className="w-7 h-7 border-2 border-t-[#7C5CFF] border-[#7C5CFF]/10 rounded-full animate-spin" />
                              <span className="text-[9px] uppercase tracking-[0.15em] font-mono text-[#7C5CFF] font-bold animate-pulse">
                                Calling Modeva Artist...
                              </span>
                            </div>
                          ) : (
                            <>
                              <div className="w-10 h-10 rounded-none border border-primary/10 flex items-center justify-center bg-white shadow-xs">
                                <Sparkles className="w-4 h-4 text-[#D4AF37] animate-pulse" />
                              </div>
                              <div className="space-y-1">
                                <h5 className="font-serif text-xs font-semibold text-primary">No visual sketch yet</h5>
                                <p className="text-[9px] text-neutral-gray max-w-[200px] leading-relaxed">
                                  Generate a high-fashion conceptual illustration of this exact suggest.
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleGenerateImage(outfit, index)}
                                className="px-5 py-2 bg-primary hover:bg-[#7C5CFF] text-secondary hover:text-white transition-all text-[9.5px] uppercase tracking-[0.15em] font-bold cursor-pointer font-sans"
                              >
                                Generate AI Preview
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Body parameters */}
                    <div className="p-6 flex-1 space-y-4 text-xs font-light" id={`outfit-card-body-${index}`}>
                      {/* Fabric / Texture */}
                      <div className="space-y-1">
                        <span className="text-[9px] uppercase tracking-widest font-bold text-accent">Fabric & Textiles</span>
                        <p className="text-primary italic font-medium leading-relaxed">
                          {outfit.fabricSuggestion || "Linen-silk luxury weave drapes"}
                        </p>
                      </div>

                      {/* Garment details */}
                      <div className="space-y-1">
                        <span className="text-[9px] uppercase tracking-widest font-bold text-primary">Garment Ensemble Details</span>
                        <p className="text-primary/83 leading-relaxed">
                          {outfit.clothingDescription}
                        </p>
                      </div>

                      {/* Style explanation */}
                      <div className="space-y-1">
                        <span className="text-[9px] uppercase tracking-widest font-bold text-[#A0A0A0]">Stylist Composition rationale</span>
                        <p className="text-[#606060] leading-relaxed">
                          {outfit.styleExplanation}
                        </p>
                      </div>

                      {/* Color coordinates and Swatch dots mocked dynamically */}
                      <div className="space-y-1.5 pt-2 border-t border-primary/5">
                        <span className="text-[9px] uppercase tracking-widest font-mono text-neutral-gray block">Color Blockings:</span>
                        <p className="text-primary italic leading-relaxed font-medium mb-2">{outfit.colorCombination}</p>
                        <div className="flex gap-1.5 items-center">
                          {subPalette.map((hex, j) => (
                            <div 
                              key={j} 
                              className="w-3.5 h-3.5 rounded-full border border-primary/10" 
                              style={{ backgroundColor: hex }} 
                              title={hex}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Accessories */}
                      <div className="space-y-1 pt-2 border-t border-primary/5">
                        <span className="text-[9px] uppercase tracking-widest font-bold text-highlight">Curated Accessories</span>
                        <p className="text-primary leading-relaxed font-medium">
                          {outfit.accessories}
                        </p>
                      </div>
                    </div>

                    {/* Footer affirmation notes */}
                    <div className="p-4 bg-[#FAF8F5] border-t border-primary/5 space-y-3">
                      <div className="p-3 bg-white border border-primary/5 text-[10px] text-accent leading-relaxed italic rounded-none flex items-start gap-1.5 font-sans font-light">
                        <Info className="w-3.5 h-3.5 flex-shrink-0 animate-pulse mt-0.5" />
                        <span>{outfit.comfortConfidence || "Elevating your stature and natural cultural balance."}</span>
                      </div>
                      <button
                        onClick={() => handleCopySingle(outfit, index)}
                        className="w-full py-2 bg-primary text-secondary hover:bg-accent text-[10px] uppercase font-bold tracking-widest transition-all rounded-none cursor-pointer inline-flex items-center justify-center gap-1.5"
                      >
                        <Check className="w-3.5 h-3.5 text-highlight" />
                        <span>{copiedIndex === index ? "Copied Outfit!" : "Copy Outfit Specs"}</span>
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
