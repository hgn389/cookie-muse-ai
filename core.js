// Shared export rules. Pure functions: never read, write or transmit browser data here.
(function(root){
 'use strict';
 const MUSE_NAMES=['hatch_gw','hatch_native_auth_device','hatch_sess','hatch_vml'];
 const PROVIDERS={muse:{label:'Muse',domain:'muse.ai',url:'https://muse.ai/',domains:['muse.ai','.muse.ai']}};
 class ExportError extends Error {constructor(message){super(message);this.name='ExportError';}}
 const fail=message=>{throw new ExportError(message);};
 function provider(id){return PROVIDERS[id]||fail('Chọn Muse.');}
 function providerFromUrl(value){try{const host=new URL(value).hostname.toLowerCase();return Object.entries(PROVIDERS).find(([,p])=>p.domains.map(d=>d.replace(/^\./,'')).includes(host))?.[0]||'';}catch{return '';}}
 const sameSite=value=>({strict:'Strict',lax:'Lax',none:'None',no_restriction:'None',unspecified:'Lax',Strict:'Strict',Lax:'Lax',None:'None'})[value]||'Lax';
 function exportCookies(id,input,{now=Date.now()/1000,storeId}={}){
  const p=provider(id);if(!Array.isArray(input))fail('Không đọc được danh sách cookie.');
  let skipped=0,capped=0;
  const candidates=input.filter(c=>{
   if(!c||!p.domains.includes(c.domain)||storeId!==undefined&&c.storeId!==storeId)return false;
   if(id==='muse'&&(!MUSE_NAMES.includes(c.name)||c.path!=='/'))return false;
   if(c.partitioned||c.partitionKey||c.firstPartyDomain&&c.firstPartyDomain!==p.domain){skipped++;return false;}
   if(!c.session&&typeof c.expirationDate==='number'&&c.expirationDate<=now){skipped++;return false;}
   return true;
  });
  const unique=new Map();
  for(const c of candidates){
   if(typeof c.name!=='string'||!/^[!#$%&'*+.^_`|~\w-]{1,120}$/.test(c.name)||typeof c.value!=='string'||!c.value||c.value.length>(id==='muse'?8192:16000)||/[\x00-\x20\x7f;]/.test(c.value))fail('Có cookie không đúng định dạng nhập của Multi AI Studio. Đăng nhập lại trang rồi thử lại.');
   if(id==='muse'&&(!/^[\x21\x23-\x2b\x2d-\x3a\x3c-\x5b\x5d-\x7e]+$/.test(c.value)||/DAN_GIA_TRI_/i.test(c.value)))fail('Cookie Muse không đúng định dạng nhập của Multi AI Studio.');
   if(typeof c.path!=='string'||!c.path.startsWith('/')||c.path.length>200||/[\x00-\x20\x7f]/.test(c.path))fail('Có cookie có đường dẫn không hợp lệ.');
   const session=c.session===true||c.expirationDate===undefined;
   if(!session&&(!Number.isFinite(c.expirationDate)||c.expirationDate<=now))fail('Hạn cookie không hợp lệ. Đăng nhập lại rồi xuất lại.');
   let expires=session?-1:c.expirationDate;
   if(expires>now+400*86400-60){expires=now+400*86400-60;capped++;}
   const row={name:c.name,value:c.value,domain:c.domain,path:c.path,secure:true,httpOnly:c.httpOnly===true,sameSite:sameSite(c.sameSite),expires};
   const key=id==='muse'?c.name:JSON.stringify([c.name,c.domain,c.path]);
   const old=unique.get(key);
   if(old&&old.value!==row.value)fail('Có nhiều giá trị cookie trùng tên trong cùng phiên. Đăng xuất rồi đăng nhập lại '+p.label+' và thử lại.');
   if(!old||old.domain.startsWith('.')&&!row.domain.startsWith('.'))unique.set(key,row);
  }
  if(id==='muse'){
   const missing=MUSE_NAMES.filter(name=>!unique.has(name));
   if(missing.length)fail('Chưa đủ cookie Muse: thiếu '+missing.join(', ')+'. Mở Muse, đăng nhập trong đúng hồ sơ trình duyệt rồi thử lại.');
  }
  const cookies=MUSE_NAMES.map(name=>unique.get(name));
  const json=JSON.stringify(cookies,null,2);
  if(new TextEncoder().encode(json).length>65536)fail('Bộ cookie vượt 64 KB, chưa thể nhập vào Multi AI Studio.');
  return {json,cookies,skipped,capped};
 }
 function fileName(id,label='',date=new Date()){
  provider(id);const safe=String(label).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[đĐ]/g,'d').replace(/[^a-zA-Z0-9_-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,48);
  return 'mais-'+id+'-cookies'+(safe?'-'+safe:'')+'-'+date.toISOString().replace(/[:.]/g,'-')+'.json';
 }
 function diagnostics(id,input,{storeId,now=Date.now()/1000}={}){
  const p=provider(id),rows=(Array.isArray(input)?input:[]).filter(c=>c&&p.domains.includes(c.domain)&&(storeId===undefined||c.storeId===storeId));
  const recognized=MUSE_NAMES;
  const names=[...new Set(rows.filter(c=>recognized.includes(c.name)).map(c=>c.name))];
  return p.label+': đọc được '+rows.length+' cookie trong đúng phiên.\nCookie phiên nhận diện: '+(names.join(', ')||'chưa có')+'\nThông tin này chỉ có số lượng và tên cookie, không có giá trị đăng nhập.';
 }
 const api={MUSE_NAMES,PROVIDERS,ExportError,provider,providerFromUrl,exportCookies,fileName,diagnostics};
 if(typeof module==='object'&&module.exports)module.exports=api;else root.CookieExport=api;
})(globalThis);
