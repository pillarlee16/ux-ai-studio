/// <reference types="@figma/plugin-typings" />

import { serializeNode, base64ToBytes } from '../utils'

export function insertImage(imageData: string) {
  if (!imageData) {
    throw new Error('No image data provided');
  }

  // Convert base64 to Uint8Array
  const base64Data = imageData.includes(',')
    ? imageData.split(',')[1]
    : imageData;

  // Decode base64 (custom implementation since atob is not available)
  const bytes = base64ToBytes(base64Data);

  // Create image from bytes
  const image = figma.createImage(bytes);

  // Create rectangle with image fill
  const rect = figma.createRectangle();
  rect.resize(1024, 1024);
  rect.fills = [{
    type: 'IMAGE',
    scaleMode: 'FILL',
    imageHash: image.hash
  }];

  figma.currentPage.appendChild(rect);
  figma.currentPage.selection = [rect];
  figma.viewport.scrollAndZoomIntoView([rect]);

  return serializeNode(rect);
}

export async function insertVideo(videoData: string, mimeType?: string) {
  if (!videoData) {
    throw new Error('No video data provided');
  }

  // Convert base64 to Uint8Array
  const base64Data = videoData.includes(',')
    ? videoData.split(',')[1]
    : videoData;

  // Decode base64
  const bytes = base64ToBytes(base64Data);

  // Create video using Figma's async video API
  const video = await figma.createVideoAsync(bytes);

  // Create rectangle with video fill
  const rect = figma.createRectangle();
  rect.resize(1280, 720);
  rect.fills = [{
    type: 'VIDEO',
    scaleMode: 'FIT',
    videoHash: video.hash
  }];

  figma.currentPage.appendChild(rect);
  figma.currentPage.selection = [rect];
  figma.viewport.scrollAndZoomIntoView([rect]);

  return serializeNode(rect);
}
