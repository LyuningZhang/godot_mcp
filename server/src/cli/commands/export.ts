import { Command } from 'commander';
import { getClient, formatOutput } from '../index.js';

/**
 * Export command group
 */
export function createExportCommands(): Command {
  const exportCmd = new Command('export')
    .description('Export project commands');

  exportCmd
    .command('presets')
    .description('List export presets')
    .action(async (_options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('list_export_presets');
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  exportCmd
    .command('build <preset>')
    .description('Export project')
    .option('--path <path>', 'Export path')
    .action(async (preset: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('export_project', {
        preset,
        path: options.path,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  exportCmd
    .command('info')
    .description('Get export info')
    .action(async (_options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('get_export_info');
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  return exportCmd;
}