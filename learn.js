(()=>{
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const get=k=>{try{return localStorage.getItem('gy:'+k)}catch{return null}}
const set=(k,v)=>{try{localStorage.setItem('gy:'+k,v)}catch{}}
function button(parent,label,fn){
 const b=document.createElement('button');b.textContent=label;b.onclick=fn;parent.append(b);return b
}
const bar=document.createElement('div')
bar.className='filters'
bar.innerHTML='<select aria-label="سطح"><option value="">همه سطح‌ها</option><option>مقدماتی</option><option>متوسط</option><option>پیشرفته</option></select>'
$('.tools').after(bar)
let starred=false
const sections=all('section'),items=all('article')
const saved=a=>get('star:'+location.pathname.split('/').pop()+a.id)==='1'
function filter(){
 sections.forEach((s,j)=>{
 const level=j<5?'مقدماتی':j<10?'متوسط':'پیشرفته'
 const matches=!bar.firstChild.value||bar.firstChild.value===level
 for(const a of s.querySelectorAll('article'))a.hidden=starred&&!saved(a)
 s.hidden=!matches||(starred&&!s.querySelector('article:not([hidden])'))
 })
 bar.lastChild.textContent=sections.filter(s=>!s.hidden).length+' جلسه'
 $('.tools input').dispatchEvent(new Event('input'))
}
bar.firstChild.onchange=filter
button(bar,'☆ فقط نشان‌ها',e=>{starred=!starred;e.target.textContent=starred?'★ نمایش همه':'☆ فقط نشان‌ها';filter()})
bar.append(document.createElement('span'))
items.forEach((a,i)=>{
 if(!a.id)a.id='ref'+i
 const b=button(a,saved(a)?'★ نشان‌دار':'☆ نشان',()=>{
  set('star:'+location.pathname.split('/').pop()+a.id,saved(a)?0:1)
  b.textContent=saved(a)?'★ نشان‌دار':'☆ نشان';filter()
 })
 b.className='star'
})
function clearFilters(){bar.firstChild.value='';starred=false;bar.children[1].textContent='☆ فقط نشان‌ها';filter()}
all('#top a,#go').forEach(l=>l.addEventListener('click',clearFilters,true))
window.addEventListener('hashchange',()=>{clearFilters();document.getElementById(location.hash.slice(1))?.scrollIntoView()})
for(const el of all('pre,code')){
 const parts=el.textContent.split(/(#[a-f0-9]{6}\b|--?[a-z][\w-]*|\b(?:git|commit|add|push|pull|fetch|switch|status|merge|restore|rebase|diff|log|config|init|clone|branch|stash|remote|reset|revert|Get-Content|Set-Content)\b|"[^"\n]*")/gi)
 el.replaceChildren(...parts.map((p,i)=>{
 if(i%2===0)return p
 const span=document.createElement('span');span.textContent=p;span.className=p.startsWith('-')?'flag':'keyword';return span
 }))
}
filter()
if(!$('#meter'))return
const bank=[
['کدام دستور مخزن می‌سازد؟','git init','git clone --help','کدام فایل قانون نادیده‌گیری دارد؟','.gitignore','.git/config'],
['کدام دستور استیج را با HEAD مقایسه می‌کند؟','git diff --staged','git diff','بعد از add و ویرایش دوم، commit معمولی کدام را ثبت می‌کند؟','نسخه آماده','آخرین ذخیره'],
['ساخت و ورود هم‌زمان؟','git switch -c cart','git branch cart','ذخیره موقت همراه فایل جدید؟','git stash -u','git stash list'],
['لغو ادغام؟','git merge --abort','git merge --continue','بعد از حل تعارض index.html؟','git add index.html','git pull'],
['خنثی کردن کامیت مشترک عادی؟','git revert HEAD','git reset --hard','اصلاح پیام آخرین کامیت محلی؟','git commit --amend','git status'],
['دریافت بدون ادغام؟','git fetch','git pull','origin چیست؟','نام ریموت','شاخه اصلی'],
['بررسی وصله بدون اعمال؟','git apply --check a.patch','git apply a.patch','برعکس کردن اثر وصله؟','git apply -R a.patch','git diff'],
['تاریخچه پیش از تغییر نام؟','git log --follow -- a.txt','git status','حفظ استیج هنگام عقب بردن شاخه؟','git reset --soft HEAD~1','git reset --mixed HEAD~1'],
['مقصد git merge cart کجاست؟','شاخه فعال','همیشه cart','بازپخش روی main؟','git rebase main','git branch main'],
['پس از حل و add در بازچینی؟','git rebase --continue','git merge --abort','لغو بازچینی؟','git rebase --abort','git rebase --skip'],
['دیدن آدرس ریموت‌ها؟','git remote -v','git branch','تعیین بالادست هنگام ارسال؟','git push -u origin main','git fetch origin'],
['مقصد PR؟','base','compare','به‌روزرسانی PR باز؟','ارسال به همان شاخه مبدأ','ساخت PR جدید'],
['ترکیب کامیت‌ها در مقصد؟','Squash and merge','Create a merge commit','اعلام ایراد مانع پذیرش؟','Request changes','Approve'],
['نسخه روی حساب شخصی از مخزن دیگر؟','Fork','Clone','نسخه محلی فورک؟','Clone','Fetch فقط'],
['پیگیری نیاز کاربر؟','Issue','Artifact','بسته خروجی اجرای خودکار؟','Artifact','Branch']
]
const dash=document.createElement('details');dash.open=!location.hash;dash.id='dashboard'
dash.innerHTML='<summary>داشبورد یادگیری</summary><div id="stats"></div><label>هدف روزانه به دقیقه <input type="number" min="1" max="480" style="width:68px"></label><p>۲۸ روز اخیر · از راست به چپ</p><div id="calendar"></div><div id="badges"></div><div id="review"></div>'
bar.after(dash)
const goal=dash.querySelector('input');goal.value=get('goal')||20
goal.onchange=()=>{goal.value=Math.min(480,Math.max(1,Math.floor(+goal.value)));set('goal',goal.value);paint()}
const day=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')
let last=Date.now()
for(const event of ['keydown','pointerdown','scroll'])window.addEventListener(event,()=>last=Date.now(),true)
setInterval(()=>{
 if(document.hidden||Date.now()-last>90000)return
 const k='time:'+day(new Date());set(k,+get(k)+1);paint()
},1000)
const scores=i=>get('quiz:'+i)
function paint(){
 const dates=Array.from({length:28},(_,i)=>{const d=new Date();d.setDate(d.getDate()-i);return day(d)})
 const secs=dates.map(k=>+get('time:'+k))
 const done=items.filter(a=>a.querySelector('input').checked).length
 const attempted=bank.map((_,i)=>scores(i)).filter(x=>x!==null)
 const points=attempted.reduce((a,b)=>a+Number(b),0)
 $('#stats').textContent='امروز '+Math.floor(secs[0]/60)+' دقیقه و '+secs[0]%60+' ثانیه از '+goal.value+' دقیقه · ۲۸ روز '+Math.floor(secs.reduce((a,b)=>a+b)/60)+' دقیقه · '+(done*10+points*5)+' XP'
 if($('#calendar').dataset.key!==secs.map(x=>Math.ceil(x/60)).join()+goal.value){
 $('#calendar').dataset.key=secs.map(x=>Math.ceil(x/60)).join()+goal.value
 $('#calendar').replaceChildren(...secs.map((x,i)=>{const v=document.createElement('i');v.title=dates[i]+' · '+Math.floor(x/60)+' دقیقه';v.style.background=x>=goal.value*60?'#096454':x?'#67b69d':'#dae5e0';return v}))
 }
 $('#badges').textContent=[done?'◆ اولین تمرین':'',done>=35?'◆ نیمه راه':'',done===70?'◆ پایان کارگاه':'',points===30?'◆ استاد آزمون':'',secs[0]>=goal.value*60?'◆ هدف امروز':''].join(' ')
}
function report(){
 const review=$('#review');review.textContent='مرور پیشنهادی بر اساس آخرین آزمون‌ها · '
 const order=bank.map((_,i)=>i).sort((a,b)=>(scores(a)??1.5)-(scores(b)??1.5))
 for(const i of order){
 const a=document.createElement('a');a.textContent=(i+1)+' · '+(scores(i)===null?'جدید':scores(i)+'/2')
 a.href='#exam'+i;a.title=sections[i].querySelector('h2').textContent;a.onclick=()=>{clearFilters();$('#exam'+i).open=true};review.append(a)
 }
 paint()
}
bank.forEach((questions,i)=>{
 const exam=document.createElement('details');exam.className='exam';exam.id='exam'+i
 exam.innerHTML='<summary>آزمون جلسه '+(i+1)+'</summary>'
 sections[i].append(exam)
 for(const j of [0,3]){
 const label=document.createElement('label');label.textContent=questions[j]
 const select=document.createElement('select')
 select.add(new Option('انتخاب کن',''))
 const pair=questions.slice(j+1,j+3);if(Math.random()<.5)pair.reverse()
 pair.forEach(v=>select.add(new Option(v,v)));label.append(select);exam.append(label)
 }
 const out=document.createElement('output')
 button(exam,'بررسی و ثبت',()=>{
 const answers=[...exam.querySelectorAll('select')].map(s=>s.value)
 if(answers.includes('')){out.textContent='هر دو پاسخ را انتخاب کن';return}
 const errors=answers.flatMap((v,j)=>v===questions[3*j+1]?[]:[questions[3*j]+' '+questions[3*j+1]])
 set('quiz:'+i,2-errors.length);report()
 out.textContent=errors.length?'مرور کن • '+errors.join(' | '):'هر دو پاسخ درست است.'
 if(errors.length){const a=document.createElement('a');a.href='LESSONS.html#s'+(i+1);a.textContent='  ← مرور درس';out.append(a)}
 });exam.append(out)
})
document.addEventListener('change',paint)
report()
})()
