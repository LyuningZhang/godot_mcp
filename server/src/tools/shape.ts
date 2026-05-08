import { z } from 'zod';

/**
 * Shape Tools (7 tools) - Line2D, Polygon2D, Path2D/3D
 */
export const shapeTools = [
  {
    name: 'add_line2d',
    description: '添加Line2D节点',
    inputSchema: z.object({
      parent_path: z.string().optional().default('.').describe('父节点路径'),
      name: z.string().optional().default('Line2D').describe('节点名'),
      width: z.number().optional().default(1).describe('线宽'),
      color: z.string().optional().default('#ffffff').describe('颜色'),
      points: z.array(z.union([
        z.object({ x: z.number(), y: z.number() }),
        z.array(z.number()).min(2).max(2),
      ])).optional().describe('点列表'),
      position: z.string().optional().describe('位置'),
    }),
    category: 'shape',
  },
  {
    name: 'set_line2d_points',
    description: '设置Line2D点列表',
    inputSchema: z.object({
      node_path: z.string().describe('Line2D节点路径'),
      points: z.array(z.union([
        z.object({ x: z.number(), y: z.number() }),
        z.array(z.number()).min(2).max(2),
      ])).describe('点列表'),
    }),
    category: 'shape',
  },
  {
    name: 'add_polygon2d',
    description: '添加Polygon2D节点',
    inputSchema: z.object({
      parent_path: z.string().optional().default('.').describe('父节点路径'),
      name: z.string().optional().default('Polygon2D').describe('节点名'),
      color: z.string().optional().describe('填充颜色'),
      points: z.array(z.union([
        z.object({ x: z.number(), y: z.number() }),
        z.array(z.number()).min(2).max(2),
      ])).optional().describe('顶点列表'),
      position: z.string().optional().describe('位置'),
    }),
    category: 'shape',
  },
  {
    name: 'set_polygon2d_points',
    description: '设置Polygon2D顶点列表',
    inputSchema: z.object({
      node_path: z.string().describe('Polygon2D节点路径'),
      points: z.array(z.union([
        z.object({ x: z.number(), y: z.number() }),
        z.array(z.number()).min(2).max(2),
      ])).describe('顶点列表'),
    }),
    category: 'shape',
  },
  {
    name: 'add_curve2d',
    description: '创建Curve2D资源',
    inputSchema: z.object({
      path: z.string().optional().describe('保存路径（可选）'),
      points: z.array(z.object({
        x: z.number().describe('X坐标'),
        y: z.number().describe('Y坐标'),
        in: z.string().optional().describe('入控制点'),
        out: z.string().optional().describe('出控制点'),
      })).optional().describe('曲线点'),
    }),
    category: 'shape',
  },
  {
    name: 'add_path2d',
    description: '添加Path2D节点',
    inputSchema: z.object({
      parent_path: z.string().optional().default('.').describe('父节点路径'),
      name: z.string().optional().default('Path2D').describe('节点名'),
      points: z.array(z.object({
        x: z.number().describe('X坐标'),
        y: z.number().describe('Y坐标'),
        in: z.string().optional().describe('入控制点'),
        out: z.string().optional().describe('出控制点'),
      })).optional().describe('路径点'),
      position: z.string().optional().describe('位置'),
    }),
    category: 'shape',
  },
  {
    name: 'add_path3d',
    description: '添加Path3D节点',
    inputSchema: z.object({
      parent_path: z.string().optional().default('.').describe('父节点路径'),
      name: z.string().optional().default('Path3D').describe('节点名'),
      points: z.array(z.object({
        x: z.number().describe('X坐标'),
        y: z.number().describe('Y坐标'),
        z: z.number().describe('Z坐标'),
        in: z.string().optional().describe('入控制点'),
        out: z.string().optional().describe('出控制点'),
      })).optional().describe('路径点'),
      position: z.string().optional().describe('位置'),
    }),
    category: 'shape',
  },
];