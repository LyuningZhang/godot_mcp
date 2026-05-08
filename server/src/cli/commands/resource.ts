import { Command } from 'commander';
import { getClient, formatOutput } from '../index.js';

/**
 * Resource command group
 */
export function createResourceCommands(): Command {
  const resource = new Command('resource')
    .description('Resource management commands');

  resource
    .command('read <path>')
    .description('Read resource file')
    .action(async (path: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('read_resource', { path });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  resource
    .command('create <path>')
    .description('Create new resource')
    .option('--type <type>', 'Resource type', 'Resource')
    .action(async (path: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('create_resource', {
        path,
        type: options.type || 'Resource',
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  resource
    .command('edit <path>')
    .description('Edit resource properties (JSON input)')
    .action(async (_path: string, _options: any, _command: Command) => {
      console.log('Usage: Provide properties as JSON');
    });

  resource
    .command('preview <path>')
    .description('Get resource preview')
    .action(async (path: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('get_resource_preview', { path });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  resource
    .command('autoload-add <name> <path>')
    .description('Add autoload singleton')
    .action(async (name: string, autoloadPath: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('add_autoload', {
        name,
        path: autoloadPath,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  resource
    .command('autoload-remove <name>')
    .description('Remove autoload singleton')
    .action(async (name: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('remove_autoload', { name });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  return resource;
}