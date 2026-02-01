import { GoogleGenAI } from '@google/genai'
import { readFile } from 'fs/promises'
import { resolve } from 'path'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { text } = body

  if (!text) {
    throw createError({
      statusCode: 400,
      message: 'Text is required'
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

  try {
    // Read the system prompt from english-review.txt
    const systemPromptPath = resolve(process.cwd(), 'server/api/english-review.txt')
    const systemPrompt = await readFile(systemPromptPath, 'utf-8')

    const ai = new GoogleGenAI({ apiKey })

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        {
          role: 'user',
          parts: [{ text: systemPrompt + '\n\nPlease review the following text:\n\n' + text }]
        }
      ]
    })

    const resultText = response.text

    // Try to parse as JSON
    let parsedResult
    try {
      // Extract JSON from markdown code blocks if present
      const jsonMatch = resultText.match(/```json\s*([\s\S]*?)\s*```/) || resultText.match(/```\s*([\s\S]*?)\s*```/)
      const jsonText = jsonMatch ? jsonMatch[1] : resultText
      parsedResult = JSON.parse(jsonText)
    } catch {
      // If parsing fails, return raw text
      parsedResult = {
        status: 'suggested',
        original_text: text,
        suggested_text: resultText,
        changes: []
      }
    }

    return parsedResult
  } catch (error) {
    console.error('Gemini API error:', error)
    throw createError({
      statusCode: 500,
      message: error instanceof Error ? error.message : 'Failed to review text'
    })
  }
})
