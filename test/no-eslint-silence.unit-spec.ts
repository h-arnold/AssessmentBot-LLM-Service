import { describe, expect, it } from 'vitest';

import * as pluginModule from '../.opencode/plugins/no-eslint-silence.js';

type BeforeEvent = {
  tool: string;
  input: unknown;
};

type Hook = (event: BeforeEvent) => Promise<void> | void;

type PluginDefinition = {
  id: string;
  setup: (context: unknown) => Promise<void>;
};

const plugin = pluginModule.default as unknown as PluginDefinition;
const eslintDisableDirective = ['eslint', 'disable-next-line'].join('-');
const tsExpectErrorDirective = ['@ts', 'expect-error'].join('-');

/**
 * Initialise the plugin and return its registered execute.before hook.
 * @returns The execute.before hook callback.
 */
async function initialisePlugin(): Promise<Hook> {
  let executeBefore: Hook | undefined;
  const context = {
    tool: {
      hook: async (
        name: string,
        callback: Hook,
      ): Promise<{ dispose: () => Promise<void> }> => {
        if (name === 'execute.before') {
          executeBefore = callback;
        }
        return { dispose: async (): Promise<void> => {} };
      },
    },
  };

  await plugin.setup(context);

  if (!executeBefore) {
    throw new Error('Plugin did not register the execute.before hook.');
  }

  return async (event) => {
    await executeBefore(event);
  };
}

describe('no-eslint-silence plugin', () => {
  it('is defined with a stable plugin id', () => {
    expect(plugin.id).toBe('assessmentbot-no-eslint-silence');
  });

  it('blocks silencing rules in source edits and writes', async () => {
    const executeBefore = await initialisePlugin();

    await expect(
      executeBefore({
        tool: 'edit',
        input: {
          path: 'src/example.ts',
          newString: `// ${eslintDisableDirective} no-console\nconsole.log("x");`,
        },
      }),
    ).rejects.toThrow('Blocked edit');
    await expect(
      executeBefore({
        tool: 'write',
        input: {
          path: 'src/example.ts',
          content: `// ${tsExpectErrorDirective}\nconst value: number = "x";`,
        },
      }),
    ).rejects.toThrow('Blocked write');
  });

  it('allows silencing rules in non-source files and plugin configuration', async () => {
    const executeBefore = await initialisePlugin();

    await expect(
      executeBefore({
        tool: 'write',
        input: {
          path: 'docs/example.md',
          content: `// ${eslintDisableDirective}`,
        },
      }),
    ).resolves.toBeUndefined();
    await expect(
      executeBefore({
        tool: 'write',
        input: {
          path: '.opencode/plugins/custom.ts',
          content: `// ${eslintDisableDirective}`,
        },
      }),
    ).resolves.toBeUndefined();
  });

  it('blocks silencing rules added by a V2 patch', async () => {
    const executeBefore = await initialisePlugin();

    await expect(
      executeBefore({
        tool: 'patch',
        input: {
          patchText: [
            '*** Begin Patch',
            '*** Update File: src/example.ts',
            '@@',
            `+// ${eslintDisableDirective}`,
            '*** End Patch',
          ].join('\n'),
        },
      }),
    ).rejects.toThrow('Blocked patch');
  });

  it('allows removed lines and patches to non-source files', async () => {
    const executeBefore = await initialisePlugin();

    await expect(
      executeBefore({
        tool: 'patch',
        input: {
          patchText: [
            '*** Begin Patch',
            '*** Update File: src/example.ts',
            '@@',
            `-// ${eslintDisableDirective}`,
            '*** End Patch',
          ].join('\n'),
        },
      }),
    ).resolves.toBeUndefined();
    await expect(
      executeBefore({
        tool: 'patch',
        input: {
          patchText: [
            '*** Begin Patch',
            '*** Update File: docs/example.md',
            '@@',
            `+// ${eslintDisableDirective}`,
            '*** End Patch',
          ].join('\n'),
        },
      }),
    ).resolves.toBeUndefined();
  });
});
