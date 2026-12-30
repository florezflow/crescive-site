const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const site = 'https://crescive.fit/';
const imprint = locale => locale ? 'impressum.html' : 'imprint.html';
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

for (const locale of ['', 'de/']) {
  test(`/${locale} keeps local navigation, images and scripts available`, () => {
    for (const file of ['index.html','privacy.html','support.html','404.html',imprint(locale)]) {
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

test('privacy and support cover the same points in both languages', () => {
  const sections = file => [...read(file).matchAll(/<section id="([^"]+)"/g)].map(m => m[1]);
  const answers = file => read(file).match(/<summary>/g).length;
  const updated = file => read(file).match(/<time datetime="([^"]+)"/)[1];
  assert.deepEqual(sections('de/privacy.html'), sections('privacy.html'));
  assert.equal(updated('de/privacy.html'), updated('privacy.html'));
  assert.equal(answers('de/support.html'), answers('support.html'));
});

test('link previews use the current CF artwork at a new URL whenever it changes', () => {
  const artwork = fs.readFileSync(path.join(root, 'assets/icon.png'));
  const version = createHash('sha256').update(artwork).digest('hex').slice(0, 8);
  const image = `assets/crescive-fit-${version}.png`;
  assert.deepEqual(fs.readFileSync(path.join(root, image)), artwork);

  for (const locale of ['', 'de/']) {
    for (const file of ['index.html', 'privacy.html', 'support.html', '404.html', imprint(locale)]) {
      const html = read(locale + file);
      const meta = property => html.match(new RegExp(`<meta property="${property}" content="([^"]+)"`))?.[1];
      assert.equal(meta('og:image'), site + image, locale + file);
      assert.equal(meta('og:image:type'), 'image/png');
      assert.equal(Number(meta('og:image:width')), artwork.readUInt32BE(16));
      assert.equal(Number(meta('og:image:height')), artwork.readUInt32BE(20));
      assert.match(meta('og:image:alt'), /Crescive Fit/);
    }
  }
});

test('every page links the imprint, and it names the address the privacy policy names', () => {
  for (const locale of ['', 'de/']) {
    for (const file of ['index.html', 'privacy.html', 'support.html', '404.html', imprint(locale)]) {
      assert.match(read(locale + file).split('<footer')[1], new RegExp(`href="${imprint(locale)}"`), locale + file);
    }
    const [, street, town] = read(locale + imprint(locale)).match(/<address>[^<]+<br>([^<]+)<br>([^<]+)<br>/);
    assert.ok(read(locale + 'privacy.html').includes(`${street}, ${town}`), locale);
  }
});

test('each gallery screen has localised alt text and reserves its actual image size', () => {
  for (const locale of ['', 'de/']) {
    const html = read(locale + 'index.html');
    const frames = [...html.matchAll(/<div class="frame[^"]*"><img ([^>]+)>/g)];
    assert.equal(frames.length, (html.match(/<details name="features"/g) || []).length);
    for (const [, image] of frames) {
      const attr = name => image.match(new RegExp(name + '="([^"]+)"'))?.[1];
      const file = attr('src');
      assert.ok(attr('alt')?.trim(), file);
      assert.ok(file.endsWith(locale ? '-de.png' : '-en.png'), file);
      const png = fs.readFileSync(path.join(root, locale, file));
      assert.equal(Number(attr('width')), png.readUInt32BE(16), file);
      assert.equal(Number(attr('height')), png.readUInt32BE(20), file);
    }
  }
});
