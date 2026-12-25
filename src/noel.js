
"use strict";
// Chữ viết tay. Tăng độ dày ở nét xuống, giảm dần ở nét hất lên.
function lettering(canvas) {
  const c = canvas.getContext('2d');
  canvas.width = 2730;
  canvas.height = 615;
  c.scale(3, 3);
  c.translate(12,45);
  c.rotate(-.067);
  c.lineCap = 'round';
  c.strokeStyle = '#fff2fa';
  function pen(x, y, ...curves) {
    let width = 1.5;
    for (const [a,b,d,e,u,v,bold=1] of curves) {
      const x0=x, y0=y;
      for (let i=1; i<=50; i++) {
        const t=i/50, s=1-t;
        const px=s*s*s*x0 + 3*t*s*s*a + 3*t*t*s*d + t*t*t*u;
        const py=s*s*s*y0 + 3*t*s*s*b + 3*t*t*s*e + t*t*t*v;
        const pressure=(py-y)/(Math.hypot(py-y,px-x)||1);
        width += (1.7 + Math.max(0,pressure)*bold*10.6-width)*.28;
        c.lineWidth=width;
        c.beginPath(); c.moveTo(x,y); c.lineTo(px,py); c.stroke();
        x=px; y=py;
      }
    }
  }
  function r(x,y) {
    c.save();c.translate(x,y);
    pen(0,-13,[8,-20,29,-46,20,-47],[12,-48,7,-27,34,-38,.22],
        [24,-25,1,22,39,-13,.93]);
    c.restore();
  }
  function tailS(x,y) {
    c.save(); c.translate(x,y);
    pen(-7,-12,[4,-21,21,-40,24,-49],[3,-30,42,-8,12,0],
        [1,4,-6,-2,0,-8,.4],[8,-16,15,10,42,-13,.34]);
    c.restore();
  }
  c.save(); c.translate(2,5);
  // Merry
  pen(31,49,[-5,45,52,-10,98,10,.45],[75,33,53,108,7,103,.65],
    [-16,101,-2,79,14,90,.45]);
  pen(96,10,[79,48,68,88,67,102],[86,75,122,24,155,8],
    [133,34,86,123,137,98],[149,91,150,87,157,79]);
  pen(151,82,[176,81,194,47,176,54],[158,61,129,133,196,86]);
  r(196,99); r(235,99);
  pen(274,86,[281,82,290,66,297,58],[284,79,263,129,315,74],
    [318,70,323,63,326,57],[298,113,276,152,251,144],
    [226,133,311,108,347,81]);
  c.restore();
  c.strokeStyle="#fff5f9";
  c.translate(370,124);
  // Christmas
  pen(86,-62,[138,-88,125,-143,64,-104,.46],[8,-68,-9,49,92,-16,1.3],
    [99,-22,107,-30,112,-36]);
  pen(89,-12,[133,-57,183,-126,158,-111],[140,-101,108,-27,97,0],
    [121,-34,162,-74,136,-27,.86],[121,1,132,11,157,-14]);
  r(157,-1);
  pen(196,-14,[204,-21,210,-31,219,-46],[209,-25,181,25,225,-12]);
  pen(226,-63,[227,-66,231,-71,232,-67],[234,-63,226,-58,226,-63,.62]);
  tailS(232,0);
  pen(271,-10,[281,-23,307,-76,313,-83],[296,-51,248,37,303,-14]);
  pen(267,-54,[275,-58,303,-56,327,-59,.16]);
  pen(302,-13,[323,-45,338,-66,311,-1],[341,-40,365,-71,337,-1],
    [366,-43,390,-63,368,-25],[352,3,367,8,388,-13]);
  pen(427,-36,[431,-67,383,-31,392,-4],[401,13,432,-51,434,-46],
    [417,-16,404,16,446,-12]);
  tailS(453,0);
  pen(487,-8,[475,10,448,19,419,20,.43],[329,26,205,4,126,28,.52],
    [95,39,143,40,202,31,.26]);
}
const TAU = Math.PI * 2;
const {sin,cos,pow} = Math;
// Hạt giống cố định giúp giữ nguyên cảnh mỗi khi trình duyệt đổi kích thước.
function randomSource(seed) {
  return () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0) / 4294967296);
}
function drawing(c) {
  const path = (points,fill,stroke,width) => {
    c.beginPath();c.moveTo(...points[0]);
    for (const p of points.slice(1)) {
      if(p.length===2) c.lineTo(...p);
      else if(p.length===4) c.quadraticCurveTo(...p);
      else c.bezierCurveTo(...p);
    }
    if(fill) {c.fillStyle=fill;c.fill()}
    if(stroke) {c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
  };
  function oval(x,y,r,h,color) {
    c.fillStyle=color; c.beginPath(); c.ellipse(x,y,r,h,0,0,TAU); c.fill();
  }
  function glow(x,y,r,rgb,a=1) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    [1,.45,.12,0].forEach((v,i)=>g.addColorStop([0,.14,.47,1][i],'rgba('+rgb+','+(a*v)+')'));
    oval(x,y,r,r,g);
  }
  function gradient(y,z,...colors) {
    const g=c.createLinearGradient(0,y,0,z);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  function sparkle(x,y,r,color) {
    const a=r*.10,b=r*.72;
    path([[x,y-r],[x+a,y-a,x+b,y],[x+a,y+a,x,y+r],[x-a,y+a,x-b,y],[x-a,y-a,x,y-r]],color);
  }
  return {path,oval,glow,gradient,sparkle};
}

const clamp=x=>Math.max(0,Math.min(1,x));
function ramp(a,b,t){
  const k=clamp((t-a)/(b-a));return k*k*(3-2*k);
}
const mix=(a,b,p)=>a+(b-a)*p;
const surface=(w,h)=>{
  const el=document.createElement('canvas'); el.width=w;el.height=h;return el;
};

// Các điểm sáng trong không gian. Mỗi cụm mọc dọc một cành rủ xuống.
function createDust(){
  const random=randomSource(25122026), noise=()=>random()+random()+random()-1.5;
  const tree=[], ribbon=[], floor=[], heart=[],sky=[];
  const count=56500;
  for(let i=0;i<count;i++){
    const layer=Math.floor(8*random()**.59);
    const branchCount=11+3*layer;
    const branch=Math.floor(random()*branchCount);
    const direction=branch*TAU/branchCount+layer*2.39;
    const length=random()**.66;
    const tip=(layer+1)/8;
    const y=174+tip*661-(1-length)*(92+tip*75)+noise()*(21+9*tip);
    const r=(9+tip*283)*(.29+.71*length)*(.94+.07*sin(13.2*branch+layer)+.09*noise());
    const a=direction+noise()*(.38-.18*length)+.16*length;
    const seed=random(), spiral=random();
    tree.push({a,r, y:Math.max(168+10*seed,y),seed,phase:random()*TAU,
      power:(.34+random()**5*4.9)*(.49+1.5*length**5)*(1.46-.43*tip),
      turn:spiral*14, launch:spiral, orbit:385*Math.sqrt(random()),
      drop:noise()*68});
  }
  for(let i=0;i<18200;i++){
    const u=random(),a=TAU*4.35*u, width=random()<.83?10:32;
    ribbon.push({u,a,r:323-303*u+noise()*width,y:848-u*658+noise()*width,
      power:.86+random()**3*4.4,phase:TAU*random()});
  }
  for(let i=0;i<9600;i++){
    const a=TAU*random(),r=random()**1.65*425;
    floor.push({a,r,y:923+noise()*(6+r*.035),power:.29+random()**6*2.9,phase:random()*TAU});
  }
  for(let i=0;i<1800;i++){
    const a=TAU*random(),s=i<780?1+noise()*.032:Math.sqrt(random());
    heart.push({x:s*48*pow(sin(a),3),y:-s*2.83*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)),
      phase:TAU*random(),p:i<780?1:.1+random()**6*2.6});
  }
  for(let i=0;i<1450;i++)sky.push({x:random(),y:random(),phase:TAU*random(),size:random()**6,s:random()});
  destinations(tree);
  return {tree,ribbon,heart,floor,sky};
}

// Trộn độ sáng của các hạt vào bốn điểm ảnh gần nhất và phủ quầng sáng.
function makeLightField(n){
  const canvas=surface(n,n),ctx=canvas.getContext('2d');
  const data=ctx.createImageData(n,n),field=new Float32Array(n*n),k=n/1000;
  const blur=[5,19,53].map(x=>surface(Math.round(n/x),Math.round(n/x)));
  const palette=new Uint8ClampedArray(4096*4);
  for(let i=0;i<4096;i++){
    const v=i/256,j=i*4;
    palette[j]=v*243;palette[j+1]=v*169;palette[j+2]=v*201;palette[j+3]=255;
  }
  function dot(x,y,energy){
    x=(x+500)*k;y*=k;
    const a=x|0,b=y|0;
    if(a<1||b<1||a>=n-1||b>=n-1)return;
    const j=b*n+a,dx=x-a,dy=y-b,e=energy*k;
    field[j]+=e*(1-dx)*(1-dy);
    field[j+1]+=e*dx*(1-dy);
    field[j+n]+=e*(1-dx)*dy;
    field[j+n+1]+=e*dx*dy;
  }
  function paint(c){
    const pixels=data.data;
    for(let i=0,j=0;i<field.length;i++,j+=4){
      const v=Math.min(4095,field[i]*256)|0,p=v*4;
      pixels[j]=palette[p];pixels[j+1]=palette[p+1];pixels[j+2]=palette[p+2];pixels[j+3]=255;
    }
    field.fill(0);
    ctx.putImageData(data,0,0);
    c.save();c.globalCompositeOperation='lighter';
    c.drawImage(canvas,-500,0,1000,1000);
    let input=canvas;
    for(let i=0;i<blur.length;i++){
      const b=blur[i],bc=b.getContext('2d');
      bc.imageSmoothingQuality='medium';
      bc.drawImage(input,0,0,b.width,b.height);
      c.globalAlpha=[.57,.67,.62][i];
      c.drawImage(b,-500,0,1000,1000);input=b;
    }
    c.restore();
  }
  return {dot,paint};
}
// Hai chuỗi sao ở hai phía của dải ngân hà. Vẽ đường nối theo từng nhịp sáng.
function starChains(c,t,rotation,amount){
  if(amount<=0)return;
  const {glow,sparkle}=drawing(c);
  const chains=[
    [[-378,273],[-285,245],[-221,262],[-155,244],[-99,155],[15,128],[-24,224],[-155,244]],
    [[-5,843],[84,743],[163,805],[239,696],[356,741]]
  ];
  c.save();
  c.translate(0,500);c.rotate(.045*sin(rotation*1.4));c.translate(0,-500);
  for(const [i,stars] of chains.entries()){
    const progress=clamp((amount-i*.12)/.88)*(stars.length-.75);
    for(let j=0;j<stars.length;j++){
      const [x,y]=stars[j],k=clamp(progress-j);
      if(k<=0)break;
      if(j+1<stars.length){
        const [u,v]=stars[j+1];
        c.globalAlpha=amount*.6;c.strokeStyle='#ffdfed';c.lineWidth=1.65;
        c.beginPath();c.moveTo(x,y);c.lineTo(mix(x,u,k),mix(y,v,k));c.stroke();
      }
      if(!i&&j===stars.length-1)continue;
      const b=.8+.2*sin(3.1*t+j*2.7+i);
      c.globalAlpha=b*clamp(k*4);
      glow(x,y,54,'255,137,195',.52);
      glow(x,y,19,'255,225,236',.76);
      sparkle(x,y,(j%3===0?18:12)*b,'#fffcf6');
    }
  }
  c.restore();
}
function displayDust(c,model,field,t,rotation,brightness,galaxy,love){
  const {dot}=field;
  const {glow,sparkle}=drawing(c);
  const highlights=[];
  const solid=(1-love)*(1-galaxy);
  const pulse=1+.035*sin(3.65*t)+.014*sin(7.3*t);
  const lean=.36*sin(rotation*.82);
  const len=cos(lean), depth=sin(lean);
  const opened=ramp(1.1,1.85,t),formed=ramp(3.9,6.35,t);
  if(opened<=0)return;
  const yaw=rotation+.55, roll=ramp(1.3,3.65,t);
  for(const b of model.tree){
    const turn=b.a+yaw,z=cos(turn);
    const forward=.45+z*.55;
    let x=sin(turn)*b.r, y=b.y+z*b.r*.114;
    let power=b.power*(.29+.86*forward)*(.82+.36*sin(b.phase+3*t));
    if(formed<1){
      const progress=ramp(1.24+b.launch*.86,2.64+b.launch*.91,t);
      if(!progress)continue;
      const gather=ramp(3.88+b.seed*.42,5.96+b.seed*.39,t);
      const spin=b.turn+t*3.4+b.phase*roll;
      const radius=progress*mix(42+b.orbit*.25,b.orbit,roll);
      const py=644+progress*(b.drop+radius*cos(spin)*.18-235*sin(roll*Math.PI)-b.launch*60);
      x=mix(sin(spin)*radius,x,gather);
      y=mix(py,y,gather);
      power=mix((.11+b.power*.39)*progress,power,gather);
    }
    if(galaxy>0){
      const a=b.ga+rotation*.88+t*.11, r=b.orbit*1.13;
      const gx=r*sin(a),gy=r*cos(a)*.52+b.gy;
      x=mix(x,gx*.952+gy*.305,galaxy);
      y=mix(y,501+gy*.952-gx*.305,galaxy);
      power=mix(power,(.17+.93*b.power)*(.54+.46*sin(b.phase+2*t)**2),galaxy);
    }
    if(love>0){
      x=mix(x,(b.hx*len+b.depth*depth)*pulse,love);
      y=mix(y,463+b.hy*pulse,love);
      power=mix(power,b.power*(.35+.46*sin(t*1.9+b.phase)**2),love);
    }
    dot(x,y,power*brightness);
    if(b.seed<.009 && power>.47){
      const f=Math.pow(.5+.5*sin(b.phase*8+4*t),12);
      if(f>.2)highlights.push([x,y,(2+6*f)*Math.min(power,1.23)]);
    }
  }
  const growth=ramp(6.5,9.3,t);
  if(growth>0&&solid>.01)for(const b of model.ribbon){
    if(b.u>growth)continue;
    const a=b.a+yaw,z=cos(a),x=sin(a)*b.r,y=b.y+z*b.r*.125;
    const side=.04+.96*ramp(-.37,.28,z);
    const p=(.82+.28*sin(b.phase+t*3))*b.power*side*brightness*solid;
    dot(x,y,p);
    if(p>1.45 && b.phase<.12)highlights.push([x,y,4+sin(b.phase+t*3)*2]);
  }
  const ground=ramp(3.35,5.6,t)*solid;
  if(ground>0)for(const b of model.floor){
    const a=b.a-yaw*.64;
    dot(sin(a)*b.r,b.y+cos(a)*b.r*.118,ground*b.power*(1-b.r/480)*(.67+.33*sin(t*1.4+b.phase)));
  }
  const showHeart=ramp(8.5,9.85,t)*solid;
  const beat=(1+.05*Math.sin(t*4))*showHeart;
  if(showHeart>0)for(const b of model.heart){
    dot(b.x*beat+(1-showHeart)*55*sin(b.phase+t*3),
      105+b.y*beat+(1-showHeart)*(58+30*cos(b.phase+t*3)),
      b.p*showHeart*(.73+.39*sin(b.phase+3*t))*brightness);
  }
  field.paint(c);
  c.save();c.globalCompositeOperation='lighter';
  // Lõi lụa mảnh theo cùng đường xoắn với những hạt sáng.
  if(growth>0&&solid>.01){
    const limit=Math.floor(growth*580);
    for(let i=0;i<=limit;i++){
      const u=i/580,a=TAU*4.35*u+yaw,z=cos(a);
      const r=323-303*u;
      if(z<-.16)continue;
      const x=sin(a)*r,y=848-u*658+z*r*.125;
      c.globalAlpha=ramp(-.16,.4,z)*brightness*.62*solid;
      glow(x,y,17,'255,96,139',.74);
      c.fillStyle='#ffe0ed';c.beginPath();c.arc(x,y,2.4,0,TAU);c.fill();
    }
    c.globalAlpha=1;
  }
  for(const [x,y,r] of highlights){
    glow(x,y,r*1.7,'255,181,209',.55);
    sparkle(x,y,r,'#fff7ff');
  }
  if(growth>0&&growth<1&&solid>.95){
    const r=323-growth*303, a=TAU*4.35*growth+yaw;
    const x=sin(a)*r, y=848-growth*658+cos(a)*r*.125;
    glow(x,y,44,'255,137,184',.96); sparkle(x,y,15,'#ffffff');
  }
  starChains(c,t,rotation,ramp(.43,1,galaxy)*(1-love));
  if(galaxy>.2){
    c.globalAlpha=galaxy;
    glow(0,501,110,'255,170,213',.79);
    sparkle(0,501,36+6*sin(t*5),'#fff3ff');
    c.globalAlpha=1;
  }
  if(showHeart){
    glow(0,105,95,'255,78,128',showHeart*.32);
    sparkle(-31*beat,105-31*beat,showHeart*(9+4*sin(t*4)),'#fff5fa');
  }
  c.restore();
}

function giftBox(c,t,stars=0){
  const p=ramp(1.02,1.86,t), fall=ramp(3.35,5.1,t);
  const {path,glow}=drawing(c);
  const size=mix(1,.64,fall)+stars*(.10+.027*sin(3*t));
  c.save();
  const y=mix(674,943,fall)+sin(3*t)*4*(1-fall);
  c.translate(0,y);c.scale(size,size);
  glow(0,-8,160,'255,125,192',.26+.43*p);
  path([[-49,-37],[-49,34],[0,46],[0,-24]],'#f7c3d4');
  path([[0,-24],[0,46],[49,34],[49,-37]],'#fff0f5');
  path([[-49,-37],[0,-50],[49,-37],[0,-24]],'#ffeff6');
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    path([[17,-29],[17,42],[30,39],[30,-32]],'#ba637f');
    c.restore();
  }
  c.save();
  c.translate(-p*(1-fall)*66,-p*(1-fall)*87);c.rotate(-.37*p*(1-fall));
  path([[-55,-53],[0,-66],[55,-53],[0,-39]],'#fff5fb');
  path([[-55,-53],[0,-39],[0,-18],[-55,-32]],'#ffd5e6');
  path([[0,-39],[55,-53],[55,-32],[0,-18]],'#ffe8f4');
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    path([[17,-44],[17,-22],[30,-25],[30,-47],[-18,-62],[-32,-58]],'#cf789a');
    path([[0,-52],[36,-103,57,-51,0,-52]],null,'#f5a6c4',6);
    path([[0,-54],[36,-105,57,-53,0,-54]],null,'#fff3fd',2.1);
    c.restore();
  }
  c.restore();
  c.globalCompositeOperation='lighter';
  glow(0,-34,94,'255,179,211',.16+.75*p*(1-fall));
  c.restore();
  return {y:y-10*size,size};
}

function createShow(canvas) {
  const c=canvas.getContext('2d',{alpha:false});
  const model=createDust(), title=surface(1,1);
  lettering(title);
  const {glow,sparkle,path}=drawing(c);
  let field,fieldSize=0;
  function dedication(t,x,y,w,to){
    const reveal=ramp(11.3,13.68,t);
    if(reveal<=0)return;
    c.save();c.translate(x,y);
    const h=w*title.height/title.width;
    c.save();c.beginPath();c.rect(-w/2-1,-h/2,w*reveal+2,h);c.clip();
    c.shadowBlur=14;c.shadowColor='#ef98bc61';
    c.drawImage(title,-w/2,-h/2,w,h);
    c.restore();
    if(reveal<1)sparkle((reveal-.5)*w,0,8,'#fff6fc');
    const r=ramp(13,14.2,t);
    c.globalAlpha=r;
    for(const sign of [-1,1])path([[sign*14,h*.62],[sign*w*.29*r,h*.62]],null,'#fcc2d793',1);
    sparkle(0,h*.62,10,'#ffddea');
    c.globalAlpha=ramp(13.59,14.85,t);
    c.textAlign='center';
    const line=/^(gửi|to\b|thân gửi|tặng)/iu.test(to)?to:'Gửi '+to;
    let font=w*.073, chunks;
    // Đo lại sau khi đổi cỡ chữ, kể cả với tên dài không chứa dấu cách.
    function wrap(){
      c.font=font+'px Georgia,"Liberation Serif",serif';
      const rows=[];
      let row='';
      for(const ch of line){
        if(row && c.measureText(row+ch).width>w*.94){
          const space=row.lastIndexOf(' ');
          const cut=space>=row.length*.5?space:row.length;
          rows.push(row.slice(0,cut));
          row=row.slice(cut).trimStart();
        }
        if(row||ch!==' ')row+=ch;
      }
      if(row)rows.push(row);
      return rows;
    }
    chunks=wrap();
    while(chunks.length>2 && font>w*.035){font*=.91;chunks=wrap()}
    c.fillStyle='#fff3f9';
    chunks.forEach((chunk,i)=>c.fillText(chunk,0,h*.62+font*(1.40+1.18*i)+9*(1-c.globalAlpha),w*.96));
    c.restore();
  }
  return function render(t,name='Gửi bạn',opt={}){
    const rotation=opt.angle??(.34*t);
    const love=opt.love??0, galaxy=opt.galaxy??0;
    const W=canvas.width,H=canvas.height;
    // Vùng vẽ chính luôn nằm giữa hai nhóm nút, kể cả khi xoay máy.
    const mobile=opt.stage;
    const {left=0,top:y0=0,width:sw=W,height:sh=H}=mobile||{};
    const cx=left+sw/2,portrait=sw/sh<1.04;
    const vertical=mobile&&portrait;
    const titleW=Math.min(sw*.83,sh*.51);
    const mailSize=Math.min(sw*.152,sh*.095);
    const treeSpan=Math.min(sw*1.29,sh*.97);
    const heartSpan=Math.min(sw*1.145,sh*.715);
    const span=vertical?mix(mix(treeSpan,Math.min(treeSpan,sw*1.055),galaxy),heartSpan,love)
      :portrait?Math.min(sw*1.15,sh*.64):Math.min(sh*(mobile ? .97:.92),sw/1540*1000);
    const unit=span/1000,mid=cx-(portrait?0:span*.364*love);
    const titleGap=Math.min(sh*.055,sw*.10);
    const groupH=heartSpan*.72+titleGap+titleW*.54+mailSize*.9;
    const heartTop=y0+(sh-groupH)*.5-heartSpan*.17;
    const top=vertical?mix(y0+sh*.49-span*.51,heartTop,love)
      :y0+(portrait?sh*(.47-.10*love)-span*.5:(sh-span)/2);
    // Giữ lại bộ đệm hạt khi cây chuyển cảnh để tránh cấp phát mỗi khung hình.
    const resolution=Math.round(Math.max(660,Math.min(mobile?1000:1240,(vertical?treeSpan:span)*1.21)));
    if(resolution!==fieldSize){field=makeLightField(resolution);fieldSize=resolution}
    c.fillStyle='#06050c';c.fillRect(0,0,W,H);
    glow(mid,top+span*.53,span*.85,'66,27,61',.25);
    const skyLight=.23+.77*ramp(1.85,5,t);
    c.fillStyle='#ffe7f2';
    for(const b of model.sky){
      const x=W*b.x+sin(.27*t+b.phase)*span*.012;
      const y=H*((b.y+.003*t*(.28+b.s))%1);
      const s=(.92+b.size*1.94)*unit;
      c.globalAlpha=skyLight*(.41+.38*sin(t*1.3+b.phase))*(.58+.42*b.size);
      if(b.size>.96 && b.s>.73)sparkle(x,y,s*2.5,'#ffe6f5');
      else c.fillRect(x,y,s,s);
    }
    c.globalAlpha=1;
    c.save();c.translate(mid,top);c.scale(unit,unit);
    displayDust(c,model,field,t,rotation,1,galaxy,love);
    c.restore();
    // Lấy mốc chân cây, độc lập với độ thu nhỏ của ngân hà.
    const anchor=vertical?treeSpan:span;
    const giftTop=vertical?y0+sh*.49-anchor*.51:top;
    const gu=anchor/1000;
    c.save();c.translate(mid,giftTop);c.scale(gu,gu);
    c.globalAlpha=(1-love);
    const gift=giftBox(c,t,galaxy);
    c.restore();
    fireworks(c,t-22.6,W,H,ramp(.47,1,love));
    if(love>0){
      const x=portrait?mid:cx+span*.368;
      const y=vertical?heartTop+heartSpan*.89+titleGap+titleW*.11
        :portrait?Math.min(H*.68,top+span*.965):top+span*.398;
      const w=vertical?titleW:portrait?Math.min(W*.83,H*.44):span*(mobile ? .71:.666);
      dedication(11.3+love*4.24,x,y,w,name);
      const size=vertical?mailSize:portrait?Math.min(W*.136,H*.071):span*(mobile ? .14:.117);
      const ey=vertical?y+w*.43+size*.54:portrait?Math.min(H*.853,y+w*.39+size*.22):y+span*(mobile ? .399:.342);
      const open=ramp(.92,1,love);
      letterIcon(c,x,ey+size*.045*sin(t*2.8),size,open);
    }
    // Tâm và kích thước của hộp quà trong chính khung hình vừa vẽ.
    if(love<.45){
      return {x:mid,y:giftTop+gu*gift.y,half:gu*gift.size*70};
    }
    return null;
  };
}
