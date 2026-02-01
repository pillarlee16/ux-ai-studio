<script setup lang="ts">
const toast = useToast()

const items = [{
  label: 'Image',
  icon: 'i-lucide-image',
  value: 'image'
}, {
  label: 'Video',
  icon: 'i-lucide-video',
  value: 'video'
}, {
  label: 'Audio',
  icon: 'i-lucide-music',
  value: 'audio'
}]

const activeTab = ref('audio')

watch(activeTab, (newTab) => {
  if (newTab !== 'audio') {
    navigateTo(`/${newTab}`)
  }
})

const model = ref('Gemini 2.5 Flash TTS')
const voice = ref('Kore')
const script = ref('')

const modelOptions = ['Gemini 2.5 Flash TTS', 'Gemini 2.5 Pro TTS']
const voiceOptions = ['Kore', 'Charon', 'Aoede', 'Fenrir', 'Puck']

const generatedAudios = ref<Array<{ audio: string, mimeType: string, text: string, voiceName: string }>>([])
const isGenerating = ref(false)

const handleGenerate = async () => {
  try {
    isGenerating.value = true
    const data = await $fetch('/api/generate-speech', {
      method: 'POST',
      body: {
        text: script.value,
        voiceName: voice.value
      }
    })
    generatedAudios.value = [data]
  } catch (error) {
    toast.add({ title: 'Error', description: 'Failed to generate speech', color: 'error' })
  } finally {
    isGenerating.value = false
  }
}
</script>

<template>
  <UDashboardPanel>
    <template #header>
      <UDashboardNavbar title="Audio" />
    </template>

    <template #body>
      <UContainer class="py-6 space-y-5">
        <UTabs v-model="activeTab" :items="items" class="w-full" />

        <UFormField label="Model">
          <USelect v-model="model" :items="modelOptions" icon="i-lucide-cpu" class="w-full" />
        </UFormField>

        <UFormField label="Voice">
          <USelect v-model="voice" :items="voiceOptions" icon="i-lucide-mic" class="w-full" />
        </UFormField>

        <UFormField label="Script">
          <UTextarea
            v-model="script"
            placeholder="Type your text to generate speech"
            :rows="6"
            :maxlength="500"
            class="w-full"
          />
          <template #hint>
            {{ script.length }} / 500
          </template>
        </UFormField>

        <UButton
          block
          size="lg"
          icon="i-lucide-sparkles"
          :label="isGenerating ? 'Generating...' : 'Generate'"
          :loading="isGenerating"
          :disabled="!script || isGenerating"
          @click="handleGenerate"
        />

        <div v-if="isGenerating" class="text-center">
          <p class="text-sm text-muted">
            Speech generation in progress...
          </p>
        </div>

        <div v-if="generatedAudios.length > 0" class="space-y-3 pt-4 border-t border-default">
          <p class="text-sm font-medium text-muted">
            Generated Audio
          </p>
          <div class="grid gap-3">
            <div
              v-for="(audioData, index) in generatedAudios"
              :key="index"
              class="rounded-lg border border-default p-4 space-y-3"
            >
              <audio
                :src="`data:${audioData.mimeType};base64,${audioData.audio}`"
                controls
                class="w-full"
              >
                Your browser does not support audio playback.
              </audio>

              <div class="flex items-center justify-between text-xs text-muted">
                <span>Voice: {{ audioData.voiceName }}</span>
                <span>{{ audioData.mimeType.split('/')[1].toUpperCase() }}</span>
              </div>
              <p class="text-sm text-dimmed italic">
                "{{ audioData.text }}"
              </p>
            </div>
          </div>
        </div>
      </UContainer>
    </template>
  </UDashboardPanel>
</template>
