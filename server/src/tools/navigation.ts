import { z } from 'zod';

/**
 * Navigation Tools (5 tools)
 */
export const navigationTools = [
  {
    name: 'setup_navigation_region',
    description: '配置NavigationRegion',
    inputSchema: z.object({
      node_path: z.string().describe('导航区域节点路径'),
      name: z.string().optional().describe('节点名称'),
      mode: z.enum(['auto', '2d', '3d']).optional().describe('强制模式'),
      agent_radius: z.number().optional().describe('代理半径'),
      agent_height: z.number().optional().describe('代理高度'),
      agent_max_climb: z.number().optional().describe('最大攀爬高度'),
      agent_max_slope: z.number().optional().describe('最大斜坡角度'),
      cell_size: z.number().optional().describe('单元格大小'),
      cell_height: z.number().optional().describe('单元格高度'),
      navigation_layers: z.number().int().optional().describe('导航层'),
    }),
    category: 'navigation',
  },
  {
    name: 'setup_navigation_agent',
    description: '配置NavigationAgent',
    inputSchema: z.object({
      node_path: z.string().describe('导航代理节点路径'),
      path_desired_distance: z.number().optional().describe('路径期望距离'),
      target_desired_distance: z.number().optional().describe('目标期望距离'),
      radius: z.number().optional().describe('代理半径'),
      max_speed: z.number().optional().describe('最大速度'),
      avoidance_enabled: z.boolean().optional().describe('启用避障'),
    }),
    category: 'navigation',
  },
  {
    name: 'bake_navigation_mesh',
    description: '烘焙导航网格',
    inputSchema: z.object({
      node_path: z.string().describe('NavigationRegion节点路径'),
      outline: z.array(z.record(z.unknown())).optional().describe('轮廓点(2D)'),
    }),
    category: 'navigation',
  },
  {
    name: 'set_navigation_layers',
    description: '设置导航层',
    inputSchema: z.object({
      node_path: z.string().describe('节点路径'),
      navigation_layers: z.number().int().optional().describe('导航层'),
    }),
    category: 'navigation',
  },
  {
    name: 'get_navigation_info',
    description: '获取导航设置信息',
    inputSchema: z.object({
      node_path: z.string().optional().describe('节点路径'),
    }),
    category: 'navigation',
  },
];