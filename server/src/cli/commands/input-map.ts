import { Command } from 'commander';
import { getClient, formatOutput } from '../index.js';

/**
 * Input Map command group
 */
export function createInputMapCommands(): Command {
  const inputMap = new Command('inputmap')
    .description('InputMap configuration commands');

  inputMap
    .command('list')
    .description('List all input actions')
    .action(async (_options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('get_input_actions');
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  inputMap
    .command('set <action>')
    .description('Create or modify input action')
    .option('--key <keycode>', 'Key code')
    .option('--physical <keycode>', 'Physical key code')
    .option('--deadzone <n>', 'Deadzone')
    .action(async (action: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('set_input_action', {
        action,
        keycode: options.key,
        physical_keycode: options.physical,
        deadzone: options.deadzone ? parseFloat(options.deadzone) : undefined,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  return inputMap;
}