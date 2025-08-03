import { moviesWords } from './categories/movies';
import { videogamesWords } from './categories/videogames';
import { brandsWords } from './categories/brands';
import { thanksgivingWords } from './categories/thanksgiving';
import { sportsWords } from './categories/sports';
import { usStatesWords } from './categories/usstates';
import { occupationsWords } from './categories/occupations';
import { foodDrinksWords } from './categories/fooddrinks';
import { actionsWords } from './categories/actions';

export interface GameWord {
  word: string;
  emojis: string[];
}

export interface GameCategory {
  id: string;
  name: string;
  words: GameWord[];
}

export const gameCategories: GameCategory[] = [
  {
    id: 'movies',
    name: 'Movies',
    words: moviesWords
  },
  {
    id: 'videogames',
    name: 'Video Games',
    words: videogamesWords
  },
  {
    id: 'brands',
    name: 'American Brands',
    words: brandsWords
  },
  {
    id: 'thanksgiving',
    name: 'Thanksgiving',
    words: thanksgivingWords
  },
  {
    id: 'sports',
    name: 'Sports',
    words: sportsWords
  },
  {
    id: 'usstates',
    name: 'US States',
    words: usStatesWords
  },
  {
    id: 'occupations',
    name: 'Occupations',
    words: occupationsWords
  },
  {
    id: 'fooddrinks',
    name: 'Food & Drinks',
    words: foodDrinksWords
  },
  {
    id: 'actions',
    name: 'Actions & Activities',
    words: actionsWords
  }
];

// Helper function to get random emojis for a word (sorted consistently)
export function getRandomEmojis(word: GameWord, count: number = 25): string[] {
  const shuffled = [...word.emojis].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

// Helper function to get random word from category (with exclusion list)
export function getRandomWord(category: GameCategory, usedWords: string[] = []): GameWord | null {
  const availableWords = category.words.filter(word => !usedWords.includes(word.word));
  
  if (availableWords.length === 0) {
    return null; // All words used
  }
  
  const randomIndex = Math.floor(Math.random() * availableWords.length);
  return availableWords[randomIndex];
}

// Helper function to get category by id
export function getCategoryById(id: string): GameCategory | undefined {
  return gameCategories.find(category => category.id === id);
}

// Helper function to check if all words in a category have been used
export function areAllWordsUsed(category: GameCategory, usedWords: string[]): boolean {
  return category.words.every(word => usedWords.includes(word.word));
}
