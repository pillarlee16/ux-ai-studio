<script setup lang="ts">
const { isNotificationsSlideoverOpen } = useDashboard()

const notifications = ref([
  {
    id: 1,
    sender: {
      name: 'Gemini AI',
      avatar: {
        src: 'https://api.dicebear.com/7.x/bottts/svg?seed=gemini',
        alt: 'Gemini AI'
      }
    },
    body: 'Your image generation is complete!',
    date: new Date().toISOString(),
    unread: true
  },
  {
    id: 2,
    sender: {
      name: 'System',
      avatar: {
        src: 'https://api.dicebear.com/7.x/bottts/svg?seed=system',
        alt: 'System'
      }
    },
    body: 'Video processing started',
    date: new Date(Date.now() - 3600000).toISOString(),
    unread: false
  }
])
</script>

<template>
  <USlideover
    v-model:open="isNotificationsSlideoverOpen"
    title="Notifications"
  >
    <template #body>
      <div
        v-for="notification in notifications"
        :key="notification.id"
        class="px-3 py-2.5 rounded-md hover:bg-elevated/50 flex items-center gap-3 relative -mx-3 first:-mt-3 last:-mb-3"
      >
        <UChip
          color="error"
          :show="!!notification.unread"
          inset
        >
          <UAvatar
            v-bind="notification.sender.avatar"
            :alt="notification.sender.name"
            size="md"
          />
        </UChip>

        <div class="text-sm flex-1">
          <p class="flex items-center justify-between">
            <span class="text-highlighted font-medium">{{ notification.sender.name }}</span>

            <time
              :datetime="notification.date"
              class="text-muted text-xs"
            >
              {{ new Date(notification.date).toLocaleTimeString() }}
            </time>
          </p>

          <p class="text-dimmed">
            {{ notification.body }}
          </p>
        </div>
      </div>
    </template>
  </USlideover>
</template>
