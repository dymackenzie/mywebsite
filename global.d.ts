declare module '*.css';

// webpack's require.context, which bundles a whole folder at build time (the
// photos and the blog posts), so nothing has to be read off disk at runtime
interface NodeRequire {
  context(
    dir: string,
    deep: boolean,
    match: RegExp
  ): {
    keys(): string[]
    <T>(key: string): T
  }
}
