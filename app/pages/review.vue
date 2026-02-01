<script setup lang="ts">
useSeoMeta({
  title: 'Review',
  description: 'AI-powered UX writing review'
})

const toast = useToast()

const inputText = ref('')
const isLoading = ref(false)
const reviewResult = ref<any>(null)

const handleReview = async () => {
  if (!inputText.value.trim()) {
    toast.add({
      title: 'Error',
      description: 'Please enter some text to review',
      color: 'error'
    })
    return
  }

  isLoading.value = true
  reviewResult.value = null

  try {
    const result = await $fetch('/api/review-text', {
      method: 'POST',
      body: { text: inputText.value }
    })

    reviewResult.value = result

    toast.add({
      title: 'Review Complete',
      description: 'Your text has been reviewed successfully',
      color: 'success'
    })
  } catch (error) {
    console.error('Review error:', error)
    toast.add({
      title: 'Error',
      description: 'Failed to review text. Please try again.',
      color: 'error'
    })
  } finally {
    isLoading.value = false
  }
}

const handleClear = () => {
  inputText.value = ''
  reviewResult.value = null
}

const getChangeIcon = (type: string) => {
  const icons: Record<string, string> = {
    grammar: 'i-lucide-spell-check',
    voice: 'i-lucide-mic',
    formatting: 'i-lucide-align-left',
    punctuation: 'i-lucide-comma',
    terminology: 'i-lucide-book-open',
    tone: 'i-lucide-smile'
  }
  return icons[type] || 'i-lucide-check-circle'
}

const getChangeColor = (type: string) => {
  const colors: Record<string, string> = {
    grammar: 'blue',
    voice: 'purple',
    formatting: 'green',
    punctuation: 'amber',
    terminology: 'orange',
    tone: 'pink'
  }
  return colors[type] || 'neutral'
}
</script>

<template>
  <UDashboardPanel>
      <template #header>
        <UDashboardNavbar title="Review" />
      </template>

      <template #body>
        <div class="space-y-4 p-4">
          <UTextarea
            v-model="inputText"
            placeholder="Enter your UX text here for review..."
            :rows="10"
            :disabled="isLoading"
            class="w-full"
          />

          <div class="flex items-center gap-2">
            <UButton
              color="primary"
              size="lg"
              :loading="isLoading"
              :disabled="!inputText.trim()"
              @click="handleReview"
            >
              <template #leading>
                <UIcon name="i-lucide-sparkles" />
              </template>
              Review
            </UButton>

            <UButton
              color="neutral"
              variant="outline"
              size="lg"
              :disabled="isLoading"
              @click="handleClear"
            >
              <template #leading>
                <UIcon name="i-lucide-eraser" />
              </template>
              Clear
            </UButton>

            <UBadge
              v-if="inputText.length > 0"
              color="neutral"
              variant="subtle"
            >
              {{ inputText.length }} characters
            </UBadge>
          </div>

          <UCard v-if="reviewResult">
            <template #header>
              <div class="flex items-center justify-between">
                <h3 class="text-lg font-semibold">
                  Review Results
                </h3>
                <UBadge
                  :color="reviewResult.status === 'no_change' ? 'success' : 'primary'"
                  variant="subtle"
                >
                  {{ reviewResult.status === 'no_change' ? 'Perfect!' : 'Improvements Found' }}
                </UBadge>
              </div>
            </template>

            <div class="space-y-6">
              <!-- No Changes Needed -->
              <div
                v-if="reviewResult.status === 'no_change'"
                class="p-6 bg-success/10 border border-success/20 rounded-lg"
              >
                <div class="flex items-start gap-4">
                  <div class="shrink-0">
                    <UIcon
                      name="i-lucide-check-circle-2"
                      class="text-success text-2xl"
                    />
                  </div>
                  <div class="flex-1">
                    <h4 class="text-success font-semibold mb-1">
                      Excellent!
                    </h4>
                    <p class="text-sm text-muted">
                      {{ reviewResult.message }}
                    </p>
                  </div>
                </div>
              </div>

              <!-- Suggestions -->
              <div v-else class="space-y-6">
                <!-- Original vs Suggested Comparison -->
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div class="space-y-2">
                    <div class="flex items-center gap-2">
                      <UIcon
                        name="i-lucide-file-text"
                        class="text-muted"
                      />
                      <h4 class="text-sm font-semibold text-dimmed">
                        Original Text
                      </h4>
                    </div>
                    <div class="p-4 bg-elevated/50 rounded-lg border border-default">
                      <p class="text-sm whitespace-pre-wrap">
                        {{ reviewResult.original_text }}
                      </p>
                    </div>
                  </div>

                  <div class="space-y-2">
                    <div class="flex items-center gap-2">
                      <UIcon
                        name="i-lucide-sparkles"
                        class="text-primary"
                      />
                      <h4 class="text-sm font-semibold text-primary">
                        Suggested Text
                      </h4>
                    </div>
                    <div class="p-4 bg-primary/10 rounded-lg border border-primary/20">
                      <p class="text-sm whitespace-pre-wrap font-medium">
                        {{ reviewResult.suggested_text }}
                      </p>
                    </div>
                  </div>
                </div>

                <!-- Changes List -->
                <div
                  v-if="reviewResult.changes && reviewResult.changes.length > 0"
                  class="space-y-3"
                >
                  <div class="flex items-center gap-2">
                    <UIcon
                      name="i-lucide-list"
                      class="text-muted"
                    />
                    <h4 class="text-sm font-semibold">
                      Improvements Made
                    </h4>
                    <UBadge
                      color="neutral"
                      variant="subtle"
                      size="xs"
                    >
                      {{ reviewResult.changes.length }}
                    </UBadge>
                  </div>

                  <div class="space-y-2">
                    <div
                      v-for="(change, index) in reviewResult.changes"
                      :key="index"
                      class="p-4 bg-elevated/50 rounded-lg border border-default hover:border-primary/30 transition-colors"
                    >
                      <div class="flex items-start gap-3">
                        <div class="shrink-0 mt-0.5">
                          <UIcon
                            :name="getChangeIcon(change.type)"
                            :class="`text-${getChangeColor(change.type)}`"
                          />
                        </div>
                        <div class="flex-1 space-y-2">
                          <div class="flex items-center gap-2">
                            <UBadge
                              :color="getChangeColor(change.type)"
                              variant="subtle"
                              size="xs"
                            >
                              {{ change.type }}
                            </UBadge>
                          </div>
                          <p class="text-sm text-muted">
                            {{ change.reason }}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </UCard>
        </div>
      </template>
  </UDashboardPanel>
</template>
