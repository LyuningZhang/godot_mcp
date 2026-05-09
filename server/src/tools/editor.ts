import { z } from 'zod';

/**
 * Editor Tools (9 tools)
 * Based on addons/godot_mcp/commands/editor_commands.gd
 */
export const editorTools = [
  {
    name: 'get_editor_errors',
    description: '获取编辑器错误和堆栈信息',
    inputSchema: z.object({
      max_lines: z.number().int().optional().default(50).describe('最大行数'),
    }),
    category: 'editor',
  },
  {
    name: 'get_output_log',
    description: '获取输出面板内容',
    inputSchema: z.object({
      max_lines: z.number().int().optional().default(100).describe('最大行数'),
      filter: z.string().optional().describe('过滤模式'),
    }),
    category: 'editor',
  },
  {
    name: 'get_editor_screenshot',
    description: '截取编辑器视口截图',
    inputSchema: z.object({
      save_path: z.string().optional().describe('保存路径，如 res://screenshot.png'),
    }),
    category: 'editor',
  },
  {
    name: 'get_game_screenshot',
    description: '截取游戏视口截图',
    inputSchema: z.object({
      save_path: z.string().optional().describe('保存路径'),
    }),
    category: 'editor',
  },
  {
    name: 'execute_editor_script',
    description: '在编辑器上下文中执行GDScript代码',
    inputSchema: z.object({
      code: z.string().describe('要执行的GDScript代码'),
    }),
    category: 'editor',
  },
  {
    name: 'clear_output',
    description: '清除输出面板',
    inputSchema: z.object({}),
    category: 'editor',
  },
  {
    name: 'reload_plugin',
    description: '重新加载MCP插件',
    inputSchema: z.object({}),
    category: 'editor',
  },
  {
    name: 'reload_project',
    description: '重新扫描文件系统并重新加载脚本',
    inputSchema: z.object({}),
    category: 'editor',
  },
  {
    name: 'get_signals',
    description: '获取节点的信号和连接信息',
    inputSchema: z.object({
      node_path: z.string().describe('节点路径'),
    }),
    category: 'editor',
  },
  {
    name: 'set_auto_dismiss',
    description: '设置自动关闭编辑器对话框',
    inputSchema: z.object({
      enabled: z.boolean().optional().default(true).describe('是否启用'),
    }),
    category: 'editor',
  },
  {
    name: 'get_editor_camera',
    description: '获取编辑器3D相机信息',
    inputSchema: z.object({}),
    category: 'editor',
  },
  {
    name: 'set_editor_camera',
    description: '设置编辑器3D相机',
    inputSchema: z.object({
      position: z.object({
        x: z.number().optional(),
        y: z.number().optional(),
        z: z.number().optional(),
      }).optional().describe('相机位置'),
      rotation_degrees: z.object({
        x: z.number().optional(),
        y: z.number().optional(),
        z: z.number().optional(),
      }).optional().describe('相机旋转（度）'),
      look_at: z.object({
        x: z.number().optional(),
        y: z.number().optional(),
        z: z.number().optional(),
      }).optional().describe('看向目标位置'),
      fov: z.number().optional().describe('视场角'),
    }),
    category: 'editor',
  },
  {
    name: 'compare_screenshots',
    description: '对比两张截图，返回差异',
    inputSchema: z.object({
      image_a: z.string().describe('截图A（路径或base64）'),
      image_b: z.string().describe('截图B（路径或base64）'),
      threshold: z.number().int().optional().default(10).describe('像素差异阈值（0-255）'),
    }),
    category: 'editor',
  },
  {
    name: 'get_selected_nodes',
    description: '获取编辑器中当前选中的节点列表',
    inputSchema: z.object({}),
    category: 'editor',
  },
  {
    name: 'set_selected_nodes',
    description: '设置编辑器中选中的节点',
    inputSchema: z.object({
      node_paths: z.array(z.string()).describe('节点路径列表'),
    }),
    category: 'editor',
  },
];