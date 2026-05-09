import { projectTools } from './project.js';
import { sceneTools } from './scene.js';
import { nodeTools } from './node.js';
import { scriptTools } from './script.js';
import { editorTools } from './editor.js';
import { inputTools } from './input.js';
import { runtimeTools } from './runtime.js';
import { animationTools } from './animation.js';
import { tilemapTools } from './tilemap.js';
import { themeTools } from './theme.js';
import { batchTools } from './batch.js';
import { shaderTools } from './shader.js';
import { resourceTools } from './resource.js';
import { physicsTools } from './physics.js';
import { scene3dTools } from './scene-3d.js';
import { particleTools } from './particle.js';
import { navigationTools } from './navigation.js';
import { audioTools } from './audio.js';
import { animationTreeTools } from './animation-tree.js';
import { stateMachineTools } from './state-machine.js';
import { analysisTools } from './analysis.js';
import { testTools } from './test.js';
import { exportTools } from './export.js';
import { profilingTools } from './profiling.js';
import { timerTools } from './timer.js';
import { richtextTools } from './richtext.js';
import { templateTools } from './template.js';
import { shapeTools } from './shape.js';
import { debugTools } from './debug.js';
import { textureTools } from './texture.js';
import { importAssetTools } from './import-asset.js';

import { z } from 'zod';

/**
 * Tool definition structure
 */
export interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: z.ZodObject<any> | z.ZodEffects<any> | z.ZodTypeAny;
  category: string;
}

/**
 * Get all tool definitions (223 tools total)
 */
export function getAllTools(): ToolDefinition[] {
  return [
    ...projectTools,
    ...sceneTools,
    ...nodeTools,
    ...scriptTools,
    ...editorTools,
    ...inputTools,
    ...runtimeTools,
    ...animationTools,
    ...tilemapTools,
    ...themeTools,
    ...batchTools,
    ...shaderTools,
    ...resourceTools,
    ...physicsTools,
    ...scene3dTools,
    ...particleTools,
    ...navigationTools,
    ...audioTools,
    ...animationTreeTools,
    ...stateMachineTools,
    ...analysisTools,
    ...testTools,
    ...exportTools,
    ...profilingTools,
    ...timerTools,
    ...richtextTools,
    ...templateTools,
    ...shapeTools,
    ...debugTools,
    ...textureTools,
    ...importAssetTools,
  ];
}

/**
 * Get tool definition by name
 */
export function getToolDefinition(name: string): ToolDefinition | undefined {
  return getAllTools().find(tool => tool.name === name);
}

/**
 * Get tools by category
 */
export function getToolsByCategory(category: string): ToolDefinition[] {
  return getAllTools().filter(tool => tool.category === category);
}

/**
 * Get all categories
 */
export function getAllCategories(): string[] {
  const tools = getAllTools();
  const categories = new Set<string>();
  for (const tool of tools) {
    categories.add(tool.category);
  }
  return Array.from(categories);
}

/**
 * Get tool count
 */
export function getToolCount(): number {
  return getAllTools().length;
}