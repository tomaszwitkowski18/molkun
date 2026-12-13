// @ts-check
import js from '@eslint/js';
import prettier from 'eslint-config-prettier/flat';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

const sourceFiles = ['**/*.{ts,tsx}'];
const reactFiles = ['packages/react/**/*.{ts,tsx}', 'apps/**/*.{ts,tsx}'];
const publishedSources = ['packages/*/src/**/*.{ts,tsx}'];

export default defineConfig(
  {
    name: 'molkun/ignores',
    ignores: [
      '**/dist/',
      '**/coverage/',
      '**/storybook-static/',
      '**/.turbo/',
      '**/.next/',
      '**/out/',
    ],
  },

  js.configs.recommended,

  // TypeScript rules that use type information (floating promises, unsafe any, …).
  ...tseslint.configs.recommendedTypeChecked,
  {
    name: 'molkun/typescript',
    languageOptions: {
      parserOptions: {
        // Each file is checked with the nearest tsconfig.json, like the editor does.
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // Unused code is ESLint's job, not tsc's (see tsconfig.base.json). `_name` opts out.
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' },
      ],
    },
  },
  {
    // Config and script files (.js/.mjs) are in no tsconfig: lint them without types.
    name: 'molkun/js-without-types',
    files: ['**/*.{js,mjs,cjs}'],
    extends: [tseslint.configs.disableTypeChecked],
  },

  {
    // Rules of Hooks plus the React Compiler rules (decision brief 0010).
    name: 'molkun/react-hooks',
    files: reactFiles,
    extends: [reactHooks.configs.flat.recommended],
  },
  {
    name: 'molkun/jsx-a11y',
    files: sourceFiles,
    extends: [jsxA11y.flatConfigs.recommended],
  },

  {
    // Code conventions from spec/05 that a linter can check.
    name: 'molkun/conventions',
    files: publishedSources,
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'ExportDefaultDeclaration',
          message: 'Use a named export. Molkun has no default exports.',
        },
        {
          selector: "ExportSpecifier[exported.name='default']",
          message: 'Use a named export. Molkun has no default exports.',
        },
        {
          selector: "MemberExpression[property.name='forwardRef']",
          message: 'React 19: take `ref` as a prop instead of forwardRef.',
        },
      ],
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'react',
              importNames: ['forwardRef'],
              message: 'React 19: take `ref` as a prop instead of forwardRef.',
            },
          ],
        },
      ],
    },
  },

  // Last: turns off every rule that would fight Prettier over formatting.
  prettier,
);
