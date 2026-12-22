const total = ({km,up,down}) => km + up/120 + down/240
const route = [
 ['五合目',0,0,0,'森の入口','15% 95%'],
 ['六合目',1.2,168,24,'湖を望む','29% 72%'],
 ['七合目',2.7,432,24,'霞む山並み','75% 48%'],
 ['八合目',4.4,792,48,'雪の稜線','80% 25%'],
 ['九合目',5.8,1152,48,'朝日の空','5% 5%'],
 ['富士山頂',7.2,1536,48,'頂の光','53% 14%']
].map(([name,km,up,down,title,pos])=>({name,km,up,down,title,pos,at:total({km,up,down})}))
const stage = data => route.filter(p=>p.at<=total(data)+1e-10).length-1
function receive(old,hash){
 const q=new URLSearchParams(hash.slice(1))
 if(!old || q.get('start')!==String(old.start)) throw Error('連携画面で冒険の開始IDを確認してください。')
 function read(key){
  let v=q.get(key)
  if(key==='down' && v===null) return old.down/3
  if(q.getAll(key).length!==1 || !/^\d{1,8}(\.\d+)?$/.test(v)) throw Error('距離・階数は半角の正の数または0で指定してください。')
  return Number(v)
 }
 const km=read('km'),up=read('up')*3,down=read('down')*3
 if(km<old.km || up<old.up || down<old.down) throw Error('前回より小さい累積値のため、記録を維持しました。')
 return {...old,km,up,down}
}
