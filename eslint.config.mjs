import withNuxt from './.nuxt/eslint.config.mjs';

export default withNuxt(
  { ignores: ['.nuxt-integration/**', '.nuxt-e2e/**', '.nuxt-build/**'] },
  {
    name: 'kambista/vue-template-format',
    files: ['**/*.vue'],
    rules: {
      'vue/html-self-closing': [
        'error',
        { html: { void: 'always', normal: 'always', component: 'always' } },
      ],
    },
  },
);
