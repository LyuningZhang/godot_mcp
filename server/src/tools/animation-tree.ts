import { z } from 'zod';

/**
 * AnimationTree Tools (4 tools)
 */
export const animationTreeTools = [
  {
    name: 'create_animation_tree',
    description: '创建AnimationTree节点',
    inputSchema: z.object({
      node_path: z.string().optional().describe('父节点路径(同parent_path)'),
      parent_path: z.string().optional().describe('父节点路径'),
      anim_player: z.string().optional().describe('AnimationPlayer节点路径'),
      anim_player_path: z.string().optional().describe('AnimationPlayer节点路径(备用)'),
      tree_type: z.enum(['AnimationNodeStateMachine', 'AnimationNodeBlendTree'])
        .optional().default('AnimationNodeStateMachine').describe('树类型'),
      name: z.string().optional().describe('节点名'),
    }),
    category: 'animation_tree',
  },
  {
    name: 'get_animation_tree_structure',
    description: '获取AnimationTree结构',
    inputSchema: z.object({
      node_path: z.string().describe('AnimationTree节点路径'),
    }),
    category: 'animation_tree',
  },
  {
    name: 'set_tree_parameter',
    description: '设置AnimationTree参数',
    inputSchema: z.object({
      node_path: z.string().describe('AnimationTree节点路径'),
      parameter: z.string().describe('参数名'),
      value: z.union([z.string(), z.number(), z.boolean()]).describe('参数值'),
    }),
    category: 'animation_tree',
  },
  {
    name: 'add_state_machine_state',
    description: '添加状态机状态',
    inputSchema: z.object({
      node_path: z.string().describe('AnimationTree节点路径'),
      state_name: z.string().describe('状态名'),
      state_machine_path: z.string().optional().describe('状态机路径(嵌套时使用)'),
      state_type: z.enum(['animation', 'blend_tree', 'state_machine']).optional().default('animation').describe('状态类型'),
      animation: z.string().optional().describe('动画名(animation类型需要)'),
      position_x: z.number().optional().default(0).describe('X位置'),
      position_y: z.number().optional().default(0).describe('Y位置'),
    }),
    category: 'animation_tree',
  },
  {
    name: 'set_blend_tree_node',
    description: '设置BlendTree节点',
    inputSchema: z.object({
      node_path: z.string().describe('AnimationTree节点路径'),
      blend_tree_state: z.string().describe('BlendTree所在状态名'),
      bt_node_name: z.string().describe('BlendTree节点名'),
      bt_node_type: z.enum(['Animation', 'Add2', 'Blend2', 'Add3', 'Blend3', 'TimeScale', 'TimeSeek', 'Transition', 'OneShot', 'Sub2'])
        .describe('BlendTree节点类型'),
      animation: z.string().optional().describe('动画名（Animation类型需要）'),
      position_x: z.number().optional().default(0).describe('X位置'),
      position_y: z.number().optional().default(0).describe('Y位置'),
      connect_to: z.string().optional().describe('连接目标节点'),
      connect_port: z.number().int().optional().default(0).describe('连接端口'),
    }),
    category: 'animation_tree',
  },
];