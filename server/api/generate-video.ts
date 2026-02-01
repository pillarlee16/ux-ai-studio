import { GoogleGenAI } from '@google/genai'
import fs from 'fs/promises'
import path from 'path'
import os from 'os'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { prompt } = body

  if (!prompt) {
    throw createError({
      statusCode: 400,
      message: 'Prompt is required'
    })
  }

  const config = useRuntimeConfig()
  const apiKey = config.geminiApiKey

  if (!apiKey) {
    throw createError({
      statusCode: 500,
      message: 'Gemini API key not configured'
    })
  }

  const ai = new GoogleGenAI({ apiKey })

  try {
    console.log('Starting video generation...')

    // Generate video
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt
    })

    console.log('Video generation started, polling for completion...')

    // Poll until video is ready (max 5 minutes)
    const maxAttempts = 30 // 30 attempts * 10 seconds = 5 minutes
    let attempts = 0

    while (!operation.done && attempts < maxAttempts) {
      console.log(`Waiting for video generation... (attempt ${attempts + 1}/${maxAttempts})`)
      await new Promise((resolve) => setTimeout(resolve, 10000)) // Wait 10 seconds

      operation = await ai.operations.getVideosOperation({
        operation: operation
      })

      attempts++
    }

    if (!operation.done) {
      throw createError({
        statusCode: 504,
        message: 'Video generation timeout. Please try again.'
      })
    }

    console.log('Video generation complete!')

    const generatedVideo = operation.response.generatedVideos[0]

    if (!generatedVideo || !generatedVideo.video) {
      throw createError({
        statusCode: 500,
        message: 'No video generated'
      })
    }

    // Download video to temporary file
    const tempDir = os.tmpdir()
    const tempFilePath = path.join(tempDir, `generated-video-${Date.now()}.mp4`)

    await ai.files.download({
      file: generatedVideo.video,
      downloadPath: tempFilePath
    })

    console.log(`Video downloaded to ${tempFilePath}`)

    // Read file and convert to base64
    const videoBuffer = await fs.readFile(tempFilePath)
    const videoBase64 = videoBuffer.toString('base64')

    // Clean up temporary file
    // await fs.unlink(tempFilePath)

    return {
      video: videoBase64,
      mimeType: 'video/mp4',
      duration: 4,
      resolution: '720p'
    }
  } catch (error) {
    console.error('Video generation error:', error)
    throw createError({
      statusCode: 500,
      message: error instanceof Error ? error.message : 'Failed to generate video'
    })
  }
})
