import { Command } from 'commander';
import { getClient, formatOutput } from '../index.js';

/**
 * Audio command group
 */
export function createAudioCommands(): Command {
  const audio = new Command('audio')
    .description('Audio system commands');

  audio
    .command('player <type>')
    .description('Add audio player')
    .option('--parent <path>', 'Parent path', '.')
    .option('--name <name>', 'Node name')
    .option('--stream <path>', 'Audio stream path')
    .action(async (type: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('add_audio_player', {
        parent_path: options.parent || '.',
        type,
        name: options.name,
        stream_path: options.stream,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  audio
    .command('bus-add <name>')
    .description('Add audio bus')
    .option('--parent <name>', 'Parent bus', 'Master')
    .action(async (name: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('add_audio_bus', {
        name,
        parent_bus: options.parent || 'Master',
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  audio
    .command('bus-effect <bus>')
    .description('Add audio bus effect')
    .option('--effect <type>', 'Effect type')
    .action(async (bus: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('add_audio_bus_effect', {
        bus_name: bus,
        effect_type: options.effect,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  audio
    .command('bus-set <bus>')
    .description('Set audio bus properties')
    .option('--volume <n>', 'Volume (dB)')
    .option('--solo', 'Solo')
    .option('--mute', 'Mute')
    .action(async (bus: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('set_audio_bus', {
        bus_name: bus,
        volume_db: options.volume ? parseFloat(options.volume) : undefined,
        solo: options.solo,
        mute: options.mute,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  audio
    .command('layout')
    .description('Get audio bus layout')
    .action(async (_options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('get_audio_bus_layout');
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  audio
    .command('info <path>')
    .description('Get audio node info')
    .action(async (path: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('get_audio_info', { node_path: path });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  return audio;
}