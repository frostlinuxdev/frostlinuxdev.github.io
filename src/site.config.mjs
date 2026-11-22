// Single place for site-wide links.
// Set DISCORD_URL to '' to hide every Discord link.
export const DISCORD_URL = 'https://discord.gg/YGhApFAxg2';
export const GITHUB_URL = 'https://github.com/frostlinuxdev/nadare';
export const YOUTUBE_URL = 'https://www.youtube.com/@FrostLinux';
export const NADARE_URL = 'https://github.com/frostlinuxdev/nadare/releases/latest';
export const NADARE_REPO_URL = 'https://github.com/frostlinuxdev/nadare';

// Preview Docker builds override this; public builds use the dedicated public site.
export const NADARE_SITE_URL = (import.meta.env.PUBLIC_NADARE_SITE_URL || 'https://nadare.app').replace(/\/+$/, '');
