export function releaseFromApi(release) {
  if (!release || release.draft || !/^v\d+\.\d+\.\d+[\w.-]*$/.test(release.tag_name ?? '') || !Array.isArray(release.assets)) return null;
  const version = release.tag_name.slice(1);
  const name = `Nadare-${version}-x86_64.AppImage`;
  const asset = release.assets.find((asset) => asset?.name === name);
  const expected = `https://github.com/frostlinuxdev/nadare/releases/download/${release.tag_name}/${name}`;
  if (asset?.browser_download_url !== expected) return null;
  return { version, url: expected };
}

export async function latestRelease(fallback, fetcher = fetch) {
  try {
    const response = await fetcher('https://api.github.com/repos/frostlinuxdev/nadare/releases/latest', {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return fallback;
    return releaseFromApi(await response.json()) ?? fallback;
  } catch {
    return fallback;
  }
}
