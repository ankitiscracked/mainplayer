import { GoogleGenAI } from "@google/genai";
import _ from "lodash";
import type { CharacterDescriptions, CharacterType } from "~/types";

export async function extractCharacterDescriptions(
  userInput: string,
  apiKey: string,
  characterType?: CharacterType
): Promise<CharacterDescriptions> {
  const genAI = new GoogleGenAI({ apiKey });
  const prompt = `Analyze the following story input and extract character descriptions for visual consistency across comic panels.

User Input: "${userInput}"

Instructions:
1. Identify the main character(s) and any important secondary characters
2. Extract physical appearance details (hair, eyes, build, distinctive features)
3. Note clothing/style if mentioned or implied
4. Identify key personality traits that might affect visual portrayal
5. If no characters are mentioned, return empty object

Return a JSON object with this structure:
{
  "main_character": {
    "name": "character name or null",
    "appearance": "detailed physical description",
    "clothing": "clothing/style description",
    "key_traits": ["trait1", "trait2"]
  },
  "secondary_characters": [
    {
      "name": "character name or null", 
      "appearance": "detailed physical description",
      "clothing": "clothing/style description",
      "key_traits": ["trait1", "trait2"]
    }
  ]
}

Only include characters that are visually important to the story. If no specific characters are described, you may make reasonable assumptions based on the story context, but keep descriptions generic enough to work with any art style.

IMPORTANT: Return only valid JSON, no additional text or explanation.`;

  try {
    const response = await genAI.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    const text = response.text;
    if (!text) {
      throw new Error("No text returned from model");
    }

    // Clean up the response to ensure it's valid JSON
    const cleanedText = text
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .trim();

    return JSON.parse(cleanedText) as CharacterDescriptions;
  } catch (error) {
    console.error("Error extracting character descriptions:", error);
    return {}; // Return empty object if extraction fails
  }
}

export function formatCharacterDescriptionsForPrompt(
  characters: CharacterDescriptions,
  characterType: CharacterType
): string {
  if (!characters || Object.keys(characters).length === 0) {
    return "";
  }

  let characterPrompt = "";

  if (characters.main_character) {
    const char = characters.main_character;
    characterPrompt += `Main Character: ${_.capitalize(characterType)} ${
      char.appearance
    }`;
    if (char.clothing) {
      characterPrompt += `, ${char.clothing}`;
    }
    characterPrompt += "\n";
  }

  if (
    characters.secondary_characters &&
    characters.secondary_characters.length > 0
  ) {
    characters.secondary_characters.forEach((char, index) => {
      characterPrompt += `Secondary Character ${index + 1}: ${char.appearance}`;
      if (char.clothing) {
        characterPrompt += `, ${char.clothing}`;
      }
      characterPrompt += "\n";
    });
  }

  return characterPrompt;
}
