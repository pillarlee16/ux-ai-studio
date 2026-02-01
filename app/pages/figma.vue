<script setup lang="ts">
const figma = useFigma()

// State
const nodeType = ref<'RECTANGLE' | 'ELLIPSE' | 'TEXT' | 'FRAME'>('RECTANGLE')
const nodeName = ref('Test Node')
const nodeWidth = ref(100)
const nodeHeight = ref(100)
const nodeX = ref(0)
const nodeY = ref(0)

const resultLog = ref<string[]>([])
const isLoading = ref(false)
const selectedNodeId = ref('')

const imagePrompt = ref('A cute red panda wearing a tiny hat')

// Helper to log results
const log = (message: string, data?: any) => {
  const timestamp = new Date().toLocaleTimeString()
  const logMessage = data
    ? `[${timestamp}] ${message}: ${JSON.stringify(data, null, 2)}`
    : `[${timestamp}] ${message}`
  resultLog.value.unshift(logMessage)
  console.log(logMessage, data)
}

// Predefined Commands
const testGetSelection = async () => {
  isLoading.value = true
  try {
    const selection = await figma.getSelection()
    log('Get Selection', selection)
    if (selection.length > 0) {
      selectedNodeId.value = selection[0].id
    }
  } catch (error) {
    log('Error', error)
  } finally {
    isLoading.value = false
  }
}

const testCreateNode = async () => {
  isLoading.value = true
  try {
    const node = await figma.createNode({
      type: nodeType.value,
      name: nodeName.value,
      width: nodeWidth.value,
      height: nodeHeight.value,
      x: nodeX.value,
      y: nodeY.value
    })
    log('Node Created', node)
    selectedNodeId.value = node.id
  } catch (error) {
    log('Error', error)
  } finally {
    isLoading.value = false
  }
}

const testUpdateNode = async () => {
  if (!selectedNodeId.value) {
    log('Error: No node selected')
    return
  }

  isLoading.value = true
  try {
    await figma.updateNode({
      id: selectedNodeId.value,
      props: {
        name: nodeName.value,
        width: nodeWidth.value,
        height: nodeHeight.value
      }
    })
    log('Node Updated', { id: selectedNodeId.value })
    await figma.notify('Node updated!')
  } catch (error) {
    log('Error', error)
  } finally {
    isLoading.value = false
  }
}

const testDeleteNode = async () => {
  if (!selectedNodeId.value) {
    log('Error: No node selected')
    return
  }

  isLoading.value = true
  try {
    await figma.deleteNode(selectedNodeId.value)
    log('Node Deleted', { id: selectedNodeId.value })
    selectedNodeId.value = ''
  } catch (error) {
    log('Error', error)
  } finally {
    isLoading.value = false
  }
}

const testNotify = async () => {
  isLoading.value = true
  try {
    await figma.notify('Hello from Nuxt! 👋', { timeout: 3000 })
    log('Notification sent')
  } catch (error) {
    log('Error', error)
  } finally {
    isLoading.value = false
  }
}

const testGetPageName = async () => {
  isLoading.value = true
  try {
    const pageName = await figma.getCurrentPageName()
    log('Current Page Name', pageName)
  } catch (error) {
    log('Error', error)
  } finally {
    isLoading.value = false
  }
}

const testFindByType = async () => {
  isLoading.value = true
  try {
    const nodes = await figma.findNodesByType('RECTANGLE')
    log('Found Rectangles', nodes)
  } catch (error) {
    log('Error', error)
  } finally {
    isLoading.value = false
  }
}

// Dynamic Execution
const testDynamicRectangle = async () => {
  isLoading.value = true
  try {
    const result = await figma.run((figma, { width, height, color }) => {
      const rect = figma.createRectangle()
      rect.resize(width, height)
      rect.name = 'Dynamic Red Rectangle'
      rect.fills = [{ type: 'SOLID', color }]
      rect.x = 200
      rect.y = 200

      figma.currentPage.appendChild(rect)
      figma.notify('Created red rectangle with code!')

      return { id: rect.id, name: rect.name }
    }, {
      width: 150,
      height: 150,
      color: { r: 1, g: 0, b: 0 }
    })

    log('Dynamic Rectangle Created', result)
  } catch (error) {
    log('Error', error)
  } finally {
    isLoading.value = false
  }
}

const testDynamicGrid = async () => {
  isLoading.value = true
  try {
    await figma.run((figma) => {
      const colors = [
        { r: 1, g: 0, b: 0 },
        { r: 0, g: 1, b: 0 },
        { r: 0, g: 0, b: 1 },
        { r: 1, g: 1, b: 0 },
        { r: 1, g: 0, b: 1 },
        { r: 0, g: 1, b: 1 }
      ]

      const frame = figma.createFrame()
      frame.name = 'Colorful Grid'
      frame.resize(300, 300)

      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          const rect = figma.createRectangle()
          rect.resize(80, 80)
          rect.x = i * 100
          rect.y = j * 100
          rect.fills = [{
            type: 'SOLID',
            color: colors[(i + j) % colors.length]
          }]
          frame.appendChild(rect)
        }
      }

      figma.currentPage.appendChild(frame)
      figma.notify('Created 3x3 colorful grid!')

      return 'Grid created'
    })

    log('Colorful Grid Created')
  } catch (error) {
    log('Error', error)
  } finally {
    isLoading.value = false
  }
}

// Image Generation + Insertion
const testGenerateAndInsert = async () => {
  isLoading.value = true
  try {
    log('Generating image with AI...')

    const response = await $fetch('/api/generate-image', {
      method: 'POST',
      body: { prompt: imagePrompt.value }
    })

    if (response.images.length > 0) {
      log('Image generated, inserting into Figma...')

      const imageData = `data:${response.images[0].mimeType};base64,${response.images[0].data}`
      const node = await figma.insertImage(imageData)

      log('Image inserted into Figma', node)
      await figma.notify('AI-generated image inserted! 🎨')
    }
  } catch (error) {
    log('Error', error)
  } finally {
    isLoading.value = false
  }
}

const clearLog = () => {
  resultLog.value = []
}
</script>

<template>
  <div class="max-w-6xl mx-auto py-8 px-4">
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Left Column: Controls -->
      <div class="space-y-6">
        <div>
          <h1 class="text-2xl font-bold text-white mb-2">Figma API Tester</h1>
          <p class="text-sm text-neutral-400">Test both predefined commands and dynamic execution</p>
        </div>

        <!-- Node Parameters -->
        <div class="space-y-4 p-4 rounded-xl bg-neutral-900 border border-neutral-800">
          <h2 class="text-sm font-bold text-neutral-500 uppercase tracking-wide">Node Parameters</h2>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="text-xs text-neutral-400 mb-1 block">Type</label>
              <USelectMenu
                v-model="nodeType"
                :options="['RECTANGLE', 'ELLIPSE', 'TEXT', 'FRAME']"
                size="sm"
                :ui="{ base: 'bg-neutral-800 border-neutral-700 text-white' }"
              />
            </div>

            <div>
              <label class="text-xs text-neutral-400 mb-1 block">Name</label>
              <UInput
                v-model="nodeName"
                size="sm"
                :ui="{ base: 'bg-neutral-800 border-neutral-700 text-white' }"
              />
            </div>

            <div>
              <label class="text-xs text-neutral-400 mb-1 block">Width</label>
              <UInput
                v-model.number="nodeWidth"
                type="number"
                size="sm"
                :ui="{ base: 'bg-neutral-800 border-neutral-700 text-white' }"
              />
            </div>

            <div>
              <label class="text-xs text-neutral-400 mb-1 block">Height</label>
              <UInput
                v-model.number="nodeHeight"
                type="number"
                size="sm"
                :ui="{ base: 'bg-neutral-800 border-neutral-700 text-white' }"
              />
            </div>

            <div>
              <label class="text-xs text-neutral-400 mb-1 block">X</label>
              <UInput
                v-model.number="nodeX"
                type="number"
                size="sm"
                :ui="{ base: 'bg-neutral-800 border-neutral-700 text-white' }"
              />
            </div>

            <div>
              <label class="text-xs text-neutral-400 mb-1 block">Y</label>
              <UInput
                v-model.number="nodeY"
                type="number"
                size="sm"
                :ui="{ base: 'bg-neutral-800 border-neutral-700 text-white' }"
              />
            </div>
          </div>

          <div v-if="selectedNodeId" class="text-xs text-green-400 bg-green-400/10 p-2 rounded">
            Selected Node: {{ selectedNodeId }}
          </div>
        </div>

        <!-- Predefined Commands -->
        <div class="space-y-3 p-4 rounded-xl bg-neutral-900 border border-neutral-800">
          <h2 class="text-sm font-bold text-neutral-500 uppercase tracking-wide">Predefined Commands</h2>

          <div class="grid grid-cols-2 gap-2">
            <UButton
              size="sm"
              color="primary"
              variant="soft"
              :loading="isLoading"
              @click="testGetSelection"
            >
              <UIcon name="i-lucide-mouse-pointer-click" class="mr-1" />
              Get Selection
            </UButton>

            <UButton
              size="sm"
              color="green"
              variant="soft"
              :loading="isLoading"
              @click="testCreateNode"
            >
              <UIcon name="i-lucide-plus-square" class="mr-1" />
              Create Node
            </UButton>

            <UButton
              size="sm"
              color="yellow"
              variant="soft"
              :loading="isLoading"
              :disabled="!selectedNodeId"
              @click="testUpdateNode"
            >
              <UIcon name="i-lucide-edit" class="mr-1" />
              Update Node
            </UButton>

            <UButton
              size="sm"
              color="red"
              variant="soft"
              :loading="isLoading"
              :disabled="!selectedNodeId"
              @click="testDeleteNode"
            >
              <UIcon name="i-lucide-trash-2" class="mr-1" />
              Delete Node
            </UButton>

            <UButton
              size="sm"
              color="neutral"
              variant="soft"
              :loading="isLoading"
              @click="testNotify"
            >
              <UIcon name="i-lucide-bell" class="mr-1" />
              Notify
            </UButton>

            <UButton
              size="sm"
              color="neutral"
              variant="soft"
              :loading="isLoading"
              @click="testGetPageName"
            >
              <UIcon name="i-lucide-file" class="mr-1" />
              Get Page
            </UButton>

            <UButton
              size="sm"
              color="neutral"
              variant="soft"
              :loading="isLoading"
              @click="testFindByType"
              class="col-span-2"
            >
              <UIcon name="i-lucide-search" class="mr-1" />
              Find Rectangles
            </UButton>
          </div>
        </div>

        <!-- Dynamic Execution -->
        <div class="space-y-3 p-4 rounded-xl bg-neutral-900 border border-neutral-800">
          <h2 class="text-sm font-bold text-neutral-500 uppercase tracking-wide">Dynamic Code Execution</h2>

          <div class="grid grid-cols-2 gap-2">
            <UButton
              size="sm"
              color="purple"
              variant="soft"
              :loading="isLoading"
              @click="testDynamicRectangle"
            >
              <UIcon name="i-lucide-code" class="mr-1" />
              Red Rectangle
            </UButton>

            <UButton
              size="sm"
              color="purple"
              variant="soft"
              :loading="isLoading"
              @click="testDynamicGrid"
            >
              <UIcon name="i-lucide-grid-3x3" class="mr-1" />
              Colorful Grid
            </UButton>
          </div>
        </div>

        <!-- AI Image Generation -->
        <div class="space-y-3 p-4 rounded-xl bg-neutral-900 border border-neutral-800">
          <h2 class="text-sm font-bold text-neutral-500 uppercase tracking-wide">AI Image Generation</h2>

          <div>
            <label class="text-xs text-neutral-400 mb-1 block">Prompt</label>
            <UTextarea
              v-model="imagePrompt"
              :rows="3"
              placeholder="Describe the image..."
              :ui="{ base: 'bg-neutral-800 border-neutral-700 text-white' }"
            />
          </div>

          <UButton
            block
            size="sm"
            color="primary"
            :loading="isLoading"
            @click="testGenerateAndInsert"
          >
            <UIcon name="i-lucide-sparkles" class="mr-2" />
            Generate & Insert Image
          </UButton>
        </div>
      </div>

      <!-- Right Column: Results Log -->
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-sm font-bold text-neutral-500 uppercase tracking-wide">Results Log</h2>
          <UButton
            size="xs"
            color="neutral"
            variant="ghost"
            @click="clearLog"
          >
            Clear
          </UButton>
        </div>

        <div class="h-[calc(100vh-12rem)] overflow-auto rounded-xl bg-neutral-900 border border-neutral-800 p-4 font-mono text-xs">
          <div v-if="resultLog.length === 0" class="text-neutral-600 text-center py-8">
            No results yet. Try clicking a button!
          </div>

          <div
            v-for="(log, index) in resultLog"
            :key="index"
            class="mb-3 pb-3 border-b border-neutral-800 last:border-0"
          >
            <pre class="text-neutral-300 whitespace-pre-wrap break-words">{{ log }}</pre>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
