const $=id=>document.getElementById(id),C=$('c'),X=C.getContext('2d'),U=$('ui'),W=960,H=540;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a);
let save={un:1,best:[0,0,0,0,0],dust:0,dash:0,ach:{},set:{mus:.5,sfx:.7,dif:1}};
try{Object.assign(save,JSON.parse(localStorage.getItem('astroCatcherPro')||'{}'))}catch(e){}
const store=()=>{try{localStorage.setItem('astroCatcherPro',JSON.stringify(save))}catch(e){}};

/* audio */
let AC;const actx=()=>{try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state=='suspended')AC.resume()}catch(e){}};
function tone(f,d,t,s,v){try{if(!AC||v<=0)return;const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime;o.type=t;o.frequency.setValueAtTime(f,n);if(s)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+s),n+d);g.gain.setValueAtTime(.14*v,n);g.gain.exponentialRampToValueAtTime(.0002,n+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(n+d)}catch(e){}}
const sfx=(f,d=.1,t='sine',s=0,v=1)=>tone(f,d,t,s,v*save.set.sfx);
const sc5=[0,3,7,10,12,10,7,3,-2,1,5,8,10,8,5,1];let mi=0;
setInterval(()=>{if(!AC||st=='boot')return;const b=[220,196,247,175,147][lv];tone(b*2**(sc5[mi%16]/12),.35,'sine',0,save.set.mus*.55);if(mi%8==0)tone(b/2,1.2,'triangle',0,save.set.mus*.6);mi++},300);

/* data */
const NAME=['Dust Belt','Neon Nebula','Meteor Run','Pulsar Gate','Void Maw'],DIF=['Easy','Normal','Hard'],HP=()=>[5,3,2][save.set.dif];
const CF=[{t:100,sp:150,iv:.62,deb:.14,blk:0,time:0},{t:170,sp:175,iv:.55,deb:.2,blk:.07,time:0},{t:240,sp:195,iv:.5,deb:.24,blk:.09,time:95},{t:320,sp:215,iv:.46,deb:.28,blk:.11,time:100},{t:0,sp:210,iv:0,deb:0,blk:0,time:0}];
const TH=[['#0b1030','#1a2a66','#54d9e8'],['#1a0b33','#4a1f7a','#ff6bd6'],['#2a1208','#6a2a14','#ffb36b'],['#06222a','#0f5560','#6bffd9'],['#150818','#3a0f3a','#ff6b6b']];
const ACH={fc:['First Catch','Catch your first stardust'],cm:['Combo Master','Reach a x5 multiplier'],pf:['Flawless Sector','Clear a sector without damage'],sd:['Stardust Hunter','Collect 500 stardust in total'],bs:['Void Slayer','Defeat the Void Maw']};
function unlock(id){if(save.ach[id])return;save.ach[id]=1;store();toast={m:'Achievement: '+ACH[id][0],t:3};sfx(880,.4,'sine',500)}

/* state */
let st='boot',lv=0,sc=0,sh=3,tl=0,el=0,items=[],pts=[],ship={x:480,tx:480,vx:0,inv:0,dash:0,dcd:0},boss=null,pw={mag:0,slow:0},combo=0,mult=1,hurtL=false,toast=null,shake=0,spT=0,keys={},ptr=false,back='menu',beam=0,bgy=0,bst=[];
for(let i=0;i<110;i++)bst.push({x:rnd(0,W),y:rnd(0,H),z:Math.random()});
function begin(i){lv=i;sc=0;sh=HP();el=0;tl=CF[i].time;items=[];pts=[];pw={mag:0,slow:0};combo=0;mult=1;hurtL=false;spT=.5;beam=0;ship={x:480,tx:480,vx:0,inv:0,dash:0,dcd:0};
boss=i==4?{x:480,y:95,hp:[10,14,18][save.set.dif],mx:[10,14,18][save.set.dif],t:0,ft:2.5,fl:0}:null;st='play';U.className='off';toast={m:`Sector ${i+1}: ${NAME[i]}`,t:3}}
function burst(x,y,k,c){for(let i=0;i<k;i++){const a=rnd(0,7),s=rnd(40,260);pts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:rnd(.3,.8),c})}}
function spawn(){const c=CF[lv],r=Math.random(),sp=c.sp*rnd(.9,1.15),x=rnd(40,W-40);
if(r<c.blk){const w=rnd(90,150);items.push({k:'b',x:clamp(x,w/2,W-w/2),y:-20,vy:sp*1.9,w,r:0,warn:.8,rot:0})}
else if(r<c.blk+c.deb)items.push({k:'r',x,y:-30,vy:sp*rnd(.9,1.3),r:rnd(16,26),rot:rnd(0,6),vr:rnd(-3,3)});
else{const q=Math.random();items.push({k:q<.05?'s':q<.09?'m':q<.13?'z':q<.32?'c':'d',x,y:-30,vy:sp,r:q<.13?15:q<.32?15:11,rot:0,vr:2})}}
function hit(){if(ship.inv>0||ship.dash>0)return;sh--;ship.inv=1.3;hurtL=true;combo=0;mult=1;shake=.3;burst(ship.x,H-60,18,'#ff6b6b');sfx(150,.35,'sawtooth',-90,1);if(sh<=0)over(tl<=0&&CF[lv].time?'Time is up':'Ship destroyed')}
function catchIt(it){const x=it.x,y=it.y;
if(it.k=='d'||it.k=='c'){combo+=it.k=='c'?2:1;mult=1+Math.min(4,Math.floor(combo/8));sc+=(it.k=='c'?30:10)*mult;if(it.k=='d'){save.dust++;unlock('fc');if(save.dust>=500)unlock('sd')}if(mult>=5)unlock('cm');burst(x,y,8,it.k=='c'?'#54d9e8':'#ffd166');sfx(it.k=='c'?990:760+mult*40,.12,'sine',300)}
else if(it.k=='s'){sh=Math.min(HP(),sh+1);burst(x,y,14,'#54d9e8');sfx(520,.4,'triangle',500);toast={m:'Shield +1',t:1.2}}
else if(it.k=='m'){pw.mag=7;toast={m:'Magnet online',t:1.2};sfx(400,.4,'triangle',300)}
else if(it.k=='z'){pw.slow=6;toast={m:'Time dilation',t:1.2};sfx(300,.5,'triangle',-150)}
else if(it.k=='p'){boss.hp--;boss.fl=.2;beam=.25;shake=.2;burst(boss.x,boss.y,16,'#ff9f43');sfx(200,.4,'sawtooth',500);if(boss.hp<=0){unlock('bs');burst(boss.x,boss.y,60,'#ff6b6b');sfx(80,1,'sawtooth',-50);done()}}
else hit()}

/* update */
function update(dt){const p=ship;el+=dt;shake=Math.max(0,shake-dt);beam=Math.max(0,beam-dt);p.inv-=dt;p.dash-=dt;p.dcd-=dt;pw.mag-=dt;pw.slow-=dt;if(toast&&(toast.t-=dt)<=0)toast=null;
const wd=dt*(pw.slow>0?.55:1);bgy+=wd*60;
if(tl>0||CF[lv].time){tl-=dt;if(tl<=0){tl=0;over('Time is up');return}}
const l=keys.ArrowLeft||keys.a||pad.l,r=keys.ArrowRight||keys.d||pad.r,ox=p.x;
if(l||r){p.x+=((r?1:0)-(l?1:0))*(p.dash>0?1500:520)*dt;p.tx=p.x}else if(ptr)p.x+=(p.tx-p.x)*Math.min(1,dt*14);
if(p.dash>0)p.x+=(p.face||0)*0;p.x=clamp(p.x,30,W-30);p.vx=(p.x-ox)/dt;
if(p.dash>0&&Math.random()<.8)pts.push({x:p.x,y:H-50,vx:0,vy:60,l:.3,c:'#54d9e8'});
if(!boss){spT-=wd;const iv=CF[lv].iv*[1.15,1,.88][save.set.dif]*Math.max(.7,1-el/400);while(spT<=0){spT+=iv;spawn()}}
else{boss.t+=dt;boss.fl=Math.max(0,boss.fl-dt);boss.x=480+Math.sin(boss.t*.9)*330;boss.y=95+Math.sin(boss.t*1.7)*18;boss.ft-=wd;
if(boss.ft<=0){const e=1-boss.hp/boss.mx;boss.ft=Math.max(.55,1.3-e*.6)*[1.2,1,.85][save.set.dif];const q=Math.random();sfx(110,.25,'square',-40,.8);
if(q<.34)items.push({k:'p',x:boss.x,y:boss.y+40,vy:190,r:16,rot:0,vr:3});
else{const n=q<.7?1:3;for(let i=0;i<n;i++)items.push({k:'r',x:boss.x+(i-(n-1)/2)*70,y:boss.y+40,vy:rnd(210,300),r:rnd(16,24),rot:0,vr:rnd(-3,3)});if(q>.9)items.push({k:'b',x:rnd(150,W-150),y:-20,vy:380,w:130,r:0,warn:.8,rot:0})}}}
for(const it of items){it.rot+=(it.vr||0)*wd;if(it.warn>0){it.warn-=wd;continue}it.y+=it.vy*wd;
if(pw.mag>0&&'dcsmzp'.includes(it.k)){const dx=p.x-it.x,dy=H-60-it.y,d=Math.hypot(dx,dy);if(d<230){it.x+=dx/d*320*wd;it.y+=dy/d*160*wd}}
const hx=it.k=='b'?Math.abs(it.x-p.x)<it.w/2+16&&Math.abs(it.y-(H-55))<22:Math.hypot(it.x-p.x,it.y-(H-58))<it.r+22;
if(hx&&!it.dead){it.dead=1;catchIt(it)}else if(it.y>H+50){it.dead=1;if(it.k=='c'||it.k=='d'){combo=Math.max(0,combo-(it.k=='c'?3:0));mult=1+Math.min(4,Math.floor(combo/8))}}}
items=items.filter(i=>!i.dead);if(st!='play')return;
for(const q of pts){q.x+=q.vx*dt;q.y+=q.vy*dt;q.l-=dt}pts=pts.filter(q=>q.l>0);
if(!boss&&sc>=CF[lv].t)done()}
function done(){if(st!='play')return;st='done';const bonus=sh*50;sc+=bonus;if(sc>save.best[lv])save.best[lv]=sc;save.un=Math.max(save.un,Math.min(5,lv+2));if(lv==0&&!save.dash){save.dash=1}
if(!hurtL)unlock('pf');store();[523,659,784,1047].forEach((f,i)=>setTimeout(()=>sfx(f,.3,'triangle'),i*140));
show(lv<4?`<h2>Sector Cleared!</h2><p>Score ${sc} (shield bonus ${bonus})</p><p>${lv==0?'Warp Dash unlocked: press Space to dash through hazards!':''}</p>${btn('next','Next Sector')}${btn('menu','Main Menu')}`:`<h1>MISSION <em>COMPLETE</em></h1><p>The Void Maw is destroyed and the stars are safe. Final score ${sc}.</p>${btn('menu','Main Menu')}`)}
function over(why){if(st!='play')return;st='over';sfx(130,1,'sawtooth',-90);show(`<h2>Mission Failed</h2><p>${why} · Score ${sc}</p>${btn('restart','Retry Sector')}${btn('menu','Main Menu')}`)}

/* ui */
const btn=(a,t,x='')=>`<button class="b" data-a="${a}" ${x}>${t}</button>`;
const show=h=>{U.innerHTML=h;U.className=''};
function menu(){st='menu';lv=0;show(`<h1>ASTRO <em>CATCHER</em></h1><p>Catch stardust and energy cores, dodge debris and survive five sectors to destroy the Void Maw.</p>${btn('new','Launch Mission')}${btn('cont','Continue',save.un>1?'':'disabled')}${btn('lv','Sector Select')}${btn('set','Settings')}${btn('ach','Achievements')}${btn('cred','Credits')}`)}
function levels(){show(`<h2>Sector Select</h2>${[0,1,2,3,4].map(i=>btn('go:'+i,`${i+1}. ${NAME[i]}${save.best[i]?' · best '+save.best[i]:''}`,i<save.un?'':'disabled')).join('')}${btn('menu','Back')}`)}
function sett(){show(`<h2>Settings</h2><div class="row">Music <input type="range" min="0" max="1" step=".05" value="${save.set.mus}" oninput="save.set.mus=+this.value;store()"></div><div class="row">Effects <input type="range" min="0" max="1" step=".05" value="${save.set.sfx}" oninput="save.set.sfx=+this.value;store()"></div>${btn('dif','Difficulty: '+DIF[save.set.dif])}${btn('fs','Toggle Fullscreen')}<p>←/→ or A/D or mouse/touch drag to steer · Space dash (after Sector 1) · Esc pause · Gamepad supported</p>${btn('reset','Reset Save')}${btn(back,'Back')}`)}
function achs(){show(`<h2>Achievements</h2>${Object.keys(ACH).map(k=>`<p>${save.ach[k]?'★':'☆'} <b>${ACH[k][0]}</b>: ${ACH[k][1]}</p>`).join('')}${btn('menu','Back')}`)}
function cred(){show(`<h2>Credits</h2><p>Design, code, art and sound: generated in one HTML file.</p><p>Total stardust collected: ${save.dust}</p>${btn('menu','Back')}`)}
function pause(){if(st!='play')return;st='pause';back='pause';show(`<h2>Paused</h2>${btn('resume','Resume')}${btn('restart','Restart Sector')}${btn('set','Settings')}${btn('menu','Main Menu')}`)}
function resume(){st='play';U.className='off'}
function act(a){const[k,v]=a.split(':');({new:()=>begin(0),cont:()=>begin(Math.min(save.un-1,4)),lv:levels,go:()=>begin(+v),set:sett,ach:achs,cred,menu:()=>{back='menu';menu()},pause,resume,restart:()=>begin(lv),next:()=>begin(lv+1),
dif:()=>{save.set.dif=(save.set.dif+1)%3;store();sett()},fs:()=>{try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}catch(e){}},
reset:()=>{save={un:1,best:[0,0,0,0,0],dust:0,dash:0,ach:{},set:save.set};store();sett()}})[k]()}
U.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;actx();sfx(600,.06,'square',0,.6);act(b.dataset.a)});

/* input */
const pad={l:0,r:0};let pd=0,ps=0;
function pollPad(){const g=navigator.getGamepads&&navigator.getGamepads()[0];if(!g){pad.l=pad.r=0;return}pad.l=!!(g.axes[0]<-.4||(g.buttons[14]&&g.buttons[14].pressed));pad.r=!!(g.axes[0]>.4||(g.buttons[15]&&g.buttons[15].pressed));
const d=!!(g.buttons[0]&&g.buttons[0].pressed),s=!!(g.buttons[9]&&g.buttons[9].pressed);if(d&&!pd)dash();if(s&&!ps)tp();pd=d;ps=s}
const tp=()=>st=='play'?pause():st=='pause'?resume():0;
function dash(){if(st=='play'&&save.dash&&ship.dcd<=0){ship.dash=.22;ship.dcd=2;ship.inv=Math.max(ship.inv,.3);sfx(500,.2,'sawtooth',600,.6)}}
function key(e,d){const k=e.key.length>1?e.key:e.key.toLowerCase();if(['ArrowLeft','ArrowRight',' '].includes(k)&&e.target.tagName!='BUTTON'&&e.target.tagName!='INPUT')e.preventDefault();
if(d&&!keys[k]){actx();if(k==' ')dash();if(k=='Escape'||k=='p')tp()}keys[k]=d}
addEventListener('keydown',e=>key(e,1));addEventListener('keyup',e=>key(e,0));addEventListener('blur',()=>keys={});
const px=e=>{const r=C.getBoundingClientRect();ship.tx=clamp((e.clientX-r.left)/r.width*W,30,W-30)};
C.addEventListener('pointerdown',e=>{ptr=true;actx();px(e)});C.addEventListener('pointermove',e=>{if(ptr||e.pointerType=='mouse'){ptr=true;px(e)}});addEventListener('pointerup',()=>{if(0)ptr=false});
document.querySelectorAll('#tc button').forEach(b=>{const k=b.dataset.k;b.addEventListener('pointerdown',e=>{e.stopPropagation();actx();key({key:k,target:b,preventDefault(){}},1);key({key:k,target:b,preventDefault(){}},0)})});

/* drawing */
function bg(i){const t=TH[i],g=X.createLinearGradient(0,0,0,H);g.addColorStop(0,t[0]);g.addColorStop(1,t[1]);X.fillStyle=g;X.fillRect(0,0,W,H);
const n=X.createRadialGradient(700,160,10,700,160,360);n.addColorStop(0,t[2]+'55');n.addColorStop(1,t[2]+'00');X.fillStyle=n;X.fillRect(0,0,W,H);
for(const s of bst){X.globalAlpha=.3+s.z*.7;X.fillStyle='#fff';const y=(s.y+bgy*(.3+s.z))%H;X.fillRect(s.x,y,1+s.z*1.5,1+s.z*1.5)}X.globalAlpha=1}
function glow(x,y,r,c){const g=X.createRadialGradient(x,y,1,x,y,r*2.2);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=g;X.beginPath();X.arc(x,y,r*2.2,0,7);X.fill()}
function drawItem(it){const{x,y,r}=it;
if(it.k=='b'){if(it.warn>0){X.fillStyle=`rgba(255,107,107,${.5+Math.sin(el*30)*.4})`;X.beginPath();X.moveTo(x,34);X.lineTo(x-16,8);X.lineTo(x+16,8);X.fill();X.fillStyle='#fff';X.font='bold 16px sans-serif';X.textAlign='center';X.fillText('!',x,29);X.textAlign='left';return}
X.fillStyle='#8b5cf6';X.fillRect(x-it.w/2,y-11,it.w,22);X.fillStyle='#c4b5fd';for(let i=-it.w/2;i<it.w/2-10;i+=24)X.fillRect(x+i,y-11,10,22);return}
if(it.k=='r'){X.save();X.translate(x,y);X.rotate(it.rot);X.fillStyle='#ff6b6b';X.beginPath();for(let i=0;i<8;i++){const a=i/8*6.283,d=r*(i%2?.72:1);X.lineTo(Math.cos(a)*d,Math.sin(a)*d)}X.fill();X.fillStyle='rgba(0,0,0,.25)';X.beginPath();X.arc(r*.2,-r*.1,r*.35,0,7);X.fill();X.restore();return}
const col={d:'#ffd166',c:'#54d9e8',s:'#6bffb0',m:'#ff6bd6',z:'#a5b4ff',p:'#ff9f43'}[it.k];glow(x,y,r,col+'aa');X.save();X.translate(x,y);
if(it.k=='d'){X.rotate(it.rot);X.fillStyle=col;X.beginPath();for(let i=0;i<8;i++){const a=i/8*6.283,d=i%2?r*.45:r*1.1;X.lineTo(Math.cos(a)*d,Math.sin(a)*d)}X.fill()}
else{X.fillStyle=col;X.beginPath();X.arc(0,0,r,0,7);X.fill();X.strokeStyle='#fff';X.lineWidth=2;X.beginPath();X.arc(0,0,r*.6,0,7);X.stroke();X.fillStyle='#06101e';X.font='bold 14px sans-serif';X.textAlign='center';X.textBaseline='middle';const ic={s:'+',m:'M',z:'S',p:'★',c:''}[it.k];if(ic)X.fillText(ic,0,1);X.textBaseline='alphabetic';X.textAlign='left'}X.restore()}
function drawShip(){const p=ship;X.save();X.translate(p.x,H-58);X.rotate(clamp(p.vx/2400,-.3,.3));if(p.inv>0&&p.dash<=0&&Math.floor(p.inv*20)%2)X.globalAlpha=.4;
const f=14+Math.random()*10+(p.dash>0?14:0);X.fillStyle='#ffb36b';X.beginPath();X.moveTo(-7,16);X.lineTo(0,16+f);X.lineTo(7,16);X.fill();
X.fillStyle='#54d9e8';X.beginPath();X.moveTo(0,-26);X.lineTo(14,12);X.lineTo(0,6);X.lineTo(-14,12);X.fill();X.fillStyle='#2b7a9a';X.beginPath();X.moveTo(-10,2);X.lineTo(-30,18);X.lineTo(-10,14);X.moveTo(10,2);X.lineTo(30,18);X.lineTo(10,14);X.fill();
X.fillStyle='#ffd166';X.beginPath();X.ellipse(0,-6,4,7,0,0,7);X.fill();
if(pw.mag>0){X.strokeStyle='rgba(255,107,214,.5)';X.lineWidth=2;X.beginPath();X.arc(0,0,60+Math.sin(el*8)*4,0,7);X.stroke()}
if(p.inv>0||p.dash>0){X.strokeStyle='rgba(84,217,232,.7)';X.lineWidth=3;X.beginPath();X.arc(0,0,34,0,7);X.stroke()}X.restore()}
function drawBoss(){const b=boss,x=b.x,y=b.y;X.save();X.translate(x,y);if(b.fl>0)X.filter='brightness(2.5)';glow(0,0,70,'rgba(255,107,107,.5)');X.fillStyle='#3a0f3a';X.beginPath();X.ellipse(0,0,95,48,0,0,7);X.fill();X.fillStyle='#6b1d5a';X.beginPath();X.ellipse(0,-10,70,30,0,0,7);X.fill();
X.fillStyle='#ff6b6b';X.beginPath();X.arc(0,0,20+Math.sin(b.t*5)*3,0,7);X.fill();X.fillStyle='#fff';X.beginPath();X.arc(0,0,8,0,7);X.fill();for(let i=-2;i<=2;i++){X.fillStyle='#ffd166';X.fillRect(i*30-3,36,6,10)}X.restore()}
function hud(){X.font='bold 20px Space Grotesk,sans-serif';X.textBaseline='top';for(let i=0;i<HP();i++){X.fillStyle=i<sh?'#54d9e8':'rgba(255,255,255,.2)';X.fillText('◆',16+i*24,12)}
X.fillStyle='#fff';X.fillText('Score '+sc,16,42);X.fillStyle='#ffd166';X.fillText('x'+mult+(combo?'  combo '+combo:''),16,68);
X.textAlign='right';X.fillStyle='#fff';X.fillText(`Sector ${lv+1} · ${NAME[lv]}`,944,12);if(CF[lv].time){X.fillStyle=tl<15?'#ff6b6b':'#fff';X.fillText(`${Math.floor(tl/60)}:${String(Math.ceil(tl)%60).padStart(2,'0')}`,944,42)}
X.fillStyle=save.dash?(ship.dcd<=0?'#54d9e8':'#777'):'#555';X.fillText(save.dash?(ship.dcd<=0?'Dash ready':'Dash …'):'Dash locked',944,CF[lv].time?68:42);X.textAlign='left';
if(!boss){X.fillStyle='rgba(255,255,255,.15)';X.fillRect(280,16,400,8);X.fillStyle='#ffd166';X.fillRect(280,16,400*clamp(sc/CF[lv].t,0,1),8)}
else{X.fillStyle='rgba(0,0,0,.6)';X.fillRect(280,16,400,12);X.fillStyle='#ff6b6b';X.fillRect(282,18,396*Math.max(0,boss.hp)/boss.mx,8)}
let y=500;X.font='14px sans-serif';if(pw.mag>0){X.fillStyle='#ff6bd6';X.fillText('Magnet '+Math.ceil(pw.mag),16,y);y-=20}if(pw.slow>0){X.fillStyle='#a5b4ff';X.fillText('Slow '+Math.ceil(pw.slow),16,y)}
if(toast){X.globalAlpha=Math.min(1,toast.t);X.font='bold 30px Space Grotesk,sans-serif';X.textAlign='center';X.fillStyle='#ffd166';X.fillText(toast.m,480,150);X.textAlign='left';X.globalAlpha=1}
if(lv==0&&el<8&&st=='play'){X.font='16px sans-serif';X.textAlign='center';X.fillStyle='#fff';X.fillText('Steer with ← → or the mouse. Catch gold stardust, avoid red debris!',480,505);X.textAlign='left'}}
function draw(){X.clearRect(0,0,W,H);X.save();if(shake>0)X.translate(rnd(-5,5),rnd(-5,5));bg(st=='menu'||st=='boot'?0:lv);
if(st!='menu'&&st!='boot'){if(boss)drawBoss();if(beam>0){X.strokeStyle=`rgba(255,159,67,${beam*4})`;X.lineWidth=6;X.beginPath();X.moveTo(ship.x,H-80);X.lineTo(boss.x,boss.y+30);X.stroke()}
for(const it of items)drawItem(it);drawShip();for(const q of pts){X.globalAlpha=Math.max(0,q.l*2);X.fillStyle=q.c;X.fillRect(q.x,q.y,3,3)}X.globalAlpha=1}X.restore();if(st!='menu'&&st!='boot')hud()}
let last=0;function loop(t){const dt=Math.min(.033,(t-last)/1000||0);last=t;pollPad();if(st=='play')update(dt);else{bgy+=dt*40}draw();requestAnimationFrame(loop)}
show(`<h1>ASTRO <em>CATCHER</em></h1><p>Calibrating sensors…</p><div class="bar"><i></i></div>`);setTimeout(menu,1400);requestAnimationFrame(loop);
