import { Command } from 'commander';
import { getClient, formatOutput } from '../index.js';

/**
 * Navigation command group
 */
export function createNavigationCommands(): Command {
  const navigation = new Command('navigation')
    .description('Navigation system commands');

  navigation
    .command('region <path>')
    .description('Configure navigation region')
    .option('--mesh <path>', 'Navigation mesh path')
    .action(async (path: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('setup_navigation_region', {
        node_path: path,
        mesh_path: options.mesh,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  navigation
    .command('agent <path>')
    .description('Configure navigation agent')
    .option('--path-dist <n>', 'Path desired distance')
    .option('--target-dist <n>', 'Target desired distance')
    .option('--radius <n>', 'Agent radius')
    .option('--speed <n>', 'Max speed')
    .action(async (path: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('setup_navigation_agent', {
        node_path: path,
        path_desired_distance: options.pathDist ? parseFloat(options.pathDist) : undefined,
        target_desired_distance: options.targetDist ? parseFloat(options.targetDist) : undefined,
        radius: options.radius ? parseFloat(options.radius) : undefined,
        max_speed: options.speed ? parseFloat(options.speed) : undefined,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  navigation
    .command('bake <path>')
    .description('Bake navigation mesh')
    .action(async (path: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('bake_navigation_mesh', { node_path: path });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  navigation
    .command('layers <path>')
    .description('Set navigation layers')
    .option('--layers <n>', 'Navigation layers')
    .action(async (path: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('set_navigation_layers', {
        node_path: path,
        navigation_layers: options.layers ? parseInt(options.layers) : undefined,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  navigation
    .command('info <path>')
    .description('Get navigation info')
    .action(async (path: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('get_navigation_info', { node_path: path });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  return navigation;
}