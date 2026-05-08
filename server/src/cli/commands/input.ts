import { Command } from 'commander';
import { getClient, formatOutput } from '../index.js';

/**
 * Input command group
 */
export function createInputCommands(): Command {
  const input = new Command('input')
    .description('Input simulation commands');

  input
    .command('key <keycode>')
    .description('Simulate keyboard input')
    .option('--no-press', 'Release instead of press')
    .option('--shift', 'With Shift modifier')
    .option('--ctrl', 'With Ctrl modifier')
    .option('--alt', 'With Alt modifier')
    .action(async (keycode: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('simulate_key', {
        keycode,
        pressed: !options.noPress,
        shift: options.shift,
        ctrl: options.ctrl,
        alt: options.alt,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  input
    .command('click')
    .description('Simulate mouse click')
    .option('--button <n>', 'Mouse button: 1=left, 2=right, 4=middle', '1')
    .option('--x <n>', 'X coordinate')
    .option('--y <n>', 'Y coordinate')
    .option('--double', 'Double click')
    .option('--no-auto-release', 'Do not auto release')
    .action(async (options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('simulate_mouse_click', {
        button: parseInt(options.button || '1'),
        x: options.x ? parseFloat(options.x) : undefined,
        y: options.y ? parseFloat(options.y) : undefined,
        double_click: options.double,
        auto_release: !options.noAutoRelease,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  input
    .command('action <name>')
    .description('Simulate InputMap action')
    .option('--no-press', 'Release instead of press')
    .option('--strength <n>', 'Action strength', '1.0')
    .action(async (name: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('simulate_action', {
        action: name,
        pressed: !options.noPress,
        strength: parseFloat(options.strength || '1.0'),
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  input
    .command('actions')
    .description('List all InputMap actions')
    .action(async (_options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('get_input_actions');
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  return input;
}