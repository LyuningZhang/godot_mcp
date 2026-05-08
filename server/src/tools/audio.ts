import { z } from 'zod';

/**
 * Audio Tools (6 tools)
 */
export const audioTools = [
  {
    name: 'add_audio_player',
    description: '添加音频播放器节点',
    inputSchema: z.object({
      node_path: z.string().describe('父节点路径'),
      parent_path: z.string().optional().describe('父节点路径(备用)'),
      type: z.enum(['AudioStreamPlayer', 'AudioStreamPlayer2D', 'AudioStreamPlayer3D'])
        .describe('播放器类型'),
      name: z.string().describe('节点名'),
      stream: z.string().optional().describe('音频流路径'),
      stream_path: z.string().optional().describe('音频流路径(备用)'),
      volume_db: z.number().optional().describe('音量'),
      bus: z.string().optional().describe('总线名称'),
      autoplay: z.boolean().optional().describe('自动播放'),
      max_distance: z.number().optional().describe('最大距离(2D/3D)'),
      attenuation: z.number().optional().describe('衰减(2D)'),
      unit_size: z.number().optional().describe('单位大小(3D)'),
    }),
    category: 'audio',
  },
  {
    name: 'add_audio_bus',
    description: '添加音频总线',
    inputSchema: z.object({
      name: z.string().describe('总线名称'),
      volume_db: z.number().optional().describe('音量'),
      solo: z.boolean().optional().describe('独奏'),
      mute: z.boolean().optional().describe('静音'),
      send: z.string().optional().describe('发送目标'),
    }),
    category: 'audio',
  },
  {
    name: 'add_audio_bus_effect',
    description: '添加音频总线效果',
    inputSchema: z.object({
      bus: z.string().describe('总线名称'),
      bus_name: z.string().optional().describe('总线名称(备用)'),
      effect_type: z.enum(['reverb', 'chorus', 'delay', 'compressor', 'limiter', 'phaser', 'distortion', 'lowpassfilter', 'highpassfilter', 'bandpassfilter', 'amplify', 'eq', 'lowpass', 'highpass', 'bandpass', 'Reverb', 'Delay', 'Compressor', 'Limiter', 'EQ', 'Chorus', 'Phaser'])
        .describe('效果类型'),
      params: z.record(z.unknown()).optional().describe('效果参数'),
      effect_params: z.record(z.unknown()).optional().describe('效果参数(备用)'),
    }),
    category: 'audio',
  },
  {
    name: 'set_audio_bus',
    description: '配置音频总线属性',
    inputSchema: z.object({
      name: z.string().describe('总线名称'),
      volume_db: z.number().optional().describe('音量'),
      solo: z.boolean().optional().describe('独奏'),
      mute: z.boolean().optional().describe('静音'),
      bypass_effects: z.boolean().optional().describe('绕过效果'),
      send: z.string().optional().describe('发送目标'),
      rename: z.string().optional().describe('重命名'),
    }),
    category: 'audio',
  },
  {
    name: 'get_audio_bus_layout',
    description: '获取音频总线布局信息',
    inputSchema: z.object({}),
    category: 'audio',
  },
  {
    name: 'get_audio_info',
    description: '获取音频相关节点信息',
    inputSchema: z.object({
      node_path: z.string().optional().describe('音频节点路径'),
    }),
    category: 'audio',
  },
];