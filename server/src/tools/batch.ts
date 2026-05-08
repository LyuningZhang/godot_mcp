import { z } from 'zod';

/**
 * Batch & Refactoring Tools (8 tools)
 */
export const batchTools = [
  {
    name: 'find_nodes_by_type',
    description: '按类型查找所有节点',
    inputSchema: z.object({
      type: z.string().describe('节点类型'),
      recursive: z.boolean().optional().default(true).describe('是否递归'),
    }),
    category: 'batch',
  },
  {
    name: 'find_signal_connections',
    description: '查找信号连接',
    inputSchema: z.object({
      signal_name: z.string().optional().describe('信号名过滤'),
      node_path: z.string().optional().describe('节点路径过滤'),
    }),
    category: 'batch',
  },
  {
    name: 'batch_set_property',
    description: '批量设置同类节点属性',
    inputSchema: z.object({
      type: z.string().describe('节点类型'),
      property: z.string().describe('属性名'),
      value: z.union([z.string(), z.number(), z.boolean()]).describe('属性值'),
    }),
    category: 'batch',
  },
  {
    name: 'batch_add_nodes',
    description: '批量添加多个节点',
    inputSchema: z.object({
      nodes: z.array(z.object({
        type: z.string().describe('节点类型'),
        parent_path: z.string().optional().default('.').describe('父路径'),
        name: z.string().optional().describe('节点名'),
        properties: z.record(z.unknown()).optional().describe('属性'),
      })).describe('节点列表'),
    }),
    category: 'batch',
  },
  {
    name: 'find_node_references',
    description: '查找节点在文件中的引用',
    inputSchema: z.object({
      pattern: z.string().describe('搜索模式'),
    }),
    category: 'batch',
  },
  {
    name: 'get_scene_dependencies',
    description: '获取场景依赖',
    inputSchema: z.object({
      path: z.string().describe('场景路径'),
    }),
    category: 'batch',
  },
  {
    name: 'cross_scene_set_property',
    description: '跨场景设置属性',
    inputSchema: z.object({
      type: z.string().describe('节点类型'),
      property: z.string().describe('属性名'),
      value: z.union([z.string(), z.number(), z.boolean()]).describe('属性值'),
      path_filter: z.string().optional().describe('路径过滤'),
      exclude_addons: z.boolean().optional().default(true).describe('排除addons'),
    }),
    category: 'batch',
  },
  {
    name: 'find_script_references',
    description: '查找脚本/资源的引用位置',
    inputSchema: z.object({
      path: z.string().optional().describe('脚本/资源路径(备用)'),
      query: z.string().describe('搜索查询'),
      search_path: z.string().optional().default('res://').describe('搜索路径'),
      include_addons: z.boolean().optional().default(false).describe('包含addons'),
    }),
    category: 'batch',
  },
];