import { z } from 'zod';

/**
 * Node Tools (14 tools)
 * Based on addons/godot_mcp/commands/node_commands.gd
 */
export const nodeTools = [
  {
    name: 'add_node',
    description: '添加新节点到当前场景',
    inputSchema: z.object({
      type: z.string().describe('节点类型，如 Sprite2D, Node3D, CharacterBody2D'),
      parent_path: z.string().optional().default('.').describe('父节点路径'),
      name: z.string().optional().describe('节点名称'),
      properties: z.record(z.unknown()).optional().describe('初始属性值'),
    }),
    category: 'node',
  },
  {
    name: 'delete_node',
    description: '删除节点（支持UndoRedo）',
    inputSchema: z.object({
      node_path: z.string().describe('要删除的节点路径'),
    }),
    category: 'node',
  },
  {
    name: 'duplicate_node',
    description: '复制节点及其子节点',
    inputSchema: z.object({
      node_path: z.string().describe('要复制的节点路径'),
      name: z.string().optional().describe('新节点名称（默认添加"_copy"后缀）'),
    }),
    category: 'node',
  },
  {
    name: 'move_node',
    description: '移动节点到新的父节点下',
    inputSchema: z.object({
      node_path: z.string().describe('要移动的节点路径'),
      new_parent_path: z.string().describe('新父节点路径'),
    }),
    category: 'node',
  },
  {
    name: 'update_property',
    description: '设置节点属性值（自动类型解析）',
    inputSchema: z.object({
      node_path: z.string().describe('节点路径'),
      property: z.string().describe('属性名'),
      value: z.union([z.string(), z.number(), z.boolean(), z.array(z.unknown())])
        .describe('属性值，支持Vector2/Color等格式字符串'),
    }),
    category: 'node',
  },
  {
    name: 'get_node_properties',
    description: '获取节点所有属性',
    inputSchema: z.object({
      node_path: z.string().describe('节点路径'),
      category: z.string().optional().describe('属性分类过滤'),
    }),
    category: 'node',
  },
  {
    name: 'add_resource',
    description: '为节点添加资源（如碰撞形状、材质等）',
    inputSchema: z.object({
      node_path: z.string().describe('节点路径'),
      property: z.string().describe('属性名'),
      resource_type: z.string().describe('资源类型，如 RectangleShape2D'),
      resource_properties: z.record(z.unknown()).optional().describe('资源属性'),
    }),
    category: 'node',
  },
  {
    name: 'set_anchor_preset',
    description: '设置Control节点的锚点预设',
    inputSchema: z.object({
      node_path: z.string().describe('Control节点路径'),
      preset: z.enum([
        'top_left', 'top_right', 'bottom_left', 'bottom_right',
        'center_left', 'center_top', 'center_right', 'center_bottom',
        'center', 'left_wide', 'top_wide', 'right_wide', 'bottom_wide',
        'full_rect', 'center_left_wide', 'center_top_wide',
      ]).describe('锚点预设类型'),
      keep_offsets: z.boolean().optional().default(false).describe('是否保持偏移'),
    }),
    category: 'node',
  },
  {
    name: 'rename_node',
    description: '重命名节点',
    inputSchema: z.object({
      node_path: z.string().describe('节点路径'),
      new_name: z.string().describe('新名称'),
    }),
    category: 'node',
  },
  {
    name: 'connect_signal',
    description: '连接节点信号到目标方法',
    inputSchema: z.object({
      source_path: z.string().describe('源节点路径'),
      signal_name: z.string().describe('信号名'),
      target_path: z.string().describe('目标节点路径'),
      method_name: z.string().describe('目标方法名'),
    }),
    category: 'node',
  },
  {
    name: 'disconnect_signal',
    description: '断开信号连接',
    inputSchema: z.object({
      source_path: z.string().describe('源节点路径'),
      signal_name: z.string().describe('信号名'),
      target_path: z.string().describe('目标节点路径'),
      method_name: z.string().describe('目标方法名'),
    }),
    category: 'node',
  },
  {
    name: 'get_node_groups',
    description: '获取节点所属的组列表',
    inputSchema: z.object({
      node_path: z.string().describe('节点路径'),
    }),
    category: 'node',
  },
  {
    name: 'set_node_groups',
    description: '设置节点所属的组',
    inputSchema: z.object({
      node_path: z.string().describe('节点路径'),
      groups: z.array(z.string()).describe('组名列表'),
    }),
    category: 'node',
  },
  {
    name: 'find_nodes_in_group',
    description: '查找属于指定组的所有节点',
    inputSchema: z.object({
      group: z.string().describe('组名'),
    }),
    category: 'node',
  },
  {
    name: 'add_skeleton_polygon_2d',
    description: '添加SkeletonPolygon2D节点（2D骨骼动画多边形）',
    inputSchema: z.object({
      bone_path: z.string().describe('Bone2D节点路径，作为父节点'),
      name: z.string().optional().default('SkeletonPolygon2D').describe('节点名称'),
      skeleton_path: z.string().optional().default('').describe('Skeleton2D节点路径（用于绑定骨架）'),
      offset: z.string().optional().default('').describe('偏移位置，如 "Vector2(0, 0)" 或 "0, 0"'),
      polygon: z.array(z.union([
        z.object({ x: z.number(), y: z.number() }),
        z.array(z.number()).min(2).max(2),
      ])).optional().default([]).describe('多边形顶点列表'),
    }),
    category: 'node',
  },
  {
    name: 'set_skeleton_polygon_polygon',
    description: '设置SkeletonPolygon2D的多边形顶点',
    inputSchema: z.object({
      node_path: z.string().describe('SkeletonPolygon2D节点路径'),
      polygon: z.array(z.union([
        z.object({ x: z.number(), y: z.number() }),
        z.array(z.number()).min(2).max(2),
      ])).describe('多边形顶点列表'),
    }),
    category: 'node',
  },
];