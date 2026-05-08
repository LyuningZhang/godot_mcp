import { z } from 'zod';

/**
 * Animation Tools (6 tools)
 */
export const animationTools = [
  {
    name: 'list_animations',
    description: '列出AnimationPlayer中的所有动画',
    inputSchema: z.object({
      node_path: z.string().describe('AnimationPlayer节点路径'),
    }),
    category: 'animation',
  },
  {
    name: 'create_animation',
    description: '创建新动画',
    inputSchema: z.object({
      node_path: z.string().describe('AnimationPlayer节点路径'),
      name: z.string().describe('动画名称'),
      length: z.number().optional().default(1.0).describe('动画时长'),
      loop_mode: z.number().int().optional().default(0).describe('循环模式'),
    }),
    category: 'animation',
  },
  {
    name: 'add_animation_track',
    description: '添加动画轨道',
    inputSchema: z.object({
      node_path: z.string().describe('AnimationPlayer节点路径'),
      animation: z.string().describe('动画名称'),
      track_path: z.string().describe('轨道路径'),
      track_type: z.enum(['value', 'position', 'rotation', 'scale', 'method', 'bezier'])
        .optional().default('value').describe('轨道类型'),
      update_mode: z.number().int().optional().default(0).describe('更新模式'),
    }),
    category: 'animation',
  },
  {
    name: 'set_animation_keyframe',
    description: '设置动画关键帧',
    inputSchema: z.object({
      node_path: z.string().describe('AnimationPlayer节点路径'),
      animation: z.string().describe('动画名称'),
      track_index: z.number().int().describe('轨道索引'),
      time: z.number().describe('关键帧时间'),
      value: z.union([z.string(), z.number()]).describe('关键帧值'),
      easing: z.number().optional().default(1.0).describe('缓动曲线'),
    }),
    category: 'animation',
  },
  {
    name: 'get_animation_info',
    description: '获取动画详细信息',
    inputSchema: z.object({
      node_path: z.string().describe('AnimationPlayer节点路径'),
      animation: z.string().describe('动画名称'),
    }),
    category: 'animation',
  },
  {
    name: 'remove_animation',
    description: '删除动画',
    inputSchema: z.object({
      node_path: z.string().describe('AnimationPlayer节点路径'),
      name: z.string().describe('动画名称'),
    }),
    category: 'animation',
  },
];