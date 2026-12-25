// Quỹ đạo thiên hà và từng hạt trên đường viền trái tim.
function destinations(tree){
  const rand=randomSource(1224);
  for(const b of tree){
    const a=TAU*rand(),r=(rand()<.44?.96+.035*(rand()+rand()-1):Math.sqrt(rand()));
    b.hx=350*r*pow(sin(a),3);
    b.hy=-21*r*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a));
    b.depth=(rand()-.5)*145*(1-r*.76);
    b.ga=b.orbit*.009+TAU*Math.floor(4*rand())/4+(rand()+rand()-1)*.51;
    b.gy=(rand()+rand()-1)*91;
  }
}
function fireworks(c,t,W,H,amount){
  if(amount<=0)return;
  const {glow,sparkle}=drawing(c);
  c.save();c.globalCompositeOperation='lighter';
  for(let i=0;i<6;i++){
    const u=(t-i*.63+500)%6.25;
    if(u>2.24)continue;
    const x=W*[.12,.87,.25,.78,.06,.92][i], y=H*[.27,.15,.10,.69,.68,.39][i];
    const color=['255,130,186','255,204,134','180,154,255'][i%3],size=Math.min(W,H)*.204;
    const rand=randomSource(i+190);
    c.globalAlpha=amount*clamp((2.24-u)*.74);glow(x,y,size*(.9+u*.2),color,.29);
    for(let j=0;j<79;j++){
      const a=TAU*j/79, v=.36+rand()*.7;
      const pos=k=>[x+size*cos(a)*v*(1-Math.exp(-2.7*k)),y+size*(sin(a)*v*(1-Math.exp(-2.7*k))+.091*k*k)];
      const [px,py]=pos(u),[ox,oy]=pos(Math.max(0,u-.09));
      c.strokeStyle='rgba('+color+',.75)';c.lineWidth=1.15;
      c.beginPath();c.moveTo(ox,oy);c.lineTo(px,py);c.stroke();
      sparkle(px,py,size*(.007+rand()*.02),'#fff1db');
    }
  }
  c.restore();
}
function letterIcon(c,x,y,size,k){
  if(k<=0)return;
  const {glow,path}=drawing(c);
  c.save();c.translate(x,y);c.scale(size/140,size/140);c.globalAlpha=k;
  glow(0,0,140,'255,118,177',.48);
  path([[-65,-23],[0,-70],[65,-23],[65,43],[-65,43]],'#b45b7c');
  c.fillStyle='#fff9eb';c.fillRect(-54,-42,108,63);
  for(let i=0;i<3;i++)path([[-36,-28+i*9],[36,-28+i*9]],null,'#cd8493',1.5);
  path([[-65,-24],[0,13],[65,-24],[65,43],[-65,43]],'#ffccd9');
  path([[-65,43],[0,-1],[65,43]],'#ffe7eb');
  c.fillStyle='#b03462';c.textAlign='center';c.font='25px serif';c.fillText('♥',0,15);
  c.restore();
}
