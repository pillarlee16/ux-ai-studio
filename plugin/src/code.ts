/// <reference types="@figma/plugin-typings" />

import {
  getSelection,
  createNode,
  updateNode,
  deleteNode,
  getNodeById,
  notify,
  getCurrentPageName,
  findNodesByType
} from './commands/nodes'
import { insertImage, insertVideo } from './commands/media'

declare const SITE_URL: string;

console.log('AI Figma Plugin started');

// Show UI
figma.showUI(`<script>window.location.href = '${SITE_URL}'</script>`, {
  width: 700,
  height: 700,
  themeColors: true
});

// Message handler - supports both EVAL and predefined commands
figma.ui.onmessage = async (message, props) => {
  if (props.origin !== SITE_URL) {
    return;
  }

  const sendResult = (result: any) => {
    figma.ui.postMessage({
      type: "COMMAND_RESULT",
      result,
      id: message.id,
    });
  };

  const sendError = (error: any) => {
    figma.ui.postMessage({
      type: "COMMAND_ERROR",
      error: error instanceof Error ? error.message : String(error),
      id: message.id,
    });
  };

  try {
    switch (message.type) {
      // Dynamic code execution - kept inline due to eval + figma reference
      case "EVAL": {
        const fn = eval.call(null, message.code);
        const result = await fn(figma, message.params);
        figma.ui.postMessage({
          type: "EVAL_RESULT",
          result,
          id: message.id,
        });
        break;
      }

      case "GET_SELECTION":
        sendResult(getSelection());
        break;

      case "CREATE_NODE":
        sendResult(createNode(message.params));
        break;

      case "UPDATE_NODE":
        sendResult(updateNode(message.params));
        break;

      case "DELETE_NODE":
        sendResult(deleteNode(message.id));
        break;

      case "GET_NODE_BY_ID":
        sendResult(getNodeById(message.id));
        break;

      case "NOTIFY":
        sendResult(notify(message.message, message.options));
        break;

      case "GET_CURRENT_PAGE_NAME":
        sendResult(getCurrentPageName());
        break;

      case "FIND_NODES_BY_TYPE":
        sendResult(findNodesByType(message.type));
        break;

      case "INSERT_IMAGE":
        sendResult(insertImage(message.imageData));
        break;

      case "INSERT_VIDEO":
        sendResult(await insertVideo(message.videoData, message.mimeType));
        break;

      default:
        throw new Error(`Unknown message type: ${message.type}`);
    }
  } catch (error) {
    sendError(error);
  }
};
