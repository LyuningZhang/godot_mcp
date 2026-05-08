import { Command } from 'commander';
import { getClient, formatOutput } from '../index.js';

/**
 * Script command group
 */
export function createScriptCommands(): Command {
  const script = new Command('script')
    .description('Script management commands');

  script
    .command('list')
    .description('List all scripts')
    .option('--path <path>', 'Search path', 'res://')
    .option('--no-recursive', 'Disable recursive search')
    .action(async (options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('list_scripts', {
        path: options.path,
        recursive: !options.noRecursive,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  script
    .command('read <path>')
    .description('Read script content')
    .action(async (path: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('read_script', { path });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  script
    .command('create <path>')
    .description('Create new script')
    .option('--extends <class>', 'Base class', 'Node')
    .option('--class-name <name>', 'Class name')
    .option('--content <code>', 'Script content')
    .action(async (path: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('create_script', {
        path,
        extends: options.extends,
        class_name: options.className,
        content: options.content,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  script
    .command('attach <node> <script>')
    .description('Attach script to node')
    .action(async (node: string, scriptPath: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('attach_script', {
        node_path: node,
        script_path: scriptPath,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  script
    .command('validate <path>')
    .description('Validate script syntax')
    .action(async (path: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('validate_script', { path });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  return script;
}