import { describe, expect, it } from 'vitest';
import workflow from '../../docs/n8n/nightly-close.json';

const builder = workflow.nodes.find(n => n.name === 'Build payloads')?.parameters.jsCode;
if (!builder) throw new Error('Missing payload builder');
const start = builder.indexOf('// Yahoo search often');
const block = builder.slice(start, builder.indexOf('// 6) Wider markets', start));
const cutoff = 1796620800;
const story = (overrides = {}) => ({ title:'Northern Star announces project update', publisher:'PR Newswire',
  link:'https://finance.yahoo.com/news/project-update.html', relatedTickers:['NST.AX'], providerPublishTime:cutoff - 100, ...overrides });
function run(news: unknown[]) {
  const items: Record<string, {news: unknown; newsArticles?:unknown[]; announcements: unknown[]}> = {NST:{news:null,announcements:[]}, BHP:{news:null,announcements:[]}, CBA:{news:null,announcements:[]}};
  const symbols = [{symbol:'NST.AX',code:'NST',name:'Northern Star Resources'}, {symbol:'BHP.AX',code:'BHP',name:'BHP Group'}, {symbol:'CBA.AX',code:'CBA',name:'Commonwealth Bank'}];
  const dt = {toFormat: () => '2026-12-07'};
  // Deliberately omit URL: the workflow must also work in the n8n Code sandbox.
  new Function('$','items','symbols','lastIdx','DateTime','TZ','closeDate','console','URL',block)(
    () => ({all:() => news.map(n => ({json:{news:[n]}}))}), items, symbols,
    {dt:{set:() => ({toSeconds:() => cutoff})}}, {fromSeconds:() => dt}, 'Australia/Sydney','Mon 7 Dec 2026',{log:() => {}},undefined);
  return items;
}
describe('Yahoo news attribution', () => {
  it('finds an exact ASX match from any search, without relying on item position or URL global', () => {
    expect(run([story()])['NST']?.news).toMatchObject({headline:'Northern Star announces project update',source:'PR Newswire'});
    expect(run([story()])['CBA']?.news).toBeNull();
  });
  it('allows a dual-listing tag only with explicit ASX identity in the headline', () => {
    expect(run([story({title:'BHP (ASX:BHP) project update', relatedTickers:['BHP']})])['BHP']?.news).not.toBeNull();
    expect(run([story({title:'BHP project update', relatedTickers:['BHP']})])['BHP']?.news).toBeNull();
  });
  it('rejects unsafe URLs, future news, stale news and other-exchange tickers', () => {
    for (const changes of [{link:'javascript:alert(1)'},{link:'https://user:password@finance.yahoo.com/x'},
      {link:'https://finance.yahoo.com\\@evil.test/x'},{providerPublishTime:cutoff+1},
      {providerPublishTime:cutoff-31*86400},{relatedTickers:['NST.L']}]) {
      expect(run([story(changes)])['NST']?.news).toBeNull();
    }
  });
  it('keeps announcements disabled even when Yahoo supplies a wire release', () => {
    const release = story({title:'Northern Star Resources announces project update'});
    expect(run([release])['NST']?.announcements).toHaveLength(0);
    expect(run([story({publisher:'Reuters'})])['NST']?.announcements).toHaveLength(0);
    expect(run([story({title:'Another Company announces project update'})])['NST']?.announcements).toHaveLength(0);
    expect(run([story({title:'Another Company acquires a stake in Northern Star Resources'})])['NST']?.announcements).toHaveLength(0);
    expect(run([story({title:'Market forecast profiling Northern Star Resources and other miners'})])['NST']?.announcements).toHaveLength(0);
  });
  it('deduplicates releases and leaves absent news empty', () => {
    const release = story({title:'Northern Star Resources announces project update'});
    expect(run([release,release])['NST']?.announcements).toHaveLength(0);
    expect(run([release,release])['NST']?.newsArticles).toHaveLength(1);
    expect(run([])['NST']?.news).toBeNull();
  });
  it('searches company names and logs coverage without changing the trading schedule', () => {
    const search = workflow.nodes.find(n => n.name === 'Fetch attributable ticker news');
    expect(search?.parameters.queryParameters?.parameters.find(p => p.name === 'q')?.value).toContain('json.name');
    expect(block).toContain('tickersWithNews');
  });
  it('retains five separately matched articles and genuine excerpts without boilerplate',()=>{
    const stories=Array.from({length:6},(_,i) => story({title:`Northern Star update ${i}`,link:`https://finance.yahoo.com/news/${i}`,description:'Production remained steady.',providerPublishTime:cutoff-i-1}));
    const data=run(stories)['NST'];
    expect(data?.newsArticles).toHaveLength(5);
    expect(data?.news).toMatchObject({headline:'Northern Star update 0',excerpt:'Production remained steady.',why:'Production remained steady.'});
    expect(run([story()])['NST']?.news).toMatchObject({excerpt:'',why:''});
  });
  it('retains older dated company news for thirty days without making it today’s news',()=>{
    expect(run([story({providerPublishTime:cutoff-9*86400})])['NST']?.news).not.toBeNull();
    expect(run([story({providerPublishTime:cutoff-30*86400})])['NST']?.news).not.toBeNull();
    expect(run([story({providerPublishTime:cutoff-30*86400-1})])['NST']?.news).toBeNull();
  });
});
