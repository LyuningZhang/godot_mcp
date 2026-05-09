import { z } from 'zod';

export const importAssetTools = [
  {
    name: 'configure_importer',
    description: '配置指定文件的导入选项（修改 .import 文件）',
    inputSchema: z.object({
      file_path: z.string().describe('要配置的文件路径（如 res://assets/model.glb）'),
      importer: z.string().optional().describe('导入器类型（如 texture, scene, audio）'),
      options: z.record(z.union([z.string(), z.number(), z.boolean()])).describe('导入选项键值对'),
    }),
    category: 'import',
  },
  {
    name: 'reimport_asset',
    description: '重新导入指定资产文件',
    inputSchema: z.object({
      file_path: z.string().describe('要重新导入的文件路径'),
    }),
    category: 'import',
  },
  {
    name: 'import_3d_scene',
    description: '导入 GLTF/GLB 3D 场景文件到项目中',
    inputSchema: z.object({
      source_path: z.string().describe('GLTF/GLB 文件绝对路径'),
      target_dir: z.string().optional().default('res://assets/models/').describe('目标目录'),
      generate_physics: z.boolean().optional().default(false).describe('生成碰撞体'),
      generate_lods: z.boolean().optional().default(false).describe('生成 LOD 变体'),
    }),
    category: 'import',
  },
  {
    name: 'reimport_all',
    description: '重新导入项目中所有支持的资产文件（谨慎使用，耗时操作）',
    inputSchema: z.object({
      path: z.string().optional().default('res://').describe('搜索路径'),
    }),
    category: 'import',
  },
];
