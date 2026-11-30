/** Only the empty home fragment is canonicalized; auth and inner routes are untouched. */
export function canonicalHomeURL(href: string): string {
  const url = new URL(href);
  if (url.hash === '#/' || (url.hash === '' && href.endsWith('#'))) url.hash = '';
  return url.href;
}
export function cleanHomeLocation(browser: Pick<Window, 'location' | 'history'>): void {
  const clean = canonicalHomeURL(browser.location.href);
  if (clean !== browser.location.href) browser.history.replaceState(browser.history.state, '', clean);
}
