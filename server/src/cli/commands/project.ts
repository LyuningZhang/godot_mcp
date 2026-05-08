import { Command } from 'commander';
import { getClient, formatOutput } from '../index.js';

/**
 * Project command group
 */
export function createProjectCommands(): Command {
  const project = new Command('project')
    .description('Project management commands');

  project
    .command('info')
    .description('Get project information')
    .action(async (_options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('get_project_info');
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  project
    .command('filesystem [path]')
    .description('Get filesystem tree')
    .option('--filter <pattern>', 'Filter pattern')
    .option('--max-depth <n>', 'Maximum depth', '10')
    .action(async (path: string | undefined, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('get_filesystem_tree', {
        path: path || 'res://',
        filter: options.filter,
        max_depth: parseInt(options.maxDepth || '10'),
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  project
    .command('search <query>')
    .description('Search files by name')
    .option('--path <path>', 'Search path', 'res://')
    .option('--type <type>', 'File type filter')
    .option('--max <n>', 'Maximum results', '50')
    .action(async (query: string, options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('search_files', {
        query,
        path: options.path,
        file_type: options.type,
        max_results: parseInt(options.max || '50'),
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  project
    .command('settings')
    .description('Get project settings')
    .option('--section <section>', 'Settings section')
    .option('--key <key>', 'Settings key')
    .action(async (options: any, command: Command) => {
      const client = getClient(command.parent || command);
      const result = await client.call('get_project_settings', {
        section: options.section,
        key: options.key,
      });
      formatOutput(result, (command.parent?.opts() as any)?.json);
    });

  return project;
}