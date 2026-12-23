(async function(){
 'use strict';
 const firefox=typeof globalThis.browser?.runtime?.getBrowserInfo==='function';
 const api=firefox?globalThis.browser:globalThis.chrome,C=globalThis.CookieExport,$=id=>document.getElementById(id);
 const params=new URL(location.href).searchParams,sourceTab=params.get('sourceTab');
 document.body.classList.toggle('expanded',params.get('view')==='tab');
 let snapshot=null,busy=false;
 function status(text,tone=''){$('status').textContent=text;$('status').dataset.tone=tone;}
 function refresh(){$('read').textContent='Lấy cookie '+C.provider($('provider').value).label;for(const id of ['read','provider','open-site','account-label','clear','expand'])$(id).disabled=busy;$('copy').disabled=$('save').disabled=busy||!snapshot;}
 function clear(){snapshot=null;$('json').value='';$('preview').open=false;$('result').hidden=true;$('empty-result').hidden=false;$('cookie-list').replaceChildren();$('diagnostics').hidden=true;$('diagnostic-text').textContent='';refresh();}
 const call=(object,method,arg)=>firefox?(arg===undefined?object[method]():object[method](arg)):new Promise((resolve,reject)=>{const done=value=>api.runtime.lastError?reject(new Error('Browser API failed')):resolve(value);arg===undefined?object[method](done):object[method](arg,done);});
 async function currentContext(){
  let tab;
  if(sourceTab!==null){if(!/^\d+$/.test(sourceTab))throw Error('Invalid source tab');tab=await call(api.tabs,'get',Number(sourceTab));}
  else tab=(await call(api.tabs,'query',{active:true,currentWindow:true}))[0];
  if(!tab)throw Error('Source tab closed');
  const stores=await call(api.cookies,'getAllCookieStores'),storeId=tab.cookieStoreId||stores.find(s=>s.tabIds.includes(tab.id))?.id;
  // Never fall back to another store when a source tab was explicitly requested.
  if((sourceTab!==null||tab.incognito)&&storeId===undefined)throw Error('Cookie store unavailable');
  return {tabId:tab.id,windowId:tab.windowId,storeId,url:tab.url||'',incognito:tab.incognito===true,container:storeId?.startsWith('firefox-container-')===true};
 }
 function showContext(context){
  const detected=C.providerFromUrl(context.url),site=detected?new URL(context.url).hostname:'tab đã chọn';
  $('context').textContent=(context.container?'Container của ':context.incognito?'Phiên riêng tư của ':'Hồ sơ hiện tại · ')+site+'.';
 }
 $('provider').onchange=()=>{clear();status('Bấm Lấy cookie để đọc phiên '+C.provider($('provider').value).label+'.');};
 $('clear').onclick=()=>{clear();status('Đã xóa JSON khỏi cửa sổ addon. Cookie trong trình duyệt được giữ nguyên.');};
 $('open-site').onclick=()=>{void (async()=>{const context=await currentContext();await call(api.tabs,'create',{windowId:context.windowId,url:C.provider($('provider').value).url,...(firefox&&context.storeId?{cookieStoreId:context.storeId}:{})});})().catch(()=>status('Chưa mở được trang. Mở trang đăng nhập thủ công rồi mở lại addon.','error'));};
 $('expand').onclick=async()=>{
  try{const context=await currentContext();await call(api.tabs,'create',{windowId:context.windowId,url:api.runtime.getURL('popup.html')+'?view=tab&sourceTab='+context.tabId,...(firefox&&context.storeId?{cookieStoreId:context.storeId}:{})});}
  catch{status('Chưa mở được tab rộng. Mở lại addon ngay trên tab Muse.','error');}
 };
 $('preview').ontoggle=()=>{$('json').value=$('preview').open&&snapshot?snapshot.json:'';};
 $('read').onclick=async()=>{
  if(busy)return;clear();busy=true;refresh();status('Đang đọc cookie trong phiên hiện tại…');let diagnostic='';
  try{
   const context=await currentContext();showContext(context);const p=C.provider($('provider').value),details={domain:p.domain,...(context.storeId!==undefined?{storeId:context.storeId}:{}),...(firefox?{firstPartyDomain:null}:{})};
   const raw=await call(api.cookies,'getAll',details);diagnostic=C.diagnostics($('provider').value,raw,{storeId:context.storeId});
   const result=C.exportCookies($('provider').value,raw,{storeId:context.storeId});
   snapshot={...result,provider:$('provider').value};$('result-title').textContent=result.cookies.length+' cookie '+p.label+' · Đúng định dạng nhập';
   const items=result.cookies.map(c=>{const item=document.createElement('li'),name=document.createElement('code'),expiry=document.createElement('span');name.textContent=c.name;expiry.textContent=c.expires===-1?'Cookie phiên':new Date(c.expires*1000).toLocaleDateString('vi-VN');item.append(name,expiry);return item;});$('cookie-list').replaceChildren(...items);$('result').hidden=false;$('empty-result').hidden=true;
   status('Đã lấy cookie '+p.label+'. Tool sẽ xác minh đăng nhập sau khi bạn nhập JSON.'+(result.skipped?' Đã bỏ qua cookie hết hạn/phân vùng.':'')+(result.capped?' Hạn lưu đã giới hạn để tương thích.':''),'ok');
   $('diagnostics').hidden=false;$('diagnostics').open=false;$('diagnostic-text').textContent=diagnostic;
  }catch(e){clear();status(e instanceof C.ExportError?e.message:'Không đọc được cookie của tab gốc. Giữ tab Muse đang đăng nhập, cấp quyền truy cập website cho addon rồi mở lại.','error');if(diagnostic){$('diagnostics').hidden=false;$('diagnostics').open=true;$('diagnostic-text').textContent=diagnostic;}}
  finally{busy=false;refresh();}
 };
 $('copy').onclick=async()=>{if(busy||!snapshot)return;busy=true;refresh();try{await navigator.clipboard.writeText(snapshot.json);status('Đã sao chép JSON. Trong Multi AI Studio: Tài khoản → chọn nhà cung cấp → đăng nhập bằng Cookie.','ok');}catch{status('Chưa sao chép được. Mở Xem JSON để sao chép thủ công, hoặc bấm Lưu file JSON.','error');}finally{busy=false;refresh();}};
 $('save').onclick=async()=>{
  if(busy||!snapshot)return;busy=true;refresh();let url;
  try{url=URL.createObjectURL(new Blob([snapshot.json+'\n'],{type:'application/json'}));await call(api.downloads,'download',{url,filename:C.fileName(snapshot.provider,$('account-label').value),saveAs:true,conflictAction:'uniquify'});status('Đã gửi file JSON tới hộp thoại lưu của trình duyệt. Chọn nơi lưu rồi nhập cookie vào Multi AI Studio.','ok');const savedUrl=url;setTimeout(()=>URL.revokeObjectURL(savedUrl),60000);url=null;}
  catch{status('Chưa lưu được file hoặc bạn đã hủy lưu. Bạn có thể dùng Sao chép JSON.','error');}
  finally{if(url)URL.revokeObjectURL(url);busy=false;refresh();}
 };
 window.addEventListener('pagehide',()=>{snapshot=null;$('json').value='';});
 busy=true;refresh();
 try{const context=await currentContext(),detected=C.providerFromUrl(context.url);if(detected)$('provider').value=detected;showContext(context);}
 catch{status('Chưa xác định được phiên. Mở lại addon trên tab Muse đã đăng nhập.','error');}
 busy=false;refresh();
})();
