import React from "react";
import { motion } from "motion/react";
import { 
  Sparkles, 
  ArrowRight, 
  Layers, 
  Shirt, 
  Film, 
  Upload, 
  Compass, 
  Palette, 
  Heart,
  TrendingUp
} from "lucide-react";
import { AppView, Outfit } from "../types";

interface DashboardProps {
  setView: (view: AppView) => void;
  savedOutfits: { outfit: Outfit; style: string; date: string }[];
}

const TRENDING_ESTHETICS = [
  {
    title: "Kyoto Autumn Zen",
    style: "Fusion",
    desc: "A stunning marriage of tailored wool trousers, crisp ivory cotton shirts, and rust-toned unstructured silk haori jackets inspired by fall in Gion.",
    colors: ["#8E693C", "#0B0B0F", "#FAF8F5", "#AB8351"],
    tag: "Traditional + Contemporary"
  },
  {
    title: "Silk Road Odyssey",
    style: "Eastern Traditional",
    desc: "A rich silk jamawar sherwani jacket worn over lightweight organic pashmina kurtas with pleated churidar silhouettes and leather mojari slip-ons.",
    colors: ["#7C5CFF", "#D4AF37", "#2C2C2C", "#FAF8F5"],
    tag: "Cultural Heritage"
  },
  {
    title: "Rive Gauche Minimal",
    style: "Western Minimal",
    desc: "Over-sized cashmere trench coats in deep camel color, paired with sand pleated slacks, minimal leather bucket bags, and organic metal accessories.",
    colors: ["#D4AF37", "#DDD8CF", "#FAF8F5", "#0B0B0F"],
    tag: "European Clean"
  },
  {
    title: "Aero Shanghai Streetwear",
    style: "Fusion Cyberpunk",
    desc: "Heavyweight techwear utility vests worn over high-collar qipao dresses with traditional dragon brocades and electric neon sneakers.",
    colors: ["#0B0B0F", "#7C5CFF", "#D4AF37", "#DDD8CF"],
    tag: "Avant-Garde Look"
  }
];

export default function Dashboard({ setView, savedOutfits }: DashboardProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-12 pb-16"
      id="modeva-dashboard"
    >
      {/* Editorial Hero Announcement Banner */}
      <section className="relative overflow-hidden border-b border-primary/10 py-12 md:py-16 bg-gradient-to-b from-primary/[0.02] to-transparent" id="dashboard-hero">
        <div className="absolute top-0 right-0 w-80 h-80 bg-accent/5 rounded-full filter blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-highlight/5 rounded-full filter blur-3xl pointer-events-none" />
        
        <div className="text-center space-y-6 max-w-2xl mx-auto px-4 z-10 relative">
          <p className="text-[10px] uppercase tracking-[0.3em] text-accent font-bold" id="hero-tagline">
            Your Global AI Fashion Intelligence
          </p>
          <h2 className="font-serif text-4xl md:text-6xl font-light tracking-tight text-primary leading-[1.12]" id="hero-title">
            Drape Yourself in <br />
            <span className="italic font-normal font-serif text-primary/80">Intelligent Artistry</span>
          </h2>
          <p className="text-xs md:text-sm text-neutral-gray max-w-lg mx-auto font-light leading-relaxed">
            Welcome to Modeva. Input what is on your calendar in any language, and discover custom high-end outfits, full mood boards, or screenwriters&apos; costume wardrobes curated instantly.
          </p>
          <div className="pt-4 flex justify-center">
            <button
              onClick={() => setView('INPUT')}
              className="bg-primary text-secondary hover:bg-highlight hover:text-primary transition-all duration-300 px-8 py-3.5 flex items-center gap-3 font-bold text-xs uppercase tracking-widest cursor-pointer shadow-lg rounded-none"
              id="hero-cta-btn"
            >
              <span>Begin Bespoke Styling</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Main Core Channels Bento Grid */}
      <section className="max-w-6xl mx-auto px-4 space-y-4" id="dashboard-bento">
        <div>
          <p className="text-[10px] uppercase tracking-widest text-[#A0A0A0]" id="bento-header">MODEVA CORE STUDIOS</p>
          <h3 className="font-serif text-2xl tracking-normal font-light">Interactive Frameworks</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Channel 1: Personal Stylist */}
          <div 
            onClick={() => setView('INPUT')}
            className="md:col-span-6 bg-[#FAF8F5] border border-primary/10 p-6 flex flex-col justify-between hover:border-accent hover:shadow-xl transition-all duration-300 cursor-pointer group rounded-none h-64"
          >
            <div className="flex justify-between items-start">
              <div className="p-3 bg-accent/10 text-accent rounded-none">
                <Shirt className="w-5 h-5" />
              </div>
              <span className="text-[8px] font-mono tracking-widest text-neutral-gray border border-primary/10 px-2 py-0.5">STUDIO 01</span>
            </div>
            <div>
              <h4 className="font-serif text-xl font-normal text-primary mb-1 inline-flex items-center gap-2 group-hover:text-accent">
                Bespoke Wardrobe Stylist
                <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1.5 transition-all" />
              </h4>
              <p className="text-xs text-neutral-gray leading-relaxed font-light">
                Generate 3 custom outfits for cultural, casual, wedding, or boardroom occasions. Supports any language natively.
              </p>
            </div>
          </div>

          {/* Channel 2: Mood Board */}
          <div 
            onClick={() => setView('MOOD_BOARD')}
            className="md:col-span-6 bg-[#FAF8F5] border border-primary/10 p-6 flex flex-col justify-between hover:border-highlight hover:shadow-xl transition-all duration-300 cursor-pointer group rounded-none h-64"
          >
            <div className="flex justify-between items-start">
              <div className="p-3 bg-highlight/10 text-highlight">
                <Layers className="w-5 h-5" />
              </div>
              <span className="text-[8px] font-mono tracking-widest text-neutral-gray border border-primary/10 px-2 py-0.5">STUDIO 02</span>
            </div>
            <div>
              <h4 className="font-serif text-xl font-normal text-primary mb-1 inline-flex items-center gap-2 group-hover:text-highlight">
                Tactile Mood Board Generator
                <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1.5 transition-all" />
              </h4>
              <p className="text-xs text-neutral-gray leading-relaxed font-light">
                Discover high-fashion color palette swatches, tactile fabric coordinates, aesthetic notes, and Vogue tips.
              </p>
            </div>
          </div>

          {/* Channel 3: Production Studio */}
          <div 
            onClick={() => setView('CHARACTER')}
            className="md:col-span-7 bg-[#FAF8F5] border border-primary/10 p-6 flex flex-col justify-between hover:border-accent hover:shadow-xl transition-all duration-300 cursor-pointer group rounded-none h-60"
          >
            <div className="flex justify-between items-start">
              <div className="p-3 bg-accent/10 text-accent">
                <Film className="w-5 h-5" />
              </div>
              <span className="text-[8px] font-mono tracking-widest text-neutral-gray border border-primary/10 px-2 py-0.5">STUDIO 03</span>
            </div>
            <div>
              <h4 className="font-serif text-lg font-normal text-primary mb-1 inline-flex items-center gap-2 group-hover:text-accent">
                Character Wardrobe Studio
                <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1.5 transition-all" />
              </h4>
              <p className="text-xs text-neutral-gray leading-relaxed font-light">
                For costumers and storytellers. Design multi-scene wardrobes based on personality traits, settings, and emotional frequencies.
              </p>
            </div>
          </div>

          {/* Channel 4: Image Analytics */}
          <div 
            onClick={() => setView('UPLOAD')}
            className="md:col-span-5 bg-[#FAF8F5] border border-primary/10 p-6 flex flex-col justify-between hover:border-highlight hover:shadow-xl transition-all duration-300 pointer-events-auto cursor-pointer group rounded-none h-60"
          >
            <div className="flex justify-between items-start">
              <div className="p-3 bg-highlight/10 text-highlight">
                <Upload className="w-5 h-5" />
              </div>
              <span className="text-[8px] font-mono tracking-widest text-neutral-gray border border-primary/10 px-2 py-0.5">STUDIO 04</span>
            </div>
            <div>
              <h4 className="font-serif text-lg font-normal text-primary mb-1 inline-flex items-center gap-2 group-hover:text-highlight">
                Multimodal Image Scanner
                <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1.5 transition-all" />
              </h4>
              <p className="text-xs text-neutral-gray leading-relaxed font-light">
                Upload images of clothes or inspiration, and let Modeva AI detect styles, improvements, and coordinates.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Save Outfits Quick Preview */}
      {savedOutfits.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 space-y-4" id="dashboard-recent-saves">
          <div className="flex justify-between items-end border-b border-primary/10 pb-2">
            <div>
              <p className="text-[10px] uppercase tracking-widest text-[#A0A0A0]">PORTFOLIO LOGS</p>
              <h3 className="font-serif text-xl tracking-normal">Your Handpicked Creations</h3>
            </div>
            <button 
              onClick={() => setView('PREFERENCES')}
              className="text-[10px] uppercase tracking-wider text-accent font-bold hover:underline"
            >
              See saved library ({savedOutfits.length})
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {savedOutfits.slice(0, 3).map((saved, idx) => (
              <div key={idx} className="bg-white border border-primary/5 p-4 space-y-3 shadow-xs">
                <div className="flex justify-between text-[9px] text-[#A0A0A0] font-mono border-b border-primary/5 pb-1">
                  <span>{saved.style} SILHOUETTE</span>
                  <span>{saved.date}</span>
                </div>
                <h5 className="font-serif text-base font-semibold italic text-primary">{saved.outfit.name}</h5>
                <p className="text-xs text-neutral-gray line-clamp-3 font-light leading-relaxed">
                  {saved.outfit.clothingDescription}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Trending Style Aesthetics List */}
      <section className="max-w-6xl mx-auto px-4 space-y-6" id="dashboard-trending">
        <div className="flex items-center gap-2 border-b border-primary/10 pb-2">
          <TrendingUp className="w-5 h-5 text-accent" />
          <div>
            <span className="text-[9px] uppercase tracking-wider text-[#A0A0A0] font-mono block leading-none">GLOBAL CURATIONS</span>
            <h3 className="font-serif text-xl tracking-normal">Trending Style Aesthetics</h3>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4" id="trending-grid">
          {TRENDING_ESTHETICS.map((trend, idx) => (
            <div 
              key={idx} 
              className="bg-[#FAF8F5] border border-primary/5 p-5 space-y-4 flex flex-col justify-between shadow-xs hover:border-primary/20 transition-all rounded-none"
            >
              <div className="space-y-2">
                <div className="flex justify-between items-center text-[8px] font-mono uppercase tracking-widest text-neutral-gray">
                  <span>{trend.style}</span>
                  <span className="text-accent font-bold">{trend.tag}</span>
                </div>
                <h4 className="font-serif text-md font-semibold text-primary">{trend.title}</h4>
                <p className="text-xs text-neutral-gray leading-relaxed font-light">
                  {trend.desc}
                </p>
              </div>

              {/* Color dots Swatch */}
              <div className="flex items-center gap-1.5 pt-3 border-t border-primary/5">
                {trend.colors.map((c, i) => (
                  <div 
                    key={i} 
                    className="w-3.5 h-3.5 rounded-full border border-primary/10" 
                    style={{ backgroundColor: c }} 
                    title={c} 
                  />
                ))}
                <span className="text-[9px] text-[#A0A0A0] ml-1 uppercase font-mono tracking-wider">Palette</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </motion.div>
  );
}
