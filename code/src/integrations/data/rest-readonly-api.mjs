const MAX_RESPONSE_CHARS=50_000_000;

export function normalizeApiBaseUrl(value){
  let url;
  try{url=new URL(String(value??"").trim());}catch{throw new Error("API adresi geçerli bir URL olmalı.");}
  const localHttp=url.protocol==="http:"&&["localhost","127.0.0.1","[::1]"].includes(url.hostname);
  if(url.protocol!=="https:"&&!localHttp)throw new Error("Veritabanı API'si HTTPS kullanmalı. HTTP yalnızca localhost için kullanılabilir.");
  if(url.username||url.password||url.search||url.hash)throw new Error("Temel API adresine kullanıcı bilgisi, sorgu parametresi veya # bölümü eklemeyin.");
  url.pathname=url.pathname.replace(/\/+$/,"");
  return url;
}

export function apiOriginPermission(value){return normalizeApiBaseUrl(value).origin+"/*";}

export function resolveReadEndpoint(baseUrl,endpoint,table=""){
  const base=normalizeApiBaseUrl(baseUrl),template=String(endpoint??"").trim();
  if(!template)throw new Error("GET uç noktası yolu gerekli.");
  const path=template.replaceAll("{table}",encodeURIComponent(String(table)));
  const url=new URL(path.startsWith("/")?path:"/"+path,base.origin);
  if(url.origin!==base.origin||url.username||url.password||url.hash)throw new Error("Uç nokta temel API adresinin aynı origin'i içinde kalmalı.");
  return url;
}

export function parseTableCatalog(body){
  const values=Array.isArray(body)?body:body?.tables??body?.data??body?.items??body?.result;
  if(!Array.isArray(values))throw new Error("Tablo listesi yanıtı dizi veya tables/data/items alanı içermeli.");
  return values.map(item=>{
    const value=typeof item==="string"?item:item?.name??item?.tableName??item?.id??item?.table;
    return typeof value==="string"?value.trim():"";
  }).filter(Boolean).filter((value,index,array)=>array.indexOf(value)===index).slice(0,500);
}

export function parseRowsResponse(body){
  const candidates=[body,body?.rows,body?.data,body?.items,body?.results,body?.records,body?.value,body?.recordset];
  for(const candidate of candidates){
    if(Array.isArray(candidate)&&candidate.length&&candidate.every(row=>row&&typeof row==="object"&&!Array.isArray(row))){
      const headers=[...new Set(candidate.flatMap(row=>Object.keys(row)))];
      if(!headers.length)continue;
      return {headers,rows:candidate.map(row=>Object.fromEntries(headers.map(header=>[header,row[header]??""])))};
    }
    if(Array.isArray(candidate)&&candidate.length&&Array.isArray(candidate[0])&&Array.isArray(body?.columns)){
      const headers=body.columns.map(column=>typeof column==="string"?column:column?.name).filter(Boolean);
      if(headers.length)return {headers,rows:candidate.map(row=>Object.fromEntries(headers.map((header,index)=>[header,row[index]??""])))};
    }
  }
  if([body?.rows,body?.data,body?.items,body?.results,body?.records,body?.value,body?.recordset].some(value=>Array.isArray(value)&&value.length===0))throw new Error("API tablosunda satır bulunamadı.");
  throw new Error("API yanıtında satır nesneleri bulunamadı. rows, data, items, results, records veya recordset alanlarını kullanın.");
}

export async function fetchReadOnlyJson(url,{token="",fetchImpl=globalThis.fetch,timeoutMs=30000,maxResponseChars=MAX_RESPONSE_CHARS}={}){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeoutMs);
  const headers={Accept:"application/json"};
  if(token.trim())headers.Authorization="Bearer "+token.trim();
  try{
    const response=await fetchImpl(url.href??String(url),{method:"GET",headers,cache:"no-store",credentials:"omit",redirect:"error",referrerPolicy:"no-referrer",signal:controller.signal});
    const length=Number(response.headers?.get?.("content-length")??0);
    if(length>maxResponseChars)throw new Error("API yanıtı izin verilen boyutu aşıyor.");
    if(!response.ok)throw new Error("Salt okunur API isteği başarısız oldu (HTTP "+response.status+").");
    const text=await response.text();
    if(text.length>maxResponseChars)throw new Error("API yanıtı izin verilen boyutu aşıyor.");
    try{return JSON.parse(text);}catch{throw new Error("API yanıtı geçerli JSON değil.");}
  }finally{clearTimeout(timer);}
}
