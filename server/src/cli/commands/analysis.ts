import { Command } from 'commander';
import { getClient, formatOutput } from '../index.js';

/**
 * Analysis command group
 */
export function createAnalysisCommands(): Command {
  const analysis = new Command('analysis')
    .description('Code and scene analysis commands');

  analysis
    .command('complexity <path>')
    .description('Analyze scene complexity')
    .action(async (path: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('analyze_scene_complexity', { path });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  analysis
    .command('signals')
    .description('Analyze signal flow')
    .action(async (_options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('analyze_signal_flow');
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  analysis
    .command('unused')
    .description('Find unused resources')
    .option('--path <path>', 'Search path', 'res://')
    .option('--addons', 'Include addons')
    .action(async (options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('find_unused_resources', {
        path: options.path || 'res://',
        include_addons: options.addons,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  analysis
    .command('circular')
    .description('Detect circular dependencies')
    .action(async (_options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('detect_circular_dependencies');
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  analysis
    .command('stats')
    .description('Get project statistics')
    .action(async (_options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('get_project_statistics');
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  return analysis;
}