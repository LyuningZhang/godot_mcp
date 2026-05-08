import { z } from 'zod';

/**
 * Testing & QA Tools (6 tools)
 */
export const testTools = [
  {
    name: 'run_test_scenario',
    description: '运行自动化测试场景',
    inputSchema: z.object({
      steps: z.array(z.object({
        action: z.string().describe('动作类型'),
        params: z.record(z.unknown()).optional().describe('动作参数'),
        expected: z.record(z.unknown()).optional().describe('期望结果'),
      })).describe('测试步骤'),
      scene_path: z.string().optional().describe('测试场景路径'),
    }),
    category: 'test',
  },
  {
    name: 'assert_node_state',
    description: '断言节点属性值',
    inputSchema: z.object({
      node_path: z.string().describe('节点路径'),
      property: z.string().describe('属性名'),
      expected: z.union([z.string(), z.number(), z.boolean()]).describe('期望值'),
      operator: z.enum(['eq', 'neq', 'gt', 'lt', 'gte', 'lte', 'contains', 'type_is'])
        .optional().default('eq').describe('比较操作符'),
    }),
    category: 'test',
  },
  {
    name: 'assert_screen_text',
    description: '断言屏幕显示文本',
    inputSchema: z.object({
      text: z.string().describe('期望文本'),
      partial: z.boolean().optional().default(true).describe('部分匹配'),
      case_sensitive: z.boolean().optional().default(false).describe('大小写敏感'),
    }),
    category: 'test',
  },
  {
    name: 'compare_screenshots',
    description: '对比两张截图',
    inputSchema: z.object({
      image_a: z.string().describe('图片A路径'),
      image_b: z.string().describe('图片B路径'),
      threshold: z.number().int().optional().default(10).describe('差异阈值'),
    }),
    category: 'test',
  },
  {
    name: 'run_stress_test',
    description: '运行性能压力测试',
    inputSchema: z.object({
      duration: z.number().optional().default(10).describe('测试时长秒数'),
      actions: z.array(z.string()).optional().describe('随机动作类型'),
    }),
    category: 'test',
  },
  {
    name: 'get_test_report',
    description: '获取测试结果报告',
    inputSchema: z.object({
      clear: z.boolean().optional().default(false).describe('清除报告'),
    }),
    category: 'test',
  },
];