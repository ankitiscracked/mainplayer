<template>
  <div class="w-96 bg-card border-l border-border flex flex-col">
    <div class="p-4 border-b border-border">
      <h3 class="text-lg font-semibold text-foreground">Edit Story</h3>
      <p class="text-sm text-muted-foreground">Modify acts and story structure</p>
    </div>
    
    <div class="flex-1 p-4 overflow-y-auto">
      <div class="space-y-4">
        <div 
          v-for="(act, index) in acts.filter(Boolean)"
          :key="act?.id || index"
          class="border border-border rounded-lg p-4"
        >
          <div class="flex justify-between items-center mb-3">
            <h4 class="font-medium text-sm">
              Act {{ index + 1 }}
            </h4>
            <div class="flex space-x-1">
              <Button 
                size="sm" 
                variant="ghost" 
                class="text-blue-500 hover:text-blue-700"
                @click="$emit('regenerate-act', index)"
                :disabled="regeneratingAct === index"
              >
                {{ regeneratingAct === index ? 'Regenerating...' : 'Regenerate' }}
              </Button>
              <Button 
                size="sm" 
                variant="ghost" 
                class="text-red-500 hover:text-red-700"
                @click="$emit('delete-act', index)"
                :disabled="acts.length <= 1"
              >
                Delete
              </Button>
            </div>
          </div>
          
          <!-- Comic Text -->
          <div class="mb-3">
            <label class="block text-xs font-medium text-muted-foreground mb-1">Comic Text</label>
            <Textarea 
              :model-value="act?.text || ''"
              @update:model-value="$emit('update-act-field', index, 'text', $event)"
              :rows="2"
              class="text-sm"
              placeholder="Text to appear in the comic panel..."
            />
          </div>
          
          <!-- Scene Description -->
          <div>
            <label class="block text-xs font-medium text-muted-foreground mb-1">Expanded Story</label>
            <Textarea 
              :model-value="act?.sceneDescription || act?.description || ''"
              @update:model-value="$emit('update-act-field', index, 'sceneDescription', $event)"
              :rows="4"
              class="text-sm"
              placeholder="The expanded, coherent story chunk from the original prompt..."
            />
          </div>
        </div>
        
        <Button 
          variant="outline" 
          class="w-full"
          @click="$emit('add-new-act')"
        >
          + Add New Act
        </Button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

defineProps({
  acts: {
    type: Array,
    default: () => []
  },
  regeneratingAct: {
    type: Number,
    default: -1
  }
});

defineEmits(['regenerate-act', 'delete-act', 'update-act-field', 'add-new-act']);
</script>