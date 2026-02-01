<script setup lang="ts">
import type { UIMessage } from 'ai'
import { Chat } from '@ai-sdk/vue'
import { DefaultChatTransport } from 'ai'
import { useClipboard } from '@vueuse/core'

useSeoMeta({
  title: 'Story'
})

const toast = useToast()
const clipboard = useClipboard()
const copied = ref(false)

const input = ref('')

const chat = new Chat({
  transport: new DefaultChatTransport({ api: '/api/story' }),
  messages: [{
    id: '1',
    role: 'assistant',
    parts: [{ type: 'text', text: 'Hello! I\'m your UX storytelling assistant. How can I help you today?\n\nI can help you with:\n- **User stories** (As a..., I want..., So that... + acceptance criteria)\n- **User journey maps** (stages, actions, thoughts, emotions, pain points)\n- **Scenario narratives** (detailed user interaction stories)\n- **Storyboard scripts** (scene-by-scene visual descriptions)' }]
  }],
  onError(error) {
    toast.add({ title: 'Error', description: error.message, color: 'error' })
  }
})

async function handleSubmit(e: Event) {
  e.preventDefault()
  if (!input.value.trim() || chat.status !== 'ready') return

  const text = input.value
  input.value = ''
  await chat.sendMessage({ text })
}

function copy(e: MouseEvent, message: UIMessage) {
  const text = message.parts
    .filter((part): part is { type: 'text', text: string } => part.type === 'text')
    .map(part => part.text)
    .join('')
  clipboard.copy(text)
  copied.value = true
  setTimeout(() => {
    copied.value = false
  }, 2000)
}

const quickPrompts = [
  { label: 'Write a user story for login', icon: 'i-lucide-user' },
  { label: 'Create a checkout journey map', icon: 'i-lucide-map' },
  { label: 'Describe an onboarding scenario', icon: 'i-lucide-rocket' },
  { label: 'Script a storyboard for search', icon: 'i-lucide-book-open' }
]

function useQuickPrompt(prompt: string) {
  input.value = prompt
}
</script>

<template>
  <UDashboardPanel id="story" :ui="{ body: 'p-0 sm:p-0' }">
    <template #header>
      <UDashboardNavbar title="Story">
        <template #right>
          <UBadge color="primary" variant="subtle">
            AI Storytelling Assistant
          </UBadge>
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <UContainer class="flex-1 flex flex-col gap-4 sm:gap-6">
        <UChatMessages
          should-auto-scroll
          :messages="chat.messages"
          :status="chat.status"
          :assistant="chat.status !== 'streaming' ? { actions: [{ label: 'Copy', icon: copied ? 'i-lucide-copy-check' : 'i-lucide-copy', onClick: copy }] } : { actions: [] }"
          :spacing-offset="160"
          class="pt-4 sm:pt-6 pb-4 sm:pb-6"
        />

        <div v-if="chat.messages.length <= 1" class="flex flex-wrap gap-2 justify-center">
          <UButton
            v-for="prompt in quickPrompts"
            :key="prompt.label"
            :icon="prompt.icon"
            :label="prompt.label"
            size="sm"
            color="neutral"
            variant="outline"
            class="rounded-full"
            @click="useQuickPrompt(prompt.label)"
          />
        </div>

        <UChatPrompt
          v-model="input"
          :status="chat.status"
          variant="subtle"
          placeholder="Ask the AI storytelling assistant..."
          class="sticky bottom-4 z-10"
          :ui="{ base: 'px-1.5' }"
          @submit="handleSubmit"
        >
          <template #footer>
            <div class="flex items-center gap-1">
              <UButton
                icon="i-lucide-paperclip"
                color="neutral"
                variant="ghost"
                size="sm"
              />
            </div>

            <UChatPromptSubmit
              :status="chat.status"
              color="neutral"
              size="sm"
            />
          </template>
        </UChatPrompt>
      </UContainer>
    </template>
  </UDashboardPanel>
</template>
