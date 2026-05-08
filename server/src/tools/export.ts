import { z } from 'zod';

/**
 * Export Tools (3 tools)
 */
export const exportTools = [
  {
    name: 'list_export_presets',
    description: '列出导出预设',
    inputSchema: z.object({}),
    category: 'export',
  },
  {
    name: 'export_project',
    description: '获取导出命令',
    inputSchema: z.object({
      preset: z.string().optional().describe('预设名称(备用)'),
      preset_name: z.string().optional().describe('预设名称'),
      preset_index: z.number().int().optional().describe('预设索引'),
      path: z.string().optional().describe('导出路径'),
      debug: z.boolean().optional().default(true).describe('是否调试模式'),
    }),
    category: 'export',
  },
  {
    name: 'get_export_info',
    description: '获取导出相关信息',
    inputSchema: z.object({}),
    category: 'export',
  },
];