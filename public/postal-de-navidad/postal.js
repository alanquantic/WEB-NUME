// Postal de Navidad · Numerología Cotidiana
// Dibujo y animación de la postal (lienzo 1000×1250; historia 1080×1920).
// Dirección corta que se imprime en la postal (redirige a /postal-de-navidad/).
const DIRECCION_CORTA='numerologia-cotidiana.com/postal';
function cielo(canvas,tall=false){
 const ctx=canvas.getContext("2d"),W=1000,H=1250,PI=Math.PI,TAU=2*PI;
 const scale=tall?1.08:1,pad=tall?(1920/scale-H)/2:0;
 canvas.width=tall?1080:W;canvas.height=tall?1920:H;
 const setup=c=>c.getContext('2d').setTransform(scale,0,0,scale,0,pad*scale);
 setup(canvas);
 const palettes=[
 ['#0b173b','#263966','#887c97','#141e43','#203761','#374f7a','#92a6c3','#203255','#b9d5ea','#fff0c2'],
 ['#042e30','#0c5050','#699086','#062f35','#124349','#286263','#78a4a2','#104046','#b2d3ce','#ffe4ae'],
 ['#490c24','#8d1c37','#b56362','#3f1328','#701831','#853e53','#c5989c','#5a1931','#f6d2c5','#ffe3a0']
 ];
 palettes.push(...[
 ['#200f3a','#5d3366','#a18199','#211038','#43255a','#724673','#b398b4','#46254e','#d0bada','#ffdea1'],
 ['#551730','#94412c','#d58b73','#4a1730','#672636','#9a4546','#cd9586','#784033','#f3d5b3','#ffdfa2'],
 ['#18242d','#2c484f','#879690','#142731','#223c46','#365760','#95afa1','#2c4752','#d3e3d6','#ffdfa1'],
 ['#112139','#145b71','#6596a1','#102434','#154456','#206479','#84afbf','#14485c','#d5ece9','#ffd986'],
 ['#361d22','#744526','#b78561','#392020','#512f25','#875733','#c29e7d','#744621','#f6ddc3','#ffdf94'],
 ['#251841','#474170','#9b8eb2','#231638','#3f3465','#67568e','#a299be','#372f69','#e2d9f2','#ffd994']
 ]);
 palettes.push(['#190f38','#522e70','#ba82a3','#211039','#422354','#745188','#c2a0bd','#392354','#f5def6','#ffe09f']);
 let pen=ctx,p=palettes[0],seed,stars=[],lights=[],trees=[],data={},start=null,raf,phase='still',last=-1,reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const sky=document.createElement('canvas'),letter=document.createElement('canvas');
 [sky,letter].forEach(o=>{o.width=canvas.width;o.height=canvas.height;setup(o)});
 function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const coat=(c)=>pen.fillStyle=c;
 function path(path,fill,stroke,w=1){const d=new Path2D(path);if(fill){coat(fill);pen.fill(d)}if(stroke){pen.strokeStyle=stroke;pen.lineWidth=w;pen.stroke(d)}}
 function rec(x,y,w,h,c){coat(c);pen.fillRect(x,y,w,h)}
 function dot(x,y,r,c){coat(c);pen.beginPath();pen.arc(x,y,r,0,TAU);pen.fill()}
 function arc(x,y,r,a,b,c,w){pen.strokeStyle=c;pen.lineWidth=w;pen.beginPath();pen.arc(x,y,r,a,b);pen.stroke()}
 function grad(y1,y2,...cols){let g=pen.createLinearGradient(0,y1,0,y2);cols.forEach((c,i)=>g.addColorStop(i/(cols.length-1),c));return g}
 function glow(x,y,r,c){let g=pen.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
 function star(x,y,r,c='#ffdda0',rotate=0){
  pen.save();pen.translate(x,y);pen.rotate(rotate);coat(c);
  pen.beginPath();pen.moveTo(0,-r);
  for(let i=0;i<4;i++){pen.bezierCurveTo(.1*r,-.14*r,.15*r,-.1*r,r,0);pen.rotate(PI/2)}
  pen.fill();pen.restore();
 }
 function celestial(x,y,r,c){star(x,y,r,c);star(x,y,r*.59,c,PI/4);dot(x,y,r*.1,'#fff9d3')}
 const face='Baskerville,Georgia,"Times New Roman",serif',sans='"Avenir Next",Arial,sans-serif';
 function text(str,x,y,size,font=face,col='#fff9e9',style='',max=895,spacing=0){
  pen.save();pen.font=style+' '+size+'px '+font;pen.letterSpacing=spacing+'px';pen.textAlign='center';coat(col);pen.fillText(str,x,y,max);pen.restore()
 }
 function pine(x,y,h,shade,icy){
  pen.save();pen.translate(x,y);pen.scale(h/260,h/260);
  rec(-4,-211,8,213,shade);pen.lineCap='round';
  for(let k=0;k<10;k++){
   let q=1-k/10,by=-27-k*22,bw=10+q*49;
   let s='M0 '+(by-45);
   for(let j=0;j<=9;j++){let v=j/9;s+=' L'+(-v*bw)+' '+(by-39+40*v+rnd()*8)}
   for(let j=0;j<=18;j++){let u=j/9-1;s+=' L'+(u*bw)+' '+(by+6+Math.abs(u)*3+rnd()*10)}
   s+=' L0 '+(by-45)+'Z';path(s,shade);
   if(icy)for(let side of [-1,1]){
    const xx=bw*side;path('M0 '+(by-41)+' Q'+(xx*.4)+' '+(by-20)+' '+xx+' '+(by+2)+' Q'+(xx*.4)+' '+by+' 0 '+(by-26),icy)
   }
  }pen.restore()
 }
 function house(x,y,scale,roof,wall){
  pen.save();pen.translate(x,y);pen.scale(scale,scale);
  rec(-52,-59,103,59,wall);rec(15,-99,12,38,roof);rec(13,-102,16,5,'#eff5f8');
  path('M-59 -56 L-15 -103 L60 -64 L55 -54 L-55 -48Z',roof);
  path('M-55 -56 L-15 -98 L24 -56 V0 H-55Z',wall);
  path('M-64 -55 L-15 -107 L28 -57 H18 L-15 -95 L-55 -53Z','#e8ebf1');
  path('M-15 -107 L23 -105 L66 -59 L27 -56Z',p[8]);
  for(let [a,b] of [[-40,-42],[3,-42],[33,-41],[-22,-68]]){
   glow(a+6,b+8,24,'#fbb85b88');rec(a,b,12,16,'#ffe6a6');rec(a+5,b,1.6,16,roof);rec(a,b+7,12,1.6,roof)
  }rec(-21,-30,15,30,roof);pen.restore()
 }
 function winter(){
  seed=714;stars=[];lights=[];pen=sky.getContext('2d');
  rec(0,-pad,W,H+2*pad,grad(-pad,1270,p[0],p[1],p[1],p[2]));
  glow(500,225,445,'#ffcf8621');glow(170,1077,480,'#ffb38357');
  for(let i=0;i<500;i++){
    let x=rnd()*W,y=rnd()*(1120+pad)-pad;if(x>112&&x<888&&y>275&&y<885&&rnd()>.12)continue;
    dot(x,y,.5+rnd()*1.3,'#ffedd6a0');
    if(i%9===0)stars.push([x,y,3+rnd()*7,i]);
  }
  for(let rad of [147,158,206,308,322]){
   let ang=rad<200?.78:.47;arc(500,269,rad,PI+ang,TAU-ang,'#ffd4828a',1.4)
  }
  for(let i=-8;i<=8;i++){let a=i*.115;dot(500+Math.sin(a)*158,269-Math.cos(a)*158,i%2?2:4,p[9])}
  for(let [x,y,r] of [[128,192,16],[835,283,10],[857,144,17],[145,334,8],[921,595,9],[87,556,9],[79,751,13],[842,782,8],[313,239,8],[687,239,8]])celestial(x,y,r);
  glow(500,183,111,'#f8c07177');celestial(500,175,70,'#f7d794');star(500,175,46,'#fff6cb');
  for(let n=0;n<3;n++){
   let d='M0 1250V'+(860+90*n);
   for(let i=0;i<=21;i++)d+=' L'+i*50+' '+(873+74*n+rnd()*65+52*Math.sin(i*.63+n));
   path(d+'V1250Z',[p[5],p[4],p[3]][n])
  }
  for(let i=0;i<52;i++)pine(i*21,1060+rnd()*20,35+rnd()*101,p[4]);
  path('M0 1000 Q306 961 550 1031 T1000 983 V1250 H0Z',p[6]);
  for(let i=0;i<25;i++)pine(rnd()*1000,1094,58+rnd()*95,p[3],'#f1f5ff49');
  house(153,1046,.72,p[3],p[5]);house(253,1058,1.05,p[3],p[4]);house(389,1054,.69,p[3],p[5]);house(510,1077,.82,p[4],p[3]);house(818,1064,.92,p[4],p[3]);
  path('M0 1041 Q221 1023 461 1066 Q688 1103 1000 1019 V1250 H0Z',p[8]);
  path('M0 1112 Q409 1003 1000 1113 V1250 H0Z','#eff3f9');
  path('M0 1060 Q331 1188 618 1119 T1000 1098 V1250 H0Z',p[6]);
  for(let [x,y,h] of [[12,1148,393],[102,1120,238],[935,1125,318],[997,1184,463],[843,1145,165],[227,1154,131]])pine(x,y,h,p[3],'#f4f4ff5c');
  pine(682,1125,245,p[3],'#ffffff4a');glow(682,875,72,'#f9ca6e65');celestial(682,875,30,'#ffdd83');
  for(let i=1;i<7;i++)for(let j=0;j<=i+2;j++){
    let xx=682+(j/(i+2)-.5)*(i*14+13), yy=888+i*29+Math.sin(PI*j/(i+2))*13;
    lights.push([xx,yy]);glow(xx,yy,11,'#ffd574b0');dot(xx,yy,2.6,'#ffeda6')
  }
  path('M0 1093 Q189 1100 335 1131 T1000 1088 V1250 H0Z',p[3]);
  path('M0 1093 Q189 1100 335 1131 T1000 1088',null,'#e8bf86',2);
  if(tall){
    rec(0,H-1,W,pad+2,grad(H,H+pad,p[3],p[0]));
    for(const x of [115,242,758,885]){
      let yy=x===242||x===758?-120:-24;
      path('M'+x+' '+(33-pad)+'V'+(yy-20),null,'#f9dba581',1.6);
      glow(x,yy,60,'#ffcb7738');celestial(x,yy,20,p[9]);star(x,yy,13,'#fff8d6')
    }
    for(let r of [383,393,448,466])arc(500,269,r,PI+.54,TAU-.54,'#ffe1ae6c',1.2);
    for(const r of [214,226,263])arc(500,H+310,r,PI+.22,TAU-.22,'#ffda8f82',1.6);
    for(let i=-6;i<=6;i++)celestial(500+Math.sin(i*.184)*226,H+310-Math.cos(i*.184)*226,i%3?4:8,p[9]);
    for(let i=0;i<70;i++){let x=rnd()*1000,y=H+25+rnd()*235;dot(x,y,1.4,'#ffecbf88')}
    glow(500,H+167,98,'#ffd89245');celestial(500,H+167,30,p[9]);
    text('Agenda Numerológica 2027',500,1236,32,face,'#ffeccc','italic',760,0);
  }
  pen.strokeStyle='#f6d098b8';pen.lineWidth=2;pen.strokeRect(28,28-pad,944,1194+2*pad);pen.lineWidth=1;pen.strokeRect(37,37-pad,926,1176+2*pad);
  for(let x of [37,963])for(let y of [37-pad,1213+pad])celestial(x,y,15,p[9]);
  text('NUMEROLOGÍA COTIDIANA',500,1168,22,sans,p[9],'600',801,5.2);
  // Para quien ve la postal en una historia o un chat: dónde hacer la suya.
  text('Crea la tuya en '+DIRECCION_CORTA,500,1200,18,sans,'#fff3dc','500',801,.6);
  for(let i=0;i<21500;i++){let x=rnd()*W,y=rnd()*(H+pad*2)-pad;rec(x,y,1.3,1.3,i%2?'#fff9f512':'#00000014')}
 }
 function message(){
  pen=letter.getContext('2d');pen.clearRect(0,-pad,W,H+pad*2);
  const {from,to,note,label,detail,theme}=data;
  text((data.year?'AÑO PERSONAL ':'')+wishes[theme][0]+'   ·   '+wishes[theme][1].toUpperCase(),500,263,data.year?25:24,sans,p[9],'600',805,data.year?3.5:5.5);
  text('Feliz Navidad,',500,365,88,face,'#fff8e8','',825);
  let nameSize=127;while(nameSize>52){pen.font='italic '+nameSize+'px '+face;if(pen.measureText(to||'para ti').width<=815)break;nameSize-=3}
  text(to||'para ti',500,481-(127-nameSize)*.33,nameSize,face,p[9],'italic',824);
  path('M341 532H470M530 532H659',null,'#efcf9eaf',1.6);star(500,532,13,p[9]);
  let size=46,lines=[],value=(note.trim()||'Con mis mejores deseos para este año.').replace(/\s+/g,' ');
  for(;size>24;size--){
    pen.font=size+'px '+face;lines=[];let row='';
    for(let word of value.split(' ')){
     if(pen.measureText(row+' '+word).width>797&&row){lines.push(row);row=word}
     else row+=(row?' ':'')+word;
    }
    lines.push(row);
    if(lines.length<=4&&lines.length*size*1.2<204)break;
  }
  if(lines.length>1&&lines.at(-1).length<10&&lines.at(-2).includes(' ')){
   let words=lines.at(-2).split(' ');let rest=words.pop()+' '+lines.at(-1);
   if(pen.measureText(rest).width<770){lines[lines.length-1]=rest;lines[lines.length-2]=words.join(' ')}
  }
  let middle=label?643:663;
  lines.forEach((l,i)=>text(l,500,middle+(i-(lines.length-1)/2)*size*1.19+size*.3,size,face,'#fffdf7','',800));
  text('Con cariño, '+(from||'yo'),500,label?801:837,49,face,p[9],'italic',770);
  if(label){
   pen.save();pen.beginPath();pen.roundRect(214,826,572,103,18);coat(p[0]+'f4');pen.fill();pen.strokeStyle=p[9];pen.lineWidth=1.6;pen.stroke();pen.restore();
   text(label,500,870,36,face,'#ffdc94','',532);
   text(detail,500,905,19,sans,'#fff6de','500',526,1.1)
  }
 }
 function envelope(open){
  const q=open;
  pen.save();pen.translate(500,630+q*210);pen.scale(.96,.96);
  pen.shadowColor='#02051777';pen.shadowBlur=50;pen.shadowOffsetY=24;
  rec(-408,-249,816,498,p[1]);pen.shadowColor='transparent';
  path('M-408 -249 L0 73 L408 -249Z',p[0]);
  let tip=54-560*Math.sin(q*PI*.5);
  if(tip<-249)path('M-408 -249 L0 '+tip+' L408 -249Z',grad(tip,-245,p[2],p[0]),'#ffd182',2);
  if(q>0){
   pen.save();pen.translate(0,-q*410);rec(-343,-187,686,366,'#fff2d1');pen.strokeStyle='#aa7345';pen.lineWidth=2;pen.strokeRect(-322,-166,644,325);
   celestial(0,-88,37,'#ad7221');text('Para '+(data.to||'ti'),0,9,65,face,p[0],'italic',593);text('FELIZ NAVIDAD',0,75,22,sans,p[0],'600',570,4);pen.restore()
  }
  path('M-408 -249 L0 66 L408 -249 V249 H-408 Z',grad(-249,281,p[5],p[4]),'#edcf90',2);
  path('M-408 249 L-27 -32 Q0 -52 27 -32 L408 249Z',grad(-35,291,p[4],p[1]),'#d4b471',1.7);
  if(tip>=-249)path('M-408 -249 L0 '+tip+' L408 -249Z',grad(-210,150,p[5],p[3]),'#fcdb8a',3);
  if(q<.25){
   pen.globalAlpha*=1-q*4;
   dot(0,37,75,grad(-38,116,'#f9d890','#a76424','#ffd68a'));dot(0,37,63,'#bc813b');
   arc(0,37,58,0,TAU,'#ffdf91',3);celestial(0,37,47,'#ffe6a1');
   text('Para '+(data.to||'ti'),0,187,48,face,'#ffdfae','italic',518);
  }
  pen.restore()
 }
 const clamp=t=>Math.min(1,Math.max(0,t)),ease=t=>.5-.5*Math.cos(PI*clamp(t));
 function showHeavens(t){
 let a=ease((t-1.58)/.73),end=ease((t-5.5)/1.24),opacity=a*(1-end);
 if(opacity<.001)return;
 const [num,wish]=wishes[data.theme],pts=pathsNumeros[num],cx=500,cy=556;
 pen.save();pen.globalAlpha=opacity;
 glow(cx,cy,479,p[0]+'f5');glow(cx,cy,262,p[1]+'ee');
 pen.save();pen.translate(cx,cy-(cy-175)*end);pen.scale((.61+.39*a)*(1-.927*end),(.61+.39*a)*(1-.927*end));pen.rotate(end*.28);pen.translate(-cx,-cy);
 const elapsed=t-1.55;
 const span=ease(elapsed/1.56);
 for(let k=0;k<4;k++){
  const rr=[209,216,279,290][k],start=-PI/2+elapsed*(k%2?.09:-.09)+k*.82;
  arc(cx,cy,rr,start,start+TAU*span,k===2?'#ffd690cf':'#fce5a783',k===2?1.5:.9)
 }
 let offsets=[];
 for(let k=0;k<9;k++){
  const angle=k/9*TAU-PI/2;
  offsets.push([cx+Math.cos(angle)*237,cy+Math.sin(angle)*237])
 }
 pen.save();pen.globalAlpha*=.34*span;
 for(let k=0;k<9;k++){
  let a=offsets[k],b=offsets[(k+4)%9];path('M'+a[0]+' '+a[1]+'L'+b[0]+' '+b[1],null,'#f5c77d',1)
 }
 pen.restore();
 for(let j=0;j<135*span;j++){
  const theta=-PI/2+j*TAU/135+elapsed*.048;
  let r=(j%15===0?16:j%5===0?11:5);
  path('M'+(cx+Math.cos(theta)*293)+' '+(cy+Math.sin(theta)*293)+'l'+Math.cos(theta)*r+' '+Math.sin(theta)*r,null,'#ffde99c0',j%15===0?2:1)
 }
 dot(cx,cy,208,p[0]+'c1');glow(cx,cy,206,p[5]+'71');
 for(let a=0;a<9;a++){
  const theta=a/9*TAU-PI/2;
  let x=cx+Math.cos(theta)*248,y=cy+Math.sin(theta)*248;
  pen.save();pen.globalAlpha*=ease((elapsed-.078*a)/.51);
  dot(x,y,22,p[0]);arc(x,y,21,0,TAU,'#e8c788b0',1.5);
  const digit=data.year&&a===1?11:a+1;
  if(digit===num){glow(x,y,56,'#ffd67973');dot(x,y,22,'#fed690')}
  text(String(digit),x,y+10,digit===11?27:32,face,digit===num?p[0]:'#ffe9b8');
  const bx=cx+Math.cos(theta+PI/9)*248,by=cy+Math.sin(theta+PI/9)*248;star(bx,by,6,'#f7d88e');
  pen.restore();
 }
 let progress=ease((elapsed-.61)/1.99)*(pts.length-1);
 pen.save();pen.lineCap='round';pen.shadowBlur=13;pen.shadowColor='#eebe63';pen.lineJoin='round';
 for(let j=0;j<progress;j++){
  if(num===11&&j===7)continue;
  const from=pts[j],to=pts[j+1],part=Math.min(1,progress-j);
  const x=from[0]+(to[0]-from[0])*part,y=from[1]+(to[1]-from[1])*part;
  path('M'+from.join(' ')+'L'+x+' '+y,null,'#ffdf91',4.5);
  if(j+1>=progress){glow(x,y,54,'#ffda6ae7');celestial(x,y,21)}
 }
 pen.restore();
 for(let j=0;j<=progress;j++){
  let [x,y]=pts[j];glow(x,y,20,'#fbbd47a0');star(x,y,(j%3?8:13)*(1+Math.sin(t*3+j)*.16),'#fffbdc');dot(x,y,3.4,'#fff9ce');
 }
 let ang=t*1.64;
 for(let i=0;i<2;i++){
  ang+=PI;let x=cx+Math.cos(ang)*290,y=cy+Math.sin(ang)*290;
  glow(x,y,38,'#ffc56595');celestial(x,y,15);
 }
 pen.restore();
 pen.globalAlpha*=ease((t-2.54)/.8);
 text(data.year?'TU AÑO PERSONAL':'TE DESEO',cx,895,22,sans,'#fff1d4','600',800,6);
 text(wish,cx,966,74,face,'#fff0c3','italic',424);
 text('2027   ·   AÑO UNIVERSAL 11',cx,250,19,sans,p[9],'600',730,2.45);
 pen.restore()
}

 function frame(t,animated=true){
   pen=ctx;pen.clearRect(0,-pad,W,H+pad*2);pen.globalAlpha=1;
   let r=animated?ease((t-6.21)/1.02):1,opening=animated?1-ease((t-1.29)/.82):0;
   pen.drawImage(sky,0,-pad,W,H+pad*2);
   for(let [x,y,a,i] of stars){pen.globalAlpha=.66+Math.sin(i+t*1.9)*.32;star(x,y,a,p[9])}
   pen.globalAlpha=1;
   for(let [x,y] of lights){pen.globalAlpha=.42+.4*Math.sin(t*2+x+y);glow(x,y,17,'#ffbd39cd')}
   pen.globalAlpha=1;
   let lead=((t+1)%7)/1.7;
   if(lead<1){
    let x=800-lead*600,y=50+lead*172;let g=pen.createLinearGradient(x,y,x+115,y-35);g.addColorStop(0,'#ffe29d');g.addColorStop(1,'#ffe29d00');path('M'+x+' '+y+' l115 -35',null,g,2.3);star(x,y,9)
   }
   if(opening>0){pen.globalAlpha=opening;glow(500,678,612,p[0]+'e7');envelope(ease((t-.61)/.96))}
   pen.globalAlpha=1;
   if(animated)showHeavens(t);
   if(r>0){
    pen.save();pen.globalAlpha=r;pen.translate(0,(1-r)*182);pen.drawImage(letter,0,-pad,W,H+pad*2);pen.restore();
    if(animated&&t<8.6){const f=clamp((t-5.86)/2.4);pen.globalAlpha=(1-f)*.74;for(let i=0;i<49;i++){let a=i*2.4;let rr=(1-(1-f)**3)*(235+i*10);star(500+Math.cos(a)*rr,182+Math.sin(a)*rr+199*f*f,5+i%8,p[9],a+f)}}
   }
   for(let i=0;i<113;i++){
    let x=(i*511.6+t*5+21*Math.sin(t*.63+i*7))%1000,y=((i*893.3)+t*(22+i%7*8))% (1270+pad*2)-pad;
    pen.globalAlpha=x>85&&x<901&&y>222&&y<908?.13:.55;
    dot(x,y,1.3+i%5*.52,'#ffffff')
   }
   pen.globalAlpha=1;
 }
 function tick(now){if(start===null)start=now;let t=(now-start)/1000;if(now-last>32||last<0){frame(phase==='closed'?Math.min(.48,t):t,phase!=='still');last=now}
 if(t<19&&phase!=='closed'&&!reduce)raf=requestAnimationFrame(tick)}
 function refresh(obj,mode='still'){
   cancelAnimationFrame(raf);if(obj.theme!==data.theme||(tall&&obj.label!==data.label)){p=palettes[obj.theme]||palettes[0];data={...obj};winter()}
   data={...obj};message();phase=mode;start=null;last=-1;
   frame(0,mode==='closed'||(mode==='open'&&!reduce));
   if(!reduce&&mode!=='closed')raf=requestAnimationFrame(tick)
 }
 return {refresh,frame,stop:()=>cancelAnimationFrame(raf),still:()=>{cancelAnimationFrame(raf);frame(4,false)}}
}

const wishes=[
 [7,'Intuición','Que este año te escuches más, confíes en tu intuición y encuentres tiempo para todo eso que te hace brillar.'],
 [1,'Comienzos','Que en 2027 te animes a dar ese primer paso que tanto has soñado. Yo voy contigo.'],
 [6,'Amor','Te regalo el primer plan del año. ¿Desayunamos el sábado 9 de enero? Yo invito.'],
 [2,'Unión','Que siempre tengamos una mesa donde sentarnos a compartir lo que nos pasa y lo que soñamos.'],
 [3,'Alegría','Que te sobren motivos para reír hasta que te duela la panza. Guárdame un lugar para esas tardes.'],
 [4,'Estabilidad','Que este año encuentres calma en lo cotidiano y tiempo para cuidar lo que has construido.'],
 [5,'Libertad','Que te des permiso de cambiar de rumbo, tomar ese viaje y descubrir otro lugar al que quieras volver.'],
 [8,'Abundancia','Que todo lo que has sembrado encuentre su momento de florecer. Quiero estar ahí para celebrarlo contigo.'],
 [9,'Gratitud','Gracias por los días en que me hiciste compañía sin que tuviera que pedirla. Me llevo todos esos momentos al 2027.'],
 [11,'Inspiración','Que en 2027 confíes en esa idea que te ilumina los ojos cuando la cuentas. Yo quiero verla crecer contigo.']
];
const pathsNumeros={
 1:[[425,486],[467,451],[515,411],[515,514],[515,605],[515,698],[444,698],[583,698]],
 2:[[402,489],[424,437],[498,408],[573,431],[595,492],[560,550],[491,612],[405,698],[510,698],[601,698]],
 3:[[409,440],[468,411],[545,414],[591,459],[569,515],[501,552],[567,570],[596,623],[574,680],[491,711],[423,680],[404,650]],
 4:[[569,700],[569,604],[569,506],[569,405],[503,479],[443,549],[392,612],[495,612],[611,612]],
 5:[[588,421],[508,421],[426,421],[420,482],[411,550],[483,522],[555,535],[594,595],[582,664],[514,705],[447,690],[398,644]],
 6:[[573,424],[525,409],[456,443],[409,524],[402,611],[432,681],[505,709],[570,682],[597,616],[564,552],[503,529],[443,551],[402,611]],
 7:[[391,423],[462,423],[539,423],[612,423],[571,496],[531,567],[494,633],[456,706]],
 8:[[500,551],[435,513],[419,458],[452,418],[513,405],[568,431],[580,486],[551,525],[500,551],[439,579],[403,630],[434,683],[500,706],[566,684],[597,625],[563,581],[500,551]],
 9:[[432,692],[509,682],[570,610],[597,511],[575,445],[507,408],[445,424],[404,484],[426,564],[490,590],[554,561],[597,511]]
};
pathsNumeros[11]=[-82,82].flatMap(dx=>pathsNumeros[1].map(([x,y])=>[500+dx+(x-500)*.76,y]));
'use strict';
// ───────────────────────── Interfaz de la postal ─────────────────────────
// Nada de lo que se escribe aquí sale del dispositivo: los nombres, la
// dedicatoria y el número viajan solo dentro del enlace que la persona decide
// compartir (en el fragmento #p=…, que el navegador no envía al servidor).
const root=document.documentElement.dataset;
const TIENDA='https://tienda.numerologia-cotidiana.com';
const UTM='utm_source=postal-navidad&utm_medium=referral&utm_campaign=navidad-2026';
const AGENDA=TIENDA+'/productos/agenda-numerologica-2027?'+UTM;
// Ficha de la tarjeta de regalo. Vacía mientras la tienda no la venda.
const REGALO=root.regalo?TIENDA+'/productos/'+root.regalo+'?'+UTM:'';
const canje=c=>TIENDA+'/regalo/'+encodeURIComponent(c)+'?'+UTM;
const AQUI=location.origin+location.pathname;

const $=s=>document.getElementById(s),all=s=>[...document.querySelectorAll(s)];
const safe=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const card=cielo($('postal'));
const ideas=[...wishes.map(i=>i[2]),'De todos los regalos de este año, el mejor fue compartirlo contigo. Por muchos años más.','Que la vida te regale más de esas tardes que empiezan con un café y se nos van entre risas.'];
const fields=['from','to','note'];
const fresh=()=>({theme:0,method:'wish',manual:0,day:0,month:0,from:'Ana',to:'Sofía',note:ideas[0],proposed:0});
// code: código de la tarjeta de regalo (si la hay). received: postal abierta desde un enlace.
let d=fresh(),page='',code='',received=null;
const gift=()=>!!code;

// ── Precio de la agenda ──
// Lo escribe la página con el precio vigente de la tienda (data-oferta-*). Se ve
// solo mientras la oferta siga vigente en este reloj y nunca con una tarjeta de
// regalo, porque esa agenda ya está pagada.
const pesos=v=>{const n=Number(v);return new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN',minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2}).format(n)};
function oferta(){
 const fin=Date.parse(root.ofertaFin||''),precio=Number(root.ofertaPrecio),antes=Number(root.ofertaAntes);
 if(gift()||!(fin>Date.now())||!(precio>0)||!(antes>precio))return '';
 const dia=new Intl.DateTimeFormat('es-MX',{timeZone:'America/Mexico_City',day:'numeric',month:'long'}).format(new Date(fin-1));
 return `<p class="oferta"><b>${pesos(precio)}</b> <s>${pesos(antes)}</s><span>Precio especial hasta el ${safe(dia)}</span></p>`
}

// ── Medición ──
// Igual que el resto del sitio: Google Analytics arranca sin cookies y solo las usa
// si la persona ya aceptó el aviso de cookies en numerologia-cotidiana.com.
// Nunca se mandan nombres, dedicatoria, cumpleaños ni códigos de regalo:
// la dirección se informa sin el fragmento, que es donde viajan.
function consent(){
 try{
  const m=document.cookie.split('; ').find(r=>r.startsWith('nume_consent='));if(!m)return null;
  const v=JSON.parse(decodeURIComponent(m.split('=')[1]||''));
  return v&&String(v.v)===String(root.consent)&&v.s&&typeof v.s==='object'?v.s:null
 }catch{return null}
}
function track(name,params={}){if(typeof window.gtag==='function')window.gtag('event',name,{page_location:AQUI,...params})}
(function analytics(){
 if(!root.ga)return;
 window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};
 window.gtag('consent','default',{ad_storage:'denied',analytics_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',functionality_storage:'granted',security_storage:'granted'});
 window.gtag('set','ads_data_redaction',true);
 window.gtag('set','page_location',AQUI);
 const s=consent();if(s)window.gtag('consent','update',s);
 window.gtag('js',new Date());
 window.gtag('config',root.ga,{send_page_view:false,anonymize_ip:true,page_location:AQUI});
 const tag=document.createElement('script');tag.async=true;tag.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(root.ga);document.head.appendChild(tag);
 track('page_view',{page_path:location.pathname,page_title:document.title})
})();

// ── Enlace de la postal ──
const enc=o=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
function dec(s){
 try{
  const o=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
  if(!o||typeof o!=='object')return null;
  const str=(v,max)=>typeof v==='string'?v.replace(/\s+/g,' ').trim().slice(0,max):'';
  const h=Number.isInteger(o.h)&&o.h>=0&&o.h<wishes.length?o.h:0;
  const y=[1,2,3,4,5,6,7,8,9,11].includes(o.y)&&wishes[h][0]===o.y?o.y:0;
  return {f:str(o.f,26),t:str(o.t,26),n:str(o.n,145),h,y,c:validCode(o.c)}
 }catch{return null}
}
function validCode(c){c=typeof c==='string'?c.trim().toUpperCase():'';return /^[A-Z0-9][A-Z0-9-]{7,39}$/.test(c)?c:''}
function cardLink(){
 const o={v:1,f:d.from.trim(),t:d.to.trim(),n:d.note.replace(/\s+/g,' ').trim(),h:d.theme,y:activeYear()||0};
 if(gift())o.c=code;
 return AQUI+'#p='+enc(o)
}

// El día y el mes se usan únicamente en la interfaz. El dibujo solo recibe el resultado.
const personal=[
 [1,2,'Que en 2027 te atrevas a empezar eso de lo que tanto hemos hablado. Cuenta conmigo para el primer paso.','Elige el proyecto que más te emociona y ponle fecha a un café con alguien que pueda ayudarte a empezar.'],
 [3,4,'Que en 2027 encuentres las palabras para contar tu historia y el tiempo para hacer lo que te alegra el corazón.','Dedica un día a tu proyecto creativo. Anota la primera tarea y reserva la misma hora cada semana.'],
 [4,5,'Deseo que en 2027 cada pequeño paso te acerque a esa vida que imaginas. Me encanta ver todo lo que estás construyendo.','Prueba un cambio pequeño en tu rutina durante siete días. Reserva el domingo para anotar qué funcionó.'],
 [5,6,'Que en 2027 te animes a cambiar de planes, conocer nuevos caminos y traerme un montón de historias a la vuelta.','Elige un compromiso que puedas soltar. Marca esa tarde en tu agenda y resérvala para algo que quieras probar.'],
 [6,7,'Que en 2027 recibas tanto cariño como el que nos das. Y que siempre encuentres un ratito para ti.','Agenda una mañana para ti. Escribe qué compromisos quieres mantener y en cuáles te vendría bien pedir ayuda.'],
 [7,8,'Que en 2027 tengas momentos de silencio para escucharte y la confianza de seguir lo que tu corazón ya sabe.','Anota una decisión pendiente en el trabajo. Antes de la próxima reunión, escribe qué quieres pedir y qué límite te gustaría cuidar.'],
 [8,9,'Que en 2027 veas los frutos de todo tu esfuerzo y te des tiempo para celebrarlos. ¡Yo llevo el brindis!','Haz una lista de tres pendientes. Elige el que te quite más energía y marca una fecha para terminarlo.'],
 [9,1,'Que en 2027 puedas despedirte con gratitud de lo que ya cumplió su ciclo. Aquí estoy para abrazarte en lo que sigue.','Escribe qué quieres dejar atrás y elige algo que te gustaría hacer por tu cuenta. Ponle fecha al primer paso.'],
 [11,3,'Que en 2027 confíes en esa idea que te ilumina los ojos cuando la cuentas. Yo quiero verla crecer contigo.','Escribe un sueño que ya cambió. En la página de enero, dibuja tres posibilidades nuevas y marca un día para explorar una.']
];
const months=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const daysIn=m=>[31,31,29,31,30,31,30,31,31,30,31,30,31][m];
function yearNumber(day,month){
 if(!Number.isInteger(month)||!Number.isInteger(day)||month<1||month>12||day<1||day>daysIn(month))return null;
 let n=day+month+2027;
 while(n>9&&n!==11&&n!==22)n=String(n).split('').reduce((a,b)=>a+Number(b),0);
 return n
}
// En una postal recibida no viaja el cumpleaños: solo el número ya calculado.
const activeYear=()=>received?(received.y||null):d.method==='birth'?yearNumber(d.day,d.month):null;
const contentFor=n=>personal.find(p=>p[0]===n);
function picker(el,obj,change){
 const render=()=>{
   const options=(items,selected)=>items.map((v,i)=>`<option value="${i+1}" ${i+1===selected?'selected':''}>${v}</option>`).join('');
   el.innerHTML=`<div class="dates"><label>Día<select aria-label="Día de nacimiento" id="day"><option value="0">Día</option>${options(Array.from({length:daysIn(obj.month)},(_,i)=>i+1),obj.day)}</select></label><label>Mes<select aria-label="Mes de nacimiento" id="month"><option value="0">Mes</option>${options(months,obj.month)}</select></label></div>`;
 };
 render();el.onchange=e=>{
  const key=e.target.id;obj[key]=+e.target.value;
  if(obj.day>daysIn(obj.month))obj.day=0;
  if(key==='month'){render();$('month').focus({preventScroll:true})}
  change()
 }
}
function suggested(){
 const y=activeYear();
 return y?contentFor(y)[2]:ideas[d.theme]
}
function useSuggestion(){
 d.proposed=d.theme;d.note=suggested();$('note').value=d.note
}
function showMethod(changeGuide=true){
 const birth=d.method==='birth',y=activeYear();
 $('birth').hidden=!birth;$('byWish').hidden=birth;
 all('[data-method]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.method===d.method)));
 let text='';
 if(y){
   const w=wishes[d.theme];
   text=`<div class="readout"><em>${y}</em><div><b>Año Personal ${y} · ${w[1]}</b><span>Enero de 2027 · Mes Personal ${contentFor(y)[1]}</span></div></div>`
 }else if(birth)text=`<div class="pickprompt"><span>Elige día y mes o prueba con un ejemplo.</span><button type="button" class="link" data-act="example">8 de enero ✦</button></div>`;
 if(d.proposed<0&&d.note.trim()&&(!birth||y))text+=`<div class="pickprompt">Conservamos tu texto. <button type="button" class="link" data-act="suggest">Usar deseo sugerido</button></div>`;
 $('meaning').innerHTML=text;if(changeGuide)$('guide').innerHTML=agendaPanel(y,false);
}
function chooseMethod(method,theme){
 d.method=method;
 if(theme!==undefined)d.manual=theme;
 const y=activeYear();
 d.theme=y?wishes.findIndex(w=>w[0]===y):d.manual;
 if(d.proposed>=0||!d.note.trim())useSuggestion();
 showMethod();setOffer();
 if(innerWidth>760&&(method==='wish'||y))update('open')
}
function agendaPanel(y,receive){
 const action=y?contentFor(y):null;
 const desc=y?(receive?'Tu Año Personal ':'Año Personal ')+y+'  ·  Enero es mes '+action[1]:'Un año, doce intenciones';
 return `<section class="agenda"><div class="eyebrow">${desc}</div><h3>${y?'Tu primera página de enero':'¿Cómo te acompaña la agenda?'}</h3>
 <p>${y?action[3]:'Cada mes tiene una energía distinta. Consulta el horóscopo de tu Año Personal, elige una intención y reserva un día para llevarla a cabo.'}</p>
 <div class="sample"><img alt="Portadas morada y amarilla" src="/postal-de-navidad/agenda-portadas.jpg" width="350" height="438" loading="lazy" decoding="async"><div><b>Agenda Numerológica 2027</b><p>${y?'Sigue tu Año Personal mes a mes, revisa la energía de cada semana y descubre el mensaje de cada día.':'Del horóscopo mensual a tu plan de la semana, con un mensaje para cada día.'}</p>${oferta()}<button type="button" class="link" data-act="agenda">Ver la agenda por dentro →</button></div></div></section>`
}
const lnk=(href,txt,style,dest)=>`<a class="${style}" href="${safe(href)}" target="_blank" rel="noopener" data-dest="${dest}">${txt}</a>`;
function agendaDetail(){
 modal(hdr('Numerología Cotidiana','Agenda Numerológica 2027')+
 `<img class="inside" src="/postal-de-navidad/agenda-interior.jpg" width="700" height="875" alt="Vista de la Agenda Numerológica 2027"><p>Empieza por el horóscopo de tu Año Personal. Al inicio de cada mes, consulta el Pináculo Mensual y elige una intención para escribirla en tu planeador.</p><p>Al organizar tus días, revisa la energía de la semana y deja espacio para el mensaje diario.</p>`+oferta()+
 (gift()&&received?btn('redeem','Elegir mi agenda →'):lnk(AGENDA,'Ver la agenda en la tienda →','primary','agenda'))+
 (REGALO&&!gift()&&!received?lnk(REGALO,'Regalarla a distancia con mi postal','secondary','regalo'):'')+btn('close','Volver a la tarjeta','secondary'))
}

// ── Descargas: imagen, historia vertical y video con música ──
const AudioEngine=window.AudioContext||window.webkitAudioContext;
const formats=AudioEngine&&window.MediaRecorder&&HTMLCanvasElement.prototype.captureStream?
 ['video/mp4;codecs="avc1.42E02A,mp4a.40.2"','video/mp4','video/webm;codecs="vp8,opus"','video/webm'].filter(v=>MediaRecorder.isTypeSupported(v)):[];
let recording=null,melody=null;
// La melodía se baja una sola vez; se pide al abrir la historia para que el video arranque sin espera.
function loadMelody(){
 if(!melody)melody=fetch($('music').getAttribute('src')).then(r=>{if(!r.ok)throw new Error('melodía');return r.arrayBuffer()}).catch(e=>{melody=null;throw e});
 return melody
}
function setControls(){
 const closed=page==='closed';
 $('movie').hidden=closed||!formats.length;
 $('play').textContent=closed?'✦  Abrir sobre':'↻  Ver animación';
 $('save').hidden=$('story').hidden=closed
}
function saveFile(file){
 const a=document.createElement('a'),url=URL.createObjectURL(file);
 a.href=url;a.download=file.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
}
function shareControl(file){
 const share=$('share');
 if(!share||!navigator.canShare||!navigator.share)return;
 try{
  if(!navigator.canShare({files:[file]}))return;
  share.hidden=false;share.textContent='Compartir '+(file.type.startsWith('video')?'video':'imagen');
  share.onclick=async()=>{try{await navigator.share({files:[file]});track('postal_compartida',{formato:file.type.startsWith('video')?'video':'imagen'})}catch(e){if(e.name!=='AbortError')$('storyStatus').textContent='Guarda el archivo y compártelo desde tu galería.'}}
 }catch{}
}
function storyView(){
 if(recording||!readyToRender())return;
 $('music').pause();card.stop();
 modal(`<div class="storybox"><div class="eyebrow">Historia · 9:16</div><h2>Tu postal vertical</h2>
 <canvas id="portrait" width="1080" height="1920" aria-label="Historia de Navidad para ${safe(d.to||'ti')}"></canvas>
 <div class="micro">1080 × 1920 px</div>
 ${formats.length?'<button class="primary" id="storyMovie">Descargar video con música</button>':''}
 <button class="${formats.length?'secondary':'primary'}" id="storyImage" disabled>Descargar imagen</button>
 <button class="link" hidden id="share">Compartir</button>
 <div id="storyStatus" role="status">${formats.length?'La música ya va incluida. Deja abierta esta pantalla 14 segundos.':'Tu navegador permite descargar la historia como imagen.'}</div></div>`);
 if(formats.length)loadMelody().catch(()=>{});
 const portrait=$('portrait'),art=cielo(portrait,true);
 art.refresh(drawing());art.still();
 portrait.toBlob(blob=>{
  if(!$('dialog').open||portrait!==$('portrait'))return;
  if(!blob){$('storyStatus').textContent='Prueba con otro navegador para descargar la imagen.';return}
  const file=new File([blob],'Historia-navidad-2027.png',{type:'image/png'});
  $('storyImage').disabled=!!recording;$('storyImage').onclick=()=>{shareControl(file);saveFile(file);track('postal_descarga',{formato:'historia_imagen',con_regalo:gift()})};shareControl(file)
 },'image/png');
 if($('storyMovie'))$('storyMovie').onclick=()=>saveAnimation(true)
}
$('dialog').addEventListener('close',()=>{
 if(!$('portrait'))return;
 if(recording?.tall)recording.cancel();
 $('dialogContent').replaceChildren();update()
});
// Solo la melodía incluida en la postal se mezcla con la imagen de la animación.
async function saveAnimation(tall=false){
 if(recording||!formats.length||!readyToRender())return;
 const off=document.createElement('canvas'),anim=cielo(off,tall),button=tall?$('storyMovie'):$('movie'),parts=[],copy=drawing();
 let stream,rec,loop,context,source,output,timer,finished=false;
 const status=text=>{if(tall&&$('storyStatus'))$('storyStatus').textContent=text};
 const idle=()=>{
   finished=true;recording=null;
   cancelAnimationFrame(loop);clearTimeout(timer);document.removeEventListener('visibilitychange',visibility);
   button.disabled=false;button.textContent=tall?'Descargar video con música':'↓ Guardar video';
   if(tall&&$('storyImage')){$('storyImage').disabled=false;$('share').disabled=false}
   if(rec&&rec.state!=='inactive')try{rec.stop()}catch{}
   if(source){try{source.stop()}catch{}source.disconnect()}
   if(stream)stream.getTracks().forEach(t=>t.stop());
   if(context&&context.state!=='closed')context.close().catch(()=>{});
 };
 const fail=msg=>{
   if(finished)return;
   idle();
   if(tall){status(msg);return}
   modal(hdr('Video','Vuelve a intentarlo')+'<p>'+msg+'</p>'+btn('close','Entendido'))
 };
 const failed=()=>fail('No se pudo guardar el video con música. Prueba en Safari o Chrome, o guarda la imagen.');
 function visibility(){if(document.hidden)fail('Se pausó la descarga. Vuelve a tocar el botón y deja esta pantalla abierta hasta terminar.')}
 try{
  $('music').pause();
  recording={tall,cancel:idle};
  button.disabled=true;button.textContent='Preparando la música…';
  if(tall){$('storyImage').disabled=true;$('share').disabled=true}
  document.addEventListener('visibilitychange',visibility);
  timer=setTimeout(failed,30000);
  // Activar el motor de audio dentro del gesto de la persona, sin usar altavoz ni micrófono.
  context=new AudioEngine();
  const started=context.resume();
  const [bytes]=await Promise.all([loadMelody(),started]);
  if(finished)return;
  // decodeAudioData se queda con el búfer: se le pasa una copia para poder repetir.
  const music=await context.decodeAudioData(bytes.slice(0));
  if(finished)return;
  source=context.createBufferSource();source.buffer=music;
  output=context.createMediaStreamDestination();source.connect(output);
  anim.refresh(copy,'closed');anim.stop();stream=off.captureStream(25);
  stream.addTrack(output.stream.getAudioTracks()[0]);
  for(const mimeType of formats){
    try{rec=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:tall?6500000:4200000,audioBitsPerSecond:160000});break}catch{}
  }
  if(!rec){failed();return}
  rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
  rec.onerror=failed;
  rec.onstop=()=>{
    if(finished)return;
    if(!parts.length||context.currentTime-start<13.8){failed();return}
    const type=(rec.mimeType||parts[0].type).split(';')[0],ext=type==='video/mp4'?'mp4':'webm';
    const file=new File(parts,(tall?'Historia-navidad-2027':'Mi-postal-navideña')+'.'+ext,{type});
    idle();saveFile(file);track('postal_descarga',{formato:tall?'historia_video':'video',con_regalo:gift()});
    if(tall){status('Tu video con música está listo. Si hace falta, toca «Guardar video» otra vez.');button.textContent='Guardar video · '+ext.toUpperCase();button.onclick=()=>saveFile(file);$('share').hidden=true;shareControl(file)}
  };
  status('Creando tu historia con música. Deja esta pantalla abierta.');
  rec.start();const start=context.currentTime;
  source.start(start);let prev=-100;
  const next=()=>{
    if(finished)return;
    const ms=(context.currentTime-start)*1000;
    if(ms-prev>33){prev=ms;anim.frame(ms/1000,true);button.textContent='Video con música · '+Math.min(100,Math.round(ms/140))+'%'}
    if(ms<14000)loop=requestAnimationFrame(next);else if(rec.state!=='inactive'){document.removeEventListener('visibilitychange',visibility);rec.stop()}
  };
  next()
 }catch(e){failed()}
}
$('movie').onclick=()=>saveAnimation();
$('story').onclick=storyView;

const title=()=>gift()?'Agenda 2027 con envío':'Postal navideña';
function drawing(){
 return {year:activeYear(),from:d.from.trim(),to:d.to.trim(),note:d.note,theme:d.theme,label:gift()?'Agenda Numerológica 2027':'',detail:'IMPRESA  ·  ENVÍO EN MÉXICO CUBIERTO'}
}
let sound=false;
$('sound').onclick=()=>{sound=!sound;$('sound').setAttribute('aria-pressed',String(sound));$('sound').textContent=sound?'♫ Música activa':'♫ Música';$('sound').title=sound?'Desactivar música':'Activar música al abrir';if(sound&&page!=='closed')replay();else $('music').pause()};
function update(mode='still'){
 const colors=[['#435072','#101632'],['#306963','#07292a'],['#944050','#350d20'],['#70447d','#221139'],['#a65d44','#470f20'],['#566b72','#132631'],['#307588','#0b2535'],['#936239','#351c20'],['#685c9f','#211535'],['#744088','#1a1039']][d.theme];
 $('scene').style.setProperty('--start',colors[0]);$('scene').style.setProperty('--finish',colors[1]);
 $('music').pause();
 if(mode==='open'&&sound){$('music').currentTime=0;$('music').play().catch(()=>{})}
 setControls();card.refresh(drawing(),mode);$('postal').setAttribute('aria-label',title()+' para '+(d.to||'ti')+' de '+(d.from||'quien te quiere')+'. '+d.note);
}
function goTop(preview=false){
 if(window.innerWidth<=760&&!preview)$('right').scrollIntoView({block:'start'});else window.scrollTo(0,0)
}
function setPage(key,step,body,look='still',top=true){
 if(recording)recording.cancel();page=key;$('customize').hidden=key!=='compose';document.body.classList.toggle('received',key==='opened'||key==='closed');
 $('steps').innerHTML=step;$('panel').innerHTML=body;
 $('right').focus({preventScroll:true});update(look);if(top)goTop(key==='opened'||key==='compose')
}
const btn=(act,txt,style='primary')=>`<button class="${style}" data-act="${act}">${txt}</button>`;
const hdr=(sup,t)=>`<div class="eyebrow">${sup}</div><h2>${t}</h2>`;
const fine=t=>`<p class="fine">${t}</p>`;
const press=(type,v,txt,active)=>`<button data-${type}="${v}" aria-pressed="${active}">${txt}</button>`;
function modal(body){$('dialogContent').innerHTML=body;if(!$('dialog').open)$('dialog').showModal();$('dialog').scrollTop=0}
const close=()=>$('dialog').close();
function privacy(){modal(hdr('Datos personales','Tú eliges.')+`<p>Esta página no envía correos ni guarda tus datos en un servidor. El día y el mes de cumpleaños se usan solo en tu dispositivo para calcular el Año Personal.</p>
<p>Las descargas incluyen los nombres, la dedicatoria y el número, sin correos ni cumpleaños. Si compartes tu postal por enlace, esos mismos datos viajan dentro del enlace y los ve quien lo abra.</p>
<p>Si un enlace incluye una tarjeta de regalo, quien lo tenga puede canjearla: envíalo solo a la persona que la recibe.</p>
<p>Contamos de forma anónima cuántas postales se crean, se descargan y se abren. Esa medición nunca incluye nombres, dedicatorias, cumpleaños ni códigos de regalo.</p>
<p>Consulta el <a href="https://www.numerologia-cotidiana.com/paginas/aviso-de-privacidad/" target="_blank" rel="noopener noreferrer">aviso de privacidad</a> de Numerología Cotidiana.</p>`+btn('close','Entendido'))}

// ── Quien prepara la postal ──
function wallet(own){
 return `<div class="balance"><div class="eyebrow">${own?'Tu agenda impresa':'Tu tarjeta de regalo'}</div><strong>Agenda 2027</strong><div>Un ejemplar y envío estándar en México</div></div>`
}
function setOffer(){
 all('[data-theme]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.theme===d.theme)));
 $('gift').innerHTML=gift()?wallet(false)+'<p>Personaliza la postal y envíala por enlace privado. Quien la reciba abrirá el sobre, elegirá el color de su agenda y escribirá su domicilio, sin pagar nada.</p>':'';
 $('link').textContent=gift()?'Enviar mi regalo por enlace privado →':'Enviar mi postal por enlace →';
 $('linkNote').innerHTML=gift()?'<b>Quien tenga este enlace puede canjear la agenda.</b> Envíalo solo a la persona que la recibe.':'El enlace abre tu postal con el sobre y la animación. Los nombres y la dedicatoria viajan dentro del enlace; no se guardan en ningún servidor.';
 $('count').textContent=d.note.length+' / 145';update()
}
function compose(top=true){
 setPage('compose','',$('front').innerHTML,'still',top);
 document.querySelector('.wishes').innerHTML=wishes.slice(0,9).map((w,i)=>({w,i})).sort((a,b)=>a.w[0]-b.w[0]).map(({w,i})=>press('theme',i,'<em>'+w[0]+'</em>'+w[1],i===d.theme)).join('');
 picker($('dateFields'),d,()=>chooseMethod('birth'));showMethod();
 fields.forEach(k=>{
  const el=$(k);el.value=d[k];el.addEventListener('input',()=>{d[k]=el.value;el.removeAttribute('aria-invalid');$('linkStatus').textContent='';
   if(k==='note'){$('count').textContent=d.note.length+' / 145';d.proposed=-1;showMethod(false)}
   update()
  })
 });
 $('clear').onclick=()=>{for(const k of fields)d[k]='';d.proposed=-1;d.day=0;d.month=0;d.theme=d.manual;compose(false);$('from').focus()};
 $('idea').onclick=()=>{if(d.proposed===wishes.length+1)useSuggestion();else{d.proposed=d.proposed===wishes.length?wishes.length+1:wishes.length;$('note').value=d.note=ideas[d.proposed]}showMethod();setOffer()};
 $('compose').onsubmit=e=>e.preventDefault();
 setOffer()
}
async function sendLink(){
 if(page!=='compose'||!readyToRender())return;
 for(const k of fields){
  const el=$(k),v=el.value.trim();d[k]=v;el.value=v;
  if(!v){el.setAttribute('aria-invalid','true');el.focus();$('linkStatus').textContent='Completa el campo indicado antes de enviar.';return}
 }
 update();
 const url=cardLink(),text=d.from+' preparó '+(gift()?'un regalo':'una postal de Navidad')+' para ti.';
 let medio='';
 if(navigator.share){
  try{await navigator.share({title:'Una estrella para ti',text,url});medio='compartir'}catch(e){if(e.name==='AbortError')return}
 }
 if(!medio){
  try{await navigator.clipboard.writeText(url);medio='copiar'}catch{}
 }
 if(!medio){
  modal(hdr('Enlace de tu postal','Cópialo y envíalo.')+`<textarea readonly rows="5" id="linkBox" aria-label="Enlace de tu postal">${safe(url)}</textarea>`+btn('close','Listo'));
  $('linkBox').focus();$('linkBox').select();medio='manual'
 }
 $('linkStatus').textContent=medio==='copiar'?'Enlace copiado. Pégalo en un mensaje para '+d.to+'.':medio==='compartir'?'Listo. Tu postal va en camino.':'';
 track('postal_enlace',{medio,con_regalo:gift()})
}

// ── Quien recibe la postal ──
function closedView(){
 setPage('closed','',hdr('Para '+safe(d.to||'ti'),'Llegó una sorpresa.')+
 `<div class="mail"><div class="icon">✦</div><h3>¡Hola${d.to?', '+safe(d.to):''}!</h3><p>${safe(d.from||'Alguien que te quiere')} preparó ${gift()?'un regalo':'una postal'} para ti. Abre el sobre para descubrirlo.</p>${btn('open','Abrir mi '+(gift()?'regalo':'postal')+' →')}</div>`+
 fine('Esta postal se arma en tu dispositivo con los datos del enlace. Abrirla no te inscribe a ninguna lista. ')+btn('privacy','Uso de datos','link'),'closed')
}
function opened(anim=false){
 const y=activeYear();
 setPage('opened','',hdr('De '+safe(d.from||'quien te quiere'),gift()?'Este regalo es tuyo.':'Un deseo para ti.')+
 (gift()?wallet(true)+btn('redeem','Elegir mi agenda →')+fine('Eliges el color y escribes tu domicilio en la tienda de Numerología Cotidiana. El envío estándar en México ya está cubierto.'):'<p>Guarda tu postal como imagen o prepara otra para alguien especial.</p>'+btn('save','Guardar mi postal'))+
 agendaPanel(y,true)+btn('another','Crear mi propia postal','secondary'),anim?'open':'still',anim);
 if(anim)track('postal_abierta',{con_regalo:gift()})
}

function readyToRender(){
 if(page==='compose'&&d.method==='birth'&&!activeYear()){
 $('meaning').innerHTML='<p class="hint" role="alert">Completa el día y el mes o elige un número para dedicar.</p>';
 $(d.day?'month':'day').focus();return false
 }
 return true
}
function save(){
 if(!readyToRender())return;
 if(page==='closed'){opened(true);return}
 card.still();
 const a=document.createElement('a');a.download='Mi-postal-de-Navidad.png';a.href=$('postal').toDataURL('image/png');document.body.append(a);a.click();a.remove();update();
 track('postal_descarga',{formato:'imagen',con_regalo:gift()})
}
function replay(){
 if(!readyToRender())return;
 if(page==='closed'){opened(true);return}
 if(innerWidth<=760)$('scene').scrollIntoView({block:'start'});update('open')
}
function startOver(){
 if(recording)recording.cancel();
 // Al dejar una postal recibida se quita su enlace de la barra; la tarjeta de regalo propia se conserva.
 if(received){received=null;code='';history.replaceState(null,'',location.pathname+location.search)}
 d=fresh();compose()
}
function act(a){
 if(a==='close')close();
 if(a==='privacy')privacy();
 if(a==='replay')replay();
 if(a==='story')storyView();
 if(a==='agenda')agendaDetail();
 if(a==='example'){d.day=8;d.month=1;picker($('dateFields'),d,()=>chooseMethod('birth'));chooseMethod('birth')}
 if(a==='suggest'){useSuggestion();showMethod();setOffer()}
 if(a==='save')save();
 if(a==='link')sendLink();
 if(a==='open'&&page==='closed')opened(true);
 if(a==='redeem'&&gift()){track('postal_clic_tienda',{destino:'canje'});location.assign(canje(code))}
 if(a==='another')startOver()
}
document.addEventListener('click',e=>{
 const out=e.target.closest('a[data-dest]');if(out){track('postal_clic_tienda',{destino:out.dataset.dest});return}
 const b=e.target.closest('button');if(!b)return;
 const a=b.dataset;
 if(a.act){act(a.act);return}
 if(page==='compose'){
  if(a.method)chooseMethod(a.method);
  if(a.theme!==undefined)chooseMethod('wish',Number(a.theme))
 }
});
$('customize').onclick=()=>$('right').scrollIntoView({block:'start'});
$('play').onclick=replay;$('save').onclick=save;$('close').onclick=close;$('reset').onclick=startOver;$('privacy').onclick=privacy;

// ── Arranque: postal recibida (#p=…), tarjeta de regalo propia (#regalo=…) o postal nueva ──
(function start(){
 const h=location.hash.slice(1),p=h.startsWith('p=')?dec(h.slice(2)):null;
 if(p){
  received=p;code=p.c;
  d={...fresh(),from:p.f,to:p.t,note:p.n,theme:p.h,manual:p.h,proposed:-1};
  closedView();return
 }
 if(h.startsWith('regalo='))code=validCode(decodeURIComponent(h.slice(7)));
 compose()
})();
