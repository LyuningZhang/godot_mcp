import { Command } from 'commander';
import { getClient, formatOutput } from '../index.js';

/**
 * AnimationTree command group
 */
export function createAnimationTreeCommands(): Command {
  const animTree = new Command('animtree')
    .description('AnimationTree commands');

  animTree
    .command('create <player>')
    .description('Create AnimationTree')
    .option('--parent <path>', 'Parent path', '.')
    .option('--type <type>', 'Tree type', 'AnimationNodeStateMachine')
    .option('--name <name>', 'Node name')
    .action(async (player: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('create_animation_tree', {
        parent_path: options.parent || '.',
        anim_player_path: player,
        tree_type: options.type || 'AnimationNodeStateMachine',
        name: options.name,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  animTree
    .command('structure <path>')
    .description('Get AnimationTree structure')
    .action(async (path: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('get_animation_tree_structure', { node_path: path });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  animTree
    .command('param <path> <name> <value>')
    .description('Set AnimationTree parameter')
    .action(async (path: string, name: string, value: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('set_tree_parameter', {
        node_path: path,
        parameter: name,
        value,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  animTree
    .command('state-add <path> <name>')
    .description('Add state machine state')
    .option('--anim <name>', 'Animation name')
    .action(async (path: string, name: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('add_state_machine_state', {
        node_path: path,
        state_name: name,
        animation: options.anim,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  animTree
    .command('state-remove <path> <name>')
    .description('Remove state machine state')
    .action(async (path: string, name: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('remove_state_machine_state', {
        node_path: path,
        state_name: name,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  animTree
    .command('transition-add <path> <from> <to>')
    .description('Add state machine transition')
    .option('--condition <cond>', 'Transition condition')
    .action(async (path: string, from: string, to: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('add_state_machine_transition', {
        node_path: path,
        from_state: from,
        to_state: to,
        condition: options.condition,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  animTree
    .command('transition-remove <path> <from> <to>')
    .description('Remove state machine transition')
    .action(async (path: string, from: string, to: string, _options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('remove_state_machine_transition', {
        node_path: path,
        from_state: from,
        to_state: to,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  return animTree;
}