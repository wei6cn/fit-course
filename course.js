/* Shared by every page of the course. Clip player follows the ski course page: each clip plays only its own few seconds and loops. */
const $=id=>document.getElementById(id);

/* ---------- clips ---------- */
/* English lines for clips whose speech is not in English: video id -> [from second, to second, text] */
const SUBS={YR2vJAhdLE8:[
[339,345,"Summer or winter, skiing this slope well comes down to one thing."],
[345,357,"Even a flat-looking slope has small rolls, tilts and bumps, and you have to balance across them."],
[357,371,"A common case: the run is lower on one side, so one foot ends up lower than the other. How you manage that matters."],
[371,385,"From here: the first 50 m is a gentle start. Then the middle section is a medium slope, with the left side very slightly lower."],
[385,390,"So if you want your left and right turns to come out even…"],
[390,402,"…on the left turn the right foot is the outside foot, and it is on the higher side, so the tips come round quickly."],
[402,417,"On the other turn the left foot is on the lower side. Load it with the same timing and the turn stretches out and sags down the hill."],
[417,430,"So what do you do? Going into the left turn, with the outside foot on the high side, take a deeper line into the turn…"],
[430,434,"…so the skis don't come round too early."],
[434,443,"On the side where the left foot is lower, to finish the turn sooner, start working the outside ski earlier."],
[443,451,"The longer you wait while your weight drops, the more you sag downhill, because there is nothing underfoot to stand on."],
[451,463,"The left side is lower, so get onto the left foot earlier. Then the ski bites and the turn comes round."],
[463,477,"That is how you beat a tilted slope: change your line into one turn, and start the other foot earlier."],
[478,490,"(No talking here. Watch: his left and right turns come out the same size.)"],
[525,531,"I slipped a couple of times there. As for the line in: deeper on one side, shallower on the other."],
[531,538,"On the high side the turn comes back early, so I went in a little deeper."],
[538,549,"On the lower side I simply kept my balance. That way the turns look even, left and right, even on a one-sided slope."],
[549,564,"So before you set off, don't only think about your own movements. Plan the slope too, and you will fail far less often."]]};
let ytLoad=null,current=null,box=null,shut=false;
const side=matchMedia('(orientation:landscape) and (max-height:520px)');
function fit(){ // the player is never moved in the page, only restyled, so it keeps playing
  const on=side.matches&&!shut&&box&&box.isConnected,was=document.querySelector('.screen.full');
  if(was&&(!on||was!==box))was.classList.remove('full');
  if(on)box.classList.add('full');
  document.documentElement.classList.toggle('wide',!!on);
  if(was&&!on)setTimeout(()=>was.closest('.clip').scrollIntoView({block:'center'}),150);
}
side.addEventListener('change',()=>{shut=false;if(side.matches&&!(current&&[1,3].includes(current.getPlayerState())))box=null;fit()});
function youtube(){return ytLoad||(ytLoad=new Promise((ok,bad)=>{window.onYouTubeIframeAPIReady=ok;const x=document.createElement('script');x.src='https://www.youtube.com/iframe_api';x.onerror=()=>{ytLoad=null;x.remove();bad()};document.head.append(x)}))}
function openClip(c){
  if(c.dataset.open)return;c.dataset.open='1';
  const s=+c.dataset.s,e=+c.dataset.e,a=c.querySelector('a'),el=document.createElement('div');el.className='screen';
  el.innerHTML='<div class="frame"><div class="slot"></div><p class="wait" role="status">正在加载…</p><p class="tip" role="status" hidden>点一下画面，开始播放</p><p class="sub" lang="en" hidden></p></div><div class="bar" aria-hidden="true"><i></i></div><div class="seg"><button type="button" class="main">播放</button><button type="button">慢放</button><button type="button" class="shut">关闭</button></div>';
  a.after(el);const cues=SUBS[c.dataset.v],sub=el.querySelector('.sub'),wait=el.querySelector('.wait'),fill=el.querySelector('i'),tip=el.querySelector('.tip'),[bPlay,bSlow,bShut]=el.querySelectorAll('button');
  const fail=t=>{wait.textContent=t;wait.hidden=false;delete c.dataset.open;setTimeout(()=>{if(!c.dataset.open)el.remove()},3500)};
  let played=false;
  youtube().then(()=>{
    const p=new YT.Player(el.querySelector('.slot'),{videoId:c.dataset.v,playerVars:{start:s,end:e+1,autoplay:1,controls:0,disablekb:1,fs:0,rel:0,playsinline:1,iv_load_policy:3},events:{
      onReady:()=>{p.unMute();p.setVolume(100);p.playVideo();setTimeout(()=>{wait.hidden=true},300);
        // a phone may refuse to start a clip with sound; one tap on the picture is then enough
        let seen=-1,quiet=0;const watch=setInterval(()=>{if(played)return clearInterval(watch);const t=p.getCurrentTime(),st=p.getPlayerState();quiet=t===seen&&st!==3?quiet+1:0;seen=t;tip.hidden=quiet<5},500);
        setInterval(()=>{const t=p.getCurrentTime(),on=p.getPlayerState()===1;if(on&&(t>=e||t<s-1.5))p.seekTo(s,true);fill.style.width=Math.min(100,Math.max(0,(t-s)/(e-s)*100))+'%';if(cues){const q=cues.find(x=>t>=x[0]&&t<x[1]);sub.hidden=!q;if(q&&sub.textContent!==q[2])sub.textContent=q[2]}},100)},
      onApiChange:()=>{try{p.unloadModule('captions')}catch(x){}},
      onPlaybackRateChange:x=>{bSlow.textContent=x.data===1?'慢放':'原速'},
      onError:()=>fail('这段暂时放不了，等一下再点。'),
      onStateChange:x=>{if(x.data===0){p.seekTo(s,true);p.playVideo()}if(x.data===1){played=true;tip.hidden=true;if(p.isMuted())p.unMute();if(current&&current!==p)current.pauseVideo();current=p;if(box!==el){box=el;shut=false;fit()}}bPlay.textContent=x.data===1||x.data===3?'暂停':'播放'}}});
    // scrolled out of sight: pause
    let away=false,timer;const hide=()=>{if(away&&!el.classList.contains('full')&&p.pauseVideo)p.pauseVideo()};
    new IntersectionObserver(x=>{away=!x[x.length-1].isIntersecting;clearTimeout(timer);if(away)timer=setTimeout(hide,400)}).observe(el.querySelector('.frame'));
    p.addEventListener('onStateChange',x=>{if(x.data===1&&away){clearTimeout(timer);timer=setTimeout(hide,400)}});
    bShut.onclick=()=>{p.pauseVideo();shut=true;fit()};
    bPlay.onclick=()=>{if(p.getPlayerState()===1)p.pauseVideo();else p.playVideo()};
    bSlow.onclick=()=>{const slow=p.getPlaybackRate()===1;p.setPlaybackRate(slow?.5:1)};
  },()=>fail('现在没有网络，片段放不了。有信号时再点。'));
}
if(!/^https?:$/.test(location.protocol)){
  // opened as a file: players are blocked, so each clip opens on YouTube at its own second
  document.querySelectorAll('.clip a').forEach(a=>{a.target='_blank';a.rel='noopener'});
}else{
  document.querySelectorAll('.clip').forEach(c=>c.querySelector('a').addEventListener('click',ev=>{ev.preventDefault();openClip(c)}));
  if(document.querySelector('.clip'))youtube().catch(()=>{});
  const go=()=>{const c=/^#clip-\d+$/.test(location.hash)&&document.querySelector(location.hash);if(c){openClip(c);setTimeout(()=>c.scrollIntoView({block:'center'}),400)}};go();addEventListener('hashchange',go);
}

/* ---------- saved ticks and the after-training note (this browser only) ---------- */
const store={get(k){try{return localStorage.getItem('fit-'+k)}catch(e){return null}},set(k,v){try{localStorage.setItem('fit-'+k,v)}catch(e){}}};
document.querySelectorAll('.checks input').forEach(c=>{c.checked=store.get(c.id)==='1';c.addEventListener('change',()=>store.set(c.id,c.checked?'1':'0'))});
const log=$('log');
if(log){
  const key=log.dataset.key,blank=log.value;
  log.value=store.get(key)??blank;
  log.addEventListener('input',e=>store.set(key,e.target.value));
  $('copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(log.value);$('msg').textContent='已复制，回到对话里粘贴。'}catch(e){log.select();$('msg').textContent='没能自动复制。文字已选中，请手动复制。'}});
}
