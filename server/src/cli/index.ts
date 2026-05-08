import { CliClient } from './client.js';
import { Command } from 'commander';
import chalk from 'chalk';

// Extend Command type to include our client
declare module 'commander' {
  interface Command {
    godotClient?: CliClient;
  }
}

// Import command groups
import { createProjectCommands } from './commands/project.js';
import { createSceneCommands } from './commands/scene.js';
import { createNodeCommands } from './commands/node.js';
import { createScriptCommands } from './commands/script.js';
import { createEditorCommands } from './commands/editor.js';
import { createInputCommands } from './commands/input.js';
import { createRuntimeCommands } from './commands/runtime.js';
import { createAnimationCommands } from './commands/animation.js';
import { createTilemapCommands } from './commands/tilemap.js';
import { createThemeCommands } from './commands/theme.js';
import { createBatchCommands } from './commands/batch.js';
import { createShaderCommands } from './commands/shader.js';
import { createResourceCommands } from './commands/resource.js';
import { createPhysicsCommands } from './commands/physics.js';
import { createScene3dCommands } from './commands/scene3d.js';
import { createParticleCommands } from './commands/particle.js';
import { createNavigationCommands } from './commands/navigation.js';
import { createAudioCommands } from './commands/audio.js';
import { createAnimationTreeCommands } from './commands/animation-tree.js';
import { createAnalysisCommands } from './commands/analysis.js';
import { createTestCommands } from './commands/test.js';
import { createExportCommands } from './commands/export.js';
import { createProfilingCommands } from './commands/profiling.js';
import { createInputMapCommands } from './commands/input-map.js';

/**
 * CLI output formatter
 */
export function formatOutput(data: unknown, json: boolean = false): void {
  if (json) {
    console.log(JSON.stringify(data, null, 2));
  } else {
    if (typeof data === 'object' && data !== null) {
      console.log(formatObject(data));
    } else {
      console.log(data);
    }
  }
}

/**
 * Format object for display
 */
function formatObject(obj: unknown, depth: number = 0): string {
  if (depth > 3) return '...';
  if (obj === null) return 'null';
  if (obj === undefined) return 'undefined';

  if (typeof obj !== 'object') {
    return String(obj);
  }

  if (Array.isArray(obj)) {
    if (obj.length === 0) return '[]';
    const items = obj.slice(0, 10).map(item => formatObject(item, depth + 1));
    const suffix = obj.length > 10 ? chalk.gray(` ... (+${obj.length - 10} more)`) : '';
    return `[${items.join(', ')}]${suffix}`;
  }

  const entries = Object.entries(obj as Record<string, unknown>);
  if (entries.length === 0) return '{}';

  const lines = entries.slice(0, 20).map(([key, value]) => {
    const formattedValue = formatObject(value, depth + 1);
    return `  ${chalk.cyan(key)}: ${formattedValue}`;
  });

  const suffix = entries.length > 20 ? chalk.gray(`  ... (+${entries.length - 20} more)`) : '';

  if (depth === 0) {
    return `{\n${lines.join('\n')}${suffix}\n}`;
  }
  return `{${lines.slice(0, 3).join(', ')}${suffix}}`;
}

/**
 * Create CLI application
 */
export function createCliApp(): Command {
  const program = new Command();

  program
    .name('godot-cli')
    .description('Command-line interface for Godot MCP')
    .version('1.0.0')
    .option('--json', 'Output as JSON')
    .option('--timeout <ms>', 'Request timeout in milliseconds', '30000')
    .hook('preAction', async (thisCommand) => {
      // Connect to Godot before any action
      const client = new CliClient();
      const timeout = parseInt(thisCommand.opts().timeout || '30000');
      client.setTimeout(timeout);

      try {
        const port = await client.connect();
        console.error(chalk.gray(`Connected to Godot on port ${port}`));
        // Store client for later use
        thisCommand.godotClient = client;
      } catch (error) {
        console.error(chalk.red(`Error: ${error instanceof Error ? error.message : error}`));
        process.exit(1);
      }
    })
    .hook('postAction', (thisCommand) => {
      // Disconnect after action
      if (thisCommand.godotClient) {
        thisCommand.godotClient.disconnect();
      }
    });

  // Add all command groups (24 total)
  program.addCommand(createProjectCommands());
  program.addCommand(createSceneCommands());
  program.addCommand(createNodeCommands());
  program.addCommand(createScriptCommands());
  program.addCommand(createEditorCommands());
  program.addCommand(createInputCommands());
  program.addCommand(createRuntimeCommands());
  program.addCommand(createAnimationCommands());
  program.addCommand(createTilemapCommands());
  program.addCommand(createThemeCommands());
  program.addCommand(createBatchCommands());
  program.addCommand(createShaderCommands());
  program.addCommand(createResourceCommands());
  program.addCommand(createPhysicsCommands());
  program.addCommand(createScene3dCommands());
  program.addCommand(createParticleCommands());
  program.addCommand(createNavigationCommands());
  program.addCommand(createAudioCommands());
  program.addCommand(createAnimationTreeCommands());
  program.addCommand(createAnalysisCommands());
  program.addCommand(createTestCommands());
  program.addCommand(createExportCommands());
  program.addCommand(createProfilingCommands());
  program.addCommand(createInputMapCommands());

  return program;
}

/**
 * Get client from command context
 */
export function getClient(command: Command): CliClient {
  const root = command.parent || command;
  if (!root.godotClient) {
    throw new Error('No Godot client available');
  }
  return root.godotClient as CliClient;
}