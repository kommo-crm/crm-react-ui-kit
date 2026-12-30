import { resolve } from 'path';

import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    /**
     * The declarations are already in `dist`.
     */
    emptyOutDir: false,
    minify: false,
    lib: {
      entry: {
        LayerStack: resolve(__dirname, 'src/LayerStack/index.ts'),
        PageChange: resolve(__dirname, 'src/PageChange/index.ts'),
        ScrollLock: resolve(__dirname, 'src/ScrollLock/index.ts'),
        Siblings: resolve(__dirname, 'src/Siblings/index.ts'),
        react: resolve(__dirname, 'src/react/index.ts'),
      },
      formats: ['es'],
    },
    rollupOptions: {
      external: ['react'],
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: 'chunks/[name].js',
      },
    },
  },
});
