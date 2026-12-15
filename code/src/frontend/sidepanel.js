import { aggregateChart, calculateMetric, comparePeriods, createHtmlReport, exportRowsAsCsv, parseDataset, parsePdfWorkbook, parsePptxWorkbook, parseXlsxWorkbook, profileDataset } from "../analysis/analysis-engine.mjs";
import { drawChart } from "../charts/chart-renderer.mjs";
import { chartRequirementIssue } from "../charts/chart-schema.mjs";
import { AI_PROVIDERS, parseFlexibleChartSuggestion, providerOrigin } from "../integrations/llm/provider-adapter.mjs";
import { requestAiProvider, requestProviderModels } from "../services/llm-service.mjs";
import { computeAutoInsights, datasetStructureKey, detectSemanticMappings, isSemanticMappingValid } from "../analysis/insight-engine.mjs";
import { LANGUAGES, applyTranslations, localizeErrorText, localizeText, translate } from "../i18n/i18n.mjs";
import { clearErrorLog, getLogEntries, logDeveloperEvent, logError } from "../services/logger.mjs";
import { apiOriginPermission, fetchReadOnlyJson, normalizeApiBaseUrl, parseRowsResponse, parseTableCatalog, resolveReadEndpoint } from "../integrations/data/rest-readonly-api.mjs";

const DB_NAME = "veripusula-local";
const DB_VERSION = 1;
const CHART_KEY = "veripusula.chartSchemas.v1";
const AI_SETTINGS_KEY = "veripusula.ai.settings.v1";
const AI_KEYS_KEY = "veripusula.ai.apiKeys.v1";
const THEME_KEY = "datacompass.theme.v1";
const REST_API_KEY = "datacompass.readOnlyApi.v1";
const MAPPING_KEY = "veripusula.semanticMappings.v1";
const SAVED_SCHEMA_KEY = "veripusula.autoSchemas.v1";
const $ = selector => document.querySelector(selector);
let dataset = null;
let currentProfile = [];
let pendingFile = null;
let pendingParsed = null;
let pendingWorkbook = null;
let toastTimer;
let aiSettings = {};
let aiKeys = {};
let autoInsights = null;
let locale = "tr";
let activeChartPeriod = {};
let remoteRefreshTimer = 0;
let remoteRefreshBusy = false;
let remoteConfig = null;
const aiConversation = [];

function notify(message) {
  const element = $("#toast"); element.textContent = localizeText(message,locale); element.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => element.classList.remove("show"), 2600);
}

const LOCALIZED_STATUS_SELECTORS="#api-status,#ai-connection-status,#ai-chat-status,#ai-chart-status,#import-status,#metric-result,#period-result,#analysis-error,#chart-error,#error-log-status";
function localizeStatusNodes(){for(const element of document.querySelectorAll(LOCALIZED_STATUS_SELECTORS))for(const node of element.childNodes)if(node.nodeType===Node.TEXT_NODE){const value=localizeText(node.textContent,locale);if(value!==node.textContent)node.textContent=value;}}
const statusObserver=new MutationObserver(records=>{for(const record of records){const element=record.target.nodeType===Node.TEXT_NODE?record.target.parentElement:record.target;if(element?.matches?.(LOCALIZED_STATUS_SELECTORS)||element?.closest?.(LOCALIZED_STATUS_SELECTORS)){for(const node of element.childNodes)if(node.nodeType===Node.TEXT_NODE){const value=localizeText(node.textContent,locale);if(value!==node.textContent)node.textContent=value;}}}});
for(const element of document.querySelectorAll(LOCALIZED_STATUS_SELECTORS))statusObserver.observe(element,{childList:true,characterData:true,subtree:true});

function openDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => request.result.createObjectStore("datasets");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function dbRequest(mode, action) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("datasets", mode);
    const request = action(transaction.objectStore("datasets"));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    transaction.oncomplete = () => db.close();
  });
}

async function saveDataset(record) { return dbRequest("readwrite", store => store.put(record, "active")); }
async function loadDataset() { return dbRequest("readonly", store => store.get("active")); }
async function removeDataset() { return dbRequest("readwrite", store => store.delete("active")); }
async function getCharts() { const result = await chrome.storage.local.get(CHART_KEY); return Array.isArray(result[CHART_KEY]) ? result[CHART_KEY] : []; }
async function setCharts(charts) { await chrome.storage.local.set({ [CHART_KEY]: charts }); }
function restConfigFromForm(){
  const baseUrl=normalizeApiBaseUrl($("#api-base-url").value).href.replace(/\/$/,"");
  return {baseUrl,tablesPath:$("#api-tables-path").value.trim(),rowsPath:$("#api-rows-path").value.trim(),token:$("#api-token").value.trim(),selectedTable:$("#api-table").value,autoRefresh:true};
}
async function saveRestConfig(config){remoteConfig=config;await chrome.storage.local.set({[REST_API_KEY]:config});}
async function fetchRemoteTable(config,table){
  const url=resolveReadEndpoint(config.baseUrl,config.rowsPath,table);
  const body=await fetchReadOnlyJson(url,{token:config.token});
  return parseRowsResponse(body);
}
function startRemoteRefresh(){
  clearInterval(remoteRefreshTimer);
  remoteRefreshTimer=setInterval(()=>{void refreshRemoteCopy();},10*60*1000);
  $("#api-stop-refresh").hidden=false;
  $("#api-status").textContent=localizeText("Salt okunur kopya 10 dakikada bir yenileniyor. Panel açıkken sonraki yenileme otomatik yapılır.",locale);
}
async function refreshRemoteCopy(){
  if(remoteRefreshBusy||!remoteConfig?.autoRefresh||dataset?.source?.type!=="rest")return;
  remoteRefreshBusy=true;
  try{
    const parsed=await fetchRemoteTable(remoteConfig,remoteConfig.selectedTable);
    const next={...dataset,name:"API kopyası · "+remoteConfig.selectedTable,headers:parsed.headers,rows:parsed.rows,importedAt:new Date().toISOString(),source:{type:"rest",table:remoteConfig.selectedTable}};
    await saveDataset(next);dataset=next;currentProfile=profileDataset(dataset);await prepareAutoInsights();updateDataUI();
    $("#api-status").textContent=localizeText("Kopya yenilendi: ",locale)+new Date().toLocaleString(locale)+localizeText(". Yalnızca GET isteği yapıldı.",locale);
  }catch(error){$("#api-status").textContent=localizeText("Otomatik yenileme başarısız:",locale)+" "+localizeErrorText(error.message,locale);void logError("rest.refresh",error,{table:remoteConfig.selectedTable});}
  finally{remoteRefreshBusy=false;}
}

function showView(id) {
  document.querySelectorAll(".view").forEach(view => view.classList.toggle("selected", view.id === id));
  document.querySelectorAll(".nav-item").forEach(item => item.classList.toggle("selected", item.dataset.view === id));
}

function applyTheme(theme){
  const safeTheme=["light","dark","system"].includes(theme)?theme:"system";
  document.documentElement.dataset.theme=safeTheme;
  const isDark=safeTheme==="dark"||(safeTheme==="system"&&globalThis.matchMedia?.("(prefers-color-scheme: dark)").matches);
  const button=$("#theme-toggle");
  button.textContent=isDark?"☀":"☾";
  const label=localizeText(isDark?"Açık temaya geç":"Koyu temaya geç",locale);
  button.setAttribute("aria-label",label);button.title=label;button.setAttribute("aria-pressed",String(isDark));
}

async function setupTheme(){
  const systemTheme=globalThis.matchMedia?.("(prefers-color-scheme: dark)").matches?"dark":"light";
  let theme=systemTheme;
  try{theme=(await chrome.storage.local.get(THEME_KEY))[THEME_KEY]??systemTheme;}catch{}
  applyTheme(theme);
  $("#theme-toggle").addEventListener("click",async()=>{
    const current=document.documentElement.dataset.theme;
    const isDark=current==="dark"||(current==="system"&&globalThis.matchMedia?.("(prefers-color-scheme: dark)").matches);
    const next=isDark?"light":"dark";applyTheme(next);
    try{await chrome.storage.local.set({[THEME_KEY]:next});}catch(error){void logError("theme.save",error);}
  });
}

function fillSelect(select, options, preferred = "") {
  select.replaceChildren();
  const placeholder = document.createElement("option"); placeholder.value = ""; placeholder.textContent = localizeText("Sütun seçin",locale); select.append(placeholder);
  const preferredValues=Array.isArray(preferred)?preferred:[preferred];
  for (const value of options) { const option = document.createElement("option"); option.value=value; option.textContent=value;if(preferredValues.includes(value))option.selected=true;select.append(option); }
  if(!select.multiple&&options.includes(preferred))select.value=preferred;
}

function profileNode() {
  const container = $("#profile"); container.replaceChildren(); container.classList.remove("empty");
  for (const field of currentProfile) {
    const row = document.createElement("div"); row.className="profile-row";
    const name = document.createElement("b"); name.textContent=field.name;
    const details = document.createElement("span");
    details.textContent=`${translate("data.type."+field.kind,locale)} · ${new Intl.NumberFormat(locale).format(field.empty)} ${translate("report.empty",locale)} · ${new Intl.NumberFormat(locale).format(field.unique)} ${translate("report.distinct",locale)}`;
    row.append(name,details); container.append(row);
  }
}

function renderPreview() {
  const head=$("#preview-head"),body=$("#preview-body"); head.replaceChildren();body.replaceChildren();
  const header=document.createElement("tr");
  for (const name of dataset.headers) { const cell=document.createElement("th");cell.textContent=name;header.append(cell); }
  head.append(header);
  for (const record of dataset.rows.slice(0,8)) { const tr=document.createElement("tr"); for (const name of dataset.headers) { const td=document.createElement("td");td.textContent=String(record[name]??"").slice(0,100);tr.append(td); } body.append(tr); }
}

function renderImportPreview(parsed){
  const head=$("#import-preview-head"),body=$("#import-preview-body");head.replaceChildren();body.replaceChildren();
  const header=document.createElement("tr");for(const name of parsed.headers){const th=document.createElement("th");th.textContent=name;header.append(th);}head.append(header);
  for(const record of parsed.rows.slice(0,8)){const tr=document.createElement("tr");for(const name of parsed.headers){const td=document.createElement("td");td.textContent=String(record[name]??"").slice(0,100);tr.append(td);}body.append(tr);}
}

function updateLocalizedDataLabels(){
  const hasData=Boolean(dataset);
  $("#row-count").textContent=hasData?new Intl.NumberFormat(locale).format(dataset.rows.length):"0";
  $("#field-count").textContent=hasData?new Intl.NumberFormat(locale).format(dataset.headers.length):"0";
  $("#dataset-name").textContent=hasData?dataset.name:translate("dashboard.noData",locale);
  $("#source-info").textContent=hasData?`${dataset.name} · ${new Intl.NumberFormat(locale).format(dataset.rows.length)} ${translate("dashboard.recordCount",locale)} · ${new Intl.NumberFormat(locale).format(dataset.headers.length)} ${translate("dashboard.columns",locale)}`:translate("dashboard.noData",locale);
  if(hasData)profileNode();
  else{$("#profile").textContent=translate("dashboard.noData",locale);$("#profile").classList.add("empty");}
}

function updateDataUI() {
  const hasData=Boolean(dataset);
  updateLocalizedDataLabels();
  $("#delete-dataset").hidden=!hasData;
  for(const selector of ["#export-csv","#export-json","#export-report"])$(selector).hidden=!hasData;
  if(hasData){profileNode();renderPreview();}
  fillSelect($("#chart-dimension"),hasData?dataset.headers:[]);
  fillSelect($("#chart-series-by"),hasData?dataset.headers:[]);
  fillSelect($("#chart-measure"),hasData?currentProfile.filter(field=>field.kind==="number").map(field=>field.name):[]);
  const numericFields=hasData?currentProfile.filter(field=>field.kind==="number").map(field=>field.name):[];
  for(const selector of ["#chart-open","#chart-high","#chart-low","#chart-close"])fillSelect($(selector),numericFields);
  fillSelect($("#metric-measure"),numericFields);
  fillSelect($("#metric-revenue"),numericFields);
  fillSelect($("#metric-cost"),numericFields);
  fillSelect($("#period-measure"),numericFields);
  fillSelect($("#period-date"),hasData?currentProfile.filter(field=>field.kind==="date").map(field=>field.name):[]);
  updateMetricForm();
  updateChartForm();
  renderSeriesEditor();
  renderCharts().catch(error=>notify(localizeErrorText(error.message,locale)));
}

async function prepareAutoInsights() {
  if (!dataset) { autoInsights=null; return; }
  const structureKey=datasetStructureKey(dataset,currentProfile);
  try {
    const saved=await chrome.storage.local.get([MAPPING_KEY,SAVED_SCHEMA_KEY]);
    const mappingsStore=saved[MAPPING_KEY]&&typeof saved[MAPPING_KEY]==="object"?saved[MAPPING_KEY]:{};
    const schemaStore=saved[SAVED_SCHEMA_KEY]&&typeof saved[SAVED_SCHEMA_KEY]==="object"?saved[SAVED_SCHEMA_KEY]:{};
    const cached=mappingsStore[structureKey]??schemaStore[structureKey];
    const mappings=isSemanticMappingValid(cached?.mappings,dataset.headers)?cached.mappings:detectSemanticMappings(dataset,currentProfile);
    autoInsights=computeAutoInsights(dataset,currentProfile,mappings);
    const schemas=autoInsights.charts;
    const savedCharts=await getCharts();
    const upgraded=savedCharts.map(schema=>{
      if(schema.dateGrain)return schema;
      if(mappings.month&&mappings.year&&schema.dimension===mappings.month){
        return {...schema,schemaVersion:2,dimensionFields:[mappings.year,mappings.month],yearField:mappings.year,monthField:mappings.month,dateGrain:"month",sort:"chronological",limit:null,structureKey};
      }
      if(mappings.year&&schema.dimension===mappings.year){
        return {...schema,schemaVersion:2,dimensionFields:[mappings.year],yearField:mappings.year,dateGrain:"year",sort:"chronological",limit:null,structureKey};
      }
      return schema;
    });
    if(upgraded.some((schema,index)=>schema!==savedCharts[index])){
      await setCharts(upgraded);
      logDeveloperEvent("chart.schema.migrated",{structureKey,count:upgraded.filter((schema,index)=>schema!==savedCharts[index]).length});
    }
    logDeveloperEvent("analysis.mapping.loaded",{structureKey,mappings,kpiCount:autoInsights.kpis.length,chartCount:schemas.length});
    await chrome.storage.local.set({
      [MAPPING_KEY]:{...mappingsStore,[structureKey]:{mappings,savedAt:cached?.savedAt??new Date().toISOString()}},
      [SAVED_SCHEMA_KEY]:{...schemaStore,[structureKey]:{mappings,charts:schemas,savedAt:new Date().toISOString()}}
    });
    logDeveloperEvent("analysis.auto.complete",{structureKey,kpis:autoInsights.kpis.length,charts:schemas.length,mappingCount:Object.keys(mappings).length});
  } catch(error) {
    autoInsights=null;
    void logError("analysis.auto",error,{structureKey,columnCount:dataset.headers.length});
  }
}

function updateMetricForm(){
  const formula=$("#metric-formula").value;
  $("#metric-measure-wrap").hidden=!(["sum","average"].includes(formula));
  $("#metric-profit-fields").hidden=!(["profit","loss","margin"].includes(formula));
}
function updateChartForm(){
  const type=$("#chart-type").value,candle=type==="candlestick",scatter=type==="scatter";
  const numericFields=currentProfile.filter(field=>field.kind==="number").map(field=>field.name);
  const dimensionOptions=scatter?numericFields:(dataset?.headers??[]),selectedDimension=[...$("#chart-dimension").selectedOptions].map(option=>option.value);
  fillSelect($("#chart-dimension"),dimensionOptions,selectedDimension);
  fillSelect($("#chart-series-by"),dataset?.headers??[],$("#chart-series-by").value);
  $("#chart-dimension-label").textContent=localizeText(scatter?"X ekseni (sayı)":candle?"Tarih / sıralama alanı":"Gruplama alanı",locale);
  $("#chart-measure-label").textContent=localizeText(scatter?"Y ekseni (sayı)":"Hesaplanacak alan",locale);
  $("#chart-measure-wrap").hidden=candle;
  $("#chart-aggregate-wrap").hidden=candle||scatter;
  $("#candle-fields").hidden=!candle;
  $("#chart-series-by").parentElement.hidden=candle||scatter;
  $("#chart-series-editor").hidden=candle||scatter;
  const seriesBy=$("#chart-series-by").value,distinct=seriesBy&&dataset?new Set(dataset.rows.map(row=>String(row[seriesBy]??"(boş)"))).size:0;
  $("#chart-series-limit-wrap").hidden=candle||scatter||!seriesBy||distinct<=8;
}

function renderSeriesEditor(definitions=[]){
  const list=$("#chart-series-list");list.replaceChildren();
  const numericFields=currentProfile.filter(field=>field.kind==="number").map(field=>field.name);
  const mappings=autoInsights?.mappings??{};
  const preferredMeasure=mappings.revenue??mappings.retailSales??mappings.warehouseSales??numericFields.find(field=>field!==mappings.year&&field!==mappings.month)??numericFields[0];
  const initial=definitions.length?definitions:(preferredMeasure?[{id:"value",label:preferredMeasure,measure:preferredMeasure,formula:"sum"}]:[{id:"count",label:"Kayıt sayısı",formula:"count"}]);
  for(const definition of initial)appendSeriesEditorRow(definition);
}
function appendSeriesEditorRow(definition={}){
  const row=document.createElement("div");row.className="series-row";
  const field=(title,options,selected,kind="select")=>{
    const label=document.createElement("label"),caption=document.createElement("span");caption.textContent=title;label.append(caption);
    const control=kind==="input"?document.createElement("input"):document.createElement("select");
    if(kind==="select")fillSelect(control,options,selected??"");else{control.value=selected??"";control.placeholder="[Gelir] - [Maliyet]";}
    label.append(control);row.append(label);return control;
  };
  const name=field(translate("chart.seriesName",locale),[],definition.label??definition.measure??"","input");
  const measure=field(translate("chart.measureField",locale),currentProfile.filter(item=>item.kind==="number").map(item=>item.name),definition.measure??"");
  const formula=field(translate("chart.formula",locale),["sum","average","count","profit","loss","margin","growth","custom"],definition.formula??definition.aggregate??"sum");
  for(const option of formula.options)option.textContent=translate("formula."+option.value,locale);
  const revenue=field(translate("chart.revenueField",locale),currentProfile.filter(item=>item.kind==="number").map(item=>item.name),definition.revenueField??"");
  const cost=field(translate("chart.costField",locale),currentProfile.filter(item=>item.kind==="number").map(item=>item.name),definition.costField??"");
  const expression=field(translate("chart.expression",locale),[],definition.expression??"","input");
  const remove=document.createElement("button");remove.type="button";remove.className="button light series-remove";remove.textContent=translate("chart.removeMeasure",locale);row.append(remove);
  function showFields(){const formulaName=formula.value;measure.parentElement.hidden=["count","profit","loss","margin","custom"].includes(formulaName);revenue.parentElement.hidden=!["profit","loss","margin"].includes(formulaName);cost.parentElement.hidden=!["profit","loss","margin"].includes(formulaName);expression.parentElement.hidden=formulaName!=="custom";}
  formula.addEventListener("change",()=>{showFields();previewBuilder();});
  for(const control of [name,measure,revenue,cost,expression])control.addEventListener("input",previewBuilder);
  for(const control of [measure,revenue,cost])control.addEventListener("change",previewBuilder);
  remove.addEventListener("click",()=>{row.remove();previewBuilder();});
  showFields();$("#chart-series-list").append(row);return row;
}
function readChartSeries(){
  return [...$("#chart-series-list").children].map((row,index)=>{
    const controls=[...row.querySelectorAll("input,select")];
    const [label,measure,formula,revenueField,costField,expression]=controls.map(control=>control.value);
    return {id:"series-"+(index+1),label:label.trim()||measure||formula,measure,formula,revenueField,costField,expression};
  });
}
function formatNumber(value){return value===null?localizeText("Karşılaştırma için önceki dönem sıfır; yüzde değişim hesaplanamadı.",locale):new Intl.NumberFormat(locale,{maximumFractionDigits:2}).format(value);}
function downloadFile(filename, content, mime){
  const url=URL.createObjectURL(new Blob([content],{type:mime}));
  const link=document.createElement("a");link.href=url;link.download=filename;link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}

function valueForSchema(schema) {
  return aggregateChart(dataset, schema);
}

function chartRequirementsHint(schema){const issue=chartRequirementIssue(schema,{hasDataset:Boolean(dataset)});return issue?translate(issue,locale):"";}

function showChartPreviewHint(message){
  const target=$("#chart-preview");target.replaceChildren();
  const hint=document.createElement("p");hint.className="empty";hint.textContent=message;target.append(hint);
}

function renderAutoKpis() {
  const container=$("#auto-kpis"),summary=$("#auto-summary");
  container.replaceChildren();
  if(!dataset){summary.textContent=translate("dashboard.noData",locale);return;}
  const kpis=autoInsights?.kpis??[];
  for(const item of kpis){
    const card=document.createElement("article"),label=document.createElement("small"),value=document.createElement("strong");
    label.textContent=translate(item.labelKey,locale);
    const number=Number.isFinite(item.value)?item.value:null;
    value.textContent=number===null?"—":new Intl.NumberFormat(locale,{maximumFractionDigits:2,notation:"compact"}).format(number)+(item.format==="percent"?"%":"");
    card.append(label,value);container.append(card);
  }
  summary.textContent=translate("dashboard.autoReady",locale,{kpis:kpis.length,charts:autoInsights?.charts.length??0});
  if(!kpis.length&&!autoInsights?.charts.length)summary.textContent=translate("status.noneAvailable",locale);
}

async function renderCharts() {
  const charts=await getCharts(),dashboard=$("#dashboard-charts"),list=$("#chart-list");dashboard.replaceChildren();list.replaceChildren();
  renderAutoKpis();
  const allCharts=[...(autoInsights?.charts??[]),...charts];
  if(!allCharts.length){const p=document.createElement("p");p.className="empty";p.textContent=translate(dataset?"status.noneAvailable":"dashboard.noData",locale);dashboard.append(p);}
  for(const sourceSchema of allCharts){
    const automatic=sourceSchema.chartId.startsWith("auto:"),schema={...sourceSchema,title:sourceSchema.titleKey?translate(sourceSchema.titleKey,locale):sourceSchema.title,locale};
    const card=document.createElement("article");card.className="panel chart-preview";
    try {
      const values=dataset?valueForSchema(schema):[];
      drawChart(card,schema,values);
    } catch(error) {
      card.textContent=`${schema.title}: ${localizeErrorText(error.message,locale)}`;card.classList.add("error");
      void logError("dashboard.chart",error,{chartId:schema.chartId,titleKey:schema.titleKey,dimensionFields:schema.dimensionFields??[schema.dimension]});
    }
    dashboard.append(card);
    if(automatic)continue;
    const row=document.createElement("div");row.className="saved-chart";const description=document.createElement("div");
    const title=document.createElement("b");title.textContent=schema.title;const meta=document.createElement("small");meta.textContent=`${translate("chart.type."+schema.type,locale)}${schema.aggregate?` · ${translate("formula."+schema.aggregate,locale)}`:""} · v${schema.schemaVersion}`;description.append(title,meta);
    const actions=document.createElement("div"),load=document.createElement("button"),remove=document.createElement("button");load.textContent=translate("charts.edit",locale);remove.textContent=translate("charts.delete",locale);
    load.addEventListener("click",()=>{showView("charts");$("#chart-title").value=schema.title;$("#chart-type").value=schema.type;fillSelect($("#chart-dimension"),dataset?.headers??[],schema.dimensionFields??[schema.dimension]);$("#chart-series-by").value=schema.seriesBy??"";$("#chart-series-limit").value=schema.seriesLimit??8;activeChartPeriod={dateGrain:schema.dateGrain,dateField:schema.dateField,yearField:schema.yearField,monthField:schema.monthField};$("#chart-aggregate").value=schema.aggregate??"sum";$("#chart-measure").value=schema.measure??"";updateChartForm();renderSeriesEditor(schema.series??[{id:"legacy",label:schema.measure??schema.aggregate,measure:schema.measure,formula:schema.formula??schema.aggregate,revenueField:schema.revenueField,costField:schema.costField}]);for(const [id,key] of [["#chart-open","openField"],["#chart-high","highField"],["#chart-low","lowField"],["#chart-close","closeField"]])$(id).value=schema[key]??"";$("#save-chart").dataset.editId=schema.chartId;previewBuilder();});
    remove.addEventListener("click",async()=>{await setCharts(charts.filter(chart=>chart.chartId!==schema.chartId));await renderCharts();notify("Grafik silindi.");});
    actions.append(load,remove);row.append(description,actions);list.append(row);
  }
}

function previewBuilder(){const title=$("#chart-title").value.trim()||localizeText("Yeni analiz",locale),type=$("#chart-type").value,dimensionFields=[...$("#chart-dimension").selectedOptions].map(option=>option.value).filter(Boolean),series=readChartSeries();const seriesBy=$("#chart-series-by").value;const seriesLimit=seriesBy?Number($("#chart-series-limit").value)||undefined:undefined;const schema={schemaVersion:2,chartId:"preview",title,type,dimension:dimensionFields[0]??$("#chart-dimension").value,dimensionFields,seriesBy,seriesLimit,...activeChartPeriod,sort:seriesBy||series.some(item=>item.formula==="growth")?"chronological":undefined,series,measure:series[0]?.measure??$("#chart-measure").value,aggregate:series[0]?.formula??$("#chart-aggregate").value,openField:$("#chart-open").value,highField:$("#chart-high").value,lowField:$("#chart-low").value,closeField:$("#chart-close").value};const issue=chartRequirementsHint(schema);if(issue){showChartPreviewHint(localizeErrorText(issue,locale));return;}try{drawChart($("#chart-preview"),schema,valueForSchema(schema));}catch(error){const target=$("#chart-preview");target.replaceChildren();const message=document.createElement("p");message.className="error";message.textContent=localizeErrorText(error.message,locale);target.append(message);}}

function selectedAiProvider(){return AI_PROVIDERS.find(provider=>provider.id===$("#ai-provider").value)??AI_PROVIDERS[0];}
function updateAiProviderForm(){
  const provider=selectedAiProvider(),saved=aiSettings[provider.id]??{};
  $("#ai-base-url-wrap").hidden=!provider.editableBaseUrl;
  $("#ai-base-url").value=saved.baseUrl??provider.baseUrl;
  $("#ai-base-url").required=Boolean(provider.editableBaseUrl);
  $("#ai-model").value=saved.model??provider.defaultModel;
  $("#ai-model").placeholder=provider.defaultModel||localizeText("Model adını yazın veya modelleri yenileyin",locale);
  $("#ai-model-list").replaceChildren();
  $("#ai-api-key").value="";
  $("#ai-api-key").placeholder=localizeText(aiKeys[provider.id]?"Anahtar kayıtlı; değiştirmek için yeni anahtar girin":"API anahtarını girin",locale);
  $("#ai-web-search").disabled=!provider.webSearch;
  if(!provider.webSearch)$("#ai-web-search").checked=false;
  $("#ai-connection-status").textContent=aiKeys[provider.id]?"API anahtarı bu cihazda kayıtlı. Modelleri listeleyerek bağlantıyı sınayın.":"Henüz LLM anahtarı kaydedilmedi.";
}
function renderAiConversation(){
  const log=$("#ai-chat-log");log.replaceChildren();
  if(!aiConversation.length){const empty=document.createElement("p");empty.className="chat-empty";empty.textContent="Henüz mesaj yok. Örneğin: “Hangi sütunla kâr marjı hesaplayabilirim?”";log.append(empty);return;}
  for(const item of aiConversation){const message=document.createElement("div");message.className=`chat-message ${item.role}${item.error?" error":""}`;message.textContent=item.content;log.append(message);}
  log.scrollTop=log.scrollHeight;
}
function addAiMessage(role,content,error=false){aiConversation.push({role,content,error});if(aiConversation.length>24)aiConversation.splice(0,aiConversation.length-24);renderAiConversation();}
function createAiDataContext(){
  if(!dataset)return "Yüklü veri yok.";
  const columns=currentProfile.map(field=>({name:field.name,type:field.kind,empty:field.empty,distinct:field.unique}));
  const summaries=[];
  for(const field of currentProfile.filter(item=>item.kind==="number").slice(0,20)){
    summaries.push({column:field.name,total:calculateMetric(dataset,{formula:"sum",measure:field.name}),average:calculateMetric(dataset,{formula:"average",measure:field.name})});
  }
  return JSON.stringify({rowCount:dataset.rows.length,columns,numericSummaries:summaries});
}
function createLocalChartSuggestion(requestText){
  if(!dataset)return null;
  const normalize=value=>String(value??"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("en-US");
  const text=normalize(requestText),mappings=autoInsights?.mappings??detectSemanticMappings(dataset,currentProfile);
  const wantsSupplier=/supplier|vendor|tedarikci/.test(text),wantsWarehouse=/warehouse|depo/.test(text),wantsRetail=/retail|perakende/.test(text);
  const supplier=mappings.supplier??dataset.headers.find(name=>/supplier|vendor|tedarikci/i.test(normalize(name)));
  let measure=wantsWarehouse?mappings.warehouseSales:wantsRetail?mappings.retailSales:mappings.revenue??mappings.warehouseSales??mappings.retailSales;
  if(!measure)measure=currentProfile.find(field=>field.kind==="number"&&!/year|month|yil|ay/i.test(field.name))?.name;
  if(!measure||wantsSupplier&&!supplier)return null;
  const asksYear=/year|yearly|annual|yillik|yila|yil baz/.test(text),asksMonth=/month|monthly|aylik|aylara|ay baz/.test(text);
  const dateField=mappings.date??currentProfile.find(field=>field.kind==="date")?.name??"";
  const yearField=mappings.year??dataset.headers.find(name=>/^(year|yil|sene)$/i.test(normalize(name)))??"";
  const monthField=mappings.month??dataset.headers.find(name=>/^(month|ay)$/i.test(normalize(name)))??"";
  const temporal=Boolean(dateField||yearField||monthField),dateGrain=temporal?(asksYear&&!asksMonth?"year":"month"):"";
  if(dateGrain==="year"&&!dateField&&!yearField||dateGrain==="month"&&!dateField&&!yearField&&!monthField)return null;
  const dimensionFields=dateField?[dateField]:dateGrain==="year"?[yearField]:yearField&&monthField?[yearField,monthField]:[monthField||yearField];
  const seriesBy=wantsSupplier?supplier:dateGrain==="month"&&yearField&&asksYear?yearField:"";
  const chartType=/donut|doughnut|halka/.test(text)?"donut":/pie|pasta/.test(text)?"pie":/area|alan/.test(text)?"area":/bar|column|sutun|çubuk/.test(text)?"bar":/table|tablo/.test(text)?"table":temporal?"line":"bar";
  const title=(dateGrain==="year"?"Yıllık ":dateGrain==="month"?"Aylık ":"")+measure+(wantsSupplier?" — tedarikçilere göre":"");
  const distinct=seriesBy?new Set(dataset.rows.map(row=>String(row[seriesBy]??"(boş)"))).size:0;
  return {title:title.slice(0,80),type:chartType,dimension:dimensionFields[0],dimensionFields,seriesBy,seriesLimit:distinct>8?8:undefined,dateGrain,dateField,yearField:dateField?"":yearField,monthField:dateField?"":monthField,sort:"chronological",measure,aggregate:"sum",series:[{id:"local-sales",label:measure,measure,formula:"sum",aggregate:"sum",revenueField:"",costField:"",expression:""}],openField:"",highField:"",lowField:"",closeField:""};
}
function getAiConfigForSelected(){
  const provider=selectedAiProvider();
  return {provider:provider.id,model:$("#ai-model").value.trim(),baseUrl:provider.editableBaseUrl?$("#ai-base-url").value.trim():provider.baseUrl,apiKey:aiKeys[provider.id]??"",language:locale};
}
async function saveAiProviderSettings(provider,model,baseUrl){
  aiSettings={...aiSettings,[provider.id]:{model,baseUrl},lastProvider:provider.id};
  await chrome.storage.local.set({[AI_SETTINGS_KEY]:aiSettings});
}
async function setupAiAssistant(){
  for(const language of LANGUAGES){const option=document.createElement("option");option.value=language.code;option.textContent=language.name;$("#language-select").append(option);}
  const selector=$("#ai-provider");
  for(const provider of AI_PROVIDERS){const option=document.createElement("option");option.value=provider.id;option.textContent=provider.name;selector.append(option);}
  try{
    const local=await chrome.storage.local.get([AI_SETTINGS_KEY,AI_KEYS_KEY]);
    aiSettings=local[AI_SETTINGS_KEY]&&typeof local[AI_SETTINGS_KEY]==="object"?local[AI_SETTINGS_KEY]:{};
    const initialSeries=readChartSeries();
    locale=LANGUAGES.some(item=>item.code===aiSettings.language)?aiSettings.language:"tr";
    $("#language-select").value=locale;
    applyTranslations(document,locale);
    applyTheme(document.documentElement.dataset.theme??"system");
    aiKeys=local[AI_KEYS_KEY]&&typeof local[AI_KEYS_KEY]==="object"?local[AI_KEYS_KEY]:{};
    try{
      const legacy=await chrome.storage.session.get("veripusula.ai.sessionKeys.v1"),oldKeys=legacy["veripusula.ai.sessionKeys.v1"];
      if(oldKeys&&typeof oldKeys==="object"&&Object.keys(oldKeys).length){aiKeys={...oldKeys,...aiKeys};await chrome.storage.local.set({[AI_KEYS_KEY]:aiKeys});await chrome.storage.session.remove("veripusula.ai.sessionKeys.v1");}
    }catch{}
    $("#ai-share-summary").checked=aiSettings.shareSummary??true;
    const previous=aiSettings.lastProvider;if(AI_PROVIDERS.some(provider=>provider.id===previous))selector.value=previous;
    await chrome.storage.local.set({[AI_SETTINGS_KEY]:{...aiSettings,shareSummary:$("#ai-share-summary").checked}});
    updateAiProviderForm();
    await renderCharts();
    renderSeriesEditor(initialSeries);previewBuilder();
  }catch(error){$("#ai-connection-status").textContent=localizeText("Uzantı depolaması açılamadı:",locale)+" "+localizeErrorText(error.message,locale);}
}

async function setupRestApi(){
  const saved=(await chrome.storage.local.get(REST_API_KEY))[REST_API_KEY];
  if(!saved||typeof saved!=="object")return;
  remoteConfig=saved;
  $("#api-base-url").value=saved.baseUrl??"";
  $("#api-tables-path").value=saved.tablesPath??"/api/tables";
  $("#api-rows-path").value=saved.rowsPath??"/api/tables/{table}/rows";
  $("#api-token").value=saved.token??"";
  if(saved.selectedTable){const option=document.createElement("option");option.value=saved.selectedTable;option.textContent=saved.selectedTable;$("#api-table").replaceChildren(option);$("#api-table").disabled=false;$("#api-import-table").disabled=false;}
  if(saved.autoRefresh&&dataset?.source?.type==="rest"){
    const granted=await chrome.permissions.contains({origins:[apiOriginPermission(saved.baseUrl)]});
    if(granted){startRemoteRefresh();void refreshRemoteCopy();}
    else $("#api-status").textContent="API izni kaldırılmış. Tabloları yeniden okumak için izin verin.";
  }
}

$("#api-load-tables").addEventListener("click",async()=>{
  const button=$("#api-load-tables"),status=$("#api-status");button.disabled=true;status.textContent="Salt okunur tablo listesi alınıyor…";
  try{
    const config=restConfigFromForm(),origin=apiOriginPermission(config.baseUrl);
    const granted=await chrome.permissions.request({origins:[origin]});
    if(!granted)throw new Error("Bu API adresi için erişim izni verilmedi.");
    await saveRestConfig({...config,autoRefresh:false});
    const body=await fetchReadOnlyJson(resolveReadEndpoint(config.baseUrl,config.tablesPath),{token:config.token});
    const tables=parseTableCatalog(body),select=$("#api-table");select.replaceChildren();
    for(const table of tables){const option=document.createElement("option");option.value=table;option.textContent=table;select.append(option);}
    select.disabled=!tables.length;$("#api-import-table").disabled=!tables.length;
    if(tables.length){select.value=tables.includes(config.selectedTable)?config.selectedTable:tables[0];status.textContent=tables.length+" tablo bulundu. Seçip kopyalayın.";}
    else status.textContent="API erişimi tamamlandı; listede tablo bulunamadı.";
  }catch(error){status.textContent=localizeErrorText(error.message,locale);void logError("rest.tables",error);}
  finally{button.disabled=false;}
});

$("#api-import-table").addEventListener("click",async()=>{
  const button=$("#api-import-table"),status=$("#api-status");button.disabled=true;status.textContent="Tablonun yerel kopyası alınıyor…";
  try{
    const config={...restConfigFromForm(),selectedTable:$("#api-table").value,autoRefresh:true};
    if(!config.selectedTable)throw new Error("Önce okunacak tabloyu seçin.");
    const granted=await chrome.permissions.contains({origins:[apiOriginPermission(config.baseUrl)]});
    if(!granted)throw new Error("Önce tabloları okuyup bu API için erişim izni verin.");
    const parsed=await fetchRemoteTable(config,config.selectedTable);
    const next={name:"API kopyası · "+config.selectedTable,headers:parsed.headers,rows:parsed.rows,importedAt:new Date().toISOString(),source:{type:"rest",table:config.selectedTable}};
    await saveDataset(next);dataset=next;currentProfile=profileDataset(next);await saveRestConfig(config);await prepareAutoInsights();updateDataUI();startRemoteRefresh();
    status.textContent=parsed.rows.length.toLocaleString(locale)+" satırın yerel kopyası alındı. Sunucuda değişiklik yapılmadı.";
  }catch(error){status.textContent=localizeErrorText(error.message,locale);void logError("rest.copy",error,{table:$("#api-table").value});}
  finally{button.disabled=false;}
});

$("#api-stop-refresh").addEventListener("click",async()=>{
  clearInterval(remoteRefreshTimer);remoteRefreshTimer=0;
  if(remoteConfig){remoteConfig={...remoteConfig,autoRefresh:false};await chrome.storage.local.set({[REST_API_KEY]:remoteConfig});}
  $("#api-stop-refresh").hidden=true;$("#api-status").textContent="Otomatik yenileme durduruldu. Yerel kopya korunuyor.";
});

setupTheme();
setupRestApi().catch(error=>{$("#api-status").textContent=localizeText("API ayarları açılamadı:",locale)+" "+localizeErrorText(error.message,locale);});
$("#ai-provider").addEventListener("change",updateAiProviderForm);
$("#language-select").addEventListener("change",async event=>{
  locale=LANGUAGES.some(item=>item.code===event.target.value)?event.target.value:"tr";
  aiSettings={...aiSettings,language:locale};
  const currentSeries=readChartSeries();
  applyTranslations(document,locale);
  applyTheme(document.documentElement.dataset.theme??"system");
  localizeStatusNodes();
  updateAiProviderForm();updateChartForm();renderAutoKpis();
  updateLocalizedDataLabels();
  await chrome.storage.local.set({[AI_SETTINGS_KEY]:aiSettings});
  await renderCharts();
  renderSeriesEditor(currentSeries);previewBuilder();
});
$("#ai-share-summary").addEventListener("change",async()=>{
  aiSettings={...aiSettings,shareSummary:$("#ai-share-summary").checked};
  try{await chrome.storage.local.set({[AI_SETTINGS_KEY]:aiSettings});}
  catch(error){$("#ai-connection-status").textContent=localizeText("Gizlilik tercihi kaydedilemedi:",locale)+" "+localizeErrorText(error.message,locale);}
});
$("#ai-refresh-models").addEventListener("click",async()=>{
  const provider=selectedAiProvider(),config=getAiConfigForSelected(),key=$("#ai-api-key").value.trim()||getAiConfigForSelected().apiKey;
  const button=$("#ai-refresh-models"),status=$("#ai-connection-status");
  button.disabled=true;status.textContent="Sağlayıcıdan model listesi alınıyor…";
  try{
    if(!key)throw new Error("Önce API anahtarını girip kaydedin.");
    config.apiKey=key;
    const origins=[providerOrigin(provider.id,config.baseUrl)];
    if(!await chrome.permissions.contains({origins})){
      const granted=await chrome.permissions.request({origins});
      if(!granted)throw new Error("Bu sağlayıcı için ağ izni verilmedi.");
    }
    const models=await requestProviderModels(config,{permissionApi:chrome.permissions,timeoutMs:30000});
    const list=$("#ai-model-list");list.replaceChildren();
    for(const model of models){const option=document.createElement("option");option.value=model;list.append(option);}
    status.textContent=models.length?translate("status.modelsFound",locale,{count:models.length}):translate("status.modelsEmpty",locale);
  }catch(error){status.textContent=error.name==="AbortError"?localizeText("Model isteği zaman aşımına uğradı.",locale):localizeErrorText(error.message,locale);void logError("llm.models.ui",error,{provider:provider.id,model:config.model});}
  finally{button.disabled=false;}
});
$("#ai-connect-form").addEventListener("submit",async event=>{
  event.preventDefault();
  const provider=selectedAiProvider(),model=$("#ai-model").value.trim(),baseUrl=provider.editableBaseUrl?$("#ai-base-url").value.trim():provider.baseUrl,key=$("#ai-api-key").value.trim(),status=$("#ai-connection-status");
  try{
    if(!model)throw new Error("Model adını girin.");
    if(!key&&!aiKeys[provider.id])throw new Error("API anahtarını girin.");
    const origin=providerOrigin(provider.id,baseUrl);
    const permissionRequest=chrome.permissions.request({origins:[origin]});
    const granted=await permissionRequest;
    if(!granted)throw new Error("Bu sağlayıcı için ağ izni verilmedi.");
    if(key){aiKeys={...aiKeys,[provider.id]:key};await chrome.storage.local.set({[AI_KEYS_KEY]:aiKeys});}
    await saveAiProviderSettings(provider,model,baseUrl);
    $("#ai-api-key").value="";
    status.textContent=localizeText("Ayarlar ve API anahtarı bu cihazda kaydedildi. Model listesiyle bağlantıyı sınayabilir veya sohbete geçebilirsiniz.",locale);
  }catch(error){status.textContent=localizeErrorText(error.message,locale);void logError("llm.connect.ui",error,{provider:provider.id,model});}
});
$("#ai-disconnect").addEventListener("click",async()=>{
  const provider=selectedAiProvider(),baseUrl=provider.editableBaseUrl?$("#ai-base-url").value.trim():provider.baseUrl;
  try{
    delete aiKeys[provider.id];
    await chrome.storage.local.set({[AI_KEYS_KEY]:aiKeys});
    await chrome.permissions.remove({origins:[providerOrigin(provider.id,baseUrl)]});
    $("#ai-api-key").value="";$("#ai-api-key").placeholder="API anahtarını girin";
    $("#ai-connection-status").textContent="Bu cihazdaki API anahtarı ve sağlayıcı izni kaldırıldı.";
  }catch(error){$("#ai-connection-status").textContent=localizeText("Bağlantı kesildi; ağ iznini tarayıcı ayarlarından da kaldırabilirsiniz.",locale)+" "+localizeErrorText(error.message,locale);void logError("llm.disconnect.ui",error,{provider:provider.id});}
});
$("#ai-chat-form").addEventListener("submit",async event=>{
  event.preventDefault();
  const question=$("#ai-chat-input").value.trim(),status=$("#ai-chat-status"),send=$("#ai-send");
  if(!question)return;
  const config=getAiConfigForSelected();
  if(!config.apiKey){status.textContent="Önce sağlayıcı ve API anahtarı ayarlarını yapın.";return;}
  addAiMessage("user",question);$("#ai-chat-input").value="";status.textContent=localizeText("Asistan yanıt hazırlıyor…",locale);send.disabled=true;
  try{
    const answer=await requestAiProvider(config,aiConversation,{context:$("#ai-share-summary").checked?createAiDataContext():"",webSearch:$("#ai-web-search").checked});
    addAiMessage("assistant",answer);status.textContent=$("#ai-web-search").checked?"Yanıt web aramasıyla hazırlandı. Kaynak ve güncellik bilgisini yanıt içinde kontrol edin.":"Yanıt hazırlandı.";
  }catch(error){
    const message=error.name==="AbortError"?localizeText("İstek zaman aşımına uğradı. Yeniden deneyin.",locale):localizeErrorText(error.message,locale);
    addAiMessage("assistant",message,true);status.textContent=localizeText("Yanıt alınamadı.",locale);void logError("assistant.chat.ui",error,{provider:config.provider,model:config.model});
  }finally{send.disabled=false;}
});
$("#competitor-form").addEventListener("submit",async event=>{
  event.preventDefault();
  const companyNames=$("#competitor-companies").value.trim(),status=$("#competitor-status"),button=$("#competitor-run");
  const provider=selectedAiProvider(),config=getAiConfigForSelected();
  try{
    if(provider.id!=="openai")throw new Error(translate("status.competitorNeedsOpenAI",locale));
    if(!config.apiKey)throw new Error("Önce OpenAI API anahtarını kaydedin.");
    if(!companyNames)throw new Error(translate("assistant.competitorPrompt",locale));
    button.disabled=true;status.textContent=translate("status.competitorSearching",locale);
    const systemPrompt="Research only public web sources. Report the latest directly disclosed revenue or sales for each named company, with fiscal period, currency, source links, and whether the figure is actual or a company forecast. Never infer or invent private competitor sales. If no public sales figure exists, say it is not publicly disclosed and summarize only clearly labelled public indicators. Cite every claim and distinguish fact from estimate.";
    const answer=await requestAiProvider(config,[{role:"user",content:"Use web search to research publicly available sales and revenue for: "+companyNames}],{systemPrompt,webSearch:true});
    addAiMessage("assistant",answer);status.textContent=translate("status.competitorComplete",locale);
  }catch(error){
    status.textContent=localizeErrorText(error.message,locale);void logError("assistant.competitor.ui",error,{provider:provider.id,model:config.model});
  }finally{button.disabled=false;}
});
$("#ai-chart-suggest").addEventListener("click",async()=>{
  const status=$("#ai-chart-status"),requestText=$("#ai-chart-request").value.trim(),button=$("#ai-chart-suggest"),config=getAiConfigForSelected();
  button.disabled=true;status.textContent=localizeText("Grafik önerisi hazırlanıyor…",locale);
  try{
    if(!dataset)throw new Error("Önce veri dosyası ekleyin.");
    if(!requestText)throw new Error("Grafiğin nasıl görünmesini istediğinizi yazın.");
    const context=JSON.stringify({columns:currentProfile.map(field=>({name:field.name,type:field.kind})),knownMappings:autoInsights?.mappings??{}});
    const systemPrompt="Turn the user's natural-language request into one deterministic chart schema. Return exactly one JSON object, without markdown or explanations. Include title, type, dimensionFields (1-4 exact column names), optional seriesBy, optional seriesLimit (1-8 when there are many color groups), optional dateGrain (month/year), dateField or yearField/monthField as needed, series (up to 8 objects with id, label, measure, formula, revenueField, costField, expression), and OHLC fields only for candlestick. Allowed type: bar, line, area, pie, donut, scatter, candlestick, table. Allowed formulas: sum, average, count, profit, loss, margin, growth, custom. For custom formulas, use bracketed exact numeric column names like [Sales] - [Cost], arithmetic + - * / parentheses, and abs/min/max/round only. Never invent column names, calculate data, or write executable code. Growth needs a numeric measure and chronological dimension. For monthly comparison by year use dateGrain month and seriesBy with the exact year column; for monthly supplier charts use the supplier column as seriesBy and seriesLimit 8. Profit/loss/margin require exact revenueField and costField.";
    let suggestion,usedLocalFallback=false;
    try{
      if(!$("#ai-share-summary").checked)throw new Error("AI özeti paylaşma izni kapalı.");
      const text=await requestAiProvider(config,[{role:"user",content:requestText}],{context,systemPrompt,jsonMode:true});
      suggestion=parseFlexibleChartSuggestion(text,{headers:dataset.headers,numericFields:currentProfile.filter(field=>field.kind==="number").map(field=>field.name)});
    }catch(error){
      suggestion=createLocalChartSuggestion(requestText);
      if(!suggestion)throw error;
      usedLocalFallback=true;
      logDeveloperEvent("chart.suggestion.local-fallback",{reasonCode:error.code??"CHART_SCHEMA_UNAVAILABLE",provider:config.provider});
    }
    const schema={schemaVersion:2,chartId:"ai-preview",datasetId:"active",palette:"blue",...suggestion};
    aggregateChart(dataset,schema);
    $("#chart-type").value=suggestion.type;updateChartForm();
    $("#chart-title").value=suggestion.title;fillSelect($("#chart-dimension"),dataset.headers,suggestion.dimensionFields);$("#chart-series-by").value=suggestion.seriesBy;$("#chart-series-limit").value=suggestion.seriesLimit??8;activeChartPeriod={dateGrain:suggestion.dateGrain,dateField:suggestion.dateField,yearField:suggestion.yearField,monthField:suggestion.monthField};updateChartForm();
    $("#chart-measure").value=suggestion.measure;$("#chart-aggregate").value=suggestion.aggregate??"sum";renderSeriesEditor(suggestion.series);
    for(const [id,key] of [["#chart-open","openField"],["#chart-high","highField"],["#chart-low","lowField"],["#chart-close","closeField"]])$(id).value=suggestion[key];
    delete $("#save-chart").dataset.editId;$("#chart-error").textContent="";previewBuilder();
    status.textContent=usedLocalFallback?"LLM yanıtı okunamadı veya paylaşım izni kapalıydı. Yerel sütun eşleştirmesiyle öneri hazırlandı; ölçüyü kontrol edip kaydedin.":"Grafik önerisi hazır. Grupları ve formülleri düzenleyip grafiği kaydedebilirsiniz.";
  }catch(error){status.textContent=error.name==="AbortError"?localizeText("AI isteği zaman aşımına uğradı.",locale):localizeErrorText(error.message,locale);void logError("assistant.chart-suggestion.ui",error,{provider:config.provider,model:config.model});}
  finally{button.disabled=false;}
});

document.querySelectorAll(".nav-item").forEach(button=>button.addEventListener("click",()=>{showView(button.dataset.view);if(button.dataset.view==="diagnostics")refreshErrorLogUI();}));
document.querySelectorAll("[data-go]").forEach(button=>button.addEventListener("click",()=>showView(button.dataset.go)));
$("#file-input").addEventListener("change",event=>{
  pendingFile=event.target.files?.[0]??null;pendingParsed=null;pendingWorkbook=null;$("#confirm-import").hidden=true;
  event.target.value="";
  $("#import-preview-head").replaceChildren();$("#import-preview-body").replaceChildren();
  $("#import-options").hidden=!pendingFile;
  const name=pendingFile?.name.toLowerCase()??"";
  $("#text-import-options").hidden=/\.(xlsx|pptx|pdf)$/.test(name)||/\.(json|jsonl|ndjson)$/.test(name);
  $("#import-sheet-wrap").hidden=true;
  $("#ai-file-consent-wrap").hidden=true;$("#ai-normalize-file").hidden=true;$("#ai-file-consent").checked=false;
  $("#import-status").textContent=pendingFile?`${pendingFile.name} seçildi. Ayarları belirleyip önizlemeyi açın.`:"";
});
for(const selector of ["#import-delimiter","#import-header-row","#import-encoding"])$(selector).addEventListener("change",()=>{
  pendingParsed=null;$("#confirm-import").hidden=true;
  if(pendingFile)$("#import-status").textContent="Ayarlar değişti. Yeni önizlemeyi açın.";
});
$("#preview-file").addEventListener("click",async()=>{
  try{
    if(!pendingFile)throw new Error("Önce bir dosya seçin.");
    if(pendingFile.name.toLowerCase().endsWith(".xlsx")){
      if(!pendingWorkbook)pendingWorkbook=await parseXlsxWorkbook(await pendingFile.arrayBuffer());
      $("#import-sheet-wrap").hidden=false;
      fillSelect($("#import-sheet"),pendingWorkbook.sheetNames,pendingWorkbook.sheetNames[0]);
      pendingParsed=pendingWorkbook.sheets[$("#import-sheet").value];
      renderImportPreview(pendingParsed);$("#confirm-import").hidden=false;$("#ai-file-consent-wrap").hidden=false;$("#ai-normalize-file").hidden=false;
      $("#import-status").textContent=`${pendingWorkbook.sheetNames.length} Excel sayfası bulundu. Önizlenen: ${$("#import-sheet").value} · ${pendingParsed.rows.length.toLocaleString("tr-TR")} kayıt.`;
      return;
    }
    if(pendingFile.name.toLowerCase().endsWith(".pptx")){
      if(!pendingWorkbook){const parsed=await parsePptxWorkbook(await pendingFile.arrayBuffer());pendingWorkbook={sheetNames:["PowerPoint"],sheets:{PowerPoint:parsed}};}
      $("#import-sheet-wrap").hidden=true;
      pendingParsed=pendingWorkbook.sheets.PowerPoint;renderImportPreview(pendingParsed);$("#confirm-import").hidden=false;$("#ai-file-consent-wrap").hidden=false;$("#ai-normalize-file").hidden=false;
      $("#import-status").textContent="Sunumdaki metin/tablo verileri bulundu: "+pendingParsed.rows.length.toLocaleString(locale)+" kayıt.";
      return;
    }
    if(pendingFile.name.toLowerCase().endsWith(".pdf")){
      pendingParsed=await parsePdfWorkbook(await pendingFile.arrayBuffer());
      renderImportPreview(pendingParsed);$("#confirm-import").hidden=false;$("#ai-file-consent-wrap").hidden=false;$("#ai-normalize-file").hidden=false;
      $("#import-status").textContent=`PDF metni yerelde çıkarıldı: ${pendingParsed.rows.length.toLocaleString(locale)} metin parçası. Tarama/görüntü sayfaları OCR gerektirir.`;
      return;
    }
    const encoding=$("#import-encoding").value;
    const text=new TextDecoder(encoding).decode(await pendingFile.arrayBuffer());
    const selectedDelimiter=$("#import-delimiter").value;
    const delimiter=selectedDelimiter==="auto"?undefined:selectedDelimiter==="tab"?"\t":selectedDelimiter;
    const headerRow=Number($("#import-header-row").value);
    const parsed=parseDataset(pendingFile.name,text,{delimiter,headerRow});
    if(!parsed.headers.length||!parsed.rows.length)throw new Error("Dosyada başlık ve veri satırları bulunamadı.");
    pendingParsed=parsed;
    renderImportPreview(parsed);
    $("#confirm-import").hidden=false;
      if(/\.(xlsx|pptx)$/.test(pendingFile.name.toLowerCase())){$("#ai-file-consent-wrap").hidden=false;$("#ai-normalize-file").hidden=false;}
    $("#import-status").textContent=`Önizleme: ${parsed.rows.length.toLocaleString("tr-TR")} kayıt, ${parsed.headers.length} sütun.`;
  }catch(error){pendingParsed=null;$("#confirm-import").hidden=true;$("#import-status").textContent=localizeErrorText(error.message,locale);}
});
$("#ai-normalize-file").addEventListener("click",async()=>{
  const button=$("#ai-normalize-file"),status=$("#import-status");
  try{
    if(!pendingParsed||!pendingFile)throw new Error("Önce belgenin yerel önizlemesini oluşturun.");
    if(!$("#ai-file-consent").checked)throw new Error("Belge içeriği gönderilmeden önce açık izin vermelisiniz.");
    const provider=selectedAiProvider(),config=getAiConfigForSelected();
    if(!config.apiKey||!config.model)throw new Error("Önce AI Asistanı bölümünde model ve API anahtarı ayarlayın.");
    const serialized=JSON.stringify({headers:pendingParsed.headers,rows:pendingParsed.rows.slice(0,1500)});
    if(serialized.length>100000)throw new Error("Belge metni 100 KB sınırını aşıyor. Daha küçük sayfa/bölüm seçerek deneyin.");
    button.disabled=true;status.textContent="Belge içeriği izin verdiğiniz AI sağlayıcısına gönderiliyor; bu işlem birkaç dakika sürebilir…";
    const prompt="Convert the supplied document text into a clean table for local BI analysis. Return only JSON exactly shaped as {\"headers\":[string,...],\"rows\":[{column:value,...},...]}. Use exact source values, do not invent values, exclude page/slide labels unless analytically useful, use one consistent header set, preserve numeric values as numbers and dates as ISO strings. Keep at most 1500 data rows. If no reliable table can be formed, return {\"headers\":[\"Text\"],\"rows\":[{\"Text\":\"...\"}]} . Input document: "+serialized;
    const response=await requestAiProvider(config,[{role:"user",content:prompt}],{jsonMode:true,maxOutputTokens:12000},{timeoutMs:300000});
    const cleaned=response.trim().replace(/^```(?:json)?\s*/i,"").replace(/\s*```$/i,"");
    const result=JSON.parse(cleaned);
    if(!Array.isArray(result.headers)||!result.headers.length||!Array.isArray(result.rows)||!result.rows.length)throw new Error("Model, doğrulanabilir başlık ve satır yapısı döndürmedi.");
    const headers=result.headers.map(value=>String(value).trim()).filter(Boolean);
    if(headers.length!==result.headers.length||headers.length>200||result.rows.length>1500)throw new Error("Model çıktısı izin verilen tablo sınırlarını aşıyor.");
    const rows=result.rows.map(row=>Object.fromEntries(headers.map(header=>[header,row?.[header]??""])));
    pendingParsed={headers,rows};renderImportPreview(pendingParsed);$("#confirm-import").hidden=false;
    status.textContent=`AI dönüşümü tamamlandı: ${rows.length.toLocaleString(locale)} satır, ${headers.length} sütun. İçe aktarmadan önce önizlemeyi kontrol edin.`;
  }catch(error){status.textContent=localizeErrorText(error.message,locale);void logError("import.ai-normalize",error,{fileType:pendingFile?.name.split(".").at(-1)});}
  finally{button.disabled=false;}
});
$("#import-sheet").addEventListener("change",()=>{
  if(!pendingWorkbook||!pendingWorkbook.sheets[$("#import-sheet").value])return;
  pendingParsed=pendingWorkbook.sheets[$("#import-sheet").value]??null;
  if(!pendingParsed){$("#confirm-import").hidden=true;return;}
  renderImportPreview(pendingParsed);$("#confirm-import").hidden=false;
  $("#import-status").textContent=`Önizleme: ${$("#import-sheet").value} · ${pendingParsed.rows.length.toLocaleString("tr-TR")} kayıt.`;
});
$("#confirm-import").addEventListener("click",async()=>{
  try{
    if(!pendingFile||!pendingParsed)throw new Error("Önce dosyayı önizleyin.");
    clearInterval(remoteRefreshTimer);remoteRefreshTimer=0;$("#api-stop-refresh").hidden=true;
    const sourceName=pendingWorkbook?`${pendingFile.name} · ${$("#import-sheet").value}`:pendingFile.name;
    const next={name:sourceName,headers:pendingParsed.headers,rows:pendingParsed.rows,importedAt:new Date().toISOString()};
    await saveDataset(next);dataset=next;currentProfile=profileDataset(dataset);await prepareAutoInsights();updateDataUI();
    $("#import-status").textContent=`${dataset.rows.length.toLocaleString("tr-TR")} kayıt yerel olarak içe aktarıldı.`;
    $("#confirm-import").hidden=true;notify("Veri yerel olarak içe aktarıldı.");
  }catch(error){$("#import-status").textContent=localizeErrorText(error.message,locale);notify(localizeErrorText(error.message,locale));}
});

$("#delete-dataset").addEventListener("click",async()=>{await removeDataset();dataset=null;currentProfile=[];autoInsights=null;updateDataUI();$("#preview-head").replaceChildren();$("#preview-body").replaceChildren();notify("Bu Chrome profilindeki yerel veri kopyası silindi.");});
$("#export-csv").addEventListener("click",()=>{if(dataset)downloadFile(`${dataset.name.replace(/\.[^.]+$/,"")}.csv`,exportRowsAsCsv(dataset),"text/csv;charset=utf-8");});
$("#export-json").addEventListener("click",()=>{if(dataset)downloadFile(`${dataset.name.replace(/\.[^.]+$/,"")}.json`,JSON.stringify(dataset.rows,null,2),"application/json;charset=utf-8");});
$("#export-report").addEventListener("click",async()=>{if(dataset)downloadFile("datacompass-report.html",createHtmlReport(dataset,[...(autoInsights?.charts??[]),...await getCharts()],new Date().toISOString(),{locale,kpis:autoInsights?.kpis??[]}),"text/html;charset=utf-8");});

for(const selector of ["#chart-title","#chart-dimension","#chart-measure","#chart-aggregate","#chart-open","#chart-high","#chart-low","#chart-close","#chart-series-by"])$(selector).addEventListener("input",previewBuilder);
$("#chart-series-by").addEventListener("change",()=>{updateChartForm();previewBuilder();});
$("#chart-series-limit").addEventListener("input",previewBuilder);
$("#chart-dimension").addEventListener("change",previewBuilder);
$("#chart-add-series").addEventListener("click",()=>{appendSeriesEditorRow({id:"series-"+($("#chart-series-list").children.length+1),formula:"sum"});previewBuilder();});
$("#chart-type").addEventListener("change",()=>{updateChartForm();previewBuilder();});
$("#metric-formula").addEventListener("change",updateMetricForm);
$("#calculate-metric").addEventListener("click",()=>{
  const output=$("#metric-result"),formula=$("#metric-formula").value;
  try{
    if(!dataset)throw new Error("Önce Veri bölümünden bir dosya ekleyin.");
    const definition={formula,measure:$("#metric-measure").value,revenueField:$("#metric-revenue").value,costField:$("#metric-cost").value};
    const result=calculateMetric(dataset,definition);
    const suffix=formula==="margin"?"%":"";
    output.textContent=`Sonuç: ${formatNumber(result)}${suffix} · Formül: ${formula}`;
    $("#analysis-error").textContent="";
  }catch(error){$("#analysis-error").textContent=localizeErrorText(error.message,locale);void logError("analysis.metric.ui",error,{formula,measure:$("#metric-measure").value});}
});
$("#compare-periods").addEventListener("click",()=>{
  try{
    if(!dataset)throw new Error("Önce Veri bölümünden bir dosya ekleyin.");
    const result=comparePeriods(dataset,{dateField:$("#period-date").value,measure:$("#period-measure").value,aggregate:$("#period-aggregate").value,
      current:{from:$("#current-from").value,to:$("#current-to").value},previous:{from:$("#previous-from").value,to:$("#previous-to").value}});
    $("#period-result").textContent=`Güncel: ${formatNumber(result.current)} · Önceki: ${formatNumber(result.previous)} · Fark: ${formatNumber(result.difference)} · Değişim: ${formatNumber(result.percentChange)}${result.percentChange===null?"":"%"}`;
    $("#analysis-error").textContent="";
  }catch(error){$("#analysis-error").textContent=localizeErrorText(error.message,locale);void logError("analysis.period.ui",error,{measure:$("#period-measure").value,aggregate:$("#period-aggregate").value});}
});
async function refreshErrorLogUI(query=""){
  const output=$("#error-log-status");
  try{
    const entries=await getLogEntries(),needle=String(query).trim().toLocaleLowerCase(locale);
    const filtered=needle?entries.filter(entry=>JSON.stringify(entry).toLocaleLowerCase(locale).includes(needle)):entries;
    output.textContent=filtered.length?filtered.slice(-200).map(entry=>JSON.stringify(entry)).join("\n"):(entries.length?"Aramayla eşleşen kayıt yok.":translate("diagnostics.empty",locale));
  }
  catch(error){output.textContent=localizeErrorText(error.message,locale);void logError("diagnostics.read",error);}
}
$("#log-search").addEventListener("input",event=>{void refreshErrorLogUI(event.target.value);});
$("#export-errors").addEventListener("click",async()=>{const entries=await getLogEntries();downloadFile("datacompass-local-logs.jsonl",entries.map(entry=>JSON.stringify(entry)).join("\n"),"application/x-ndjson;charset=utf-8");notify(translate("status.errorsDownloaded",locale));});
$("#clear-errors").addEventListener("click",async()=>{await clearErrorLog();await refreshErrorLogUI();notify(translate("status.errorsCleared",locale));});
$("#save-chart").addEventListener("click",async()=>{
  const chartType=$("#chart-type").value;
  const series=readChartSeries(),dimensionFields=[...$("#chart-dimension").selectedOptions].map(option=>option.value).filter(Boolean);
  const schema={schemaVersion:2,chartId:$("#save-chart").dataset.editId||crypto.randomUUID(),title:$("#chart-title").value.trim(),type:chartType,dimension:dimensionFields[0]??"",dimensionFields,seriesBy:$("#chart-series-by").value,seriesLimit:$("#chart-series-by").value?Number($("#chart-series-limit").value)||undefined:undefined,...activeChartPeriod,sort:$("#chart-series-by").value||series.some(item=>item.formula==="growth")?"chronological":undefined,series,measure:series[0]?.measure??$("#chart-measure").value,aggregate:["scatter","candlestick"].includes(chartType)?null:series[0]?.formula??$("#chart-aggregate").value,formula:series[0]?.formula,revenueField:series[0]?.revenueField,costField:series[0]?.costField,expression:series[0]?.expression,openField:$("#chart-open").value,highField:$("#chart-high").value,lowField:$("#chart-low").value,closeField:$("#chart-close").value,datasetId:"active",structureKey:dataset?datasetStructureKey(dataset,currentProfile):"",palette:"blue",updatedAt:new Date().toISOString()};
  const error=$("#chart-error");error.textContent="";
  const issue=chartRequirementsHint(schema);if(issue){error.textContent=issue;return;}
  try{aggregateChart(dataset,schema);
    const charts=await getCharts(),next=charts.filter(chart=>chart.chartId!==schema.chartId);next.push(schema);await setCharts(next);delete $("#save-chart").dataset.editId;await renderCharts();notify("Grafik şeması kaydedildi.");
  }catch(reason){error.textContent=localizeErrorText(reason.message,locale);void logError("chart.save.ui",reason,{chartId:schema.chartId,type:schema.type,dimensionFields:schema.dimensionFields});}
});

try{dataset=await loadDataset()??null;currentProfile=dataset?profileDataset(dataset):[];await prepareAutoInsights();updateDataUI();}catch(error){notify(localizeText("Yerel veritabanı açılamadı:",locale)+" "+localizeErrorText(error.message,locale));void logError("dataset.startup",error);}
setupAiAssistant().catch(error=>{$("#ai-connection-status").textContent=localizeText("AI ayarları açılamadı:",locale)+" "+localizeErrorText(error.message,locale);});
