// Starlight 0.42 exposes these runtime Vite modules without ambient declarations.
// Keep their types tied to the installed public Starlight/Astro types.
declare module 'virtual:starlight/user-config' {
  const config: import('@astrojs/starlight/types').StarlightConfig;
  export default config;
}
declare module 'virtual:starlight/components/*' {
  const Component: import('astro/runtime/server').AstroComponentFactory;
  export default Component;
}
