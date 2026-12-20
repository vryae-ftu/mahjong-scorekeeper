const preset=[8,12,16,24,32,48,64,96]
function score(w,p,base,rules=preset){
  const self=p===-1
  const fan=Math.min(10,base+Number(self))
  if(![0,1,2,3].includes(w)||![0,1,2,3,-1].includes(p)||p===w||
    !Number.isInteger(base)||fan<3||base>10) throw Error('Invalid hand')
  const cost=rules[fan-3]/(self?2:1)
  const gain=cost*(self?3:1)
  const delta=[0,1,2,3].map(i=>i===w?gain:self||i===p?-cost:0)
  return {w,p,base,fan,cost,gain,delta}
}
function totals(hands){
  return hands.reduce((a,h)=>a.map((x,i)=>x+h.delta[i]),[0,0,0,0])
}
function settle(scores){
  const a=scores.slice(), result=[]
  while(Math.min(...a)<0){
    const from=a.indexOf(Math.min(...a))
    let to=a.indexOf(-a[from])
    if(to<0) to=a.indexOf(Math.max(...a))
    const amount=Math.min(-a[from],a[to])
    if(amount<=0) throw Error('Unbalanced scores')
    result.push({from,to,amount})
    a[from]+=amount
    a[to]-=amount
  }
  return result
}
if(typeof module!=='undefined') module.exports={score,totals,settle}
