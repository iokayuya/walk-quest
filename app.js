const $=id=>document.getElementById(id), modal=document.querySelector('dialog')
const sample={km:6.3,up:240,down:48}, zero={km:0,up:0,down:0}
const read=k=>JSON.parse(localStorage.getItem('wq:'+k))
const save=(k,v)=>localStorage.setItem('wq:'+k,JSON.stringify(v))
let hash=location.hash
if(hash) history.replaceState(null,'',location.pathname)
let mode='demo'
const data=()=>read(mode)||(mode==='demo'?sample:zero)
const fmt=n=>Number(n.toFixed(3))
const icons={
 flag:'M5 22V3m0 1c5-5 9 5 15 0v10c-6 5-10-5-15 0',
 lock:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 15v2',
 km:'M6 20a2 2 0 1 1 0-4 2 2 0 1 1 0 4 M8 18h9a3 3 0 0 0 0-6H7a3 3 0 0 1 0-6h9 M18 8a2 2 0 1 1 0-4 2 2 0 1 1 0 4',
 up:'M3 17l7-7 4 4 7-8m-7 0h7v7',down:'M3 7l7 7 4-4 7 8m-7 0h7v-7'}
const icon=k=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`
function show(title,html){
 $('detail').innerHTML='<h2>'+title+'</h2>'+html
 if(!modal.open) modal.showModal()
 modal.scrollTop=0
}
function tiles(from,to){
 return route.slice(from,to).map((p,j)=>{
 let i=from+j,locked=i>stage(data())
 return `<button class="tile" data-index="${i}"><span class="scene ${locked?'locked':''}" style="background-position:${p.pos}">${locked?icon('lock'):''}</span>${p.name}</button>`
 }).join('')
}
function render(){
 let d=data(),i=stage(d),next=route[i+1],n=total(d),goal=route.at(-1).at,p=Math.min(100,n/goal*100),demo=mode==='demo'
 $('mode').textContent=(demo?'デモ':'実データ')+'　⌄'
 $('progress').innerHTML=`<div class="numbers"><span><b style="color:#183f37">${fmt(Math.min(n,goal))}</b> / ${fmt(goal)} km</span><em>${Math.floor(p+1e-9)}%</em></div>
 <div class="track"><div style="width:${p}%"></div>${route.map((r,j)=>`<i class="${j<=i?'done':''}" style="left:${100*r.at/goal}%"></i>`).join('')}<i class="done current" style="left:${p}%"></i></div>
 <div class="row ends">五合目<span>富士山頂</span></div><div class="next">${icon('flag')}${next?'次は '+next.name+'<span>あと <b>'+Math.ceil((next.at-n)*1000-1e-8)/1000+'</b> km</span>':'富士山登頂！　全風景を解放'}</div>`
 $('stats').innerHTML=['km','up','down'].map((k,j)=>`<div>${icon(k)} ${['歩行距離','上昇高度','下降高度'][j]}<br><b>${fmt(d[k])}</b> ${j?'m':'km'}</div>`).join('')
 $('actions').innerHTML=demo?'<button class="primary" id="walk">＋　1 km 歩く</button><button class="secondary" id="edit">デモ設定</button>':'<button class="primary" id="sync">'+(d.start?'ショートカット連携':'冒険を開始する')+'</button>'
 $('all').textContent=(i+1)+' / 6　すべて見る ›'
 $('gallery').innerHTML=tiles(Math.min(3,Math.max(0,i-1)),Math.min(3,Math.max(0,i-1))+3)
}
function update(d){
 let prev=stage(data())
 save(mode,d)
 modal.close()
 render()
 if(stage(d)>prev) show(stage(d)===5?'富士山登頂！':'新しい風景を解放','<p>'+route.slice(prev+1,stage(d)+1).map(r=>r.name).join('・')+' に到着しました。</p><div class="album">'+tiles(prev+1,stage(d)+1)+'</div>')
}
function sync(){
 let d=data()
 if(!d.start){d={...zero,start:Date.now()};update(d)}
 show('ショートカット連携',`<p>開始日時　${new Date(d.start).toLocaleString('ja-JP')}<br>開始ID　${d.start}</p><p>ヘルスケアの読み出しはショートカットで許可します。データはこのブラウザ内に保存します。</p><input readonly value="${location.origin+location.pathname}#start=${d.start}&km=KM&up=UP"><button class="primary" id="copy">URLひな形をコピー</button><a href="guide.html">iPhoneでの設定手順を見る ›</a>`)
}
document.onclick=async e=>{
 let b=e.target.closest('button')
 if(!b)return
 try{
 if(b.dataset.index){
 let i=+b.dataset.index,r=route[i]
 if(i>stage(data()))show(r.name,'<p>換算距離 '+fmt(r.at)+' km で風景を解放します。</p>')
 else show(r.name+'　'+r.title,`<div class="scene" style="background-position:${r.pos}"></div>換算距離 ${fmt(r.at)} km ・ イメージ画`)
 }
 switch(b.id){
 case 'all':show('旅の風景','<div class="album">'+tiles(0,6)+'</div>');break
 case 'mode':show('モード切り替え','<p>デモと実データは別々に保存します。</p><button class="primary" id="demo">デモで試す</button><button class="primary" id="real">実データで歩く</button>');break
 case 'demo':case 'real':save('mode',b.id);mode=b.id;modal.close();render();break
 case 'sync':sync();break
 case 'copy':await navigator.clipboard.writeText(modal.querySelector('input').value);b.textContent='コピーしました';break
 case 'walk':update({...data(),km:data().km+1});break
 case 'edit':show('デモ設定','<p>デモ用の累積値を変更します。</p>'+['歩行距離（km）','上昇（階）','下降（階）'].map((t,i)=>`<label>${t}<input type="number" inputmode="decimal" min="0" max="99999" step="any" required value="${[data().km,data().up/3,data().down/3][i]}"></label>`).join('')+'<button id="apply" class="primary">反映する</button><button id="reset">デモを出発地点に戻す</button>');break
 case 'apply':{let inputs=[...modal.querySelectorAll('input')];if(inputs.every(x=>x.reportValidity())){let [km,u,v]=inputs.map(x=>+x.value);update({km,up:u*3,down:v*3})}break}
 case 'reset':update(zero);break
 case 'info':show('換算距離について','<p>歩行距離（km）＋ 上昇（m）÷ 120 ＋ 下降（m）÷ 240。1階は3 mです。冒険の表示は山頂まで、歩行記録はその後も保存します。</p><p>吉田ルートを題材にした仮データです。実測や登山案内には使えません。風景は創作イラストです。</p>'+route.map(r=>r.name+'　'+fmt(r.at)+' km').join('<br>')+'<p><a href="guide.html">連携と保存について ›</a></p>');break
 }
 }catch(err){show('操作できませんでした','<p>端末の保存・コピー権限を確認してください。</p>')}
}
function init(){
 try{
 mode=read('mode')||'demo'
 if(hash){
 let d=receive(read('real'),hash)
 mode='real';save('mode',mode);update(d)
 if(!modal.open)show('累積値を確認しました','<p>換算距離 '+fmt(total(d))+' km。同じ記録は重複しません。</p>')
 }
 render()
 }catch(err){show('取り込みできません','<p></p>');$('detail').querySelector('p').textContent=err.message;render()}
}
init()
window.onhashchange=()=>{hash=location.hash;history.replaceState(null,'',location.pathname);init()}
window.onstorage=()=>{modal.close();render()}
