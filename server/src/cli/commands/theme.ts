import { Command } from 'commander';
import { getClient, formatOutput } from '../index.js';

/**
 * Theme command group
 */
export function createThemeCommands(): Command {
  const theme = new Command('theme')
    .description('Theme and UI styling commands');

  theme
    .command('create <path>')
    .description('Create theme resource')
    .option('--name <name>', 'Theme name')
    .action(async (path: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('create_theme', {
        path,
        name: options.name,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  theme
    .command('color <theme> <name>')
    .description('Set theme color')
    .option('--value <color>', 'Color value', '#ffffff')
    .option('--type <type>', 'Type name')
    .action(async (themePath: string, name: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('set_theme_color', {
        theme_path: themePath,
        name,
        color: options.value || '#ffffff',
        type: options.type,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  theme
    .command('constant <theme> <name>')
    .description('Set theme constant')
    .option('--value <n>', 'Constant value', '0')
    .option('--type <type>', 'Type name')
    .action(async (themePath: string, name: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('set_theme_constant', {
        theme_path: themePath,
        name,
        value: parseInt(options.value || '0'),
        type: options.type,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  theme
    .command('font <theme> <name>')
    .description('Set theme font size')
    .option('--value <n>', 'Font size', '12')
    .option('--type <type>', 'Type name')
    .action(async (themePath: string, name: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('set_theme_font_size', {
        theme_path: themePath,
        name,
        value: parseInt(options.value || '12'),
        type: options.type,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  theme
    .command('stylebox <theme> <name>')
    .description('Set theme StyleBox')
    .option('--bg <color>', 'Background color', '#000000')
    .option('--border <n>', 'Border width', '0')
    .option('--radius <n>', 'Corner radius', '0')
    .option('--type <type>', 'Type name')
    .action(async (themePath: string, name: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('set_theme_stylebox', {
        theme_path: themePath,
        name,
        bg_color: options.bg || '#000000',
        border_width: parseInt(options.border || '0'),
        corner_radius: parseInt(options.radius || '0'),
        type: options.type,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  theme
    .command('info <theme>')
    .description('Get theme info')
    .action(async (themePath: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('get_theme_info', { theme_path: themePath });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  return theme;
}