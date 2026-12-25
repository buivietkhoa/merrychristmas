// Ước lượng cử chỉ từ khoảng cách giữa các mốc ngón tay, chuẩn hóa theo lòng bàn tay.
function handPose(hands,aspect=1){
  if(!hands.length)return '';
  const dist=(a,b)=>Math.hypot((a.x-b.x)*aspect,a.y-b.y);
  const palm=h=>Math.max(.015,dist(h[0],h[9]),dist(h[5],h[17]));
  const h=hands[0],scale=palm(h);
  if(hands.length>1){
    const g=hands[1],unit=(scale+palm(g))/2;
    if(dist(h[8],g[8])<.76*unit && dist(h[4],g[4])<.76*unit &&
       (h[4].y+g[4].y-h[8].y-g[8].y)>.52*unit &&
       dist(h[0],g[0])>1.08*unit)return 'heart';
  }
  const extended=[8,12,16,20].filter(i=>dist(h[i],h[0])>dist(h[i-2],h[0])*1.23);
  if(extended.length===0 && [8,12,16,20].every(i=>dist(h[i],h[0])<1.37*scale))return 'fist';
  if(dist(h[4],h[8])<.33*scale)return 'pinch';
  if(extended.length===4)return 'palm';
  return '';
}
function gestureCamera(receive,move){
  const video=byId('webcam'),start=byId('startCamera'),guide=byId('guide');
  const control=byId('gesture'),status=byId('handState'),tracking=byId('tracking');
  const error=byId('cameraError');
  let stream=null,model=null,timer=0,epoch=0,loading=false;
  let pose='',since=0,acted=false,lastX=null,lastAt=0,frame=-1;
  function stop(){
    ++epoch;clearTimeout(timer);
    stream?.getTracks().forEach(track=>track.stop());
    stream=null;video.srcObject=null;
    model?.close();model=null;
    loading=false;tracking.hidden=true;
    control.classList.remove('active');start.disabled=false;
    start.textContent='Bật camera';pose='';acted=false;lastX=null;frame=-1;
  }
  function fail(msg){
    stop();error.textContent=msg;
    if(!guide.open)tip(msg,5100);
  }
  function check(){
    if(!stream||!model)return;
    try{
      if(video.readyState>=2&&video.currentTime!==frame){
        frame=video.currentTime;
        const now=performance.now();
        const result=model.detectForVideo(video,now);
        const hands=result.landmarks||[],candidate=handPose(hands,video.videoWidth/video.videoHeight);
        if(hands.length){
          const x=1-hands[0][9].x;
          if(lastX!==null&&now-lastAt<450&&hands.length===1&&candidate!=='pinch'){
            const delta=x-lastX;
            if(Math.abs(delta)>.005 && Math.abs(delta)<.23)move(delta*6.3);
          }
          lastX=x;lastAt=now;
        }else lastX=null;
        if(candidate!==pose){pose=candidate;since=now;acted=false}
        status.textContent=({heart:'Trái tim',pinch:'Chụm tay',fist:'Nắm tay',palm:'Xòe tay'})[pose]||
          (hands.length?'Đã thấy tay':'Đưa tay vào khung hình');
        if(pose&&!acted&&now-since>410){
          acted=true;receive(pose);
        }
      }
    }catch(e){fail('Không nhận được cử chỉ. Bạn vẫn có thể dùng chuột hoặc chạm.');return}
    if(stream)timer=setTimeout(check,88);
  }
  async function enable(){
    if(!navigator.mediaDevices?.getUserMedia||!window.isSecureContext){
      error.textContent='Hãy mở trang bằng HTTPS hoặc localhost để dùng camera.';return;
    }
    const id=++epoch;
    loading=true;start.disabled=true;start.textContent='Đang tải bộ nhận diện…';error.textContent='';
    let deadline=setTimeout(()=>{
      if(epoch===id)fail('Chưa tải được bộ nhận diện. Hãy kiểm tra mạng hoặc dùng chuột và cảm ứng.');
    },35000);
    try{
      const cdn='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
      const {FilesetResolver,HandLandmarker}=await import(cdn+'/vision_bundle.mjs');
      if(id!==epoch)return;
      const files=await FilesetResolver.forVisionTasks(cdn+'/wasm');
      if(id!==epoch)return;
      const detector=await HandLandmarker.createFromOptions(files,{
        baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'},
        runningMode:'VIDEO',numHands:2,minHandDetectionConfidence:.58,minTrackingConfidence:.5
      });
      if(id!==epoch){detector.close();return}
      model=detector;
      clearTimeout(deadline);
      start.textContent='Đang chờ quyền camera…';
      const feed=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:640},height:{ideal:480}}});
      if(id!==epoch){feed.getTracks().forEach(track=>track.stop());return}
      stream=feed;video.srcObject=stream;
      await video.play();
      if(id!==epoch)return;
      stream.getVideoTracks()[0].onended=()=>{if(id===epoch)stop()};
      loading=false;tracking.hidden=false;control.classList.add('active');
      guide.close();receive('start');check();
    }catch(e){
      if(id===epoch)fail(e.name==='NotAllowedError'?'Camera chưa được cấp quyền. Bạn có thể dùng chuột hoặc chạm.':
        'Không mở được camera hoặc không tải được MediaPipe. Kiểm tra mạng rồi thử lại.');
    }finally{clearTimeout(deadline)}
  }
  control.onclick=()=>{
    if(stream){stop();tip('Đã tắt camera');return}
    error.textContent='';showDialog(guide);
  };
  guide.addEventListener('close',()=>{if(loading)stop()});
  start.onclick=enable;
  byId('stopCamera').onclick=stop;
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  window.addEventListener('pagehide',stop);
  return stop;
}
