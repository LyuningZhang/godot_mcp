import { Command } from 'commander';
import { getClient, formatOutput } from '../index.js';

/**
 * Scene command group
 */
export function createSceneCommands(): Command {
  const scene = new Command('scene')
    .description('Scene management commands');

  scene
    .command('tree')
    .description('Get current scene tree')
    .option('--max-depth <n>', 'Maximum depth', '-1')
    .action(async (options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('get_scene_tree', {
        max_depth: parseInt(options.maxDepth || '-1'),
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  scene
    .command('create <path>')
    .description('Create new scene')
    .option('--type <type>', 'Root node type', 'Node2D')
    .option('--name <name>', 'Root node name')
    .action(async (path: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('create_scene', {
        path,
        root_type: options.type,
        root_name: options.name,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  scene
    .command('open <path>')
    .description('Open scene in editor')
    .action(async (path: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('open_scene', { path });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  scene
    .command('save [path]')
    .description('Save current scene')
    .action(async (path: string | undefined, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('save_scene', { path });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  scene
    .command('play')
    .description('Play scene (run game)')
    .option('--mode <mode>', 'Play mode: main, current, or path', 'main')
    .action(async (options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('play_scene', { mode: options.mode });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  scene
    .command('stop')
    .description('Stop running scene')
    .action(async (_options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('stop_scene');
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  return scene;
}