import nextVitals from 'eslint-config-next/core-web-vitals';
import prettier from 'eslint-config-prettier/flat';
import { createNodeResolver, importX } from 'eslint-plugin-import-x';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

// Layer rule: which layer may import which (see ARCHITECTURE.md).
const layerZones = [
  {
    target: './src/components',
    from: ['./src/app', './src/client'],
    message: 'components get data through props',
  },
  {
    target: './src/config',
    from: ['./src/app', './src/client', './src/components'],
    message: 'config imports no other layer',
  },
  {
    target: './src/client',
    from: ['./src/app', './src/components'],
    message: 'client is called by app, never the other way',
  },
];

const onlyClientMessage = 'only src/client talks to the server';
const networkGlobals = ['fetch', 'WebSocket', 'XMLHttpRequest', 'EventSource'];
const toRestriction = (name) => ({ name, message: onlyClientMessage });

export default defineConfig([
  globalIgnores([
    '.next/**',
    'node_modules/**',
    'coverage/**',
    'next-env.d.ts',
  ]),
  nextVitals,
  tseslint.configs.strictTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: { 'import-x': importX },
    settings: {
      'import-x/resolver-next': [
        createNodeResolver({ extensions: ['.ts', '.tsx', '.js', '.mjs'] }),
      ],
    },
    rules: {
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-unsafe-assignment': 'error',
      '@typescript-eslint/no-unsafe-call': 'error',
      '@typescript-eslint/no-unsafe-member-access': 'error',
      '@typescript-eslint/no-unsafe-return': 'error',
      '@typescript-eslint/no-unsafe-argument': 'error',
      'max-lines': [
        'error',
        { max: 400, skipBlankLines: true, skipComments: true },
      ],
      complexity: ['error', 20],
      'import-x/no-cycle': 'error',
      'import-x/no-restricted-paths': ['error', { zones: layerZones }],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/client/**'],
    rules: {
      'no-restricted-globals': ['error', ...networkGlobals.map(toRestriction)],
      'no-restricted-imports': [
        'error',
        { paths: ['socket.io-client', 'axios'].map(toRestriction) },
      ],
    },
  },
  {
    files: ['**/*.{js,mjs}'],
    extends: [tseslint.configs.disableTypeChecked],
  },
  prettier,
]);
