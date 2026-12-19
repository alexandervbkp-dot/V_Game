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
function home(){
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
 const a=targets[i],pool=i===25?['МО','МУ','МИ']:i===26?['КОТ','ЛЕС','САД']:/\d/.test(a)?'123456789'.split(''):[...'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ']
 let choices=pool.filter(x=>x!==a).sort(()=>Math.random()-.5).slice(0,state.difficulty-1);choices.splice(Math.floor(Math.random()*state.difficulty),0,a)
 let q=i===27?'Сколько будет 2 + 3?':'Найди '+a
 page((i+1)+' · '+titles[i],(state.buddy<0?icon(world+6):icon(Math.floor(state.buddy/10)+6)+petName(state.buddy))+'<p id="hint">'+q+'</p>'+row(choices.map(x=>btn(x,x===a?'win('+i+')':'again(this)','big')).join('')),'mapPage(world)',state.name+', '+q)
}
function again(b){b.disabled=true;b.classList.add('lock');speak('Попробуй ещё раз! '+$('#hint').textContent)}
function win(i){state.done=Math.max(state.done,i+1);save();tone(880,state.fx,.7)
 page('Получилось!', '<div class="big">'+icon(world+6)+'</div><p>'+petName(i)+'</p>'+row(btn('Мои питомцы','collection(world)')+btn(i<29?'Дальше':'В меню',i<29?'level('+(i+1)+')':'home()','green')),'mapPage(world)','Молодец, '+state.name+'! Твой питомец — '+(state.names[i]||pets[i]))}
function collection(w){world=w;page('Мои питомцы · '+state.done+' / 30',tabs(w,'collection')+'<div class="grid">'+pets.slice(w*10,w*10+10).map((p,j)=>{let i=w*10+j;return btn(icon(w+6)+petName(i)+'<br>'+(i>=state.done?'Уровень '+(i+1):state.buddy===i?'Со мной':'✓'),'pet('+i+')',i>=state.done?'lock':'')}).join('')+'</div><p id="hint"></p>')}
function pet(i){
 if(i>=state.done)return hint('Пройди уровень '+(i+1)+', чтобы открыть питомца')
 page(petName(i),'<div class="big" id="animal">'+icon(world+6)+'</div><p id="hint"></p>'+row(btn('Погладить','treat(0)')+btn('Покормить','treat(1)')+btn('Поиграть','balls()')+btn('Взять с собой','state.buddy='+i+';save();collection(world)','green'))+'<input id="petname" maxlength="18" value="'+petName(i)+'">'+btn('Назвать','renamePet('+i+')'),'collection(world)')}
function renamePet(i){state.names[i]=$('#petname').value.trim()||pets[i];save();pet(i)}
function treat(i){$('#animal').animate([{transform:'translateY(0)'},{transform:'translateY(-18px)'},{transform:'translateY(0)'}],400);hint(i?'Спасибо, вкусно!':'Как приятно!')}

const pictures=['characters/girl.png','characters/maltipoo.png','meadow.png']
function gallery(i){page(menus[i],row(['Варя','Мальтипу','Замок'].map((name,k)=>i===2?btn('<img class="photo" src="'+pictures[k]+'"><br>'+name,'puzzle('+k+')'):btn(icon([4,6,7][k])+'<br>'+['Мяч','Цветок','Бабочка'][k],'paint('+k+')')).join('')))}
function puzzle(k,n=2){
 let parts=Array.from({length:n*n},(_,i)=>i),first=-1
 do{parts.sort(()=>Math.random()-.5)}while(parts.every((v,i)=>v===i))
 page('Пазлы',row([2,3,4].map(v=>btn(v*v,'puzzle('+k+','+v+')',v===n?'green':'')).join(''))+'<div class="board"></div><p id="hint">Выбери две детали, чтобы поменять их местами</p>','gallery(2)','Собери картинку. Выбери две детали, чтобы поменять их местами.')
 const board=$('.board');board.style.gridTemplateColumns='repeat('+n+',1fr)'
 function draw(){
 board.innerHTML=''
 parts.forEach((v,i)=>{let b=document.createElement('button');b.style.background='url('+pictures[k]+') '+v%n*100/(n-1)+'% '+Math.floor(v/n)*100/(n-1)+'% / '+n*100+'% '+n*100+'% #c4eeff'
 b.onclick=()=>{if(first<0){first=i;b.className='selected';return}
 ;[parts[first],parts[i]]=[parts[i],parts[first]];first=-1;draw()
 if(parts.every((x,j)=>x===j)){hint('Здорово! Картинка собрана!');board.inert=true}}
 board.append(b)})}
 draw()
}
function paint(k){
 let shapes=['<circle cx="150" cy="150" r="127"/><path d="M23 150Q150 20 277 150Q150 280 23 150Z"/><circle cx="150" cy="150" r="45"/>',
 '<path d="M150 140V285Q65 280 55 215Q130 215 150 260Q175 200 245 215Q228 280 150 285Z"/>'+Array.from({length:6},(_,i)=>'<ellipse cx="150" cy="62" rx="33" ry="49" transform="rotate('+60*i+' 150 115)"/>').join('')+'<circle cx="150" cy="115" r="40"/>',
 [1,-1].map(s=>'<g transform="translate(150 150) scale('+s+' 1)"><path d="M0 0C165 -280 180 65 0 0Z"/><path d="M0 0C200 -35 80 255 0 0Z"/><circle cx="79" cy="-55" r="21"/><circle cx="58" cy="49" r="18"/></g>').join('')+'<ellipse cx="150" cy="150" rx="17" ry="80"/>']
 const colors=['#ff567e','#ffa62d','#ffe84a','#79d542','#32cdea','#995fff','#ffffff']
 page('Раскраски','<svg class="paint" viewBox="0 0 300 300" fill="white" stroke="#423969" stroke-width="5" stroke-linejoin="round">'+shapes[k]+'</svg>'+row(colors.map((c,i)=>'<button aria-label="Цвет '+i+'" class="swatch" style="background:'+c+'"></button>').join(''))+btn('Сначала','paint('+k+')'),'gallery(3)','Выбери цвет и нажми на картинку')
 let color=colors[0];document.querySelectorAll('.swatch').forEach((b,i)=>{b.onclick=()=>{color=colors[i];document.querySelectorAll('.swatch').forEach(x=>x.classList.toggle('selected',x===b))}})
 $('.swatch').classList.add('selected')
 $('.paint').onclick=e=>{if(e.target.matches('ellipse,path,circle'))e.target.setAttribute('fill',color)}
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
 page('Для родителей','<p>Пройдено '+state.done+' из 30 · Питомцев '+state.done+' · '+Math.floor(state.time/60)+' мин</p><p>Для повторения · '+([...new Set(targets.slice(0,state.done))].join(', ')||'пока нет заданий')+'</p><label>Имя ребёнка<input maxlength="24" value="'+esc(state.name)+'" onchange="state.name=this.value.trim();save()"></label>'+
 ['music','fx','voice'].map((key,i)=>'<label>'+['Музыка','Эффекты','Голос'][i]+'<input type="range" value="'+state[key]+'" oninput="state.'+key+'=+this.value;save()"></label>').join('')+
 ['difficulty','minutes'].map((key,i)=>'<label>'+['Сложность','Время игры'][i]+'<select onchange="state.'+key+'=+this.value;save()">'+(i?[5,10,15,20,30]:[2,3,4]).map(v=>'<option value="'+v+'" '+(state[key]===v?'selected':'')+'>'+(i?v+' мин':['Легко','Обычно','Сложнее'][v-2])+'</option>').join('')+'</select></label>').join('')+row(btn('Сбросить прогресс','resetAsk()')+btn('Готово','home()','green')))
 playing=false
}
function resetAsk(){page('Удалить прогресс и питомцев?',row(btn('Отмена','settings()','green')+btn('Удалить','resetProgress()')),'settings()')}
function resetProgress(){Object.assign(state,{done:0,names:{},buddy:-1,time:0});session=0;save();home()}
home()
