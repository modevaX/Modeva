import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

let aiClient: GoogleGenAI | null = null;

function getGenAI() {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is not set. Please configure it in your Secrets/Settings.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Resilient wrapper for generateContent to handle 503 UNAVAILABLE or high demand transient errors
async function generateContentWithFallback(
  ai: GoogleGenAI,
  options: {
    model: string;
    contents: any;
    config?: any;
  }
) {
  const primaryModel = options.model;
  // Fallback registry for model redundancy
  let fallbackModel = "gemini-flash-latest";
  if (primaryModel === "gemini-2.5-flash-image") {
    fallbackModel = "gemini-3.1-flash-image";
  } else if (primaryModel === "gemini-flash-latest") {
    fallbackModel = "gemini-3.5-flash";
  }

  const modelsToTry = [primaryModel, fallbackModel];
  let lastError: any = null;

  for (const model of modelsToTry) {
    let retries = 3;
    let delay = 1000;
    while (retries > 0) {
      try {
        console.log(`[AI Request] Attempting generateContent with model: ${model} (Retries left: ${retries - 1})`);
        const res = await ai.models.generateContent({
          ...options,
          model: model,
        });
        return res;
      } catch (err: any) {
        lastError = err;
        const errMsg = String(err.message || err).toLowerCase();
        const status = err.status || (errMsg.includes("503") ? 503 : errMsg.includes("429") ? 429 : 0);
        
        const isTemporary = 
          status === 503 || 
          status === 429 || 
          errMsg.includes("unavailable") || 
          errMsg.includes("too many requests") || 
          errMsg.includes("high demand") || 
          errMsg.includes("resource exhausted") ||
          errMsg.includes("overloaded");

        if (isTemporary && retries > 1) {
          console.warn(`[AI Attempt Failed] Model ${model} returned transient error. Retrying in ${delay}ms... Error: ${err.message || err}`);
          await new Promise((resolve) => setTimeout(resolve, delay));
          delay *= 2; // Exponential backoff
          retries--;
        } else {
          console.error(`[AI Attempt Failed] Model ${model} failed critically or exhausted retries: ${err.message || err}`);
          break; // Break loop for this model, try fallback model in the outer loop
        }
      }
    }
  }

  throw lastError || new Error("All available generative models failed under current system load.");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Set limits for base64 image uploads
  app.use(express.json({ limit: "20mb" }));
  app.use(express.urlencoded({ limit: "20mb", extended: true }));

  // API Route: Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", app: "Modeva Premium MVP" });
  });

  // API Route: Outfit generator (Page 2 & 3)
  app.post("/api/generate", async (req: express.Request, res: express.Response) => {
    try {
      const { 
        occasion, 
        style, 
        customStyle, 
        bodyType, 
        stylePreference, 
        budget, 
        description, 
        preferLanguage 
      } = req.body;

      if (!occasion || !style) {
        return res.status(400).json({ error: "Occasion and Style framework are required fields." });
      }

      const ai = getGenAI();

      const prompt = `You are Modeva, an elite global fashion intelligence and designer.
Generate exactly 3 creative, high-end, and distinct outfit suggestions.

User Parameters:
- Occasion/Venue: ${occasion}
- Silhouette Framework: ${style} ${customStyle ? `(${customStyle})` : ""}
- Body Shape / Type: ${bodyType || "Representative of diverse proportions"} (Approach with supportive, affirming language, focus on visual balance, accentuating proportions, never judge)
- Preference Tribe: ${stylePreference || "Elegant"}
- Budget Context: ${budget ? `Flexible up to $${budget}` : "High Couture / Custom"}
- Personal requirements / descriptive ideas: ${description || "None specified"}
- Target Language: ${preferLanguage || "Auto-detect from inputs"}

CRITICAL LANGUAGE REQUIREMENT:
Analyze the input text ("${occasion}", "${description}"). If the user has entered their inputs or descriptions in a language other than English (such as French, Urdu, Arabic, Spanish, Chinese, Hindi, German, etc.), OR if preferLanguage is set to a specific language, you MUST generate and present all string responses inside the JSON (including 'name', 'clothingDescription', 'styleExplanation', 'colorCombination', 'accessories', 'fabricSuggestion', 'comfortConfidence') in that same language. Maintain high-end designer terminology. 

Format your output strictly according to the requested JSON response schema.`;

      const response = await generateContentWithFallback(ai, {
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are Modeva, an elite global fashion stylist specializing in Eastern, Western, Fusion, and costume aesthetics. You speak and design in all world languages, auto-detecting context seamlessly and responding with pristine creative descriptions. Never judge body types; foster instant style confidence.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              outfits: {
                type: Type.ARRAY,
                description: "List of exactly 3 descriptive fashion looks",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING, description: "Couture, evocative name for this suggestion" },
                    clothingDescription: { type: Type.STRING, description: "Complete breakdown of fabrics, garment cuts, and layers" },
                    styleExplanation: { type: Type.STRING, description: "Why this look works beautifully for this user and setting" },
                    colorCombination: { type: Type.STRING, description: "Explicit color names and advice on color blocking/gradients" },
                    accessories: { type: Type.STRING, description: "Accessories suggestion: shoes, bags, eyewear, jewelry" },
                    fabricSuggestion: { type: Type.STRING, description: "Sensory details of weave, drape, materials (linen, silk, velvet)" },
                    comfortConfidence: { type: Type.STRING, description: "Inspiring fashion assurance note highlighting ease of motion and confidence" }
                  },
                  required: ["name", "clothingDescription", "styleExplanation", "colorCombination", "accessories", "fabricSuggestion", "comfortConfidence"]
                }
              }
            },
            required: ["outfits"]
          }
        }
      });

      const text = response.text;
      if (!text) {
        throw new Error("Could not fetch a valid fashion styling response from Modeva AI");
      }

      res.json(JSON.parse(text));
    } catch (err: any) {
      console.error("Modeva Outfit generation error:", err);
      res.status(500).json({ error: err.message || "Failed to generate fashion options" });
    }
  });

  // API Route: Mood Board Generator (Page 4)
  app.post("/api/moodboard", async (req: express.Request, res: express.Response) => {
    try {
      const { prompt: userPrompt, stylePreference, preferLanguage } = req.body;

      if (!userPrompt) {
        return res.status(400).json({ error: "A theme or prompt is required for the mood board." });
      }

      const ai = getGenAI();

      const prompt = `You are Modeva's Creative Director. Generate a high-fashion visual and tactile mood board.
      
Theme/Keywords: ${userPrompt}
Style Angle: ${stylePreference || "High-End Minimalist"}
Target Language: ${preferLanguage || "Auto-detect"}

Format your response strictly to the JSON schema. All textual fields must match the preferred/detected language of the user inputs. Use exact hex codes for colors (e.g. #0B0B0F, #C5A880) and vivid texture names.`;

      const response = await generateContentWithFallback(ai, {
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are Modeva's Visionary Creative Director, building gorgeous Pinterest-Vogue-style mood boards and tactile design cards. Respond in the user's input language.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "Evocative mood board title" },
              conceptStatement: { type: Type.STRING, description: "Core aesthetic statement/concept philosophy" },
              colorPalette: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: "Creative name of this custom paint/shade collection" },
                  hexes: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Exactly 5 hexadecimal color codes (include leading #)"
                  }
                },
                required: ["name", "hexes"]
              },
              fabrics: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING, description: "Fabric name (e.g., Raw washed silk organza, heavy-knitted Bouclé)" },
                    textureDescription: { type: Type.STRING, description: "Sensory description of tactile surface dynamics" },
                    imageUrl: { type: Type.STRING, description: "Search query keyword representing this material" }
                  },
                  required: ["name", "textureDescription"]
                },
                description: "3 featured luxury materials/weaves"
              },
              aestheticKeys: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "3-4 stylized tags / key vibes"
              },
              keyGarments: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "3 signature clothing staples aligned with this mood"
              },
              summary: { type: Type.STRING, description: "Stylist's summary detailing how to style this mood seamlessly" }
            },
            required: ["title", "conceptStatement", "colorPalette", "fabrics", "aestheticKeys", "keyGarments", "summary"]
          }
        }
      });

      const text = response.text;
      if (!text) throw new Error("No response returned from the vision engine");
      res.json(JSON.parse(text));
    } catch (err: any) {
      console.error("Mood board error:", err);
      res.status(500).json({ error: err.message || "Failed to curate mood board" });
    }
  });

  // API Route: Character Wardrobe / Production Studio (Page 5)
  app.post("/api/character", async (req: express.Request, res: express.Response) => {
    try {
      const { 
        characterDescription, 
        traits, 
        storyBackground, 
        tone, 
        setting, 
        preferLanguage 
      } = req.body;

      if (!characterDescription) {
        return res.status(400).json({ error: "A character description is required." });
      }

      const ai = getGenAI();

      const prompt = `You are a legendary cinematic costume/wardrobe designer for international film and theater.
Analyze the following character and project context to build a comprehensive, psychological, scene-based wardrobe breakdown.

Character Profile:
- Identity details / description: ${characterDescription}
- Core personality traits or states: ${traits || "Complex, mysterious"}
- Story backdrop / timeline: ${storyBackground || "Contemporary dramatic timeline"}
- Emotional frequency / tone: ${tone || "Moody, triumphant"}
- Production setting: ${setting || "Realistic / Contemporary World"}
- Preferred Language: ${preferLanguage || "Auto-detect"}

Provide a highly detailed design JSON matching the responseSchema. Respect target language in all generated text.`;

      const response = await generateContentWithFallback(ai, {
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are Modeva's Chief Costume Designer for world cinema, literature, and theater. You map psychological profiles directly to textiles, historical contexts, silhouettes, and color theories.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              characterName: { type: Type.STRING, description: "Bespoke name computed or specified for the character" },
              storySetting: { type: Type.STRING, description: "Backdrop environment visual summary" },
              overview: { type: Type.STRING, description: "Thematic wardrobe strategy and stylistic code" },
              personalityAesthetics: { type: Type.STRING, description: "How internal traits translate to outer styling choices" },
              scenes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING, description: "Scene act or story milestone (e.g. 'Act I: Exiled', 'Act III: Redemption')" },
                    emotionalTone: { type: Type.STRING, description: "Emotional state of character in this scene" },
                    outfitDetails: { type: Type.STRING, description: "Vivid clothing/textile parameters designed for this emotional state" },
                    colorPsychology: { type: Type.STRING, description: "Psychological explanation of the color selections" }
                  },
                  required: ["title", "emotionalTone", "outfitDetails", "colorPsychology"]
                },
                description: "Provide exactly 3 scene sequence outfit variations"
              },
              keyElements: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "3 signature motifs, jewelry, weapons, or staple habits in their clothing selection"
              }
            },
            required: ["characterName", "storySetting", "overview", "personalityAesthetics", "scenes", "keyElements"]
          }
        }
      });

      const text = response.text;
      if (!text) throw new Error("No response returned from the production styling engine");
      res.json(JSON.parse(text));
    } catch (err: any) {
      console.error("Character wardrobe error:", err);
      res.status(500).json({ error: err.message || "Failed to compute character wardrobe" });
    }
  });

  // API Route: AI Image Generation (On-demand)
  app.post("/api/generate-image", async (req: express.Request, res: express.Response) => {
    try {
      const { prompt, aspectRatio } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: "Prompt is required to generate a visual preview." });
      }

      const ai = getGenAI();
      const response = await generateContentWithFallback(ai, {
        model: "gemini-2.5-flash-image",
        contents: {
          parts: [
            {
              text: `High-fashion editorial, couture outfit concept model shoot. ${prompt}. Clean minimalist studio, elegant composition, vogue style photography, high detailed textiles.`,
            },
          ],
        },
        config: {
          imageConfig: {
            aspectRatio: aspectRatio || "1:1",
          },
        },
      });

      let base64Image = "";
      if (response?.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData?.data) {
            base64Image = part.inlineData.data;
            break;
          }
        }
      }

      if (!base64Image) {
        throw new Error("No image visual data returned from deep vision generator.");
      }

      res.json({ imageUrl: `data:image/png;base64,${base64Image}` });
    } catch (err: any) {
      console.error("AI Image Generation failed:", err);
      res.status(500).json({ 
        error: err.message || "Failed to generate fashion illustration concept",
        fallback: true 
      });
    }
  });

  // API Route: Outfit analysis & variations (Page 6 Scan & Upload)
  app.post("/api/analyze-upload", async (req: express.Request, res: express.Response) => {
    try {
      const { image, mimeType, description, preferLanguage } = req.body;

      const ai = getGenAI();
      const parts: any[] = [];

      let systemPrompt = "You are Modeva's Chief AI Wardrobe Inspector. You detect style tribes, improve fits, suggest premium layers/alternatives, and build variations.";
      let userQuery = `Inspect this clothing/outfit item details. 
      ${description ? `User context: "${description}"` : ""}
      
      Analyze and output exactly:
      1. What style category and fashion tribe (vintage, preppy, mod, streetwear, traditional, fusion) is detected.
      2. Suggestions for outfit combinations matching this item.
      3. Practical, supportive recommendations for improvement (fit, colors, layering tricks).
      4. Exactly 3 variations of looks utilizing a similar base.
      
      Respond STRICTLY in the target language: ${preferLanguage || "detect from description or image context"}.`;

      if (image && mimeType) {
        // Multimodal image scan
        parts.push({
          inlineData: {
            data: image,
            mimeType: mimeType
          }
        });
      }

      parts.push({ text: userQuery });

      const response = await generateContentWithFallback(ai, {
        model: "gemini-3.5-flash",
        contents: parts,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              styleDetected: { type: Type.STRING, description: "Style category and fashion tribe detected" },
              matchingOutfitsSuggestion: { type: Type.STRING, description: "Outfits coordinates and layering advice" },
              suggestionsForImprovement: { type: Type.STRING, description: "Improvement suggestions: textures, fits, or hardware" },
              variations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Exactly 3 look variations"
              }
            },
            required: ["styleDetected", "matchingOutfitsSuggestion", "suggestionsForImprovement", "variations"]
          }
        }
      });

      const text = response.text;
      if (!text) throw new Error("Could not parse analyze upload responses from deep vision");
      res.json(JSON.parse(text));
    } catch (err: any) {
      console.error("Upload analyze error:", err);
      res.status(500).json({ error: err.message || "Failed to analyze garment information" });
    }
  });

  // Vite middleware for development vs static asset serving for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Modeva Server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start Modeva server:", err);
});
