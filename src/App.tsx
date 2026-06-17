import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, 
  Languages, 
  Heart, 
  User, 
  Settings, 
  Shirt, 
  Layers, 
  Film, 
  Upload, 
  Menu 
} from "lucide-react";
import { AppView, Outfit, MoodBoard, CharacterWardrobe, AnalysisResult } from "./types";

// Modular Panel imports
import Splash from "./components/Splash";
import Dashboard from "./components/Dashboard";
import OutfitCreator from "./components/OutfitCreator";
import MoodBoardGenerator from "./components/MoodBoardGenerator";
import CharacterStudio from "./components/CharacterStudio";
import UploadAnalyzer from "./components/UploadAnalyzer";
import ProfilePreferences from "./components/ProfilePreferences";

const LANGUAGES = ["English", "Français", "العربية", "Urdu / Urdu", "Español", "Mandarin", "Hindi"];

export default function App() {
  const [view, setView] = useState<AppView>('SPLASH');
  const [currentLanguage, setCurrentLanguage] = useState("English");
  
  // Local states with initialization loaders
  const [savedOutfits, setSavedOutfits] = useState<{ outfit: Outfit; style: string; date: string }[]>([]);
  const [savedMoodBoards, setSavedMoodBoards] = useState<MoodBoard[]>([]);
  const [savedWardrobes, setSavedWardrobes] = useState<CharacterWardrobe[]>([]);
  const [savedAnalyses, setSavedAnalyses] = useState<{ image: string; result: AnalysisResult; date: string }[]>([]);

  // Load favorites and archives from localStorage on boot
  useEffect(() => {
    try {
      const outfits = localStorage.getItem("modeva_outfits");
      if (outfits) setSavedOutfits(JSON.parse(outfits));

      const boards = localStorage.getItem("modeva_boards");
      if (boards) setSavedMoodBoards(JSON.parse(boards));

      const robes = localStorage.getItem("modeva_wardrobes");
      if (robes) setSavedWardrobes(JSON.parse(robes));

      const scans = localStorage.getItem("modeva_scans");
      if (scans) setSavedAnalyses(JSON.parse(scans));

      const lang = localStorage.getItem("modeva_lang");
      if (lang) setCurrentLanguage(lang);
    } catch (e) {
      console.error("Local preferences load failure:", e);
    }
  }, []);

  // Sync methods to localStorage
  const handleSaveOutfit = (outfit: Outfit, style: string) => {
    setSavedOutfits((prev) => {
      // Avoid duplicate favorites by checking name
      const exists = prev.some(item => item.outfit.name === outfit.name);
      if (exists) {
        // Toggle remove if already favorited
        const filtered = prev.filter(item => item.outfit.name !== outfit.name);
        localStorage.setItem("modeva_outfits", JSON.stringify(filtered));
        return filtered;
      }
      
      const updated = [
        {
          outfit,
          style,
          date: new Date().toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
        },
        ...prev
      ];
      localStorage.setItem("modeva_outfits", JSON.stringify(updated));
      return updated;
    });
  };

  const handleSaveMoodBoard = (board: MoodBoard) => {
    setSavedMoodBoards((prev) => {
      const exists = prev.some(b => b.title === board.title);
      if (exists) return prev;
      const updated = [board, ...prev];
      localStorage.setItem("modeva_boards", JSON.stringify(updated));
      return updated;
    });
  };

  const handleSaveWardrobe = (wardrobe: CharacterWardrobe) => {
    setSavedWardrobes((prev) => {
      const exists = prev.some(w => w.characterName === wardrobe.characterName);
      if (exists) return prev;
      const updated = [wardrobe, ...prev];
      localStorage.setItem("modeva_wardrobes", JSON.stringify(updated));
      return updated;
    });
  };

  const handleSaveAnalysis = (image: string, result: AnalysisResult) => {
    setSavedAnalyses((prev) => {
      const exists = prev.some(s => s.result.styleDetected === result.styleDetected);
      if (exists) return prev;
      const updated = [
        {
          image,
          result,
          date: new Date().toLocaleDateString(undefined, { month: "short", day: "numeric" })
        },
        ...prev
      ];
      localStorage.setItem("modeva_scans", JSON.stringify(updated));
      return updated;
    });
  };

  const handleSaveLang = (lang: string) => {
    setCurrentLanguage(lang);
    localStorage.setItem("modeva_lang", lang);
  };

  const clearAllData = () => {
    setSavedOutfits([]);
    setSavedMoodBoards([]);
    setSavedWardrobes([]);
    setSavedAnalyses([]);
    localStorage.removeItem("modeva_outfits");
    localStorage.removeItem("modeva_boards");
    localStorage.removeItem("modeva_wardrobes");
    localStorage.removeItem("modeva_scans");
  };

  return (
    <div className="min-h-screen bg-[#F6F1E8] flex flex-col font-sans antialiased text-[#0B0B0F] selection:bg-[#7C5CFF] selection:text-white" id="modeva-root-frame">
      
      {/* 1. Page 0 Splash Screen Overlay */}
      <AnimatePresence mode="wait">
        {view === 'SPLASH' && (
          <motion.div key="splash" className="fixed inset-0 z-50 bg-[#0B0B0F]" initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
            <Splash onComplete={() => setView('HOME')} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Top Editorial Navigation Header */}
      {view !== 'SPLASH' && (
        <header className="border-b border-[#0B0B0F]/10 py-5 bg-[#F6F1E8] sticky top-0 z-40 backdrop-blur-md bg-opacity-95" id="modeva-vogue-header">
          <div className="max-w-6xl mx-auto px-4 flex justify-between items-center whitespace-nowrap">
            
            {/* Logo area */}
            <div 
              onClick={() => setView('HOME')}
              className="flex items-center gap-3 cursor-pointer select-none group"
              id="top-branding-badge"
            >
              {/* Specialized visual M logo mark */}
              <div className="w-8 h-8 rounded-none border border-[#0B0B0F]/10 flex items-center justify-center font-serif text-lg font-bold group-hover:bg-[#0B0B0F] group-hover:text-secondary transition-all">
                M
              </div>
              <div className="space-y-0 text-left">
                <span className="font-serif text-xl tracking-[0.25em] font-light uppercase mr-[-0.25em] block leading-none">MODEVA</span>
                <span className="text-[7.5px] font-mono tracking-widest text-[#A0A0A0] uppercase block leading-none pt-0.5">Global Couture</span>
              </div>
            </div>

            {/* Middle Nav Links */}
            <nav className="hidden md:flex gap-8 text-[10px] uppercase font-bold tracking-widest text-[#0B0B0F]/70" id="vogue-menu-links">
              <button 
                onClick={() => setView('INPUT')} 
                className={`hover:text-[#7C5CFF] cursor-pointer inline-flex items-center gap-1 ${view === 'INPUT' ? "text-[#7C5CFF]" : ""}`}
              >
                <Shirt className="w-3.5 h-3.5" />
                <span>Stylist</span>
              </button>
              <button 
                onClick={() => setView('MOOD_BOARD')} 
                className={`hover:text-[#D4AF37] cursor-pointer inline-flex items-center gap-1 ${view === 'MOOD_BOARD' ? "text-[#D4AF37]" : ""}`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Mood Board</span>
              </button>
              <button 
                onClick={() => setView('CHARACTER')} 
                className={`hover:text-[#7C5CFF] cursor-pointer inline-flex items-center gap-1 ${view === 'CHARACTER' ? "text-[#7C5CFF]" : ""}`}
              >
                <Film className="w-3.5 h-3.5" />
                <span>Lookbooks</span>
              </button>
              <button 
                onClick={() => setView('UPLOAD')} 
                className={`hover:text-[#D4AF37] cursor-pointer inline-flex items-center gap-1 ${view === 'UPLOAD' ? "text-[#D4AF37]" : ""}`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Scanner</span>
              </button>
            </nav>

            {/* Right side Profile controls */}
            <div className="flex items-center gap-2" id="vogue-nav-right">
              <button
                onClick={() => setView('PREFERENCES')}
                className="flex items-center gap-1.5 border border-[#0B0B0F]/15 bg-white hover:bg-neutral-50 px-4 py-2 font-bold text-[9px] uppercase tracking-widest cursor-pointer group"
                id="profile-anchor"
              >
                <Settings className="w-3.5 h-3.5 text-accent group-hover:rotate-45 transition-transform" />
                <span className="hidden sm:inline">Preferences</span>
              </button>
            </div>

          </div>
        </header>
      )}

      {/* 3. Main Multi-Page Mount View Port */}
      {view !== 'SPLASH' && (
        <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 relative z-10" id="main-magazine-canvas">
          
          <AnimatePresence mode="wait">
            
            {/* VIEW 1: HOME */}
            {view === 'HOME' && (
              <motion.div key="home" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
                <Dashboard 
                  setView={setView} 
                  savedOutfits={savedOutfits} 
                />
              </motion.div>
            )}

            {/* VIEW 2: OUTFIT CREATOR */}
            {view === 'INPUT' && (
              <motion.div key="stylist" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
                <OutfitCreator
                  onBack={() => setView('HOME')}
                  onSave={handleSaveOutfit}
                  savedOutfits={savedOutfits}
                  currentLanguage={currentLanguage}
                />
              </motion.div>
            )}

            {/* VIEW 3: MOOD BOARD */}
            {view === 'MOOD_BOARD' && (
              <motion.div key="moodboard" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
                <MoodBoardGenerator
                  onBack={() => setView('HOME')}
                  onSaveMoodBoard={handleSaveMoodBoard}
                  savedMoodBoards={savedMoodBoards}
                  currentLanguage={currentLanguage}
                />
              </motion.div>
            )}

            {/* VIEW 4: CHARACTER DESIGN */}
            {view === 'CHARACTER' && (
              <motion.div key="character-studio" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
                <CharacterStudio
                  onBack={() => setView('HOME')}
                  onSaveWardrobe={handleSaveWardrobe}
                  savedWardrobes={savedWardrobes}
                />
              </motion.div>
            )}

            {/* VIEW 5: UPLOAD & ANALYSIS */}
            {view === 'UPLOAD' && (
              <motion.div key="analyzer" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
                <UploadAnalyzer
                  onBack={() => setView('HOME')}
                  savedAnalyses={savedAnalyses}
                  onSaveAnalysis={handleSaveAnalysis}
                />
              </motion.div>
            )}

            {/* VIEW 6: PREFERENCES & SETTINGS */}
            {view === 'PREFERENCES' && (
              <motion.div key="preferences" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
                <ProfilePreferences
                  onBack={() => setView('HOME')}
                  languages={LANGUAGES}
                  currentLanguage={currentLanguage}
                  onChangeLanguage={handleSaveLang}
                  savedOutfits={savedOutfits}
                  savedMoodBoards={savedMoodBoards}
                  savedWardrobes={savedWardrobes}
                  savedAnalyses={savedAnalyses}
                  onClearAll={clearAllData}
                />
              </motion.div>
            )}

          </AnimatePresence>

        </main>
      )}

      {/* 4. Luxury Footer Accent bar */}
      {view !== 'SPLASH' && (
        <footer className="border-t border-[#0B0B0F]/10 py-6 text-center text-[10px] font-mono text-neutral-gray tracking-widest bg-white z-20 mt-auto" id="application-editorial-footer">
          <p>© MODEVA PREMIUM MVP ━━━━━━━━ INTELLECTUAL PATTERNS IN FASHION TECHNOLOGY</p>
        </footer>
      )}

    </div>
  );
}
