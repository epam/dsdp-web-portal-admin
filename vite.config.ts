import { coverageConfigDefaults, defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import svgr from 'vite-plugin-svgr';
import { leafletGlobalPlugin } from '../../vite-plugins';

export default defineConfig({
  base: '/admin/',
  plugins: [leafletGlobalPlugin, react(), svgr()],
  build: {
    outDir: 'build', // CRA's default build output
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor-react',
              test: /node_modules\/(react|react-dom)\//,
              priority: 30,
            },
            {
              name: 'vendor-monaco',
              test: /node_modules\/(monaco-editor|monaco-ace-tokenizer|monaco-languageclient|vscode-ws-jsonrpc)\//,
              priority: 25,
            },
            {
              name: 'vendor-bpmn',
              test: /node_modules\/(bpmn-js|bpmn-moddle|camunda-bpmn-moddle|@bpmn-io)\//,
              priority: 24,
            },
            {
              name: 'vendor-mui',
              test: /node_modules\/@material-ui\//,
              priority: 20,
            },
            {
              name: 'vendor-formio',
              test: /node_modules\/formiojs\//,
              priority: 19,
            },
            {
              name: 'vendor-state',
              test: /node_modules\/(rxjs|reselect|redux|@reduxjs)\//,
              priority: 15,
            },
            {
              name: 'vendor',
              test: /node_modules\//,
              priority: 10,
            },
          ],
        },
      },
    },
  },
  define: {
    global: 'self',
  },
  test: {
    globals: true,
    environment: 'happy-dom',
    environmentOptions: {
      happyDOM: {
        url: 'http://localhost/admin'
      }
    },
    setupFiles: './src/setupTests.jsx',
    server: {
      deps: {
        inline: [
          'reapop',
          'react-transition-group',
          '@material-ui/core/styles',
          '@material-ui/core',
          'monaco-editor',
        ],
      },
    },
    coverage: {
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['**/build/**', '**/storybook/**', '*.stories.tsx', '**/*.styles.ts', ...coverageConfigDefaults.exclude],
      reporter: ['lcovonly', 'text-summary']
    }
  },
  resolve: {
    tsconfigPaths: true,
    // This is still important for monorepos
    dedupe: ['react', 'react-dom'],
  },
  css: {
    lightningcss: {
      errorRecovery: true,
    },
    preprocessorOptions: {
      scss: {
        quietDeps: true
      }
    }
  }
});
