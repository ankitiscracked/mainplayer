import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const storyImagesBucketPublicUrl =
  "https://pub-fe6ab5e5891648809151cdb789761345.r2.dev";
const storyImagesBucketName = "story-images";
const storyVideosBucketPublicUrl =
  "https://pub-d79101ce62e24ca4b0d4b433dbfdad79.r2.dev";
const storyVideosBucketName = "story-videos";

// Generic R2 upload function for any file type
export const uploadToR2 = async (
  data: Uint8Array | Buffer,
  fileName: string,
  contentType: string,
  mediaType: "image" | "video" = "image"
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
      Bucket:
        mediaType === "image" ? storyImagesBucketName : storyVideosBucketName,
      Key: fileName,
      Body: data,
      ContentType: contentType,
      ACL: "public-read",
    });

    await r2Client.send(command);

    // Return the public URL
    return `${
      mediaType === "image"
        ? storyImagesBucketPublicUrl
        : storyVideosBucketPublicUrl
    }/${fileName}`;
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

  return uploadToR2(buffer, fileName, "image/png");
};

export const generateUniqueFileName = (
  storyId: string,
  actIndex: number
): string => {
  return `${storyId}/act_${actIndex}.png`;
};
