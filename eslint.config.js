const js = require('@eslint/js');
const globals = require('globals');
const astro = require('eslint-plugin-astro');
const importX = require('eslint-plugin-import-x');
const tseslint = require('typescript-eslint');
const prettier = require('eslint-config-prettier');

const importSettings = {
  'import-x/extensions': ['.js', '.mjs', '.cjs', '.ts', '.astro'],
  'import-x/resolver': {
    node: { extensions: ['.js', '.mjs', '.cjs', '.ts', '.astro'] },
  },
};

const sharedRules = {
  'arrow-body-style': [
    'error',
    'as-needed',
    { requireReturnForObjectLiteral: true },
  ],
  'no-console': 'off',
  // Astro's virtual modules (astro:env/server and so on) aren't files.
  'import-x/no-unresolved': ['error', { ignore: ['^astro:'] }],
};

module.exports = [
  {
    ignores: [
      'dist/',
      '.astro/',
      'node_modules/',
      'playwright-report/',
      'test-results/',
    ],
  },
  js.configs.recommended,
  importX.flatConfigs.recommended,
  ...astro.configs['flat/recommended'],
  ...astro.configs['flat/jsx-a11y-recommended'],
  {
    files: ['**/*.{js,mjs,cjs}'],
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
    settings: importSettings,
    rules: sharedRules,
  },
  {
    files: [
      '**/*.cjs',
      'eslint.config.js',
      'scripts/**/*.js',
      'plugins/**/*.js',
    ],
    languageOptions: { sourceType: 'commonjs' },
  },
  ...[
    ...tseslint.configs.strictTypeChecked,
    ...tseslint.configs.stylisticTypeChecked,
  ].map((config) => {
    return { ...config, files: ['**/*.ts'] };
  }),
  {
    files: ['**/*.ts'],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: __dirname,
      },
      globals: { ...globals.browser, ...globals.node },
    },
    settings: importSettings,
    rules: {
      ...sharedRules,
      // The codebase uses `type` aliases throughout, not interfaces.
      '@typescript-eslint/consistent-type-definitions': 'off',
      '@typescript-eslint/array-type': ['error', { default: 'array-simple' }],
      '@typescript-eslint/restrict-template-expressions': [
        'error',
        { allowNumber: true },
      ],
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { fixStyle: 'inline-type-imports' },
      ],
    },
  },
  {
    files: ['**/*.astro'],
    settings: importSettings,
    rules: sharedRules,
  },
  prettier,
];
