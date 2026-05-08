import { Command } from 'commander';
import { getClient, formatOutput } from '../index.js';

/**
 * Node command group
 */
export function createNodeCommands(): Command {
  const node = new Command('node')
    .description('Node operations commands');

  node
    .command('add <type>')
    .description('Add a new node')
    .option('--parent <path>', 'Parent node path', '.')
    .option('--name <name>', 'Node name')
    .option('--prop <props...>', 'Properties (key=value format)')
    .action(async (type: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);

      // Parse properties
      let properties: Record<string, unknown> = {};
      if (options.prop) {
        for (const prop of options.prop) {
          const [key, value] = prop.split('=');
          if (key && value) {
            properties[key] = value;
          }
        }
      }

      const result = await client.call('add_node', {
        type,
        parent_path: options.parent,
        name: options.name,
        properties,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  node
    .command('delete <path>')
    .description('Delete a node')
    .action(async (path: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('delete_node', { node_path: path });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  node
    .command('rename <path> <name>')
    .description('Rename a node')
    .action(async (path: string, name: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('rename_node', {
        node_path: path,
        new_name: name,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  node
    .command('duplicate <path>')
    .description('Duplicate a node')
    .option('--name <name>', 'New node name')
    .action(async (path: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('duplicate_node', {
        node_path: path,
        name: options.name,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  node
    .command('move <path> <parent>')
    .description('Move node to new parent')
    .action(async (path: string, parent: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('move_node', {
        node_path: path,
        new_parent_path: parent,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  node
    .command('props <path>')
    .description('Get node properties')
    .option('--category <cat>', 'Property category filter')
    .action(async (path: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('get_node_properties', {
        node_path: path,
        category: options.category,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  node
    .command('set <path> <property> <value>')
    .description('Set node property')
    .action(async (path: string, property: string, value: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('update_property', {
        node_path: path,
        property,
        value,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  return node;
}