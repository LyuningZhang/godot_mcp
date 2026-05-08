import { z } from 'zod';

/**
 * Project Tools (7 tools)
 * Based on addons/godot_mcp/commands/project_commands.gd
 */
export const projectTools = [
  {
    name: 'get_project_info',
    description: '获取项目信息：项目名称、Godot版本、渲染器、视口大小、主场景、自动加载列表',
    inputSchema: z.object({}),
    category: 'project',
  },
  {
    name: 'get_filesystem_tree',
    description: '获取递归文件树结构，支持路径过滤和深度限制',
    inputSchema: z.object({
      path: z.string().optional().default('res://').describe('起始路径'),
      filter: z.string().optional().describe('glob过滤模式，如 "*.gd", "*.tscn"'),
      max_depth: z.number().int().optional().default(10).describe('最大递归深度'),
    }),
    category: 'project',
  },
  {
    name: 'search_files',
    description: '按文件名模式搜索项目文件',
    inputSchema: z.object({
      query: z.string().describe('搜索模式'),
      path: z.string().optional().default('res://').describe('搜索起始路径'),
      file_type: z.string().optional().describe('文件类型过滤'),
      max_results: z.number().int().optional().default(50).describe('最大结果数'),
    }),
    category: 'project',
  },
  {
    name: 'search_in_files',
    description: '在项目文件内容中搜索文本',
    inputSchema: z.object({
      query: z.string().describe('搜索内容'),
      path: z.string().optional().default('res://').describe('搜索起始路径'),
      max_results: z.number().int().optional().default(50).describe('最大结果数'),
      regex: z.boolean().optional().default(false).describe('是否使用正则表达式'),
      file_type: z.string().optional().describe('文件类型过滤'),
    }),
    category: 'project',
  },
  {
    name: 'get_project_settings',
    description: '读取 project.godot 设置',
    inputSchema: z.object({
      section: z.string().optional().describe('设置分区'),
      key: z.string().optional().describe('设置键名'),
    }),
    category: 'project',
  },
  {
    name: 'set_project_setting',
    description: '设置项目配置项（通过编辑器API，安全修改project.godot）',
    inputSchema: z.object({
      key: z.string().describe('设置键名，如 "application/config/name"'),
      value: z.union([z.string(), z.number(), z.boolean()]).describe('设置值'),
    }),
    category: 'project',
  },
  {
    name: 'uid_to_project_path',
    description: '将资源UID转换为 res:// 路径',
    inputSchema: z.object({
      uid: z.string().describe('资源UID'),
    }),
    category: 'project',
  },
  {
    name: 'project_path_to_uid',
    description: '将 res:// 路径转换为资源UID',
    inputSchema: z.object({
      path: z.string().describe('资源路径'),
    }),
    category: 'project',
  },
];