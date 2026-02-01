<script setup lang="ts">
const figma = useFigma()

// Example 1: Using predefined commands (simple, type-safe)
const createRectangleWithCommand = async () => {
  try {
    const rect = await figma.createNode({
      type: 'RECTANGLE',
      width: 200,
      height: 100,
      name: 'My Rectangle',
      x: 0,
      y: 0
    })

    await figma.notify(`Created rectangle: ${rect.name}`)
    console.log('Created:', rect)
  } catch (error) {
    console.error('Error:', error)
  }
}

// Example 2: Using dynamic code execution (flexible, for AI/complex logic)
const createRectangleWithCode = async () => {
  try {
    const result = await figma.run((figma, { width, height }) => {
      const rect = figma.createRectangle()
      rect.resize(width, height)
      rect.name = 'Dynamic Rectangle'
      rect.fills = [{ type: 'SOLID', color: { r: 1, g: 0, b: 0 } }]

      figma.currentPage.appendChild(rect)
      figma.notify('Created red rectangle!')

      return { id: rect.id, name: rect.name }
    }, { width: 150, height: 150 })

    console.log('Created:', result)
  } catch (error) {
    console.error('Error:', error)
  }
}

// Example 3: Get selection
const getSelection = async () => {
  try {
    const selection = await figma.getSelection()
    console.log('Selected nodes:', selection)
    await figma.notify(`Selected ${selection.length} node(s)`)
  } catch (error) {
    console.error('Error:', error)
  }
}

// Example 4: Complex AI-generated operation
const aiGeneratedOperation = async () => {
  try {
    // Simulate AI-generated code
    await figma.run((figma) => {
      // Create a grid of rectangles
      const colors = [
        { r: 1, g: 0, b: 0 },
        { r: 0, g: 1, b: 0 },
        { r: 0, g: 0, b: 1 }
      ]

      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          const rect = figma.createRectangle()
          rect.resize(50, 50)
          rect.x = i * 60
          rect.y = j * 60
          rect.fills = [{
            type: 'SOLID',
            color: colors[(i + j) % 3]
          }]
          figma.currentPage.appendChild(rect)
        }
      }

      figma.notify('Created 3x3 colorful grid!')
    })
  } catch (error) {
    console.error('Error:', error)
  }
}

// Example 5: Insert image from generated image API
const insertGeneratedImage = async () => {
  try {
    // First generate an image
    const response = await $fetch('/api/generate-image', {
      method: 'POST',
      body: { prompt: 'A cute red panda' }
    })

    if (response.images.length > 0) {
      const imageData = `data:${response.images[0].mimeType};base64,${response.images[0].data}`
      const node = await figma.insertImage(imageData)
      await figma.notify('Image inserted into Figma!')
      console.log('Inserted image:', node)
    }
  } catch (error) {
    console.error('Error:', error)
  }
}
</script>

<template>
  <div class="p-4 space-y-4">
    <h2 class="text-xl font-bold">Figma API Examples</h2>

    <div class="space-y-2">
      <h3 class="font-semibold text-neutral-400">Predefined Commands</h3>
      <div class="flex gap-2">
        <UButton @click="createRectangleWithCommand">
          Create Rectangle (Command)
        </UButton>
        <UButton @click="getSelection">
          Get Selection
        </UButton>
      </div>
    </div>

    <div class="space-y-2">
      <h3 class="font-semibold text-neutral-400">Dynamic Code Execution</h3>
      <div class="flex gap-2">
        <UButton @click="createRectangleWithCode" color="primary">
          Create Rectangle (Code)
        </UButton>
        <UButton @click="aiGeneratedOperation" color="primary">
          AI Grid Generation
        </UButton>
      </div>
    </div>

    <div class="space-y-2">
      <h3 class="font-semibold text-neutral-400">Advanced</h3>
      <UButton @click="insertGeneratedImage" color="green">
        Generate & Insert Image
      </UButton>
    </div>
  </div>
</template>
