import { GoogleGenAI } from '@google/genai'

// Function to create WAV header for PCM data
function createWavHeader(dataLength: number, sampleRate = 24000, channels = 1, bitDepth = 16) {
  const header = Buffer.alloc(44)
  const byteRate = sampleRate * channels * (bitDepth / 8)
  const blockAlign = channels * (bitDepth / 8)

  // RIFF chunk descriptor
  header.write('RIFF', 0)
  header.writeUInt32LE(36 + dataLength, 4)
  header.write('WAVE', 8)

  // fmt sub-chunk
  header.write('fmt ', 12)
  header.writeUInt32LE(16, 16) // Subchunk1Size (16 for PCM)
  header.writeUInt16LE(1, 20) // AudioFormat (1 for PCM)
  header.writeUInt16LE(channels, 22)
  header.writeUInt32LE(sampleRate, 24)
  header.writeUInt32LE(byteRate, 28)
  header.writeUInt16LE(blockAlign, 32)
  header.writeUInt16LE(bitDepth, 34)

  // data sub-chunk
  header.write('data', 36)
  header.writeUInt32LE(dataLength, 40)

  return header
}

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { text, voiceName = 'Kore' } = body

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

  const ai = new GoogleGenAI({ apiKey })

  try {
    console.log('Starting speech generation...')

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-preview-tts',
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName }
          }
        }
      }
    })

    console.log('Speech generation complete!')

    // Extract PCM audio data from response
    const pcmBase64 = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data

    if (!pcmBase64) {
      throw createError({
        statusCode: 500,
        message: 'No audio data generated'
      })
    }

    // Convert base64 PCM to buffer
    const pcmBuffer = Buffer.from(pcmBase64, 'base64')

    // Create WAV header
    const wavHeader = createWavHeader(pcmBuffer.length)

    // Combine header and PCM data
    const wavBuffer = Buffer.concat([wavHeader, pcmBuffer])

    // Convert to base64
    const wavBase64 = wavBuffer.toString('base64')

    return {
      audio: wavBase64,
      mimeType: 'audio/wav',
      voiceName,
      text
    }
  } catch (error) {
    console.error('Speech generation error:', error)
    throw createError({
      statusCode: 500,
      message: error instanceof Error ? error.message : 'Failed to generate speech'
    })
  }
})
