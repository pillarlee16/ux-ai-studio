/// <reference types="@figma/plugin-typings" />

import { serializeNode } from '../utils'

export function getSelection() {
  return figma.currentPage.selection.map(serializeNode);
}

export function createNode(params: {
  type: string
  x?: number
  y?: number
  width?: number
  height?: number
  name?: string
}) {
  const { type, x, y, width, height, name } = params;
  let node: SceneNode;

  switch (type) {
    case "RECTANGLE":
      node = figma.createRectangle();
      break;
    case "ELLIPSE":
      node = figma.createEllipse();
      break;
    case "TEXT":
      node = figma.createText();
      break;
    case "FRAME":
      node = figma.createFrame();
      break;
    default:
      throw new Error(`Unknown node type: ${type}`);
  }

  if (x !== undefined && 'x' in node) node.x = x;
  if (y !== undefined && 'y' in node) node.y = y;
  if (width !== undefined && 'resize' in node) {
    node.resize(width, height || node.height);
  }
  if (name) node.name = name;

  figma.currentPage.appendChild(node);
  return serializeNode(node);
}

export function updateNode(params: {
  id: string
  props: {
    name?: string
    x?: number
    y?: number
    width?: number
    height?: number
    fills?: any
  }
}) {
  const { id, props } = params;
  const node = figma.getNodeById(id);

  if (!node) {
    throw new Error(`Node not found: ${id}`);
  }

  if (props.name) node.name = props.name;
  if (props.x !== undefined && 'x' in node) node.x = props.x;
  if (props.y !== undefined && 'y' in node) node.y = props.y;
  if (props.width !== undefined && 'resize' in node) {
    node.resize(props.width, props.height || node.height);
  }
  if (props.fills && 'fills' in node) node.fills = props.fills;

  return null;
}

export function deleteNode(nodeId: string) {
  const node = figma.getNodeById(nodeId);
  if (node && 'remove' in node) {
    node.remove();
  }
  return null;
}

export function getNodeById(nodeId: string) {
  const node = figma.getNodeById(nodeId);
  return serializeNode(node as SceneNode);
}

export function notify(message: string, options?: NotificationOptions) {
  figma.notify(message, options);
  return null;
}

export function getCurrentPageName() {
  return figma.currentPage.name;
}

export function findNodesByType(type: string) {
  const nodes = figma.currentPage.findAll(node => node.type === type);
  return nodes.map(serializeNode);
}
