import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Languages, 
  Trash2, 
  ArrowLeft, 
  Heart, 
  Layers, 
  Film, 
  Eye, 
  Check, 
  Smartphone,
  Save,
  BookOpen
} from "lucide-react";
import { Outfit, MoodBoard, CharacterWardrobe, AnalysisResult } from "../types";

interface ProfilePreferencesProps {
  onBack: () => void;
  // Languages
  languages: string[];
  currentLanguage: string;
  onChangeLanguage: (lang: string) => void;
  // Collections/Archives
  savedOutfits: { outfit: Outfit; style: string; date: string }[];
  savedMoodBoards: MoodBoard[];
  savedWardrobes: CharacterWardrobe[];
  savedAnalyses: { image: string; result: AnalysisResult; date: string }[];
  // Actions
  onClearAll: () => void;
}

export default function ProfilePreferences({
  onBack,
  languages,
  currentLanguage,
  onChangeLanguage,
  savedOutfits,
  savedMoodBoards,
  savedWardrobes,
  savedAnalyses,
  onClearAll
}: ProfilePreferencesProps) {
  const [activeTab, setActiveTab] = useState<'OUTFITS' | 'MOODBOARDS' | 'WARDROBES' | 'SCANS'>('OUTFITS');
  const [clearConfirm, setClearConfirm] = useState(false);

  const handleClear = () => {
    onClearAll();
    setClearConfirm(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-4" id="profile-preferences">
      {/* Navigation upper header */}
      <div className="flex items-center justify-between border-b border-primary/10 pb-4 mb-8">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-xs text-primary/70 hover:text-primary uppercase tracking-[0.2em] font-bold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Exit Preferences</span>
        </button>
        <span className="font-serif text-lg italic text-[#7C5CFF]">Style Preferences Atelier</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Left Side: System settings/Language */}
        <div className="md:col-span-4 space-y-6">
          <div className="bg-white border border-primary/10 p-6 space-y-6 rounded-none">
            <h3 className="font-serif text-xl font-light text-primary border-b border-primary/5 pb-2">Atelier Settings</h3>
            
            {/* Language switch */}
            <div className="space-y-3">
              <label className="text-xs uppercase tracking-widest font-bold text-primary flex items-center gap-2">
                <Languages className="w-4 h-4 text-accent" />
                <span>Primary Language Voice</span>
              </label>
              <div className="flex flex-col gap-2" id="language-switches">
                {languages.map((lang) => {
                  const isCur = currentLanguage === lang;
                  return (
                    <button
                      key={lang}
                      onClick={() => onChangeLanguage(lang)}
                      className={`text-left text-xs px-4 py-2.5 transition-all flex items-center justify-between rounded-none cursor-pointer ${
                        isCur 
                        ? "bg-primary text-secondary font-bold" 
                        : "bg-[#FAF8F5] text-primary hover:bg-primary/5 border border-primary/5"
                      }`}
                    >
                      <span>{lang}</span>
                      {isCur && <Check className="w-3.5 h-3.5 text-[#D4AF37]" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Clear database caches */}
            <div className="border-t border-primary/5 pt-6 space-y-3">
              <div>
                <span className="text-xs uppercase tracking-widest font-bold text-[#A0A0A0] block">System Data</span>
                <p className="text-[10px] text-neutral-gray leading-relaxed font-light mt-1">
                  Once deleted, saved creations and language memories are cleared from standard client memory.
                </p>
              </div>

              {clearConfirm ? (
                <div className="space-y-2 p-3 bg-red-50 border border-red-500/10">
                  <p className="text-[10px] text-red-600 font-bold uppercase tracking-wider text-center">Are you absolute certain?</p>
                  <div className="flex gap-2">
                    <button 
                      onClick={handleClear}
                      className="flex-1 bg-red-600 text-white py-1.5 text-[10px] uppercase font-bold hover:bg-red-700 cursor-pointer"
                    >
                      Delete
                    </button>
                    <button 
                      onClick={() => setClearConfirm(false)}
                      className="flex-1 bg-primary text-white py-1.5 text-[10px] uppercase tracking-wider cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setClearConfirm(true)}
                  className="w-full py-2.5 border border-red-500/10 hover:bg-red-500/5 text-red-500 font-bold transition-all uppercase tracking-widest text-[10px] inline-flex items-center justify-center gap-2 rounded-none cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear Saved Records</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Saved collections archives layout (8 Cols) */}
        <div className="md:col-span-8 bg-white border border-primary/10 p-6 space-y-6">
          <div className="border-b border-primary/5 pb-2">
            <span className="text-[9px] uppercase tracking-widest font-mono text-neutral-gray">STUDIO ARCHIVES</span>
            <h3 className="font-serif text-2xl font-light text-primary">Your Designer Portfolio</h3>
          </div>

          {/* Collection Tab Headers */}
          <div className="flex border-b border-primary/10 overflow-x-auto gap-2 py-1" id="portfolio-tabs">
            <button
              onClick={() => setActiveTab('OUTFITS')}
              className={`pb-2.5 px-3 text-[10px] uppercase tracking-widest transition-all font-bold cursor-pointer inline-flex items-center gap-1.5 rounded-none shrink-0 ${
                activeTab === 'OUTFITS' ? "border-b-2 border-accent text-primary" : "text-[#A0A0A0] hover:text-primary"
              }`}
            >
              <Heart className="w-3.5 h-3.5" />
              <span>Outfits ({savedOutfits.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('MOODBOARDS')}
              className={`pb-2.5 px-3 text-[10px] uppercase tracking-widest transition-all font-bold cursor-pointer inline-flex items-center gap-1.5 rounded-none shrink-0 ${
                activeTab === 'MOODBOARDS' ? "border-b-2 border-highlight text-primary" : "text-[#A0A0A0] hover:text-primary"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Mood Boards ({savedMoodBoards.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('WARDROBES')}
              className={`pb-2.5 px-3 text-[10px] uppercase tracking-widest transition-all font-bold cursor-pointer inline-flex items-center gap-1.5 rounded-none shrink-0 ${
                activeTab === 'WARDROBES' ? "border-b-2 border-accent text-primary" : "text-[#A0A0A0] hover:text-primary"
              }`}
            >
              <Film className="w-3.5 h-3.5" />
              <span>Lookbooks ({savedWardrobes.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('SCANS')}
              className={`pb-2.5 px-3 text-[10px] uppercase tracking-widest transition-all font-bold cursor-pointer inline-flex items-center gap-1.5 rounded-none shrink-0 ${
                activeTab === 'SCANS' ? "border-b-2 border-highlight text-primary" : "text-[#A0A0A0] hover:text-primary"
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Analyses ({savedAnalyses.length})</span>
            </button>
          </div>

          <div className="pt-2">
            <AnimatePresence mode="wait">
              {/* OUTFITS TAB */}
              {activeTab === 'OUTFITS' && (
                <motion.div 
                  key="outfits"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-4"
                  id="tab-saved-outfits"
                >
                  {savedOutfits.length === 0 ? (
                    <p className="text-xs text-neutral-gray italic py-8 text-center font-light">Saved outfit suggestions will appear bookmarked here. Heart them on the recommendations screen.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {savedOutfits.map((s, idx) => (
                        <div key={idx} className="bg-[#FAF8F5] p-5 border border-primary/5 space-y-3 relative rounded-none">
                          <span className="absolute top-3 right-4 text-[7px] font-mono tracking-widest uppercase text-accent font-bold">
                            {s.style} Cut
                          </span>
                          <span className="text-[8px] font-mono tracking-widest uppercase text-neutral-gray block">
                            {s.date}
                          </span>
                          <h4 className="font-serif text-base italic leading-none text-primary font-semibold">{s.outfit.name}</h4>
                          <div className="space-y-1.5 text-xs text-primary leading-relaxed font-light">
                            <p><strong className="font-medium text-accent">Garment:</strong> {s.outfit.clothingDescription}</p>
                            <p><strong className="font-medium text-[#7C5CFF]">Textures:</strong> {s.outfit.fabricSuggestion || "Linen weave blend"}</p>
                            <p><strong className="font-medium text-highlight">Accessories:</strong> {s.outfit.accessories}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

              {/* MOODBOARDS TAB */}
              {activeTab === 'MOODBOARDS' && (
                <motion.div 
                  key="moodboards"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-4"
                  id="tab-saved-moodboards"
                >
                  {savedMoodBoards.length === 0 ? (
                    <p className="text-xs text-neutral-gray italic py-8 text-center font-light">Saved visual and tactile board specs will appear cataloged here.</p>
                  ) : (
                    <div className="space-y-4">
                      {savedMoodBoards.map((mb, idx) => (
                        <div key={idx} className="bg-[#FAF8F5] p-5 border border-primary/5 space-y-3 rounded-none">
                          <h4 className="font-serif text-lg leading-none italic font-semibold text-primary">Board: &quot;{mb.title}&quot;</h4>
                          <p className="text-xs text-[#606060] font-light leading-relaxed">{mb.conceptStatement}</p>
                          
                          <div className="flex gap-1 items-center pt-2">
                            {mb.colorPalette.hexes.map((h, i) => (
                              <div key={i} className="w-5 h-5 border border-primary/10 shadow-xs" style={{ backgroundColor: h }} title={h} />
                            ))}
                            <span className="text-[10px] text-neutral-gray font-mono ml-2 uppercase">Color palette</span>
                          </div>

                          <div className="border-t border-primary/5 pt-3 space-y-1">
                            <span className="text-[9px] uppercase tracking-widest font-bold text-accent block">Featured Fabrics:</span>
                            <div className="flex flex-wrap gap-2 text-xs">
                              {mb.fabrics.map((f, i) => (
                                <span key={i} className="border border-primary/10 bg-white px-2 py-1 italic font-serif">
                                  {f.name}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

              {/* WARDROBES TAB */}
              {activeTab === 'WARDROBES' && (
                <motion.div 
                  key="wardrobes"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-4"
                  id="tab-saved-wardrobes"
                >
                  {savedWardrobes.length === 0 ? (
                    <p className="text-xs text-neutral-gray italic py-8 text-center font-light">Archived costume lookbooks for creative screenwriting will appear listed here.</p>
                  ) : (
                    <div className="space-y-4">
                      {savedWardrobes.map((w, idx) => (
                        <div key={idx} className="bg-[#FAF8F5] p-5 border border-primary/5 space-y-2 rounded-none">
                          <h4 className="font-serif text-lg leading-none italic font-semibold text-primary">Character codex: &quot;{w.characterName}&quot;</h4>
                          <p className="text-xs text-[#606060] font-light leading-relaxed mb-3">{w.overview}</p>
                          <div className="flex flex-wrap gap-1.5">
                            {w.keyElements.map((m, i) => (
                              <span key={i} className="text-[10px] bg-white border px-2.5 py-1 uppercase tracking-widest font-mono">
                                {m}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

              {/* SCANS TAB */}
              {activeTab === 'SCANS' && (
                <motion.div 
                  key="scans"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-4"
                  id="tab-saved-scans"
                >
                  {savedAnalyses.length === 0 ? (
                    <p className="text-xs text-neutral-gray italic py-8 text-center font-light">Inspected wardrobe photographs look reports will appear archived here.</p>
                  ) : (
                    <div className="space-y-4">
                      {savedAnalyses.map((s, idx) => (
                        <div key={idx} className="bg-[#FAF8F5] p-5 border border-primary/5 flex flex-col sm:flex-row gap-4 rounded-none">
                          <div className="w-24 h-24 bg-primary/5 border border-primary/5 shrink-0 overflow-hidden">
                            <img src={s.image} alt="archive scanned item" referrerPolicy="no-referrer" className="w-full h-full object-cover grayscale contrast-110" />
                          </div>
                          <div className="space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-[8px] font-mono tracking-widest text-[#7C5CFF] font-bold">SCAN INDEX {idx + 1}</span>
                              <span className="text-[8px] font-mono text-neutral-gray">{s.date}</span>
                            </div>
                            <h4 className="font-serif text-md font-semibold text-primary">{s.result.styleDetected}</h4>
                            <p className="text-xs text-[#606060] font-light font-sans line-clamp-3 leading-relaxed">{s.result.matchingOutfitsSuggestion}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
