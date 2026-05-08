import { z } from 'zod';

/**
 * Resource Tools (6 tools)
 */
export const resourceTools = [
  {
    name: 'read_resource',
    description: '读取.tres资源文件',
    inputSchema: z.object({
      path: z.string().describe('资源路径'),
    }),
    category: 'resource',
  },
  {
    name: 'edit_resource',
    description: '编辑资源文件属性',
    inputSchema: z.object({
      path: z.string().describe('资源路径'),
      properties: z.record(z.unknown()).describe('属性字典'),
    }),
    category: 'resource',
  },
  {
    name: 'create_resource',
    description: '创建新资源文件',
    inputSchema: z.object({
      path: z.string().describe('保存路径'),
      type: z.string().describe('资源类型'),
      properties: z.record(z.unknown()).optional().describe('初始属性'),
    }),
    category: 'resource',
  },
  {
    name: 'get_resource_preview',
    description: '获取资源预览缩略图',
    inputSchema: z.object({
      path: z.string().describe('资源路径'),
      max_size: z.number().int().optional().default(256).describe('最大尺寸'),
    }),
    category: 'resource',
  },
  {
    name: 'add_autoload',
    description: '添加自动加载单例',
    inputSchema: z.object({
      name: z.string().describe('单例名称'),
      path: z.string().describe('脚本路径'),
    }),
    category: 'resource',
  },
  {
    name: 'remove_autoload',
    description: '删除自动加载单例',
    inputSchema: z.object({
      name: z.string().describe('单例名称'),
    }),
    category: 'resource',
  },
];