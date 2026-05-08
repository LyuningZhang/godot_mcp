import { z } from 'zod';

/**
 * Profiling Tools (2 tools)
 */
export const profilingTools = [
  {
    name: 'get_performance_monitors',
    description: '获取所有性能监控数据',
    inputSchema: z.object({
      category: z.string().optional().describe('按类别过滤'),
    }),
    category: 'profiling',
  },
  {
    name: 'get_editor_performance',
    description: '获取编辑器性能摘要',
    inputSchema: z.object({}),
    category: 'profiling',
  },
];