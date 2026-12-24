(()=>{
const el=s=>document.querySelector(s)
const input=el('form input'),out=el('#reply'),state=el('#state')
let commits,refs,branch,tree,index,merging,history,cursor
const head=()=>refs.get(branch)
const files=['index.html','style.css','cart.php']
const clean=()=>files.every(f=>tree[f]===head().data[f]&&index[f]===tree[f])
function init(){
 tree={'index.html':'A','style.css':'blue','cart.php':'empty'}
 index={...tree};commits=[{id:0,data:{...tree},msg:'initial',parents:[]}]
 branch='main';refs=new Map([[branch,commits[0]]]);history=[];cursor=0;merging=null;render('')
}
function render(message){
 state.textContent='branch: '+branch+'\nfile           disk / stage / HEAD\n'+files.map(f=>f.padEnd(15)+[tree[f],index[f],head().data[f]].join(' / ')).join('\n')
 el('#graph').textContent=commits.slice().reverse().map(c=>{
 const labels=[...refs].filter(([,v])=>v===c).map(([b])=>b===branch?'HEAD → '+b:b)
 return '● '+c.id+' '+c.msg+'  '+labels.join(', ')+(c.parents.length?'\n└── '+c.parents.map(p=>'← ● '+p.id).join('   ╱   '):'')
 }).join('\n')
 out.textContent=message
}
function commit(msg,parents=[head()]){
 const c={msg,parents,id:commits.length,data:{...index}}
 commits.push(c);refs.set(branch,c);return 'ثبت شد • '+c.id
}
function ancestors(c){
 const set=new Set(),pending=[c]
 while(pending.length){const v=pending.pop();if(!set.has(v)){set.add(v);pending.push(...v.parents)}}
 return set
}
function run(c){
 const [,op,arg,name]=c.split(/\s+/)
 if(c.startsWith('edit ')){
 const f=name?arg:files[0],value=name?c.slice(6+f.length):arg
 if(!files.includes(f)||!value)return 'edit index.html B'
 tree[f]=value;return 'فایل ویرایش شد'
 }
 if(!c.startsWith('git '))return 'از نمونه‌های راهنما استفاده کن'
 if(op==='status')return files.map(f=>[f,index[f]!==head().data[f]?'staged':'',tree[f]!==index[f]?'modified':''].join(' ')).join('\n')
 if(op==='add'&&(files.includes(arg)||arg==='.')){
 for(const f of files)if(arg==='.'||arg===f){index[f]=tree[f];if(tree[f]!=='CONFLICT')merging?.pending.delete(f)}
 return 'آماده ثبت'
 }
 if(op==='merge'&&arg==='--abort'&&merging){index={...head().data};tree={...index};merging=null;return 'ادغام لغو شد'}
 if(op==='commit'&&/^git commit -m ".+"$/.test(c)){
 if(merging?.pending.size)return 'ابتدا edit و add کن'
 if(!merging&&files.every(f=>index[f]===head().data[f]))return 'استیج تغییر نکرده'
 const msg=commit(c.slice(15,-1),merging?[head(),merging.other]:[head()]);merging=null;return msg
 }
 if(merging)return 'تداخل را حل کن یا git merge --abort بزن'
 if(op==='restore'&&arg==='--staged'&&files.includes(name)){index[name]=head().data[name];return 'از استیج خارج شد'}
 if(op==='log')return 'نمودار زیر را ببین'
 if(op==='branch'&&!arg)return [...refs.keys()].join(' / ')
 if(!clean())return 'قبل از تغییر شاخه یا ادغام، تغییرات را ثبت کن'
 if(op==='switch'||op==='branch'){
 const dest=arg==='-c'?name:arg
 if(!dest||!/^\w[\w/-]*$/.test(dest))return 'نام شاخه نامعتبر است'
 if(arg==='-c'||op==='branch'){
 if(refs.has(dest))return 'شاخه موجود است'
 refs.set(dest,head());if(op==='branch')return 'شاخه ساخته شد'
 }
 if(!refs.has(dest))return 'شاخه پیدا نشد'
 branch=dest;index={...head().data};tree={...index};return branch
 }
 if(op==='merge'&&refs.has(arg)){
 const other=refs.get(arg),ours=ancestors(head()),theirs=ancestors(other)
 if(ours.has(other))return 'به‌روز است'
 if(theirs.has(head())){refs.set(branch,other);tree={...other.data};index={...tree};return 'Fast-forward'}
 const base=commits.slice().reverse().find(x=>ours.has(x)&&theirs.has(x))
 const pending=new Set()
 for(const f of files){
 if(index[f]===base.data[f])tree[f]=index[f]=other.data[f]
 else if(other.data[f]!==base.data[f]&&index[f]!==other.data[f]){tree[f]='CONFLICT';pending.add(f)}
 }
 if(pending.size){merging={other,pending};return 'تداخل در '+[...pending].join(', ')+' • با edit و add و commit حل کن'}
 return commit('merge '+arg,[head(),other])
 }
 return 'این دستور یا شاخه در شبیه‌ساز موجود نیست'
}
el('form').onsubmit=e=>{e.preventDefault();const c=input.value.trim();if(!c)return;history.push(c);cursor=history.length;render(run(c));input.value='';input.focus()}
el('form').onreset=init
input.onkeydown=e=>{
 if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();cursor=Math.min(history.length,Math.max(0,cursor+(e.key==='ArrowUp'?-1:1)));input.value=history[cursor]||''}
 if(e.key==='Tab'&&!e.shiftKey&&input.value){
 const options=['git status','git log','git branch','git switch -c ','git commit -m "demo"','git merge --abort',...files.flatMap(f=>['git add '+f,'git restore --staged '+f,'edit '+f+' ']),...[...refs.keys()].flatMap(b=>['git switch '+b,'git merge '+b])]
 const match=options.filter(c=>c.startsWith(input.value)&&c!==input.value)
 if(match.length){e.preventDefault();input.value=match[0];out.textContent=match.join(' • ')}
 }
}
init()
const paths={
 'فایل تغییر کرده':['آیا تغییر را برای بعد می‌خواهی؟','git stash push -u • سپس git stash list را ببین','ابتدا git diff را بخوان. فقط اگر تغییر فایل بی‌ارزش است git restore -- FILE آن را از استیج جایگزین می‌کند.'],
 'اشتباه در استیج':['آیا هنوز تغییر روی دیسک را لازم داری؟','git restore --staged FILE تغییر دیسک را نگه می‌دارد.','اول git restore --staged FILE و بررسی git diff. فقط اگر مطمئنی git restore -- FILE ویرایش دیسک را حذف می‌کند.'],
 'کامیت اشتباه':['آیا نسخه منتشر شده یا دیگران دریافتش کرده‌اند؟','برای کامیت عادی از git revert ID روی شاخه تازه و بازبینی تیم استفاده کن.','اگر آخرین کامیت محلی است و والد دارد، git reset --soft HEAD~1 تغییر را در استیج نگه می‌دارد.'],
 'تداخل':['آیا git status عبارت rebase را نشان می‌دهد؟','پس از حل و git add از git rebase --continue استفاده کن. برای لغو git rebase --abort','اگر merge در جریان است بعد از حل و git add از git commit استفاده کن. برای لغو git merge --abort'],
 'ارسال رد شد':['آیا پیام non-fast-forward یا fetch first است؟','git fetch origin و git log --graph --all --oneline را بررسی کن. شاخه متناظر را طبق قرارداد تیم ادغام کن و دوباره بفرست.','نشانی git remote -v، دسترسی حساب و قوانین شاخه را بررسی کن.'],
 'شاخه حذف شده':['آیا شناسه کامیت را داری؟','git branch recovered ID سپس تاریخچه را بررسی کن.','git reflog را در همان مخزن محلی ببین. بازیابی همیشه ممکن نیست.']
}
const select=el('#problem')
Object.keys(paths).forEach(t=>select.add(new Option(t,t)))
select.onchange=()=>{el('#question').textContent=paths[select.value][0];el('#advice').textContent=''}
select.onchange()
el('#yes').onclick=()=>el('#advice').textContent=paths[select.value][1]
el('#no').onclick=()=>el('#advice').textContent=paths[select.value][2]
})()
