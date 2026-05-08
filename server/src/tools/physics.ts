import { z } from 'zod';

/**
 * Physics Tools (6 tools)
 */
export const physicsTools = [
  {
    name: 'setup_physics_body',
    description: '配置物理体属性',
    inputSchema: z.object({
      node_path: z.string().describe('物理体节点路径'),
      mass: z.number().optional().describe('质量'),
      friction: z.number().optional().describe('摩擦'),
      bounce: z.number().optional().describe('弹力'),
      gravity_scale: z.number().optional().describe('重力系数'),
      linear_damp: z.number().optional().describe('线性阻尼'),
      angular_damp: z.number().optional().describe('角度阻尼'),
      freeze: z.boolean().optional().describe('冻结'),
      freeze_mode: z.string().optional().describe('冻结模式'),
      contact_monitor: z.boolean().optional().describe('接触监视'),
      max_contacts_reported: z.number().int().optional().describe('最大报告接触数'),
      continuous_cd: z.boolean().optional().describe('连续碰撞检测'),
      floor_stop_on_slope: z.boolean().optional().describe('坡上停止'),
      floor_max_angle: z.number().optional().describe('最大地面角度'),
      floor_snap_length: z.number().optional().describe('地面吸附长度'),
      wall_min_slide_angle: z.number().optional().describe('最小墙壁滑动角度'),
      max_slides: z.number().int().optional().describe('最大滑动次数'),
      slide_on_ceiling: z.boolean().optional().describe('天花板滑动'),
      motion_mode: z.enum(['grounded', 'floating']).optional().describe('运动模式'),
    }),
    category: 'physics',
  },
  {
    name: 'setup_collision',
    description: '添加碰撞形状',
    inputSchema: z.object({
      node_path: z.string().describe('节点路径'),
      shape: z.enum(['rectangle', 'circle', 'capsule', 'sphere', 'box', 'cylinder', 'segment', 'convex'])
        .optional().describe('形状类型'),
      shape_type: z.enum(['rectangle', 'circle', 'capsule', 'sphere', 'box', 'cylinder', 'segment', 'convex'])
        .optional().describe('形状类型(备用)'),
      name: z.string().optional().describe('碰撞形状名称'),
      width: z.number().optional().describe('宽度'),
      height: z.number().optional().describe('高度'),
      depth: z.number().optional().describe('深度(3D)'),
      radius: z.number().optional().describe('半径'),
      size: z.string().optional().describe('尺寸'),
      dimension: z.enum(['2d', '3d']).optional().describe('维度'),
      disabled: z.boolean().optional().describe('禁用'),
      one_way_collision: z.boolean().optional().describe('单向碰撞(2D)'),
    }),
    category: 'physics',
  },
  {
    name: 'set_physics_layers',
    description: '设置碰撞层/掩码',
    inputSchema: z.object({
      node_path: z.string().describe('节点路径'),
      collision_layer: z.number().int().optional().describe('碰撞层'),
      collision_mask: z.number().int().optional().describe('碰撞掩码'),
      layer_names: z.array(z.string()).optional().describe('层名称'),
    }),
    category: 'physics',
  },
  {
    name: 'get_physics_layers',
    description: '获取碰撞层信息',
    inputSchema: z.object({
      node_path: z.string().describe('节点路径'),
    }),
    category: 'physics',
  },
  {
    name: 'get_collision_info',
    description: '获取碰撞形状详情',
    inputSchema: z.object({
      node_path: z.string().describe('节点路径'),
      include_children: z.boolean().optional().describe('包含子节点'),
    }),
    category: 'physics',
  },
  {
    name: 'add_raycast',
    description: '添加射线检测节点',
    inputSchema: z.object({
      node_path: z.string().describe('父节点路径'),
      type: z.enum(['RayCast2D', 'RayCast3D']).describe('射线类型'),
      name: z.string().optional().describe('节点名'),
      target_position: z.string().optional().describe('目标位置'),
      target_x: z.number().optional().describe('目标X'),
      target_y: z.number().optional().describe('目标Y'),
      target_z: z.number().optional().describe('目标Z(3D)'),
      enabled: z.boolean().optional().describe('启用'),
      collision_mask: z.number().int().optional().describe('碰撞掩码'),
      collide_with_areas: z.boolean().optional().describe('与区域碰撞'),
      collide_with_bodies: z.boolean().optional().describe('与物体碰撞'),
      hit_from_inside: z.boolean().optional().describe('从内部检测'),
      dimension: z.enum(['2d', '3d']).optional().describe('维度'),
    }),
    category: 'physics',
  },
];