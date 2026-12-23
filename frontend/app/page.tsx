"use client";

import { useEffect, useState } from "react";
import { AreaChart, Area, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, BarChart, Bar, Legend, Cell, ReferenceLine } from "recharts";
import { Building2, MapPin, ArrowUpRight, Download, SlidersHorizontal, Globe2, LayoutGrid, RotateCcw, CircleHelp, CircleAlert, CheckCircle2, Landmark, Wallet, ChartNoAxesCombined } from "lucide-react";
import { MarketMap } from "./market-map";
import { defaults, preset, request, validMarket, money, pct, ledger, waterfall, exportScenario, type Property, type Inputs, type Result, type Market, type Preset } from "./model";

const chartStyle = {background:"#0B1117",border:"1px solid #334155",borderRadius:10,color:"#f1f5f9"};
const axis = {fill:"#94a3b8",fontSize:11};
const grid = "#1f2937";
const colors = {cyan:"#38BDF8",indigo:"#818CF8",positive:"#5ee5ae",negative:"#fba87b"};
const chartMoney = (v:number) => Math.abs(v)>=1000 ? (v<0?"-$":"$")+(Math.abs(v)/1000).toFixed(1).replace(/\.0$/,"")+"k" : money(v);
const rentAxis = (v:number) => "$"+v.toLocaleString("en-US",{maximumFractionDigits:2});
const percentagePoints = (v:number) => Number(v.toFixed(2)).toString();
const explain = {
  rent:"Monthly scheduled rent multiplied by occupancy.",
  noi:"Effective rental income less operating costs. Financing and reserve targets are excluded.",
  cash:"Cash available to distribute after operating costs, debt service and the full reserve target.",
};
function Label({children,help}:{children:React.ReactNode;help:string}){
  return <span className="metric-label">{children}<span title={help} tabIndex={0} aria-label={help} className="help"><CircleHelp size={14}/></span></span>;
}
function ErrorBox({message,retry}:{message:string;retry:()=>void}){
  return <div className="warning" role="alert"><CircleAlert size={18}/><span>{message}</span><button className="small-button" onClick={retry}>Retry</button></div>;
}

export default function Page(){
  const [properties,setProperties]=useState<Property[]>([]);
  const [selectedId,setSelectedId]=useState("");
  const [view,setView]=useState<"cards"|"map">("cards");
  const [load,setLoad]=useState({pending:true,error:""});
  const [attempt,setAttempt]=useState(0);
  useEffect(()=>{
    const c=new AbortController();
    request<{properties:Property[]}>("/api/properties",{signal:c.signal}).then(data=>{
      if(!Array.isArray(data.properties)||!data.properties.length)throw new Error("No properties returned.");
      if(c.signal.aborted)return;
      setProperties(data.properties);setSelectedId(data.properties[0].id);setLoad({pending:false,error:""});
    }).catch((e:Error)=>{if(!c.signal.aborted)setLoad({pending:false,error:e.message});});
    return()=>c.abort();
  },[attempt]);
  const selected=properties.find(p=>p.id===selectedId);
  return <>
    <header className="masthead">
      <a className="brand" href="#top"><span className="brand-icon"><Building2 size={24}/></span><span>ESTATE <b>IQ</b><small>Real estate intelligence</small></span></a>
      <nav aria-label="Dashboard navigation"><a href="#portfolio">Properties</a><a href="#performance">Cashflow</a><a href="#market">Markets</a><a href="#studio">Scenario studio</a></nav>
      <span className="batch"><span className="status-dot"/> Real Rails / Batch 7</span>
    </header>
    <main id="top" className="shell">
      <section className="hero">
        <div className="hero-text"><span className="eyebrow">Capital formation / PoC 79</span><h1>Real estate.<br/>Real decisions.</h1><p>Explore rental markets and model the cash that remains after the cost of owning a property.</p><span className="simulation-label"><CircleAlert size={14}/> Illustrative properties &amp; simulated finances</span></div>
        <div className="hero-image" style={{backgroundImage:'linear-gradient(90deg,#0b1117 0%,transparent 35%),url("/estate/'+(selected?.id||"austin")+'.webp")'}}><span>AI-generated architecture / illustrative</span></div>
      </section>
      {load.pending&&<p className="loading" role="status">Connecting to the property API...</p>}
      {load.error&&<ErrorBox message={"Could not load properties. Ensure FastAPI is running on port 8000. "+load.error} retry={()=>{setLoad({pending:true,error:""});setAttempt(a=>a+1);}}/>}
      {selected&&<Workspace key={selected.id} properties={properties} selected={selected} choose={setSelectedId} view={view} setView={setView}/>}
      <footer><span>Estate IQ | PoC 79 | Real Rails Batch 7</span><span>Developed by Parthiv Rajesh / <a href="https://github.com/pachuu911" target="_blank" rel="noreferrer">@pachuu911</a></span></footer>
    </main>
  </>;
}

function Workspace({properties,selected,choose,view,setView}:{properties:Property[];selected:Property;choose:(id:string)=>void;view:"cards"|"map";setView:(v:"cards"|"map")=>void}){
  const [inputs,setInputs]=useState<Inputs>(()=>defaults(selected));
  const [mode,setMode]=useState<Preset|"Custom">("Base");
  const [period,setPeriod]=useState<"monthly"|"annual">("monthly");
  const [range,setRange]=useState(36);
  const [metric,setMetric]=useState<"rent"|"mortgage">("rent");
  const [month,setMonth]=useState("");
  const [market,setMarket]=useState<Market|null>(null);
  const [marketError,setMarketError]=useState("");
  const [marketAttempt,setMarketAttempt]=useState(0);
  const [scenarioAttempt,setScenarioAttempt]=useState(0);
  const [scenario,setScenario]=useState<{result:Result;inputs:Inputs}|null>(null);
  const [scenarioError,setScenarioError]=useState("");
  useEffect(()=>{
    const c=new AbortController();
    request<Market>("/api/markets/"+selected.id,{signal:c.signal}).then(data=>{
      if(!validMarket(data))throw new Error("No usable historical observations.");
      if(c.signal.aborted)return;
      setMarket(data);setMonth(data.series.at(-1)!.month);
    }).catch((e:Error)=>{if(!c.signal.aborted)setMarketError(e.message);});
    return()=>c.abort();
  },[selected.id,marketAttempt]);
  useEffect(()=>{
    const c=new AbortController();
    const timer=setTimeout(()=>{
      request<Result>("/api/scenarios/"+selected.id,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(inputs),signal:c.signal}).then(data=>{
        if(!c.signal.aborted)setScenario({result:data,inputs});
      }).catch((e:Error)=>{if(!c.signal.aborted)setScenarioError(e.message);});
    },180);
    return()=>{clearTimeout(timer);c.abort();};
  },[selected.id,inputs,scenarioAttempt]);
  const fresh=scenario?.inputs===inputs;
  const result=fresh?scenario?.result:null;
  const m=result?.scenario;
  const scale=period==="annual"?12:1;
  const unit=period==="annual"?"annualized":"per month";
  const fmt=(n:number)=>money(n*scale);
  const rows=market?.series.slice(-range)||[];
  const latest=market?.series.at(-1);
  const point=rows.find(p=>p.month===month)||latest;
  const ychange=latest&&market?.series.find(p=>p.month===previousYear(latest.month));
  const rentChange=latest&&ychange&&ychange.rent>0?(latest.rent/ychange.rent-1)*100:null;
  const controls:{key:keyof Inputs;label:string;max:number;step:number;min:number;note:string}[]=[
    {key:"occupancy",label:"Occupancy",max:100,step:1,min:0,note:"Share of scheduled rental income assumed collected."},
    {key:"rent",label:"Rent per unit / month",max:selected.rent*2,step:1,min:1,note:"Assumed monthly rent per unit; independent of Zillow."},
    {key:"expenses",label:"Operating costs / month",max:selected.expenses*2,step:1,min:0,note:"Entire property operating expenses, excluding debt."},
    {key:"debt",label:"Debt service / month",max:selected.debt*2,step:1,min:0,note:"Entire property loan payment; national rates do not reprice it."},
    {key:"reserve",label:"Reserve target / month",max:selected.reserve*3,step:1,min:0,note:"Cash retained for future needs."}
  ];
  function applyPreset(value:Preset){setScenarioError("");setMode(value);setInputs(preset(selected,value));}
  function change(key:keyof Inputs,value:number){setScenarioError("");setMode("Custom");setInputs(p=>({...p,[key]:value}));}
  function chooseMarket(id:string){if(id!==selected.id)choose(id);}
  const flow=m?waterfall(m).map(row=>({...row,span:row.span.map(v=>v*scale)})):[];
  const reserveBreak=m?100*(m.operating_expenses+m.debt_service+m.reserve_target)/m.scheduled_rent:null;
  const coverage=m&&m.debt_service>0?m.noi/m.debt_service:null;
  const status=m?(m.shortfall>0?"shortfall":m.distributable>0?"surplus":"neutral"):"neutral";
  return <div className="workspace">
    <section className="stage">
      <section id="portfolio" className="section">
        <div className="section-head"><div><span className="eyebrow">Explore markets</span><h2>Choose a property</h2></div><div className="segmented"><button aria-pressed={view==="cards"} onClick={()=>setView("cards")}><LayoutGrid size={15}/> Cards</button><button aria-pressed={view==="map"} onClick={()=>setView("map")}><Globe2 size={15}/> Map</button></div></div>
        {view==="cards"?<div className="properties">
          {properties.map(p=><button key={p.id} onClick={()=>chooseMarket(p.id)} aria-pressed={p.id===selected.id} className="property">
            <div className="property-image" style={{backgroundImage:'url("/estate/'+p.id+'.webp")'}}><span className="photo-label">Illustrative</span><span className="select-mark">{p.id===selected.id?<CheckCircle2 size={19}/>:<ArrowUpRight size={17}/>}</span></div>
            <div className="property-info"><span className="location"><MapPin size={13}/>{p.market}, {p.state}</span><h3>{p.name}</h3><p>{p.type} / {p.units} units</p><div className="property-details"><span>Base rent <b>{money(p.rent)}</b></span><span>Occupancy <b>{p.occupancy}%</b></span></div></div>
          </button>)}
        </div>:<div className="panel map-wrap"><div className="segmented city-list">{properties.map(p=><button key={p.id} aria-pressed={p.id===selected.id} onClick={()=>chooseMarket(p.id)}>{p.market}</button>)}</div><MarketMap selected={selected.id} onSelect={chooseMarket}/></div>}
      </section>
      <section className="section" id="performance">
        <div className="section-head"><div><span className="eyebrow">Property cashflow / simulated</span><h2>{selected.name} <span className="subtitle">{selected.market}</span></h2></div><div className="segmented"><button aria-pressed={period==="monthly"} onClick={()=>setPeriod("monthly")}>Monthly</button><button aria-pressed={period==="annual"} onClick={()=>setPeriod("annual")}>Annualized</button></div></div>
        {period==="annual"&&<p className="fineprint">Monthly scenario × 12, assuming identical conditions every month. No growth forecast.</p>}
        {scenarioError&&<ErrorBox message={"Scenario could not be calculated. "+scenarioError} retry={()=>{setScenarioError("");setScenarioAttempt(a=>a+1);}}/>}
        {!result&&!scenarioError&&<p className="loading" role="status">Calculating scenario...</p>}
        <div className="kpis" aria-live="polite">
          {([{label:"Effective rent",value:m?.effective_rent,base:result?.base.effective_rent,help:explain.rent,Icon:Building2},{label:"Operating income (NOI)",value:m?.noi,base:result?.base.noi,help:explain.noi,Icon:ChartNoAxesCombined},{label:"Distributable cash",value:m?.distributable,base:result?.base.distributable,help:explain.cash,Icon:Wallet}]).map(({label,value,base,help,Icon},i)=><article key={label} className={"panel kpi kpi-"+i}><div className="kpi-top"><Label help={help}>{label}</Label><Icon size={19}/></div><strong>{value===undefined?"—":fmt(value)}</strong><div className="kpi-foot"><span>{unit}</span>{value!==undefined&&base!==undefined&&<span className={value>=base?"positive":"negative"}>{value>=base?"+":""}{fmt(value-base)} vs base</span>}</div></article>)}
        </div>
      </section>
      {m&&result&&<>
        <section className="panel section" aria-label="Cash flow waterfall"><div className="section-head"><div><span className="eyebrow">Income bridge / {unit}</span><h2>Where the rent goes</h2></div><span className="pill">USD</span></div><p className="fineprint">Start with scheduled rent. Each deduction lowers the running balance; NOI and net cash are subtotals.</p>
          <div className="chart tall"><ResponsiveContainer width="100%" height="100%"><BarChart data={flow} margin={{top:15,right:10,left:6,bottom:0}}><CartesianGrid stroke={grid} vertical={false} strokeDasharray="3 4"/><XAxis dataKey="label" tick={axis} tickLine={false} axisLine={false}/><YAxis tickFormatter={chartMoney} tick={axis} width={72} axisLine={false} tickLine={false}/><ReferenceLine y={0} stroke="#64748b"/><Tooltip contentStyle={chartStyle} formatter={(_v,_name,item)=>{const row=item.payload as {kind:string;amount:number;to:number};return [fmt(row.kind==="cost"?row.amount:row.to),row.kind==="cost"?"Deduction":"Balance"];}}/><Bar dataKey="span" radius={4} isAnimationActive={false}>{flow.map(row=><Cell key={row.label} fill={row.kind==="cost"?colors.negative:row.kind==="final"?(row.to<0?colors.negative:colors.positive):colors.cyan}/>)}</Bar></BarChart></ResponsiveContainer></div>
          <div className="chart-legend"><span><i style={{background:colors.cyan}}/> Income / NOI</span><span><i style={{background:colors.negative}}/> Deduction / shortfall</span><span><i style={{background:colors.positive}}/> Net surplus</span></div>
        </section>
        <section className="panel section"><div className="section-head"><div><span className="eyebrow">Scenario comparison</span><h2>Baseline vs {mode==="Base"?"current base":mode.toLowerCase()}</h2></div><span className={result.change_in_cash>=0?"positive":"negative"}>{result.change_in_cash>=0?"+":""}{fmt(result.change_in_cash)} net cash</span></div>
          <div className="chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={[{name:"Effective rent",base:result.base.effective_rent*scale,current:m.effective_rent*scale},{name:"NOI",base:result.base.noi*scale,current:m.noi*scale},{name:"Net cash",base:result.base.net_after_reserve_target*scale,current:m.net_after_reserve_target*scale}]}><CartesianGrid vertical={false} stroke={grid} strokeDasharray="3 4"/><XAxis dataKey="name" tick={axis} axisLine={false} tickLine={false}/><YAxis tick={axis} tickFormatter={chartMoney} width={64}/><ReferenceLine y={0} stroke="#64748b"/><Tooltip contentStyle={chartStyle} formatter={v=>money(Number(v))}/><Legend/><Bar dataKey="base" name="Baseline" fill={colors.indigo} radius={[4,4,0,0]} isAnimationActive={false}/><Bar dataKey="current" name="Scenario" fill={colors.cyan} radius={[4,4,0,0]} isAnimationActive={false}/></BarChart></ResponsiveContainer></div>
        </section>
      </>}
      <section id="market" className="panel section">
        <div className="section-head"><div><span className="eyebrow">Market intelligence</span><h2>{selected.market} market context</h2></div><span className="pill">{market?(market.simulated?"Synthetic fallback":"Historical snapshot"):"Loading"}</span></div>
        {marketError?<ErrorBox message={marketError} retry={()=>{setMarketError("");setMarketAttempt(a=>a+1);}}/>:!latest||!market?<p className="loading">Loading market history...</p>:<>
          {market.simulated&&<p className="warning" role="status"><CircleAlert size={17}/> Synthetic demo benchmarks. {market.warning||"Real market data is unavailable."}</p>}
          <p className="fineprint">{market.source} / {market.region} / {market.series[0].month} to {latest.month}</p>
          <div className="market-summary"><div><small>{market.simulated?"Sample rent":"Latest ZORI rent"} ({latest.month})</small><strong>{money(latest.rent)}</strong>{rentChange!==null&&<span className={rentChange>=0?"positive":"negative"}>{rentChange>=0?"+":""}{rentChange.toFixed(1)}% year over year</span>}</div><div><small>{market.simulated?"Sample rate":"US 30-year mortgage rate"}</small><strong>{pct(latest.mortgage_pct)}</strong><span className="muted">Monthly average / {latest.month}</span></div></div>
          <div className="section-head chart-controls"><div className="segmented"><button aria-pressed={metric==="rent"} onClick={()=>setMetric("rent")}>Rental trends</button><button aria-pressed={metric==="mortgage"} onClick={()=>setMetric("mortgage")}>Mortgage rates</button></div><div className="segmented">{[[12,"1Y"],[36,"3Y"],[120,"10Y"],[999,"All"]].map(([n,label])=><button key={n} aria-pressed={range===n} onClick={()=>{setRange(Number(n));setMonth(latest.month);}}>{label}</button>)}</div></div>
          <div className="chart tall"><ResponsiveContainer width="100%" height="100%">{metric==="rent"?<AreaChart data={rows} onClick={event=>{if(event?.activeLabel)setMonth(String(event.activeLabel));}}><defs><linearGradient id="rentFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={colors.cyan} stopOpacity={.33}/><stop offset="100%" stopColor={colors.cyan} stopOpacity={0}/></linearGradient></defs><CartesianGrid vertical={false} stroke={grid} strokeDasharray="3 4"/><XAxis dataKey="month" minTickGap={42} tick={axis}/><YAxis tick={axis} tickFormatter={rentAxis} domain={["auto","auto"]} width={76}/><Tooltip contentStyle={chartStyle} formatter={v=>money(Number(v))}/>{point&&<ReferenceLine x={point.month} stroke="#64748b" strokeDasharray="3 3"/>}<Area type="monotone" dataKey="rent" name="Rent benchmark" fill="url(#rentFill)" stroke={colors.cyan} strokeWidth={2.5} isAnimationActive={false}/></AreaChart>:<LineChart data={rows} onClick={event=>{if(event?.activeLabel)setMonth(String(event.activeLabel));}}><CartesianGrid stroke={grid} vertical={false} strokeDasharray="3 4"/><XAxis dataKey="month" minTickGap={42} tick={axis}/><YAxis tick={axis} tickFormatter={v=>v+"%"} domain={["auto","auto"]} width={64}/><Tooltip contentStyle={chartStyle} formatter={v=>pct(Number(v))}/>{point&&<ReferenceLine x={point.month} stroke="#64748b" strokeDasharray="3 3"/>}<Line type="monotone" dataKey="mortgage_pct" name="National mortgage rate" stroke={colors.indigo} strokeWidth={2.5} dot={false} isAnimationActive={false}/></LineChart>}</ResponsiveContainer></div>
          <p className="fineprint">Historical data for market context. The rent benchmark is not a lease quote, and the rate does not change the simulated property loan.</p>
        </>}
      </section>
      {m&&result&&<section className="panel section"><div className="section-head"><div><span className="eyebrow">Cash distribution / {unit}</span><h2>Financial statement</h2></div><button className="small-button" onClick={()=>exportScenario(selected,result)}><Download size={15}/> CSV</button></div><div className="table-scroll"><table><thead><tr><th>Metric</th><th>Baseline</th><th>Scenario</th></tr></thead><tbody>{ledger(m).map(([name,value],i)=><tr className={["Net operating income","Net after reserve target","Distributable cash","Funding shortfall"].includes(name)?"subtotal":""} key={name}><th scope="row">{name}</th><td>{fmt(ledger(result.base)[i][1])}</td><td className={value<0||name==="Funding shortfall"&&value>0?"negative":""}>{fmt(value)}</td></tr>)}</tbody></table></div></section>}
    </section>
    <aside className="intelligence" id="studio">
      <section className="panel studio"><div className="section-head"><span className="eyebrow"><SlidersHorizontal size={14}/> Scenario studio</span><span className="pill">{mode}</span></div><h2>Test the investment.</h2><p className="fineprint">Adjust assumed monthly finances to see the impact in the charts.</p>
        <div className="presets">{(["Base","Upside","Stress"] as Preset[]).map(v=><button key={v} aria-pressed={mode===v} onClick={()=>applyPreset(v)}>{v}</button>)}</div>
        <p className="fineprint preset-note">{mode==="Stress"?"Occupancy −20 points, rent −5%, costs +15%.":mode==="Upside"?"Occupancy +5 points (capped at 100%), rent +5%.":mode==="Custom"?"Your custom assumptions.":"Baseline property assumptions."}</p>
        {controls.map(c=><div className="control" key={c.key}><label htmlFor={c.key}><Label help={c.note}>{c.label}</Label><b>{c.key==="occupancy"?inputs[c.key]+"%":money(inputs[c.key])}</b></label><input id={c.key} type="range" min={c.min} max={c.max} step={c.step} value={inputs[c.key]} onChange={e=>change(c.key,Number(e.target.value))}/><div className="range-labels"><span>{c.key==="occupancy"?"0%":money(c.min)}</span><span>{c.key==="occupancy"?"100%":money(c.max)}</span></div></div>)}
        <button className="reset" onClick={()=>applyPreset("Base")}><RotateCcw size={15}/> Reset to baseline</button>
        <div className={"insight "+status} aria-live="polite"><span className="eyebrow">Cash position</span><strong>{m?fmt(m.net_after_reserve_target):"—"}</strong><b>{m?m.shortfall>0?"Funding shortfall":m.distributable>0?"Distributable surplus":"No surplus":"Updating..."}</b>{m&&<p>{m.shortfall>0?(m.cash_before_reserves<0?"Rent does not cover costs and debt; reserve target increases the funding gap.":"Rent covers costs and debt, but the full reserve target is not met."):"The assumed rent covers operating costs, debt and the reserve target."}</p>}</div>
        {m&&<div className="risk-metrics"><div><Label help="Occupancy needed to cover operating expenses and debt, excluding reserves.">Break-even before reserve</Label><b>{pct(m.break_even_pct_before_reserves)}</b></div><div><Label help="Occupancy needed to cover expenses, debt and full reserve target. Above 100% is infeasible under these assumptions.">Break-even with reserve</Label><b className={reserveBreak!>100?"negative":""}>{pct(reserveBreak!)}</b></div><div className="gauge" aria-label="Current occupancy"><span style={{width:Math.min(100,m.occupancy_pct)+"%"}}/></div><p className="fineprint">Current occupancy {pct(m.occupancy_pct)} / {percentagePoints(m.occupancy_pct-reserveBreak!)} percentage points vs reserve-inclusive break-even</p><div><Label help="Net operating income divided by debt service. Less than 1 means NOI cannot cover the assumed debt payment.">Debt coverage (DSCR)</Label><b>{coverage===null?"N/A":coverage.toFixed(2)+"×"}</b></div></div>}
        <button className="export" disabled={!result} onClick={()=>result&&exportScenario(selected,result)}><Download size={17}/> Download scenario data</button>
      </section>
      <section className="panel context"><div className="section-head"><span className="eyebrow"><Landmark size={15}/> Market detail</span></div><h3>Selected month</h3>{point&&market?<><label className="month-label" htmlFor="month-picker">Explore a historical observation</label><select id="month-picker" value={point.month} onChange={e=>setMonth(e.target.value)}>{rows.map(p=><option key={p.month} value={p.month}>{p.month}</option>)}</select><div className="detail-values"><div><small>{market.simulated?"Sample rent":"ZORI rent"}</small><b>{money(point.rent)}</b></div><div><small>{market.simulated?"Sample rate":"FRED rate"}</small><b>{pct(point.mortgage_pct)}</b></div></div><p className="fineprint">{market.simulated?"Synthetic fallback data.":"Historical monthly snapshot."}</p></>:<p className="fineprint">Market detail appears when history is available.</p>}</section>
      <section className="panel context"><h3>Why this matters</h3><p>Rent alone does not determine how much owners can distribute. Vacancy, higher operating costs and debt payments can turn a healthy-looking property into a monthly funding gap.</p><h3>Who controls the rail?</h3><p>Owners and managers set rents and budgets. Tenants influence occupancy. Lenders determine financing terms. Reserve policy affects distributable cash.</p><details><summary>Model assumptions &amp; limitations</summary><p>Three fictional assets, fixed monthly assumptions, no income tax, exceptional capital works, refinancing or individual lease records. Historical benchmarks are locally downloaded snapshots. Images are AI-generated illustrative architecture.</p></details><p className="fineprint"><a href="https://www.zillow.com/research/data/" target="_blank" rel="noreferrer">Zillow Research</a> / <a href="https://fred.stlouisfed.org/series/MORTGAGE30US" target="_blank" rel="noreferrer">FRED MORTGAGE30US</a></p></section>
    </aside>
  </div>;
}
function previousYear(month:string){const [year,mon]=month.split("-");return (Number(year)-1)+"-"+mon;}
