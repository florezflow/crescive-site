const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const site = 'https://crescive.fit/';
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

for (const locale of ['', 'de/']) {
  test(`/${locale} keeps local navigation, images and scripts available`, () => {
    for (const file of ['index.html','privacy.html','support.html','404.html']) {
      const html = read(locale + file);
      const base = new URL(html.match(/<base href="([^"]+)"/)?.[1] || locale + file, site);
      const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
      assert.equal(new Set(ids).size, ids.length, `${file} has a duplicate id`);
      for (const [, attr, target] of html.matchAll(/\s(src|href)="([^"]+)"/g)) {
        const url = new URL(target, base);
        if (url.protocol === 'mailto:') continue;
        if (attr === 'src') assert.equal(url.origin, new URL(site).origin, target);
        if (url.origin !== new URL(site).origin) continue;
        if (target.startsWith('#')) assert.ok(ids.includes(target.slice(1)), `${file} → ${target}`);
        const local = path.join(root, url.pathname);
        const expected = url.pathname.endsWith('/') ? path.join(local, 'index.html') :
          (path.extname(local) ? local : local + '.html');
        assert.ok(fs.existsSync(expected), `${locale}${file} → ${target}`);
      }
    }
  });
}
test('English and German offer the same workout, feedback and release screens', () => {
  function controls(file) {
    const html = read(file);
    return [...html.matchAll(/(?:\sid|data-volume)="([^"]+)"|<img [^>]*?src="[^"]*?assets\/([^"]+?)-(?:en|de)\.png"/g)]
      .map(match => match[1] || match[2]);
  }
  assert.deepEqual(controls('de/index.html'), controls('index.html'));
});
