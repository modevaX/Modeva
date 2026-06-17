import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Upload, 
  ArrowLeft, 
  RotateCcw, 
  Sparkles, 
  Eye, 
  Check, 
  AlertCircle,
  Shirt,
  Info
} from "lucide-react";
import { AnalysisResult } from "../types";

interface UploadAnalyzerProps {
  onBack: () => void;
  savedAnalyses: { image: string; result: AnalysisResult; date: string }[];
  onSaveAnalysis: (image: string, result: AnalysisResult) => void;
}

export default function UploadAnalyzer({ onBack, savedAnalyses, onSaveAnalysis }: UploadAnalyzerProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [customText, setCustomText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // File loading converter
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setupFile(e.target.files[0]);
    }
  };

  const setupFile = (file: File) => {
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
    setError(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setupFile(e.dataTransfer.files[0]);
    }
  };

  const triggerSelect = () => {
    fileInputRef.current?.click();
  };

  const handleUploadAndAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imagePreview && !customText.trim()) {
      setError("Please drop/select a clothing image, or describe it first.");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    setSaveSuccess(false);

    try {
      let rawBase64 = "";
      let mimeType = "";

      if (imagePreview) {
        // Strip data header to get clean base64 string
        const parts = imagePreview.split(",");
        rawBase64 = parts[1] || "";
        const mimeMatch = parts[0].match(/:(.*?);/);
        mimeType = mimeMatch ? mimeMatch[1] : "image/jpeg";
      }

      const response = await fetch("/api/analyze-upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: rawBase64,
          mimeType,
          description: customText,
          preferLanguage: "Auto-detect"
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to scan garment.");
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred during deep vision wardrobe inspection.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveResult = () => {
    if (!result || !imagePreview) return;
    onSaveAnalysis(imagePreview, result);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  const resetAll = () => {
    setSelectedFile(null);
    setImagePreview(null);
    setCustomText("");
    setResult(null);
    setError(null);
  };

  return (
    <div className="max-w-6xl mx-auto px-4" id="upload-analyzer">
      {/* Navbar segment */}
      <div className="flex items-center justify-between border-b border-primary/10 pb-4 mb-6">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-xs text-primary/70 hover:text-primary uppercase tracking-[0.2em] font-bold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Exit Scanner</span>
        </button>
        <span className="font-serif text-lg italic text-[#7C5CFF]">Vision inspection Atelier</span>
      </div>

      <AnimatePresence mode="wait">
        {!loading && !result && (
          <motion.div 
            key="input-screen"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 md:grid-cols-12 gap-8 animate"
          >
            {/* Guide left (4 Cols) */}
            <div className="md:col-span-4 space-y-6">
              <div className="space-y-2">
                <span className="text-[10px] font-mono tracking-widest text-[#7C5CFF] uppercase block">Studio Channel 04</span>
                <h3 className="font-serif text-3xl font-light text-primary">Wardrobe Inspector</h3>
                <p className="text-xs text-neutral-gray leading-relaxed font-light">
                  Drop in a photograph of an item/garment from your actual wardrobe, or an inspirational fashion design snapshot. Our multimodal vision model scans patterns, sleeve silhouettes, textures, and computes styled pairings + improvement coordinates.
                </p>
              </div>

              {/* Saved analyses count */}
              {savedAnalyses.length > 0 && (
                <div className="bg-[#FAF8F5] border border-primary/10 p-5 space-y-3">
                  <span className="text-[9px] uppercase tracking-widest text-neutral-gray font-mono block border-b border-primary/5 pb-1">Scanned Records</span>
                  <div className="flex items-center justify-between text-xs font-light">
                    <span>Scanned items cataloged:</span>
                    <span className="bg-primary/5 px-2 py-0.5 border font-mono font-bold text-accent">{savedAnalyses.length} Items</span>
                  </div>
                </div>
              )}
            </div>

            {/* Form right (8 Cols) */}
            <form onSubmit={handleUploadAndAnalyze} className="md:col-span-8 bg-white border border-primary/10 p-6 md:p-10 space-y-6" id="photo-upload-form">
              
              {/* Image drag-drop viewport */}
              <div 
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={triggerSelect}
                className={`border-2 border-dashed aspect-video flex flex-col items-center justify-center cursor-pointer transition-all p-6 text-center group relative rounded-none ${
                  isDragOver 
                  ? "border-[#7C5CFF] bg-[#7C5CFF]/5" 
                  : imagePreview 
                  ? "border-primary/20 bg-[#FAF8F5]/50" 
                  : "border-primary/15 bg-[#FAF8F5] hover:border-[#7C5CFF]/50"
                }`}
                id="viewport-uploader"
              >
                {/* File input tag hidden */}
                <input 
                  type="file" 
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden" 
                />

                <AnimatePresence mode="wait">
                  {imagePreview ? (
                    <motion.div 
                      key="preview" 
                      className="absolute inset-2 z-10"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      <img 
                        src={imagePreview} 
                        alt="Bespoke uploaded cloth" 
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain grayscale capitalize contrast-110" 
                      />
                      <div className="absolute bottom-2 right-2 bg-primary/80 backdrop-blur-xs text-[9px] text-[#FAF8F5] px-3 py-1 uppercase tracking-widest font-mono">
                        Item Added (Click to overwrite)
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div key="prompt" className="space-y-3">
                      <div className="p-4 bg-white border border-primary/5 mx-auto rounded-none w-14 h-14 flex items-center justify-center group-hover:scale-110 duration-200">
                        <Upload className="w-6 h-6 text-accent" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs uppercase tracking-widest font-bold text-primary">SELECT GARMENT PHOTO</p>
                        <p className="text-[10px] text-neutral-gray leading-relaxed font-light">Drag & drop or raw click. Supports JPG, PNG formats.</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Description text area */}
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest font-bold text-primary block">
                  Add Context or Fit Goal (Optional)
                </label>
                <textarea
                  rows={2}
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  placeholder="e.g. 'This is my classic linen blazer, how do I layer this for a summer party?' or 'یہ میرا ریشمی کرتا ہے، اس پر کون سے موزوں رنگ اچھے لگیں گے؟'"
                  className="w-full bg-[#FAF8F5] border border-primary/10 px-4 py-3 text-xs text-primary"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-primary text-secondary hover:bg-[#7C5CFF] duration-300 py-4 font-bold text-xs uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 rounded-none cursor-pointer"
              >
                <Eye className="w-4 h-4 text-[#D4AF37] animate-pulse" />
                <span>Initialize computer Vision Scan</span>
              </button>
            </form>
          </motion.div>
        )}

        {/* LOADING ANIMATED COMPUTER VISION CIRCULAR SCANNER SCREEN */}
        {loading && (
          <motion.div 
            key="loading-viewport"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-10 text-center space-y-6 max-w-sm mx-auto"
            id="viewport-scanning-loader"
          >
            {/* Real scanning card with line moving */}
            <div className="relative w-64 h-64 border border-primary/15 bg-[#FAF8F5] flex items-center justify-center overflow-hidden">
              {imagePreview && (
                <img 
                  src={imagePreview} 
                  alt="Analyzing cloth" 
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover grayscale opacity-45"
                />
              )}
              {/* Radial scanner moving line */}
              <motion.div 
                animate={{ y: [-130, 130] }}
                transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
                className="absolute w-full h-[3px] bg-accent/70 shadow-[0_0_15px_#7C5CFF]"
              />
              <div className="absolute inset-0 bg-[radial-gradient(#D4AF37_1px,transparent_1px)] [background-size:24px_24px] opacity-20" />
            </div>

            <div className="space-y-2">
              <h3 className="font-serif text-xl font-light">Analyzing Textile Properties...</h3>
              <p className="text-[11px] text-neutral-gray leading-relaxed font-light">
                Multimodal AI model is detecting weave density, estimating sleeve shape/cut boundaries, and formatting styled recommendations.
              </p>
            </div>
          </motion.div>
        )}

        {/* SCANNING ERROR */}
        {error && (
          <motion.div key="err" className="bg-white border border-primary/10 p-8 max-w-md mx-auto text-center space-y-4">
            <AlertCircle className="w-10 h-10 text-red-500 mx-auto" />
            <p className="text-xs text-neutral-gray">{error}</p>
            <button
              onClick={() => { setError(null); }}
              className="px-5 py-2 bg-primary text-secondary text-xs uppercase"
            >
              Back
            </button>
          </motion.div>
        )}

        {/* SCANNED REPORT CARD */}
        {!loading && !error && result && (
          <motion.div
            key="scan-results"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-8"
            id="scanned-garment-report"
          >
            {/* Header metadata display bar */}
            <div className="bg-[#FAF8F5] border border-primary/10 p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <span className="text-[8px] font-mono tracking-widest text-[#7C5CFF] uppercase block">Modeva Vision scan analysis</span>
                <h3 className="font-serif text-2xl text-primary font-light">Garment Inspection: <span className="italic font-normal">{result.styleDetected}</span></h3>
              </div>

              <div className="flex gap-2 w-full md:w-auto">
                <button
                  onClick={resetAll}
                  className="flex-1 md:flex-none border border-primary/10 bg-white hover:bg-primary/5 py-3 px-5 text-xs font-bold uppercase tracking-widest rounded-none cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 text-neutral-gray" />
                </button>
                {imagePreview && (
                  <button
                    onClick={handleSaveResult}
                    className="flex-1 md:flex-none bg-primary text-secondary hover:bg-accent py-3 px-5 text-xs font-bold uppercase tracking-widest inline-flex items-center justify-center gap-1.5 rounded-none cursor-pointer"
                  >
                    <Check className="w-4 h-4 text-[#D4AF37]" />
                    <span>{saveSuccess ? "Archived!" : "Archive Scan"}</span>
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              {/* Uploaded photo left (4 Cols) */}
              <div className="md:col-span-4 bg-white border border-primary/10 p-4 space-y-4">
                <span className="text-[9px] uppercase tracking-widest font-mono text-neutral-gray border-b border-primary/5 pb-1 block">Inspected Item Reference</span>
                {imagePreview ? (
                  <div className="overflow-hidden border border-primary/5 bg-[#FAF8F5] aspect-square relative">
                    <img 
                      src={imagePreview} 
                      alt="scanned element" 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover grayscale contrast-115"
                    />
                  </div>
                ) : (
                  <div className="aspect-square bg-primary/5 border border-primary/5 flex items-center justify-center">
                    <Shirt className="w-10 h-10 text-neutral-gray opacity-30" />
                  </div>
                )}
              </div>

              {/* Details card right (8 Cols) */}
              <div className="md:col-span-8 bg-white border border-primary/10 p-6 space-y-6">
                
                {/* 1. Tribe detected */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-accent font-bold">1. Detected Style tribe and Details</span>
                  <p className="text-xs text-primary leading-relaxed font-light">
                    {result.styleDetected}
                  </p>
                </div>

                {/* 2. Fitted pairing combinations */}
                <div className="space-y-1.5 border-t border-primary/5 pt-4">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-primary font-bold">2. Custom Outfit Combinations / coordinates</span>
                  <p className="text-xs text-primary leading-relaxed font-light">
                    {result.matchingOutfitsSuggestion}
                  </p>
                </div>

                {/* 3. Practical fits improvements */}
                <div className="space-y-1.5 border-t border-primary/5 pt-4">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-highlight font-bold">3. Tailored styling Layering Improvements</span>
                  <div className="p-4 bg-[#FAF8F5] text-xs text-primary leading-relaxed italic border-l-2 border-accent font-light">
                    {result.suggestionsForImprovement}
                  </div>
                </div>

                {/* 4. Look variations array list */}
                <div className="space-y-2 border-t border-primary/5 pt-4">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#606060] font-bold">4. Look Variations generated</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" id="scan-variations">
                    {result.variations.map((v, i) => (
                      <div key={i} className="p-3.5 bg-[#FAF8F5] border border-primary/5 text-[11px] text-primary italic font-serif relative rounded-none flex items-start gap-1">
                        <span className="text-[#D4AF37] font-bold mt-0.5">✦</span>
                        <span>{v}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
