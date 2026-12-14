import { logDeveloperEvent, logError } from "../services/logger.mjs";
import { evaluateFormula, validateFormula } from "./formula-engine.mjs";
import { translate } from "../i18n/i18n.mjs";

const MAX_CHART_SERIES=8;

export function parseDelimited(text, delimiter, headerRow = 1) {
  const firstLine = String(text).split(/\r?\n/, 1)[0] ?? "";
  const sep = delimiter ?? [",", "\t", ";", "|"].map(d => ({ d, n: [...firstLine].filter(c => c === d).length })).sort((a,b) => b.n-a.n)[0]?.d ?? ",";
  const rows = [];
  let row = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i+1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"' && cell === "") quoted = true;
    else if (ch === sep) { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i+1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some(value => value !== "")) rows.push(row);
      row = [];
    } else cell += ch;
  }
  row.push(cell);
  if (row.some(value => value !== "")) rows.push(row);
  if (!Number.isInteger(headerRow) || headerRow < 1) throw new Error("Başlık satırı 1 veya daha büyük bir satır numarası olmalı.");
  if (rows.length <= headerRow) throw new Error("Seçilen başlık satırının altında en az bir veri satırı bulunmalı.");
  const headers = rows[headerRow-1].map((header, i) => (header.trim() || `Sütun ${i+1}`).replace(/^\uFEFF/, ""));
  const data = rows.slice(headerRow).map(values => Object.fromEntries(headers.map((header, i) => [header, values[i] ?? ""])));
  return { headers, rows: data };
}

export function parseDataset(filename, text, options = {}) {
  const lower = filename.toLowerCase();
  if (/\.(jsonl|ndjson)$/.test(lower)) {
    const values = text.split(/\r?\n/).filter(line => line.trim()).map((line, i) => {
      try { return JSON.parse(line); } catch { throw new Error(`JSONL satırı ${i+1} okunamadı.`); }
    });
    return normalizeObjects(values);
  }
  if (/\.json$/.test(lower)) return normalizeObjects(JSON.parse(text));
  if (/\.(csv|tsv|txt)$/.test(lower)) return parseDelimited(text, options.delimiter ?? (lower.endsWith(".tsv") ? "\t" : undefined), options.headerRow ?? 1);
  throw new Error("Bu dosya türü desteklenmiyor. CSV, TSV, TXT, JSON, JSONL ve NDJSON seçin.");
}

function normalizeObjects(value) {
  const records = Array.isArray(value) ? value : value && typeof value === "object" ? [value] : null;
  if (!records?.length || records.some(record => !record || typeof record !== "object" || Array.isArray(record))) throw new Error("JSON dosyası nesne kayıtları içeren bir dizi olmalı.");
  const headers = [...new Set(records.flatMap(record => Object.keys(record)))];
  return { headers, rows: records.map(record => Object.fromEntries(headers.map(key => [key, record[key] ?? ""]))) };
}

export function profileDataset(dataset) {
  const { headers, rows } = dataset;
  logDeveloperEvent("analysis.profile.start",{records:rows.length,columns:headers.length});
  const profile=headers.map(name => {
    const values = rows.map(row => row[name]).filter(value => value !== "" && value != null);
    const numbers = values.map(value => typeof value === "number" ? value : Number(String(value).replace(/,/g, "")));
    const numeric = values.length > 0 && numbers.every(Number.isFinite);
    const dates = values.length > 0 && values.every(value => !Number.isNaN(Date.parse(value)));
    const unique = new Set(values.map(String)).size;
    return { name, kind: numeric ? "number" : dates ? "date" : "text", empty: rows.length-values.length, unique, sample: values.slice(0,3).map(value=>String(value).slice(0,80)) };
  });
  logDeveloperEvent("analysis.profile.complete",{records:rows.length,columns:headers.length,types:profile.map(field=>({name:field.name,kind:field.kind,empty:field.empty,unique:field.unique}))});
  return profile;
}

function chartNumber(value, field, rowNumber) {
  if (value == null || String(value).trim() === "") return null;
  const number = typeof value === "number" ? value : Number(String(value).replace(/,/g, "").trim());
  if (!Number.isFinite(number)) throw new Error(`'${field}' sütununda ${rowNumber}. satır sayıya çevrilemiyor.`);
  return number;
}

function chartPeriod(row, schema, rowNumber) {
  if (schema.dateField) {
    const raw = row[schema.dateField];
    if (raw == null || String(raw).trim() === "") return { key:"(boş)", label:"(boş)", order:Number.POSITIVE_INFINITY };
    const date = new Date(raw);
    if (!Number.isFinite(date.getTime())) throw new Error(`'${schema.dateField}' sütununda ${rowNumber}. satır tarih olarak okunamıyor.`);
    const year = date.getUTCFullYear(), month = date.getUTCMonth() + 1;
    return schema.dateGrain === "year"
      ? { key:String(year), label:String(year), order:year }
      : { key:`${year}-${String(month).padStart(2,"0")}`, label:`${year}-${String(month).padStart(2,"0")}`, order:year*12+month };
  }
  const yearField = schema.yearField ?? (schema.dateGrain === "year" ? schema.dimensionFields?.[0] ?? schema.dimension : schema.dimensionFields?.[0]);
  const monthField = schema.monthField ?? schema.dimensionFields?.[1];
  const rawYear = yearField ? row[yearField] : "";
  const rawMonth = monthField ? row[monthField] : row[schema.dimension];
  const year = rawYear == null || String(rawYear).trim() === "" ? null : Number(String(rawYear).trim());
  const month = rawMonth == null || String(rawMonth).trim() === "" ? null : Number(String(rawMonth).trim());
  if (year != null && !Number.isInteger(year)) throw new Error(`'${yearField}' sütununda ${rowNumber}. satır yıl olarak okunamıyor.`);
  if (schema.dateGrain === "year") {
    if (year == null) return { key:"(boş)", label:"(boş)", order:Number.POSITIVE_INFINITY };
    return { key:String(year), label:String(year), order:year };
  }
  if (month != null && (!Number.isInteger(month) || month < 1 || month > 12)) throw new Error(`'${monthField ?? schema.dimension}' sütununda ${rowNumber}. satır ay değeri 1–12 arasında değil.`);
  if (month == null) return { key:"(boş)", label:"(boş)", order:Number.POSITIVE_INFINITY };
  if (year == null) return { key:String(month).padStart(2,"0"), label:String(month).padStart(2,"0"), order:month };
  const label=`${year}-${String(month).padStart(2,"0")}`;
  return { key:label, label, order:year*12+month };
}

function compareCategoryValues(left,right){
  const leftNumber=Number(left),rightNumber=Number(right);
  if(left.trim()!==""&&right.trim()!==""&&Number.isFinite(leftNumber)&&Number.isFinite(rightNumber)){
    const numericOrder=leftNumber-rightNumber;
    if(numericOrder)return numericOrder;
  }
  return left<right?-1:left>right?1:0;
}

function aggregateChartInternal(dataset, schema) {
  const { headers, rows } = dataset;
  const dimensionFields=Array.isArray(schema.dimensionFields)&&schema.dimensionFields.length?schema.dimensionFields:[schema.dimension];
  if (dimensionFields.some(field=>!field||!headers.includes(field))) throw new Error("Gruplama sütunu veri setinde yok.");
  if(schema.seriesBy&&!headers.includes(schema.seriesBy))throw new Error("Renk/seri sütunu veri setinde yok.");
  if (schema.type === "scatter") {
    if (!headers.includes(schema.measure)) throw new Error("Dağılım grafiğinin Y sütunu veri setinde yok.");
    const points=rows.map(row=>{
      const x=Number(String(row[schema.dimension]??"").replace(/,/g,"")),y=Number(String(row[schema.measure]??"").replace(/,/g,""));
      if(!Number.isFinite(x)||!Number.isFinite(y))throw new Error("Dağılım grafiği için X ve Y sütunları sayısal olmalı.");
      return {label:String(row[schema.dimension]),x,y};
    });
    return points.sort((a,b)=>a.x-b.x);
  }
  if (schema.type === "candlestick") {
    const fields=[schema.openField,schema.highField,schema.lowField,schema.closeField];
    if(fields.some(field=>!field||!headers.includes(field)))throw new Error("Mum grafiği için geçerli açılış, en yüksek, en düşük ve kapanış (OHLC) sütunları gerekir.");
    return rows.map((row,index)=>{
      const [open,high,low,close]=fields.map(field=>Number(String(row[field]??"").replace(/,/g,"")));
      if(![open,high,low,close].every(Number.isFinite)||high<low||open>high||open<low||close>high||close<low)throw new Error(`Mum grafiği OHLC değerleri ${index+1}. satırda tutarsız.`);
      return {label:String(row[schema.dimension]??"(boş)"),open,high,low,close};
    });
  }
  const allowedFormulas=new Set(["sum","average","count","profit","loss","margin","growth","custom"]);
  const metrics=Array.isArray(schema.series)&&schema.series.length?schema.series:[{
    id:"value",label:schema.measure||schema.formula||schema.aggregate||"value",measure:schema.measure,
    formula:schema.formula||(allowedFormulas.has(schema.aggregate)?schema.aggregate:"sum"),aggregate:schema.aggregate,
    revenueField:schema.revenueField,costField:schema.costField,expression:schema.expression
  }];
  if(metrics.length>MAX_CHART_SERIES)throw new Error("Bir grafikte en fazla "+MAX_CHART_SERIES+" hesap serisi kullanılabilir.");
  for(const metric of metrics){
    const formula=metric.formula??metric.aggregate??"sum";
    if(!allowedFormulas.has(formula))throw new Error(`Desteklenmeyen hesaplama formülü: ${formula}`);
    if(["sum","average","growth"].includes(formula)&&!headers.includes(metric.measure))throw new Error("Hesaplama sütunu veri setinde yok.");
    if(["profit","loss","margin"].includes(formula)&&(!headers.includes(metric.revenueField)||!headers.includes(metric.costField)))throw new Error("Kâr/zarar formülü için gelir ve maliyet sütunları gerekir.");
    if(formula==="custom")validateFormula(metric.expression,headers);
  }
  let categories=[""];
  if(schema.seriesBy){
    const distinct=new Set();
    for(const row of rows){
      distinct.add(String(row[schema.seriesBy]??"(boş)"));
    }
    categories=[...distinct].sort(compareCategoryValues);
    if(categories.length>MAX_CHART_SERIES){
      const limit=Number(schema.seriesLimit);
      if(!Number.isInteger(limit)||limit<1||limit>MAX_CHART_SERIES)throw new Error("Bir grafikte en fazla "+MAX_CHART_SERIES+" renk serisi gösterilebilir. İlk grupları göstermek için seri sınırı seçin.");
      const primary=metrics[0],formula=primary.formula??primary.aggregate??"sum",scores=new Map(categories.map(category=>[category,0]));
      for(let index=0;index<rows.length;index++){
        const row=rows[index],category=String(row[schema.seriesBy]??"(boş)");let value=0;
        if(formula==="count")value=1;
        else if(["profit","loss","margin"].includes(formula)){
          const revenue=chartNumber(row[primary.revenueField],primary.revenueField,index+1),cost=chartNumber(row[primary.costField],primary.costField,index+1);
          if(revenue!==null&&cost!==null){const delta=revenue-cost;value=formula==="loss"?Math.max(-delta,0):delta;}
        }else if(formula==="custom")value=evaluateFormula(primary.expression,row,headers)??0;
        else value=chartNumber(row[primary.measure],primary.measure,index+1)??0;
        scores.set(category,(scores.get(category)??0)+value);
      }
      categories=[...categories].sort((a,b)=>(scores.get(b)??0)-(scores.get(a)??0)||compareCategoryValues(a,b)).slice(0,limit);
    }
  }
  const groups = new Map();
  for (let rowIndex=0;rowIndex<rows.length;rowIndex++) {
    const row=rows[rowIndex];
    const period=schema.dateGrain?chartPeriod(row,schema,rowIndex+1):null;
    const parts=period?[period.label]:dimensionFields.map(field=>String(row[field]??"(boş)"));
    const label=parts.join(" · ");
    const key=period?period.key:JSON.stringify(parts);
    const entry = groups.get(key) ?? { label, order:period?.order, parts, values:new Map() };
    const category=schema.seriesBy?String(row[schema.seriesBy]??"(boş)"):"";
    for(let metricIndex=0;metricIndex<metrics.length;metricIndex++){
      const metric=metrics[metricIndex],formula=metric.formula??metric.aggregate??"sum",id=String(metric.id??`metric-${metricIndex}`);
      const bucketKey=`${category}\u001f${id}`;
      const valueEntry=entry.values.get(bucketKey)??{sum:0,count:0,revenue:0,delta:0};
      if(formula==="count")valueEntry.count++;
      else if(formula==="profit"||formula==="loss"||formula==="margin"){
        const revenue=chartNumber(row[metric.revenueField],metric.revenueField,rowIndex+1),cost=chartNumber(row[metric.costField],metric.costField,rowIndex+1);
        if(revenue!==null&&cost!==null){const delta=revenue-cost;valueEntry.revenue+=revenue;valueEntry.delta+=delta;valueEntry.sum+=formula==="loss"?Math.max(-delta,0):formula==="profit"?delta:delta;valueEntry.count++;}
      }else{
        const value=formula==="custom"?evaluateFormula(metric.expression,row,headers):chartNumber(row[metric.measure],metric.measure,rowIndex+1);
        if(value!==null){valueEntry.sum+=value;valueEntry.count++;}
      }
      entry.values.set(bucketKey,valueEntry);
    }
    groups.set(key, entry);
  }
  let values=[...groups.values()].map(item=>({label:item.label,order:item.order,parts:item.parts,values:item.values}));
  if(schema.dateGrain)values.sort((a,b)=>a.order-b.order||a.label.localeCompare(b.label));
  else if(schema.sort==="label"||schema.sort==="chronological")values.sort((a,b)=>{
    for(let i=0;i<Math.min(a.parts.length,b.parts.length);i++){
      const left=Number(a.parts[i]),right=Number(b.parts[i]);
      const comparison=Number.isFinite(left)&&Number.isFinite(right)?left-right:a.parts[i].localeCompare(b.parts[i]);
      if(comparison)return comparison;
    }
    return a.label.localeCompare(b.label);
  });
  else values.sort((a,b)=>{
    const metric=metrics[0],category=categories[0];
    const raw=(entry,cat)=>entry.values.get(`${cat}\u001f${String(metric.id??"value")}`);
    return (raw(b,category)?.sum??0)-(raw(a,category)?.sum??0);
  });
  const limit=schema.dateGrain?schema.limit:(schema.limit??20);
  if(Number.isInteger(limit)&&limit>=0)values=values.slice(0,limit);
  const metricLabel=metric=>String(metric.label??metric.measure??metric.formula??metric.aggregate??"Ölçü");
  const computed=values.map(point=>{
    const series=[];
    for(const category of categories)for(let index=0;index<metrics.length;index++){
      const metric=metrics[index],formula=metric.formula??metric.aggregate??"sum",id=String(metric.id??`metric-${index}`),aggregate=metric.aggregate??schema.aggregate??"sum";
      const accumulator=point.values.get(`${category}\u001f${id}`)??{sum:0,count:0,revenue:0,delta:0};
      let value=formula==="count"?accumulator.count:formula==="average"?(accumulator.count?accumulator.sum/accumulator.count:0):formula==="margin"?(accumulator.revenue?accumulator.delta/accumulator.revenue*100:0):accumulator.sum;
      series.push({id:id+(schema.seriesBy?":"+category:""),label:metricLabel(metric)+(schema.seriesBy?" · "+category:""),value,raw:accumulator.sum,formula,aggregate});
    }
    return {label:point.label,order:point.order,series};
  });
  for(const metric of metrics.filter(item=>(item.formula??item.aggregate)==="growth")){
    const id=String(metric.id??"value");
    for(const category of categories){let previous=null;for(const point of computed){const current=point.series.find(item=>item.id===id+(schema.seriesBy?":"+category:""));if(!current)continue;const raw=current.raw;current.value=previous===null||previous===0?null:(raw-previous)/Math.abs(previous)*100;previous=raw;}}
  }
  if(metrics.length===1&&!schema.seriesBy)return computed.map(point=>({label:point.label,value:point.series[0]?.value}));
  return computed.map(point=>({label:point.label,value:point.series[0]?.value??0,series:point.series.map(({raw,...series})=>series)}));
}

export function aggregateChart(dataset,schema){
  logDeveloperEvent("chart.aggregate.start",{chartId:schema?.chartId,type:schema?.type,dimensionFields:schema?.dimensionFields??[schema?.dimension],seriesBy:schema?.seriesBy,dateGrain:schema?.dateGrain,aggregate:schema?.aggregate,formula:schema?.formula,seriesFormulas:schema?.series?.map(item=>item.formula)});
  try{
    const values=aggregateChartInternal(dataset,schema);
    logDeveloperEvent("chart.aggregate.complete",{chartId:schema?.chartId,points:values.length});
    return values;
  }catch(error){
    void logError("chart.aggregate",error,{chartId:schema?.chartId,type:schema?.type,dimensionFields:schema?.dimensionFields??[schema?.dimension]});
    throw error;
  }
}

function numericField(dataset, name) {
  if (!dataset.headers.includes(name)) throw new Error(`Hesaplama sütunu veri setinde yok: ${name}`);
  return dataset.rows.map((row, index) => {
    const raw = row[name];
    if (raw == null || String(raw).trim() === "") return null;
    const value = typeof raw === "number" ? raw : Number(String(raw).replace(/,/g, "").trim());
    if (!Number.isFinite(value)) throw new Error(`'${name}' sütununda ${index + 1}. satır sayıya çevrilemiyor.`);
    return value;
  });
}

/** Calculate only explicitly supported, deterministic business formulas. */
function calculateMetricInternal(dataset, metric) {
  const formula = metric?.formula;
  if (["sum", "average"].includes(formula)) {
    const values = numericField(dataset, metric.measure).filter(value => value !== null);
    if (!values.length) return 0;
    const total = values.reduce((sum, value) => sum + value, 0);
    return formula === "sum" ? total : total / values.length;
  }
  if (formula === "count") return dataset.rows.length;
  if (!["profit", "loss", "margin"].includes(formula)) throw new Error("Desteklenmeyen metrik formülü.");
  const revenues = numericField(dataset, metric.revenueField);
  const costs = numericField(dataset, metric.costField);
  let revenueTotal = 0, profitTotal = 0, lossTotal = 0;
  for (let i = 0; i < dataset.rows.length; i++) {
    if (revenues[i] === null || costs[i] === null) continue;
    const revenue = revenues[i], delta = revenue - costs[i];
    revenueTotal += revenue;
    profitTotal += Math.max(delta, 0);
    lossTotal += Math.min(delta, 0);
  }
  if (formula === "profit") return profitTotal + lossTotal;
  if (formula === "loss") return lossTotal;
  return revenueTotal === 0 ? 0 : ((profitTotal + lossTotal) / revenueTotal) * 100;
}

export function calculateMetric(dataset,metric){
  logDeveloperEvent("analysis.formula.start",{formula:metric?.formula,measure:metric?.measure,revenueField:metric?.revenueField,costField:metric?.costField});
  try{
    const result=calculateMetricInternal(dataset,metric);
    logDeveloperEvent("analysis.formula.complete",{formula:metric?.formula,result});
    return result;
  }catch(error){
    void logError("analysis.formula",error,{formula:metric?.formula,measure:metric?.measure,revenueField:metric?.revenueField,costField:metric?.costField});
    throw error;
  }
}

/** Compare inclusive date ranges using the same fixed aggregation rules. */
export function comparePeriods(dataset, comparison) {
  const { dateField, measure, aggregate, current, previous } = comparison ?? {};
  if (!dataset.headers.includes(dateField)) throw new Error("Dönem karşılaştırma tarih sütunu bulunamadı.");
  if (!dataset.headers.includes(measure)) throw new Error("Dönem karşılaştırma ölçü sütunu bulunamadı.");
  if (!["sum", "average", "count"].includes(aggregate)) throw new Error("Desteklenmeyen dönem karşılaştırma hesabı.");
  const ranges = [current, previous].map(range => {
    const start = Date.parse(range?.from);
    const endDate = String(range?.to ?? "");
    const end = Date.parse(endDate) + (/^\d{4}-\d{2}-\d{2}$/.test(endDate) ? 86_399_999 : 0);
    if (!Number.isFinite(start) || !Number.isFinite(end) || start > end) throw new Error("Dönem başlangıç ve bitiş tarihleri geçersiz.");
    return { start, end };
  });
  const values = ranges.map(({ start, end }) => {
    const selected = [];
    for (const row of dataset.rows) {
      const rawDate = row[dateField];
      if (rawDate == null || String(rawDate).trim() === "") continue;
      const date = Date.parse(rawDate);
      if (!Number.isFinite(date)) throw new Error(`'${dateField}' sütununda tarih okunamıyor.`);
      if (date < start || date > end) continue;
      if (aggregate === "count") { selected.push(1); continue; }
      const rawValue = row[measure];
      if (rawValue == null || String(rawValue).trim() === "") continue;
      const value = typeof rawValue === "number" ? rawValue : Number(String(rawValue).replace(/,/g, "").trim());
      if (!Number.isFinite(value)) throw new Error(`'${measure}' sütununda sayısal olmayan değer var.`);
      selected.push(value);
    }
    if (aggregate === "count") return selected.length;
    if (!selected.length) return 0;
    const total = selected.reduce((sum, value) => sum + value, 0);
    return aggregate === "average" ? total / selected.length : total;
  });
  const [currentValue, previousValue] = values;
  return {
    current: currentValue,
    previous: previousValue,
    difference: currentValue - previousValue,
    percentChange: previousValue === 0 ? null : ((currentValue - previousValue) / Math.abs(previousValue)) * 100
  };
}

function printableCell(value) {
  if (value == null) return "";
  if (typeof value === "object") return JSON.stringify(value);
  const text = String(value);
  return typeof value === "string" && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
}

function csvCell(value) {
  const text = printableCell(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Export a dataset as spreadsheet-safe UTF-8 CSV. */
export function exportRowsAsCsv(dataset) {
  const lines = [dataset.headers.map(csvCell).join(",")];
  for (const row of dataset.rows) lines.push(dataset.headers.map(name => csvCell(row[name])).join(","));
  return `\uFEFF${lines.join("\r\n")}`;
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[char]);
}

/** Build a standalone, printable report from local dataset metadata and saved chart schemas. */
export function createHtmlReport(dataset, chartSchemas = [], generatedAt = new Date().toISOString(), options = {}) {
  if(generatedAt&&typeof generatedAt==="object"){options=generatedAt;generatedAt=new Date().toISOString();}
  const locale=options.locale??"tr";
  const profile = profileDataset(dataset);
  const fieldRows = profile.map(field => `<tr><td>${escapeHtml(field.name)}</td><td>${escapeHtml(field.kind)}</td><td>${field.empty}</td><td>${field.unique}</td></tr>`).join("");
  const kpiReports=(options.kpis??[]).map(item=>`<tr><td>${escapeHtml(translate(item.labelKey,locale))}</td><td>${escapeHtml(item.value)}</td></tr>`).join("");
  const chartReports = chartSchemas.map(schema => {
    let values = [];
    try { values = aggregateChart(dataset, schema); } catch(error) { void logError("report.chart",error,{chartId:schema.chartId,dimensionFields:schema.dimensionFields??[schema.dimension]}); }
    const rows = values.flatMap(item=>item.series?.length?item.series.map(series=>`<tr><td>${escapeHtml(item.label)}</td><td>${escapeHtml(series.label)}</td><td>${escapeHtml(series.value)}</td></tr>`):[`<tr><td>${escapeHtml(item.label)}</td><td>${escapeHtml(schema.measure??schema.aggregate??"")}</td><td>${escapeHtml(item.value)}</td></tr>`]).join("");
    const title=schema.titleKey?translate(schema.titleKey,locale):schema.title;
    const chartType=translate("chart.type."+schema.type,locale);
    return `<section><h2>${escapeHtml(title)}</h2><p>${escapeHtml(chartType)} · ${escapeHtml(schema.aggregate??"")} · ${escapeHtml((schema.dimensionFields??[schema.dimension]).filter(Boolean).join(" · "))}</p><table><thead><tr><th>${escapeHtml(translate("report.group",locale))}</th><th>${escapeHtml(translate("report.column",locale))}</th><th>${escapeHtml(translate("report.result",locale))}</th></tr></thead><tbody>${rows}</tbody></table></section>`;
  }).join("");
  const safeTime = escapeHtml(new Date(generatedAt).toLocaleString(locale));
  const kpiSection=kpiReports?`<section><h2>${escapeHtml(translate("dashboard.automaticKpis",locale))}</h2><table><thead><tr><th>${escapeHtml(translate("report.column",locale))}</th><th>${escapeHtml(translate("report.result",locale))}</th></tr></thead><tbody>${kpiReports}</tbody></table></section>`:"";
  return `<!doctype html><html lang="${escapeHtml(locale)}"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escapeHtml(dataset.name ?? "DataCompass report")}</title><style>body{font:15px Arial,sans-serif;max-width:900px;margin:40px auto;padding:0 20px;color:#172b4d}h1{font-size:26px}p{color:#65758b}table{border-collapse:collapse;width:100%;margin:12px 0 24px}th,td{border-bottom:1px solid #dce3ec;text-align:left;padding:8px}th{background:#f3f6fa}section{margin-top:32px}@media print{body{margin:0;max-width:none}}</style><body><h1>${escapeHtml(dataset.name ?? "DataCompass report")}</h1><p>${escapeHtml(translate("report.generated",locale))}: ${safeTime}</p><p>${dataset.rows.length} ${escapeHtml(translate("dashboard.rowCount",locale))} · ${dataset.headers.length} ${escapeHtml(translate("dashboard.fieldCount",locale))}</p><h2>${escapeHtml(translate("dashboard.dataSummary",locale))}</h2><table><thead><tr><th>${escapeHtml(translate("report.column",locale))}</th><th>${escapeHtml(translate("report.kind",locale))}</th><th>${escapeHtml(translate("report.empty",locale))}</th><th>${escapeHtml(translate("report.distinct",locale))}</th></tr></thead><tbody>${fieldRows}</tbody></table>${kpiSection}${chartReports}</body></html>`;
}

function zipText(data, start, length) {
  return new TextDecoder("utf-8").decode(data.subarray(start, start + length));
}

async function openZip(input) {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let endOffset = -1;
  const lowerBound = Math.max(0, bytes.length - 65_557);
  for (let i = bytes.length - 22; i >= lowerBound; i--) {
    if (view.getUint32(i, true) === 0x06054b50) { endOffset = i; break; }
  }
  if (endOffset < 0) throw new Error("XLSX dosyasının ZIP dizini bulunamadı.");
  const entriesCount = view.getUint16(endOffset + 10, true);
  const directoryOffset = view.getUint32(endOffset + 16, true);
  if (entriesCount > 10_000) throw new Error("XLSX dosyasında izin verilenden fazla parça var.");
  const entries = new Map();
  let cursor = directoryOffset, expandedSize = 0;
  for (let i = 0; i < entriesCount; i++) {
    if (view.getUint32(cursor, true) !== 0x02014b50) throw new Error("XLSX ZIP dizini bozuk.");
    const flags = view.getUint16(cursor + 8, true), method = view.getUint16(cursor + 10, true);
    const compressedSize = view.getUint32(cursor + 20, true), uncompressedSize = view.getUint32(cursor + 24, true);
    const nameLength = view.getUint16(cursor + 28, true), extraLength = view.getUint16(cursor + 30, true), commentLength = view.getUint16(cursor + 32, true);
    const localOffset = view.getUint32(cursor + 42, true), path = zipText(bytes, cursor + 46, nameLength);
    if (flags & 1) throw new Error("Şifrelenmiş XLSX dosyaları desteklenmiyor.");
    expandedSize += uncompressedSize;
    if (uncompressedSize > 64 * 1024 * 1024 || expandedSize > 256 * 1024 * 1024) throw new Error("XLSX açıldıktan sonra izin verilen boyutu aşıyor.");
    entries.set(path, { method, compressedSize, uncompressedSize, localOffset });
    cursor += 46 + nameLength + extraLength + commentLength;
  }
  return async path => {
    const entry = entries.get(path);
    if (!entry) return "";
    const nameLength = view.getUint16(entry.localOffset + 26, true), extraLength = view.getUint16(entry.localOffset + 28, true);
    const start = entry.localOffset + 30 + nameLength + extraLength;
    const compressed = bytes.subarray(start, start + entry.compressedSize);
    let content;
    if (entry.method === 0) content = compressed;
    else if (entry.method === 8) {
      try {
        const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
        content = new Uint8Array(await new Response(stream).arrayBuffer());
      } catch { throw new Error("XLSX içindeki bir parça açılamadı."); }
    } else throw new Error("XLSX içinde desteklenmeyen bir ZIP sıkıştırma yöntemi var.");
    if (content.length !== entry.uncompressedSize) throw new Error("XLSX parçasının boyut bilgisi uyuşmuyor.");
    return new TextDecoder("utf-8").decode(content);
  };
}

function xmlEntities(text) {
  return text.replace(/&#x([\da-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
}

function xmlAttr(attributes, name) {
  const escaped = name.replace(":", "\\:");
  const match = attributes.match(new RegExp(`(?:^|\\s)${escaped}\\s*=\\s*[\"']([^\"']*)[\"']`));
  return match ? xmlEntities(match[1]) : "";
}

function xmlTexts(fragment) {
  return [...fragment.matchAll(/<(?:[A-Za-z0-9_.-]+:)?t\b[^>]*>([\s\S]*?)<\/(?:[A-Za-z0-9_.-]+:)?t>/g)].map(match => xmlEntities(match[1])).join("");
}

function zipPath(base, target) {
  const parts = target.startsWith("/") ? [] : base.split("/").slice(0, -1);
  for (const item of target.replace(/^\//, "").split("/")) {
    if (!item || item === ".") continue;
    if (item === "..") parts.pop(); else parts.push(item);
  }
  return parts.join("/");
}

function columnIndex(reference) {
  const letters = reference.match(/^[A-Z]+/i)?.[0]?.toUpperCase();
  if (!letters) return -1;
  return [...letters].reduce((value, char) => value * 26 + char.charCodeAt(0) - 64, 0) - 1;
}

function parseXlsxSheet(xml, sharedStrings, dateStyleIds, date1904) {
  const matrix = [];
  for (const rowMatch of xml.matchAll(/<row\b([^>]*)>([\s\S]*?)<\/row>/g)) {
    const rowNumber = Number(xmlAttr(rowMatch[1], "r")) || matrix.length + 1;
    const row = matrix[rowNumber - 1] ?? (matrix[rowNumber - 1] = []);
    for (const cellMatch of rowMatch[2].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const ref = xmlAttr(cellMatch[1], "r"), index = columnIndex(ref);
      if (index < 0) continue;
      const type = xmlAttr(cellMatch[1], "t"), body = cellMatch[2] ?? "";
      const value = body.match(/<v\b[^>]*>([\s\S]*?)<\/v>/)?.[1] ?? "";
      if (type === "inlineStr") row[index] = xmlTexts(body);
      else if (type === "s") row[index] = sharedStrings[Number(value)] ?? "";
      else if (type === "b") row[index] = value === "1";
      else if (value === "") row[index] = "";
      else if (type === "str" || type === "e") row[index] = xmlEntities(value);
      else {
        const number = Number(value);
        const style=Number(xmlAttr(cellMatch[1],"s"))||0;
        row[index] = !Number.isFinite(number) ? xmlEntities(value) : dateStyleIds.has(style) ? excelSerialToIso(number,date1904) : number;
      }
    }
  }
  const firstRowIndex = matrix.findIndex(row => row?.some(value => value !== "" && value != null));
  if (firstRowIndex < 0) throw new Error("Seçilen Excel sayfasında hücre bulunamadı.");
  const headers = matrix[firstRowIndex].map((value, index) => String(value ?? "").trim() || `Sütun ${index + 1}`);
  const rows = matrix.slice(firstRowIndex + 1).filter(row => row?.some(value => value !== "" && value != null))
    .map(row => Object.fromEntries(headers.map((header, index) => [header, row?.[index] ?? ""])));
  if (!rows.length) throw new Error("Excel sayfasında başlık satırının altında veri bulunamadı.");
  return { headers, rows };
}

function excelSerialToIso(serial,date1904){
  const epoch=date1904?Date.UTC(1904,0,1):Date.UTC(1899,11,30);
  const date=new Date(epoch+serial*86_400_000);
  if(!Number.isFinite(date.getTime()))throw new Error("Excel tarih değeri okunamadı.");
  const iso=date.toISOString();
  return Number.isInteger(serial)?iso.slice(0,10):iso;
}

function dateStylesFromXml(xml){
  const builtIn=new Set([...Array(9)].map((_,index)=>index+14));
  [27,28,29,30,31,32,33,34,35,36,45,46,47,50,51,52,53,54,55,56,57,58].forEach(id=>builtIn.add(id));
  const customDateIds=new Set();
  for(const match of xml.matchAll(/<numFmt\b([^>]*?)\/?\s*>/g)){
    const id=Number(xmlAttr(match[1],"numFmtId"));
    const format=xmlAttr(match[1],"formatCode").replace(/"[^"]*"/g,"").replace(/\\./g,"").toLowerCase();
    if(/[ymdhs]/.test(format))customDateIds.add(id);
  }
  const cellFormats=xml.match(/<cellXfs\b[^>]*>([\s\S]*?)<\/cellXfs>/)?.[1]??"";
  const dateStyles=new Set();let index=0;
  for(const match of cellFormats.matchAll(/<xf\b([^>]*?)(?:\/>|>[\s\S]*?<\/xf>)/g)){
    const formatId=Number(xmlAttr(match[1],"numFmtId"));
    if(builtIn.has(formatId)||customDateIds.has(formatId))dateStyles.add(index);
    index++;
  }
  return dateStyles;
}

/** Read local XLSX workbook sheets using built-in ZIP decompression (no bundled dependency). */
export async function parseXlsxWorkbook(input) {
  const read = await openZip(input);
  const workbookPath = "xl/workbook.xml", workbookXml = await read(workbookPath);
  if (!workbookXml) throw new Error("Dosya geçerli bir XLSX çalışma kitabı değil.");
  const relationshipsXml = await read("xl/_rels/workbook.xml.rels");
  const relationships = new Map();
  for (const match of relationshipsXml.matchAll(/<Relationship\b([^>]*?)\/?\s*>/g)) {
    const id = xmlAttr(match[1], "Id"), target = xmlAttr(match[1], "Target");
    if (id && target) relationships.set(id, zipPath(workbookPath, target));
  }
  const sharedXml = await read("xl/sharedStrings.xml");
  const sharedStrings = [...sharedXml.matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/g)].map(match => xmlTexts(match[1]));
  const stylesXml=await read("xl/styles.xml"),dateStyleIds=dateStylesFromXml(stylesXml);
  const workbookProperties=workbookXml.match(/<workbookPr\b([^>]*?)\/?\s*>/)?.[1]??"";
  const date1904=["1","true"].includes(xmlAttr(workbookProperties,"date1904").toLowerCase());
  const sheetRecords = [...workbookXml.matchAll(/<sheet\b([^>]*?)\/?\s*>/g)].map(match => ({
    name: xmlAttr(match[1], "name"), relationshipId: xmlAttr(match[1], "r:id")
  })).filter(item => item.name);
  if (!sheetRecords.length) throw new Error("Excel çalışma kitabında görünür sayfa bulunamadı.");
  const sheets = Object.create(null);
  for (const record of sheetRecords) {
    const path = relationships.get(record.relationshipId);
    if (!path) throw new Error(`'${record.name}' sayfasının dosya bağlantısı bulunamadı.`);
    const sheetXml = await read(path);
    if (!sheetXml) throw new Error(`'${record.name}' sayfası okunamadı.`);
    sheets[record.name] = parseXlsxSheet(sheetXml, sharedStrings, dateStyleIds, date1904);
  }
  return { sheetNames: sheetRecords.map(item => item.name), sheets };
}

/** Extract editable PowerPoint tables and text into local tabular rows without adding a dependency. */
export async function parsePptxWorkbook(input){
  const read=await openZip(input),presentationPath="ppt/presentation.xml",presentation=await read(presentationPath);
  if(!presentation)throw new Error("Dosya geçerli bir PowerPoint PPTX sunumu değil.");
  const rels=await read("ppt/_rels/presentation.xml.rels"),relationshipMap=new Map();
  for(const match of rels.matchAll(/<Relationship\b([^>]*?)\/?\s*>/g)){
    const id=xmlAttr(match[1],"Id"),target=xmlAttr(match[1],"Target");
    if(id&&target)relationshipMap.set(id,zipPath(presentationPath,target));
  }
  const slideIds=[...presentation.matchAll(/<p:sldId\b([^>]*?)\/?\s*>/g)].map(match=>xmlAttr(match[1],"r:id")).filter(Boolean);
  if(!slideIds.length)throw new Error("PowerPoint sunumunda okunabilir slayt bulunamadı.");
  const tableRecords=[],textRecords=[];
  for(let index=0;index<slideIds.length;index++){
    const path=relationshipMap.get(slideIds[index]);
    if(!path)continue;
    const xml=await read(path);
    for(const tableMatch of xml.matchAll(/<a:tbl\b[^>]*>([\s\S]*?)<\/a:tbl>/g)){
      const matrix=[...tableMatch[1].matchAll(/<a:tr\b[^>]*>([\s\S]*?)<\/a:tr>/g)].map(row=>[...row[1].matchAll(/<a:tc\b[^>]*>([\s\S]*?)<\/a:tc>/g)].map(cell=>xmlTexts(cell[1])));
      if(matrix.length<2)continue;
      const width=Math.max(...matrix.map(row=>row.length));
      const header=Array.from({length:Math.min(width,300)},(_,column)=>String(matrix[0][column]??"").trim()||"Column "+(column+1));
      tableRecords.push({slide:index+1,header,rows:matrix.slice(1)});
    }
    if(!tableRecords.some(item=>item.slide===index+1)){
      for(const paragraph of xml.matchAll(/<a:p\b[^>]*>([\s\S]*?)<\/a:p>/g)){
        const text=xmlTexts(paragraph[1]).trim();
        if(text)textRecords.push({Slide:index+1,Text:text});
      }
    }
  }
  if(tableRecords.length){
    const headers=["Slide",...new Set(tableRecords.flatMap(table=>table.header))].slice(0,301);
    const rows=[];
    for(const table of tableRecords)for(const cells of table.rows){
      const row={Slide:table.slide};
      for(let column=0;column<table.header.length;column++)row[table.header[column]]=cells[column]??"";
      rows.push(row);
    }
    if(rows.length)return {headers,rows:rows.map(row=>Object.fromEntries(headers.map(name=>[name,row[name]??""])))};
  }
  if(textRecords.length)return {headers:["Slide","Text"],rows:textRecords};
  throw new Error("Sunumda aktarılabilecek metin veya tablo bulunamadı.");
}

/** Best-effort local text extraction for text-based PDFs; scanned pages need OCR and are reported clearly. */
export async function parsePdfWorkbook(input){
  const bytes=input instanceof Uint8Array?input:new Uint8Array(input);
  const source=new TextDecoder("latin1").decode(bytes);
  if(!source.startsWith("%PDF-"))throw new Error("Dosya geçerli bir PDF değil.");
  const streams=[];
  for(const match of source.matchAll(/<<(.*?)>>\s*stream\r?\n/g)){
    const start=match.index+match[0].length,end=source.indexOf("endstream",start);
    if(end<0)continue;
    let data=bytes.subarray(start,end);while(data.length&&(data.at(-1)===10||data.at(-1)===13))data=data.slice(0,-1);
    if(/\/FlateDecode/.test(match[1])){
      try{data=new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer());}catch{continue;}
    }else if(/\/Filter/.test(match[1])&&!/\/Filter\s*\/FlateDecode/.test(match[1]))continue;
    streams.push(new TextDecoder("latin1").decode(data));
  }
  const decodeHex=hex=>{const clean=hex.replace(/\s/g,"");if(clean.length>=4&&clean.startsWith("FEFF")){let text="";for(let i=4;i+3<clean.length;i+=4)text+=String.fromCharCode(parseInt(clean.slice(i,i+4),16));return text;}return clean.match(/.{2}/g)?.map(pair=>String.fromCharCode(parseInt(pair,16))).join("")??"";};
  const texts=[];
  for(const stream of streams){
    const operators=/\(((?:\\.|[^\\)])*)\)\s*Tj|\[((?:.|\n)*?)\]\s*TJ|<([\da-f\s]+)>\s*Tj/g;
    for(const item of stream.matchAll(operators)){
      if(item[1]!=null)texts.push(item[1].replace(/\\([()\\])/g,"$1").replace(/\\n/g," ").replace(/\\r/g," "));
      else if(item[3])texts.push(decodeHex(item[3]));
      else if(item[2])for(const part of item[2].matchAll(/\(((?:\\.|[^\\)])*)\)|<([\da-f\s]+)>/g))texts.push(part[1]!=null?part[1].replace(/\\([()\\])/g,"$1"):decodeHex(part[2]));
    }
  }
  const lines=texts.map(value=>value.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,"").trim()).filter(Boolean);
  if(!lines.length)throw new Error("PDF içinde seçilebilir metin bulunamadı. Dosya taranmış olabilir; OCR gerekir.");
  return {headers:["Page","Text"],rows:lines.map((Text,index)=>({Page:index+1,Text}))};
}
