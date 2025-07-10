import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const storyImagesBucketPublicUrl =
  "https://pub-fe6ab5e5891648809151cdb789761345.r2.dev";
const storyImagesBucketName = "story-images";
const storyVideosBucketPublicUrl =
  "https://pub-d79101ce62e24ca4b0d4b433dbfdad79.r2.dev";
const storyVideosBucketName = "story-videos";
const storyVoiceoversBucketName = "story-voiceovers";
const storyVoiceoversBucketPublicUrl =
  "https://pub-fca34e6af8214283ad5bf81ea4d6be3f.r2.dev";

type BucketType = "image" | "video" | "voiceover";
// Generic R2 upload function for any file type
export const uploadToR2 = async (
  data: Uint8Array | Buffer,
  fileName: string,
  contentType: string,
  bucketType: BucketType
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

    let bucketName: string = getBucketName(bucketType);
    let bucketPublicUrl: string = getBucketPublicUrl(bucketType);

    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: fileName,
      Body: data,
      ContentType: contentType,
      ACL: "public-read",
    });

    await r2Client.send(command);

    // Return the public URL
    return `${bucketPublicUrl}/${fileName}`;
  } catch (error) {
    console.error("Error uploading to R2:", error);
    throw new Error(`Failed to upload ${contentType} to R2`);
  }
};

export const uploadImageToR2 = async (
  imageData: string,
  fileName: string
): Promise<string> => {
  // Convert base64 to buffer
  const base64Data = imageData.replace(/^data:image\/[a-z]+;base64,/, "");
  const buffer = Buffer.from(base64Data, "base64");

  return uploadToR2(buffer, fileName, "image/png", "image");
};

export const generateUniqueFileName = (
  storyId: number,
  actIndex: number
): string => {
  return `${storyId}/act_${actIndex}.png`;
};

export const uploadVoiceoverToR2 = async (
  audioBuffer: Buffer,
  fileName: string
): Promise<string> => {
  return await uploadToR2(audioBuffer, fileName, "audio/wav", "voiceover");
};

export const generateVoiceoverFileName = (
  storyId: number,
  actIndex: number
): string => {
  return `${storyId}/act_${actIndex}.wav`;
};

function getBucketName(bucketType: BucketType) {
  let bucketName: string;
  switch (bucketType) {
    case "image":
      bucketName = storyImagesBucketName;
      break;
    case "video":
      bucketName = storyVideosBucketName;
      break;
    case "voiceover":
      bucketName = storyVoiceoversBucketName;
      break;
    default:
      throw new Error("Invalid bucket type");
  }
  return bucketName;
}

function getBucketPublicUrl(bucketType: BucketType) {
  let bucketPublicUrl: string;
  switch (bucketType) {
    case "image":
      bucketPublicUrl = storyImagesBucketPublicUrl;
      break;
    case "video":
      bucketPublicUrl = storyVideosBucketPublicUrl;
      break;
    case "voiceover":
      bucketPublicUrl = storyVoiceoversBucketPublicUrl;
      break;
    default:
      throw new Error("Invalid bucket type");
  }
  return bucketPublicUrl;
}
