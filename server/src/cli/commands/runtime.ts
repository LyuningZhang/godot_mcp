import { Command } from 'commander';
import { getClient, formatOutput } from '../index.js';

/**
 * Runtime command group
 */
export function createRuntimeCommands(): Command {
  const runtime = new Command('runtime')
    .description('Runtime inspection commands');

  runtime
    .command('tree')
    .description('Get running game scene tree')
    .option('--max-depth <n>', 'Maximum depth')
    .option('--script <path>', 'Script filter')
    .option('--type <type>', 'Type filter')
    .action(async (options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('get_game_scene_tree', {
        max_depth: options.maxDepth ? parseInt(options.maxDepth) : undefined,
        script_filter: options.script,
        type_filter: options.type,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  runtime
    .command('props <path>')
    .description('Get game node properties')
    .option('--properties <props...>', 'Properties to fetch')
    .action(async (path: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('get_game_node_properties', {
        node_path: path,
        properties: options.properties,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  runtime
    .command('set <path> <property> <value>')
    .description('Set game node property')
    .action(async (path: string, property: string, value: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('set_game_node_property', {
        node_path: path,
        property,
        value,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  runtime
    .command('exec <code>')
    .description('Execute code in running game')
    .action(async (code: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('execute_game_script', { code });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  runtime
    .command('screenshot')
    .description('Capture game screenshot')
    .option('--save <path>', 'Save path')
    .action(async (options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('get_game_screenshot', {
        save_path: options.save,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  return runtime;
}