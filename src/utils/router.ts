export type AppRoute =
  | { page: 'home'; hash?: string }
  | { page: 'properties' }
  | { page: 'property-detail'; slug: string };

export function parseRoute(pathname: string, hash = ''): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/properties') {
    return { page: 'properties' };
  }
  if (clean.startsWith('/properties/')) {
    const slug = decodeURIComponent(clean.slice('/properties/'.length)).trim();
    if (slug.length > 0 && !slug.includes('/')) {
      return { page: 'property-detail', slug };
    }
    return { page: 'properties' };
  }
  return { page: 'home', hash: hash || undefined };
}

export function navigateTo(path: string, replace = false) {
  if (typeof window === 'undefined') return;
  if (replace) {
    window.history.replaceState({}, '', path);
  } else {
    window.history.pushState({}, '', path);
  }
  window.dispatchEvent(new PopStateEvent('popstate'));
}
