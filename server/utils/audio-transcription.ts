import { supabaseAdmin } from "~/lib/supabase";
import { StoryAct } from "~/types";

export async function transcribeStoryActs(
  acts: StoryAct[],
  event: any
): Promise<void> {
  try {
    // Filter acts that have voiceover URLs
    const actsWithVoiceover = acts.filter((act) => act.voiceover_url && act.id);

    if (actsWithVoiceover.length === 0) {
      console.log("No acts with voiceover URLs found for transcription");
      return;
    }

    // Process all acts in parallel
    const transcriptionPromises = actsWithVoiceover.map(async (act) => {
      try {
        console.log(`Starting transcription for act ${act.act_number}`);

        // Download audio from R2 URL
        const audioResponse = await fetch(act.voiceover_url!);
        if (!audioResponse.ok) {
          throw new Error(
            `Failed to download audio: ${audioResponse.statusText}`
          );
        }

        // Convert to ArrayBuffer then to base64
        const audioBuffer = await audioResponse.arrayBuffer();
        const audioBase64 = Buffer.from(audioBuffer).toString("base64");

        // Use Cloudflare Workers AI for transcription
        const transcript = await transcribeAudio(audioBase64, event);

        // Update the database with the transcript
        if (transcript && act.id) {
          await updateStoryActTranscript(act.id, transcript);
          console.log(`Transcription completed for act ${act.act_number}`);
        }

        return transcript;
      } catch (error) {
        console.error(`Error transcribing act ${act.act_number}:`, error);
        return null;
      }
    });

    await Promise.all(transcriptionPromises);
    console.log("All transcriptions completed");
  } catch (error) {
    console.error("Error in transcribeStoryActs:", error);
  }
}

export async function transcribeAudio(
  audioBase64: string,
  event: any
): Promise<string | null> {
  try {
    // Get Cloudflare AI binding from the event context
    const AI = event.context.cloudflare?.env?.AI;
    if (!AI) {
      console.error("Cloudflare AI binding not available");
      return null;
    }

    // Use Whisper Large v3 Turbo model for transcription
    const response = await AI.run("@cf/openai/whisper-large-v3-turbo", {
      audio: audioBase64,
    });

    if (response && response.text) {
      return response.text;
    }

    return null;
  } catch (error) {
    console.error("Error calling Cloudflare AI for transcription:", error);
    return null;
  }
}

export async function updateStoryActTranscript(
  actId: string,
  transcript: string
): Promise<void> {
  try {
    const { error } = await supabaseAdmin
      .from("story_acts")
      .update({ transcript })
      .eq("id", actId);

    if (error) {
      console.error("Error updating story act transcript:", error);
      throw error;
    }
  } catch (error) {
    console.error("Failed to update story act transcript:", error);
    throw error;
  }
}
