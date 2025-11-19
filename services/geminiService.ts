import { GoogleGenAI, Modality, Type, HarmCategory, HarmBlockThreshold } from "@google/genai";
import type { ImageFile, PosterTextContent } from '../types';

/**
 * Edits an image using a text prompt.
 * @param base64Image The base64 encoded string of the source image.
 * @param mimeType The MIME type of the source image.
 * @param prompt The text prompt describing the desired edits.
 * @returns A promise that resolves to an object containing the base64 string and mime type of the edited image.
 */
export async function editImage(base64Image: string, mimeType: string, prompt: string): Promise<Omit<ImageFile, 'name'>> {
  // Initialize the client inside the function with process.env.API_KEY directly
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  let currentPrompt = prompt;
  const maxRetries = 2; // Increased retries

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
          // Relax safety settings to reduce the likelihood of false-positive blocks for agricultural content.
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

      // Check for explicit blocking feedback from the API.
      if (response.promptFeedback?.blockReason) {
        throw new Error(`Request was blocked due to ${response.promptFeedback.blockReason}. Please adjust your prompt or image.`);
      }

      const candidate = response.candidates?.[0];

      // Find the image part in the response candidates.
      const imagePart = candidate?.content?.parts?.find(p => p.inlineData);

      if (imagePart && imagePart.inlineData) {
        return {
          base64: imagePart.inlineData.data,
          type: imagePart.inlineData.mimeType,
        };
      }

      const finishReason = candidate?.finishReason as string;

      // Handle Recitation specifically by retrying with a modified prompt
      if (finishReason === 'IMAGE_RECITATION' || finishReason === 'RECITATION') {
        if (i < maxRetries) {
           console.warn("Recitation detected, retrying with transformative prompt modifier...");
           currentPrompt = `${prompt}. Ensure the result is a distinct, transformative, and artistic edit to avoid similarity.`;
           continue;
        } else {
           throw new Error("Generation stopped because the result was too similar to the original or copyrighted content (Recitation). Try a prompt that asks for more drastic visual changes.");
        }
      }
      
      // Handle NO_IMAGE / STOP (without image) specifically
      if (!imagePart && (finishReason === 'STOP' || finishReason === 'SAFETY')) {
         if (i < maxRetries) {
             console.warn(`Generation stopped with ${finishReason} and no image. Retrying (Attempt ${i + 1}) with directive prompt...`);
             
             if (i === 0) {
                // First retry: emphasize instruction and safety
                currentPrompt = `Edit this image with the following instruction: ${prompt}. Ensure the result is a high-quality, safe, and professional agricultural image.`;
             } else {
                // Second retry: emphasize artistic/general interpretation to bypass specific keyword blocks
                currentPrompt = `Create a creative and professional visual interpretation of: ${prompt}. Keep it suitable for general audiences.`;
             }
             continue;
         }
         throw new Error("Image generation failed. The model stopped for reason: NO_IMAGE. This usually happens if the prompt is flagged by safety filters (even falsely). Try removing sensitive keywords or simplifying your edit prompt.");
      }

      // Provide a more specific error if no image is found, checking the finish reason.
      if (finishReason && finishReason !== 'STOP') {
        throw new Error(`Image generation failed. The model stopped for reason: ${finishReason}. This can happen due to safety policies or prompt issues.`);
      }

      throw new Error("No image was generated. The response may have been blocked or did not contain valid image data.");

    } catch (error: any) {
       // If we are throwing a specific error from above, just rethrow it
       if (error.message && (error.message.includes("Generation stopped") || error.message.includes("Image generation failed") || error.message.includes("No image was generated"))) {
           throw error;
       }
       // If it's the last retry attempt, throw the error
       if (i === maxRetries) {
           throw error;
       }
       // Otherwise loop to retry
       continue;
    }
  }
  
  throw new Error("Unexpected error during image generation.");
}

/**
 * Generates structured poster text content based on a user's description.
 * @param description The user's description of the poster's content.
 * @returns A promise that resolves to an object with headline, body, and callToAction.
 */
export async function generatePosterText(description: string): Promise<PosterTextContent> {
  // Initialize the client inside the function with process.env.API_KEY directly
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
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

  try {
    const jsonText = response.text.trim();
    return JSON.parse(jsonText) as PosterTextContent;
  } catch (e) {
      console.error("Failed to parse JSON response from Gemini:", response.text);
      throw new Error("AI response was not valid JSON.");
  }
}