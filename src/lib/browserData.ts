// Deletes what an analytics SDK left in the browser, by the prefix of its cookie and storage keys.
export const removeBrowserData = (prefixes: string[]) => {
  const matches = (name: string) => prefixes.some(prefix => name.startsWith(prefix));
  const host = window.location.hostname;
  const domains = ['', `; domain=${host}`, `; domain=.${host.split('.').slice(-2).join('.')}`];
  document.cookie
    .split(';')
    .map(cookie => cookie.split('=')[0].trim())
    .filter(matches)
    .forEach(name => domains.forEach(domain => {
      document.cookie = `${name}=; max-age=0; path=/${domain}`;
    }));
  [localStorage, sessionStorage].forEach(storage =>
    Object.keys(storage).filter(matches).forEach(key => storage.removeItem(key)),
  );
};
