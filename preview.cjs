const fs=require('fs'),os=require('os'),path=require('path')
const page=fs.readFileSync('index.html','utf8').replace('</html>',`<script>
state.names=['Sarah','David','James','Louise']
state.active=true
state.hands=Array.from({length:8},(_,i)=>score(i%2,1-i%2,3))
state.hands.push(score(1,0,5),score(2,-1,5),score(3,1,8),score(0,2,10))
home()
if(location.hash==='#win')record(0,2,10)
if(location.hash==='#new'){state.active=false;home()}
</script></html>`)
fs.writeFileSync('sample.html',page)
try{
for(const view of ['board','new','win']){
fs.writeFileSync('frame.html','<style>body{margin:0}iframe{border:none}</style><iframe width=390 height=844 src="sample.html#'+view+'"></iframe>')
require('child_process').execFileSync('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless','--no-first-run','--disable-background-networking','--user-data-dir='+fs.mkdtempSync(path.join(os.tmpdir(),'mj-')),'--window-size=390,844','--screenshot='+path.resolve(view+'.png'),require('url').pathToFileURL(path.resolve('frame.html')).href+'#'+view],{timeout:15000})
}
}finally{fs.unlinkSync('sample.html');fs.unlinkSync('frame.html')}
