import { createUIMessageStreamResponse } from 'ai'
import { toBaseMessages, toUIMessageStream } from '@ai-sdk/langchain'
import { ChatGoogleGenerativeAI } from '@langchain/google-genai'
import { createAgent } from 'langchain'
import { readFile } from 'fs/promises'
import { resolve } from 'path'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const apiKey = config.geminiApiKey
  if (!apiKey) {
    throw createError({ statusCode: 500, message: 'GEMINI_API_KEY is not configured' })
  }

  const { messages } = await readBody(event)

  const systemPromptPath = resolve(process.cwd(), 'server/api/story-teller.txt')
  const systemPrompt = await readFile(systemPromptPath, 'utf-8')

  const model = new ChatGoogleGenerativeAI({
    model: 'gemini-2.5-flash',
    apiKey
  })

  const agent = createAgent({
    model,
    tools: [],
    systemPrompt
  })

  const langchainMessages = await toBaseMessages(messages)

  const stream = agent.streamEvents(
    { messages: langchainMessages },
    { version: 'v2' }
  )

  return createUIMessageStreamResponse({
    stream: toUIMessageStream(stream)
  })
})
