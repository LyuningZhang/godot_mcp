import { z } from 'zod';

/**
 * Shader Tools (6 tools)
 */
export const shaderTools = [
  {
    name: 'create_shader',
    description: '创建着色器文件',
    inputSchema: z.object({
      path: z.string().describe('保存路径'),
      content: z.string().optional().describe('着色器代码'),
      shader_type: z.enum(['canvas_item', 'spatial', 'particles']).optional().default('canvas_item')
        .describe('着色器类型'),
    }),
    category: 'shader',
  },
  {
    name: 'read_shader',
    description: '读取着色器文件',
    inputSchema: z.object({
      path: z.string().describe('着色器路径'),
    }),
    category: 'shader',
  },
  {
    name: 'edit_shader',
    description: '编辑着色器',
    inputSchema: z.object({
      path: z.string().describe('着色器路径'),
      replacements: z.array(z.object({
        search: z.string(),
        replace: z.string(),
      })).optional().describe('替换列表'),
      content: z.string().optional().describe('完整替换内容'),
    }),
    category: 'shader',
  },
  {
    name: 'assign_shader_material',
    description: '为节点分配ShaderMaterial',
    inputSchema: z.object({
      node_path: z.string().describe('节点路径'),
      shader_path: z.string().describe('着色器路径'),
    }),
    category: 'shader',
  },
  {
    name: 'set_shader_param',
    description: '设置着色器参数',
    inputSchema: z.object({
      node_path: z.string().describe('节点路径'),
      param: z.string().describe('参数名'),
      value: z.union([z.string(), z.number()]).describe('参数值'),
    }),
    category: 'shader',
  },
  {
    name: 'get_shader_params',
    description: '获取着色器参数列表',
    inputSchema: z.object({
      node_path: z.string().describe('节点路径'),
    }),
    category: 'shader',
  },
];