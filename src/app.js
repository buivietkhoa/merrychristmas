"use strict";
const byId=id=>document.getElementById(id);
const originalSource='<!doctype html>\n'+document.documentElement.outerHTML;
const originalWords=byId('words').textContent;
let words=JSON.parse(originalWords);
const main=document.querySelector('main'),screenCanvas=byId('night');
const render=createShow(screenCanvas);
const stageBox=byId('stage');
let stage,giftTarget=null;
const STAR_SECONDS=4, SLOW=.7, START=11.6;
let transition=null,waitingForLetter=false;
function hitsGift(e){
  if(!giftTarget)return false;
  const bounds=screenCanvas.getBoundingClientRect();
  const sx=bounds.width/screenCanvas.width,sy=bounds.height/screenCanvas.height;
  const dx=e.clientX-bounds.left-giftTarget.x*sx;
  const dy=e.clientY-bounds.top-giftTarget.y*sy;
  // Mở rộng vùng chạm cho hộp quà nhỏ ở chân cây.
  return Math.abs(dx)<=Math.max(28,giftTarget.half*sx) &&
         Math.abs(dy)<=Math.max(28,giftTarget.half*sy);
}
function tapGift(){
  if(waitingForLetter)return;
  if(mode==='heart'){openCard();return}
  if(mode!=='galaxy'){
    setMode('galaxy');
    tip('Chạm lại vào hộp quà để mở thư',5000);
    return;
  }
  if(transition&&!paused){
    waitingForLetter=true;
    tip('Thư sẽ mở khi chòm sao hiện đủ',3200);
    return;
  }
  if(transition)finishTransition();
  openCard(true);
}
function showDialog(dlg){
  dlg.showModal();
  dlg.querySelector('.paper').scrollTop=0;
  fitEditor();
}
function fitEditor(){
  if(!editor.open || !window.visualViewport)return;
  const vv=window.visualViewport;
  editor.style.setProperty('--view',vv.height+'px');
  // Safari có thể chỉ thu nhỏ vùng nhìn thấy khi mở bàn phím.
  const keyboard=Math.max(0,window.innerHeight-vv.height);
  editor.style.top=keyboard>90?vv.offsetTop+'px':'';
  editor.style.bottom=keyboard>90?Math.max(0,keyboard-vv.offsetTop)+'px':'';
  const active=document.activeElement;
  if(editor.contains(active)&&active.matches('input,textarea')){
    active.scrollIntoView({block:'nearest',inline:'nearest'});
  }
}
window.visualViewport?.addEventListener('resize',fitEditor);
window.visualViewport?.addEventListener('scroll',fitEditor);
const card=byId('card'),editor=byId('editor'),guide=byId('guide');
const form=editor.querySelector('form'),dialogs=[card,editor,guide];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let elapsed=START,paused=reduced,last=null,raf=0;
let offset=0,mode='tree',love=0,galaxy=0;
let drag=null,velocity=0,notice,letterAt=0,reading=false;
function tip(str,ms=2800){
  const banner=byId('feedback');banner.textContent=str;banner.classList.add('active');
  clearTimeout(notice);notice=setTimeout(()=>banner.classList.remove('active'),ms);
}
function openCard(fromGift=false){
  if(dialogs.some(d=>d.open))return;
  byId('recipient').textContent=/^(gửi|to |thân gửi|tặng)/iu.test(words.to)?words.to:'Gửi '+words.to;
  byId('message').textContent=words.wish;byId('signature').textContent=words.from;
  waitingForLetter=false;letterAt=0;
  card.classList.toggle('from-gift',fromGift===true);
  if(fromGift===true&&giftTarget){
    const rect=screenCanvas.getBoundingClientRect();
    const y=rect.top+giftTarget.y*rect.height/screenCanvas.height;
    card.style.setProperty('--rise',(y-main.clientHeight/2)+'px');
  }
  byId('feedback').classList.remove('active');
  showDialog(card);
}
byId('open').onclick=tapGift;
// Không coi vuốt, cuộn hay chọn đoạn văn trong thư là một lần chạm.
const paper=card.querySelector('.paper');
let letterPress=null,closingLetter=false,closeTimer=0;
card.addEventListener('pointerdown',e=>{
  letterPress=e.isPrimary&&e.button===0
    ?{id:e.pointerId,x:e.clientX,y:e.clientY,scroll:paper.scrollTop,moved:false}
    :null;
});
function checkLetterMove(e){
  if(letterPress && e.pointerId===letterPress.id &&
     Math.hypot(e.clientX-letterPress.x,e.clientY-letterPress.y)>9)letterPress.moved=true;
}
card.addEventListener('pointermove',checkLetterMove);
card.addEventListener('pointerup',checkLetterMove);
card.addEventListener('pointercancel',()=>{letterPress=null});
function finishLetter(){
  if(!closingLetter)return;
  clearTimeout(closeTimer);
  closingLetter=false;
  card.close();
  card.classList.remove('returning');
  drag=null;velocity=0;
  setMode('tree');
}
function returnToTree(){
  if(!card.open||closingLetter)return;
  closingLetter=true;letterPress=null;
  if(reduced||paused){finishLetter();return}
  card.classList.add('returning');
  closeTimer=setTimeout(finishLetter,1000);
}
card.addEventListener('animationend',e=>{
  if(e.target===card&&e.animationName==='foldLetter')finishLetter();
});
card.addEventListener('cancel',e=>{e.preventDefault();returnToTree()});
card.addEventListener('click',e=>{
  const press=letterPress;letterPress=null;
  if(e.target.closest('.close')){returnToTree();return}
  if(e.detail!==0 && (!press||press.moved||Math.abs(paper.scrollTop-press.scroll)>3))return;
  if(window.getSelection()?.toString())return;
  returnToTree();
});
for(const dlg of dialogs){
  dlg.addEventListener('close',()=>{last=null;requestFrame()});
  if(dlg===card)continue;
  dlg.querySelector('.close').onclick=()=>dlg.close();
  dlg.addEventListener('click',e=>{
    const b=dlg.getBoundingClientRect();
    if(e.target===dlg&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))dlg.close();
  });
}
function paint(){
  giftTarget=render(elapsed,words.to,{angle:elapsed*.34+offset,love,galaxy,stage});
  const center=byId('open');
  const caption=mode==='tree'?'Tỏa sao':'Mở thư';
  if(center.title!==caption){
    center.title=caption;center.setAttribute('aria-label',caption);
    center.querySelector('span').textContent=caption;
    center.classList.toggle('stars',mode==='tree');
  }
  const action=mode==='heart'?'Trở lại cây thông':'Hiện trái tim';
  const btn=byId('magic');
  if(btn.title!==action){btn.title=action;btn.setAttribute('aria-label',action);
    btn.setAttribute('aria-pressed',String(mode==='heart'));
    btn.querySelector('span').textContent=mode==='heart'?'Cây thông':'Trái tim';
  }
}
function sizeScene(){
  const w=main.clientWidth,h=main.clientHeight;
  if(!w||!h)return;
  const mobile=stageBox.clientWidth>0&&stageBox.clientHeight>0;
  const scale=Math.min(2,devicePixelRatio||1,(mobile?1650:1950)/Math.max(w,h));
  stage=mobile?{
    left:stageBox.offsetLeft*scale, top:stageBox.offsetTop*scale,
    width:stageBox.clientWidth*scale,height:stageBox.clientHeight*scale
  }:undefined;
  screenCanvas.width=Math.max(1,Math.round(w*scale));
  screenCanvas.height=Math.max(1,Math.round(h*scale));
  paint();
}
function requestFrame(){
  if(!raf&&!paused&&!document.hidden&&!dialogs.some(d=>d.open))raf=requestAnimationFrame(advance);
}
function advance(now){
  raf=0;
  if(paused||document.hidden||dialogs.some(d=>d.open)){last=null;return}
  if(last===null)last=now;
  if(now-last>=30){
    const dt=Math.min(.16,(now-last)/1000);
    last=now;
    elapsed+=dt*SLOW;
    if(!drag){offset+=velocity*dt;velocity*=Math.exp(-3.8*dt)}
    const done=stepTransition(dt);
    paint();
    if(done&&mode==='galaxy'){
      if(waitingForLetter)openCard(true);
      else tip('Chạm hộp quà để mở thư',5000);
    }
    if(love>.99&&!reading){
      reading=true;
      if(!letterAt)tip('Chạm vào phong bì để mở thư',3600);
    }
    if(letterAt&&elapsed>=letterAt){letterAt=0;openCard()}
  }
  requestFrame();
}
function player(){
  const btn=byId('rotate');
  btn.classList.toggle('stopped',paused);
  btn.querySelector('span').textContent=paused?'Tiếp tục':'Tạm dừng';
  btn.title=paused?'Tiếp tục':'Tạm dừng';btn.setAttribute('aria-label',btn.title);
  last=null;requestFrame();
}
// Tính tiến độ theo thời gian thực. Nhịp xoay và lấp lánh dùng đồng hồ chậm riêng.
function stepTransition(dt){
  if(!transition)return false;
  const tr=transition;
  tr.time+=dt;
  const k=ramp(0,tr.duration,tr.time);
  galaxy=mix(tr.galaxy,Number(mode==='galaxy'),k);
  love=mix(tr.love,Number(mode==='heart'),k);
  if(tr.time+1e-7<tr.duration)return false;
  galaxy=Number(mode==='galaxy');love=Number(mode==='heart');
  transition=null;
  return true;
}
function finishTransition(){
  if(!transition)return;
  stepTransition(transition.duration);paint();
}
function setMode(next){
  byId('feedback').classList.remove('active');
  waitingForLetter=false;letterAt=0;reading=false;
  if(next!==mode){
    mode=next;
    transition={time:0,duration:next==='galaxy'?STAR_SECONDS:2.5,galaxy,love};
  }
  if(reduced||paused)finishTransition();
  paint();player();
}
byId('rotate').onclick=()=>{
  paused=!paused;
  player();
};
byId('magic').onclick=()=>setMode(mode==='heart'?'tree':'heart');
function resetTree(){
  drag=null;waitingForLetter=false;transition=null;reading=false;
  elapsed=START;mode='tree';offset=velocity=galaxy=love=letterAt=0;
  paint();player();
}
byId('replay').onclick=()=>{
  paused=false;resetTree();
  tip('Chạm hộp quà để hiện chòm sao',4900);
};
screenCanvas.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary)return;
  drag={x:e.clientX,start:e.clientX,y:e.clientY,at:e.timeStamp,moved:false,gift:hitsGift(e)};velocity=0;
  screenCanvas.setPointerCapture(e.pointerId);
};
screenCanvas.onpointermove=e=>{
  if(!drag||!e.isPrimary)return;
  if(Math.hypot(e.clientX-drag.start,e.clientY-drag.y)>6)drag.moved=true;
  if(!drag.moved)return;
  const diff=(e.clientX-drag.x)*5/main.clientWidth;
  offset+=diff;
  velocity=Math.max(-4,Math.min(4,diff*1000/Math.max(12,e.timeStamp-drag.at)));
  drag.x=e.clientX;drag.at=e.timeStamp;
  if(paused)paint();
};
screenCanvas.onpointercancel=()=>{drag=null;velocity=0};
screenCanvas.onpointerup=e=>{
  if(!drag||!e.isPrimary)return;
  const press=drag;drag=null;
  if(press.moved||Math.hypot(e.clientX-press.start,e.clientY-press.y)>8)return;
  if(!press.gift&&stage&&(e.clientY<stageBox.offsetTop||e.clientY>stageBox.offsetTop+stageBox.clientHeight)){showControls();return}
  tapGift();
};
document.addEventListener('keydown',e=>{
  if(editor.open||guide.open||card.open)return;
  if(e.target.tagName==='BUTTON')return;
  if(e.code==='Space'){e.preventDefault();byId('rotate').click()}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){offset+=e.key==='ArrowLeft'?-.32:.32;paint()}
  if(e.key==='Enter')tapGift();
});
const stopCamera=gestureCamera(command=>{
  if(editor.open||guide.open)return;
  if(command==='pinch'){
    if(card.open)returnToTree();else openCard();
    return;
  }
  if(card.open)return;
  if(command==='heart'){
    setMode('heart');
    if(paused)openCard();else letterAt=elapsed+5.2*SLOW;
  }else setMode(command==='palm'?'galaxy':'tree');
},v=>{
  if(dialogs.some(d=>d.open))return;
  offset+=v;if(paused)paint();
});
const full=byId('full');
full.hidden=!document.fullscreenEnabled;
full.onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  }catch{full.hidden=true}
};
document.addEventListener('fullscreenchange',()=>{
  full.title=document.fullscreenElement?'Thoát toàn màn hình':'Toàn màn hình';
  full.setAttribute('aria-label',full.title);
});
let fade;
function showControls(){
  main.classList.remove('quiet');main.classList.add('controls');clearTimeout(fade);
  fade=setTimeout(()=>{main.classList.add('quiet');main.classList.remove('controls')},3000);
}
main.addEventListener('pointermove',showControls);
main.addEventListener('pointerdown',showControls);
document.addEventListener('visibilitychange',player);
let resizing;
function scheduleSize(){
  clearTimeout(resizing);
  resizing=setTimeout(()=>{drag=null;velocity=0;sizeScene()},85);
}
window.addEventListener('resize',scheduleSize);
if(window.ResizeObserver){
  const observer=new ResizeObserver(scheduleSize);
  observer.observe(main);observer.observe(stageBox);
}

byId('edit').onclick=()=>{
  stopCamera();
  for(const key of ['to','wish','from']){
    form.elements[key].value=words[key];form.elements[key].setCustomValidity('');
  }
  showDialog(editor);
};
function saveCard(){
  const json=JSON.stringify(words,null,2).replaceAll('<','\\u003c');
  const file=new Blob([originalSource.replace(originalWords,()=>json)],{type:'text/html;charset=utf-8'});
  const url=URL.createObjectURL(file);
  const link=document.createElement('a');
  link.href=url;link.download='Noel-tang-ban.html';
  document.body.appendChild(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
form.addEventListener('keydown',e=>{
  if(e.key==='Enter' && e.target===form.elements.to && !e.isComposing){
    e.preventDefault();form.elements.wish.focus();
  }
});
form.addEventListener('input',e=>e.target.setCustomValidity(''));
form.onsubmit=e=>{
  e.preventDefault();
  for(const field of [form.elements.to,form.elements.wish]){
    if(!field.value.trim()){
      field.setCustomValidity('Bạn hãy nhập nội dung cho phần này.');
      field.reportValidity();return;
    }
  }
  const val=k=>form.elements[k].value.trim();
  words={to:val('to'),wish:val('wish'),from:val('from')};
  if(e.submitter?.name==='download')saveCard();
  editor.close();resetTree();openCard();
};
sizeScene();player();showControls();
tip('Chạm hộp quà để hiện chòm sao',5000);

// Nhạc nền: phát Last Christmas qua trình phát YouTube ẩn. Bắt đầu ở lần chạm đầu tiên (trình duyệt không cho tự phát).
(function(){
  const VIDEO_ID='KhqNTjbQ71A',VOLUME=30;
  let yt=null,ready=false,wantPlay=false,started=false;
  const holder=document.createElement('div');
  holder.style.cssText='position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:0;pointer-events:none;overflow:hidden';
  holder.innerHTML='<div id="ytMusic"></div>';
  document.body.appendChild(holder);
  window.onYouTubeIframeAPIReady=()=>{
    yt=new YT.Player('ytMusic',{
      width:'200',height:'200',videoId:VIDEO_ID,
      playerVars:{playsinline:1,controls:0,disablekb:1,rel:0,modestbranding:1},
      events:{
        onReady:()=>{ready=true;yt.setVolume(VOLUME);if(wantPlay)yt.playVideo()},
        onStateChange:e=>{if(e.data===YT.PlayerState.ENDED){yt.seekTo(0);yt.playVideo()}}
      }
    });
  };
  const api=document.createElement('script');
  api.src='https://www.youtube.com/iframe_api';
  document.head.appendChild(api);
  function start(){
    if(started)return;
    started=true;wantPlay=true;
    if(ready){yt.setVolume(VOLUME);yt.playVideo()}
    removeEventListener('pointerdown',start,true);removeEventListener('keydown',start,true);
  }
  addEventListener('pointerdown',start,true);
  addEventListener('keydown',start,true);
  document.addEventListener('visibilitychange',()=>{
    if(!ready||!started)return;
    if(document.hidden)yt.pauseVideo();else yt.playVideo();
  });
})();
