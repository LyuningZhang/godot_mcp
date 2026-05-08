import { Command } from 'commander';
import { getClient, formatOutput } from '../index.js';

/**
 * TileMap command group
 */
export function createTilemapCommands(): Command {
  const tilemap = new Command('tilemap')
    .description('TileMap operations commands');

  tilemap
    .command('set <node> <coords>')
    .description('Set a single tile cell')
    .option('--source <n>', 'Tile source ID', '0')
    .option('--atlas <coords>', 'Atlas coordinates')
    .action(async (node: string, coords: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('tilemap_set_cell', {
        node_path: node,
        coords,
        source_id: parseInt(options.source || '0'),
        atlas_coords: options.atlas,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  tilemap
    .command('fill <node> <start> <end>')
    .description('Fill rectangular region')
    .option('--source <n>', 'Tile source ID', '0')
    .option('--atlas <coords>', 'Atlas coordinates')
    .action(async (node: string, start: string, end: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('tilemap_fill_rect', {
        node_path: node,
        start,
        end,
        source_id: parseInt(options.source || '0'),
        atlas_coords: options.atlas,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  tilemap
    .command('get <node> <coords>')
    .description('Get tile cell data')
    .action(async (node: string, coords: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('tilemap_get_cell', {
        node_path: node,
        coords,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  tilemap
    .command('clear <node>')
    .description('Clear all tiles')
    .action(async (node: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('tilemap_clear', { node_path: node });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  tilemap
    .command('info <node>')
    .description('Get TileMap info')
    .action(async (node: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('tilemap_get_info', { node_path: node });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  tilemap
    .command('used <node>')
    .description('Get used cells')
    .action(async (node: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('tilemap_get_used_cells', { node_path: node });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  return tilemap;
}