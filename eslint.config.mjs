import withNuxt from './.nuxt/eslint.config.mjs';

export default withNuxt({
  name: 'kambista/vue-template-format',
  files: ['**/*.vue'],
  rules: {
    'vue/html-self-closing': [
      'error',
      { html: { void: 'always', normal: 'always', component: 'always' } },
    ],
  },
});
