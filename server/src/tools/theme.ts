import { z } from 'zod';

/**
 * Theme & UI Tools (6 tools)
 */
export const themeTools = [
  {
    name: 'create_theme',
    description: '创建Theme资源文件',
    inputSchema: z.object({
      path: z.string().describe('保存路径'),
      name: z.string().optional().describe('主题名称'),
    }),
    category: 'theme',
  },
  {
    name: 'set_theme_color',
    description: '设置主题颜色覆盖',
    inputSchema: z.object({
      node_path: z.string().describe('Control节点路径'),
      name: z.string().describe('颜色名'),
      color: z.string().describe('颜色值，如 Color(1,0,0) 或 #ff0000'),
      theme_type: z.string().optional().describe('类型名'),
    }),
    category: 'theme',
  },
  {
    name: 'set_theme_constant',
    description: '设置主题常量覆盖',
    inputSchema: z.object({
      node_path: z.string().describe('Control节点路径'),
      name: z.string().describe('常量名'),
      value: z.number().int().describe('常量值'),
    }),
    category: 'theme',
  },
  {
    name: 'set_theme_font_size',
    description: '设置主题字体大小覆盖',
    inputSchema: z.object({
      node_path: z.string().describe('Control节点路径'),
      name: z.string().describe('字体大小名'),
      size: z.number().int().optional().default(16).describe('字体大小值'),
      value: z.number().int().optional().describe('字体大小值(备用)'),
    }),
    category: 'theme',
  },
  {
    name: 'set_theme_stylebox',
    description: '设置主题StyleBox覆盖',
    inputSchema: z.object({
      node_path: z.string().describe('Control节点路径'),
      name: z.string().describe('StyleBox名'),
      bg_color: z.string().describe('背景颜色'),
      border_width: z.number().int().optional().default(0).describe('边框宽度'),
      corner_radius: z.number().int().optional().default(0).describe('圆角半径'),
      padding: z.number().int().optional().default(0).describe('内边距'),
    }),
    category: 'theme',
  },
  {
    name: 'setup_control',
    description: '配置Control节点的锚点、尺寸标志等',
    inputSchema: z.object({
      node_path: z.string().describe('Control节点路径'),
      anchor_preset: z.enum([
        'top_left', 'top_right', 'bottom_left', 'bottom_right',
        'center_left', 'center_top', 'center_right', 'center_bottom',
        'center', 'left_wide', 'top_wide', 'right_wide', 'bottom_wide',
        'vcenter_wide', 'hcenter_wide', 'full_rect',
      ]).optional().describe('锚点预设'),
      min_size: z.string().optional().describe('最小尺寸，如 Vector2(100, 50)'),
      size_flags_h: z.enum(['fill', 'expand', 'fill_expand', 'shrink_center', 'shrink_end'])
        .optional().describe('水平尺寸标志'),
      size_flags_v: z.enum(['fill', 'expand', 'fill_expand', 'shrink_center', 'shrink_end'])
        .optional().describe('垂直尺寸标志'),
      separation: z.number().int().optional().describe('容器分隔间距'),
      grow_h: z.enum(['begin', 'end', 'both']).optional().describe('水平增长方向'),
      grow_v: z.enum(['begin', 'end', 'both']).optional().describe('垂直增长方向'),
    }),
    category: 'theme',
  },
  {
    name: 'get_theme_info',
    description: '获取主题覆盖信息',
    inputSchema: z.object({
      node_path: z.string().describe('Control节点路径'),
    }),
    category: 'theme',
  },
];