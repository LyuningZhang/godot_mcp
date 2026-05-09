import { z } from 'zod';

/**
 * Scene Tools (14 tools)
 * Based on addons/godot_mcp/commands/scene_commands.gd
 */
export const sceneTools = [
  {
    name: 'get_scene_tree',
    description: '获取当前编辑场景的节点树结构',
    inputSchema: z.object({
      max_depth: z.number().int().optional().default(-1).describe('最大深度，-1表示无限'),
    }),
    category: 'scene',
  },
  {
    name: 'get_scene_file_content',
    description: '读取 .tscn 场景文件的原始内容',
    inputSchema: z.object({
      path: z.string().describe('场景文件路径'),
    }),
    category: 'scene',
  },
  {
    name: 'create_scene',
    description: '创建新的场景文件',
    inputSchema: z.object({
      path: z.string().describe('新场景路径，如 res://scenes/main.tscn'),
      root_type: z.string().optional().default('Node2D').describe('根节点类型'),
      root_name: z.string().optional().describe('根节点名称'),
    }),
    category: 'scene',
  },
  {
    name: 'open_scene',
    description: '在编辑器中打开场景',
    inputSchema: z.object({
      path: z.string().describe('场景文件路径'),
    }),
    category: 'scene',
  },
  {
    name: 'close_scene',
    description: '关闭场景标签页',
    inputSchema: z.object({
      path: z.string().describe('要关闭的场景路径'),
    }),
    category: 'scene',
  },
  {
    name: 'get_open_scenes',
    description: '获取所有打开的场景列表',
    inputSchema: z.object({}),
    category: 'scene',
  },
  {
    name: 'get_current_scene',
    description: '获取当前活动场景信息',
    inputSchema: z.object({}),
    category: 'scene',
  },
  {
    name: 'switch_scene',
    description: '切换到指定场景标签页',
    inputSchema: z.object({
      index: z.number().int().optional().describe('场景索引'),
      path: z.string().optional().describe('场景路径'),
    }),
    category: 'scene',
  },
  {
    name: 'delete_scene',
    description: '删除场景文件',
    inputSchema: z.object({
      path: z.string().describe('要删除的场景路径'),
    }),
    category: 'scene',
  },
  {
    name: 'add_scene_instance',
    description: '将场景实例添加到当前场景作为子节点',
    inputSchema: z.object({
      scene_path: z.string().describe('要实例化的场景路径'),
      parent_path: z.string().optional().default('.').describe('父节点路径'),
      name: z.string().optional().describe('实例节点名称'),
    }),
    category: 'scene',
  },
  {
    name: 'play_scene',
    description: '运行场景（播放游戏）。设置 watch_errors=true 可在启动后自动检测崩溃',
    inputSchema: z.object({
      mode: z.enum(['main', 'current']).or(z.string()).optional().default('main')
        .describe('运行模式: "main"=主场景, "current"=当前编辑场景, 或指定场景路径'),
      watch_errors: z.boolean().optional().default(false).describe('启动后等待1秒检测启动崩溃'),
    }),
    category: 'scene',
  },
  {
    name: 'stop_scene',
    description: '停止运行的游戏',
    inputSchema: z.object({}),
    category: 'scene',
  },
  {
    name: 'save_scene',
    description: '保存当前编辑的场景到磁盘',
    inputSchema: z.object({
      path: z.string().optional().describe('保存路径（可选，默认当前场景）'),
    }),
    category: 'scene',
  },
  {
    name: 'save_all_scenes',
    description: '保存所有打开的场景',
    inputSchema: z.object({}),
    category: 'scene',
  },
  {
    name: 'get_scene_exports',
    description: '获取场景中所有节点的导出变量',
    inputSchema: z.object({
      path: z.string().describe('场景文件路径'),
    }),
    category: 'scene',
  },
];