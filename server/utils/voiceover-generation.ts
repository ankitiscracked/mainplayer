import { GoogleGenAI } from "@google/genai";
import { generateVoiceoverFileName, uploadVoiceoverToR2 } from "~/lib/r2";

function createWavBuffer(
  pcmData: Buffer,
  channels = 1,
  sampleRate = 24000,
  bitsPerSample = 16
): Buffer {
  const blockAlign = channels * (bitsPerSample / 8);
  const byteRate = sampleRate * blockAlign;
  const dataSize = pcmData.length;
  const fileSize = 36 + dataSize;

  const header = Buffer.alloc(44);
  let offset = 0;

  // RIFF header
  header.write("RIFF", offset);
  offset += 4;
  header.writeUInt32LE(fileSize, offset);
  offset += 4;
  header.write("WAVE", offset);
  offset += 4;

  // fmt chunk
  header.write("fmt ", offset);
  offset += 4;
  header.writeUInt32LE(16, offset);
  offset += 4; // fmt chunk size
  header.writeUInt16LE(1, offset);
  offset += 2; // PCM format
  header.writeUInt16LE(channels, offset);
  offset += 2;
  header.writeUInt32LE(sampleRate, offset);
  offset += 4;
  header.writeUInt32LE(byteRate, offset);
  offset += 4;
  header.writeUInt16LE(blockAlign, offset);
  offset += 2;
  header.writeUInt16LE(bitsPerSample, offset);
  offset += 2;

  // data chunk
  header.write("data", offset);
  offset += 4;
  header.writeUInt32LE(dataSize, offset);

  return Buffer.concat([header, pcmData]);
}

export const generateVoiceover = async (
  text: string,
  geminiApiKey: string,
  voiceoverName: string
): Promise<Buffer> => {
  try {
    const ai = new GoogleGenAI({ apiKey: geminiApiKey });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voiceoverName },
          },
        },
      },
    });

    const data =
      response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!data) {
      throw new Error("No audio data received from Gemini");
    }

    const pcmData = Buffer.from(data, "base64");
    const wavBuffer = createWavBuffer(pcmData);
    return wavBuffer;
  } catch (error) {
    console.error("Error generating voiceover:", error);
    throw new Error("Failed to generate voiceover");
  }
};

export const generateAndUploadVoiceover = async (
  text: string,
  storyId: string,
  actIndex: number,
  geminiApiKey: string
): Promise<string> => {
  const audioBuffer = await generateVoiceover(text, geminiApiKey);
  const fileName = generateVoiceoverFileName(storyId, actIndex);
  const voiceoverUrl = await uploadVoiceoverToR2(audioBuffer, fileName);

  return voiceoverUrl;
};
