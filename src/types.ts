export type AppView = 'SPLASH' | 'HOME' | 'INPUT' | 'RESULTS' | 'MOOD_BOARD' | 'CHARACTER' | 'UPLOAD' | 'PREFERENCES';

export interface Outfit {
  name: string;
  clothingDescription: string;
  styleExplanation: string;
  colorCombination: string;
  accessories: string;
  fabricSuggestion?: string;
  comfortConfidence?: string;
}

export type FashionStyle = 'Eastern' | 'Western' | 'Fusion' | 'Streetwear' | 'Luxury' | 'Costume' | 'Other';

export interface OutfitRequest {
  occasion: string;
  style: FashionStyle;
  customStyle?: string;
  bodyType?: string;
  stylePreference: string;
  budget?: number;
  description: string;
}

export interface MoodBoard {
  title: string;
  conceptStatement: string;
  colorPalette: {
    name: string;
    hexes: string[];
  };
  fabrics: {
    name: string;
    textureDescription: string;
    imageUrl?: string;
  }[];
  aestheticKeys: string[];
  keyGarments: string[];
  summary: string;
}

export interface CharacterScene {
  title: string;
  emotionalTone: string;
  outfitDetails: string;
  colorPsychology: string;
}

export interface CharacterWardrobe {
  characterName: string;
  storySetting: string;
  overview: string;
  personalityAesthetics: string;
  scenes: CharacterScene[];
  keyElements: string[];
}

export interface AnalysisResult {
  styleDetected: string;
  matchingOutfitsSuggestion: string;
  suggestionsForImprovement: string;
  variations: string[];
}
