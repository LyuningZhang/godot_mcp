import { Command } from 'commander';
import { getClient, formatOutput } from '../index.js';

/**
 * Physics command group
 */
export function createPhysicsCommands(): Command {
  const physics = new Command('physics')
    .description('Physics setup commands');

  physics
    .command('body <path>')
    .description('Configure physics body')
    .option('--mass <n>', 'Mass')
    .option('--friction <n>', 'Friction')
    .option('--bounce <n>', 'Bounce')
    .option('--gravity <n>', 'Gravity scale')
    .action(async (path: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('setup_physics_body', {
        node_path: path,
        mass: options.mass ? parseFloat(options.mass) : undefined,
        friction: options.friction ? parseFloat(options.friction) : undefined,
        bounce: options.bounce ? parseFloat(options.bounce) : undefined,
        gravity_scale: options.gravity ? parseFloat(options.gravity) : undefined,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  physics
    .command('collision <path>')
    .description('Add collision shape')
    .option('--shape <type>', 'Shape type: rectangle, circle, sphere, box', 'rectangle')
    .option('--size <size>', 'Size')
    .option('--radius <n>', 'Radius')
    .action(async (path: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('setup_collision', {
        node_path: path,
        shape_type: options.shape || 'rectangle',
        size: options.size,
        radius: options.radius ? parseFloat(options.radius) : undefined,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  physics
    .command('layers <path>')
    .description('Set physics layers')
    .option('--layer <n>', 'Collision layer')
    .option('--mask <n>', 'Collision mask')
    .action(async (path: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('set_physics_layers', {
        node_path: path,
        collision_layer: options.layer ? parseInt(options.layer) : undefined,
        collision_mask: options.mask ? parseInt(options.mask) : undefined,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  physics
    .command('layer-info <path>')
    .description('Get physics layer info')
    .action(async (path: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('get_physics_layers', { node_path: path });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  physics
    .command('collision-info <path>')
    .description('Get collision shape info')
    .action(async (path: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('get_collision_info', { node_path: path });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  physics
    .command('raycast <path>')
    .description('Add raycast node')
    .option('--type <type>', 'RayCast2D or RayCast3D', 'RayCast2D')
    .option('--target <pos>', 'Target position')
    .option('--name <name>', 'Node name')
    .action(async (path: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('add_raycast', {
        node_path: path,
        type: options.type || 'RayCast2D',
        target_position: options.target,
        name: options.name,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  return physics;
}