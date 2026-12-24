"""Run local browser assertions in a disposable copy using Chrome."""
import subprocess, shutil, tempfile, pathlib, os
root=pathlib.Path(__file__).parent.resolve()
chrome=os.getenv('CHROME') or shutil.which('google-chrome') or shutil.which('chromium') or r'C:\Program Files\Google\Chrome\Application\chrome.exe'
tests={
'index':"""
const runCmd=c=>{document.querySelector('input').value=c;document.querySelector('form').requestSubmit()}
for(const cmd of ['edit B','git add index.html','edit C','git commit -m "demo"']) runCmd(cmd)
check(document.querySelector('#state').textContent.includes('C / B / B'),document.querySelector('#state').textContent+document.querySelector('#reply').textContent)
document.querySelector('form').reset()
for(const cmd of document.querySelector('details pre').textContent.trim().split('\\n'))runCmd(cmd)
check(document.querySelector('#graph').textContent.includes('resolve'),'merge')
document.querySelector('#yes').click()
check(document.querySelector('#advice').textContent.includes('stash'),'rescue')
""",
'START':"""
check(document.querySelectorAll('.exam').length===15,'exams')
check(document.querySelectorAll('.memo').length===70,'notes')
document.querySelector('article input').click()
check(document.querySelector('#stats').textContent.includes('10 XP'),'xp')
document.querySelector('.star').click()
document.querySelector('.filters button').click()
check(document.querySelectorAll('article:not([hidden])').length===1,'bookmark')
document.querySelector('.filters button').click()
for(const select of document.querySelectorAll('.exam select'))select.selectedIndex=1
document.querySelector('.exam button').click()
check(document.querySelector('.exam output').textContent.length>0,'grading')
""",
'LESSONS':"""
check(document.querySelectorAll('.keyword').length>0,'syntax')
const levels=document.querySelector('.filters select')
levels.selectedIndex=3;levels.onchange()
check(document.querySelectorAll('section:not([hidden])').length===5,'levels')
check(document.querySelectorAll('.copyBox button').length>300,'copy')
"""}
with tempfile.TemporaryDirectory() as tmp:
 path=pathlib.Path(tmp)
 for f in [*root.glob('*.js'),root/'theme.css',root/'type.css',*root.glob('*.ttf'),root/'brand.svg']:shutil.copy(f,path)
 for name,code in tests.items():
  html=(root/(name+'.html')).read_text('utf-8-sig')
  script="""<script>(()=>{function check(ok,msg){if(!ok)throw Error(msg)}
  try{"""+code+"""document.title='GY-PASS'}catch(e){document.title='FAIL '+e.message}})()</script>"""
  dest=path/(name+'.html')
  dest.write_text(html.replace('</html>',script+'</html>'),encoding='utf8')
  result=subprocess.run([chrome,'--headless','--disable-gpu','--no-first-run','--window-size=420,850','--user-data-dir='+str(path/'profile'),'--dump-dom',dest.as_uri()],capture_output=True,timeout=45,check=True)
  title=result.stdout.decode('utf8').split('<title>')[1].split('</title>')[0]
  print(name,title)
  assert title=='GY-PASS'


