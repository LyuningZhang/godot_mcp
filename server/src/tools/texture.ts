import { z } from 'zod';

/**
 * Texture Tools (3 tools)
 * - import_texture: Import image files as texture resources
 * - create_texture_atlas: Create AtlasTexture sub-regions from large textures
 * - configure_sprite_frames: Configure SpriteFrames from sprite sheets for 2D animation
 */
export const textureTools = [
  {
    name: 'import_texture',
    description: '将图片文件导入为纹理资源（支持 png/jpg/webp/svg）',
    inputSchema: z.object({
      source_path: z.string().describe('要导入的图片文件绝对路径'),
      target_path: z.string().optional().describe('输出目录，默认 res://assets/textures/'),
      compress: z.boolean().optional().default(true).describe('是否启用纹理压缩'),
      mipmaps: z.boolean().optional().default(true).describe('是否生成 mipmap'),
      filter: z.boolean().optional().default(true).describe('是否启用纹理过滤'),
      repeat: z.boolean().optional().default(false).describe('是否启用重复（用于 TileMap）'),
    }),
    category: 'texture',
  },
  {
    name: 'create_texture_atlas',
    description: '从大纹理创建 AtlasTexture 子区域',
    inputSchema: z.object({
      source: z.string().describe('源纹理 res:// 路径'),
      region_x: z.number().int().optional().default(0).describe('起始 X 像素'),
      region_y: z.number().int().optional().default(0).describe('起始 Y 像素'),
      region_w: z.number().int().describe('宽度（像素）'),
      region_h: z.number().int().describe('高度（像素）'),
      output_path: z.string().describe('输出 .tres 路径'),
      filter_clip: z.boolean().optional().default(true).describe('裁剪边缘避免渗色'),
    }),
    category: 'texture',
  },
  {
    name: 'configure_sprite_frames',
    description: '配置 SpriteFrames 资源（用于 AnimatedSprite2D），从精灵表自动切分帧',
    inputSchema: z.object({
      texture_path: z.string().describe('源纹理 res:// 路径'),
      output_path: z.string().describe('输出 .tres 路径'),
      grid_width: z.number().int().describe('每帧宽度（像素）'),
      grid_height: z.number().int().describe('每帧高度（像素）'),
      animations: z.array(z.object({
        name: z.string().describe('动画名（如 idle/run/jump）'),
        row: z.number().int().optional().default(0).describe('源纹理中的行（0-indexed）'),
        start_col: z.number().int().optional().default(0).describe('起始列'),
        end_col: z.number().int().optional().default(-1).describe('结束列（-1=到行末）'),
        fps: z.number().optional().default(10).describe('帧率'),
        loop: z.boolean().optional().default(true).describe('是否循环'),
      })).describe('动画定义列表'),
    }),
    category: 'texture',
  },
];
