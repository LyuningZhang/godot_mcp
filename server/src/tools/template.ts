import { z } from 'zod';

/**
 * Scene Template Tools (8 tools)
 */
export const templateTools = [
  {
    name: 'create_player_scene_2d',
    description: '创建2D玩家场景模板',
    inputSchema: z.object({
      path: z.string().describe('场景保存路径'),
      texture: z.string().optional().describe('精灵纹理路径'),
      shape: z.enum(['circle', 'rectangle', 'capsule']).optional().default('circle').describe('碰撞形状'),
      radius: z.number().optional().default(16).describe('碰撞半径'),
      width: z.number().optional().describe('碰撞宽度'),
      height: z.number().optional().describe('碰撞高度'),
    }),
    category: 'template',
  },
  {
    name: 'create_player_scene_3d',
    description: '创建3D玩家场景模板',
    inputSchema: z.object({
      path: z.string().describe('场景保存路径'),
      mesh_type: z.enum(['capsule', 'box', 'sphere']).optional().default('capsule').describe('网格类型'),
      shape: z.enum(['capsule', 'box', 'sphere']).optional().default('capsule').describe('碰撞形状'),
      radius: z.number().optional().default(0.5).describe('半径'),
      height: z.number().optional().default(1.5).describe('高度'),
      size: z.string().optional().describe('尺寸Vector3'),
      spring_arm: z.boolean().optional().default(true).describe('添加SpringArm相机'),
      spring_length: z.number().optional().default(3).describe('SpringArm长度'),
    }),
    category: 'template',
  },
  {
    name: 'create_ui_scene',
    description: '创建UI场景模板',
    inputSchema: z.object({
      path: z.string().describe('场景保存路径'),
      ui_type: z.enum(['hud', 'pause_menu', 'menu', 'dialog']).optional().default('hud').describe('UI类型'),
      title: z.string().optional().describe('标题文本'),
    }),
    category: 'template',
  },
  {
    name: 'create_level_scene_2d',
    description: '创建2D关卡场景模板',
    inputSchema: z.object({
      path: z.string().describe('场景保存路径'),
      add_tilemap: z.boolean().optional().default(true).describe('添加TileMap'),
      add_platforms: z.boolean().optional().default(true).describe('添加平台节点'),
      spawn_position: z.string().optional().default('Vector2(100, 50)').describe('玩家出生点'),
      level_size: z.string().optional().default('Vector2(800, 600)').describe('关卡尺寸'),
    }),
    category: 'template',
  },
  {
    name: 'create_level_scene_3d',
    description: '创建3D关卡场景模板',
    inputSchema: z.object({
      path: z.string().describe('场景保存路径'),
      ground_size: z.string().optional().default('Vector2(20, 20)').describe('地面尺寸'),
    }),
    category: 'template',
  },
  {
    name: 'create_enemy_scene_2d',
    description: '创建2D敌人场景模板',
    inputSchema: z.object({
      path: z.string().describe('场景保存路径'),
      radius: z.number().optional().default(16).describe('碰撞半径'),
      detection_radius: z.number().optional().default(100).describe('检测范围半径'),
    }),
    category: 'template',
  },
  {
    name: 'create_enemy_scene_3d',
    description: '创建3D敌人场景模板',
    inputSchema: z.object({
      path: z.string().describe('场景保存路径'),
      radius: z.number().optional().default(0.5).describe('碰撞半径'),
      detection_radius: z.number().optional().default(5).describe('检测范围半径'),
    }),
    category: 'template',
  },
  {
    name: 'create_menu_scene',
    description: '创建主菜单场景模板',
    inputSchema: z.object({
      path: z.string().describe('场景保存路径'),
      title: z.string().optional().default('Game Title').describe('游戏标题'),
    }),
    category: 'template',
  },
];