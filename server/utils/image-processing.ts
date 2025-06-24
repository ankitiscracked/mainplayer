import { uploadImageToR2, generateUniqueFileName } from '~/lib/r2'
import type { LegacyStoryAct } from '~/types'

export async function processGeneratedImages(
  generatedImages: any[],
  storyStructure: any,
  storyId?: string
): Promise<{ acts: LegacyStoryAct[], imageUrls: string[] }> {
  const acts: LegacyStoryAct[] = []
  const imageUrls: string[] = []
  
  for (let i = 0; i < generatedImages.length && i < storyStructure.acts.length; i++) {
    const generatedImage = generatedImages[i]
    const imageBytes = generatedImage.image!.imageBytes!
    const actData = storyStructure.acts[i]
    
    // Upload image to R2 if storyId is provided
    let imageUrl = ''
    if (storyId) {
      try {
        const fileName = generateUniqueFileName(storyId, i)
        const base64Data = `data:image/png;base64,${imageBytes}`
        imageUrl = await uploadImageToR2(base64Data, fileName)
        imageUrls.push(imageUrl)
      } catch (uploadError) {
        console.error('Error uploading image to R2:', uploadError)
        // Continue with base64 data as fallback
      }
    }
    
    acts.push({
      id: `act-${i + 1}`,
      actNumber: actData.actNumber,
      text: actData.text,
      sceneDescription: actData.sceneDescription,
      imageData: `data:image/png;base64,${imageBytes}`,
      imageUrl: imageUrl
    })
  }

  return { acts, imageUrls }
}