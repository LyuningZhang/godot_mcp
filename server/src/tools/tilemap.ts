import { z } from 'zod';

/**
 * TileMap Tools (6 tools)
 */
export const tilemapTools = [
  {
    name: 'tilemap_set_cell',
    description: '设置TileMap单个格子',
    inputSchema: z.object({
      node_path: z.string().describe('TileMap节点路径'),
      x: z.number().int().describe('格子X坐标'),
      y: z.number().int().describe('格子Y坐标'),
      coords: z.string().optional().describe('格子坐标(备用,如Vector2i(0,0))'),
      source_id: z.number().int().describe('TileSet源ID'),
      atlas_x: z.number().int().optional().default(0).describe('图集X坐标'),
      atlas_y: z.number().int().optional().default(0).describe('图集Y坐标'),
      atlas_coords: z.string().optional().describe('图集坐标(备用)'),
      alternative: z.number().int().optional().default(0).describe('替代瓦片'),
      alternative_tile: z.number().int().optional().default(0).describe('替代瓦片(备用)'),
    }),
    category: 'tilemap',
  },
  {
    name: 'tilemap_fill_rect',
    description: '填充矩形区域的瓦片',
    inputSchema: z.object({
      node_path: z.string().describe('TileMap节点路径'),
      x1: z.number().int().describe('起始X坐标'),
      y1: z.number().int().describe('起始Y坐标'),
      x2: z.number().int().describe('结束X坐标'),
      y2: z.number().int().describe('结束Y坐标'),
      start: z.string().optional().describe('起始坐标(备用)'),
      end: z.string().optional().describe('结束坐标(备用)'),
      source_id: z.number().int().describe('TileSet源ID'),
      atlas_x: z.number().int().optional().default(0).describe('图集X坐标'),
      atlas_y: z.number().int().optional().default(0).describe('图集Y坐标'),
      atlas_coords: z.string().optional().describe('图集坐标(备用)'),
      alternative: z.number().int().optional().default(0).describe('替代瓦片'),
    }),
    category: 'tilemap',
  },
  {
    name: 'tilemap_get_cell',
    description: '获取TileMap格子数据',
    inputSchema: z.object({
      node_path: z.string().describe('TileMap节点路径'),
      x: z.number().int().optional().default(0).describe('格子X坐标'),
      y: z.number().int().optional().default(0).describe('格子Y坐标'),
      coords: z.string().optional().describe('格子坐标(备用)'),
    }),
    category: 'tilemap',
  },
  {
    name: 'tilemap_clear',
    description: '清除TileMap所有格子',
    inputSchema: z.object({
      node_path: z.string().describe('TileMap节点路径'),
    }),
    category: 'tilemap',
  },
  {
    name: 'tilemap_get_info',
    description: '获取TileMap和TileSet信息',
    inputSchema: z.object({
      node_path: z.string().describe('TileMap节点路径'),
    }),
    category: 'tilemap',
  },
  {
    name: 'tilemap_get_used_cells',
    description: '获取已使用的格子列表',
    inputSchema: z.object({
      node_path: z.string().describe('TileMap节点路径'),
    }),
    category: 'tilemap',
  },
];