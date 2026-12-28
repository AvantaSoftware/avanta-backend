import js from '@eslint/js';
import tseslint from 'typescript-eslint';

const domainImportRule = {
  meta: {
    type: 'problem',
    docs: { description: 'El dominio solo puede importar TypeScript local.' },
    schema: [],
    messages: {
      external: 'El dominio no puede importar dependencias externas.',
      capaExterna: 'El dominio no puede depender de aplicación ni de infraestructura.',
    },
  },
  create(context) {
    const check = (node) => {
      const source = node.source?.value;
      if (typeof source === 'string' && !source.startsWith('.')) {
        context.report({ node, messageId: 'external' });
      } else if (
        typeof source === 'string' &&
        /\/(?:aplicacion|application|infraestructura|infrastructure)(?:\/|$)/.test(source)
      ) {
        context.report({ node, messageId: 'capaExterna' });
      }
    };

    return {
      ImportDeclaration: check,
      ExportNamedDeclaration: check,
      ExportAllDeclaration: check,
    };
  },
};

const applicationLayerRule = {
  meta: {
    type: 'problem',
    docs: { description: 'Aplicación no puede importar infraestructura.' },
    schema: [],
    messages: { infrastructure: 'Aplicación no puede depender de infraestructura.' },
  },
  create(context) {
    const check = (node) => {
      const source = node.source?.value;
      if (typeof source === 'string' && /(?:^|\/)(?:infraestructura|infrastructure)(?:\/|$)/.test(source)) {
        context.report({ node, messageId: 'infrastructure' });
      }
    };

    return {
      ImportDeclaration: check,
      ExportNamedDeclaration: check,
      ExportAllDeclaration: check,
    };
  },
};

const architecturePlugin = {
  rules: {
    'dominio-puro': domainImportRule,
    'aplicacion-sin-infraestructura': applicationLayerRule,
  },
};

export default tseslint.config(
  { ignores: ['dist/**', 'node_modules/**', 'coverage/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.ts'],
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  {
    files: ['src/modulos/*/{dominio,domain}/**/*.ts'],
    plugins: { avanta: architecturePlugin },
    rules: { 'avanta/dominio-puro': 'error' },
  },
  {
    files: ['src/modulos/*/{aplicacion,application}/**/*.ts'],
    plugins: { avanta: architecturePlugin },
    rules: {
      'avanta/aplicacion-sin-infraestructura': 'error',
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^(?:(?:@[^/]+/)?avanta-contracts|drizzle-[^/]+|ioredis|redis|@redis)(?:/|$)',
              message: 'Mantén los contratos y el acceso a datos en infraestructura.',
            },
          ],
        },
      ],
    },
  },
);
