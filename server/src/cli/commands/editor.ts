import { Command } from 'commander';
import { getClient, formatOutput } from '../index.js';

/**
 * Editor command group
 */
export function createEditorCommands(): Command {
  const editor = new Command('editor')
    .description('Editor control commands');

  editor
    .command('errors')
    .description('Get editor errors')
    .option('--max <n>', 'Maximum lines', '50')
    .action(async (options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('get_editor_errors', {
        max_lines: parseInt(options.max || '50'),
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  editor
    .command('screenshot')
    .description('Capture editor screenshot')
    .option('--save <path>', 'Save path')
    .action(async (options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('get_editor_screenshot', {
        save_path: options.save,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  editor
    .command('reload')
    .description('Reload MCP plugin')
    .action(async (_options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('reload_plugin');
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  editor
    .command('exec <code>')
    .description('Execute GDScript code in editor')
    .action(async (code: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('execute_editor_script', { code });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  return editor;
}