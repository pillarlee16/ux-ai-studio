<script setup lang="ts">
const figma = useFigma()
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

const activeTab = ref('video')

watch(activeTab, (newTab) => {
  if (newTab !== 'video') {
    navigateTo(`/${newTab}`)
  }
})

const model = ref('Google Veo 3.1 Fast')
const prompt = ref('')
const resolution = ref('720p')
const duration = ref('4s')
const aspectRatio = ref('16:9')

const modelOptions = ['Google Veo 3.1 Fast', 'Google Veo 3.0']
const resolutionOptions = ['480p', '720p', '1080p']
const durationOptions = ['4s', '6s', '8s']
const aspectRatioOptions = ['16:9', '9:16', '1:1', '4:3']

const generatedVideos = ref<Array<{ video: string, mimeType: string, duration: number, resolution: string }>>([])
const isGenerating = ref(false)
const insertingIndex = ref<number | null>(null)

const handleGenerate = async () => {
  try {
    isGenerating.value = true
    const data = await $fetch('/api/generate-video', {
      method: 'POST',
      body: {
        prompt: prompt.value
      }
    })
    generatedVideos.value = [data]
  } catch (error) {
    toast.add({ title: 'Error', description: 'Failed to generate video', color: 'error' })
  } finally {
    isGenerating.value = false
  }
}

const addVideoToFigma = async (videoData: { video: string, mimeType: string }, index: number) => {
  try {
    insertingIndex.value = index
    const videoBase64 = `data:${videoData.mimeType};base64,${videoData.video}`
    await figma.insertVideo(videoBase64, videoData.mimeType)
    await figma.notify('Video added to Figma!')
  } catch (error) {
    await figma.notify('Failed to add video to Figma')
  } finally {
    insertingIndex.value = null
  }
}
</script>

<template>
  <UDashboardPanel>
    <template #header>
      <UDashboardNavbar title="Video" />
    </template>

    <template #body>
      <UContainer class="py-6 space-y-5">
        <UTabs v-model="activeTab" :items="items" class="w-full" />

        <UFormField label="Model">
          <USelect v-model="model" :items="modelOptions" icon="i-simple-icons-google" class="w-full" />
        </UFormField>

        <UFormField label="Prompt">
          <UTextarea
            v-model="prompt"
            placeholder="Describe your video"
            :rows="5"
            class="w-full"
          />
        </UFormField>

        <div class="grid grid-cols-3 gap-3">
          <UFormField label="Resolution">
            <USelect v-model="resolution" :items="resolutionOptions" />
          </UFormField>

          <UFormField label="Duration">
            <USelect v-model="duration" :items="durationOptions" />
          </UFormField>

          <UFormField label="Ratio">
            <USelect v-model="aspectRatio" :items="aspectRatioOptions" />
          </UFormField>
        </div>

        <UButton
          block
          size="lg"
          icon="i-lucide-sparkles"
          :label="isGenerating ? 'Generating...' : 'Generate'"
          :loading="isGenerating"
          :disabled="!prompt || isGenerating"
          @click="handleGenerate"
        />

        <div v-if="isGenerating" class="text-center space-y-1">
          <p class="text-sm text-muted">
            Video generation in progress...
          </p>
          <p class="text-xs text-dimmed">
            This may take 2-5 minutes.
          </p>
        </div>

        <div v-if="generatedVideos.length > 0" class="space-y-3 pt-4 border-t border-default">
          <p class="text-sm font-medium text-muted">
            Generated Video
          </p>
          <div class="grid gap-3">
            <div
              v-for="(videoData, index) in generatedVideos"
              :key="index"
              class="relative rounded-lg overflow-hidden border border-default group"
            >
              <video
                :src="`data:${videoData.mimeType};base64,${videoData.video}`"
                controls
                playsinline
                class="w-full h-auto"
              >
                Your browser does not support video playback.
              </video>

              <div class="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                <UButton
                  icon="i-lucide-plus"
                  :label="insertingIndex === index ? 'Adding...' : 'Add to Figma'"
                  class="pointer-events-auto"
                  :loading="insertingIndex === index"
                  :disabled="insertingIndex !== null"
                  @click="addVideoToFigma(videoData, index)"
                />
              </div>

              <div class="p-3 flex items-center justify-between text-xs text-muted">
                <span>{{ videoData.resolution }}p</span>
                <span>{{ videoData.duration }}s</span>
                <span>{{ videoData.mimeType.split('/')[1].toUpperCase() }}</span>
              </div>
            </div>
          </div>
        </div>
      </UContainer>
    </template>
  </UDashboardPanel>
</template>
