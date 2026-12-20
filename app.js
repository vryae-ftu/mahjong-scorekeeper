const $=s=>document.querySelector(s)
const seats=['Opposite','Left','Right','You']
const key='mahjong-v1'
let state={names:['','','',''],rules:preset,hands:[],active:false}
let zh=true, redraw=home, warning=null
function t(en,tc){return zh?tc:en}
function handLabel(n){return t('Hand '+n,'第 '+n+' 局')}
function fanLabel(n){return n+t(' fan',' 番')}
function updateLanguage(){
  document.documentElement.lang=t('en','zh-Hant')
  document.title=t('Mahjong · Scorekeeper','麻雀計分')
  if(warning) $('#warning').textContent=t(...warning)
}
function switchLanguage(next){
  if(next===zh)return
  zh=next
  try{localStorage.setItem('mahjong-language',t('en','zh-Hant'))}catch{storageError()}
  const y=scrollY
  updateLanguage()
  redraw()
  scrollTo(0,y)
}
function storageError(){
  warning=['Saving unavailable. Keep this page open.','無法儲存，請保持此頁面開啟。']; updateLanguage()
}
try{zh=localStorage.getItem('mahjong-language')!=='en';state=JSON.parse(localStorage.getItem(key))||state}catch{storageError()}
function save(){
  try{localStorage.setItem(key,JSON.stringify(state))}catch{storageError()}
}
const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const nameOf=i=>safe(state.names[i])
const fmt=x=>'<span class="'+(x>0?'pos':x<0?'neg':'')+'">'+(x>0?'+':x<0?'−':'')+Math.abs(x)+'</span>'
const btn=(label,action,cls='')=>'<button class="'+cls+'" onclick="'+action+'">'+label+'</button>'
const primary=(label,action)=>btn(label,action,'primary')
function icon(path){
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+path+'"/></svg>'
}
const gear=()=>'<button aria-label="'+t('Settings','設定')+'" onclick="settings()">'+icon('M10 2h4l.6 2.6 2 .9 2.5-1.3 2.1 3.4-2 2 .3 2.4 2.3 1.7-1.5 3.7-2.9-.5-1.7 1.6-.3 2.9-4 .6-1.2-2.6-2.1-.8-2.5 1.1-2.4-3.3 1.8-2.1-.3-2.4L2 10.6l1.3-4 2.9.2 2-1.6Z M15.6 12a3.6 3.6 0 1 0-7.2 0 3.6 3.6 0 1 0 7.2 0')+'</button>'
function show(title,body,back='home()',right='<span style="width:44px"></span>'){
  $('main').innerHTML='<article><i></i><i></i><i></i><i></i><div class="languages"><button lang=zh-Hant aria-label="繁體中文" aria-pressed="'+zh+'" onclick="switchLanguage(true)">中</button><button lang=en aria-label="English" aria-pressed="'+!zh+'" onclick="switchLanguage(false)">Eng</button></div><header>'+
    (back?btn('<span aria-label="'+t('Back','返回')+'">‹</span>',back):'')+'<h1>'+title+'</h1>'+right+'</header>'+body+'</article>'
  scrollTo(0,0)
}
function home(){
  redraw=()=>home()
  const {active,hands,names}=state
  const balances=totals(hands)
  const last=hands.at(-1)
  const tiles=seats.map((seat,i)=>{
    seat=t(seat,['對家','上家','下家','自己'][i])
    const tag=i===3?'<small>'+t('SCOREKEEPER','計分員')+'</small>':''
    return active?btn('<b>'+nameOf(i)+'</b><strong class="'+(Math.abs(balances[i])>=1000?'huge':Math.abs(balances[i])>=100?'long':'')+'">'+fmt(balances[i])+'</strong>'+tag,'record('+i+')','tile'):
      '<label class="tile"><input aria-label="'+seat+'" maxlength="12" placeholder="'+seat+'" value="'+nameOf(i)+'" oninput="state.names['+i+']=this.value">'+tag+'</label>'
  }).join('')
  const grid='<div class="seats">'+tiles+'</div>'
  const message=zh?(last?'上一局 · '+nameOf(last.w)+(last.p<0?' 自摸贏得 ':' 贏了 '+nameOf(last.p)+' ')+last.gain+' 分':'點選贏家記錄本局'):last?'Last hand · '+nameOf(last.w)+' won '+last.gain+(last.p<0?' by self draw':' from '+nameOf(last.p)):'Tap the winner to record a hand'
  show(active?'<img alt="" src="dragon.png">'+t(' Mahjong',' 麻雀')+'':t('New game','新牌局'),grid+(active?
    '<p>'+message+'</p>'+primary(t('+ Record win','＋ 記錄'),'record(0)')+
    '<nav>'+btn(icon('M8 3 3 8l5 5M4 8h10a6 6 0 0 1 0 12H9')+t('Undo','撤銷'),'undo()')+btn(icon('M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l5 3')+t('History','紀錄'),'historyView()')+btn(icon('M3 22 8 3Q11 2 14 4T22 4L19 15Q15 16 12 14T5 14M7 8Q10 7 13 9T20 9M12 4 9 13M17 5 14 14')+t('End game','結束牌局'),'endGame()')+'</nav>':
    '<p>'+t('Tap each seat to enter a name','點選各座位輸入玩家名稱')+'</p><p>'+(custom()?t('Custom rules','自訂規則'):t('Half doubling','半辣制'))+''+t(' · Start at 0',' · 由 0 分開始')+'</p>'+primary(t('Start game','開始牌局'),'startGame()')),
    '',(active?'<span style="margin-left:auto">'+handLabel(hands.length)+'</span>':'')+gear())
}
function startGame(){
  state.names=state.names.map(s=>s.trim())
  if(state.names.includes('')||new Set(state.names.map(s=>s.toLowerCase())).size<4)
    return alert(t('Enter four different player names.','請輸入四個不同的玩家名稱。'))
  state.active=true
  state.hands=[]
  save()
  home()
}
function record(w,p=null,base=null){
  redraw=()=>record(w,p,base)
  const self=p===-1
  if(!self&&base===2) base=null
  const call=(payer,fan)=>'record('+[w,String(payer),String(fan)].join(',')+')'
  const pick=(label,value)=>btn(label,call(value,base),'tile'+(value===p?' chosen':''))
  const fans=[3,4,5,6,7,8,9,10]
  const ready=p!==null&&base!==null
  const hand=ready?score(w,p,base,state.rules):null
  show(t('Record win','記錄'),'<label>'+t('Winner','贏家')+'<select onchange="record(Number(this.value))">'+seats.map((_,i)=>
    '<option value="'+i+'" '+(w===i?'selected':'')+'>'+nameOf(i)+'</option>').join('')+'</select></label>'+
    '<div class=legend>'+t('Win method','食糊方式')+'</div><div class="grid">'+btn(t('Discard','食糊'),call(self?null:p,base),'tile'+(!self?' chosen':''))+pick(t('Self draw','自摸'),-1)+'</div>'+
    (self?'<p>'+t('Include the +1 bonus. 🐥 = 3 fan.','請計入自摸加 1 番。🐥 雞糊為 3 番。')+'</p>':'<div class=legend>'+t('Discarded by','出銃')+'</div><div class="grid" style="--n:3">'+seats.map((_,i)=>i===w?'':pick(nameOf(i),i)).join('')+'</div>')+
    '<div class=legend>'+(self?t('Final fan','總番數'):t('Base fan','番'))+'</div><div class="grid" style="--n:4">'+fans.map(f=>{
      const value=self?f-1:f
      const label=self&&f===3?'<span aria-label="'+t('Chicken','雞糊')+'" style="font-size:23px">🐥</span>':f
      return btn(label,call(p,value),'tile'+(Math.min(base, self?9:10)===value?' chosen':''))
    }).join('')+'</div>'+
    '<p class="push">'+(ready?fanLabel(hand.fan)+' · '+(self?t(hand.cost+' each · ','每人 '+hand.cost+' 分 · '):'')+nameOf(w)+t(' receives ',' 贏得 ')+hand.gain:self?t('Select the final fan','請選擇總番數'):t('Select a payer and base fan','請選擇出銃玩家及番數'))+'</p>'+
    (ready?primary(t('Proceed','繼續'),'review('+[w,p,base]+')'):'<button disabled class="primary">'+t('Proceed','繼續')+'</button>'))
}
function review(w,p,base){
  redraw=()=>review(w,p,base)
  const h=score(w,p,base,state.rules),before=totals(state.hands)
  show(t('Confirm win','確認食糊'),'<p>'+handLabel(state.hands.length+1)+' · '+fanLabel(h.fan)+' · '+(p<0?(h.fan===3?t('🐥 Chicken · Self draw','🐥 雞糊 · 自摸'):t('Self draw','自摸')):t('Discard','食糊'))+'</p>'+
    '<section><h2>'+(p<0?t('Everyone else pays '+h.cost+' each','其餘三家各付 '+h.cost+' 分'):nameOf(p)+t(' pays ',' 俾 ')+nameOf(w)+' '+h.cost)+'</h2>'+nameOf(w)+t(' receives ',' 贏得 ')+h.gain+'</section>'+
    '<section><table><tr><th>'+t('Player','玩家')+'<th>'+t('Before','原分')+'<th>'+t('Change','得失')+'<th>'+t('After','現分')+'</tr>'+before.map((v,i)=>'<tr><td>'+nameOf(i)+'<td>'+fmt(v)+'<td>'+fmt(h.delta[i])+'<td>'+fmt(v+h.delta[i])+'</tr>').join('')+'</table></section><div class="push"></div>'+
    primary(t('Confirm','確認'),'commit('+[w,p,base]+')'),'record('+[w,p,base]+')')
}
function commit(w,p,base){
  state.hands.push(score(w,p,base,state.rules))
  save()
  home()
}
function undo(){
  if(!state.hands.length) return alert(t('No hands recorded yet.','尚未記錄任何牌局。'))
  if(confirm(t('Undo hand '+state.hands.length+'?','撤銷第 '+state.hands.length+' 局？'))){
    state.hands.pop()
    save()
    home()
  }
}
function historyView(){
  redraw=()=>historyView()
  show(t('Hand history','牌局紀錄'),state.hands.length?state.hands.map((h,i)=>
    '<section><div class="row">'+handLabel(i+1)+' '+fmt(h.gain)+'</div>'+nameOf(h.w)+
    (h.p<0?t(' · Self draw<br>',' · 自摸<br>')+(h.fan===3?t('🐥 Chicken · ','🐥 雞糊 · '):h.base+t(' base → ',' 番 → '))+fanLabel(h.fan)+t(' · '+h.cost+' each',' · 每人 '+h.cost+' 分'):t(' won from ',' 食糊，出銃：')+nameOf(h.p)+'<br>'+fanLabel(h.fan))+'</section>').reverse().join('')+primary(t('Undo last hand','撤銷上一局'),'undo()'):t('No hands recorded yet.','尚未記錄任何牌局。'))
}
function endGame(){
  redraw=()=>endGame()
  const a=totals(state.hands)
  show(t('End game','結束牌局'),'<section><h2>'+t('Final scores','最終分數')+'</h2>'+[0,1,2,3].sort((i,j)=>a[j]-a[i]).map(i=>'<p class="row">'+nameOf(i)+fmt(a[i])+'</p>').join('')+
    '</section><section><h2>'+t('Settlement','結算')+'</h2>'+(settle(a).map(t=>'<p class="row">'+nameOf(t.from)+' → '+nameOf(t.to)+' <b>'+t.amount+'</b></p>').join('')||t('All settled','已全部結清'))+'</section><div class="push"></div>'+primary(t('Finish game','完成結算'),'finish()'))
}
function finish(){
  if(confirm(t('Clear the scores and history for a new game?','清除分數及牌局紀錄，開始新牌局？'))){
    state.active=false
    state.hands=[]
    save()
    home()
  }
}
function custom(){return state.rules.some((r,i)=>r!==preset[i])}
function settings(values=state.rules){
  redraw=()=>settings(Array.from(document.querySelectorAll('td input'),el=>el.value))
  show(t('Settings','設定'),'<section><h2>'+t('Scoring table','計分表')+'</h2><table><tr><th>'+t('Fan','番數')+'<th>'+t('Discard','出銃')+'<th>'+t('Self draw each','自摸每家支付')+'</tr>'+
    values.map((v,i)=>'<tr><td>'+(i+3)+'<td><input type=number inputmode=numeric min=2 max=99998 step=2 aria-label="'+fanLabel(i+3)+'" value="'+v+'" oninput="this.parentNode.nextElementSibling.textContent=this.value/2"><td>'+v/2+'</tr>').join('')+
    '</table></section><p>'+t('Self draw adds 1 fan. Changes apply to future hands only.','自摸加 1 番。更改只適用於之後的牌局。')+'</p>'+btn(t('Restore half doubling','還原半辣制'),'settings(preset)')+primary(t('Save rules','儲存規則'),'saveRules()'))
}
function saveRules(){
  const values=Array.from(document.querySelectorAll('td input'),el=>Number(el.value))
  if(values.some(v=>!Number.isInteger(v)||v<2||v>99998||v%2)) return alert(t('Use positive even numbers up to 99998.','請輸入 2 至 99998 之間的正偶數。'))
  state.rules=values
  save()
  home()
}
updateLanguage()
home()
if(location.protocol!=='file:'&&'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{warning=['Offline mode unavailable.','無法使用離線模式。'];updateLanguage()})

