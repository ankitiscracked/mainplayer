import { GoogleGenAI } from "@google/genai";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { Buffer } from "buffer";

// Create WAV file from PCM data
function createWavBuffer(pcmData: Buffer, channels = 1, sampleRate = 24000, bitsPerSample = 16): Buffer {
  const blockAlign = channels * (bitsPerSample / 8);
  const byteRate = sampleRate * blockAlign;
  const dataSize = pcmData.length;
  const fileSize = 36 + dataSize;

  const header = Buffer.alloc(44);
  let offset = 0;

  // RIFF header
  header.write('RIFF', offset); offset += 4;
  header.writeUInt32LE(fileSize, offset); offset += 4;
  header.write('WAVE', offset); offset += 4;

  // fmt chunk
  header.write('fmt ', offset); offset += 4;
  header.writeUInt32LE(16, offset); offset += 4; // fmt chunk size
  header.writeUInt16LE(1, offset); offset += 2; // PCM format
  header.writeUInt16LE(channels, offset); offset += 2;
  header.writeUInt32LE(sampleRate, offset); offset += 4;
  header.writeUInt32LE(byteRate, offset); offset += 4;
  header.writeUInt16LE(blockAlign, offset); offset += 2;
  header.writeUInt16LE(bitsPerSample, offset); offset += 2;

  // data chunk
  header.write('data', offset); offset += 4;
  header.writeUInt32LE(dataSize, offset);

  return Buffer.concat([header, pcmData]);
}

const storyVoiceoversBucketPublicUrl =
  "https://pub-fca34e6af8214283ad5bf81ea4d6be3f.r2.dev";
const storyVoiceoversBucketName = "story-voiceovers";


export const generateVoiceover = async (text: string): Promise<Buffer> => {
  try {
    const config = useRuntimeConfig();
    const ai = new GoogleGenAI({ apiKey: config.geminiApiKey });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: "Despina" },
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

export const uploadVoiceoverToR2 = async (
  audioBuffer: Buffer,
  fileName: string
): Promise<string> => {
  try {
    const config = useRuntimeConfig();

    const r2Client = new S3Client({
      region: "auto",
      endpoint: config.r2Endpoint,
      credentials: {
        accessKeyId: config.r2AccessKeyId,
        secretAccessKey: config.r2SecretAccessKey,
      },
    });

    const command = new PutObjectCommand({
      Bucket: storyVoiceoversBucketName,
      Key: fileName,
      Body: audioBuffer,
      ContentType: "audio/wav",
      ACL: "public-read",
    });

    await r2Client.send(command);

    return `${storyVoiceoversBucketPublicUrl}/${fileName}`;
  } catch (error) {
    console.error("Error uploading voiceover to R2:", error);
    throw new Error("Failed to upload voiceover to R2");
  }
};

export const generateVoiceoverFileName = (
  storyId: string,
  actIndex: number
): string => {
  return `${storyId}/act_${actIndex}.wav`;
};

export const generateAndUploadVoiceover = async (
  text: string,
  storyId: string,
  actIndex: number
): Promise<string> => {
  const audioBuffer = await generateVoiceover(text);
  const fileName = generateVoiceoverFileName(storyId, actIndex);
  const voiceoverUrl = await uploadVoiceoverToR2(audioBuffer, fileName);

  return voiceoverUrl;
};
