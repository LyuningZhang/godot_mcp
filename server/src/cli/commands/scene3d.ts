import { Command } from 'commander';
import { getClient, formatOutput } from '../index.js';

/**
 * 3D Scene command group
 */
export function createScene3dCommands(): Command {
  const scene3d = new Command('scene3d')
    .description('3D scene construction commands');

  scene3d
    .command('mesh <type>')
    .description('Add mesh instance')
    .option('--parent <path>', 'Parent path', '.')
    .option('--name <name>', 'Node name')
    .option('--path <path>', 'Custom mesh path (.glb/.gltf)')
    .action(async (type: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('add_mesh_instance', {
        parent_path: options.parent || '.',
        mesh_type: type,
        name: options.name,
        mesh_path: options.path,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  scene3d
    .command('camera <path>')
    .description('Configure camera')
    .option('--position <pos>', 'Position')
    .option('--rotation <rot>', 'Rotation')
    .option('--fov <n>', 'FOV')
    .option('--spring', 'Add SpringArm3D')
    .action(async (path: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('setup_camera_3d', {
        node_path: path,
        position: options.position,
        rotation: options.rotation,
        fov: options.fov ? parseFloat(options.fov) : undefined,
        spring_arm: options.spring,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  scene3d
    .command('light <type>')
    .description('Add light')
    .option('--parent <path>', 'Parent path', '.')
    .option('--color <color>', 'Light color')
    .option('--intensity <n>', 'Intensity')
    .option('--position <pos>', 'Position')
    .action(async (type: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('setup_lighting', {
        parent_path: options.parent || '.',
        type,
        color: options.color,
        intensity: options.intensity ? parseFloat(options.intensity) : undefined,
        position: options.position,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  scene3d
    .command('environment <path>')
    .description('Configure environment')
    .option('--sky', 'Enable sky')
    .option('--ambient <color>', 'Ambient color')
    .option('--fog', 'Enable fog')
    .action(async (path: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('setup_environment', {
        node_path: path,
        sky: options.sky,
        ambient_color: options.ambient,
        fog: options.fog,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  scene3d
    .command('gridmap <path>')
    .description('Add GridMap')
    .option('--parent <path>', 'Parent path', '.')
    .option('--library <path>', 'MeshLibrary path')
    .action(async (path: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('add_gridmap', {
        parent_path: options.parent || '.',
        mesh_library_path: options.library,
        name: path,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  scene3d
    .command('material <path>')
    .description('Set material properties')
    .option('--albedo <color>', 'Albedo color')
    .option('--metallic <n>', 'Metallic')
    .option('--roughness <n>', 'Roughness')
    .option('--emission <color>', 'Emission color')
    .action(async (path: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('set_material_3d', {
        node_path: path,
        albedo_color: options.albedo,
        metallic: options.metallic ? parseFloat(options.metallic) : undefined,
        roughness: options.roughness ? parseFloat(options.roughness) : undefined,
        emission: options.emission,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  return scene3d;
}