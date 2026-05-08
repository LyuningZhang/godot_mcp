import { Command } from 'commander';
import { getClient, formatOutput } from '../index.js';

/**
 * Particle command group
 */
export function createParticleCommands(): Command {
  const particle = new Command('particle')
    .description('Particle system commands');

  particle
    .command('create <type>')
    .description('Create particle system')
    .option('--parent <path>', 'Parent path', '.')
    .option('--name <name>', 'Node name')
    .option('--amount <n>', 'Particle amount', '20')
    .action(async (type: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('create_particles', {
        parent_path: options.parent || '.',
        type,
        name: options.name,
        amount: parseInt(options.amount || '20'),
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  particle
    .command('material <path>')
    .description('Configure particle material')
    .option('--shape <type>', 'Emission shape')
    .option('--radius <n>', 'Emission radius')
    .option('--direction <dir>', 'Particle direction')
    .option('--velocity <n>', 'Initial velocity')
    .option('--gravity <g>', 'Gravity')
    .action(async (path: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('set_particle_material', {
        node_path: path,
        emission_shape: options.shape,
        emission_radius: options.radius ? parseFloat(options.radius) : undefined,
        direction: options.direction,
        initial_velocity: options.velocity ? parseFloat(options.velocity) : undefined,
        gravity: options.gravity,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  particle
    .command('gradient <path>')
    .description('Set particle color gradient')
    .action(async (_path: string, _options: any, _command: Command) => {
      console.log('Usage: Provide gradient colors as JSON array');
    });

  particle
    .command('preset <path> <preset>')
    .description('Apply particle preset')
    .action(async (path: string, preset: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('apply_particle_preset', {
        node_path: path,
        preset,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  particle
    .command('info <path>')
    .description('Get particle info')
    .action(async (path: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('get_particle_info', { node_path: path });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  return particle;
}