import { z } from 'zod';

/**
 * Debug Tools (4 tools) - Breakpoint management
 */
export const debugTools = [
  {
    name: 'set_breakpoint',
    description: '设置断点',
    inputSchema: z.object({
      path: z.string().describe('脚本路径'),
      line: z.number().int().describe('行号'),
    }),
    category: 'debug',
  },
  {
    name: 'clear_breakpoint',
    description: '清除断点',
    inputSchema: z.object({
      path: z.string().describe('脚本路径'),
      line: z.number().int().describe('行号'),
    }),
    category: 'debug',
  },
  {
    name: 'list_breakpoints',
    description: '列出所有断点',
    inputSchema: z.object({}),
    category: 'debug',
  },
  {
    name: 'clear_all_breakpoints',
    description: '清除所有断点',
    inputSchema: z.object({}),
    category: 'debug',
  },
];