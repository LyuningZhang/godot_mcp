import { z } from 'zod';

/**
 * Timer/Tween Tools (5 tools)
 */
export const timerTools = [
  {
    name: 'add_timer',
    description: '添加Timer节点',
    inputSchema: z.object({
      parent_path: z.string().optional().default('.').describe('父节点路径'),
      name: z.string().optional().default('Timer').describe('节点名'),
      wait_time: z.number().optional().default(1.0).describe('等待时间（秒）'),
      one_shot: z.boolean().optional().default(false).describe('单次触发'),
      autostart: z.boolean().optional().default(false).describe('自动启动'),
      process_callback: z.enum(['idle', 'physics']).optional().default('idle').describe('处理回调模式'),
    }),
    category: 'timer',
  },
  {
    name: 'start_timer',
    description: '启动Timer节点（运行时操作）',
    inputSchema: z.object({
      node_path: z.string().describe('Timer节点路径'),
    }),
    category: 'timer',
  },
  {
    name: 'stop_timer',
    description: '停止Timer节点（运行时操作）',
    inputSchema: z.object({
      node_path: z.string().describe('Timer节点路径'),
    }),
    category: 'timer',
  },
  {
    name: 'create_tween',
    description: '创建Tween动画（生成GDScript代码）',
    inputSchema: z.object({
      target_node: z.string().optional().describe('目标节点路径'),
      duration: z.number().optional().default(1.0).describe('动画时长'),
      trans_type: z.enum(['linear', 'sine', 'quad', 'cubic', 'quart', 'quint', 'expo', 'circ', 'elastic', 'back', 'bounce'])
        .optional().default('linear').describe('过渡类型'),
      ease_type: z.enum(['in', 'out', 'in_out', 'out_in']).optional().default('in_out').describe('缓动类型'),
      sequence: z.array(z.object({
        property: z.string().describe('属性名'),
        final_value: z.union([
          z.string(),
          z.object({ x: z.number(), y: z.number() }),
          z.object({ x: z.number(), y: z.number(), z: z.number() }),
          z.object({ r: z.number(), g: z.number(), b: z.number(), a: z.number().optional() }),
        ]).describe('最终值'),
      })).optional().describe('动画序列'),
    }),
    category: 'timer',
  },
  {
    name: 'tween_property',
    description: '生成属性Tween代码片段',
    inputSchema: z.object({
      node_path: z.string().describe('节点路径'),
      property: z.string().describe('属性名'),
      final_value: z.union([
        z.string(),
        z.object({ x: z.number(), y: z.number() }),
        z.object({ x: z.number(), y: z.number(), z: z.number() }),
        z.object({ r: z.number(), g: z.number(), b: z.number(), a: z.number().optional() }),
      ]).describe('最终值'),
      duration: z.number().optional().default(1.0).describe('动画时长'),
      trans_type: z.enum(['linear', 'sine', 'quad', 'cubic', 'quart', 'quint', 'expo', 'circ', 'elastic', 'back', 'bounce'])
        .optional().default('linear').describe('过渡类型'),
      ease_type: z.enum(['in', 'out', 'in_out', 'out_in']).optional().default('in_out').describe('缓动类型'),
    }),
    category: 'timer',
  },
];