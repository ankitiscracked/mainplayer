import type { WorkflowData, StoryData } from '~/types'

export const useWorkflows = () => {
  const { $supabase } = useNuxtApp()
  const saveDraft = async (title: string, theme: string, userInput: string, storyData?: StoryData): Promise<string> => {
    const { data, error } = await $supabase
      .from('workflows')
      .insert({
        title,
        theme,
        user_input: userInput,
        status: 'draft',
        story_data: storyData
      })
      .select()
      .single()

    if (error) throw error
    return data.id!
  }

  const updateDraft = async (id: string, updates: Partial<WorkflowData>): Promise<void> => {
    const { error } = await $supabase
      .from('workflows')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)

    if (error) throw error
  }

  const completeDraft = async (id: string, storyData: StoryData, imageUrls?: string[]): Promise<void> => {
    const { error } = await $supabase
      .from('workflows')
      .update({
        status: 'completed',
        story_data: storyData,
        image_urls: imageUrls
      })
      .eq('id', id)

    if (error) throw error
  }

  const setGenerating = async (id: string): Promise<void> => {
    const { error } = await $supabase
      .from('workflows')
      .update({ status: 'generating' })
      .eq('id', id)

    if (error) throw error
  }

  const setFailed = async (id: string): Promise<void> => {
    const { error } = await $supabase
      .from('workflows')
      .update({ status: 'failed' })
      .eq('id', id)

    if (error) throw error
  }

  const getDrafts = async (): Promise<WorkflowData[]> => {
    const { data, error } = await $supabase
      .from('workflows')
      .select('*')
      .in('status', ['draft', 'generating', 'failed'])
      .order('updated_at', { ascending: false })

    if (error) throw error
    return data || []
  }

  const getWorkflow = async (id: string): Promise<WorkflowData | null> => {
    const { data, error } = await $supabase
      .from('workflows')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      if (error.code === 'PGRST116') return null // Not found
      throw error
    }
    return data
  }

  const deleteDraft = async (id: string): Promise<void> => {
    const { error } = await $supabase
      .from('workflows')
      .delete()
      .eq('id', id)

    if (error) throw error
  }

  const generateTitle = (userInput: string): string => {
    const words = userInput.trim().split(' ').slice(0, 4)
    return words.join(' ') + (userInput.split(' ').length > 4 ? '...' : '')
  }

  return {
    saveDraft,
    updateDraft,
    completeDraft,
    setGenerating,
    setFailed,
    getDrafts,
    getWorkflow,
    deleteDraft,
    generateTitle
  }
}