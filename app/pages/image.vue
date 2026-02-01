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

const activeTab = ref('image')

watch(activeTab, (newTab) => {
  if (newTab !== 'image') {
    navigateTo(`/${newTab}`)
  }
})

const prompt = ref('')
const count = ref(1)
const aspectRatio = ref('1:1')
const generatedImages = ref<Array<{ data: string, mimeType: string }>>([])
const isGenerating = ref(false)
const insertingIndex = ref<number | null>(null)

const aspectRatioOptions = ['1:1', '16:9', '9:16', '4:3', '3:4']

const handleGenerate = async () => {
  try {
    isGenerating.value = true
    const data = await $fetch('/api/generate-image', {
      method: 'POST',
      body: {
        prompt: prompt.value
      }
    })
    generatedImages.value = data.images
  } catch (error) {
    toast.add({ title: 'Error', description: 'Failed to generate image', color: 'error' })
  } finally {
    isGenerating.value = false
  }
}

const addToFigma = async (image: { data: string, mimeType: string }, index: number) => {
  try {
    insertingIndex.value = index
    const imageData = `data:${image.mimeType};base64,${image.data}`
    await figma.insertImage(imageData)
    await figma.notify('Image added to Figma!')
  } catch (error) {
    await figma.notify('Failed to add image to Figma')
  } finally {
    insertingIndex.value = null
  }
}
</script>

<template>
  <UDashboardPanel>
    <template #header>
      <UDashboardNavbar title="Image" />
    </template>

    <template #body>
      <UContainer class="py-6 space-y-5">
        <UTabs v-model="activeTab" :items="items" class="w-full" />

        <UFormField label="Prompt">
          <UTextarea
            v-model="prompt"
            placeholder="Describe your image"
            :rows="4"
            class="w-full"
          />
        </UFormField>

        <div class="flex items-center gap-3">
          <UFormField label="Count">
            <UInputNumber v-model="count" :min="1" :max="4" />
          </UFormField>

          <UFormField label="Aspect Ratio">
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

        <div v-if="generatedImages.length > 0" class="space-y-3 pt-4 border-t border-default">
          <p class="text-sm font-medium text-muted">
            Generated Images
          </p>
          <div class="grid gap-3">
            <div
              v-for="(image, index) in generatedImages"
              :key="index"
              class="relative group rounded-lg overflow-hidden border border-default"
            >
              <img
                :src="`data:${image.mimeType};base64,${image.data}`"
                :alt="`Generated image ${index + 1}`"
                class="w-full h-auto"
              >

              <div class="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <UButton
                  icon="i-lucide-layers"
                  :label="insertingIndex === index ? 'Adding...' : 'Add to Figma'"
                  :loading="insertingIndex === index"
                  :disabled="insertingIndex !== null"
                  @click="addToFigma(image, index)"
                />
              </div>
            </div>
          </div>
        </div>
      </UContainer>
    </template>
  </UDashboardPanel>
</template>
