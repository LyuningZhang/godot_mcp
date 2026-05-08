import { Command } from 'commander';
import { getClient, formatOutput } from '../index.js';

/**
 * Batch command group
 */
export function createBatchCommands(): Command {
  const batch = new Command('batch')
    .description('Batch operations and refactoring commands');

  batch
    .command('find-type <type>')
    .description('Find all nodes of type')
    .option('--no-recursive', 'Disable recursive search')
    .action(async (type: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('find_nodes_by_type', {
        type,
        recursive: !options.noRecursive,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  batch
    .command('signals')
    .description('Find signal connections')
    .option('--signal <name>', 'Signal name filter')
    .option('--node <path>', 'Node path filter')
    .action(async (options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('find_signal_connections', {
        signal_name: options.signal,
        node_path: options.node,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  batch
    .command('set-type <type> <property> <value>')
    .description('Set property on all nodes of type')
    .action(async (type: string, property: string, value: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('batch_set_property', {
        type,
        property,
        value,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  batch
    .command('add-nodes')
    .description('Add multiple nodes (JSON input)')
    .action(async (_options: any, _command: Command) => {
      // This requires JSON input, show help
      console.log('Usage: Provide nodes as JSON via stdin or use node add for single nodes');
    });

  batch
    .command('refs <pattern>')
    .description('Find node references in files')
    .action(async (pattern: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('find_node_references', { pattern });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  batch
    .command('deps <path>')
    .description('Get scene dependencies')
    .action(async (path: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('get_scene_dependencies', { path });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  batch
    .command('cross-set <type> <property> <value>')
    .description('Set property across all scenes')
    .option('--filter <path>', 'Path filter')
    .option('--no-exclude-addons', 'Include addons')
    .action(async (type: string, property: string, value: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('cross_scene_set_property', {
        type,
        property,
        value,
        path_filter: options.filter,
        exclude_addons: !options.noExcludeAddons,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  batch
    .command('script-refs <path>')
    .description('Find script/resource references')
    .action(async (path: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('find_script_references', { path });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  return batch;
}