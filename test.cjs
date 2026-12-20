const {score,totals,settle}=require('./game')
const assert=require('node:assert/strict')
for(let w=0;w<4;w++)for(let p=-1;p<4;p++)for(let b=2;b<=10;b++){
 if(w===p||b===2&&p!==-1){assert.throws(()=>score(w,p,b));continue}
 const h=score(w,p,b)
 const c=[8,12,16,24,32,48,64,96][Math.min(b+(p===-1),10)-3]
 assert.equal(h.gain,p===-1?c*1.5:c)
 const a=totals([h])
 assert.equal(a.reduce((x,y)=>x+y),0)
 for(const t of settle(a)){a[t.from]+=t.amount;a[t.to]-=t.amount}
 assert.deepEqual(a,[0,0,0,0])
}
console.log('Scoring passed')
if(!process.argv.includes('--browser'))process.exit()
const html=`<!doctype html><meta charset=utf-8><iframe width="${Number(process.argv[3])||375}" height="${Number(process.argv[4])||812}" src="/index.html"></iframe><script>
const frame=document.querySelector('iframe')
frame.onload=()=>{
try{
const win=frame.contentWindow,d=win.document,q=s=>d.querySelector(s)
function check(x){if(!x)throw Error(d.body.innerText)}
function click(label){const el=[...d.querySelectorAll('button')].find(b=>b.textContent.includes(label));check(el);el.click()}
function fits(){check(d.documentElement.scrollWidth<=win.innerWidth && d.documentElement.scrollHeight<=win.innerHeight+1)}
if(!q('input')){
check(q('strong').textContent==='+12')
check(d.documentElement.lang==='zh-Hant');click('紀錄');check(d.body.innerText.includes('雞糊'));win.home();click('結束牌局');check(d.body.innerText.includes('結算'));win.settings();q('td input').value='16';click('Eng');check(q('td input').value==='16');win.home();click('History');check(d.body.innerText.includes('Self draw'));win.home()
click('End game');check(d.body.innerText.includes('Settlement'));win.home()
win.confirm=()=>true;win.undo();check(q('strong').textContent==='0')
document.body.append('SUCCESS');return
}
fits()
d.querySelectorAll('input').forEach((el,i)=>{el.value=['Sarah','David','James','Louise'][i];el.dispatchEvent(new Event('input'))})
check(d.documentElement.lang==='zh-Hant');check(q('.languages').textContent==='中Eng');click('Eng');click('中');check(q('input').value==='Sarah');fits();click('開始牌局');fits();click('Eng');fits();click('Sarah');click('James');click('10');fits();click('中');fits();click('繼續');fits();click('Eng');fits();click('Confirm')
check(q('strong').textContent==='+96')
win.confirm=()=>true;win.undo()
click('Sarah');click('Self draw');check([...d.querySelectorAll('.grid:last-of-type button')].length===8);click('🐥');check(d.body.innerText.includes('4 each'));fits();click('Proceed');click('Confirm')
click('中');frame.src='/index.html'
}catch(e){document.body.append('FAIL '+e.stack+' '+e.message)}
}
</script>`
const http=require('http'),fs=require('fs')
const server=http.createServer((req,res)=>{
 if(req.url==='/test')return res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html)
 const file=req.url==='/'?'index.html':req.url.slice(1)
 if(!['app.js','game.js','index.html','sw.js','manifest.webmanifest','icon.png','dragon.png','felt.png','style.css'].includes(file)){res.writeHead(404);return res.end()}
 if(file.endsWith('.css'))res.setHeader('Content-Type','text/css')
 if(file.endsWith('.js'))res.setHeader('Content-Type','text/javascript')
 res.end(fs.readFileSync(file))
})
server.listen(0,'127.0.0.1',()=>{
require('child_process').execFile('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless','--no-first-run','--disable-background-networking','--user-data-dir='+fs.mkdtempSync(require('os').tmpdir()+'/mj-'),'--virtual-time-budget=4000','--dump-dom','http://127.0.0.1:'+server.address().port+'/test'],{timeout:20000},(err,out,stderr)=>{
server.close()
console.log(out.split('</script>').pop(),err?stderr.slice(-400):'')
process.exit(out.split('</script>').pop().includes('SUCCESS</body>')?0:1)
})
})





