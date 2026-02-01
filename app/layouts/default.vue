<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

const route = useRoute()
const toast = useToast()

const open = ref(false)

const links = [[{
  label: 'Home',
  icon: 'i-lucide-house',
  to: '/',
  onSelect: () => {
    open.value = false
  }
}, {
  label: 'Concept',
  icon: 'i-lucide-lightbulb',
  defaultOpen: true,
  children: [{
    label: 'Story',
    icon: 'i-lucide-book-open',
    to: '/story',
    onSelect: () => {
      open.value = false
    }
  }, {
    label: 'Image',
    icon: 'i-lucide-image',
    to: '/image',
    onSelect: () => {
      open.value = false
    }
  }, {
    label: 'Video',
    icon: 'i-lucide-video',
    to: '/video',
    onSelect: () => {
      open.value = false
    }
  }, {
    label: 'Audio',
    icon: 'i-lucide-audio-lines',
    to: '/audio',
    onSelect: () => {
      open.value = false
    }
  }]
}, {
  label: 'Writing',
  icon: 'i-lucide-notebook',
  defaultOpen: true,
  children: [{
    label: 'Write',
    icon: 'i-lucide-pencil',
    to: '/write',
    onSelect: () => {
      open.value = false
    }
  }, {
    label: 'Review',
    icon: 'i-lucide-check-circle',
    to: '/review',
    onSelect: () => {
      open.value = false
    }
  }]
}, {
  label: 'Guideline',
  icon: 'i-lucide-file-text',
  defaultOpen: true,
  children: [{
    label: 'Figma Bot',
    icon: 'i-simple-icons-figma',
    to: '/figma',
    onSelect: () => {
      open.value = false
    }
  }]
}], [{
  label: 'Help & Support',
  icon: 'i-lucide-info',
  to: 'https://github.com',
  target: '_blank'
}]] satisfies NavigationMenuItem[][]

const groups = computed(() => [{
  id: 'links',
  label: 'Go to',
  items: links.flat()
}])

// TODO: 쿠키 동의 toast 검토 필요
// onMounted(async () => {
//   const cookie = useCookie('cookie-consent')
//   if (cookie.value === 'accepted') {
//     return
//   }
//
//   toast.add({
//     title: 'We use first-party cookies to enhance your experience on our website.',
//     duration: 0,
//     close: false,
//     actions: [{
//       label: 'Accept',
//       color: 'neutral',
//       variant: 'outline',
//       onClick: () => {
//         cookie.value = 'accepted'
//       }
//     }, {
//       label: 'Opt out',
//       color: 'neutral',
//       variant: 'ghost'
//     }]
//   })
// })
</script>

<template>
  <UDashboardGroup unit="rem">
    <UDashboardSidebar
      id="default"
      v-model:open="open"
      collapsible
      resizable
      class="bg-elevated/25"
      :ui="{ footer: 'lg:border-t lg:border-default' }"
    >
      <template #header="{ collapsed }">
        <TeamsMenu :collapsed="collapsed" />
      </template>

      <template #default="{ collapsed }">
        <UDashboardSearchButton :collapsed="collapsed" class="bg-transparent ring-default" />

        <UNavigationMenu
          :collapsed="collapsed"
          :items="links[0]"
          orientation="vertical"
          tooltip
          popover
        />

        <UNavigationMenu
          :collapsed="collapsed"
          :items="links[1]"
          orientation="vertical"
          tooltip
          class="mt-auto"
        />
      </template>

      <template #footer="{ collapsed }">
        <UserMenu :collapsed="collapsed" />
      </template>
    </UDashboardSidebar>

    <UDashboardSearch :groups="groups" />

    <slot />

    <NotificationsSlideover />
  </UDashboardGroup>
</template>
