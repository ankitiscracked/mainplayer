import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const storyImagesBucketPublicUrl =
  "https://pub-fe6ab5e5891648809151cdb789761345.r2.dev";
const storyImagesBucketName = "story-images";
export const uploadImageToR2 = async (
  imageData: string,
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

    // Convert base64 to buffer
    const base64Data = imageData.replace(/^data:image\/[a-z]+;base64,/, "");
    const buffer = Buffer.from(base64Data, "base64");

    const command = new PutObjectCommand({
      Bucket: storyImagesBucketName,
      Key: fileName,
      Body: buffer,
      ContentType: "image/png",
      ACL: "public-read",
    });

    await r2Client.send(command);

    // Return the public URL
    return `${storyImagesBucketPublicUrl}/${fileName}`;
  } catch (error) {
    console.error("Error uploading to R2:", error);
    throw new Error("Failed to upload image to R2");
  }
};

export const generateUniqueFileName = (
  storyId: string,
  actIndex: number
): string => {
  return `${storyId}/act_${actIndex}.png`;
};
