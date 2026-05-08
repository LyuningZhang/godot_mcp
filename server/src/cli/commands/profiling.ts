import { Command } from 'commander';
import { getClient, formatOutput } from '../index.js';

/**
 * Profiling command group
 */
export function createProfilingCommands(): Command {
  const profiling = new Command('profiling')
    .description('Performance profiling commands');

  profiling
    .command('monitors')
    .description('Get all performance monitors')
    .action(async (_options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('get_performance_monitors');
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  profiling
    .command('summary')
    .description('Get editor performance summary')
    .action(async (_options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('get_editor_performance');
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  return profiling;
}