import { z } from 'zod';

/**
 * Input Simulation Tools (7 tools)
 * Based on addons/godot_mcp/commands/input_commands.gd
 */
export const inputTools = [
  {
    name: 'simulate_key',
    description: '模拟键盘按键',
    inputSchema: z.object({
      keycode: z.string().describe('按键代码，如 KEY_SPACE, KEY_W'),
      pressed: z.boolean().optional().describe('是否按下'),
      shift: z.boolean().optional().describe('Shift修饰键'),
      ctrl: z.boolean().optional().describe('Ctrl修饰键'),
      alt: z.boolean().optional().describe('Alt修饰键'),
    }),
    category: 'input',
  },
  {
    name: 'simulate_mouse_click',
    description: '模拟鼠标点击',
    inputSchema: z.object({
      button: z.number().int().optional().describe('鼠标按钮: 1=左键, 2=右键, 4=中键'),
      pressed: z.boolean().optional().describe('是否按下'),
      double_click: z.boolean().optional().describe('是否双击'),
      auto_release: z.boolean().optional().describe('自动释放'),
      x: z.number().optional().describe('X坐标'),
      y: z.number().optional().describe('Y坐标'),
    }),
    category: 'input',
  },
  {
    name: 'simulate_mouse_move',
    description: '模拟鼠标移动',
    inputSchema: z.object({
      x: z.number().optional().describe('目标X坐标'),
      y: z.number().optional().describe('目标Y坐标'),
      relative_x: z.number().optional().describe('相对移动X'),
      relative_y: z.number().optional().describe('相对移动Y'),
      button_mask: z.number().int().optional().describe('按住的鼠标按钮'),
      unhandled: z.boolean().optional().describe('绕过GUI层'),
    }),
    category: 'input',
  },
  {
    name: 'simulate_action',
    description: '模拟InputMap动作',
    inputSchema: z.object({
      action: z.string().describe('动作名，如 ui_up, jump'),
      pressed: z.boolean().optional().describe('是否按下'),
      strength: z.number().optional().describe('动作强度'),
    }),
    category: 'input',
  },
  {
    name: 'simulate_sequence',
    description: '模拟输入事件序列',
    inputSchema: z.object({
      events: z.array(z.record(z.unknown())).describe('事件列表'),
      frame_delay: z.number().int().optional().describe('帧延迟'),
    }),
    category: 'input',
  },
  {
    name: 'get_input_actions',
    description: '获取所有InputMap动作列表',
    inputSchema: z.object({
      filter: z.string().optional().describe('过滤字符串'),
      include_builtin: z.boolean().optional().describe('包含内置UI动作'),
    }),
    category: 'input',
  },
  {
    name: 'set_input_action',
    description: '创建或修改InputMap动作',
    inputSchema: z.object({
      action: z.string().describe('动作名'),
      deadzone: z.number().optional().describe('死区'),
      events: z.array(z.record(z.unknown())).describe('事件列表'),
    }),
    category: 'input',
  },
  {
    name: 'remove_input_action',
    description: '移除InputMap动作',
    inputSchema: z.object({
      action: z.string().describe('动作名'),
    }),
    category: 'input',
  },
];