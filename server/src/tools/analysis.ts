import { z } from 'zod';

/**
 * Analysis Tools (4 tools)
 */
export const analysisTools = [
  {
    name: 'analyze_scene_complexity',
    description: '分析场景性能复杂度',
    inputSchema: z.object({
      path: z.string().optional().describe('场景路径（默认当前场景）'),
    }),
    category: 'analysis',
  },
  {
    name: 'analyze_signal_flow',
    description: '分析信号连接流程',
    inputSchema: z.object({}),
    category: 'analysis',
  },
  {
    name: 'find_unused_resources',
    description: '查找未使用的资源',
    inputSchema: z.object({
      path: z.string().optional().default('res://').describe('搜索路径'),
      include_addons: z.boolean().optional().default(false).describe('包含addons'),
    }),
    category: 'analysis',
  },
  {
    name: 'detect_circular_dependencies',
    description: '检测场景循环依赖',
    inputSchema: z.object({
      path: z.string().optional().default('res://').describe('搜索路径'),
      include_addons: z.boolean().optional().default(false).describe('包含addons'),
    }),
    category: 'analysis',
  },
  {
    name: 'get_project_statistics',
    description: '获取项目统计信息',
    inputSchema: z.object({}),
    category: 'analysis',
  },
];