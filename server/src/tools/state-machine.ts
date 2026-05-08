import { z } from 'zod';

/**
 * State Machine Tools (3 tools)
 */
export const stateMachineTools = [
  {
    name: 'remove_state_machine_state',
    description: '删除状态机状态',
    inputSchema: z.object({
      node_path: z.string().describe('AnimationTree节点路径'),
      state_name: z.string().describe('状态名'),
      state_machine_path: z.string().optional().describe('状态机路径(嵌套时使用)'),
    }),
    category: 'state_machine',
  },
  {
    name: 'add_state_machine_transition',
    description: '添加状态机转换',
    inputSchema: z.object({
      node_path: z.string().describe('AnimationTree节点路径'),
      from_state: z.string().describe('起始状态'),
      to_state: z.string().describe('目标状态'),
      state_machine_path: z.string().optional().describe('状态机路径(嵌套时使用)'),
      switch_mode: z.enum(['at_end', 'immediate', 'sync']).optional().default('immediate').describe('切换模式'),
      advance_mode: z.enum(['disabled', 'enabled', 'auto']).optional().default('enabled').describe('触发模式'),
      advance_expression: z.string().optional().describe('触发表达式'),
      xfade_time: z.number().optional().describe('淡入淡出时间'),
      condition: z.string().optional().describe('转换条件(备用)'),
    }),
    category: 'state_machine',
  },
  {
    name: 'remove_state_machine_transition',
    description: '删除状态机转换',
    inputSchema: z.object({
      node_path: z.string().describe('AnimationTree节点路径'),
      from_state: z.string().describe('起始状态'),
      to_state: z.string().describe('目标状态'),
      state_machine_path: z.string().optional().describe('状态机路径(嵌套时使用)'),
    }),
    category: 'state_machine',
  },
];