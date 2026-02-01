import { streamText, convertToModelMessages } from 'ai'
import { createGoogleGenerativeAI } from '@ai-sdk/google'
import { readFile } from 'fs/promises'
import { resolve } from 'path'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const apiKey = config.geminiApiKey
  if (!apiKey) {
    throw createError({ statusCode: 500, message: 'GEMINI_API_KEY is not configured' })
  }

  const { messages } = await readBody(event)

  const systemPromptPath = resolve(process.cwd(), 'server/api/english-writer.txt')
  const systemPrompt = await readFile(systemPromptPath, 'utf-8')

  const google = createGoogleGenerativeAI({ apiKey })

  const result = streamText({
    model: google('gemini-2.5-flash'),
    system: systemPrompt,
    messages: await convertToModelMessages(messages)
  })

  return result.toUIMessageStreamResponse()
})
