export const LOG_DB_NAME="datacompass-local-logs";
export const LOG_STORE_NAME="events";
export const LOG_RETENTION_MONTHS=1;

export function cutoffForOneMonth(now){
  const value=new Date(now),year=value.getUTCFullYear(),month=value.getUTCMonth(),day=value.getUTCDate();
  const targetMonth=month===0?11:month-1,targetYear=month===0?year-1:year;
  const lastDay=new Date(Date.UTC(targetYear,targetMonth+1,0)).getUTCDate();
  value.setUTCFullYear(targetYear,targetMonth,Math.min(day,lastDay));
  return value.toISOString();
}

function transactionDone(transaction,request,transform=value=>value){
  return new Promise((resolve,reject)=>{
    let result;
    request.onsuccess=()=>{result=transform(request.result);};
    request.onerror=()=>reject(request.error??new Error("Yerel log isteği başarısız oldu."));
    transaction.oncomplete=()=>resolve(result);
    transaction.onerror=()=>reject(transaction.error??new Error("Yerel log işlemi başarısız oldu."));
    transaction.onabort=()=>reject(transaction.error??new Error("Yerel log işlemi iptal edildi."));
  });
}

export function createIndexedDbLogStore({indexedDb=globalThis.indexedDB,keyRange=globalThis.IDBKeyRange,clock=()=>new Date()}={}){
  if(!indexedDb)throw new Error("Bu ortamda IndexedDB bulunamadı.");
  let databasePromise;
  function open(){
    if(databasePromise)return databasePromise;
    databasePromise=new Promise((resolve,reject)=>{
      const request=indexedDb.open(LOG_DB_NAME,1);
      request.onupgradeneeded=()=>{
        const db=request.result;
        if(!db.objectStoreNames.contains(LOG_STORE_NAME)){
          const store=db.createObjectStore(LOG_STORE_NAME,{keyPath:"id",autoIncrement:true});
          store.createIndex("timestamp","timestamp",{unique:false});
          store.createIndex("level","level",{unique:false});
          store.createIndex("environment","environment",{unique:false});
          store.createIndex("category","category",{unique:false});
        }
      };
      request.onsuccess=()=>resolve(request.result);
      request.onerror=()=>{databasePromise=null;reject(request.error??new Error("Yerel log veritabanı açılamadı."));};
      request.onblocked=()=>{databasePromise=null;reject(new Error("Yerel log veritabanı başka bir sekmede güncelleniyor."));};
    });
    return databasePromise;
  }
  async function prune(){
    const db=await open(),cutoff=cutoffForOneMonth(clock()),transaction=db.transaction(LOG_STORE_NAME,"readwrite"),index=transaction.objectStore(LOG_STORE_NAME).index("timestamp");
    let removed=0;
    const cursorRequest=index.openCursor(keyRange.upperBound(cutoff));
    cursorRequest.onsuccess=event=>{const cursor=event.target.result;if(!cursor)return;cursor.delete();removed++;cursor.continue();};
    await new Promise((resolve,reject)=>{transaction.oncomplete=resolve;transaction.onerror=()=>reject(transaction.error);transaction.onabort=()=>reject(transaction.error);cursorRequest.onerror=()=>reject(cursorRequest.error);});
    return removed;
  }
  async function append(record){
    await prune();
    const db=await open(),transaction=db.transaction(LOG_STORE_NAME,"readwrite"),store=transaction.objectStore(LOG_STORE_NAME);
    return transactionDone(transaction,store.add({...record,timestamp:record.timestamp??clock().toISOString()}));
  }
  async function list(){
    await prune();
    const db=await open(),transaction=db.transaction(LOG_STORE_NAME,"readonly");
    return transactionDone(transaction,transaction.objectStore(LOG_STORE_NAME).getAll(),records=>records.sort((a,b)=>a.timestamp.localeCompare(b.timestamp)));
  }
  async function clear({errorsOnly=false}={}){
    const db=await open(),transaction=db.transaction(LOG_STORE_NAME,"readwrite"),store=transaction.objectStore(LOG_STORE_NAME);
    if(!errorsOnly)return transactionDone(transaction,store.clear(),()=>true);
    return new Promise((resolve,reject)=>{
      const request=store.openCursor();
      request.onsuccess=event=>{const cursor=event.target.result;if(!cursor)return;if(cursor.value.level==="error")cursor.delete();cursor.continue();};
      transaction.oncomplete=()=>resolve(true);
      transaction.onerror=()=>reject(transaction.error??new Error("Loglar temizlenemedi."));
      transaction.onabort=()=>reject(transaction.error??new Error("Log temizleme işlemi iptal edildi."));
      request.onerror=()=>reject(request.error??new Error("Loglar okunamadı."));
    });
  }
  return Object.freeze({append,list,prune,clear});
}
