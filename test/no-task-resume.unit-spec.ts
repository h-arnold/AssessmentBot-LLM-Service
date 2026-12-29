import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';

import * as pluginModule from '../.opencode/plugins/no-task-resume.js';

type ToolDefinition = {
  description: string;
  input: unknown;
};

type BeforeEvent = {
  tool: string;
  id: string;
  input: unknown;
};

type AfterEvent =
  | {
      tool: string;
      id: string;
      input: unknown;
      status: 'completed';
      result: { content: unknown };
    }
  | {
      tool: string;
      id: string;
      input: unknown;
      status: 'error';
      error: { message: string };
    };

type Hooks = {
  'execute.before': (event: BeforeEvent) => Promise<void> | void;
  'execute.after': (event: AfterEvent) => Promise<void> | void;
};

type PluginDefinition = {
  id: string;
  setup: (context: unknown) => Promise<void>;
};

const plugin = pluginModule.default as unknown as PluginDefinition;

const freshContextNote =
  'Subagent sessions are never resumed in this project: every invocation starts with a fresh context, so the sessionID parameter is unavailable and any previous context must be restated in the prompt.';

const strippedNotice =
  '<notice>The sessionID you supplied was ignored and a brand new subagent session was created, so this result comes from a fresh context rather than a continuation of the earlier session. Restate any needed context in the next prompt instead of relying on resumption.</notice>';

const disposer = { dispose: async (): Promise<void> => {} };

/**
 * Initialise the plugin with a tool definition and return its hooks.
 * @param tool - The tool definition to expose through the transform editor.
 * @returns The registered hooks and the id of the updated tool.
 */
async function initialisePlugin(
  tool: ToolDefinition,
): Promise<Hooks & { updatedToolId: string }> {
  const hooks: Partial<Hooks> = {};
  let updatedToolId = '';
  const context = {
    tool: {
      transform: async (
        callback: (editor: {
          update: (
            id: string,
            update: (definition: ToolDefinition) => void,
          ) => void;
        }) => void,
      ): Promise<typeof disposer> => {
        callback({
          update: (id, update) => {
            updatedToolId = id;
            update(tool);
          },
        });
        return disposer;
      },
      hook: async (
        name: keyof Hooks,
        callback: Hooks[keyof Hooks],
      ): Promise<typeof disposer> => {
        hooks[name] = callback as never;
        return disposer;
      },
    },
  };

  await plugin.setup(context);

  if (!hooks['execute.before'] || !hooks['execute.after']) {
    throw new Error('Plugin did not register the expected tool hooks.');
  }

  return {
    'execute.before': hooks['execute.before'],
    'execute.after': hooks['execute.after'],
    updatedToolId,
  } as Hooks & { updatedToolId: string };
}

describe('no-task-resume plugin', () => {
  it('is defined with a stable plugin id', () => {
    expect(plugin.id).toBe('assessmentbot-no-task-resume');
  });

  it('removes sessionID from the subagent tool schema and updates its description', async () => {
    const input = Schema.Struct({
      prompt: Schema.String,
      sessionID: Schema.String,
    });
    const tool: ToolDefinition = {
      description: 'Subagent tool',
      input,
    };

    const { updatedToolId } = await initialisePlugin(tool);

    expect(updatedToolId).toBe('subagent');
    expect(tool.description).toBe(`Subagent tool\n\n${freshContextNote}`);
    const updatedInput = tool.input as Schema.Struct<Schema.Struct.Fields>;
    expect(Object.keys(updatedInput.fields)).toEqual(['prompt']);
    expect(Object.keys(input.fields)).toEqual(['prompt', 'sessionID']);
  });

  it('strips sessionID before execution and reports it after execution', async () => {
    const tool: ToolDefinition = {
      description: 'Subagent tool',
      input: Schema.Struct({ prompt: Schema.String }),
    };
    const hooks = await initialisePlugin(tool);
    const arguments_ = { sessionID: 'old-call', prompt: 'Continue' };

    await hooks['execute.before']({
      tool: 'subagent',
      id: 'call-1',
      input: arguments_,
    });
    await hooks['execute.after']({
      tool: 'subagent',
      id: 'call-1',
      input: arguments_,
      status: 'completed',
      result: { content: 'Result' },
    });

    expect(arguments_).toEqual({ prompt: 'Continue' });
  });

  it('appends the notice to array content after execution', async () => {
    const tool: ToolDefinition = {
      description: 'Subagent tool',
      input: Schema.Struct({ prompt: Schema.String }),
    };
    const hooks = await initialisePlugin(tool);
    const arguments_ = { sessionID: 'old-call', prompt: 'Continue' };
    const result: { content: unknown } = {
      content: [{ type: 'text', text: 'Result' }],
    };

    await hooks['execute.before']({
      tool: 'subagent',
      id: 'call-2',
      input: arguments_,
    });
    await hooks['execute.after']({
      tool: 'subagent',
      id: 'call-2',
      input: arguments_,
      status: 'completed',
      result,
    });

    expect(result.content).toEqual([
      { type: 'text', text: 'Result' },
      { type: 'text', text: strippedNotice },
    ]);
  });

  it('does not alter other tools or calls without a sessionID', async () => {
    const tool: ToolDefinition = {
      description: 'Subagent tool',
      input: Schema.Struct({ prompt: Schema.String }),
    };
    const hooks = await initialisePlugin(tool);
    const otherArguments = { sessionID: 'other-call' };
    const otherResult = { content: 'Other result' };

    await hooks['execute.before']({
      tool: 'other',
      id: 'other',
      input: otherArguments,
    });
    await hooks['execute.after']({
      tool: 'other',
      id: 'other',
      input: otherArguments,
      status: 'completed',
      result: otherResult,
    });

    expect(otherArguments).toEqual({ sessionID: 'other-call' });
    expect(otherResult.content).toBe('Other result');

    const unfinishedArguments = { prompt: 'No resume' };
    const unfinishedResult = { content: 'Fresh result' };

    await hooks['execute.before']({
      tool: 'subagent',
      id: 'fresh',
      input: unfinishedArguments,
    });
    await hooks['execute.after']({
      tool: 'subagent',
      id: 'fresh',
      input: unfinishedArguments,
      status: 'completed',
      result: unfinishedResult,
    });

    expect(unfinishedResult.content).toBe('Fresh result');
  });
});
