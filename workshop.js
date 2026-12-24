'use strict';
(()=>{
 const q=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
 const read=k=>{try{return localStorage.getItem('gy:'+k)||''}catch{return ''}};
 const save=(k,v)=>{try{localStorage.setItem('gy:'+k,v)}catch{alert('ذخیره در مرورگر در دسترس نیست')}};
 const css=document.createElement('style');
 css.textContent='.night{filter:invert(.9) hue-rotate(180deg);background:#eee}.tools{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}.tools>*{font:inherit;padding:5px 12px;border-radius:12px;border:1px solid #85a59e}.tools input{flex:1;min-width:120px}.tools a{background:#fff;text-decoration:none}.memo textarea{width:95%;font:inherit}.memo{margin-bottom:10px}mark{background:#ffe5a7}';
 document.head.append(css);
 const tools=document.createElement('div');tools.className='tools';
 tools.innerHTML='<a href="index.html">گیت‌یار</a><input type="search" placeholder="جست‌وجوی درس یا دستور" aria-label="جست‌وجو"><button>نتیجه بعدی</button><button>روشن / تاریک</button><span aria-live="polite"></span>';
 q('header').after(tools);
 document.documentElement.classList.toggle('night',read('night')==='1');
 tools.children[3].onclick=()=>save('night',+document.documentElement.classList.toggle('night'));
 const input=tools.children[1],label=tools.lastElementChild;
 let found=[],pos=0;
 input.oninput=()=>{
  const text=input.value.trim().toLowerCase();
  found=text?all('article,section>h2').filter(a=>!a.closest("[hidden]")&&a.textContent.toLowerCase().includes(text)):[];
  pos=0;label.textContent=found.length+' نتیجه';
 };
 function jump(){
  if(!found.length)return;
  const item=found[pos];
  if(item.querySelector('details'))item.querySelector('details').open=true;
  item.scrollIntoView({block:'center'});item.animate([{background:'#ffda91'},{background:'transparent'}],1400);
  label.textContent=(pos+1)+' / '+found.length;pos=(pos+1)%found.length
 }
 input.onkeydown=e=>{if(e.key==='Enter')jump()};
 tools.children[2].onclick=jump;
 if(!q('#meter'))return;
 for(const a of all('article')){
  const memo=document.createElement('details');memo.className='memo';
  memo.innerHTML='<summary>یادداشت شخصی</summary><textarea aria-label="یادداشت تمرین"></textarea>';
  const box=memo.lastElementChild;box.value=read(a.id);box.oninput=()=>save(a.id,box.value);a.append(memo)
 }
 const exportBtn=document.createElement('button');exportBtn.textContent='ذخیره پیشرفت';tools.append(exportBtn);
 exportBtn.onclick=()=>{
  const rows=all('article').map(a=>[a.querySelector('input').checked,a.querySelector('textarea').value]);
  const link=document.createElement('a');link.download='gityar.json';
  link.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,rows,study:Object.fromEntries(Object.keys(localStorage).filter(k=>/^gy:(goal|quiz:\d+|time:[0-9-]+|star:START\.htmlt\d+)$/.test(k)).map(k=>[k,localStorage.getItem(k)]))})],{type:'application/json'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
 };
 const loadBtn=document.createElement('button');loadBtn.textContent='بازیابی';tools.append(loadBtn);
 loadBtn.onclick=()=>{
  const file=document.createElement('input');file.type='file';file.accept='.json';
  file.onchange=async()=>{try{
   const {version,rows,study}=JSON.parse(await file.files[0].text());
   if(version!==1||!Array.isArray(rows)||rows.length!==70||!rows.every(r=>Array.isArray(r)&&typeof r[0]==='boolean'&&typeof r[1]==='string'))throw Error();
   if(!confirm('تیک‌ها و یادداشت‌ها با نسخه پشتیبان جایگزین شوند؟'))return;
   if(study&&typeof study==='object'){
   for(const [k,v] of Object.entries(study)){
    if(/^gy:(goal|quiz:\d+|time:[0-9-]+|star:START\.htmlt\d+)$/.test(k)&&/^\d{1,6}$/.test(v))localStorage.setItem(k,v)
   }}
   all('article').forEach((a,i)=>{const c=a.querySelector('input');c.checked=rows[i][0];c.onchange();a.querySelector('textarea').value=rows[i][1];save(a.id,rows[i][1])});location.reload()
  }catch{alert('فایل پشتیبان معتبر نیست')}};file.click()
 }
})();
