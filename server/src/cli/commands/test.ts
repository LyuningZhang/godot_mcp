import { Command } from 'commander';
import { getClient, formatOutput } from '../index.js';

/**
 * Test command group
 */
export function createTestCommands(): Command {
  const test = new Command('test')
    .description('Testing and QA commands');

  test
    .command('run')
    .description('Run test scenario')
    .option('--scene <path>', 'Test scene path')
    .action(async (_options: any, _command: Command) => {
      console.log('Usage: Provide test steps as JSON');
    });

  test
    .command('assert <path> <property> <expected>')
    .description('Assert node property')
    .option('--op <operator>', 'Operator: eq, neq, gt, lt, gte, lte', 'eq')
    .action(async (path: string, property: string, expected: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('assert_node_state', {
        node_path: path,
        property,
        expected,
        operator: options.op || 'eq',
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  test
    .command('assert-text <text>')
    .description('Assert screen text')
    .option('--no-partial', 'Require exact match')
    .option('--case', 'Case sensitive')
    .action(async (text: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('assert_screen_text', {
        text,
        partial: !options.noPartial,
        case_sensitive: options.case,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  test
    .command('compare <img1> <img2>')
    .description('Compare screenshots')
    .option('--threshold <n>', 'Difference threshold', '10')
    .action(async (img1: string, img2: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('compare_screenshots', {
        image_a: img1,
        image_b: img2,
        threshold: parseInt(options.threshold || '10'),
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  test
    .command('stress')
    .description('Run stress test')
    .option('--duration <n>', 'Duration seconds', '10')
    .action(async (options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('run_stress_test', {
        duration: parseFloat(options.duration || '10'),
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  test
    .command('report')
    .description('Get test report')
    .option('--clear', 'Clear report')
    .action(async (options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('get_test_report', { clear: options.clear });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  return test;
}