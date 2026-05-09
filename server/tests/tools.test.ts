import { describe, it, expect } from 'vitest';
import { getAllTools, getToolCount, getToolDefinition, getToolsByCategory, getAllCategories } from '../src/tools/index.js';

describe('Tool Definitions', () => {
  describe('Tool Count and Registration', () => {
    it('should have at least the expected number of tools', () => {
      const count = getToolCount();
      expect(count).toBeGreaterThanOrEqual(223);
    });

    it('should return all tools as an array', () => {
      const tools = getAllTools();
      expect(Array.isArray(tools)).toBe(true);
      expect(tools.length).toBeGreaterThan(0);
    });

    it('should have no duplicate tool names', () => {
      const tools = getAllTools();
      const names = tools.map(t => t.name);
      const uniqueNames = new Set(names);
      expect(names.length).toBe(uniqueNames.size);
    });
  });

  describe('Tool Structure Validation', () => {
    it('should have all tools with valid names', () => {
      const tools = getAllTools();
      for (const tool of tools) {
        expect(tool.name).toBeDefined();
        expect(typeof tool.name).toBe('string');
        expect(tool.name.length).toBeGreaterThan(0);
        // Tool names should follow snake_case convention
        expect(tool.name).toMatch(/^[a-z][a-z0-9_]*$/);
      }
    });

    it('should have all tools with non-empty descriptions', () => {
      const tools = getAllTools();
      for (const tool of tools) {
        expect(tool.description).toBeDefined();
        expect(typeof tool.description).toBe('string');
        expect(tool.description.length).toBeGreaterThanOrEqual(4);
      }
    });

    it('should have all tools with valid inputSchema', () => {
      const tools = getAllTools();
      for (const tool of tools) {
        expect(tool.inputSchema).toBeDefined();
        // inputSchema should be a Zod schema
        expect(tool.inputSchema).toHaveProperty('_def');
      }
    });

    it('should have all tools with valid categories', () => {
      const tools = getAllTools();
      const validCategories = getAllCategories();
      for (const tool of tools) {
        expect(tool.category).toBeDefined();
        expect(typeof tool.category).toBe('string');
        expect(validCategories).toContain(tool.category);
      }
    });
  });

  describe('Unique Tool Names', () => {
    it('should not have duplicate tool names', () => {
      const tools = getAllTools();
      const names = tools.map(t => t.name);
      const uniqueNames = new Set(names);
      expect(names.length).toBe(uniqueNames.size);
    });
  });

  describe('Tool Lookup Functions', () => {
    it('should find tool by name', () => {
      const tool = getToolDefinition('get_project_info');
      expect(tool).toBeDefined();
      expect(tool?.name).toBe('get_project_info');
    });

    it('should return undefined for non-existent tool', () => {
      const tool = getToolDefinition('non_existent_tool');
      expect(tool).toBeUndefined();
    });

    it('should filter tools by category', () => {
      const projectTools = getToolsByCategory('project');
      expect(projectTools.length).toBeGreaterThan(0);
      for (const tool of projectTools) {
        expect(tool.category).toBe('project');
      }
    });
  });

  describe('Categories', () => {
    it('should have expected categories', () => {
      const categories = getAllCategories();
      const expectedCategories = [
        'project', 'scene', 'node', 'script', 'editor',
        'input', 'runtime', 'animation', 'tilemap', 'theme',
        'batch', 'shader', 'resource', 'physics', 'scene_3d',
        'particle', 'navigation', 'audio', 'animation_tree',
        'state_machine', 'analysis', 'test', 'export', 'profiling',
        'texture', 'import'
      ];
      for (const cat of expectedCategories) {
        expect(categories).toContain(cat);
      }
    });
  });

  describe('Tool Schema Validation', () => {
    it('should parse valid parameters for get_project_info', async () => {
      const tool = getToolDefinition('get_project_info');
      expect(tool).toBeDefined();
      // get_project_info has empty schema
      const result = tool!.inputSchema.safeParse({});
      expect(result.success).toBe(true);
    });

    it('should parse valid parameters for get_filesystem_tree', async () => {
      const tool = getToolDefinition('get_filesystem_tree');
      expect(tool).toBeDefined();
      const result = tool!.inputSchema.safeParse({
        path: 'res://',
        filter: '*.gd',
        max_depth: 5
      });
      expect(result.success).toBe(true);
    });

    it('should reject invalid parameters for add_node', async () => {
      const tool = getToolDefinition('add_node');
      expect(tool).toBeDefined();
      // Missing required 'type' parameter
      const result = tool!.inputSchema.safeParse({
        parent_path: '.'
      });
      expect(result.success).toBe(false);
    });

    it('should parse valid parameters for add_node', async () => {
      const tool = getToolDefinition('add_node');
      expect(tool).toBeDefined();
      const result = tool!.inputSchema.safeParse({
        type: 'Sprite2D',
        parent_path: '.',
        name: 'MySprite'
      });
      expect(result.success).toBe(true);
    });
  });
});