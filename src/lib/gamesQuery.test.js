import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  normalize, searchGames, decadeOf, vendorsOf, splitDevelopers, applyFacets,
  sortGames, paginate, deriveFacets, toIndexRecord, NONE,
  seriesOf, groupBy, relatedFor, distinctValues,
  yearRange, topValue, platformsOf,
} from './gamesQuery.js';

const G = [
  { id:'cdg-1', title_zh:'仙劍奇俠傳1', title_aliases:['Chinese Paladin','仙剑奇侠传'], year:1995, developer:'大宇', publisher_tw:['大宇'], genre:'RPG', localization_level:'A' },
  { id:'cdg-2', title_zh:'三國志2', title_aliases:[], year:1991, developer:'KOEI', publisher_tw:['智冠'], genre:'SLG', localization_level:'B' },
  { id:'cdg-3', title_zh:'某遊戲', title_aliases:[], year:null, developer:null, publisher_tw:[], genre:null, localization_level:null },
];

test('normalize strips punctuation and case', () => {
  assert.equal(normalize('A-B C：D'), 'abcd');
});

test('splitDevelopers splits co-developers on comma/、/slash but keeps spaced names', () => {
  assert.deepEqual(splitDevelopers('明日工作室,岡業'), ['明日工作室', '岡業']);
  assert.deepEqual(splitDevelopers('次方,區格'), ['次方', '區格']);
  assert.deepEqual(splitDevelopers('TAD Corporation,Interactive Designs'), ['TAD Corporation', 'Interactive Designs']);
  assert.deepEqual(splitDevelopers('Magnetic Fields / Pixelkraft'), ['Magnetic Fields', 'Pixelkraft']);
  assert.deepEqual(splitDevelopers('大宇'), ['大宇']);
  assert.deepEqual(splitDevelopers(null), []);
});

test('searchGames matches title, english + simplified alias, empty=all', () => {
  assert.equal(searchGames(G, '仙劍').length, 1);
  assert.equal(searchGames(G, 'paladin').length, 1);
  assert.equal(searchGames(G, '仙剑').length, 1);
  assert.equal(searchGames(G, '').length, 3);
});

test('decadeOf', () => {
  assert.equal(decadeOf(1995), '1990s');
  assert.equal(decadeOf(2003), '2000s');
  assert.equal(decadeOf(null), null);
});

test('deriveFacets decade: two-level — decades chronological (未分類 last), years nested', () => {
  const dec = deriveFacets(G).decade;
  assert.deepEqual(dec.map(o => o.value), ['1990s', NONE]);
  assert.equal(dec[0].count, 2);                                  // 1991 + 1995
  assert.deepEqual(dec[0].years.map(y => y.value), ['1991', '1995']);
  assert.deepEqual(dec.find(o => o.value === NONE).years, []);    // 未分類 has no year sub-level
});

test('applyFacets decade matches either the decade bucket or an individual year', () => {
  assert.equal(applyFacets(G, { decade:['1995'] }).length, 1);    // single year
  assert.equal(applyFacets(G, { decade:['1990s'] }).length, 2);   // whole decade
  assert.equal(applyFacets(G, { decade:['1980s'] }).length, 0);
});

test('deriveFacets loc: meaning order (native→…→foreign→未分類), not by count', () => {
  const L = [
    { localization_level:'foreign' }, { localization_level:'foreign' }, { localization_level:'foreign' },
    { localization_level:'packaging' },
    { localization_level:'native' }, { localization_level:'native' },
    { localization_level:'localized' },
    { localization_level:null },
  ].map((g, i) => ({ id:'l'+i, title_zh:'x', year:null, publisher_tw:[], ...g }));
  const vals = deriveFacets(L).loc.map(o => o.value);
  assert.deepEqual(vals, ['native', 'localized', 'packaging', 'foreign', NONE]);
});

test('platformsOf buckets free-text platform_note (DOS, Win variants, Apple II, multi)', () => {
  assert.deepEqual(platformsOf({ platform_note: 'DOS' }), ['DOS']);
  assert.deepEqual(platformsOf({ platform_note: 'MS-DOS 5.0 以上' }), ['DOS']);
  assert.deepEqual(platformsOf({ platform_note: 'Windows' }), ['Windows']);
  assert.deepEqual(platformsOf({ platform_note: 'Win31/XP' }), ['Windows']);
  assert.deepEqual(platformsOf({ platform_note: 'Widnows' }), ['Windows']);   // typo in data
  assert.deepEqual(platformsOf({ platform_note: 'Apple II' }), ['Apple II']);
  assert.deepEqual(platformsOf({ platform_note: 'DOS、Windows、SEGA Saturn' }), ['DOS', 'Windows']);
  assert.deepEqual(platformsOf({ platform_note: 'DOS/XP' }), ['DOS', 'Windows']);
  assert.deepEqual(platformsOf({ platform_note: null }), []);
});

test('deriveFacets platform: fixed order DOS→Windows→Apple II→未分類', () => {
  const P = [
    { platform_note: 'Windows' }, { platform_note: 'Apple II' },
    { platform_note: 'DOS' }, { platform_note: 'DOS' }, { platform_note: null },
  ].map((g, i) => ({ id:'p'+i, title_zh:'x', year:null, publisher_tw:[], ...g }));
  assert.deepEqual(deriveFacets(P).platform.map(o => o.value), ['DOS', 'Windows', 'Apple II', NONE]);
});

test('applyFacets platform / dev status toggles (adult, release)', () => {
  const D = [
    { id:'d1', platform_note:'DOS', adult:true },
    { id:'d2', platform_note:'Windows', release_status:'unreleased' },
    { id:'d3', platform_note:'Windows' },
  ].map(g => ({ title_zh:'x', year:null, publisher_tw:[], ...g }));
  assert.deepEqual(applyFacets(D, { platform:['DOS'] }).map(g => g.id), ['d1']);
  assert.deepEqual(applyFacets(D, { platform:['Windows'] }).map(g => g.id), ['d2', 'd3']);
  assert.deepEqual(applyFacets(D, { adult:['18禁'] }).map(g => g.id), ['d1']);
  assert.deepEqual(applyFacets(D, { release:['未發售'] }).map(g => g.id), ['d2']);
});

test('toIndexRecord: platform_note always; adult/release_status only when non-default', () => {
  const a = toIndexRecord({ id:'x', title_zh:'x', platform_note:'DOS', adult:true, release_status:'unreleased' });
  assert.equal(a.platform_note, 'DOS');
  assert.equal(a.adult, true);
  assert.equal(a.release_status, 'unreleased');
  const b = toIndexRecord({ id:'y', title_zh:'y', release_status:'released' });
  assert.equal(b.platform_note, null);
  assert.equal('adult' in b, false);
  assert.equal('release_status' in b, false);
});

test('vendorsOf merges developer + publisher_tw', () => {
  assert.deepEqual(vendorsOf(G[1]), ['KOEI', '智冠']);
});

test('applyFacets: AND across facets, OR within, 未分類 bucket', () => {
  assert.equal(applyFacets(G, { genre:['RPG'] }).length, 1);
  assert.equal(applyFacets(G, { genre:['RPG','SLG'] }).length, 2);
  assert.equal(applyFacets(G, { vendor:['智冠'] }).length, 1);
  assert.equal(applyFacets(G, { genre:[NONE] }).length, 1);
  assert.equal(applyFacets(G, { genre:['RPG'], loc:['B'] }).length, 0);
});

test('sortGames year asc puts null last, desc reverses', () => {
  assert.deepEqual(sortGames(G,'year','asc').map(g=>g.id), ['cdg-2','cdg-1','cdg-3']);
  assert.deepEqual(sortGames(G,'year','desc').map(g=>g.id), ['cdg-3','cdg-1','cdg-2']);
});

test('sortGames id sorts by numeric catalog id', () => {
  const games = [
    { id:'cdg-10', title_zh:'十', publisher_tw:[] },
    { id:'cdg-2', title_zh:'二', publisher_tw:[] },
    { id:'cdg-1', title_zh:'一', publisher_tw:[] },
  ];
  assert.deepEqual(sortGames(games,'id','asc').map(g=>g.id), ['cdg-1','cdg-2','cdg-10']);
  assert.deepEqual(sortGames(games,'id','desc').map(g=>g.id), ['cdg-10','cdg-2','cdg-1']);
});

test('paginate', () => {
  const r = paginate(G, 1, 2);
  assert.equal(r.items.length, 2);
  assert.equal(r.pages, 2);
  assert.equal(r.total, 3);
});

test('deriveFacets counts incl 未分類', () => {
  const f = deriveFacets(G);
  const genre = Object.fromEntries(f.genre.map(o => [o.value, o.count]));
  assert.equal(genre['RPG'], 1);
  assert.equal(genre[NONE], 1);
});

test('toIndexRecord keeps only index fields', () => {
  const r = toIndexRecord(G[0]);
  assert.deepEqual(
    Object.keys(r).sort(),
    ['developer','genre','id','localization_level','platform_note','published','publisher_tw','title_aliases','title_zh','year']
  );
});

const H = [
  { id:'a', title_zh:'仙劍1', year:1995, developer:'大宇', publisher_tw:['大宇'], genre:'RPG', series:'仙劍奇俠傳' },
  { id:'b', title_zh:'仙劍2', year:2002, developer:'大宇', publisher_tw:[], genre:'RPG', series:'仙劍奇俠傳' },
  { id:'c', title_zh:'三國志2', year:1995, developer:'KOEI', publisher_tw:['智冠'], genre:'HSG', series:null },
];

test('seriesOf', () => {
  assert.equal(seriesOf(H[0]), '仙劍奇俠傳');
  assert.equal(seriesOf(H[2]), null);
});

test('groupBy scalar and array keyFn', () => {
  const byGenre = groupBy(H, g => g.genre);
  assert.equal(byGenre.get('RPG').length, 2);
  const byVendor = groupBy(H, vendorsOf);   // array keyFn
  assert.equal(byVendor.get('大宇').length, 2);
  assert.equal(byVendor.get('智冠').length, 1);
});

test('distinctValues counts, sorted desc, skips null', () => {
  const dv = distinctValues(H, g => g.genre);
  assert.deepEqual(dv[0], { value: 'RPG', count: 2 });
  assert.equal(dv.find(d => d.value === 'HSG').count, 1);
});

test('distinctValues dedups per game (vendorsOf dev==pub not double-counted)', () => {
  const dv = distinctValues(H, vendorsOf);   // H[0] is dev 大宇 AND publisher 大宇
  assert.equal(dv.find(d => d.value === '大宇').count, 2);   // games a,b — not 3
});

test('relatedFor: same series/company/year, excludes self, caps', () => {
  const r = relatedFor(H[0], H);
  assert.deepEqual(r.sameSeries.map(g => g.id), ['b']);       // 仙劍2
  assert.deepEqual(r.byVendor.map(v => v.vendor), ['大宇']);  // one block per vendor
  assert.deepEqual(r.byVendor[0].games.map(g => g.id), ['b']); // 大宇's other game
  assert.ok(!r.sameSeries.some(g => g.id === 'a'));           // no self
});

test('relatedFor byVendor: foreign developer excluded, TW publisher kept', () => {
  const F = [
    { id:'x', developer:'姬屋', developer_region:'JP', publisher_tw:['天堂鳥'], year:1995, series:null },
    { id:'y', developer:'姬屋', developer_region:'JP', publisher_tw:['天堂鳥'], year:1996, series:null },
  ];
  const r = relatedFor(F[0], F);
  assert.deepEqual(r.byVendor.map(v => v.vendor), ['天堂鳥']);   // not 姬屋 (foreign dev)
  assert.deepEqual(r.byVendor[0].games.map(g => g.id), ['y']);
});

test('relatedFor byVendor: TW dev + TW publisher → developer block only', () => {
  const T = [
    { id:'p', developer:'TGL', developer_region:'TW', publisher_tw:['智冠'], year:1998, series:null },
    { id:'q', developer:'TGL', developer_region:'TW', publisher_tw:[], year:1999, series:null },
    { id:'r', developer:'某社', developer_region:'TW', publisher_tw:['智冠'], year:1998, series:null },
  ];
  const r = relatedFor(T[0], T);
  assert.deepEqual(r.byVendor.map(v => v.vendor), ['TGL']);     // 智冠 publisher block skipped
  assert.deepEqual(r.byVendor[0].games.map(g => g.id), ['q']);  // TGL's own game, not 智冠-published r
});

test('yearRange', () => {
  assert.deepEqual(yearRange(H), { min: 1995, max: 2002 });
  assert.equal(yearRange([{ year: null }]), null);
});

test('topValue returns most common', () => {
  assert.equal(topValue(H, g => g.developer), '大宇');   // a,b 大宇 vs c KOEI
});

test('box facet: complete boxes match both values, partial only 360°', () => {
  const six = { id: 'a', media: ['front','back','left','right','top','bottom'].map(f => ({ kind: `box-${f}` })) };
  const strips = { id: 'b', media: [{ kind: 'box-front' }, { kind: 'box-back', box_faces: { left: [0,0,.1,1], right: [.9,0,.1,1] } }] };
  const flat = { id: 'c', media: [{ kind: 'box-front' }, { kind: 'box-back' }] };
  const ids = v => applyFacets([six, strips, flat], { box: [v] }).map(g => g.id);
  assert.deepEqual(ids('六面實拍'), ['a']);
  assert.deepEqual(ids('360° 檢視'), ['a', 'b']);
  assert.equal(toIndexRecord({ id: 'x', title_zh: 'x', media: six.media }).box, 'complete');
});
