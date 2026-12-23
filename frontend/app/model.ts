export type Property = {id:string;name:string;market:string;state:string;type:string;units:number;rent:number;occupancy:number;expenses:number;debt:number;reserve:number};
export type Inputs = Pick<Property,"rent"|"occupancy"|"expenses"|"debt"|"reserve">;
export type Metrics = {occupancy_pct:number;rent_per_unit:number;scheduled_rent:number;vacancy_loss:number;effective_rent:number;operating_expenses:number;noi:number;debt_service:number;cash_before_reserves:number;reserve_target:number;net_after_reserve_target:number;distributable:number;shortfall:number;break_even_pct_before_reserves:number};
export type Result = {property_id:string;simulated:boolean;period:string;currency:string;base:Metrics;scenario:Metrics;change_in_cash:number};
export type Point = {month:string;rent:number;mortgage_pct:number};
export type Market = {source:string;simulated:boolean;region:string;series:Point[];warning:string|null};
export const API = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
export const money = (n:number) => (n===0?0:n).toLocaleString("en-US",{style:"currency",currency:"USD",maximumFractionDigits:2,minimumFractionDigits:Number.isInteger(n)?0:2});
export const pct = (n:number) => n.toFixed(2).replace(/\.?0+$/,"")+"%";
export const defaults = (p:Property):Inputs => ({rent:p.rent,occupancy:p.occupancy,expenses:p.expenses,debt:p.debt,reserve:p.reserve});
export type Preset = "Base"|"Upside"|"Stress";
export function preset(p:Property, mode:Preset):Inputs {
  const base=defaults(p);
  if(mode==="Upside")return {...base,occupancy:Math.min(100,p.occupancy+5),rent:Math.round(p.rent*1.05)};
  if(mode==="Stress")return {...base,occupancy:Math.max(0,p.occupancy-20),rent:Math.round(p.rent*0.95),expenses:Math.round(p.expenses*1.15)};
  return base;
}
export async function request<T>(path:string,options?:RequestInit):Promise<T>{
  const response=await fetch(API+path,options);
  if(!response.ok)throw new Error("API request failed ("+response.status+")");
  return response.json() as Promise<T>;
}
export function validMarket(data:Market):boolean{
  return typeof data.simulated==="boolean" && typeof data.source==="string" && Array.isArray(data.series) && data.series.length>0 && data.series.every(p=>typeof p.month==="string" && Number.isFinite(p.rent)&&Number.isFinite(p.mortgage_pct));
}
export function ledger(m:Metrics):[string,number][]{
  return [["Scheduled rent",m.scheduled_rent],["Vacancy loss",-m.vacancy_loss],["Effective rent",m.effective_rent],["Operating expenses",-m.operating_expenses],["Net operating income",m.noi],["Debt service",-m.debt_service],["Cash before reserves",m.cash_before_reserves],["Reserve target",-m.reserve_target],["Net after reserve target",m.net_after_reserve_target],["Distributable cash",m.distributable],["Funding shortfall",m.shortfall]];
}
export function waterfall(m:Metrics){
  const entries:[string,number,number,string][]=[
    ["Rent",0,m.scheduled_rent,"total"],
    ["Vacancy",m.scheduled_rent,m.effective_rent,"cost"],
    ["Expenses",m.effective_rent,m.noi,"cost"],
    ["NOI",0,m.noi,"total"],
    ["Debt",m.noi,m.cash_before_reserves,"cost"],
    ["Reserve",m.cash_before_reserves,m.net_after_reserve_target,"cost"],
    ["Net cash",0,m.net_after_reserve_target,"final"],
  ];
  return entries.map(([label,from,to,kind])=>({label,from,to,kind,amount:to-from,span:[Math.min(from,to),Math.max(from,to)] as [number,number]}));
}
export function exportScenario(property:Property,result:Result){
  // Exports simulated scenario figures only; raw market observations are excluded.
  const base=ledger(result.base),scenario=ledger(result.scenario);
  const rows=[
    ["Property",property.name,property.market+", "+property.state],
    ["Data status","Simulated property and assumptions","USD per month"],
    ["Metric","Baseline","Scenario"],
    ["Occupancy percent",result.base.occupancy_pct,result.scenario.occupancy_pct],
    ["Rent per unit",result.base.rent_per_unit,result.scenario.rent_per_unit],
    ...base.map(([name,value],i)=>[name,value,scenario[i][1]]),
    ["Break-even occupancy before reserves (%)",result.base.break_even_pct_before_reserves,result.scenario.break_even_pct_before_reserves]
  ];
  const csv=rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(",")).join("\r\n");
  const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8;"}));
  const a=document.createElement("a");a.href=url;a.download="estate-iq-"+property.id+"-scenario.csv";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
