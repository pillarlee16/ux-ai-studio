/**
 * Enhanced FigmaAPI that supports both:
 * 1. Dynamic code execution (for AI-generated code, complex operations)
 * 2. Predefined commands (for common operations, better DX)
 */

// Types for predefined commands
export interface CreateNodeParams {
  type: 'RECTANGLE' | 'ELLIPSE' | 'TEXT' | 'FRAME'
  x?: number
  y?: number
  width?: number
  height?: number
  name?: string
}

export interface UpdateNodeParams {
  id: string
  props: {
    name?: string
    x?: number
    y?: number
    width?: number
    height?: number
    fills?: any[]
  }
}

export interface FigmaNode {
  id: string
  name: string
  type: string
  x?: number
  y?: number
  width?: number
  height?: number
}

class FigmaAPI {
  private messageId = 0

  /**
   * Send a message to the Figma plugin and wait for response
   */
  private sendMessage<T>(type: string, payload?: any): Promise<T> {
    return new Promise((resolve, reject) => {
      const id = this.messageId++

      const handleMessage = (event: MessageEvent) => {
        if (
          event.origin !== 'https://www.figma.com' &&
          event.origin !== 'https://staging.figma.com'
        ) {
          return
        }

        const message = event.data.pluginMessage
        if (!message || message.id !== id) return

        if (message.type === 'COMMAND_RESULT') {
          window.removeEventListener('message', handleMessage)
          resolve(message.result)
        } else if (message.type === 'COMMAND_ERROR') {
          window.removeEventListener('message', handleMessage)
          reject(new Error(message.error || 'Command failed'))
        } else if (message.type === 'EVAL_RESULT') {
          window.removeEventListener('message', handleMessage)
          resolve(message.result)
        } else if (message.type === 'EVAL_REJECT') {
          window.removeEventListener('message', handleMessage)
          reject(new Error(message.error || 'Eval failed'))
        }
      }

      window.addEventListener('message', handleMessage)

      const msg = {
        pluginMessage: {
          type,
          id,
          ...payload
        },
        pluginId: '*'
      }

      const origins = ['https://www.figma.com', 'https://staging.figma.com']
      origins.forEach((origin) => {
        try {
          parent.postMessage(msg, origin)
        } catch {}
      })
    })
  }

  // ========== Dynamic Code Execution ==========

  /**
   * Run arbitrary code in the Figma plugin context (for AI-generated code)
   *
   * @example
   * ```ts
   * const name = await figma.run((figma) => {
   *   return figma.currentPage.selection[0]?.name
   * })
   * ```
   */
  run<T, U>(
    fn: (figma: PluginAPI, params: U) => Promise<T> | T,
    params?: U
  ): Promise<T> {
    return this.sendMessage<T>('EVAL', {
      code: fn.toString(),
      params
    })
  }

  // ========== Predefined Commands ==========

  /**
   * Get currently selected nodes
   */
  async getSelection(): Promise<FigmaNode[]> {
    return this.sendMessage<FigmaNode[]>('GET_SELECTION')
  }

  /**
   * Create a new node
   *
   * @example
   * ```ts
   * const rect = await figma.createNode({
   *   type: 'RECTANGLE',
   *   width: 100,
   *   height: 100,
   *   name: 'My Rectangle'
   * })
   * ```
   */
  async createNode(params: CreateNodeParams): Promise<FigmaNode> {
    return this.sendMessage<FigmaNode>('CREATE_NODE', { params })
  }

  /**
   * Update an existing node
   */
  async updateNode(params: UpdateNodeParams): Promise<void> {
    return this.sendMessage<void>('UPDATE_NODE', { params })
  }

  /**
   * Delete a node by ID
   */
  async deleteNode(id: string): Promise<void> {
    return this.sendMessage<void>('DELETE_NODE', { id })
  }

  /**
   * Get node by ID
   */
  async getNodeById(id: string): Promise<FigmaNode | null> {
    return this.sendMessage<FigmaNode | null>('GET_NODE_BY_ID', { id })
  }

  /**
   * Show a notification in Figma
   */
  async notify(message: string, options?: { timeout?: number }): Promise<void> {
    return this.sendMessage<void>('NOTIFY', { message, options })
  }

  /**
   * Get current page name
   */
  async getCurrentPageName(): Promise<string> {
    return this.sendMessage<string>('GET_CURRENT_PAGE_NAME')
  }

  /**
   * Find nodes by type
   */
  async findNodesByType(type: string): Promise<FigmaNode[]> {
    return this.sendMessage<FigmaNode[]>('FIND_NODES_BY_TYPE', { type })
  }

  /**
   * Insert an image
   */
  async insertImage(imageData: string): Promise<FigmaNode> {
    return this.sendMessage<FigmaNode>('INSERT_IMAGE', { imageData })
  }

  /**
   * Insert a video
   */
  async insertVideo(videoData: string, mimeType?: string): Promise<FigmaNode> {
    return this.sendMessage<FigmaNode>('INSERT_VIDEO', { videoData, mimeType })
  }
}

/**
 * Composable for using Figma API
 */
export const useFigma = () => {
  const figmaAPI = new FigmaAPI()
  return figmaAPI
}

export { FigmaAPI }
