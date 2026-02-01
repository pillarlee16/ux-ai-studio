<template>
  <UContainer class="min-h-screen flex items-center justify-center">
    <div class="max-w-lg w-full space-y-8 p-8">
      <div class="text-center space-y-2">
        <h1 class="text-4xl font-bold text-highlighted">UX AI Studio</h1>
        <p class="text-dimmed">AI-powered design assistant for Figma</p>
      </div>

      <div class="grid grid-cols-2 gap-4">
        <UButton
          v-for="feature in features"
          :key="feature.path"
          :to="feature.path"
          variant="outline"
          color="neutral"
          size="xl"
          block
          class="flex-col items-start gap-2 p-4 h-auto"
        >
          <UIcon :name="feature.icon" class="w-6 h-6" />
          <div class="font-semibold">{{ feature.name }}</div>
          <div class="text-xs text-dimmed">{{ feature.desc }}</div>
        </UButton>
      </div>
    </div>
  </UContainer>
</template>

<script setup lang="ts">
const features = [
  { name: 'Story', path: '/story', icon: 'i-lucide-book-open', desc: 'UX storytelling & user journeys' },
  { name: 'Image', path: '/image', icon: 'i-lucide-image', desc: 'Generate images with Gemini AI' },
  { name: 'Video', path: '/video', icon: 'i-lucide-video', desc: 'Generate videos with AI' },
  { name: 'Audio', path: '/audio', icon: 'i-lucide-audio-lines', desc: 'Text-to-speech generation' },
  { name: 'Write', path: '/write', icon: 'i-lucide-pencil', desc: 'UX writing assistant' },
  { name: 'Review', path: '/review', icon: 'i-lucide-check-circle', desc: 'Writing review & feedback' },
]
</script>
