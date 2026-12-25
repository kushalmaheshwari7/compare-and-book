// Checks codes.json before it is pushed. Run: node check-codes.js
const fs = require('fs');
const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const ids = block => new Set([...block.matchAll(/\{id:'(\w+)'/g)].map(m => m[1]));
const apps = ids(html.split('const APPS=')[1].split('];')[0]);
const cities = ids(html.split('const CITIES=')[1].split('];')[0]);
const day = s => /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(new Date(s));
const allowed = ['city', 'm', 'app', 'code', 'kind', 'val', 'cap', 'min', 'types', 'txt', 'isNew', 'end', 'src', 'found'];
const file = JSON.parse(fs.readFileSync(__dirname + '/codes.json', 'utf8'));
const bad = [];
if (!day(file.updated)) bad.push('updated must be YYYY-MM-DD');
if (!Array.isArray(file.codes) || !file.codes.length) bad.push('codes must be a list with at least one entry');
const seen = new Set();
(file.codes || []).forEach((c, i) => {
  const no = (ok, why) => ok || bad.push(`entry ${i} (${c.app} ${c.code || 'no code'}): ${why}`);
  no(Object.keys(c).every(k => allowed.includes(k)), 'unknown field');
  no(cities.has(c.city), 'unknown city');
  no(apps.has(c.app), 'unknown app');
  no(['ride', 'food', 'table'].includes(c.m || 'ride'), 'bad mode');
  no(typeof c.code === 'string' && (c.code === '' || /^[\w-]{3,24}$/.test(c.code)), 'bad code');
  no(typeof c.txt === 'string' && c.txt.length > 4 && c.txt.length <= 220 && !/[<>]/.test(c.txt), 'bad text');
  no(/^https:\/\/[^\s"'<>]+$/.test(c.src || ''), 'source must be an https address');
  no(!c.kind || (['pct', 'flat'].includes(c.kind) && c.val > 0 && (c.kind !== 'pct' || c.val <= 100)), 'bad discount');
  no(['cap', 'min'].every(k => c[k] === undefined || c[k] >= 0), 'bad cap or minimum');
  no(!c.types || c.types.every(t => ['car', 'premium', 'xl', 'auto', 'bike'].includes(t)), 'bad ride type');
  no(!c.end || (day(c.end) && c.end >= file.updated), 'expired or bad end date');
  no(day(c.found), 'bad found date');
  const k = [c.city, c.m || 'ride', c.app, c.code || c.src].join('|');
  no(!seen.has(k), 'duplicate'); seen.add(k);
});
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`codes.json is fine: ${file.codes.length} entries, updated ${file.updated}`);
