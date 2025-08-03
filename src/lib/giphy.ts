/**
 * Utility functions for fetching GIFs from GIPHY API
 */

interface GiphyGif {
  id: string;
  title: string;
  images: {
    fixed_height: {
      url: string;
      width: string;
      height: string;
    };
    original: {
      url: string;
      width: string;
      height: string;
    };
  };
}

interface GiphyResponse {
  data: GiphyGif[];
  meta: {
    status: number;
    msg: string;
  };
}

const GIPHY_API_KEY = process.env.NEXT_PUBLIC_GIPHY_API_KEY || 'GlVGYHkr3WSBnllca54iNt0yFbjz7L65';

/**
 * Search for a GIF using GIPHY API
 * @param query - The search term
 * @param limit - Number of results to return (default: 1)
 * @returns Promise<GiphyGif | null>
 */
export async function searchGiphy(query: string, limit: number = 1): Promise<GiphyGif | null> {
  try {
    const searchQuery = encodeURIComponent(query + ' funny animated');
    const url = `https://api.giphy.com/v1/gifs/search?api_key=${GIPHY_API_KEY}&q=${searchQuery}&limit=${limit}&rating=pg&lang=en`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      console.error('GIPHY API error:', response.status, response.statusText);
      return null;
    }
    
    const data: GiphyResponse = await response.json();
    
    if (data.data && data.data.length > 0) {
      return data.data[0]; // Return the first (best) result
    }
    
    return null;
  } catch (error) {
    console.error('Error fetching GIF from GIPHY:', error);
    return null;
  }
}

/**
 * Get a random GIF for a given search term
 * @param query - The search term
 * @returns Promise<GiphyGif | null>
 */
export async function getRandomGiphy(query: string): Promise<GiphyGif | null> {
  try {
    const searchQuery = encodeURIComponent(query + ' funny');
    const url = `https://api.giphy.com/v1/gifs/random?api_key=${GIPHY_API_KEY}&tag=${searchQuery}&rating=pg`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      console.error('GIPHY API error:', response.status, response.statusText);
      return null;
    }
    
    const data = await response.json();
    
    if (data.data && data.data.id) {
      return data.data;
    }
    
    return null;
  } catch (error) {
    console.error('Error fetching random GIF from GIPHY:', error);
    return null;
  }
}

/**
 * Format a word for better GIPHY search results
 * @param word - The word to format
 * @returns string - Formatted search query
 */
export function formatWordForGiphySearch(word: string): string {
  // Handle multi-word phrases
  const formattedWord = word.toLowerCase().trim();
  
  // For some common patterns, add context to improve search results
  const contextMap: { [key: string]: string } = {
    'snow white': 'snow white disney princess',
    'the little mermaid': 'little mermaid ariel disney',
    'lion king': 'lion king simba disney',
    'star wars': 'star wars jedi force',
    'harry potter': 'harry potter wizard hogwarts',
    'lord of the rings': 'lord rings gandalf frodo',
    'super mario': 'super mario nintendo game',
    'pokemon': 'pokemon pikachu anime',
    'apple': 'apple company iphone technology',
    'nike': 'nike swoosh just do it',
    'coca cola': 'coca cola coke soda',
    'thanksgiving': 'thanksgiving turkey gratitude',
    'football': 'american football nfl touchdown',
    'basketball': 'basketball nba dunk',
  };
  
  return contextMap[formattedWord] || formattedWord;
}
