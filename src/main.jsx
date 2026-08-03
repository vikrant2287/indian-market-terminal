import { StrictMode, useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const fallbackIndices = [
  ['NIFTY 50', '24,586.25', '+0.58%', 'up'],
  ['SENSEX', '80,224.19', '+0.45%', 'up'],
  ['NIFTY BANK', '54,102.70', '-0.15%', 'down'],
  ['INDIA VIX', '12.84', '-3.07%', 'up'],
];

const fallbackWatchlist = [
  ['RELIANCE', 'Reliance Industries', '₹2,982.40', '+1.16%'],
  ['TCS', 'Tata Consultancy Services', '₹3,891.25', '+0.77%'],
  ['HDFCBANK', 'HDFC Bank', '₹1,746.90', '+2.36%'],
  ['INFY', 'Infosys', '₹1,582.15', '-0.84%'],
  ['ICICIBANK', 'ICICI Bank', '₹1,346.70', '+0.41%'],
];

const indexSymbols = [
  { symbol: '^NSEI', name: 'NIFTY 50' },
  { symbol: '^BSESN', name: 'SENSEX' },
  { symbol: '^NSEBANK', name: 'NIFTY BANK' },
  { symbol: '^INDIAVIX', name: 'INDIA VIX' },
];

const stockSymbols = [
  { symbol: 'RELIANCE.NS', name: 'Reliance Industries' },
  { symbol: 'TCS.NS', name: 'Tata Consultancy Services' },
  { symbol: 'HDFCBANK.NS', name: 'HDFC Bank' },
  { symbol: 'INFY.NS', name: 'Infosys' },
  { symbol: 'ICICIBANK.NS', name: 'ICICI Bank' },
];

const sectorSymbols = [
  { symbol: '^CNXIT', name: 'NIFTY IT' },
  { symbol: '^CNXPHARMA', name: 'NIFTY PHARMA' },
  { symbol: '^CNXAUTO', name: 'NIFTY AUTO' },
  { symbol: '^CNXFMCG', name: 'NIFTY FMCG' },
  { symbol: '^CNXMETAL', name: 'NIFTY METAL' },
  { symbol: '^CNXENERGY', name: 'NIFTY ENERGY' },
  { symbol: '^CNXREALTY', name: 'NIFTY REALTY' },
  { symbol: '^CNXPSUBANK', name: 'NIFTY PSU BANK' },
];

const chartFallback = [24444, 24452, 24447, 24473, 24468, 24491, 24480, 24508, 24492, 24525, 24511, 24542, 24531, 24568, 24549, 24588, 24586];
const fallbackNews = [
  { time: '—', text: 'Live India-market headlines will appear here when the feed connects.', source: 'Yahoo Finance', url: null },
  { time: '—', text: 'News is kept separate from price data so the dashboard remains usable if one feed is unavailable.', source: 'Market Terminal', url: null },
];
const fallbackSectors = [
  ['NIFTY IT', '36,214.85', '+1.08%', 'up'],
  ['NIFTY PHARMA', '21,809.42', '+0.44%', 'up'],
  ['NIFTY AUTO', '24,581.73', '-0.21%', 'down'],
  ['NIFTY FMCG', '55,216.09', '+0.32%', 'up'],
  ['NIFTY METAL', '9,421.64', '+1.15%', 'up'],
  ['NIFTY ENERGY', '36,142.76', '-0.36%', 'down'],
  ['NIFTY REALTY', '1,038.20', '+0.72%', 'up'],
  ['NIFTY PSU BANK', '7,214.18', '+0.18%', 'up'],
];
const allSectorNames = [
  'NIFTY AUTO', 'NIFTY BANK', 'NIFTY CAPITAL GOODS', 'NIFTY CEMENT',
  'NIFTY CHEMICALS', 'NIFTY COMMERCIAL & TRANSPORT SERVICES', 'NIFTY CONSTRUCTION',
  'NIFTY CONSUMER DURABLES', 'NIFTY CONSUMER SERVICES', 'NIFTY FINANCIAL SERVICES',
  'NIFTY FINANCIAL SERVICES 25/50', 'NIFTY FINANCIAL SERVICES EX BANK', 'NIFTY FMCG',
  'NIFTY HEALTHCARE', 'NIFTY HOSPITALS', 'NIFTY HOUSING FINANCE', 'NIFTY INSURANCE',
  'NIFTY IT', 'NIFTY MEDIA', 'NIFTY METAL', 'NIFTY NBFC', 'NIFTY OIL & GAS',
  'NIFTY PHARMA', 'NIFTY POWER', 'NIFTY PRIVATE BANK', 'NIFTY PSU BANK',
  'NIFTY REALTY', 'NIFTY REITS & REALTY', 'NIFTY RETAIL', 'NIFTY TELECOMMUNICATIONS',
  'NIFTY500 HEALTHCARE', 'NIFTY MIDSMALL FINANCIAL SERVICES', 'NIFTY MIDSMALL HEALTHCARE',
  'NIFTY MIDSMALL IT & TELECOM',
];
const chartRanges = {
  '1D': { range: '1d', interval: '5m' },
  '5D': { range: '5d', interval: '30m' },
  '1M': { range: '1mo', interval: '1d' },
};

function getChange(price, previousClose) {
  const change = price - previousClose;
  const percentage = previousClose ? (change / previousClose) * 100 : 0;
  return { change, percentage, type: change >= 0 ? 'up' : 'down' };
}

function formatNumber(value, decimals = 2) {
  return new Intl.NumberFormat('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value);
}

function formatQuote(value, currency = false) {
  return `${currency ? '₹' : ''}${formatNumber(value)}`;
}

async function fetchYahooChart(symbol, range = '1d', interval = '5m') {
  const url = `/api/yahoo/v8/finance/chart/${encodeURIComponent(symbol)}?range=${range}&interval=${interval}&includePrePost=false`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Yahoo Finance returned ${response.status}`);
  const payload = await response.json();
  const chart = payload?.chart?.result?.[0];
  if (!chart?.meta?.regularMarketPrice) throw new Error('No market price returned');
  const closes = (chart.indicators?.quote?.[0]?.close || []).filter(Number.isFinite);
  return { meta: chart.meta, closes };
}

async function fetchYahooNews() {
  const response = await fetch('/api/yahoo/v1/finance/search?q=NIFTY&newsCount=10&quotesCount=0');
  if (!response.ok) throw new Error(`Yahoo Finance returned ${response.status}`);
  const payload = await response.json();
  const news = (payload.news || []).filter((item) => item.title && item.link);
  if (!news.length) throw new Error('No news returned');
  return news.map((item) => ({
    time: item.providerPublishTime ? new Date(item.providerPublishTime * 1000).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '—',
    text: item.title,
    source: item.publisher || 'Yahoo Finance',
    url: item.link,
  }));
}

function makeLinePath(values) {
  if (values.length < 2) return '';
  const low = Math.min(...values);
  const high = Math.max(...values);
  const spread = high - low || 1;
  return values.map((value, index) => {
    const x = (index / (values.length - 1)) * 780;
    const y = 25 + ((high - value) / spread) * 150;
    return `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');
}

function App() {
  const [indices, setIndices] = useState(fallbackIndices);
  const [watchlist, setWatchlist] = useState(fallbackWatchlist);
  const [chartValues, setChartValues] = useState(chartFallback);
  const [news, setNews] = useState(fallbackNews);
  const [sectorIndices, setSectorIndices] = useState(fallbackSectors);
  const [marketStatus, setMarketStatus] = useState('Loading market data…');
  const [updatedAt, setUpdatedAt] = useState(null);
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [chartRange, setChartRange] = useState('1D');
  const [commandOpen, setCommandOpen] = useState(false);
  const [widgetVisible, setWidgetVisible] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function loadMarketData() {
      fetchYahooNews().then((items) => {
        if (!cancelled) setNews(items);
      }).catch(() => {
        if (!cancelled) setNews(fallbackNews);
      });
      try {
        const [indexResults, stockResults, sectorResults, niftyChart] = await Promise.all([
          Promise.all(indexSymbols.map(async ({ symbol, name }) => {
            const { meta } = await fetchYahooChart(symbol);
            const price = meta.regularMarketPrice;
            const { percentage, type } = getChange(price, meta.previousClose);
            return [name, formatNumber(price), `${percentage >= 0 ? '+' : ''}${percentage.toFixed(2)}%`, type];
          })),
          Promise.all(stockSymbols.map(async ({ symbol, name }) => {
            const { meta } = await fetchYahooChart(symbol, '5d', '1d');
            const price = meta.regularMarketPrice;
            const { percentage } = getChange(price, meta.previousClose);
            return [symbol.replace('.NS', ''), name, formatQuote(price, true), `${percentage >= 0 ? '+' : ''}${percentage.toFixed(2)}%`];
          })),
          Promise.all(sectorSymbols.map(async ({ symbol, name }) => {
            const { meta } = await fetchYahooChart(symbol);
            const price = meta.regularMarketPrice;
            const { percentage, type } = getChange(price, meta.previousClose);
            return [name, formatNumber(price), `${percentage >= 0 ? '+' : ''}${percentage.toFixed(2)}%`, type];
          })),
          fetchYahooChart('^NSEI', chartRanges[chartRange].range, chartRanges[chartRange].interval),
        ]);
        if (cancelled) return;
        setIndices(indexResults);
        setWatchlist(stockResults);
        setSectorIndices(sectorResults);
        setChartValues(niftyChart.closes.length > 1 ? niftyChart.closes : chartFallback);
        setMarketStatus('LIVE DATA · YAHOO FINANCE');
        setUpdatedAt(new Date());
      } catch (error) {
        if (cancelled) return;
        setMarketStatus('DEMO DATA · YAHOO UNAVAILABLE');
        setUpdatedAt(new Date());
      }
    }
    loadMarketData();
    const refresh = window.setInterval(loadMarketData, 60_000);
    return () => { cancelled = true; window.clearInterval(refresh); };
  }, [chartRange]);

  const nifty = indices[0];
  const niftyPrice = Number(String(nifty[1]).replace(/,/g, '')) || chartValues.at(-1);
  const linePath = useMemo(() => makeLinePath(chartValues), [chartValues]);
  const areaPath = `${linePath} L780 240 L0 240 Z`;

  return <main className="terminal">
    <header className="topbar">
      <div className="brand"><span>MARKET</span> TERMINAL</div>
      <nav>{['Dashboard', 'Markets', 'Portfolio', 'News'].map((tab) => <button key={tab} className={activeTab === tab ? 'active' : ''} onClick={() => setActiveTab(tab)}>{tab}</button>)}</nav>
      <div className="top-actions"><span className={marketStatus.startsWith('LIVE') ? 'status-dot' : 'status-dot offline'} /> {marketStatus} <button onClick={() => setCommandOpen(true)}>⌘ K</button><span>{updatedAt ? `UPDATED ${updatedAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })} IST` : 'CONNECTING…'}</span></div>
    </header>

    <section className="ticker" aria-label="Market ticker">
      {indices.map(([name, price, change, type]) => <div key={name}><b>{name}</b><span>{price}</span><em className={type}>{change}</em></div>)}
    </section>

    <section className="page-heading">
      <div><p className="eyebrow">{activeTab === 'Dashboard' ? 'INDIAN MARKET OVERVIEW' : activeTab.toUpperCase()}</p><h1>{activeTab === 'Dashboard' ? 'Good morning, Vikrant.' : `${activeTab} workspace`}</h1><p className="muted">{activeTab === 'Dashboard' ? 'A focused view of NSE and BSE markets that matter to you.' : 'Use the navigation or command palette to move around the terminal.'}</p></div>
      {activeTab === 'Dashboard' && <button className="primary" onClick={() => setWidgetVisible((visible) => !visible)}>{widgetVisible ? '− Remove widget' : '+ Add widget'}</button>}
    </section>

    {activeTab === 'Dashboard' && <section className="dashboard-grid">
      <article className="panel performance">
        <PanelHeader title="MARKET PERFORMANCE" action={`${chartRange} ▾`} onAction={() => setChartRange((range) => range === '1D' ? '5D' : range === '5D' ? '1M' : '1D')} />
        <div className="chart-value"><strong>{formatNumber(niftyPrice)}</strong><span className={nifty[3]}>{nifty[2]} today</span></div>
        <div className="chart" aria-label="NIFTY 50 intraday chart"><svg viewBox="0 0 780 240" preserveAspectRatio="none"><defs><linearGradient id="fill" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#ff9e1b" stopOpacity=".25"/><stop offset="1" stopColor="#ff9e1b" stopOpacity="0"/></linearGradient></defs><path className="area" d={areaPath}/><path className="line" d={linePath}/></svg><div className="chart-labels"><span>09:15</span><span>10:30</span><span>12:00</span><span>13:30</span><span>15:30</span></div></div>
      </article>

      <article className="panel watchlist"><PanelHeader title="WATCHLIST" action="Markets →" onAction={() => setActiveTab('Markets')} />
        <div className="table-head"><span>SYMBOL</span><span>LAST</span><span>CHANGE</span></div>
        {watchlist.map(([symbol, company, last, change]) => <div className="stock-row" key={symbol}><div><b>{symbol}</b><small>{company}</small></div><span>{last}</span><em className={change.startsWith('-') ? 'down' : 'up'}>{change}</em></div>)}
      </article>

      <article className="panel news"><PanelHeader title="TOP NEWS" action="More news →" />
        {news.slice(0, 3).map((item) => <News key={`${item.time}-${item.text}`} {...item} />)}
      </article>

      <article className="panel movers"><PanelHeader title="TOP MOVERS" action="NSE EQUITIES ▾" />
        <div className="mover"><b>Gainers</b><span>HDFCBANK <em className="up">+2.36%</em></span><span>SBIN <em className="up">+1.89%</em></span></div>
        <div className="mover"><b>Losers</b><span>INFY <em className="down">-0.84%</em></span><span>MARUTI <em className="down">-0.63%</em></span></div>
      </article>
      <article className="panel sectors"><PanelHeader title="SECTORAL INDICES" action="NSE" />
        <div className="sector-grid">{sectorIndices.map(([name, price, change, type]) => <div className="sector-row" key={name}><b>{name}</b><span>{price}</span><em className={type}>{change}</em></div>)}</div>
      </article>
      {widgetVisible && <article className="panel market-pulse"><PanelHeader title="MARKET PULSE" action="LIVE" /><div className="pulse-content"><strong>{marketStatus.startsWith('LIVE') ? 'Feed connected' : 'Using local fallback'}</strong><span>Prices refresh every 60 seconds. Select the chart range to reload NIFTY data.</span></div></article>}
    </section>}

    {activeTab === 'Markets' && <section className="markets-layout"><article className="panel"><PanelHeader title="NSE / BSE MARKET SNAPSHOT" action={marketStatus.startsWith('LIVE') ? 'LIVE' : 'DEMO'} /><div className="market-table">{indices.map(([name, price, change, type]) => <div className="market-row" key={name}><b>{name}</b><span>{price}</span><em className={type}>{change}</em></div>)}</div></article><article className="panel"><PanelHeader title="ALL NSE SECTORAL INDICES" action={`${allSectorNames.length} INDICES`} /><div className="all-sector-grid">{allSectorNames.map((name) => { const sector = sectorIndices.find(([sectorName]) => sectorName === name) || indices.find(([indexName]) => indexName === name); return <div className="all-sector-row" key={name}><b>{name}</b>{sector ? <><span>{sector[1]}</span><em className={sector[3]}>{sector[2]}</em></> : <small>Awaiting verified feed symbol</small>}</div>; })}</div></article></section>}
    {activeTab === 'Portfolio' && <section className="tab-page panel empty-state"><strong>Your portfolio is ready for the next build phase.</strong><span>Next we can add holdings, average purchase prices, day P&L, and allocation charts.</span><button className="primary" onClick={() => setActiveTab('Markets')}>Explore markets</button></section>}
    {activeTab === 'News' && <section className="tab-page panel news"><PanelHeader title="MARKET NEWS" action="YAHOO FINANCE" />{news.map((item) => <News key={`${item.time}-${item.text}`} {...item} />)}</section>}

    {commandOpen && <div className="command-backdrop" role="presentation" onMouseDown={() => setCommandOpen(false)}><section className="command-palette" role="dialog" aria-modal="true" aria-label="Command palette" onMouseDown={(event) => event.stopPropagation()}><div className="command-title">GO TO <button onClick={() => setCommandOpen(false)}>ESC</button></div>{['Dashboard', 'Markets', 'Portfolio', 'News'].map((tab) => <button className="command-option" key={tab} onClick={() => { setActiveTab(tab); setCommandOpen(false); }}><span>{tab}</span><kbd>↵</kbd></button>)}</section></div>}
  </main>;
}

function PanelHeader({ title, action, onAction }) { return <header className="panel-header"><h2>{title}</h2><button onClick={onAction}>{action}</button></header>; }
function News({ time, text, source, url }) { const content = <><p>{text}<small>{source}</small></p><span>↗</span></>; return <div className="news-item"><time>{time}</time>{url ? <a href={url} target="_blank" rel="noreferrer" aria-label={`Open: ${text}`}>{content}</a> : <div className="news-copy">{content}</div>}</div>; }

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
