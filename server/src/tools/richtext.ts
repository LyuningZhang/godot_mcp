import { z } from 'zod';

/**
 * RichTextLabel Tools (5 tools)
 */
export const richtextTools = [
  {
    name: 'add_rich_text_label',
    description: '添加RichTextLabel节点',
    inputSchema: z.object({
      parent_path: z.string().optional().default('.').describe('父节点路径'),
      name: z.string().optional().default('RichTextLabel').describe('节点名'),
      bbcode_enabled: z.boolean().optional().default(true).describe('启用BBCode'),
      fit_content: z.boolean().optional().default(true).describe('自适应内容'),
      scroll_active: z.boolean().optional().default(false).describe('启用滚动'),
      size: z.union([
        z.string(),
        z.object({ x: z.number(), y: z.number() }),
      ]).optional().describe('最小尺寸'),
      position: z.union([
        z.string(),
        z.object({ x: z.number(), y: z.number() }),
      ]).optional().describe('位置'),
      text: z.string().optional().describe('初始文本'),
    }),
    category: 'ui',
  },
  {
    name: 'set_rich_text',
    description: '设置RichTextLabel文本（支持BBCode）',
    inputSchema: z.object({
      node_path: z.string().describe('RichTextLabel节点路径'),
      text: z.string().describe('文本内容'),
      parse_bbcode: z.boolean().optional().default(true).describe('解析BBCode'),
    }),
    category: 'ui',
  },
  {
    name: 'append_rich_text',
    description: '追加文本到RichTextLabel',
    inputSchema: z.object({
      node_path: z.string().describe('RichTextLabel节点路径'),
      text: z.string().describe('追加文本'),
    }),
    category: 'ui',
  },
  {
    name: 'clear_rich_text',
    description: '清除RichTextLabel文本',
    inputSchema: z.object({
      node_path: z.string().describe('RichTextLabel节点路径'),
    }),
    category: 'ui',
  },
  {
    name: 'get_rich_text',
    description: '获取RichTextLabel当前文本',
    inputSchema: z.object({
      node_path: z.string().describe('RichTextLabel节点路径'),
    }),
    category: 'ui',
  },
];