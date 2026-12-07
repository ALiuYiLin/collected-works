import typescript from '@rollup/plugin-typescript'

// 只把 cli 自己的 TS 打成一个 ESM 文件；aws-sdk / yaml 作为依赖外置
export default {
  input: 'src/index.ts',
  output: {
    file: 'dist/index.js',
    format: 'esm',
    banner: '#!/usr/bin/env node',
  },
  plugins: [typescript({ tsconfig: './tsconfig.json' })],
  external: (id) =>
    id.startsWith('node:') || id === '@aws-sdk/client-s3' || id === 'yaml',
}
