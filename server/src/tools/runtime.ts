import { z } from 'zod';

/**
 * Runtime Tools (25 tools)
 * Based on addons/godot_mcp/commands/runtime_commands.gd
 */
export const runtimeTools = [
  {
    name: 'get_game_scene_tree',
    description: '获取运行中游戏的场景树',
    inputSchema: z.object({
      max_depth: z.number().int().optional().describe('最大深度'),
      script_filter: z.string().optional().describe('脚本过滤'),
      type_filter: z.string().optional().describe('类型过滤'),
      named_only: z.boolean().optional().describe('只返回有名称的节点'),
    }),
    category: 'runtime',
  },
  {
    name: 'get_game_node_properties',
    description: '获取运行游戏中节点的属性值',
    inputSchema: z.object({
      node_path: z.string().describe('节点路径'),
      properties: z.array(z.string()).optional().describe('要获取的属性列表'),
    }),
    category: 'runtime',
  },
  {
    name: 'set_game_node_property',
    description: '设置运行游戏中节点的属性值',
    inputSchema: z.object({
      node_path: z.string().describe('节点路径'),
      property: z.string().describe('属性名'),
      value: z.union([z.string(), z.number(), z.boolean()]).describe('属性值'),
    }),
    category: 'runtime',
  },
  {
    name: 'execute_game_script',
    description: '在运行游戏上下文中执行GDScript代码',
    inputSchema: z.object({
      code: z.string().describe('要执行的GDScript代码'),
    }),
    category: 'runtime',
  },
  {
    name: 'capture_frames',
    description: '连续截取多帧画面',
    inputSchema: z.object({
      count: z.number().int().optional().default(5).describe('帧数'),
      frame_interval: z.number().int().optional().default(10).describe('帧间隔'),
      half_resolution: z.boolean().optional().default(true).describe('半分辨率'),
    }),
    category: 'runtime',
  },
  {
    name: 'monitor_properties',
    description: '监控属性值变化',
    inputSchema: z.object({
      node_path: z.string().describe('节点路径'),
      properties: z.array(z.string()).describe('要监控的属性列表'),
      frame_count: z.number().int().optional().default(60).describe('监控帧数'),
      frame_interval: z.number().int().optional().default(1).describe('采样间隔帧'),
    }),
    category: 'runtime',
  },
  {
    name: 'start_recording',
    description: '开始输入录制',
    inputSchema: z.object({}),
    category: 'runtime',
  },
  {
    name: 'stop_recording',
    description: '停止输入录制',
    inputSchema: z.object({}),
    category: 'runtime',
  },
  {
    name: 'replay_recording',
    description: '重放录制的输入',
    inputSchema: z.object({
      events: z.array(z.record(z.unknown())).describe('输入事件列表'),
      speed: z.number().optional().default(1.0).describe('播放速度'),
    }),
    category: 'runtime',
  },
  {
    name: 'find_nodes_by_script',
    description: '按脚本类型查找运行游戏中的节点',
    inputSchema: z.object({
      script: z.string().describe('脚本路径或类名'),
      properties: z.array(z.string()).optional().describe('要获取的属性'),
    }),
    category: 'runtime',
  },
  {
    name: 'get_autoload',
    description: '获取自动加载单例的属性',
    inputSchema: z.object({
      name: z.string().describe('自动加载名称'),
      properties: z.array(z.string()).optional().describe('要获取的属性'),
    }),
    category: 'runtime',
  },
  {
    name: 'batch_get_properties',
    description: '批量获取多个节点的属性',
    inputSchema: z.object({
      nodes: z.array(z.object({
        path: z.string().describe('节点路径'),
        properties: z.array(z.string()).optional().describe('属性列表'),
      })).describe('节点列表'),
    }),
    category: 'runtime',
  },
  {
    name: 'find_ui_elements',
    description: '查找游戏中的UI元素',
    inputSchema: z.object({
      type_filter: z.string().optional().describe('类型过滤'),
    }),
    category: 'runtime',
  },
  {
    name: 'click_button_by_text',
    description: '通过文本内容点击按钮',
    inputSchema: z.object({
      text: z.string().describe('按钮文本'),
      partial: z.boolean().optional().default(true).describe('部分匹配'),
    }),
    category: 'runtime',
  },
  {
    name: 'wait_for_node',
    description: '等待节点出现',
    inputSchema: z.object({
      node_path: z.string().describe('节点路径'),
      timeout: z.number().optional().default(5.0).describe('超时秒数'),
      poll_frames: z.number().int().optional().default(5).describe('轮询帧数'),
    }),
    category: 'runtime',
  },
  {
    name: 'find_nearby_nodes',
    description: '查找附近位置的节点',
    inputSchema: z.object({
      position: z.string().describe('位置，如 Vector3(0, 0, 0)'),
      radius: z.number().optional().describe('搜索半径'),
      type_filter: z.string().optional().describe('类型过滤'),
      group_filter: z.string().optional().describe('组过滤'),
      max_results: z.number().int().optional().describe('最大结果数'),
    }),
    category: 'runtime',
  },
  {
    name: 'navigate_to',
    description: '导航到目标位置（使用导航网格）',
    inputSchema: z.object({
      target: z.string().describe('目标位置'),
      player_path: z.string().optional().describe('玩家节点路径'),
      camera_path: z.string().optional().describe('相机节点路径'),
      move_speed: z.number().optional().describe('移动速度'),
    }),
    category: 'runtime',
  },
  {
    name: 'move_to',
    description: '自动移动角色到目标位置',
    inputSchema: z.object({
      target: z.string().describe('目标位置'),
      player_path: z.string().optional().describe('玩家节点路径'),
      camera_path: z.string().optional().describe('相机节点路径'),
      arrival_radius: z.number().optional().describe('到达判定半径'),
      timeout: z.number().optional().describe('超时秒数'),
      run: z.boolean().optional().describe('是否奔跑'),
      look_at_target: z.boolean().optional().describe('是否面向目标'),
    }),
    category: 'runtime',
  },
  {
    name: 'watch_signals',
    description: '监听节点信号发射',
    inputSchema: z.object({
      node_paths: z.array(z.string()).describe('要监听的节点路径'),
      signal_filter: z.array(z.string()).optional().describe('信号过滤'),
      duration_ms: z.number().int().optional().default(5000).describe('监听时长毫秒'),
    }),
    category: 'runtime',
  },
  {
    name: 'wait_for_game_event',
    description: '等待游戏事件：错误、停止、暂停。用于 play_scene 后监控游戏状态',
    inputSchema: z.object({
      timeout: z.number().optional().default(30.0).describe('超时秒数'),
      events: z.array(z.string()).optional().describe('要等待的事件类型: error, stopped, paused'),
    }),
    category: 'runtime',
  },
  {
    name: 'play_animation',
    description: '播放AnimationPlayer动画',
    inputSchema: z.object({
      node_path: z.string().describe('AnimationPlayer节点路径'),
      animation: z.string().optional().describe('动画名称，不指定则播放第一个'),
    }),
    category: 'runtime',
  },
  {
    name: 'pause_animation',
    description: '暂停AnimationPlayer动画',
    inputSchema: z.object({
      node_path: z.string().describe('AnimationPlayer节点路径'),
    }),
    category: 'runtime',
  },
  {
    name: 'stop_animation',
    description: '停止AnimationPlayer动画',
    inputSchema: z.object({
      node_path: z.string().describe('AnimationPlayer节点路径'),
    }),
    category: 'runtime',
  },
  {
    name: 'seek_animation',
    description: '跳转动画到指定时间',
    inputSchema: z.object({
      node_path: z.string().describe('AnimationPlayer节点路径'),
      time: z.number().optional().default(0.0).describe('目标时间（秒）'),
      animation: z.string().optional().describe('动画名称，不指定则使用当前动画'),
    }),
    category: 'runtime',
  },
  {
    name: 'get_audio_player_status',
    description: '获取运行时音频播放器的播放状态',
    inputSchema: z.object({
      node_path: z.string().describe('AudioStreamPlayer/2D/3D节点路径'),
    }),
    category: 'runtime',
  },
];