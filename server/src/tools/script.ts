import { z } from 'zod';

/**
 * Script Tools (8 tools)
 * Based on addons/godot_mcp/commands/script_commands.gd
 */
export const scriptTools = [
  {
    name: 'list_scripts',
    description: '列出项目中的所有GDScript文件',
    inputSchema: z.object({
      path: z.string().optional().default('res://').describe('搜索路径'),
      recursive: z.boolean().optional().default(true).describe('是否递归搜索'),
    }),
    category: 'script',
  },
  {
    name: 'read_script',
    description: '读取脚本文件内容',
    inputSchema: z.object({
      path: z.string().describe('脚本路径'),
    }),
    category: 'script',
  },
  {
    name: 'create_script',
    description: '创建新的GDScript文件',
    inputSchema: z.object({
      path: z.string().describe('脚本保存路径'),
      content: z.string().optional().describe('脚本内容'),
      extends: z.string().optional().default('Node').describe('继承的类'),
      class_name: z.string().optional().describe('类名'),
    }),
    category: 'script',
  },
  {
    name: 'edit_script',
    description: '编辑脚本内容',
    inputSchema: z.object({
      path: z.string().describe('脚本路径'),
      replacements: z.array(z.object({
        search: z.string().describe('要替换的内容'),
        replace: z.string().describe('替换后的内容'),
      })).optional().describe('替换列表'),
      content: z.string().optional().describe('完整替换内容'),
      insert_at_line: z.number().int().optional().describe('插入位置行号'),
      text: z.string().optional().describe('要插入的文本'),
    }),
    category: 'script',
  },
  {
    name: 'attach_script',
    description: '将脚本附加到节点',
    inputSchema: z.object({
      node_path: z.string().describe('节点路径'),
      script_path: z.string().describe('脚本路径'),
    }),
    category: 'script',
  },
  {
    name: 'get_open_scripts',
    description: '获取编辑器中打开的脚本列表',
    inputSchema: z.object({}),
    category: 'script',
  },
  {
    name: 'validate_script',
    description: '验证脚本语法错误',
    inputSchema: z.object({
      path: z.string().describe('脚本路径'),
    }),
    category: 'script',
  },
];