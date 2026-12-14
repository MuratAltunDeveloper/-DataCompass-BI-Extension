import { aggregateChart, calculateMetric, comparePeriods, createHtmlReport, exportRowsAsCsv, parseDataset, parseXlsxWorkbook, profileDataset } from "../analysis/analysis-engine.mjs";
import { drawChart } from "../charts/chart-renderer.mjs";
import { chartRequirementIssue } from "../charts/chart-schema.mjs";
import { AI_PROVIDERS, parseFlexibleChartSuggestion, providerOrigin } from "../integrations/llm/provider-adapter.mjs";
import { requestAiProvider, requestProviderModels } from "../services/llm-service.mjs";
import { computeAutoInsights, datasetStructureKey, detectSemanticMappings, isSemanticMappingValid } from "../analysis/insight-engine.mjs";
import { LANGUAGES, applyTranslations, translate } from "../i18n/i18n.mjs";
import { clearErrorLog, getErrorLog, logDeveloperEvent, logError } from "../services/logger.mjs";

const DB_NAME = "veripusula-local";
const DB_VERSION = 1;
const CHART_KEY = "veripusula.chartSchemas.v1";
const AI_SETTINGS_KEY = "veripusula.ai.settings.v1";
const AI_KEYS_KEY = "veripusula.ai.apiKeys.v1";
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
const aiConversation = [];

function notify(message) {
  const element = $("#toast"); element.textContent = message; element.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => element.classList.remove("show"), 2600);
}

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

function showView(id) {
  document.querySelectorAll(".view").forEach(view => view.classList.toggle("selected", view.id === id));
  document.querySelectorAll(".nav-item").forEach(item => item.classList.toggle("selected", item.dataset.view === id));
}

function fillSelect(select, options, preferred = "") {
  select.replaceChildren();
  const placeholder = document.createElement("option"); placeholder.value = ""; placeholder.textContent = "Sütun seçin"; select.append(placeholder);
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
  renderCharts().catch(error=>notify(error.message));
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
  $("#chart-dimension-label").textContent=scatter?"X ekseni (sayı)":candle?"Tarih / sıralama alanı":"Gruplama alanı";
  $("#chart-measure-label").textContent=scatter?"Y ekseni (sayı)":"Hesaplanacak alan";
  $("#chart-measure-wrap").hidden=candle;
  $("#chart-aggregate-wrap").hidden=candle||scatter;
  $("#candle-fields").hidden=!candle;
  $("#chart-series-by").parentElement.hidden=candle||scatter;
  $("#chart-series-editor").hidden=candle||scatter;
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
function formatNumber(value){return value===null?"Karşılaştırma için önceki dönem sıfır; yüzde değişim hesaplanamadı.":new Intl.NumberFormat("tr-TR",{maximumFractionDigits:2}).format(value);}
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
      card.textContent=`${schema.title}: ${error.message}`;card.classList.add("error");
      void logError("dashboard.chart",error,{chartId:schema.chartId,titleKey:schema.titleKey,dimensionFields:schema.dimensionFields??[schema.dimension]});
    }
    dashboard.append(card);
    if(automatic)continue;
    const row=document.createElement("div");row.className="saved-chart";const description=document.createElement("div");
    const title=document.createElement("b");title.textContent=schema.title;const meta=document.createElement("small");meta.textContent=`${translate("chart.type."+schema.type,locale)}${schema.aggregate?` · ${translate("formula."+schema.aggregate,locale)}`:""} · v${schema.schemaVersion}`;description.append(title,meta);
    const actions=document.createElement("div"),load=document.createElement("button"),remove=document.createElement("button");load.textContent=translate("charts.edit",locale);remove.textContent=translate("charts.delete",locale);
    load.addEventListener("click",()=>{showView("charts");$("#chart-title").value=schema.title;$("#chart-type").value=schema.type;updateChartForm();fillSelect($("#chart-dimension"),dataset?.headers??[],schema.dimensionFields??[schema.dimension]);$("#chart-series-by").value=schema.seriesBy??"";$("#chart-aggregate").value=schema.aggregate??"sum";$("#chart-measure").value=schema.measure??"";renderSeriesEditor(schema.series??[{id:"legacy",label:schema.measure??schema.aggregate,measure:schema.measure,formula:schema.formula??schema.aggregate,revenueField:schema.revenueField,costField:schema.costField}]);for(const [id,key] of [["#chart-open","openField"],["#chart-high","highField"],["#chart-low","lowField"],["#chart-close","closeField"]])$(id).value=schema[key]??"";$("#save-chart").dataset.editId=schema.chartId;previewBuilder();});
    remove.addEventListener("click",async()=>{await setCharts(charts.filter(chart=>chart.chartId!==schema.chartId));await renderCharts();notify("Grafik silindi.");});
    actions.append(load,remove);row.append(description,actions);list.append(row);
  }
}

function previewBuilder(){const title=$("#chart-title").value.trim()||"Yeni grafik",type=$("#chart-type").value,dimensionFields=[...$("#chart-dimension").selectedOptions].map(option=>option.value).filter(Boolean),series=readChartSeries();const seriesBy=$("#chart-series-by").value;const schema={schemaVersion:2,chartId:"preview",title,type,dimension:dimensionFields[0]??$("#chart-dimension").value,dimensionFields,seriesBy,sort:seriesBy||series.some(item=>item.formula==="growth")?"chronological":undefined,series,measure:series[0]?.measure??$("#chart-measure").value,aggregate:series[0]?.formula??$("#chart-aggregate").value,openField:$("#chart-open").value,highField:$("#chart-high").value,lowField:$("#chart-low").value,closeField:$("#chart-close").value};const issue=chartRequirementsHint(schema);if(issue){showChartPreviewHint(issue);return;}try{drawChart($("#chart-preview"),schema,valueForSchema(schema));}catch(error){const target=$("#chart-preview");target.replaceChildren();const message=document.createElement("p");message.className="error";message.textContent=error.message;target.append(message);}}

function selectedAiProvider(){return AI_PROVIDERS.find(provider=>provider.id===$("#ai-provider").value)??AI_PROVIDERS[0];}
function updateAiProviderForm(){
  const provider=selectedAiProvider(),saved=aiSettings[provider.id]??{};
  $("#ai-base-url-wrap").hidden=!provider.editableBaseUrl;
  $("#ai-base-url").value=saved.baseUrl??provider.baseUrl;
  $("#ai-base-url").required=Boolean(provider.editableBaseUrl);
  $("#ai-model").value=saved.model??provider.defaultModel;
  $("#ai-model").placeholder=provider.defaultModel||"Model adını yazın veya modelleri yenileyin";
  $("#ai-model-list").replaceChildren();
  $("#ai-api-key").value="";
  $("#ai-api-key").placeholder=aiKeys[provider.id]?"Anahtar kayıtlı; değiştirmek için yeni anahtar girin":"API anahtarını girin";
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
  }catch(error){$("#ai-connection-status").textContent=`Uzantı depolaması açılamadı: ${error.message}`;}
}

$("#ai-provider").addEventListener("change",updateAiProviderForm);
$("#language-select").addEventListener("change",async event=>{
  locale=LANGUAGES.some(item=>item.code===event.target.value)?event.target.value:"tr";
  aiSettings={...aiSettings,language:locale};
  const currentSeries=readChartSeries();
  applyTranslations(document,locale);
  updateLocalizedDataLabels();
  await chrome.storage.local.set({[AI_SETTINGS_KEY]:aiSettings});
  await renderCharts();
  renderSeriesEditor(currentSeries);previewBuilder();
});
$("#ai-share-summary").addEventListener("change",async()=>{
  aiSettings={...aiSettings,shareSummary:$("#ai-share-summary").checked};
  try{await chrome.storage.local.set({[AI_SETTINGS_KEY]:aiSettings});}
  catch(error){$("#ai-connection-status").textContent=`Gizlilik tercihi kaydedilemedi: ${error.message}`;}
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
    status.textContent=models.length?models.length+" model bulundu. Listeden seçin veya model adını kendiniz yazın.":"Bağlantı yanıt verdi ancak model listesi boş. Model adını kendiniz yazabilirsiniz.";
  }catch(error){status.textContent=error.name==="AbortError"?"Model isteği zaman aşımına uğradı.":error.message;void logError("llm.models.ui",error,{provider:provider.id,model:config.model});}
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
    status.textContent="Ayarlar ve API anahtarı bu cihazda kaydedildi. Model listesiyle bağlantıyı sınayabilir veya sohbete geçebilirsiniz.";
  }catch(error){status.textContent=error.message;void logError("llm.connect.ui",error,{provider:provider.id,model});}
});
$("#ai-disconnect").addEventListener("click",async()=>{
  const provider=selectedAiProvider(),baseUrl=provider.editableBaseUrl?$("#ai-base-url").value.trim():provider.baseUrl;
  try{
    delete aiKeys[provider.id];
    await chrome.storage.local.set({[AI_KEYS_KEY]:aiKeys});
    await chrome.permissions.remove({origins:[providerOrigin(provider.id,baseUrl)]});
    $("#ai-api-key").value="";$("#ai-api-key").placeholder="API anahtarını girin";
    $("#ai-connection-status").textContent="Bu cihazdaki API anahtarı ve sağlayıcı izni kaldırıldı.";
  }catch(error){$("#ai-connection-status").textContent=`Bağlantı kesildi; ağ iznini tarayıcı ayarlarından da kaldırabilirsiniz. ${error.message}`;void logError("llm.disconnect.ui",error,{provider:provider.id});}
});
$("#ai-chat-form").addEventListener("submit",async event=>{
  event.preventDefault();
  const question=$("#ai-chat-input").value.trim(),status=$("#ai-chat-status"),send=$("#ai-send");
  if(!question)return;
  const config=getAiConfigForSelected();
  if(!config.apiKey){status.textContent="Önce sağlayıcı ve API anahtarı ayarlarını yapın.";return;}
  addAiMessage("user",question);$("#ai-chat-input").value="";status.textContent="Asistan yanıt hazırlıyor…";send.disabled=true;
  try{
    const answer=await requestAiProvider(config,aiConversation,{context:$("#ai-share-summary").checked?createAiDataContext():"",webSearch:$("#ai-web-search").checked});
    addAiMessage("assistant",answer);status.textContent=$("#ai-web-search").checked?"Yanıt web aramasıyla hazırlandı. Kaynak ve güncellik bilgisini yanıt içinde kontrol edin.":"Yanıt hazırlandı.";
  }catch(error){
    const message=error.name==="AbortError"?"İstek zaman aşımına uğradı. Yeniden deneyin.":error.message;
    addAiMessage("assistant",message,true);status.textContent="Yanıt alınamadı.";void logError("assistant.chat.ui",error,{provider:config.provider,model:config.model});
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
    status.textContent=error.message;void logError("assistant.competitor.ui",error,{provider:provider.id,model:config.model});
  }finally{button.disabled=false;}
});
$("#ai-chart-suggest").addEventListener("click",async()=>{
  const status=$("#ai-chart-status"),requestText=$("#ai-chart-request").value.trim(),button=$("#ai-chart-suggest"),config=getAiConfigForSelected();
  button.disabled=true;status.textContent="Grafik önerisi hazırlanıyor…";
  try{
    if(!dataset)throw new Error("Önce veri dosyası ekleyin.");
    if(!requestText)throw new Error("Grafiğin nasıl görünmesini istediğinizi yazın.");
    if(!$("#ai-share-summary").checked)throw new Error("Sütun adlarını AI'ya göndermek için Sohbet bölümünde özet paylaşım iznini açın.");
    const context=JSON.stringify({columns:currentProfile.map(field=>({name:field.name,type:field.kind})),knownMappings:autoInsights?.mappings??{}});
    const systemPrompt="Turn the user's natural-language request into a deterministic VeriPusula BI chart schema. Return only JSON with title, type, dimensionFields (1-4 exact column names), optional seriesBy (one exact column used for color), series (up to 8 objects with id, label, measure, formula, revenueField, costField, expression), and candlestick OHLC fields only if needed. Allowed type: bar, line, area, pie, donut, scatter, candlestick, table. Allowed formulas: sum, average, count, profit, loss, margin, growth, custom. For custom formulas, use bracketed exact numeric column names like [Sales] - [Cost], arithmetic + - * / parentheses, and abs/min/max/round only. Never invent column names, calculate data, or write executable code. Growth needs a numeric measure and chronological dimension. When the user asks for month-colored-by-year lines, use Month as dimensionFields and Year as seriesBy. Profit/loss/margin require exact revenueField and costField.";
    const text=await requestAiProvider(config,[{role:"user",content:requestText}],{context,systemPrompt});
    const suggestion=parseFlexibleChartSuggestion(text,{headers:dataset.headers,numericFields:currentProfile.filter(field=>field.kind==="number").map(field=>field.name)});
    const schema={schemaVersion:2,chartId:"ai-preview",datasetId:"active",palette:"blue",...suggestion};
    aggregateChart(dataset,schema);
    $("#chart-type").value=suggestion.type;updateChartForm();
    $("#chart-title").value=suggestion.title;fillSelect($("#chart-dimension"),dataset.headers,suggestion.dimensionFields);$("#chart-series-by").value=suggestion.seriesBy;
    $("#chart-measure").value=suggestion.measure;$("#chart-aggregate").value=suggestion.aggregate??"sum";renderSeriesEditor(suggestion.series);
    for(const [id,key] of [["#chart-open","openField"],["#chart-high","highField"],["#chart-low","lowField"],["#chart-close","closeField"]])$(id).value=suggestion[key];
    delete $("#save-chart").dataset.editId;$("#chart-error").textContent="";previewBuilder();
    status.textContent="Grafik önerisi hazır. Grupları ve formülleri düzenleyip grafiği kaydedebilirsiniz.";
  }catch(error){status.textContent=error.name==="AbortError"?"AI isteği zaman aşımına uğradı.":error.message;void logError("assistant.chart-suggestion.ui",error,{provider:config.provider,model:config.model});}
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
  $("#text-import-options").hidden=/\.xlsx$/.test(name)||/\.(json|jsonl|ndjson)$/.test(name);
  $("#import-sheet-wrap").hidden=true;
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
      renderImportPreview(pendingParsed);$("#confirm-import").hidden=false;
      $("#import-status").textContent=`${pendingWorkbook.sheetNames.length} Excel sayfası bulundu. Önizlenen: ${$("#import-sheet").value} · ${pendingParsed.rows.length.toLocaleString("tr-TR")} kayıt.`;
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
    $("#import-status").textContent=`Önizleme: ${parsed.rows.length.toLocaleString("tr-TR")} kayıt, ${parsed.headers.length} sütun.`;
  }catch(error){pendingParsed=null;$("#confirm-import").hidden=true;$("#import-status").textContent=error.message;}
});
$("#import-sheet").addEventListener("change",()=>{
  if(!pendingWorkbook)return;
  pendingParsed=pendingWorkbook.sheets[$("#import-sheet").value]??null;
  if(!pendingParsed){$("#confirm-import").hidden=true;return;}
  renderImportPreview(pendingParsed);$("#confirm-import").hidden=false;
  $("#import-status").textContent=`Önizleme: ${$("#import-sheet").value} · ${pendingParsed.rows.length.toLocaleString("tr-TR")} kayıt.`;
});
$("#confirm-import").addEventListener("click",async()=>{
  try{
    if(!pendingFile||!pendingParsed)throw new Error("Önce dosyayı önizleyin.");
    const sourceName=pendingWorkbook?`${pendingFile.name} · ${$("#import-sheet").value}`:pendingFile.name;
    const next={name:sourceName,headers:pendingParsed.headers,rows:pendingParsed.rows,importedAt:new Date().toISOString()};
    await saveDataset(next);dataset=next;currentProfile=profileDataset(dataset);await prepareAutoInsights();updateDataUI();
    $("#import-status").textContent=`${dataset.rows.length.toLocaleString("tr-TR")} kayıt yerel olarak içe aktarıldı.`;
    $("#confirm-import").hidden=true;notify("Veri yerel olarak içe aktarıldı.");
  }catch(error){$("#import-status").textContent=error.message;notify(error.message);}
});

$("#delete-dataset").addEventListener("click",async()=>{await removeDataset();dataset=null;currentProfile=[];autoInsights=null;updateDataUI();$("#preview-head").replaceChildren();$("#preview-body").replaceChildren();notify("Bu Chrome profilindeki yerel veri kopyası silindi.");});
$("#export-csv").addEventListener("click",()=>{if(dataset)downloadFile(`${dataset.name.replace(/\.[^.]+$/,"")}.csv`,exportRowsAsCsv(dataset),"text/csv;charset=utf-8");});
$("#export-json").addEventListener("click",()=>{if(dataset)downloadFile(`${dataset.name.replace(/\.[^.]+$/,"")}.json`,JSON.stringify(dataset.rows,null,2),"application/json;charset=utf-8");});
$("#export-report").addEventListener("click",async()=>{if(dataset)downloadFile("veripusula-rapor.html",createHtmlReport(dataset,[...(autoInsights?.charts??[]),...await getCharts()],new Date().toISOString(),{locale,kpis:autoInsights?.kpis??[]}),"text/html;charset=utf-8");});

for(const selector of ["#chart-title","#chart-dimension","#chart-measure","#chart-aggregate","#chart-open","#chart-high","#chart-low","#chart-close","#chart-series-by"])$(selector).addEventListener("input",previewBuilder);
for(const selector of ["#chart-dimension","#chart-series-by"])$(selector).addEventListener("change",previewBuilder);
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
  }catch(error){$("#analysis-error").textContent=error.message;void logError("analysis.metric.ui",error,{formula,measure:$("#metric-measure").value});}
});
$("#compare-periods").addEventListener("click",()=>{
  try{
    if(!dataset)throw new Error("Önce Veri bölümünden bir dosya ekleyin.");
    const result=comparePeriods(dataset,{dateField:$("#period-date").value,measure:$("#period-measure").value,aggregate:$("#period-aggregate").value,
      current:{from:$("#current-from").value,to:$("#current-to").value},previous:{from:$("#previous-from").value,to:$("#previous-to").value}});
    $("#period-result").textContent=`Güncel: ${formatNumber(result.current)} · Önceki: ${formatNumber(result.previous)} · Fark: ${formatNumber(result.difference)} · Değişim: ${formatNumber(result.percentChange)}${result.percentChange===null?"":"%"}`;
    $("#analysis-error").textContent="";
  }catch(error){$("#analysis-error").textContent=error.message;void logError("analysis.period.ui",error,{measure:$("#period-measure").value,aggregate:$("#period-aggregate").value});}
});
async function refreshErrorLogUI(){
  const output=$("#error-log-status");
  try{const entries=await getErrorLog();output.textContent=entries.length?JSON.stringify(entries,null,2):translate("diagnostics.empty",locale);}
  catch(error){output.textContent=error.message;void logError("diagnostics.read",error);}
}
$("#export-errors").addEventListener("click",async()=>{const entries=await getErrorLog();downloadFile("veripusula-hata-kaydi.json",JSON.stringify(entries,null,2),"application/json;charset=utf-8");notify(translate("status.errorsDownloaded",locale));});
$("#clear-errors").addEventListener("click",async()=>{await clearErrorLog();await refreshErrorLogUI();notify(translate("status.errorsCleared",locale));});
$("#save-chart").addEventListener("click",async()=>{
  const chartType=$("#chart-type").value;
  const series=readChartSeries(),dimensionFields=[...$("#chart-dimension").selectedOptions].map(option=>option.value).filter(Boolean);
  const schema={schemaVersion:2,chartId:$("#save-chart").dataset.editId||crypto.randomUUID(),title:$("#chart-title").value.trim(),type:chartType,dimension:dimensionFields[0]??"",dimensionFields,seriesBy:$("#chart-series-by").value,sort:$("#chart-series-by").value||series.some(item=>item.formula==="growth")?"chronological":undefined,series,measure:series[0]?.measure??$("#chart-measure").value,aggregate:["scatter","candlestick"].includes(chartType)?null:series[0]?.formula??$("#chart-aggregate").value,formula:series[0]?.formula,revenueField:series[0]?.revenueField,costField:series[0]?.costField,expression:series[0]?.expression,openField:$("#chart-open").value,highField:$("#chart-high").value,lowField:$("#chart-low").value,closeField:$("#chart-close").value,datasetId:"active",structureKey:dataset?datasetStructureKey(dataset,currentProfile):"",palette:"blue",updatedAt:new Date().toISOString()};
  const error=$("#chart-error");error.textContent="";
  const issue=chartRequirementsHint(schema);if(issue){error.textContent=issue;return;}
  try{aggregateChart(dataset,schema);
    const charts=await getCharts(),next=charts.filter(chart=>chart.chartId!==schema.chartId);next.push(schema);await setCharts(next);delete $("#save-chart").dataset.editId;await renderCharts();notify("Grafik şeması kaydedildi.");
  }catch(reason){error.textContent=reason.message;void logError("chart.save.ui",reason,{chartId:schema.chartId,type:schema.type,dimensionFields:schema.dimensionFields});}
});

try{dataset=await loadDataset()??null;currentProfile=dataset?profileDataset(dataset):[];await prepareAutoInsights();updateDataUI();}catch(error){notify(`Yerel veritabanı açılamadı: ${error.message}`);void logError("dataset.startup",error);}
setupAiAssistant().catch(error=>{$("#ai-connection-status").textContent=`AI ayarları açılamadı: ${error.message}`;});
