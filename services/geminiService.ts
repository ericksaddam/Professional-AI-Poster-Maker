import type { ImageFile, PosterTextContent } from '../types';

// Use environment variable for API URL, falling back to localhost for development
const API_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Edits an image by calling the backend API.
 */
export async function editImage(base64Image: string, mimeType: string, prompt: string): Promise<Omit<ImageFile, 'name'>> {
  try {
    const response = await fetch(`${API_URL}/edit-image`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        base64Image,
        mimeType,
        prompt,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to edit image');
    }

    const data = await response.json();
    return {
      base64: data.base64,
      type: data.type,
    };
  } catch (error: any) {
    console.error('Frontend Service Error:', error);
    // Check for network connection errors (server down)
    if (error.message === 'Failed to fetch' || error.name === 'TypeError') {
        throw new Error("Cannot connect to the server. Please ensure the backend is running.");
    }
    throw error;
  }
}

/**
 * Generates poster text by calling the backend API.
 */
export async function generatePosterText(description: string): Promise<PosterTextContent> {
  try {
    const response = await fetch(`${API_URL}/generate-text`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ description }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to generate text');
    }

    return await response.json();
  } catch (error: any) {
    console.error('Frontend Service Error:', error);
    // Check for network connection errors (server down)
    if (error.message === 'Failed to fetch' || error.name === 'TypeError') {
        throw new Error("Cannot connect to the server. Please ensure the backend is running.");
    }
    throw error;
  }
}
