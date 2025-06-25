import type { StoryRecord, StoryAct, StoryWithActs, StoryData } from '~/types'

export const useStories = () => {
  const { $supabase } = useNuxtApp()
  const { user } = useAuth()
  
  const saveDraft = async (title: string, theme: string, userInput: string): Promise<string> => {
    if (!user.value?.id) {
      throw new Error('User must be authenticated to save stories')
    }

    const { data, error } = await $supabase
      .from('stories')
      .insert({
        title,
        theme,
        user_input: userInput,
        status: 'draft',
        user_id: user.value.id
      })
      .select()
      .single()

    if (error) throw error
    return data.id!
  }

  const updateStory = async (id: string, updates: Partial<StoryRecord>): Promise<void> => {
    const { error } = await $supabase
      .from('stories')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)

    if (error) throw error
  }

  const setGenerating = async (id: string): Promise<void> => {
    const { error } = await $supabase
      .from('stories')
      .update({ status: 'generating' })
      .eq('id', id)

    if (error) throw error
  }

  const setCompleted = async (id: string): Promise<void> => {
    const { error } = await $supabase
      .from('stories')
      .update({ status: 'completed' })
      .eq('id', id)

    if (error) throw error
  }

  const setFailed = async (id: string): Promise<void> => {
    const { error } = await $supabase
      .from('stories')
      .update({ status: 'failed' })
      .eq('id', id)

    if (error) throw error
  }

  const getDrafts = async (): Promise<StoryRecord[]> => {
    if (!user.value?.id) {
      throw new Error('User must be authenticated to access stories')
    }

    const { data, error } = await $supabase
      .from('stories')
      .select('*')
      .in('status', ['draft', 'generating', 'failed'])
      .order('updated_at', { ascending: false })

    if (error) throw error
    return data || []
  }

  const getAllStories = async (): Promise<StoryRecord[]> => {
    if (!user.value?.id) {
      throw new Error('User must be authenticated to access stories')
    }

    const { data, error } = await $supabase
      .from('stories')
      .select('*')
      .order('updated_at', { ascending: false })

    if (error) throw error
    return data || []
  }

  const getStory = async (id: string): Promise<StoryRecord | null> => {
    if (!user.value?.id) {
      throw new Error('User must be authenticated to access stories')
    }

    const { data, error } = await $supabase
      .from('stories')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      if (error.code === 'PGRST116') return null // Not found
      throw error
    }
    return data
  }

  const getStoryWithActs = async (id: string): Promise<StoryWithActs | null> => {
    if (!user.value?.id) {
      throw new Error('User must be authenticated to access stories')
    }

    const [storyResult, actsResult] = await Promise.all([
      $supabase.from('stories').select('*').eq('id', id).single(),
      $supabase.from('story_acts').select('*').eq('story_id', id).order('act_number')
    ])

    if (storyResult.error) {
      if (storyResult.error.code === 'PGRST116') return null
      throw storyResult.error
    }

    // Acts query can succeed with empty array - this is not an error
    if (actsResult.error && actsResult.error.code !== 'PGRST116') {
      throw actsResult.error
    }

    return {
      story: storyResult.data,
      acts: Array.isArray(actsResult.data) ? actsResult.data : []
    }
  }

  const saveStoryActs = async (storyId: string, acts: Omit<StoryAct, 'id' | 'story_id' | 'created_at' | 'updated_at'>[]): Promise<StoryAct[]> => {
    if (!Array.isArray(acts) || acts.length === 0) {
      // Just delete existing acts if no new acts to save
      await $supabase.from('story_acts').delete().eq('story_id', storyId)
      return []
    }

    // First, delete existing acts for this story
    await $supabase.from('story_acts').delete().eq('story_id', storyId)

    // Insert new acts
    const actsToInsert = acts.map(act => ({
      ...act,
      story_id: storyId,
      text: act.text || '',
      scene_description: act.scene_description || '',
      image_data: act.image_data || '',
      image_url: act.image_url || ''
    }))

    const { data, error } = await $supabase
      .from('story_acts')
      .insert(actsToInsert)
      .select()

    if (error) throw error
    return Array.isArray(data) ? data : []
  }

  const updateStoryAct = async (actId: string, updates: Partial<StoryAct>): Promise<void> => {
    const { error } = await $supabase
      .from('story_acts')
      .update(updates)
      .eq('id', actId)

    if (error) throw error
  }

  const regenerateAct = async (actId: string, imageData: string, imageUrl?: string): Promise<void> => {
    const updates: Partial<StoryAct> = {
      image_data: imageData
    }
    if (imageUrl) {
      updates.image_url = imageUrl
    }

    await updateStoryAct(actId, updates)
  }

  const deleteStory = async (id: string): Promise<void> => {
    // Acts will be deleted automatically due to CASCADE
    const { error } = await $supabase
      .from('stories')
      .delete()
      .eq('id', id)

    if (error) throw error
  }

  const generateTitle = (userInput: string): string => {
    const words = userInput.trim().split(' ').slice(0, 4)
    return words.join(' ') + (userInput.split(' ').length > 4 ? '...' : '')
  }

  // Backward compatibility functions
  const updateDraft = updateStory
  const completeDraft = async (id: string, storyData: StoryData, imageUrls?: string[]): Promise<void> => {
    // For backward compatibility, save to both old and new schema
    await setCompleted(id)
    
    // Save acts in new normalized format if they exist
    if (storyData.acts && Array.isArray(storyData.acts) && storyData.acts.length > 0) {
      const acts = storyData.acts.map((act, index) => ({
        act_number: index + 1,
        text: act.text || '',
        scene_description: act.sceneDescription || '',
        image_data: act.imageData || '',
        image_url: act.imageUrl || ''
      }))
      
      await saveStoryActs(id, acts)
    }
  }

  const deleteDraft = deleteStory

  return {
    saveDraft,
    updateStory,
    updateDraft, // backward compatibility
    setGenerating,
    setCompleted,
    completeDraft, // backward compatibility
    setFailed,
    getDrafts,
    getAllStories,
    getStory,
    getStoryWithActs,
    saveStoryActs,
    updateStoryAct,
    regenerateAct,
    deleteStory,
    deleteDraft, // backward compatibility
    generateTitle
  }
}