import { meaningfulArticleText } from '../../src/lib/article-content.js';
import { canonicalNewsKey } from '../../src/lib/news-key.js';
import { extractNewsImage, coverForCategory } from '../../src/lib/news-images.js';

const googleNewsFeed = query => `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-US&gl=US&ceid=US:en`;

export const FEEDS = [
  ['Oil Markets','oil',googleNewsFeed('site:reuters.com (oil OR Brent OR WTI OR OPEC) when:7d'),'major'],
  ['Crypto Markets','crypto',googleNewsFeed('site:coindesk.com (bitcoin OR ethereum OR crypto) when:7d'),'specialist'],
  ['Reuters Markets','markets',googleNewsFeed('site:reuters.com (markets OR Federal Reserve OR inflation) (dollar OR gold OR silver OR Nasdaq OR Dow) when:7d'),'major'],
  ['Reuters Forex','forex',googleNewsFeed('site:reuters.com (EUR/USD OR GBP/USD OR euro OR sterling OR dollar) when:7d'),'major'],
  ['Reuters Metals','metals',googleNewsFeed('site:reuters.com (gold OR silver OR XAU OR XAG) markets when:7d'),'major'],
  ['Reuters US Indices','indices',googleNewsFeed('site:reuters.com (Nasdaq OR "Dow Jones" OR "Wall Street") when:7d'),'major'],
  ['BBC Business','markets','https://feeds.bbci.co.uk/news/business/rss.xml','major'],
  ['DW Business','markets','https://rss.dw.com/rdf/rss-en-bus','major',8000],
  ['CNBC Markets','indices','https://www.cnbc.com/id/100003114/device/rss/rss.html','major'],
  ['MarketWatch','indices','https://feeds.content.dowjones.io/public/rss/mw_topstories','major'],
  ['Euronews Business','indices','https://www.euronews.com/rss?level=theme&name=business','major',8000],
  ['Financial Times Markets','indices','https://www.ft.com/markets?format=rss','major',8000],
  ['FXStreet','forex','https://www.fxstreet.com/rss/news','specialist'],
  ['ForexLive','forex','https://www.forexlive.com/feed/news','specialist'],
  ['Federal Reserve','markets','https://www.federalreserve.gov/feeds/press_monetary.xml','official',8000],
  // Official Fed RSS feeds: releases, all speeches, and Warsh-specific remarks.
  ['Federal Reserve News','markets','https://www.federalreserve.gov/feeds/press_all.xml','official',9000,'fed-official',14],
  ['Federal Reserve Speeches','markets','https://www.federalreserve.gov/feeds/speeches.xml','official',9000,'fed-official',30],
  ['Chairman Warsh Speeches','markets','https://www.federalreserve.gov/feeds/speeches.xml','official',9000,'fed-warsh',120],
  ['Chairman Warsh Testimony','markets','https://www.federalreserve.gov/feeds/testimony.xml','official',9000,'fed-warsh',120],
  ['European Central Bank','forex','https://www.ecb.europa.eu/rss/press.html','official',8000],
  ['Bank of England','forex','https://www.bankofengland.co.uk/rss/news','official',8000],
  ['US Inflation (BLS)','markets','https://www.bls.gov/feed/cpi.rss','official',11000],
  ['US Employment (BLS)','markets','https://www.bls.gov/feed/empsit.rss','official',11000],
  ['US Economy (BEA)','markets','https://apps.bea.gov/rss/rss.xml','official',11000],
  ['Reuters Global Conflict','geopolitics',googleNewsFeed('site:reuters.com (war OR strikes OR missile OR ceasefire OR sanctions) when:7d'),'major'],
  // Dedicated coverage for US decisions, Saudi regional conflict and oil/market risk.
  ['Trump White House','geopolitics',googleNewsFeed('site:whitehouse.gov Trump (Iran OR Saudi OR Iraq OR oil OR tariffs OR economy OR sanctions) when:7d'),'official',9000,'priority-trump',7],
  ['Trump Reuters','geopolitics',googleNewsFeed('site:reuters.com Trump (Iran OR Saudi OR Iraq OR missiles OR ceasefire OR oil OR tariffs) when:3d'),'major',9000,'priority-trump',5],
  ['Trump Announcements','geopolitics',googleNewsFeed('("Trump" OR "White House") (Iran OR Saudi OR Iraq OR war OR oil OR sanctions OR dollar OR tariffs) when:3d'),'curated',9000,'priority-trump',5],
  ['Saudi War Updates','geopolitics',googleNewsFeed('(Saudi OR Riyadh OR Abha OR Jeddah) (Houthi OR Houthis OR Yemen OR missiles OR attacks OR airstrike) when:3d'),'curated',9000,'priority-conflict',5],
  ['Reuters Saudi War','geopolitics',googleNewsFeed('site:reuters.com (Saudi OR Riyadh OR Yemen) (Houthis OR missiles OR attacks OR war) when:7d'),'major',9000,'priority-conflict',7],
  ['CENTCOM Official News','geopolitics',googleNewsFeed('site:centcom.mil (Iran OR Iraq OR missile OR military OR operation OR strike) when:14d'),'official',9000,'priority-conflict',14],
  ['US Treasury Sanctions','geopolitics','https://home.treasury.gov/news/press-releases','official',12000,'treasury-html'],
  ['NBC News World','geopolitics','https://feeds.nbcnews.com/nbcnews/public/world','major',10000,'iran-us-direct'],
  ['BBC War','geopolitics','https://feeds.bbci.co.uk/news/world/middle_east/rss.xml','major',7000],
  ['Al Jazeera War','geopolitics','https://www.aljazeera.com/xml/rss/all.xml','major',7000],
  ['Guardian Iran','geopolitics','https://www.theguardian.com/world/iran/rss','major',9000,'iran-us-direct'],
  ['NPR World','geopolitics','https://feeds.npr.org/1004/rss.xml','major',9000,'iran-us-direct'],
  ['FXStreet Metals','metals','https://www.fxstreet.com/rss/news','specialist'],
  ['Reuters Iran-US Conflict','geopolitics',googleNewsFeed('site:reuters.com (Iran AND (US OR "United States")) (attack OR airstrike OR missile OR military OR ceasefire OR Hormuz) when:3d'),'major'],
  ['Reuters Middle East Conflict','geopolitics',googleNewsFeed('site:reuters.com (Israel OR Gaza OR Lebanon OR Syria OR Iraq OR Houthi) (attack OR strike OR missile OR fighting OR ceasefire) when:3d'),'major'],
  ['AP Middle East Conflict','geopolitics',googleNewsFeed('site:apnews.com (Iran OR Israel OR Gaza OR Lebanon OR Syria OR Iraq OR Houthi) (attack OR strike OR missile OR fighting OR ceasefire) when:3d'),'major'],
  ['CBS News World','geopolitics','https://www.cbsnews.com/latest/rss/world','major',11000,'iran-us-direct'],
  ['Iran International','geopolitics','https://www.iranintl.com/en/feed','specialist',10000,'iran-us-direct'],
  ['Red Sea and Hormuz Risk','geopolitics',googleNewsFeed('("Red Sea" OR Hormuz OR Houthi) (shipping OR blockade OR strike OR oil) when:14d'),'curated'],
  ['CENTCOM Updates','geopolitics','https://www.dvidshub.net/rss/unit/72','official',8000,'centcom-dvids',14],
  ['Iraq Latest','iraq','https://news.google.com/rss/search?q=Iraq%20OR%20Baghdad%20OR%20Kurdistan%20when%3A7d&hl=en-US&gl=US&ceid=US:en','curated'],
  ['Iraq Economy','iraq',googleNewsFeed('Iraq (economy OR budget OR oil OR dinar OR banking OR salaries) when:14d'),'curated'],
  ['Iraq Dinar and CBI','iraq',googleNewsFeed('Iraq (dinar OR CBI OR "central bank" OR dollar market OR banking) when:14d'),'curated'],
  ['Reuters Iraq Economy','iraq',googleNewsFeed('site:reuters.com Iraq (economy OR oil OR budget OR dinar OR Kurdistan) when:30d'),'major'],
  ['AP Iraq Economy','iraq',googleNewsFeed('site:apnews.com Iraq (economy OR oil OR budget OR Kurdistan) when:30d'),'major'],
  ['INA Iraq Economy','iraq',googleNewsFeed('site:ina.iq/en Iraq (economy OR budget OR oil OR dinar OR investment) when:30d'),'official'],
  ['Shafaq Economy','iraq','https://shafaq.com/rss/en/Economy','local'],
  ['Iraq Dollar Live','iraq',googleNewsFeed('(Iraq OR Baghdad OR Erbil OR Kurdistan) (dollar OR dinar OR "exchange rate" OR "USD/IQD") when:3d'),'curated',9000,'priority-iraq',7],
  ['Iraq Dollar Reaction','iraq',googleNewsFeed('(Iraq OR Baghdad OR Erbil) (dinar OR dollar OR devaluation) (protests OR traders OR public OR parliament OR prices) when:7d'),'curated',9000,'priority-iraq',7],
  ['Shafaq USD-IQD','iraq',googleNewsFeed('site:shafaq.com/en/Economy/ (dollar OR dinar OR "USD/IQD" OR devaluation) when:7d'),'local',9000,'priority-iraq',7],
  ['Rudaw Economy','iraq',googleNewsFeed('site:rudaw.net/english Iraq Kurdistan (economy OR oil OR budget OR salaries) when:30d'),'local'],
  ['Kurdistan24 Economy','iraq',googleNewsFeed('site:kurdistan24.net/en Iraq Kurdistan (economy OR oil OR budget OR salaries) when:30d'),'local'],
  ['Iraq Business News','iraq','https://www.iraq-businessnews.com/feed/','specialist'],
  ['Central Bank of Iraq','iraq',googleNewsFeed('site:cbi.iq (dinar OR banking OR monetary OR dollar) when:60d'),'official']
].map(([source, category, url, tier, timeoutMs, format, maxAgeDays]) => ({ source, category, url, tier, timeoutMs, format, maxAgeDays }));

const MAX_FEEDS_PER_REQUEST = 22;
const FETCH_CONCURRENCY = 11;
const BATCH_COUNT = Math.ceil(FEEDS.length / MAX_FEEDS_PER_REQUEST);
// Fast mode uses first-party direct RSS/Atom sources observed returning valid
// live items in the 2026-11-12 production audit. Google News RSS search currently
// returns 503 or times out from this Cloudflare runtime. Keep those sources in
// the full catalogue for future recovery; do NOT invent or relabel articles.
// It is normal for some official feeds to have no recent relevant posts.
const FAST_FEED_SOURCES = [
  'Shafaq Economy',
  'Iraq Business News',
  'BBC Business',
  'BBC War',
  'Al Jazeera War',
  'Guardian Iran',
  'Iran International',
  'CBS News World',
  'CENTCOM Updates',
  'Federal Reserve News',
  // Dedicated Warsh feeds avoid surfacing unrelated remarks by officials.
  'Chairman Warsh Speeches',
  'Chairman Warsh Testimony',
  'European Central Bank',
  'US Inflation (BLS)',
  'Financial Times Markets',
  'MarketWatch',
  'CNBC Markets',
  'FXStreet',
  'FXStreet Metals',
  'Euronews Business'
];
const FAST_FEED_TIMEOUT_MS = 9000;
const FAST_BATCH_BUDGET_MS = 10000; // Overall budget; never wait for serial publisher fallbacks.
const FULL_FEED_TIMEOUT_MS = 8000;
// Cap ONLY the optional publisher-search fallback. Do not shorten the
// primary high-priority Iraq/Reuters Google News feeds: some valid reports
// from those sources required nearly 9 seconds in the live production audit.
const PUBLISHER_SEARCH_FALLBACK_TIMEOUT_MS = 3500;
const FAST_CACHE_TTL = 60;
const FULL_CACHE_TTL = 120;
const SOURCE_CACHE_TTL = 60;
const MAX_FEED_BYTES = 768 * 1024;
const NEWS_MAX_AGE_MS = 3 * 24 * 60 * 60 * 1000;
const NEWS_MAX_FUTURE_MS = 24 * 60 * 60 * 1000;
const IRAQ_TERMS = /\b(iraq|iraqi|baghdad|kurdistan|erbil|sulaimani|sulaymaniyah|duhok|dohuk|basra|mosul|dinar|iqd|cbi|somo|rafidain|rasheed|krg)\b|central bank of iraq|iraq business/i;
// Kurdish Sorani and Arabic words from original regional publisher feeds.
// Do not discard genuine local stories merely because the headline is not English.
const IRAQ_LOCAL_TERMS = /(?:عێراق|العراق|هەولێر|أربيل|اربيل|بغداد|بەغدا|کوردستان|كردستان|سلێمانی|السليمانية|دهۆک|دهوك|کرکووک|کەرکووک|كركوك|هەڵەبجە|حلبجة)/u;
const IRAQ_LOCAL_ECONOMY_TERMS = /(?:ئابووری|اقتصاد|نەوت|نفط|دینار|دينار|دۆلار|دولار|بودجە|موازنة|بانک|بنك|مووچە|رواتب|بازاڕ|أسواق|سوق|مصرف|تجارة|استثمار|صادرات|هاوردە|هاوردن|هەناردە|گومرگ|جمارك|الكمارك|باج|ضرائب|وزە|طاقة|بەرهەمهێنان|إنتاج|انتاج)/u;
// Category cover images are served from Hawal itself so they're available without external CDNs.

const highWords = ['fed','fomc','cpi','nfp','rate decision','interest rate','war','attack','airstrike','strike','strikes','sanction','sanctions','missile','drone','weapon','weapons','terrorism','terrorist','ceasefire','invasion','conflict','blockade','strait of hormuz','centcom','irgc','opec','central bank','recession','inflation','gdp','oil exports','central bank of iraq','trump','tariff','white house','iraq','baghdad','kurdistan','dinar','cbi','somo','budget','salary','salaries','oil revenue','basra','ceyhan','rafidain','rasheed','ukraine','russia','israel','iran','tehran','gaza','lebanon','red sea','houthi','nato'];
const mediumWords = ['pmi','retail sales','speech','claims','forecast','budget','trade','earnings','inventory','election','lawsuit','pipeline','exports','banking','investment','customs','taxes','ports','development road','private sector','electricity','gas imports','defense','military','shipping','supply chain','security','diplomacy'];
const assetRules = [
  ['USD/IQD',['iraq','baghdad','kurdistan','dinar','iqd','cbi','central bank of iraq','budget','salary','salaries','banking','oil revenue','erbil','sulaimani','duhok']],
  ['EUR/USD',['eur/usd','euro','ecb','eurozone','european central bank']],
  ['GBP/USD',['gbp/usd','sterling','pound','bank of england','boe','uk economy','british economy']],
  ['XAU/USD',['gold','xau','bullion','safe haven']],
  ['XAG/USD',['silver','xag','precious metals']],
  ['DOW JONES',['dow','dow jones','djia','industrial average','wall street']],
  ['NASDAQ',['nasdaq','technology stocks','tech stocks','wall street']]
];
const WAR_TERMS = /\b(war|conflict|attack|airstrike|strike|strikes|missile|drone|weapon|weapons|arms|terrorism|terrorist|invasion|ceasefire|truce|blockade|military|sanction|sanctions|houthi|nato|centcom|irgc)\b|strait of hormuz|red sea/i;
const CONFLICT_EVENT_TERMS = /\b(war|conflict|attack|attacks|airstrike|airstrikes|strike|strikes|missile|missiles|drone|drones|fighting|clash|clashes|invasion|ceasefire|truce|blockade|bombing|bombardment|shelling|explosion)\b|under fire|opens? fire/i;
const CONFLICT_DEVELOPMENT_TERMS = /\b(war|conflict|hostilities|attack|attacks|airstrike|airstrikes|strike|strikes|missile|missiles|drone|drones|ceasefire|truce|blockade|sanction|sanctions|escalation|de-escalation|deescalation|peace|deal|agreement|talk|talks|negotiation|negotiations|standoff|stand-off|crisis|threat|ultimatum)\b|strait of hormuz|\bhormuz\b/i;
const IRAN_TERMS = /\b(iran|iranian|tehran|irgc)\b|strait of hormuz|\bhormuz\b/i;
const MIDDLE_EAST_TERMS = /\b(iran|iranian|tehran|irgc|israel|israeli|gaza|hamas|west bank|lebanon|lebanese|hezbollah|syria|syrian|iraq|iraqi|yemen|yemeni|houthi|gulf|qatar|jordan|amman|saudi|uae|bahrain|oman)\b|middle east|strait of hormuz|red sea/i;
// Narrow additions for general business feeds. Do not loosen geopolitics,
// metals, government release, age, or publisher-specific rules.
const ENERGY_COST_TERMS = /\b(?:petrol|gasoline|diesel|fuel|electricity|energy)\s+(?:prices?|costs?|bills?|tariffs?)\b|\b(?:prices?|costs?|bills?)\s+(?:of|for)\s+(?:petrol|gasoline|diesel|fuel|electricity|energy)\b/i;
const FOCUS_MARKET_TERMS = /\b(iqd|dinar|cbi|iraq|baghdad|kurdistan|euro|ecb|sterling|pound|boe|gold|silver|xau|xag|bullion|nasdaq|dow|djia|stocks|equities|inflation|cpi|nfp|fomc|fed|rates|dollar|forex|tariff|recession|gdp|opec|pce|employment|payrolls)\b|eur\/usd|gbp\/usd|usd\/iqd|interest rate|central bank|wall street|oil revenue|federal reserve|bank of england|european central bank|personal income|trade deficit|economic growth|gross domestic product/i;
const TRUSTED_PUBLISHERS = /\b(reuters|associated press|ap news|bbc|al jazeera|bloomberg|cnbc|financial times|wall street journal|washington post|new york times|guardian|dw|france 24|cnn|nbc news|cbs news|abc news|npr|pbs|euronews|the national|u\.s\. department of the treasury|shafaq|rudaw|kurdistan24|iraqi news agency|ina|iraq business news)\b/i;
const FOREX_TERMS = /\b(euro|ecb|eurozone|sterling|pound|boe|britain|british|uk economy)\b|eur\/usd|gbp\/usd|european central bank|bank of england/i;
const METAL_TERMS = /\b(gold|silver|xau|xag|bullion)\b|precious metals|safe haven/i;
const INDEX_TERMS = /\b(nasdaq|dow|djia|stocks|equities|earnings|wall street)\b|dow jones|industrial average|technology stocks/i;
const US_MACRO_TERMS = /\b(fed|fomc|inflation|cpi|ppi|payroll|payrolls|jobs|employment|unemployment|gdp|retail sales|treasury|tariff|recession)\b|federal reserve|interest rate|rate cut|rate hike/i;
const TIER_WEIGHT = { official:36, major:32, local:28, specialist:22, curated:17 };

// Decode ordinary RSS entities and at most two nested encoding layers
// (e.g. &amp;nbsp;) without leaving raw markup in news headings.
export function decodeNewsText(value = '') {
  let text = String(value).replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
  const named = { nbsp:' ', amp:'&', quot:'"', apos:"'", lt:'<', gt:'>', rsquo:"'",
    lsquo:"'", ldquo:'"', rdquo:'"', mdash:'—', ndash:'–', hellip:'…', bull:'•',
    euro:'€', pound:'£', copy:'©', reg:'®', trade:'™', laquo:'«', raquo:'»' };
  for (let pass = 0; pass < 3; pass++) {
    const next = text.replace(/&#x([0-9a-f]+);|&#(\d+);|&(nbsp|amp|quot|apos|lt|gt|rsquo|lsquo|ldquo|rdquo|mdash|ndash|hellip|bull|euro|pound|copy|reg|trade|laquo|raquo);/gi,
      (match, hex, decimal, entity) => {
        if (hex || decimal) {
          const point = Number.parseInt(hex || decimal, hex ? 16 : 10);
          return Number.isInteger(point) && point > 0 && point <= 0x10ffff &&
            !(point >= 0xd800 && point <= 0xdfff) ? String.fromCodePoint(point) : match;
        }
        return named[entity.toLowerCase()];
      });
    if (next === text) break;
    text = next;
  }
  // RSS descriptions/content:encoded may contain HTML paragraphs. Removing
  // tags without inserting boundaries fuses words (e.g. "Iraq.Baghdad").
  // Keep publisher words readable; do not invent or scrape article text.
  return text
    .replace(/<(?:script|style|svg)\b[^>]*>[\s\S]*?<\/(?:script|style|svg)>/gi, ' ')
    .replace(/<\/?(?:p|div|li|ul|ol|section|article|h[1-6]|blockquote)\b[^>]*>/gi, ' ')
    .replace(/<br\b[^>]*\/?\s*>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
}
const decode = decodeNewsText;
const extractTag = (xml, tag) => decode(xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'))?.[1] || '');
const extractLink = xml => extractTag(xml,'link') || decode(xml.match(/<link[^>]+href=["']([^"']+)/i)?.[1] || '');
// RSS image extraction lives in news-images.js and understands thumbnails, enclosures and HTML images.
const cleanGoogleTitle = title => title.replace(/\s+-\s+[^-]{2,80}$/,'').trim();
const sourceFromGoogleTitle = (title, fallback) => title.split(' - ').length > 1 ? title.split(' - ').at(-1).trim() : fallback;

function analyze(item){
  const text = `${item.title} ${item.summary} ${item.source} ${item.category}`.toLowerCase();
  const impact = highWords.some(w=>text.includes(w)) ? 'high' : mediumWords.some(w=>text.includes(w)) ? 'medium' : 'low';
  const sentiment = /(falls|drops|war|attack|weak|recession|sanction|tariff|lawsuit|clash|explosion|strike|missile|drone|invasion|conflict|blockade)/i.test(text) ? 'bearish' : /(rises|gains|strong|growth|beats|surges|deal|approval|agreement|ceasefire|truce)/i.test(text) ? 'bullish' : 'neutral';
  const iraqImpact = /(iraq|baghdad|kurdistan|erbil|sulaimani|duhok|basra|mosul|iqd|dinar|central bank of iraq|cbi|shafaq|rudaw|kurdistan24|iraqi)/i.test(text);
  const effects = marketEffects(text, sentiment, iraqImpact);
  const affected = [...new Set([
    ...assetRules.filter(([,words])=>words.some(word=>text.includes(word))).map(([asset])=>asset),
    ...effects.map(effect=>effect.asset)
  ])];
  return { impact, sentiment, assets: affected.length ? affected : ['NASDAQ', 'DOW JONES'], effects, iraqImpact };
}

export function conflictRegionFor(item){
  const text = `${item.title} ${item.summary} ${item.source} ${item.sourceGroup || ''}`.toLowerCase();
  if(isIranUsDevelopment(item)) return 'usIran';
  if(!CONFLICT_EVENT_TERMS.test(text) || !MIDDLE_EAST_TERMS.test(text)) return null;
  if(/\b(gaza|hamas|west bank|israel|israeli)\b/i.test(text)) return 'gazaIsrael';
  if(/\b(lebanon|lebanese|hezbollah|beirut)\b/i.test(text)) return 'lebanon';
  if(/\b(yemen|yemeni|houthi)\b|red sea/i.test(text)) return 'redSea';
  if(/\b(iraq|iraqi|baghdad|syria|syrian|damascus)\b/i.test(text)) return 'iraqSyria';
  return 'middleEast';
}

function mentionsUnitedStates(value=''){
  return /(?:^|[^A-Za-z])(?:US|USA|U\.S\.?)(?=[^A-Za-z]|$)/.test(value)
    || /\b(united states|american|pentagon|centcom|white house|trump|rubio)\b/i.test(value);
}

function isIranUsDevelopment(item){
  const text = `${item.title || ''} ${item.summary || ''} ${item.content || ''}`;
  return IRAN_TERMS.test(text) && mentionsUnitedStates(text) && CONFLICT_DEVELOPMENT_TERMS.test(text);
}

function marketEffects(text, sentiment, iraqImpact){
  const effects = [];
  const add = (asset, direction, reason) => {
    if(!effects.some(effect=>effect.asset === asset)) effects.push({ asset, direction, reason });
  };
  const relief = /ceasefire|truce|peace deal|de-escalation|deescalation/i.test(text);
  const conflict = WAR_TERMS.test(text);
  const regional = /iraq|iran|middle east|gulf|hormuz|red sea|houthi|israel|gaza|lebanon|syria/i.test(text);
  const hawkish = /rate hike|higher for longer|hawkish|hot inflation|inflation rises|strong jobs|strong payroll/i.test(text);
  const dovish = /rate cut|dovish|cooling inflation|inflation falls|weak jobs|weak payroll|economic slowdown/i.test(text);
  const positive = /rises?|gains?|strong|beats|surges?|record high|optimism|rally|climbs?|advances?|higher/i.test(text);
  const negative = /falls?|drops?|weak|slump|selloff|recession|cuts outlook|warning|loss|losses|lower|declines?|eases?|slides?/i.test(text);
  const localDollarUp = /(?:dollar|usd)[^.!?]{0,70}(?:rises?|gains?|higher|climbs?|surges?|edges? up)|(?:rises?|gains?|climbs?|surges?|edges? up)[^.!?]{0,70}(?:dollar|usd)/i.test(text);
  const localDollarDown = /(?:dollar|usd)[^.!?]{0,70}(?:falls?|drops?|lower|declines?|eases?|slides?|edges? lower)|(?:falls?|drops?|declines?|eases?|slides?|edges? lower)[^.!?]{0,70}(?:dollar|usd)/i.test(text);

  if(iraqImpact && (localDollarUp || localDollarDown)) add('USD/IQD', localDollarUp ? 'up' : 'down', 'iraqPolicy');
  if(conflict){
    add('XAU/USD', relief ? 'down' : 'up', relief ? 'deescalation' : 'safeHaven');
    add('XAG/USD', relief ? 'down' : 'up', relief ? 'deescalation' : 'safeHaven');
    add('NASDAQ', relief ? 'up' : 'down', relief ? 'deescalation' : 'riskOff');
    add('DOW JONES', relief ? 'up' : 'down', relief ? 'deescalation' : 'riskOff');
    if(regional || iraqImpact) add('USD/IQD', relief ? 'down' : 'up', relief ? 'deescalation' : 'regionalRisk');
  }
  if(hawkish || dovish){
    const dollarUp = hawkish && !dovish;
    add('EUR/USD', dollarUp ? 'down' : 'up', 'usRates');
    add('GBP/USD', dollarUp ? 'down' : 'up', 'usRates');
    add('XAU/USD', dollarUp ? 'down' : 'up', 'usRates');
    add('XAG/USD', dollarUp ? 'down' : 'up', 'usRates');
    add('NASDAQ', dollarUp ? 'down' : 'up', 'usRates');
  }
  if(/eur\/usd|euro|ecb|eurozone|european central bank/i.test(text)) add('EUR/USD', positive ? 'up' : negative ? 'down' : 'watch', 'euroPolicy');
  if(/gbp\/usd|sterling|pound|bank of england|\bboe\b|uk economy|british economy/i.test(text)) add('GBP/USD', positive ? 'up' : negative ? 'down' : 'watch', 'ukPolicy');
  if(/gold|xau|bullion/i.test(text)) add('XAU/USD', positive ? 'up' : negative ? 'down' : 'watch', 'preciousMetals');
  if(/silver|xag|precious metals/i.test(text)) add('XAG/USD', positive ? 'up' : negative ? 'down' : 'watch', 'preciousMetals');
  if(/nasdaq|technology stocks|tech stocks/i.test(text)) add('NASDAQ', sentiment === 'bullish' ? 'up' : sentiment === 'bearish' ? 'down' : 'watch', 'indexNews');
  if(/dow|dow jones|djia|industrial average/i.test(text)) add('DOW JONES', sentiment === 'bullish' ? 'up' : sentiment === 'bearish' ? 'down' : 'watch', 'indexNews');
  if(iraqImpact) add('USD/IQD', localDollarUp ? 'up' : localDollarDown ? 'down' : positive ? 'down' : negative ? 'up' : 'watch', 'iraqPolicy');
  if(!effects.length){
    add('NASDAQ', sentiment === 'bullish' ? 'up' : sentiment === 'bearish' ? 'down' : 'watch', 'marketNews');
    add('DOW JONES', sentiment === 'bullish' ? 'up' : sentiment === 'bearish' ? 'down' : 'watch', 'marketNews');
  }
  return effects.slice(0, 6);
}

function isIraqEconomy(item){
  const text = `${item.title} ${item.summary} ${item.source}`.toLowerCase();
  const group = String(item.sourceGroup || item.source || '');
  const iraqRelated = (IRAQ_TERMS.test(text) || IRAQ_LOCAL_TERMS.test(text)) || /^(?:IraqiNews|Iraq Business News)$/i.test(group);
  const articleText = `${item.title} ${item.summary}`;
  const explicitEconomy = /\b(economy|economic|oil|gas|opec|somo|budget|salary|salaries|dinar|iqd|bank|banking|cbi|finance|financial|investment|trade|customs|tax|stock|isx|securities|exports|imports|pipeline|power|electricity|agriculture|wheat|water|development|project|port|railway|private sector|jobs|unemployment|revenue|payroll|deficit|loan|dollar)\b/i.test(articleText)
    || IRAQ_LOCAL_ECONOMY_TERMS.test(articleText);
  const sports = /\b(?:football|soccer|basketball|league match)\b|وەرزش|تۆپی پێ|كرة القدم|مباراة رياضية/i.test(articleText);
  const economySource = /Economy|Dinar|Budget|Oil|Business|Banking|Finance|Investment|Stock|Trade|Power|Gas|Agriculture|Private Sector|KRG Budget|SOMO|Ministry|EIA|MEES|Iraq Oil Report|Central Bank/i.test(group);
  return iraqRelated && (explicitEconomy || (economySource && !sports));
}

function isFreshNewsItem(item, now = Date.now(), maxAgeMs = NEWS_MAX_AGE_MS){
  const publishedTime = Date.parse(item.publishedAt);
  return Number.isFinite(publishedTime)
    && publishedTime >= now - maxAgeMs
    && publishedTime <= now + NEWS_MAX_FUTURE_MS;
}

function isRelevantToFeed(item, feed){
  const text = `${item.title} ${item.summary}`;
  // The RSS itself comes from the Federal Reserve. Do not label Google or
  // unrelated officials' remarks as a speech by Chairman Warsh.
  if(feed.format === 'fed-warsh')
    return /\bwarsh\b/i.test(`${text} ${item.link}`)
      && /^https:\/\/(?:www\.)?federalreserve\.gov\/newsevents\/(?:speech|testimony)\//i.test(item.link);
  if(feed.format === 'fed-official')
    return /^https:\/\/(?:www\.)?federalreserve\.gov\/newsevents\//i.test(item.link);
  if(feed.tier === 'curated' && feed.url.includes('news.google.com') && !TRUSTED_PUBLISHERS.test(item.source)) return false;
  if(feed.format === 'priority-trump') return /\b(trump|white house|president|administration|tariff|sanction)\b/i.test(text)
    && /\b(iran|iraq|saudi|yemen|houthi|war|military|ceasefire|tariff|oil|economy|economic|dollar|market|sanction|trade|hormuz)\b/i.test(text);
  if(feed.format === 'priority-conflict') return CONFLICT_DEVELOPMENT_TERMS.test(text)
    && /\b(saudi|riyadh|abha|jeddah|yemen|houthi|iran|iraq|middle east|centcom|israel|lebanon|hormuz)\b/i.test(text);
  if(feed.format === 'priority-iraq') return (IRAQ_TERMS.test(text) || IRAQ_LOCAL_TERMS.test(text))
    && (/\b(dollar|dinar|usd|iqd|devaluation|exchange|currency|cbi|market|prices|protest|budget|bank|traders)\b/i.test(text) || IRAQ_LOCAL_ECONOMY_TERMS.test(text));
  if(feed.category === 'oil') return /\b(oil|crude|opec|brent|wti)\b/i.test(text);
  if(feed.category === 'crypto') return /\b(bitcoin|ethereum|crypto|btc|eth)\b/i.test(text);
  if(feed.category === 'iraq') return isIraqEconomy(item);
  if(feed.category === 'geopolitics'){
    if(feed.format === 'iran-us-direct'){
      if(feed.source === 'Guardian Iran' && item.link.includes('/commentisfree/')) return false;
      return isIranUsDevelopment(item);
    }
    return WAR_TERMS.test(text) || (/Iran-US/i.test(feed.source) && isIranUsDevelopment(item));
  }
  if(feed.category === 'forex') return FOREX_TERMS.test(text) || US_MACRO_TERMS.test(text);
  if(feed.category === 'metals') return METAL_TERMS.test(text) || US_MACRO_TERMS.test(text) || WAR_TERMS.test(text);
  if(feed.category === 'indices') return INDEX_TERMS.test(text) || US_MACRO_TERMS.test(text) || WAR_TERMS.test(text);
  return FOCUS_MARKET_TERMS.test(text) || (feed.category === 'markets' && ENERGY_COST_TERMS.test(text));
}

function itemKey(item){
  return canonicalNewsKey(item?.title);
}

function dedupeItems(items, seen = new Set()){
  const output = [];
  for(const item of items){
    const key = itemKey(item);
    if(!key || seen.has(key)) continue;
    seen.add(key);
    output.push(item);
  }
  return output;
}

function storyStrength(item, now = Date.now()){
  const ageHours = Math.max(0, (now - Date.parse(item.publishedAt || 0)) / 3600000);
  const recency = Math.max(0, 40 - ageHours * 1.5);
  const impact = item.intelligence?.impact === 'high' ? 20 : item.intelligence?.impact === 'medium' ? 9 : 0;
  const effects = Math.min(15, new Set((item.intelligence?.effects || []).map(effect => effect.asset)).size * 3);
  const complete = String(item.content || item.summary || '').length >= 240 ? 4 : 0;
  const localFocus = item.intelligence?.iraqImpact ? 5 : 0;
  return Math.max(0, Math.round((TIER_WEIGHT[item.sourceTier] || 14) + recency + impact + effects + complete + localFocus));
}

function latestFirst(items){
  return [...items]
    .map(item => ({ ...item, strengthScore: storyStrength(item) }))
    .sort((a,b)=>Date.parse(b.publishedAt)-Date.parse(a.publishedAt) || b.strengthScore-a.strengthScore);
}

async function readFeedBody(response, itemLimit){
  if(!response.body) return '';
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let text = '';
  let total = 0;
  while(true){
    const { done, value } = await reader.read();
    if(done){
      text += decoder.decode();
      return text;
    }
    total += value.byteLength;
    if(total > MAX_FEED_BYTES){
      await reader.cancel('feed response too large');
      throw new Error('feed response too large');
    }
    text += decoder.decode(value, { stream: true });
    if((text.match(/<\/(?:item|entry)>/gi) || []).length >= itemLimit){
      await reader.cancel('enough feed items received');
      return text;
    }
  }
}

function treasuryHtmlToFeedXml(html, feedUrl){
  const items = [...html.matchAll(/<div>\s*<span class="date-format"><time datetime="([^"]+)"[\s\S]*?<h3 class="featured-stories__headline"><a href="([^"]+)"[^>]*>([\s\S]*?)<\/a><\/h3>/gi)]
    .slice(0, 12)
    .map(([, publishedAt, path, rawTitle]) => {
      const title = decode(rawTitle).replaceAll(']]>', '] ]>');
      const link = new URL(path, feedUrl).toString().replaceAll('&', '&amp;');
      return `<item><title><![CDATA[${title}]]></title><link>${link}</link><description><![CDATA[${title}]]></description><pubDate>${publishedAt}</pubDate></item>`;
    });
  return `<rss><channel>${items.join('')}</channel></rss>`;
}

async function fetchFeedAttempt(feed, timeoutMs, batchSignal){
  const startedAt = Date.now();
  const controller = new AbortController();
  const normalTimeout = Math.max(timeoutMs, Number(feed.timeoutMs) || 0);
  const deadline = feed.format === 'fallback-google'
    ? Math.min(normalTimeout, PUBLISHER_SEARCH_FALLBACK_TIMEOUT_MS)
    : normalTimeout;
  const timeoutId = setTimeout(()=>controller.abort('feed timeout'), deadline);
  const onBatchAbort = () => controller.abort('news batch budget exceeded');
  if (batchSignal?.aborted) onBatchAbort();
  else batchSignal?.addEventListener('abort', onBatchAbort, { once:true });
  try{
    const res = await fetch(feed.url, {
      signal: controller.signal,
      cf: { cacheTtl: SOURCE_CACHE_TTL, cacheEverything: false },
      headers: { 'user-agent': 'HawaliAburiBot/1.7' }
    });
    if(!res.ok){
      const retryAfter = res.status === 429 ? res.headers.get('retry-after') : null;
      return {source:feed.source,ok:false,items:[],durationMs:Date.now()-startedAt,error:String(res.status),...(retryAfter ? {retryAfter} : {})};
    }
    const perFeedLimit = feed.format === 'fed-warsh' ? 90
      : feed.format === 'fed-official' ? 45
      : feed.format === 'centcom-dvids' ? 36
      : feed.format === 'iran-us-direct' ? 28
      : feed.format?.startsWith('priority-') ? 35
      : feed.category === 'iraq' ? 30 : 24;
    let xml = await readFeedBody(res, perFeedLimit);
    if(feed.format === 'treasury-html') xml = treasuryHtmlToFeedXml(xml, feed.url);
    // A 200 response may still be an HTML captcha/error page, not RSS.
    // Never label such a broken feed as merely 'quiet'.
    if(!/<(?:rss|feed|rdf:RDF)\b/i.test(xml)) throw new Error('invalid RSS/Atom document');
    const candidates = [...xml.matchAll(/<(item|entry)\b[\s\S]*?<\/\1>/gi)].slice(0,perFeedLimit).map((m, idx)=>{
      const entry = m[0];
      const rawTitle = extractTag(entry,'title');
      const isGoogleFeed = feed.url.includes('news.google.com');
      const title = isGoogleFeed ? cleanGoogleTitle(rawTitle) : rawTitle;
      const link = extractLink(entry) || extractTag(entry,'guid') || extractTag(entry,'id') || feed.url;
      const description = extractTag(entry,'description') || extractTag(entry,'summary') || extractTag(entry,'content');
      const syndicationText=extractTag(entry,'content:encoded') || extractTag(entry,'content') || description;
      const content=meaningfulArticleText(syndicationText,title).slice(0,2400);
      const summary=(meaningfulArticleText(description,title) || content).slice(0,1000);
      const contentStatus=content.length > summary.length+65 ? 'rss-text' : summary ? 'excerpt' : 'headline-only';
      const publishedAt = extractTag(entry,'pubDate') || extractTag(entry,'published') || extractTag(entry,'updated') || extractTag(entry,'dc:date');
      const publisherImage=extractNewsImage(entry,feed.url);
      const image=publisherImage || coverForCategory(feed.category);
      const source = isGoogleFeed ? sourceFromGoogleTitle(rawTitle, feed.source) : feed.source;
      const base = { id: `${feed.source}-${idx}-${title}`.slice(0,180), title, titleEn: title, summary, summaryEn: summary, content, contentEn: content, contentStatus, source, sourceGroup: feed.source, sourceTier: feed.tier, category: feed.category, link, publishedAt, image, imageSource:publisherImage ? 'publisher' : 'illustration', displayMaxAgeDays: Number(feed.maxAgeDays) || 3 };
      const intel = analyze(base);
      return { ...base, intelligence: intel, impact: intel.impact, sentiment: intel.sentiment, affected: intel.assets, iraqImpact: intel.iraqImpact, conflictRegion: feed.category === 'geopolitics' ? conflictRegionFor(base) : null };
    });
    const filterCounts = { inspected:candidates.length, invalid:0, missingDate:0, outsideWindow:0, offTopic:0, accepted:0 };
    const now = Date.now();
    const maxAge = (Number(feed.maxAgeDays) || 3) * 24 * 60 * 60 * 1000;
    const items = candidates.filter(item=>{
      if(!item.title || (feed.format === 'centcom-dvids' && !item.link.includes('dvidshub.net/news/'))){
        filterCounts.invalid++;
      }else if(!Number.isFinite(Date.parse(item.publishedAt))){
        filterCounts.missingDate++;
      }else if(!isFreshNewsItem(item,now,maxAge)){
        filterCounts.outsideWindow++;
      }else if(!isRelevantToFeed(item,feed)){
        filterCounts.offTopic++;
      }else{
        filterCounts.accepted++;
        return true;
      }
      return false;
    });
    if(!items.length){
      return { source: feed.source, ok: false, items: [], durationMs: Date.now() - startedAt, error: 'no usable recent items', filterCounts };
    }
    return { source: feed.source, ok: true, items, durationMs: Date.now() - startedAt, filterCounts };
  }catch(e){
    const message = e instanceof Error ? e.message : String(e);
    return { source: feed.source, ok: false, items: [], durationMs: Date.now() - startedAt, error: message || 'feed request failed' };
  }finally{
    clearTimeout(timeoutId);
    batchSignal?.removeEventListener('abort', onBatchAbort);
  }
}

// Some publishers block RSS fetches from Cloudflare or change their feed URLs.
// Keep the original source configured, and discover only genuinely published
// articles from that same publisher's domain when its direct feed fails.
const FALLBACK_DOMAINS = {
  'feeds.bbci.co.uk':'bbc.com', 'rss.dw.com':'dw.com',
  'feeds.content.dowjones.io':'marketwatch.com',
  'feeds.nbcnews.com':'nbcnews.com',
  'feeds.npr.org':'npr.org',
  'apps.bea.gov':'bea.gov'
};
function publisherDomain(feed){
  try{
    const hostname = new URL(feed.url).hostname.replace(/^www\./,'');
    if(hostname === 'news.google.com') return '';
    return FALLBACK_DOMAINS[hostname] || hostname;
  }catch{return '';}
}
async function fetchFeed(feed, timeoutMs, batchSignal){
  const startedAt = Date.now();
  const elapsed = result => ({ ...result, durationMs:Date.now()-startedAt });
  const primary = await fetchFeedAttempt(feed, timeoutMs, batchSignal);
  if(primary.ok) return elapsed({ ...primary, via:'direct' });
  if(batchSignal?.aborted) return elapsed(primary);
  // A valid feed with zero *relevant recent* stories is not a broken feed.
  // Publisher rate limits and timeouts should not trigger an extra unrelated
  // Google News fetch, which makes full batches slower and less reliable.
  if(primary.error === 'no usable recent items' ||
     primary.error === 'feed timeout' ||
     primary.error === 'news batch budget exceeded' ||
     primary.error === '429') return elapsed(primary);
  const domain = publisherDomain(feed);
  if(!domain) return elapsed(primary);
  const backup = await fetchFeedAttempt({
    ...feed,
    url:googleNewsFeed('site:' + domain + ' when:7d'),
    format:'fallback-google'
  }, PUBLISHER_SEARCH_FALLBACK_TIMEOUT_MS, batchSignal);
  if(!backup.ok) return elapsed(primary);
  return elapsed({
    ...backup,
    source:feed.source,
    via:'publisher-search',
    directError:primary.error
  });
}

const PILOT_SOURCES = new Set(['Reuters Markets', 'Reuters Forex', 'AP Middle East Conflict']);
const SNAPSHOT_MAX_MS = 30 * 60_000;
const DEFAULT_BACKOFF_MS = 10 * 60_000;

function retryAfterMs(value, now){
  if(!value) return DEFAULT_BACKOFF_MS;
  const until = /^\d+$/.test(value) ? now + Number(value) * 1000 : Date.parse(value);
  return Number.isFinite(until) ? Math.max(DEFAULT_BACKOFF_MS, until - now) : DEFAULT_BACKOFF_MS;
}

async function fetchPilotFeed(feed, timeoutMs, signal, pilot){
  if(!pilot?.cache || !PILOT_SOURCES.has(feed.source)) return fetchFeed(feed, timeoutMs, signal);
  const keyUrl = new URL('/api/news',pilot.origin);
  keyUrl.searchParams.set('source-snapshot-v1',feed.source);
  const key = new Request(keyUrl);
  const cached = await cachedFeedResponse(pilot.cache,key,200);
  let state = {};
  try{ if(cached) state = await cached.json() || {}; }catch{}
  const fallback = (error,now) => {
    const maxAge = (Number(feed.maxAgeDays) || 3) * 24 * 60 * 60 * 1000;
    const items = Number.isFinite(state.savedAt) && now >= state.savedAt && now - state.savedAt < SNAPSHOT_MAX_MS && Array.isArray(state.items)
      ? state.items.filter(i=>isFreshNewsItem(i,now,maxAge))
      : [];
    const snapshotAt = items.length ? new Date(state.savedAt).toISOString() : null;
    return {
      source:feed.source,ok:false,items:items.map(i=>({...i,feedSnapshotAt:snapshotAt})),durationMs:0,error,
      ...(snapshotAt ? {snapshotAt} : {}),
      ...(state.retryAt > now ? {nextRetryAt:new Date(state.retryAt).toISOString()} : {})
    };
  };
  const save = (next, ttlSeconds) => {
    try{
      const write = pilot.cache.put(key,Response.json(next,{headers:{'Cache-Control':'public, max-age=' + ttlSeconds}})).catch(()=>{});
      if(pilot.waitUntil) pilot.waitUntil(write);
      return write;
    }catch{ return Promise.resolve(); }
  };
  if(signal?.aborted) return fallback('news batch budget exceeded',Date.now());
  if(state.retryAt > Date.now()) return fallback('429',Date.now());
  const result = await fetchFeed(feed,timeoutMs,signal);
  const now = Date.now();
  let write;
  if(result.ok){
    write = save({savedAt:now,items:result.items},SNAPSHOT_MAX_MS / 1000);
  }else if(result.error === 'no usable recent items'){
    // A healthy but quiet feed must not resurrect a previous snapshot.
    write = save({},1);
  }else if(result.error === '429'){
    const delay = retryAfterMs(result.retryAfter,now);
    state.retryAt = now + delay;
    write = save(state,Math.ceil(Math.max(delay,SNAPSHOT_MAX_MS) / 1000));
  }
  if(write && !pilot.waitUntil) await write;
  if(result.ok || result.error === 'no usable recent items') return result;
  return {...fallback(result.error,now),durationMs:result.durationMs};
}

export async function fetchFeeds(feeds, timeoutMs, concurrency = FETCH_CONCURRENCY, overallBudgetMs = 0, pilot){
  const results = new Array(feeds.length);
  const controller = new AbortController();
  const deadline = overallBudgetMs > 0
    ? setTimeout(() => controller.abort('news batch deadline exceeded'), overallBudgetMs)
    : null;
  let cursor = 0;
  async function run(){
    while(cursor < feeds.length && !controller.signal.aborted){
      const index = cursor++;
      results[index] = await fetchPilotFeed(feeds[index], timeoutMs, controller.signal, pilot);
    }
  }
  const workers = Promise.all(Array.from({ length: Math.min(concurrency, feeds.length) }, run));
  try {
    // A publisher may ignore an AbortSignal (or keep a stream open).
    // A hard race guarantees the public fast endpoint can return partial
    // published records without awaiting that publisher indefinitely.
    if (overallBudgetMs > 0) {
      await Promise.race([
        workers,
        new Promise(resolve => {
          const hardTimer = setTimeout(() => {
            clearTimeout(hardTimer);
            controller.abort('news batch hard deadline');
            resolve();
          }, overallBudgetMs);
          // Store a cleanup callback for fast successful completions.
          workers.finally(() => clearTimeout(hardTimer)).catch(() => {});
        })
      ]);
    } else {
      await workers;
    }
  } finally {
    if(deadline) clearTimeout(deadline);
  }
  // Missing publishers are disclosed as failures; they never become fabricated articles.
  return Array.from({length:feeds.length},(_,index) => results[index] || {
    source:feeds[index].source,ok:false,items:[],durationMs:overallBudgetMs,error:'news batch deadline exceeded'
  });
}

function cacheKeyFor(url, mode, batch, limit){
  const cacheUrl = new URL(url.origin + url.pathname);
  cacheUrl.searchParams.set('version', 'more-news-v23-source-resilience-pilot');
  cacheUrl.searchParams.set('mode', mode);
  if(mode === 'full') cacheUrl.searchParams.set('batch', String(batch));
  cacheUrl.searchParams.set('limit', String(limit));
  return new Request(cacheUrl.toString(), { method: 'GET' });
}

function withHeader(response, name, value){
  const headers = new Headers(response.headers);
  headers.set(name, value);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

// Preserve the Iraq-market focus without exceeding the caller's requested
// count. Previously the minimum 12 reserved Iraq articles overrode limit=5.
export function selectPrioritizedNews(raw, requestedLimit) {
  const limit = Math.max(1, Math.min(180, Math.floor(Number(requestedLimit) || 48)));
  const iraq = latestFirst(dedupeItems(raw.filter(isIraqEconomy)));
  const reserved = Math.min(iraq.length, limit, Math.max(12, Math.ceil(limit * 0.28)));
  const seen = new Set(iraq.slice(0, reserved).map(itemKey));
  const others = latestFirst(dedupeItems(raw.filter(item => !seen.has(itemKey(item))), seen));
  return latestFirst([
    ...iraq.slice(0, reserved),
    ...others.slice(0, Math.max(0, limit - reserved))
  ]).slice(0,limit);
}

async function cachedFeedResponse(cache, key, waitMs = 1000) {
  if (!cache || !key) return null;
  let timer;
  try {
    return await Promise.race([
      cache.match(key).catch(() => null),
      new Promise(resolve => { timer = setTimeout(() => resolve(null), waitMs); })
    ]);
  } finally {
    clearTimeout(timer);
  }
}

export async function onRequest(context) {
  const startedAt = Date.now();
  if(context.request.method !== 'GET'){
    return Response.json({ ok: false, error: 'GET only', items: [] }, {
      status: 405,
      headers: { 'Allow': 'GET', 'Cache-Control': 'no-store' }
    });
  }
  const url = new URL(context.request.url);
  const q = (url.searchParams.get('q') || '').trim().toLowerCase();
  if(q){
    return Response.json({ ok: false, error: 'News search is performed in the browser. Remove the q parameter.', items: [] }, {
      status: 400,
      headers: { 'Cache-Control': 'no-store' }
    });
  }
  const parsedLimit = Number(url.searchParams.get('limit'));
  const mode = url.searchParams.get('mode') === 'fast' ? 'fast' : 'full';
  const defaultLimit = mode === 'fast' ? 48 : 120;
  const limit = Number.isFinite(parsedLimit) && parsedLimit > 0 ? Math.min(Math.floor(parsedLimit), 180) : defaultLimit;
  const requestedBatch = Number(url.searchParams.get('batch') || 0);
  const batch = Number.isInteger(requestedBatch) ? Math.max(0, Math.min(requestedBatch, BATCH_COUNT - 1)) : 0;
  const forceRefresh = url.searchParams.get('refresh') === '1';
  const cache = globalThis.caches?.default;
  const cacheKey = cache ? cacheKeyFor(url, mode, batch, limit) : null;
  if(cacheKey && !forceRefresh){
    const cached = await cachedFeedResponse(cache,cacheKey);
    if(cached) return withHeader(cached, 'X-News-Cache', 'HIT');
  }

  const selectedFeeds = (mode === 'fast'
    ? FAST_FEED_SOURCES.map(source => FEEDS.find(feed => feed.source === source)).filter(Boolean)
    : FEEDS.filter((_, index) => index % BATCH_COUNT === batch))
    .sort((a,b)=>(Number(b.timeoutMs) || 0) - (Number(a.timeoutMs) || 0));
  const feedResults = await fetchFeeds(
    selectedFeeds,
    mode === 'fast' ? FAST_FEED_TIMEOUT_MS : FULL_FEED_TIMEOUT_MS,
    mode === 'fast' ? selectedFeeds.length : FETCH_CONCURRENCY,
    mode === 'fast' ? FAST_BATCH_BUDGET_MS : 0,
    {cache,origin:url.origin,waitUntil:context.waitUntil?.bind(context)}
  );
  const raw = feedResults.flatMap(result => result.items);
  const items = selectPrioritizedNews(raw,limit);
  const succeeded = feedResults.filter(result => result.ok).length;
  const failures = feedResults
    .filter(result => !result.ok)
    .map(({ source, error, durationMs }) => ({ source, error, durationMs }));
  const sourceHealth = feedResults.map(result => ({
    source:result.source,
    status:result.ok ? 'active' : result.error === 'no usable recent items' ? 'quiet' : 'failed',
    articles:result.items.length,
    durationMs:result.durationMs,
    via:result.via || 'direct',
    ...(result.directError ? { directError:result.directError } : {}),
    ...(result.error ? { reason:result.error } : {}),
    ...(result.snapshotAt ? { snapshotAt:result.snapshotAt } : {}),
    ...(result.nextRetryAt ? { nextRetryAt:result.nextRetryAt } : {}),
    ...(result.filterCounts ? { filterCounts:result.filterCounts } : {})
  }));
  if(failures.length){
    console.warn(JSON.stringify({
      event: 'news_feed_batch_incomplete',
      mode,
      batch: mode === 'fast' ? 'fast' : batch,
      requested: selectedFeeds.length,
      failed: failures.length,
      failures
    }));
  }
  const containsSnapshot = items.some(item=>item.feedSnapshotAt);
  const ttl = mode === 'fast' ? FAST_CACHE_TTL : FULL_CACHE_TTL;
  const response = Response.json({
    updatedAt: new Date().toISOString(),
    status: items.some(item=>!item.feedSnapshotAt) ? 'live' : items.length ? 'stale' : 'unavailable',
    order: 'latest-first',
    count: items.length,
    translated: false,
    mode,
    batch: mode === 'fast' ? 'fast' : batch,
    batchCount: BATCH_COUNT,
    feedStats: { total: FEEDS.length, requested: selectedFeeds.length, succeeded, failed: failures.length, failures, sources:sourceHealth },
    items
  }, { headers: {
    'Cache-Control': containsSnapshot ? 'no-store' : `public, max-age=${ttl}, must-revalidate`,
    'X-News-Cache': 'MISS',
    'X-News-Mode': mode,
    'X-News-Order': 'latest-first',
    'Server-Timing': `news;dur=${Date.now() - startedAt}`
  }});

  // All-source failures should be retried on the next request, not cached as news.
  if(cacheKey && succeeded > 0 && !containsSnapshot){
    const cacheWrite = cache.put(cacheKey, response.clone()).catch(error => {
      console.warn(JSON.stringify({ event:'news_cache_write_failed', message:error instanceof Error ? error.message : String(error) }));
    });
    if(context.waitUntil) context.waitUntil(cacheWrite);
    else await cacheWrite;
  }
  return response;
}
