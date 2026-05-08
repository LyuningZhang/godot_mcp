import { Command } from 'commander';
import { getClient, formatOutput } from '../index.js';

/**
 * Shader command group
 */
export function createShaderCommands(): Command {
  const shader = new Command('shader')
    .description('Shader management commands');

  shader
    .command('create <path>')
    .description('Create new shader')
    .option('--type <type>', 'Shader type: canvas_item, spatial, particles', 'canvas_item')
    .option('--content <code>', 'Shader content')
    .action(async (path: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('create_shader', {
        path,
        shader_type: options.type || 'canvas_item',
        content: options.content,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  shader
    .command('read <path>')
    .description('Read shader content')
    .action(async (path: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('read_shader', { path });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  shader
    .command('assign <node> <shader>')
    .description('Assign shader to node')
    .action(async (node: string, shaderPath: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('assign_shader_material', {
        node_path: node,
        shader_path: shaderPath,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  shader
    .command('param <node> <name> <value>')
    .description('Set shader parameter')
    .action(async (node: string, name: string, value: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('set_shader_param', {
        node_path: node,
        param: name,
        value,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  shader
    .command('params <node>')
    .description('Get shader parameters')
    .action(async (node: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('get_shader_params', { node_path: node });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  return shader;
}