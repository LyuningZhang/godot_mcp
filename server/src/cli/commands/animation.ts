import { Command } from 'commander';
import { getClient, formatOutput } from '../index.js';

/**
 * Animation command group
 */
export function createAnimationCommands(): Command {
  const animation = new Command('animation')
    .description('Animation management commands');

  animation
    .command('list <node>')
    .description('List animations on AnimationPlayer')
    .action(async (node: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('list_animations', { node_path: node });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  animation
    .command('create <node> <name>')
    .description('Create new animation')
    .option('--length <n>', 'Animation length', '1.0')
    .option('--loop <n>', 'Loop mode', '0')
    .action(async (node: string, name: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('create_animation', {
        node_path: node,
        name,
        length: parseFloat(options.length || '1.0'),
        loop_mode: parseInt(options.loop || '0'),
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  animation
    .command('track <node> <anim> <path>')
    .description('Add animation track')
    .option('--type <type>', 'Track type', 'value')
    .action(async (node: string, anim: string, trackPath: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('add_animation_track', {
        node_path: node,
        animation: anim,
        track_path: trackPath,
        track_type: options.type,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  animation
    .command('keyframe <node> <anim>')
    .description('Set animation keyframe')
    .option('--track <n>', 'Track index', '0')
    .option('--time <n>', 'Keyframe time', '0')
    .option('--value <value>', 'Keyframe value')
    .option('--easing <n>', 'Easing value', '1.0')
    .action(async (node: string, anim: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('set_animation_keyframe', {
        node_path: node,
        animation: anim,
        track_index: parseInt(options.track || '0'),
        time: parseFloat(options.time || '0'),
        value: options.value,
        easing: parseFloat(options.easing || '1.0'),
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  animation
    .command('info <node> <anim>')
    .description('Get animation details')
    .action(async (node: string, anim: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('get_animation_info', {
        node_path: node,
        animation: anim,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  animation
    .command('remove <node> <name>')
    .description('Remove animation')
    .action(async (node: string, name: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('remove_animation', {
        node_path: node,
        name,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  return animation;
}