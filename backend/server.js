const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const { GoogleGenAI, Modality, Type, HarmCategory, HarmBlockThreshold } = require('@google/genai');

// Robustly load .env from the project root, regardless of where the script is run from
dotenv.config({ path: path.join(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' })); // Increased limit for base64 images

// Initialize Gemini
// Check if API Key exists
if (!process.env.API_KEY) {
    console.error("ERROR: API_KEY is missing in .env file!");
    console.error("Please create a .env file in the root directory with API_KEY=your_key");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Route: Health Check
 * Purpose: Verify server is running
 */
app.get('/', (req, res) => {
    res.send('Backend server is running! API is ready at /api');
});

/**
 * Route: Generate Text
 * Purpose: Creates headlines and body copy based on description
 */
app.post('/api/generate-text', async (req, res) => {
    try {
        const { description } = req.body;

        if (!description) {
            return res.status(400).json({ error: 'Description is required' });
        }

        // Strict prompt engineering for short, professional text
        const prompt = `As an expert in premium agricultural marketing, create content for a high-end minimalist poster. The user's description is: "${description}". 
  
        Constraints:
        1. Headline: MAX 7 WORDS. Use Title Case. elegant and punchy. NO ALL CAPS.
        2. Body: MAX 15 WORDS. Use Sentence case. clean and informative.
        3. Call to Action: MAX 3 WORDS. e.g. "Learn More", "Join Us".
        
        Generate a headline, a short body text, and a call to action button text.`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                temperature: 0.7,
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        headline: {
                            type: Type.STRING,
                            description: 'A short, catchy headline for the poster (max 7 words).'
                        },
                        body: {
                            type: Type.STRING,
                            description: 'The main content of the poster. Very short (max 15 words).'
                        },
                        callToAction: {
                            type: Type.STRING,
                            description: 'A short call to action (max 3 words).'
                        }
                    },
                    required: ["headline", "body", "callToAction"],
                }
            }
        });

        const jsonText = response.text.trim();
        const data = JSON.parse(jsonText);
        res.json(data);

    } catch (error) {
        console.error('Error generating text:', error);
        res.status(500).json({ error: 'Failed to generate text content' });
    }
});

/**
 * Route: Edit Image
 * Purpose: Uses Gemini to edit uploaded images
 */
app.post('/api/edit-image', async (req, res) => {
    try {
        const { base64Image, mimeType, prompt } = req.body;

        if (!base64Image || !mimeType || !prompt) {
            return res.status(400).json({ error: 'Image and prompt are required' });
        }

        let currentPrompt = prompt;
        const maxRetries = 3;
        let result = null;

        for (let i = 0; i <= maxRetries; i++) {
            try {
                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash-image',
                    contents: {
                        parts: [
                            {
                                inlineData: {
                                    data: base64Image,
                                    mimeType: mimeType,
                                },
                            },
                            {
                                text: currentPrompt,
                            },
                        ],
                    },
                    config: {
                        responseModalities: [Modality.IMAGE],
                        // Relax safety settings to reduce the likelihood of false-positive blocks
                        safetySettings: [
                            {
                                category: HarmCategory.HARM_CATEGORY_HARASSMENT,
                                threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
                            },
                            {
                                category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
                                threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
                            },
                            {
                                category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
                                threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
                            },
                            {
                                category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
                                threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
                            },
                        ],
                    },
                });

                if (response.promptFeedback?.blockReason) {
                    throw new Error(`Request was blocked due to ${response.promptFeedback.blockReason}`);
                }

                const candidate = response.candidates?.[0];
                const imagePart = candidate?.content?.parts?.find(p => p.inlineData);

                if (imagePart && imagePart.inlineData) {
                    result = {
                        base64: imagePart.inlineData.data,
                        type: imagePart.inlineData.mimeType,
                    };
                    break; // Success
                }

                const finishReason = candidate?.finishReason;

                // Handle Recitation
                if (finishReason === 'IMAGE_RECITATION' || finishReason === 'RECITATION') {
                    if (i < maxRetries) {
                        console.warn("Backend: Recitation detected, retrying...");
                        currentPrompt = `${prompt}. Ensure the result is a distinct, transformative, and artistic edit to avoid similarity.`;
                        continue;
                    } else {
                        throw new Error("Generation stopped due to copyright/similarity (Recitation).");
                    }
                }

                // Handle NO_IMAGE / STOP
                if (!imagePart && (finishReason === 'STOP' || finishReason === 'SAFETY')) {
                    if (i < maxRetries) {
                        console.warn(`Backend: Stopped with ${finishReason}, retrying...`);
                        if (i === 0) {
                            currentPrompt = `Edit this image with the following instruction: ${prompt}. Ensure the result is a high-quality, safe, and professional agricultural image.`;
                        } else {
                            currentPrompt = `Create a creative and professional visual interpretation of: ${prompt}. Keep it suitable for general audiences.`;
                        }
                        continue;
                    }
                    throw new Error("Image generation failed. Safety filters may have blocked the request.");
                }

                if (finishReason && finishReason !== 'STOP') {
                    throw new Error(`Image generation stopped: ${finishReason}`);
                }

                throw new Error("No image was generated.");

            } catch (attemptError) {
                if (i === maxRetries) throw attemptError;
                // Loop to retry
            }
        }

        if (result) {
            res.json(result);
        } else {
            res.status(500).json({ error: "Failed to generate image after retries." });
        }

    } catch (error) {
        console.error('Server Error in edit-image:', error.message);
        res.status(500).json({ 
            error: error.message || 'Internal server error during image generation' 
        });
    }
});

app.listen(PORT, () => {
    console.log(`Backend server running on port ${PORT}`);
});