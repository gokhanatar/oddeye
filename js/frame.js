// Another site must not show this page inside its own page: it could put a false button or address over ours.
// GitHub Pages cannot send the header that forbids it, so the page empties itself and leaves one link to the real site.
if (window.top !== window.self) {
  const { origin, pathname } = window.location;
  const link = Object.assign(document.createElement('a'), { href: origin + pathname, target: '_top', rel: 'noopener', textContent: origin + pathname });
  document.body.replaceChildren(link);
  throw new Error('This page does not run inside another page'); // stops app.js and game.js
}
