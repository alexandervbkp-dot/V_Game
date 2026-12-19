const $=s=>document.querySelector(s),stage=$('#stage'),panel=$('#panel')
const menus=['Карта','Мои питомцы','Пазлы','Раскраски','Свободная игра','Родителям']
const worlds=['Мир лошадок','Королевство единорогов','Остров динозавров']
const pets='Снежинка Карамелька Солнышко Ночка Веснушка Дымка Шоколадка Ванилька Жемчужинка Принцесса Зефирка Облачко Радужка Лаванда Снежок Мятка Искорка Персик Лунтик Аврора Триша Стёпа Боня Анки Пара Диппи Тоша Лучик Спайки Дино'.split(' ')
const titles='Знакомство с цифрами|Накорми лошадок|Цифровая дорожка|Найди одинаковые цифры|Цветочный луг|Воздушные шарики|Десять морковок|Потерянные цифры|Где больше?|Большой праздник лошадок|Волшебные буквы|Поющие буквы|Сад волшебных букв|Волшебные звёздочки|Волшебный лес|Буквенная река|Воздушные острова|Волшебные цветы|Хрустальный замок|Праздник единорогов|Тайна динозавров|Древние джунгли|Загадочная пещера|Буквенный поезд|Большие и маленькие буквы|Первые слоги|Первые слова|Математика|Большая экспедиция|Великое волшебное приключение'.split('|')
const targets='1 4 3 2 5 6 7 8 9 10 А И Ё Я М Д К В Р Е Ч Ш Ь Ю Б МА ДОМ 5 Ж 10'.split(' ')
const defaults={name:'',done:0,voice:85,music:15,fx:40,minutes:15,difficulty:3,time:0,names:{},buddy:-1,mute:false}
let state={...defaults},audio,repeat='',session=0,timer,playing=false,world=0
try{Object.assign(state,JSON.parse(localStorage.getItem('varya-menu-v1')))}catch{}
function save(){try{localStorage.setItem('varya-menu-v1',JSON.stringify(state))}catch{}}
function speak(t){repeat=t;if(!window.speechSynthesis)return;speechSynthesis.cancel();if(state.mute||!state.voice)return
let u=new SpeechSynthesisUtterance(t);u.lang='ru-RU';u.rate=.88;u.volume=state.voice/100;speechSynthesis.speak(u)}
function tone(hz,vol,d=.14){if(!audio||state.mute||!vol)return
let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
o.frequency.value=hz;o.connect(g);g.connect(audio.destination);g.gain.setValueAtTime(vol*.001,t);g.gain.exponentialRampToValueAtTime(.00001,t+d);o.start();o.stop(t+d)}
document.addEventListener('click',()=>{if(!audio&&window.AudioContext)audio=new AudioContext();audio?.resume();tone(660,state.fx)},true)
let note=0
setInterval(()=>{if(!document.hidden)tone([392,494,587,0,523,494,440,0,330,392,494,0,440,392,294,0][note++%16],state.music,1.3)},780)
setInterval(()=>{if(!document.hidden&&playing){state.time++;session++;if(session%5===0)save();if(session>=state.minutes*60){session=0;home();page('Пора отдохнуть',btn('В меню','home()'))}}},1000)
window.addEventListener('pagehide',save)
const icon=i=>'<i class="icon" style="--x:'+i%3*50+'%;--y:'+Math.floor(i/3)*50+'%"></i>'
const btn=(t,f,c='')=>'<button class="'+c+'" onclick="'+f+'">'+t+'</button>'
const row=s=>'<div class="row">'+s+'</div>'
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const petName=i=>esc(state.names[i]||pets[i])
const pic=(name,action,k)=>'characters/animations/smooth/'+name+'-'+action+'-'+k+'.png'
function soundIcon(off){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path fill="currentColor" d="M3 9H7L12 5V19L7 15H3Z"/><path d="'+(off?'M16 9L22 15M22 9L16 15':'M16 8Q20 12 16 16M19 5Q26 12 19 19')+'"/></svg>'}
let workObserver
function leaveWork(){stopLesson();workObserver?.disconnect();workObserver=null;panel.classList.remove('work')}
function home(){
 leaveWork()
 clearInterval(timer);panel.close();playing=false;window.speechSynthesis?.cancel()
 stage.innerHTML='<img class="hero" alt="Варя" src="characters/girl.png" onclick="cheer()"><img class="hero pup" alt="Мальтипу" src="characters/maltipoo.png" onclick="cheer()">'+
 '<nav><h1>Волшебный мир<span>приключений</span></h1>'+btn(state.done?'Продолжить приключение':'Начать приключение','start()','play')+menus.map((m,i)=>btn(icon(i)+m,'openMenu('+i+')','tile')).join('')+'</nav><div class="audio"><button aria-label="Звук" onclick="mute()">'+soundIcon(state.mute)+'</button></div>'
 for(let i=0;i<14;i++)stage.insertAdjacentHTML('beforeend','<i class="spark" style="left:'+(3+i*17%44)+'%;top:'+(20+i*31%74)+'%;animation-delay:-'+i*.43+'s"></i>')
 timer=setInterval(()=>{if(!panel.open&&!document.hidden)cheer(false)},10000)
}
function mute(){state.mute=!state.mute;save();$('.audio button').innerHTML=soundIcon(state.mute);speak('Привет! Давай играть!')}
let cheering=false
function cheer(talk=true){
 if(cheering)return;cheering=true;if(talk)speak('Привет, '+state.name+'! Давай играть!')
 let k=0,images=[...document.querySelectorAll('.hero')],old=images.map(im=>im.src)
 let id=setInterval(()=>{images.forEach((im,i)=>im.src=k===8?old[i]:pic(i?'maltipoo':'girl','joy',k));if(++k>8){clearInterval(id);cheering=false}},165)
}
function page(title,body,back='home()',voice=title){
 leaveWork()
 playing=true;clearInterval(timer)
 panel.innerHTML='<header>'+btn('‹',back)+'<h2>'+title+'</h2><button aria-label="Повторить" onclick="speak(repeat)">'+soundIcon(false)+'</button>'+btn('×','home()')+'</header>'+body
 if(!panel.open)panel.showModal();panel.scrollTop=0;speak(voice)
}
panel.oncancel=e=>{e.preventDefault();home()}
function openMenu(i){[()=>mapPage(Math.min(2,Math.floor(state.done/10))),()=>collection(0),()=>gallery(2),()=>gallery(3),free,gate][i]()}
function start(){if(!state.name)return profile();level(Math.min(29,state.done))}
function profile(){page('Как зовут ребёнка?','<form onsubmit="event.preventDefault();state.name=this.child.value.trim()||\'Варя\';save();start()"><input name="child" maxlength="24" placeholder="Варя" autocomplete="off">'+row('<button class="green">Начать</button>')+'</form>')}
function tabs(w,fn){return row(worlds.map((t,i)=>btn(icon(i+6)+'<br>'+t,fn+'('+i+')',w===i?'green':'')).join(''))}
function mapPage(w){
 world=w;page('Карта приключений',tabs(w,'mapPage')+'<div class="grid">'+titles.slice(w*10,w*10+10).map((t,j)=>{let i=w*10+j;return btn('<b class="big">'+(i+1)+'</b><br>'+t,'level('+i+')',i>state.done?'lock':i===state.done?'green':'')}).join('')+'</div><p id="hint">Открыто питомцев · '+state.done+' / 30</p>')
}
function hint(t){$('#hint').textContent=t;speak(t)}
function level(i){
 if(i>state.done)return hint('Сначала пройди уровень '+(state.done+1))
 if(!state.name)return profile()
 world=Math.floor(i/10)
 if(i===0)return firstLevel()
 const a=targets[i],pool=i===25?['МО','МУ','МИ']:i===26?['КОТ','ЛЕС','САД']:/\d/.test(a)?'123456789'.split(''):[...'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ']
 let choices=pool.filter(x=>x!==a).sort(()=>Math.random()-.5).slice(0,state.difficulty-1);choices.splice(Math.floor(Math.random()*state.difficulty),0,a)
 let q=i===27?'Сколько будет 2 + 3?':'Найди '+a
 page((i+1)+' · '+titles[i],(state.buddy<0?icon(world+6):(state.buddy===0?ponyIcon():icon(Math.floor(state.buddy/10)+6))+petName(state.buddy))+'<p id="hint">'+q+'</p>'+row(choices.map(x=>btn(x,x===a?'win('+i+')':'again(this)','big')).join('')),'mapPage(world)',state.name+', '+q)
}
function again(b){b.disabled=true;b.classList.add('lock');speak('Попробуй ещё раз! '+$('#hint').textContent)}
function win(i){state.done=Math.max(state.done,i+1);save();tone(880,state.fx,.7)
 page('Получилось!', '<div class="big">'+icon(world+6)+'</div><p>'+petName(i)+'</p>'+row(btn('Мои питомцы','collection(world)')+btn(i<29?'Дальше':'В меню',i<29?'level('+(i+1)+')':'home()','green')),'mapPage(world)','Молодец, '+state.name+'! Твой питомец — '+(state.names[i]||pets[i]))}
function collection(w){world=w;page('Мои питомцы · '+state.done+' / 30',tabs(w,'collection')+'<div class="grid">'+pets.slice(w*10,w*10+10).map((p,j)=>{let i=w*10+j;return btn((i===0?ponyIcon():icon(w+6))+petName(i)+'<br>'+(i>=state.done?'Уровень '+(i+1):state.buddy===i?'Со мной':'✓'),'pet('+i+')',i>=state.done?'lock':'')}).join('')+'</div><p id="hint"></p>','home()','Мои питомцы')}
function pet(i){
 if(i>=state.done)return hint('Пройди уровень '+(i+1)+', чтобы открыть питомца')
 page(petName(i),'<div class="big" id="animal">'+(i===0?ponyIcon():icon(world+6))+'</div><p id="hint"></p>'+row((i===0?btn('Пазл','puzzle(3,2)'):'')+btn('Погладить','treat(0)')+btn('Покормить','treat(1)')+btn('Поиграть','balls()')+btn('Взять с собой','state.buddy='+i+';save();collection(world)','green'))+'<input id="petname" maxlength="18" value="'+petName(i)+'">'+btn('Назвать','renamePet('+i+')'),'collection(world)')}
function renamePet(i){state.names[i]=$('#petname').value.trim()||pets[i];save();pet(i)}
function treat(i){$('#animal').animate([{transform:'translateY(0)'},{transform:'translateY(-18px)'},{transform:'translateY(0)'}],400);hint(i?'Спасибо, вкусно!':'Как приятно!')}

const pictures=['characters/girl.png','characters/maltipoo.png','meadow.png','characters/snowflake.png']
function gallery(i){
 const list=i===2?['Варя','Мальтипу','Замок']:artNames
 page(menus[i],row(list.map((name,k)=>i===2?btn('<img class="photo" src="'+pictures[k]+'"><br>'+name,'puzzle('+k+')'):btn(art(k)+'<br>'+name,'paint('+k+')')).join('')))
}
function puzzle(k,n=3){
 page('Пазлы','<div class="workspace"><div class="field"><div class="scene"></div></div><div class="tray"></div></div>',k===3?'pet(0)':'gallery(2)','Перетаскивай кусочки на картинку')
 panel.classList.add('work')
 const scene=$('.scene'),tray=$('.tray'),title=$('header h2')
 title.insertAdjacentHTML('afterend',k===3?btn('Уровень 2','level(1)'):[3,4,5].map(v=>btn(v*v,'puzzle('+k+','+v+')',v===n?'green':'')).join(''))
 const order=Array.from({length:n*n},(_,i)=>i)
 for(let j=order.length-1;j>0;j--){let a=Math.floor(Math.random()*(j+1));[order[j],order[a]]=[order[a],order[j]]}
 const bg='url('+pictures[k]+') center / '+(k===2?'cover':'contain')+' no-repeat,'+
 (k===2?'#fff':'url(meadow.png) center / cover no-repeat')
 let selected=null,drag=null,ghost=null,total=0
 const slots=[],pieces=[]
 function arrange(){
  const ratio=tray.clientWidth/tray.clientHeight
  const cols=Math.max(1,Math.round(Math.sqrt(order.length*ratio/1.25))),rows=Math.ceil(order.length/cols)
  const w=Math.min(tray.clientWidth/cols,tray.clientHeight/rows*1.25)*.86
  pieces.forEach((b,j)=>{
   b.style.width=w+'px';b.style.height=w*.8+'px'
   b.style.left=((j%cols+.5+b.dx)*tray.clientWidth/cols-w/2)+'px'
   b.style.top=((Math.floor(j/cols)+.5+b.dy)*tray.clientHeight/rows-w*.4)+'px'
  })
 }
 function select(b){selected?.classList.remove('pick');selected=b;b?.classList.add('pick')}
 function place(i){
  if(!selected||selected.num!==i)return
  const slot=slots[i]
  slot.classList.add('done');slot.firstChild.style.opacity=1
  selected.remove();select(null);tone(740,state.fx);total++
  title.textContent=total+' / '+n*n
  if(total===n*n){speak('Молодец! Картинка собрана!');tray.innerHTML='<div style="display:grid;place-content:center;height:100%;gap:1em">Получилось!'+btn('Ещё раз','puzzle('+k+','+n+')','green')+(k===3?btn('Дальше','level(1)'):btn('Другой пазл','gallery(2)'))+'</div>'}
 }
 function clearDrag(){ghost?.remove();ghost=null;if(drag)drag.b.style.opacity=1;drag=null}
 for(let i=0;i<n*n;i++){
  const slot=document.createElement('div')
  slot.className='slot'
  slot.style.cssText='width:'+100/n+'%;height:'+100/n+'%;left:'+i%n*100/n+'%;top:'+Math.floor(i/n)*100/n+'%'
  slot.innerHTML='<i style="opacity:.32;width:'+n*100+'%;height:'+n*100+'%;left:-'+i%n*100+'%;top:-'+Math.floor(i/n)*100+'%;background:'+bg+'"></i>'
  slot.onclick=()=>place(i);scene.append(slot);slots.push(slot)
 }
 for(const i of order){
  const b=document.createElement('button')
  b.num=i;b.dx=(Math.random()-.5)*.09;b.dy=(Math.random()-.5)*.09
  b.className='tilePart';b.setAttribute('aria-label','Деталь '+(i+1))
  b.innerHTML=slots[i].innerHTML;b.firstChild.style.opacity=1
  b.onpointerdown=e=>{
   if(drag||e.button!==0)return
   select(b);b.setPointerCapture(e.pointerId);drag={b,id:e.pointerId,x:e.clientX,y:e.clientY}
  }
  b.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return
   if(!ghost){
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4)return
    ghost=document.createElement('div');ghost.className='ghost';ghost.innerHTML=b.innerHTML
    ghost.style.width=scene.clientWidth/n+'px';ghost.style.height=scene.clientHeight/n+'px'
    panel.append(ghost);b.style.opacity=.25
   }
   const r=panel.getBoundingClientRect()
   ghost.style.left=e.clientX-r.left-panel.clientLeft-ghost.offsetWidth/2+'px'
   ghost.style.top=e.clientY-r.top-panel.clientTop-ghost.offsetHeight/2+'px'
  }
  b.onpointerup=e=>{
   if(drag?.id!==e.pointerId)return
   const r=slots[i].getBoundingClientRect()
   const match=ghost&&Math.abs(e.clientX-r.left-r.width/2)<r.width*.62&&Math.abs(e.clientY-r.top-r.height/2)<r.height*.62
   clearDrag();if(match)place(i)
  }
  b.onlostpointercapture=b.onpointercancel=e=>{if(drag?.id===e.pointerId)clearDrag()}
  b.onclick=e=>{if(!e.detail&&b.isConnected)select(b)}
  pieces.push(b);tray.append(b)
 }
 arrange();workObserver=new ResizeObserver(arrange);workObserver.observe(tray)
}
const artNames=['Радужный замок','Сад бабочек','Подводный мир','Воздушный шар','Цветочная поляна','Мяч на пляже']
function art(k){
 const path=d=>'<path d="'+d+'"/>'
 const oval=(x,y,r,h=r)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'"/>'
 const group=(x,y,s,t)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+t+'</g>'
 const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const petals=(n,r,h)=>many(n,i=>'<g transform="rotate('+360*i/n+')">'+oval(0,-h,r,h*.8)+'</g>')
 const flower=petals(7,11,21)+oval(0,0,13)
 const sun=group(410,68,1,petals(12,6,30)+oval(0,0,30))
 const cloud=path('M0 0C-30 0 -29 -40 2 -36C7 -75 60 -74 64 -45C99 -61 118 -6 85 0Z')
 const sky=sun+group(40,100,.87,cloud)+group(300,85,.55,cloud)
 const field=path('M0 300Q145 225 300 300T520 290V410H0Z')+path('M0 355Q220 284 500 326V405H0Z')
 const blooms=many(6,i=>group(40+i*84,351+(i%2)*14,.65,flower))
 const tower=path('M-42 0V-152H42V0ZM-51 -152L0 -246L51 -152ZM-35 -182H35M-20 -211H20M0 -246V-278L49 -262L0 -250M-15 -77V-110A15 15 0 0 1 15 -110V-77ZM0 -124V-77M-15 -98H15M-42 -52H42V-41H-42Z')
 const wings=[-1,1].map(s=>'<g transform="scale('+s+' 1)">'+path('M0 0C210 -295 248 43 0 0ZM0 0C246 -50 77 236 0 0ZM20 -10C171 -205 182 11 20 -10ZM21 13Q147 7 82 92Q46 105 21 13Z')+oval(100,-53,18)+oval(73,46,16)+oval(145,-9,9)+oval(114,72,8)+'</g>').join('')
 const butterfly=wings+path('M0 -42Q-45 -117 -48 -80Q-46 -71 -38 -81M0 -42Q45 -117 48 -80Q46 -71 38 -81')+oval(0,9,16,63)+oval(0,-43,21)+oval(-7,-47,3)+oval(7,-47,3)+path('M-7 -37Q0 -30 7 -37M-15 0H15M-14 20H14M-12 40H12')
 const fish=path('M40 0L96 -42L87 0L96 42ZM-26 -20Q9 -81 37 -23Z')+oval(0,0,63,38)+path('M-23 -35Q7 0 -23 35M2 -37Q33 0 2 37M30 -33Q58 0 30 33')+oval(-40,-7,8)+oval(-40,-7,3)+path('M-58 11Q-45 19 -38 11')
 const ball=oval(0,0,108)+path('M-104 28Q-4 -87 100 -40M-76 -76Q13 -46 41 100M-107 -12Q-10 -25 -15 107M-10 -107Q43 -75 75 78')+oval(4,-25,24)
 const scenes=[
 sky+many(4,i=>path('M'+(15+i*14)+' 260A'+(180-i*14)+' '+(180-i*14)+' 0 0 1 '+(375-i*14)+' 260'))+field+group(250,289,.97,tower)+group(138,304,.78,tower)+group(362,304,.78,tower)+path('M166 315V180H190V195H213V180H237V195H263V180H287V195H310V180H334V315ZM214 315V266A36 36 0 0 1 286 266V315ZM250 231V315')+oval(250,215,10)+blooms,
 sky+field+group(245,179,1.06,butterfly)+group(57,218,.26,butterfly)+group(437,239,.3,butterfly)+blooms,
 many(3,i=>path('M0 '+(18+i*14)+'q30 -20 60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0'))+field+many(9,i=>oval(40+(i*137)%423,71+(i*71)%193,6+i%4*3))+group(137,142,1.2,fish)+group(345,230,.9,fish)+group(365,104,.58,fish)+many(6,i=>group(26+i*87,379,.65,flower))+path('M21 360Q-3 300 36 221Q23 296 55 347Q37 270 87 259Q56 305 73 360Z'),
 sky+field+path('M204 238L227 299H273L296 238ZM216 286H284L274 330H226ZM222 302H279M237 286L244 330M263 286L256 330')+path('M204 252C35 52 159 14 250 14S465 52 296 252ZM223 252C119 75 197 14 250 14S381 75 277 252ZM250 14V252M136 106Q250 65 364 106M165 195Q250 147 335 195')+group(250,130,1,flower)+blooms,
 sky+field+many(3,i=>group(93+i*154,i===1?145:215,1,path('M0 0V140M0 100Q-58 104 -58 62Q-12 58 0 100ZM0 119Q50 122 60 75Q15 70 0 119Z')+group(0,0,1.95,flower)))+group(118,58,.28,butterfly)+blooms,
 sky+path('M0 201H500V400H0Z')+many(4,i=>path('M0 '+(220+i*16)+'q30 -20 60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0'))+field+path('M70 310L130 128M21 115Q139 -15 230 180Q200 149 175 163Q154 130 127 147Q105 114 75 132Q54 103 21 115ZM75 132Q93 63 148 72Q190 110 175 163')+group(300,244,1.12,ball)+group(100,342,.75,flower)]
 return '<svg class="art" viewBox="0 0 500 400" stroke="#352e51" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="white">'+scenes[k]+'</svg>'
}
function paint(k){
 const palette=['#f94362','#ff8727','#ffdb28','#99d832','#22ac71','#22c6dc','#3675ed','#9653de','#ff8fcc','#93512c','#ffc399','#342f50']
 page(artNames[k],'<div class="workspace studio"><div class="field"><div class="paper"><canvas width="1250" height="1000"></canvas>'+art(k)+'</div></div><div class="tools">'+palette.map((c,i)=>'<button class="color" aria-label="'+['Красный','Оранжевый','Жёлтый','Салатовый','Зелёный','Бирюзовый','Синий','Фиолетовый','Розовый','Коричневый','Персиковый','Чёрный'][i]+'" style="background:'+c+'"></button>').join('')+[5,13,26].map(v=>'<button class="size" aria-label="Кисть '+v+'"><span style="display:inline-block;background:currentColor;border-radius:50%;width:'+v+'px;height:'+v+'px"></span></button>').join('')+btn('Ластик','','wide')+btn('Отменить','','wide')+btn('Очистить','','wide')+'</div></div>','gallery(3)','Выбери цвет и рисуй пальчиком или мышкой.')
 panel.classList.add('work')
 const canvas=$('.paper canvas'),ctx=canvas.getContext('2d'),history=[]
 let color=palette[0],size=13,active=null,last
 const mark=(selector,b)=>panel.querySelectorAll(selector).forEach(x=>x.setAttribute('aria-pressed',String(x===b)))
 panel.querySelectorAll('.color').forEach((b,i)=>b.onclick=()=>{color=palette[i];mark('.color,.tools .wide',b)})
 panel.querySelectorAll('.size').forEach((b,i)=>b.onclick=()=>{size=[5,13,26][i];mark('.size',b)})
 mark('.color',$('.color'));mark('.size',panel.querySelectorAll('.size')[1])
 const remember=()=>{if(history.length>=10)history.shift();history.push(ctx.getImageData(0,0,1250,1000))}
 $('.tools .wide').onclick=e=>{color='white';mark('.color,.tools .wide',e.currentTarget)}
 panel.querySelectorAll('.tools .wide')[1].onclick=()=>{if(history.length)ctx.putImageData(history.pop(),0,0)}
 panel.querySelectorAll('.tools .wide')[2].onclick=()=>{remember();ctx.clearRect(0,0,1250,1000)}
 function draw(e){
  const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*1250/r.width,y=(e.clientY-r.top)*1000/r.height
  ctx.lineWidth=size*2.5;ctx.lineCap='round';ctx.strokeStyle=color
  ctx.beginPath();ctx.moveTo(last?.x??x,last?.y??y);ctx.lineTo(x+.001,y);ctx.stroke();last={x,y}
 }
 canvas.onpointerdown=e=>{if(active!==null||e.button!==0)return;remember();active=e.pointerId;canvas.setPointerCapture(active);last=null;draw(e)}
 canvas.onpointermove=e=>{if(active===e.pointerId)draw(e)}
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(active===e.pointerId)active=null}
}
function free(){page('Свободная игра',row([2,3,4].map(i=>btn(icon(i)+'<br>'+['Пазлы','Раскраски','Поймай мяч'][i-2],i===4?'balls()':'gallery('+i+')')).join(''))+row(btn('Потанцуем!','dance()')))}
function balls(){page('Поймай мяч','<div style="height:51vh;position:relative;background:#cef6ff;border-radius:20px"><button id="ball" style="position:absolute;left:35%;top:35%;padding:0;border-radius:50%">'+icon(4)+'</button></div><p id="hint">0 / 5</p>','free()')
 let n=0,b=$('#ball');b.onclick=()=>{b.style.left=Math.random()*65+'%';b.style.top=Math.random()*60+'%';$('#hint').textContent=++n+' / 5';if(n===5)page('Молодец!',btn('Ещё раз','balls()'),'free()')}}
function dance(){page('Потанцуем!',row('<img id="v" class="photo"><img id="m" class="photo">'),'free()')
 let k=0;function frame(){$('#v').src=pic('girl','joy',k);$('#m').src=pic('maltipoo','joy',k);k=(k+1)%8}frame();timer=setInterval(frame,175)}
function gate(){
 let a=12+Math.floor(Math.random()*9),b=4+Math.floor(Math.random()*6)
 page('Для родителей','<form id="gate">'+row(a+' + '+b+' = <input inputmode="numeric" required type="number" style="width:5em"><button>Войти</button>')+'</form><p id="hint"></p>')
 $('#gate').onsubmit=e=>{e.preventDefault();if(+$('#gate input').value===a+b)settings();else hint('Попробуйте ещё раз')}
}
function settings(){
 playing=false
 page('Для родителей','<p>Пройдено '+state.done+' из 30 · Питомцев '+state.done+' · '+Math.floor(state.time/60)+' мин</p><p>Для повторения · '+([...new Set([...(state.firstComplete?['1','2','3']:[]),...targets.slice(0,state.done)])].join(', ')||'пока нет заданий')+'</p><label>Имя ребёнка<input maxlength="24" value="'+esc(state.name)+'" onchange="state.name=this.value.trim();save()"></label>'+
 ['music','fx','voice'].map((key,i)=>'<label>'+['Музыка','Эффекты','Голос'][i]+'<input type="range" value="'+state[key]+'" oninput="state.'+key+'=+this.value;save()"></label>').join('')+
 ['difficulty','minutes'].map((key,i)=>'<label>'+['Сложность','Время игры'][i]+'<select onchange="state.'+key+'=+this.value;save()">'+(i?[5,10,15,20,30]:[2,3,4]).map(v=>'<option value="'+v+'" '+(state[key]===v?'selected':'')+'>'+(i?v+' мин':['Легко','Обычно','Сложнее'][v-2])+'</option>').join('')+'</select></label>').join('')+row(btn('Сбросить прогресс','resetAsk()')+btn('Готово','home()','green')))
 playing=false
}
function resetAsk(){page('Удалить прогресс и питомцев?',row(btn('Отмена','settings()','green')+btn('Удалить','resetProgress()')),'settings()')}
function resetProgress(){Object.assign(state,{done:0,firstComplete:false,names:{},buddy:-1,time:0});session=0;save();home()}
const snow='characters/snowflake.png'
const ponyIcon=()=>'<img class="icon" alt="Снежинка" src="'+snow+'" style="background:none;object-fit:contain">'
const numberNames=['','один','два','три']
const appleNames=['','Одно яблоко','Два яблока','Три яблока']
let lessonWait,lessonTick
function stopLesson(){
 clearTimeout(lessonWait);clearInterval(lessonTick)
 panel.classList.remove('orchard')
}
function mixNumbers(){
 const a=[1,2,3]
 for(let j=2;j>0;j--){let p=Math.floor(Math.random()*(j+1));[a[j],a[p]]=[a[p],a[j]]}
 return a
}
function appleRow(n){
 return Array.from({length:n},(_,i)=>'<i class="apple" style="animation-delay:'+i*.24+'s"></i>').join('')
}
function firstLevel(){
 const intro=state.name+', привет! Нажимай на цифры. Давай посчитаем яблоки вместе!'
 page('1 · Знакомство с цифрами',
 '<div class="garden"><div class="friends"><img alt="Варя" src="characters/girl.png"><button aria-label="Подсказка"><img alt="Мальтипу" src="characters/maltipoo.png"></button></div>'+
 '<section class="lesson"><div class="progressDots"></div><h3></h3><div class="apples"></div><div class="digits"></div><div class="next"></div></section></div>',
 'mapPage(0)',intro)
 panel.classList.add('orchard')
 const ask=$('.lesson h3'),fruit=$('.apples'),digits=$('.digits'),next=$('.next'),dots=$('.progressDots'),dog=$('.friends button')
 const seen=new Set(),plan=[]
 for(let cycle=0;cycle<3;cycle++){
  const trio=mixNumbers()
  if(trio[0]===plan.at(-1))trio.reverse()
  plan.push(...trio)
 }
 let index=0,errors=0,mode='learn',locked=false
 function progress(done,max){
  dots.innerHTML=Array.from({length:max},(_,i)=>'<i class="'+(i<done?'lit':'')+'"></i>').join('')
 }
 function showNumbers(values){
  digits.innerHTML=values.map(n=>'<button class="digit d'+n+'" data-number="'+n+'">'+n+'</button>').join('')
 }
 function showApples(n){fruit.innerHTML=appleRow(n);fruit.setAttribute('aria-label',appleNames[n])}
 function demo(n,b){
  seen.add(n);b.classList.add('seen');progress(seen.size,3)
  ask.textContent=appleNames[n];showApples(n)
  let t=numberNames[n]+'. '+appleNames[n]+'.'
  if(seen.size===3){
   next.innerHTML=btn('Играть','', 'green')
   next.firstChild.onclick=round
   t+=' Нажми «Играть».'
  }else t+=' Выбери ещё одну цифру.'
  speak(t)
 }
 function round(){
  locked=false;errors=0;next.innerHTML='';mode='find'
  const n=plan[index],count=index>=3&&index<6
  progress(index,plan.length)
  ask.textContent=count?'Сколько яблок?':'Найди цифру '+n
  if(count)showApples(n)
  else{fruit.innerHTML='<b>'+n+'</b>';fruit.removeAttribute('aria-label')}
  let values=mixNumbers()
  if(state.difficulty===2)values.splice(values.findIndex(v=>v!==n),1)
  showNumbers(values)
  speak(count?'Посчитай яблоки и выбери цифру.':'Найди цифру '+numberNames[n]+'.')
 }
 function help(){
  if(locked)return
  dog.animate([{translate:'0 0'},{translate:'0 -10px'},{translate:'0 0'}],440)
  if(mode==='learn'){speak('Нажми на любую цифру.');return}
  const n=plan[index]
  showApples(n)
  digits.querySelector('.d'+n).classList.add('glow')
  speak(appleNames[n]+'. Нажми на цифру '+numberNames[n]+'.')
 }
 dog.onclick=help
 digits.onclick=e=>{
  const b=e.target.closest('.digit')
  if(!b||locked)return
  const n=Number(b.dataset.number)
  if(mode==='learn')return demo(n,b)
  if(n!==plan[index]){
   if(++errors>=2){b.disabled=true;help()}
   else speak('Попробуй ещё раз. '+(index>=3&&index<6?'Сколько яблок?':'Найди цифру '+numberNames[plan[index]]+'.'))
   return
  }
  locked=true;index++;progress(index,plan.length);showApples(n)
  ask.textContent=appleNames[n]+'!'
  b.classList.add('seen');tone(880,state.fx,.5)
  speak(['Верно! ','Отлично! ','Умница! '][index%3]+appleNames[n]+'.')
  if(index===plan.length){
   state.done=Math.max(state.done,1);state.firstComplete=true;save()
   next.innerHTML=btn('Получить приз','snowReward()','green')
   lessonWait=setTimeout(snowReward,2800)
  }else{
   next.innerHTML=btn('Дальше','', 'green')
   next.firstChild.onclick=()=>{clearTimeout(lessonWait);round()}
   lessonWait=setTimeout(round,3200)
  }
 }
 progress(0,3);ask.textContent='Нажми на цифры';showApples(3);showNumbers([1,2,3])
}
function snowReward(){
 const name=state.names[0]||pets[0]
 page('Получилось!', '<div class="prize"><h3>Твоя лошадка — '+petName(0)+'!</h3><div class="party"><img alt="Варя" src="'+pic('girl','joy',0)+'"><img alt="Мальтипу" src="'+pic('maltipoo','joy',0)+'"><img class="snow" alt="Снежинка" src="'+snow+'"></div>'+
 row(btn('Собрать пазл','puzzle(3,2)','green')+btn('Уровень 2','level(1)')+btn('Мои питомцы','collection(0)'))+'</div>',
 'mapPage(0)',state.name+', у тебя получилось! Твоя награда — белая лошадка '+name+'. Хочешь собрать пазл или пойти дальше?')
 panel.classList.add('orchard')
 const images=panel.querySelectorAll('.party img')
 let k=0
 lessonTick=setInterval(()=>{
  k++;images[0].src=pic('girl','joy',k%8);images[1].src=pic('maltipoo','joy',k%8)
  if(k===20)clearInterval(lessonTick)
 },170)
 for(let i=0;i<20;i++)$('.party').insertAdjacentHTML('beforeend','<i style="left:'+Math.random()*98+'%;animation-delay:'+Math.random()*1.7+'s"></i>')
 tone(784,state.fx,.9)
}

home()
