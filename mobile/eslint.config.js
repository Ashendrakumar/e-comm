const { defineConfig } = require('eslint/config');
const expo = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expo,
  { ignores: ['node_modules/**', '.expo/**', 'preview/**', '.preview-build/**'] },
  {
    // Features may use shared code, but shared code must not reach into a feature.
    files: ['src/components/**', 'src/hooks/**', 'src/utils/**', 'src/theme/**', 'src/api/**'],
    rules: { 'no-restricted-imports': ['error', { patterns: ['@/features/*', '**/features/*'] }] },
  },
]);
