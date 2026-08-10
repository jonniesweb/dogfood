import {cloudflare} from '@cloudflare/vite-plugin';
import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';

export default defineConfig({
  plugins: [react(), cloudflare()],
  resolve: {
    alias: [{find: /^react-native$/, replacement: 'react-native-web'}],
    extensions: ['.web.jsx', '.web.js', '.jsx', '.js', '.json'],
  },
});
