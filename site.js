
(function(){
'use strict';
if('scrollRestoration' in history)history.scrollRestoration='manual';
var TITLES={'home':'Deseret One','deseret-alphabet':'Deseret Spelling System | Deseret One','divine-science':'Divine Science | Deseret One','creation-science':'Material Science | Deseret One','conflict-law':'Conflict Law | Deseret One','library':'Library | Deseret One','history':'History | Deseret One','about':'About | Deseret One','current-affairs':'Current Affairs | Deseret One','not-found':'Page Not Found | Deseret One'};
var ROUTES={'/':'home','/home':'home','/deseret-alphabet':'deseret-alphabet','/deseret-system-project':'deseret-alphabet','/deseret-spelling-system':'deseret-alphabet','/learn':'deseret-alphabet','/divine-science':'divine-science','/divinology':'divine-science','/creation-science':'creation-science','/conflict-law':'conflict-law','/library':'library','/history':'history','/about':'about','/current-affairs':'current-affairs'};
function show(id,target){
  if(!document.getElementById(id))id='not-found';
  document.querySelectorAll('.page').forEach(function(p){p.hidden=p.id!==id;});
  document.title=TITLES[id]||'Deseret One';
  if(target){var el=document.getElementById(target);if(el){if(el.tagName==='DETAILS')el.open=true;el.scrollIntoView();return;}}
  window.scrollTo(0,0);
}
function routeFromLocation(){
  var r=new URLSearchParams(location.search).get('route')||(location.hash?'/'+location.hash.slice(1):location.pathname);
  show(ROUTES[r]||ROUTES[r.replace(/\/$/,'')]||'not-found');
}
document.querySelectorAll('#library details.article-box').forEach(function(d){d.addEventListener('toggle',function(){if(d.open)document.querySelectorAll('#library details.article-box[open]').forEach(function(o){if(o!==d)o.open=false;});});});
document.addEventListener('click',function(e){
  var lh=e.target.closest&&e.target.closest('#library .article h3');
  if(lh){lh.closest('.article').classList.toggle('open');return;}
  var a=e.target.closest('[data-go]');if(!a)return;
  e.preventDefault();
  var id=a.getAttribute('data-go'),target=a.getAttribute('data-target');
  history.pushState(null,'',a.getAttribute('href'));
  show(id,target);
  if(window.__deseretOn)window.__applyDeseret();
});
window.addEventListener('popstate',routeFromLocation);
window.addEventListener('load',function(){if(!location.hash)window.scrollTo(0,0);});
document.querySelectorAll('.practice-toggle').forEach(function(btn){
  btn.addEventListener('click',function(){
    var g=document.getElementById(btn.getAttribute('data-gloss'));
    if(!g)return;
    g.hidden=!g.hidden;
    btn.textContent=g.hidden?'Show the English':'Hide the English';
    btn.setAttribute('aria-pressed',String(!g.hidden));
  });
});
var trDir=document.getElementById('translatorDirection');
var trDialect=document.getElementById('translatorDialect');
var trIn=document.getElementById('translatorInput');
var trOut=document.getElementById('translatorOutput');
var trInLabel=document.getElementById('translatorInputLabel');
var trOutLabel=document.getElementById('translatorOutputLabel');
var TR_OPTS={flapMode:'t',flappedTAsD:false,schwaAsFoot:true,clusterStrictness:'strong',reduceTlDlClusters:true,insertDlSeparator:false,ligatures:true,syllabicValues:true};
function runTranslator(){
  if(!trDir||!trIn||!trOut)return;
  var text=trIn.value;
  if(trDir.value==='de-en'){
    trInLabel.textContent='Deseret';
    trOutLabel.textContent='English';
    trOut.value=(window.deseretReverseText&&text)?window.deseretReverseText(text,trDialect?trDialect.value:'general-us',TR_OPTS).text:'';
  }else{
    trInLabel.textContent='English';
    trOutLabel.textContent='Deseret';
    var result='';
    if(text&&window.daSchwaTextVariants){
      var variants=window.daSchwaTextVariants(text,trDialect?trDialect.value:'general-us',TR_OPTS);
      result=(variants&&variants[0])||'';
    }
    if(text&&!result&&window.translateText)result=window.translateText(text,trDialect?trDialect.value:'general-us',TR_OPTS);
    trOut.value=result;
  }
}
if(trDir&&trIn){
  trDir.addEventListener('change',runTranslator);
  if(trDialect)trDialect.addEventListener('change',runTranslator);
  trIn.addEventListener('input',runTranslator);
}

var modeBtn=document.getElementById('deseretMode');
if(modeBtn&&typeof window.translateText==='function'){
  var SKIP='script,style,textarea,input,select,option,svg,.gl,.practice-line,.practice-gloss,.letters-table,.translator,#deseretMode,#deseretModeSide,.banner';
  var deseretCache={},deseretOn=false;
  function toDeseret(text){
    var dialect=trDialect?trDialect.value:'general-us';
    if(typeof window.daSchwaTextVariants==='function'){
      try{
        var v=window.daSchwaTextVariants(text,dialect,TR_OPTS);
        if(v&&v.length&&typeof v[0]==='string')return v[0];
      }catch(e){}
    }
    return window.translateText(text,dialect,TR_OPTS);
  }
  function collectText(root){
    var out=[],walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{
      acceptNode:function(n){
        if(!n.nodeValue||!/[A-Za-z]/.test(n.nodeValue))return NodeFilter.FILTER_REJECT;
        if(n.parentElement&&n.parentElement.closest(SKIP))return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var n;while((n=walk.nextNode()))out.push(n);
    return out;
  }
  function visibleRoots(){
    var roots=[document.querySelector('.topbar')];
    document.querySelectorAll('.page:not([hidden])').forEach(function(p){roots.push(p);});
    return roots.filter(Boolean);
  }
  function applyDeseret(){
    var nodes=[];
    visibleRoots().forEach(function(root){
      var key=root.id||root.className;
      if(!deseretCache[key])deseretCache[key]=collectText(root).map(function(n){return{node:n,en:n.nodeValue,de:null};});
      nodes=nodes.concat(deseretCache[key]);
    });
    nodes.forEach(function(r){
      if(r.de===null){
        try{r.de=toDeseret(r.en);}
        catch(e){r.de=r.en;}
      }
      r.node.nodeValue=r.de;
    });
  }
  function resetDeseret(){
    Object.keys(deseretCache).forEach(function(k){
      deseretCache[k].forEach(function(r){r.node.nodeValue=r.en;});
    });
  }
  var sideBtn=document.getElementById('deseretModeSide');
  function toggleDeseret(){
    deseretOn=!deseretOn;
    if(deseretOn)applyDeseret();
    else resetDeseret();
    document.body.classList.toggle('de-mode',deseretOn);
    [modeBtn,sideBtn].forEach(function(b){
      if(!b)return;
      b.setAttribute('aria-pressed',String(deseretOn));
      var label=b.querySelector('.cta-label');
      if(label)label.textContent=deseretOn?'Read in English':'Read in Deseret';
    });
  }
  window.__applyDeseret=applyDeseret;
  modeBtn.addEventListener('click',function(){toggleDeseret();window.__deseretOn=deseretOn;});
  if(sideBtn)sideBtn.addEventListener('click',function(){toggleDeseret();window.__deseretOn=deseretOn;});
}
var funBtn=document.getElementById('bannerTime');
if(funBtn)funBtn.addEventListener('click',function(){
  var on=document.body.classList.toggle('banner-time');
  funBtn.setAttribute('aria-pressed',String(on));
});
(function(){
  var b=document.querySelector('.banner');if(!b)return;
  function sky(){
    var h=new Date().getHours(),c='sky-day';
    if(h>=5&&h<8)c='sky-dawn';else if(h>=17&&h<20)c='sky-dusk';else if(h>=20||h<5)c='sky-night';
    b.classList.remove('sky-dawn','sky-day','sky-dusk','sky-night');b.classList.add(c);
  }
  sky();setInterval(sky,60000);
})();
routeFromLocation();
})();

;

(function(){
var player=null,ready=false,playing=false,started=false,track=0;
var PLAYLISTS={motivational:['OUh6l_bUDwk','sZvUjhPocdw','yRYRmEpQGm0','rYDy8qNFp8M'],reflective:['1btD6gXM0Hg','ZVgHPSyEIqk','Zz-DJr1Qs54','G6Kspj3OO0s','ImKY6TZEyrI','NWE4ddnlNKA'],hopeful:['i-lopBXRswQ','zP4yUocR_Vc'],scholastic:['UrjSkS2NskI']};
var TRACK_STARTS={'UrjSkS2NskI':1192};
var musicType='scholastic',TRACKS=PLAYLISTS[musicType];
var autoPlayPending=!(window.matchMedia&&window.matchMedia('(max-width:38rem)').matches),fadeTimer=null,autoTryAt=0,autoMuted=false,unmuteTried=false,unmuteTryAt=0;
function loadTrack(i){var id=TRACKS[i];if(TRACK_STARTS[id])player.loadVideoById({videoId:id,startSeconds:TRACK_STARTS[id]});else player.loadVideoById(id);}
function cueTrack(i){var id=TRACKS[i];if(TRACK_STARTS[id])player.cueVideoById({videoId:id,startSeconds:TRACK_STARTS[id]});else player.cueVideoById(id);}
function fadeIn(){if(!player||!player.setVolume)return;if(fadeTimer)clearInterval(fadeTimer);var v=0;try{player.setVolume(0);}catch(e){}fadeTimer=setInterval(function(){v+=2;if(v>=56){v=56;clearInterval(fadeTimer);fadeTimer=null;}try{player.setVolume(v);}catch(e){clearInterval(fadeTimer);fadeTimer=null;}},140);}
function tryUnmuteFade(){if(!player)return;unmuteTried=true;unmuteTryAt=Date.now();try{player.unMute();}catch(e){}fadeIn();setTimeout(function(){if(playing)autoMuted=false;},3500);}
function startAutoPlay(force){if(!autoPlayPending||playing)return;if(document.body.classList.contains('mary-on')||document.body.classList.contains('nature-on'))return;if(!ready||!player){wantPlay=true;return;}var now=Date.now();if(!force&&now-autoTryAt<1500)return;autoTryAt=now;started=true;try{player.setVolume(0);if(force){autoMuted=false;player.unMute();}else{autoMuted=true;player.mute();}}catch(e){}loadTrack(track);btn.classList.add('spinning');btn.classList.remove('paused');}
var MARY_TRACKS=['Q5lf2ColqEE','Y98Ic6GfeuI','PTw3hH3UrPM','q4d-MvKyafc','LkyMGgLpmKU'];var maryTrack=0;
function maryNextSong(){
  var host=document.getElementById('maryYt');if(!host)return;
  var f=document.getElementById('maryFrame'),cur='';
  if(f){var m=(f.getAttribute('src')||'').match(/embed\/([\w-]{11})/);if(m)cur=m[1];}
  var i=MARY_TRACKS.indexOf(cur);
  maryTrack=(i>=0)?(i+1)%MARY_TRACKS.length:1;
  host.innerHTML='<iframe id="maryFrame" src="https://www.youtube.com/embed/'+MARY_TRACKS[maryTrack]+'?autoplay=1&playsinline=1&rel=0&controls=0&enablejsapi=1&origin='+encodeURIComponent(location.origin)+'" allow="autoplay; encrypted-media"></iframe>';
  btn.classList.add('spinning');btn.classList.remove('paused');
  btn.setAttribute('aria-pressed','true');btn.setAttribute('aria-label','Play a different song');
  var nf=document.getElementById('maryFrame');
  function vol(){var speaking=(window.__maryAudio&&!window.__maryAudio.paused)||(window.__witAudio&&!window.__witAudio.paused);
    if(nf&&nf.contentWindow)nf.contentWindow.postMessage(JSON.stringify({event:'command',func:'setVolume',args:[speaking?12:56]}),'*');}
  if(nf)nf.addEventListener('load',function(){vol();setTimeout(vol,600);});
}
window.__maryNextSong=maryNextSong;
var btn=document.getElementById('cdPlayer');
var wantPlay=false;
function setMusicType(type){
  if(!PLAYLISTS[type]||type===musicType)return;
  userChoseGenre=true;
  autoPlayPending=false;autoMuted=false;if(fadeTimer){clearInterval(fadeTimer);fadeTimer=null;}musicType=type;TRACKS=PLAYLISTS[type];track=0;
  var sel=document.getElementById('musicTypeSelect');if(sel){sel.value='';sel.selectedIndex=0;}
  if(ready&&player){
    if(playing){try{player.unMute();player.setVolume(56);}catch(e){}loadTrack(0);}
    else{try{cueTrack(0);}catch(e){}started=false;btn.classList.add('paused');btn.setAttribute('aria-pressed','false');btn.setAttribute('aria-label','Play music');}
  }else{started=false;}
}
var typeSel=document.getElementById('musicTypeSelect');
if(typeSel)typeSel.addEventListener('change',function(){var v=typeSel.value;setMusicType(v);typeSel.value='';typeSel.selectedIndex=0;});
window.__musicType=function(){return musicType;};
/*musicConfigStart*/
var defaultGenre='scholastic',userChoseGenre=false;
function musicSlug(name){return String(name||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')||'genre';}
function musicTrackList(list){
  if(!Array.isArray(list)||!list.length)return null;
  var ids=[],starts={};
  for(var i=0;i<list.length;i++){
    var t=list[i],id=(typeof t==='string')?t:(t&&t.id);
    if(!/^[A-Za-z0-9_-]{11}$/.test(id||''))return null;
    ids.push(id);
    var s=(t&&typeof t==='object')?Number(t.start):0;
    if(s>0&&isFinite(s))starts[id]=Math.floor(s);
  }
  return{ids:ids,starts:starts};
}
function applyMusicConfig(cfg){
  if(!cfg||!Array.isArray(cfg.genres)||!cfg.genres.length)return false;
  var playlists={},starts={},names={},order=[];
  for(var i=0;i<cfg.genres.length;i++){
    var g=cfg.genres[i];if(!g||!g.name)return false;
    var parsed=musicTrackList(g.tracks);if(!parsed)return false;
    var slug=musicSlug(g.name),base=slug,n=2;
    while(playlists[slug]){slug=base+'-'+n;n++;}
    playlists[slug]=parsed.ids;names[slug]=String(g.name);order.push(slug);
    for(var id in parsed.starts)starts[id]=parsed.starts[id];
  }
  var def=musicSlug(cfg.defaultGenre);
  if(!playlists[def])def=order[0];
  PLAYLISTS=playlists;TRACK_STARTS=starts;defaultGenre=def;
  var sel=document.getElementById('musicTypeSelect');
  if(sel){
    sel.innerHTML='';
    var ph=document.createElement('option');ph.value='';ph.textContent='Genre';ph.selected=true;ph.disabled=true;ph.hidden=true;sel.appendChild(ph);
    order.forEach(function(slug){var o=document.createElement('option');o.value=slug;o.textContent=names[slug];sel.appendChild(o);});
    sel.selectedIndex=0;
  }
  var mary=musicTrackList(cfg.maryTracks);
  if(mary){MARY_TRACKS=mary.ids;window.__MARY_TRACKS=mary.ids;}
  var nature=musicTrackList(cfg.natureTrack?[cfg.natureTrack]:null);
  if(nature)window.__NATURE_TRACK=nature.ids[0];
  if(cfg.autoplay===false){
    autoPlayPending=false;
    if(autoMuted&&playing&&ready&&player){try{player.pauseVideo();}catch(e){}playing=false;autoMuted=false;btn.classList.add('paused');btn.classList.remove('spinning');}
  }
  if(!userChoseGenre&&!playing&&!started){
    musicType=def;TRACKS=PLAYLISTS[def];track=0;
    if(ready&&player&&!autoPlayPending){try{cueTrack(0);}catch(e){}}
  }else if(PLAYLISTS[musicType]){
    TRACKS=PLAYLISTS[musicType];if(track>=TRACKS.length)track=0;
  }
  return true;
}
window.__applyMusicConfig=applyMusicConfig;
if(window.fetch)fetch('/music.json?v='+Date.now(),{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('no music.json');return r.json();}).then(function(cfg){applyMusicConfig(cfg);}).catch(function(){});
/*musicConfigEnd*/

function makePlayer(){
  if(player||typeof YT==='undefined'||!YT.Player)return;
  player=new YT.Player('ytHidden',{height:'1',width:'1',videoId:TRACKS[0],
    playerVars:{playsinline:1,origin:location.origin},
    events:{onReady:function(){ready=true;if(wantPlay||autoPlayPending){var forced=wantPlay;wantPlay=false;startAutoPlay(forced);}else{try{cueTrack(track);}catch(e){}}},
      onStateChange:function(e){
        if(e.data===YT.PlayerState.PLAYING){var wasPlaying=playing;playing=true;autoPlayPending=false;btn.classList.add('spinning');btn.classList.remove('paused');if(autoMuted&&!unmuteTried)tryUnmuteFade();else if(!wasPlaying&&musicType===defaultGenre&&track===0&&!fadeTimer){try{if(player.getVolume&&player.getVolume()<56)fadeIn();}catch(err){}}}
        else if(e.data===YT.PlayerState.PAUSED){playing=false;if(autoMuted&&Date.now()-unmuteTryAt<3500){if(fadeTimer){clearInterval(fadeTimer);fadeTimer=null;}try{player.mute();player.setVolume(0);}catch(err){}player.playVideo();btn.classList.add('spinning');btn.classList.remove('paused');btn.setAttribute('aria-pressed','true');btn.setAttribute('aria-label','Pause music');return;}if(btn.classList.contains('spinning'))btn.classList.add('paused');}
        else if(e.data===YT.PlayerState.ENDED){track=(track+1)%TRACKS.length;loadTrack(track);return;}
        else return;
        btn.setAttribute('aria-pressed',String(playing));
        btn.setAttribute('aria-label',playing?'Pause music':'Play music');
      },
      onError:function(){track=(track+1)%TRACKS.length;loadTrack(track);}}});
}
window.onYouTubeIframeAPIReady=makePlayer;
if(typeof YT!=='undefined'&&YT.Player)makePlayer();
else{var tag=document.createElement('script');tag.src='https://www.youtube.com/iframe_api';document.head.appendChild(tag);}
window.__cdOff=function(){autoPlayPending=false;autoMuted=false;wantPlay=false;if(fadeTimer){clearInterval(fadeTimer);fadeTimer=null;}if(ready&&playing)player.pauseVideo();playing=false;btn.classList.add('paused');};
['pointerdown','keydown','touchstart'].forEach(function(ev){window.addEventListener(ev,function(e){if(e.target&&e.target.closest&&e.target.closest('#cdPlayer,#musicTypeSelect,#maryBtn,#natureBtn'))return;if(autoMuted&&playing){autoMuted=false;tryUnmuteFade();return;}if(!autoPlayPending||playing)return;startAutoPlay(true);},{passive:true});});
btn.addEventListener('click',function(){
  if(document.body.classList.contains('nature-on')&&window.__natureDiscToggle){window.__natureDiscToggle();return;}
  if(document.body.classList.contains('mary-on')){maryNextSong();return;}
  if(autoMuted&&playing){autoMuted=false;tryUnmuteFade();return;}if(autoPlayPending&&!playing){if(!ready&&wantPlay){autoPlayPending=false;wantPlay=false;btn.classList.add('paused');btn.classList.remove('spinning');return;}startAutoPlay(true);return;}
  if(!playing){btn.classList.add('spinning');btn.classList.remove('paused');}
  if(!ready){wantPlay=!wantPlay;if(!wantPlay)btn.classList.add('paused');return;}
  if(playing){autoPlayPending=false;autoMuted=false;if(fadeTimer){clearInterval(fadeTimer);fadeTimer=null;}try{player.unMute();player.setVolume(56);}catch(e){}player.pauseVideo();}
  else if(!started){started=true;try{player.unMute();player.setVolume(56);}catch(e){}player.playVideo();}
  else{track=(track+1)%TRACKS.length;try{player.unMute();player.setVolume(56);}catch(e){}loadTrack(track);}
});
})();

;

(function(){
var MARY_AUDIO=[(window.__AUDIO&&window.__AUDIO['audio-3c0b4d047e5d']||''), (window.__AUDIO&&window.__AUDIO['audio-9f9623012256']||''), (window.__AUDIO&&window.__AUDIO['audio-c0148a24ca2a']||''), (window.__AUDIO&&window.__AUDIO['audio-870382c2e9f1']||''), (window.__AUDIO&&window.__AUDIO['audio-599cec94c9c6']||''), (window.__AUDIO&&window.__AUDIO['audio-e7f24aa235e8']||''), (window.__AUDIO&&window.__AUDIO['audio-d0a45b7de8e2']||''), (window.__AUDIO&&window.__AUDIO['audio-6278e2bbc5c8']||''),(window.__AUDIO&&window.__AUDIO['audio-39df2c98edcf']||''),(window.__AUDIO&&window.__AUDIO['audio-7a0501e9a807']||''),(window.__AUDIO&&window.__AUDIO['audio-a21ee76b4d08']||''),(window.__AUDIO&&window.__AUDIO['audio-6fb483e7504f']||''),(window.__AUDIO&&window.__AUDIO['audio-a36429a91828']||''),(window.__AUDIO&&window.__AUDIO['audio-2aa2ca02071f']||''),(window.__AUDIO&&window.__AUDIO['audio-576dc814387c']||''),(window.__AUDIO&&window.__AUDIO['audio-47a2518f8c76']||''),(window.__AUDIO&&window.__AUDIO['audio-5485eb4f46e1']||''),(window.__AUDIO&&window.__AUDIO['audio-51d19b000cda']||''),(window.__AUDIO&&window.__AUDIO['audio-e02734919124']||'')];
var MSGS=["Many sacrifices must be made. Much penance must be done. We must pay many visits to the Blessed Sacrament, but first of all we must be very good. If we do not do this, punishment awaits us. - Garabandal, 18 October 1961", "Before the chalice was filling, now it is overflowing. Many Cardinals, many Bishops, and many Priests are on the path of perdition and they take many souls with them. To the Eucharist, there is given less and less importance. We should avoid the wrath of God on us by our good efforts. - Garabandal, 18 June 1965", "If my people do not wish to submit themselves, I am forced to let go of the hand of my Son. It is so heavy and weighs me down so much I can no longer keep hold of it. I have suffered all of the time for the rest of you. If I do not wish my Son to abandon you, I must take it upon myself to pray for this continually. - La Salette, 19 September 1846", "I gave you six days to work, I kept the seventh for myself, and no one wishes to grant it to me. This is what weighs down the arm of my Son so much. Those who drive carts cannot speak without putting the name of my Son in the middle. These are the two things which weigh down the arm of my Son so much. - La Salette, 19 September 1846", "Few will see God. They are so few that it causes the Virgin much sorrow. What a pity that it does not change. The Virgin told us that the Chastisement is coming seeing that the world is not changing. - Garabandal, 23 June 1962", "It is I, your mother, who through the intercession of St. Michael, wish to say that you amend, that you are already in the last warnings and that I love you much and do not want your condemnation. Ask Us sincerely and we will give to you. You should sacrifice more. Think of the passion of Jesus. - Garabandal, 18 June 1965", "To the Eucharist, there is given less and less importance. We should avoid the wrath of God on us by our good efforts. If you ask pardon with your sincere soul God will pardon you. It is I, your mother, who through the intercession of St. Michael, wish to say that you amend. - Garabandal, 18 June 1965", "The cup is filling up. How sad the Virgin was although She didn't let us see it because She loves us so much and She suffers alone. She is so good. Be good everyone so that the Virgin will be happy. - Garabandal, 23 June 1962","Do not be afraid. I will do you no harm. I am from Heaven. I have come to ask you to come here for six months in succession, on the thirteenth day, at this same hour. - Fatima, 13 May 1917","I want you to learn to read. Later on, I will tell you what I want. I wish you to say the Rosary every day. Say it in honour of Our Lady of the Rosary, to obtain peace for the world. - Fatima, 13 June 1917","Pray, pray very much. Make sacrifices for sinners. Many souls go to hell, because there are none to sacrifice themselves and to pray for them. Continue to say the Rosary every day. - Fatima, 19 August 1917","I am the Lady of the Rosary. I have come to warn the faithful to amend their lives and to ask pardon for their sins. They must not offend our Lord any more, for He is already too grievously offended by the sins of men. People must say the Rosary. - Fatima, 13 October 1917","Do you want to offer God to endure all the sufferings that He wants you to suffer, in an act of reparation for the sins with which He is offended, and supplication for the conversion of sinners? Go therefore, you have much to suffer, but the grace of God will be his consolation. Pray the Rosary every day, to achieve peace for the world and to the end of the war. - Fatima, 13 May 1917","No, daughter. Does that make you suffer much? Do not get discouraged. I will never leave you alone. My Immaculate Heart shall be your refuge, and the path that will lead you to God. - Fatima, 13 June 1917","Continue to pray the Rosary to bring about the end of the war. In October, Our Lord will also come, as well as Our Lady of Sorrows, Our Lady of Mount Carmel and St. Joseph with the Child Jesus, to bless the world. God is pleased with your sacrifices, but He does not want you to sleep with the rope; wear it only during the day. - Fatima, 13 September 1917","I wish to tell you that I want a chapel built here in my honour. I am the Lady of the Rosary. Continue to pray the Rosary every day. The war will end, and the soldiers will soon return to their homes. Let them offend Our Lord God no more, for He is already much offended. - Fatima, 13 October 1917","Tell the little children to pray for France, for her need is great. - L'Ile-Bouchard, 8 December 1947","Pray for France, which in these days is in great danger. Go, tell the curé to come at two o'clock. He should bring the children and a crowd to pray. Tell the curé to build a grotto as soon as possible here where I am, and to put my statue and that of the Angel in it. - L'Ile-Bouchard, December 1947","There will be happiness in families. Before I go, I will send a bright ray of sunlight. - L'Ile-Bouchard, 14 December 1947"];
var i=-1,btn=document.getElementById('maryBtn'),box=document.getElementById('maryScroll'),on=false;
if(!btn)return;
function maryOff(){
  on=false;document.body.classList.remove('mary-on');
  box.classList.remove('open');btn.classList.remove('twinkling');
  document.getElementById('maryYt').innerHTML='';if(window.__maryAudio)window.__maryAudio.pause();
}
window.__maryOff=maryOff;
if(window.speechSynthesis)speechSynthesis.getVoices();
function speakScroll(){
  if(window.__witAudio){window.__witAudio.pause();}
  if(window.__maryAudio){window.__maryAudio.pause();}
  window.__maryAudio=new Audio(MARY_AUDIO[i]||'');
  if(!document.getElementById('maryYt').innerHTML)
    document.getElementById('maryYt').innerHTML='<iframe id="maryFrame" src="https://www.youtube.com/embed/'+((window.__MARY_TRACKS&&(window.__MARY_TRACKS[1]||window.__MARY_TRACKS[0]))||'Y98Ic6GfeuI')+'?autoplay=1&playsinline=1&rel=0&controls=0&enablejsapi=1&origin="+encodeURIComponent(location.origin)+" allow="autoplay; encrypted-media"></iframe>';
  function hymnVol(v){var f=document.getElementById('maryFrame');if(f&&f.contentWindow)f.contentWindow.postMessage(JSON.stringify({event:'command',func:'setVolume',args:[v]}),'*');}
  (function(){var v=56,t=setInterval(function(){v-=3;if(v<=12){v=12;clearInterval(t);}hymnVol(v);},90);})();
  window.__maryAudio.onended=function(){var v=12,t=setInterval(function(){v+=3;if(v>=56){v=56;clearInterval(t);}hymnVol(v);},110);};
  window.__maryAudio.play().catch(function(){});
}
btn.addEventListener('click',function(){
  var wasOn=on;on=true;if(window.__cdOff)window.__cdOff();document.body.classList.add('mary-on');
  do{i=Math.floor(Math.random()*MSGS.length);}while(i===window.__lastMsg);window.__lastMsg=i;box.classList.remove('open');void box.offsetWidth;box.textContent=MSGS[i];box.classList.add('open');btn.classList.add('twinkling');speakScroll();

});
document.addEventListener('click',function(e){if(!e.target.closest('#maryScroll'))return;
  do{i=Math.floor(Math.random()*MSGS.length);}while(i===window.__lastMsg);window.__lastMsg=i;box.classList.remove('open');void box.offsetWidth;box.textContent=MSGS[i];box.classList.add('open');speakScroll();
});
})();

;

(function(){
var btn=document.getElementById('rosaryBtn');if(!btn)return;
var ROSARY_RED=['/img/img-ee49b33ec97e.svg','/img/img-37ff47d58ea8.svg','/img/img-d71925f8ab73.svg','/img/img-57f25fa4e7db.svg','/img/img-227adb8539d8.svg','/img/img-a6885364023d.svg','/img/img-3e467fe14c43.svg','/img/img-a60b05e7d999.svg','/img/img-ffdeb1597ee7.svg','/img/img-05ae4a464760.svg','/img/img-3f2874cdef56.svg','/img/img-517cf122babd.svg','/img/img-ee32c40a2b38.svg'];
var PRAYERS={"Our Father": "Our Father, who art in heaven, hallowed be thy name; thy kingdom come; thy will be done on earth as it is in heaven. Give us this day our daily bread; and forgive us our trespasses as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen.", "Hail Mary": "Hail Mary, full of grace, the Lord is with thee. Blessed art thou among women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.", "Glory Be": "Glory be to the Father, and to the Son, and to the Holy Spirit. As it was in the beginning, is now, and ever shall be, world without end. Amen.", "Hail Holy Queen": "Hail, holy Queen, Mother of mercy, our life, our sweetness and our hope. To thee do we cry, poor banished children of Eve. To thee do we send up our sighs, mourning and weeping in this valley of tears. Turn then, most gracious advocate, thine eyes of mercy toward us. And after this our exile, show unto us the blessed fruit of thy womb, Jesus. O clement, O loving, O sweet Virgin Mary."};
var CREED='I believe in God, the Father almighty, Creator of heaven and earth, and in Jesus Christ, his only Son, our Lord, who was conceived by the Holy Spirit, born of the Virgin Mary, suffered under Pontius Pilate, was crucified, died and was buried; he descended into hell; on the third day he rose again from the dead; he ascended into heaven, and is seated at the right hand of God the Father almighty; from there he will come to judge the living and the dead. I believe in the Holy Spirit, the holy catholic Church, the communion of saints, the forgiveness of sins, the resurrection of the body, and life everlasting. Amen.',marker=document.getElementById('rosaryMarker'),label=document.getElementById('rosaryCount'),n=0,STEPS=[[50.3,91.0],[49.5,70.4],[49.5,70.4],[49.5,70.4],[49.5,52.3],[75.7,40.1],[89.9,30.8],[93.2,18.9],[83.4,8.1],[61.2,3.0],[36.1,3.8],[17.2,10.7],[6.2,21.6],[6.8,32.6],[22.1,41.5],[49.5,52.3],[50.3,91.0],[50.3,91.0]];
var redImg=document.getElementById('rosaryRed');if(!redImg){redImg=document.createElement('img');redImg.id='rosaryRed';redImg.className='rosary-img';redImg.alt='';redImg.style.zIndex='2';btn.insertBefore(redImg,marker);}redImg.src=ROSARY_RED[0];
btn.addEventListener('click',function(e){
  if(e.target.classList.contains('creed-q')){var f=btn.querySelector('.creed-full');if(f)f.hidden=!f.hidden;return;}
  n=n>=17?0:n+1;
  var redMap=[0,1,1,1,2,3,4,5,6,7,8,9,10,11,12,2,0,0];
  redImg.src=ROSARY_RED[redMap[n]];
  marker.style.display='block';
  marker.style.left=STEPS[n][0]+'%';marker.style.top=STEPS[n][1]+'%';
  var sz=(n===0||n>=16)?[1.55,2.0]:(n===4||n===15)?[1.0,1.4]:[.72,.98];
  marker.style.width=sz[0]+'rem';marker.style.height=sz[1]+'rem';marker.style.margin=(-sz[1]/2)+'rem 0 0 '+(-sz[0]/2)+'rem';
  marker.style.clipPath=(n===0||n>=16)?'polygon(40% 0,60% 0,60% 24%,96% 24%,96% 42%,60% 42%,60% 100%,40% 100%,40% 42%,4% 42%,4% 24%,40% 24%)':'none';
  marker.style.borderRadius=(n===0||n>=16)?'0':'50%';
  marker.style.transform='rotate('+[0,0,0,0,0,-38,-62,-82,-104,-128,128,104,82,62,38,0,0,0][n]+'deg)';
  var say=n===0?'Sign of the Cross and Creed<span class="creed-full">'+CREED+'</span>':n===1?'Our Father':n===2?'Hail Mary':n===3?'Glory Be':n===4?'Announce the mystery and Our Father':n<=14?'Hail Mary '+(n-4)+' / 10':n===15?'Glory Be':n===16?'Hail Holy Queen':'Sign of the Cross';
  var title=say.replace(/<span[\s\S]*$/,'');
  var body=n===0?CREED:(PRAYERS[title.replace(/ \d+ \/ 10$/,'')]||'');
  label.innerHTML='Say:<br>'+title+(body?'<span class="creed-full">'+body+'</span>':'');
});
})();

;
/*funOffRestore*/document.addEventListener("click",function(e){if(e.target.closest&&false){var b=document.querySelector(".side-deseret");if(b&&/English/.test(b.textContent))b.click();}});
;
document.querySelectorAll(".library-body").forEach(function(b){var a=document.createElement("div");a.className="scroll-arrow";a.textContent="Scroll \u2192";b.prepend(a);});
;
(window.fetch?fetch("/articles.json?v="+Date.now()):Promise.reject(new Error("no fetch"))).then(function(r){return r.json();}).then(function(list){list.forEach(function(a){if(a.hidden)return;var section=a.section==="Creation Science"?"Material Science":a.section;var slug=a.title.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");var d=a.date.split("-");var date=d.length===3?d[2]+"/"+d[1]+"/"+d[0].slice(2):a.date;function makeBox(){var box=document.createElement("details");box.className="article-box";var summary=document.createElement("summary");var link=document.createElement("a");link.href="/articles/"+slug+"/";link.textContent=a.title;link.addEventListener("click",function(e){e.stopPropagation();});summary.appendChild(link);summary.appendChild(document.createTextNode(" - "+date));box.appendChild(summary);var body=document.createElement("div");body.className="article-body";if(a.image){var img=document.createElement("img");img.src=a.image;img.alt="";img.style.cssText="width:11rem;height:8rem;object-fit:cover;border-radius:50%;float:right;margin:0 0 1rem 1rem;shape-outside:ellipse()";body.appendChild(img);}a.text.split(String.fromCharCode(10,10)).forEach(function(p){if(!p.trim())return;var el=document.createElement("p");el.textContent=p;body.appendChild(el);});box.appendChild(body);return box;}var recent=document.getElementById("recentArticles");if(recent)recent.appendChild(makeBox());document.querySelectorAll("[data-articles-for]").forEach(function(sec){if(sec.getAttribute("data-articles-for")===section)sec.appendChild(makeBox());});});}).catch(function(){});
;
(function(){var A=[(window.__AUDIO&&window.__AUDIO['audio-fd6477b9272f']||''), (window.__AUDIO&&window.__AUDIO['audio-8cbfa36f98f9']||''), (window.__AUDIO&&window.__AUDIO['audio-af25b14d5cc1']||''), (window.__AUDIO&&window.__AUDIO['audio-0f153ca3918d']||''), (window.__AUDIO&&window.__AUDIO['audio-d0fe1211d12e']||''), (window.__AUDIO&&window.__AUDIO['audio-3a5d5de62b04']||''),(window.__AUDIO&&window.__AUDIO['audio-d15841e60f0e']||''),(window.__AUDIO&&window.__AUDIO['audio-5f0dcbb398ce']||''),(window.__AUDIO&&window.__AUDIO['audio-a5f2aee4fe0b']||''),(window.__AUDIO&&window.__AUDIO['audio-2ab1da296634']||'')];var M=["I saw a most beautiful lady sitting with her head in her hands. This beautiful Lady stood up, she coolly crossed her arms while watching us. When I was up close to the Beautiful Lady, she began to speak and from her beautiful eyes tears also started to flow. - Melanie Calvat, La Salette", "The crown of roses which She had placed on Her head was so beautiful, so brilliant, that it defies imagination. The different coloured roses were not of this earth. From the crown of roses there seemed to arise golden branches and a number of little flowers. - Melanie Calvat, La Salette", "The Holy Virgin had a most pretty cross hanging round Her neck. This cross seemed golden. On this shining, beautiful cross, there was a Christ, it was Our Lord on the Cross. - Melanie Calvat, La Salette", "I distinctly beheld the Blessed Virgin Mary, life size, standing about two feet or so above the ground, clothed in white robes. Her hands were raised to the height of the shoulders, as if in prayer. Her eyes were turned towards heaven, and she wore a brilliant crown on her head. - Knock witness deposition, 1879", "We saw the image of the Blessed Virgin Mary, having her hands uplifted, and her eyes turned up towards heaven, as if in prayer, and she was dressed in a white cloak. The night was dark and raining, and yet there was not one drop of rain near the images. - Knock witness deposition, 1879", "I saw an altar there, and figures representing saints and angels. The night was dark and raining, and yet these images appeared with bright lights as plain as under the noon-day sun. All the figures appeared clothed in white. - Knock witness deposition, 1879","She was more brilliant than the sun. She shed rays of light clearer and stronger than a crystal goblet filled with the most sparkling water and pierced by the burning rays of the sun. Her face was indescribably beautiful. She was dressed all in white. - Lucia, Fatima","We saw a ball of light approaching us over the tops of the trees. As it drew nearer, we could distinguish the features of a Lady. She was all dressed in white. Her hands were joined as if in prayer. - Lucia, Fatima","As the hour approached, I set out with Jacinta and Francisco, but due to the crowds, we advanced with difficulty. The roads were packed with people and everyone wanted to see us and speak to us. We finally arrived at Cova da Iria and upon reaching the holm oak tree, we began to pray the Rosary with the people. Shortly afterward, we saw the flash of light and then Our Lady appeared above the holm oak tree. - Lucia, Fatima, 13 September 1917","During the blessing a marvellous and strange phenomenon occurred. The two thousand people in the church affirm that a ray of sunlight penetrated the church through a certain pane in the window of the choir. It grew progressively stronger, swept across the church, and then faded as the Virgin disappeared. - L'Ile-Bouchard account, 14 December 1947"];var i=-1,b=document.getElementById("witnessBtn"),x=document.getElementById("witnessScroll");if(!b)return;function next(){do{i=Math.floor(Math.random()*M.length);}while(i===window.__lastWit);window.__lastWit=i;x.textContent=M[i];x.classList.remove("open");void x.offsetWidth;x.classList.add("open");if(window.__witAudio)window.__witAudio.pause();if(window.__maryAudio)window.__maryAudio.pause();window.__witAudio=new Audio(A[i]||'');window.__witAudio.play().catch(function(){});;(function(){var f=document.getElementById("maryFrame");function hv(v){if(f&&f.contentWindow)f.contentWindow.postMessage(JSON.stringify({event:"command",func:"setVolume",args:[v]}),"*");}var v=56,t=setInterval(function(){v-=3;if(v<=12){v=12;clearInterval(t);}hv(v);},90);window.__witAudio.onended=function(){var v2=12,t2=setInterval(function(){v2+=3;if(v2>=56){v2=56;clearInterval(t2);}hv(v2);},110);};})();}b.addEventListener("click",next);x.addEventListener("click",next);})();
;
/*logoMaryOff*/document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest(".logo")&&window.__maryOff)window.__maryOff();});
;
/*maryModeEntrenched*/
document.addEventListener('click',function(e){
 var t=e.target;
 if(t.closest&&t.closest('#witnessBtn,#witnessScroll,#maryScroll')&&!document.body.classList.contains('mary-on')){
   var b=document.getElementById('maryBtn'); if(b)b.click();
 }
});
function fixScrollArrows(){document.querySelectorAll('.library-body').forEach(function(el){var a=el.querySelector('.scroll-arrow');if(a)a.style.display=(el.scrollHeight>el.clientHeight+4)?'':'none';});}
document.addEventListener('click',function(){setTimeout(fixScrollArrows,60);});
window.addEventListener('load',fixScrollArrows);setInterval(fixScrollArrows,2000);

;
/*visionariesMaryModeCapture*/document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#witnessBtn,#witnessScroll')&&!document.body.classList.contains('mary-on')){var b=document.getElementById('maryBtn');if(b)b.click();}},true);
;
/*bannerTimeNoHome*/
;/*stopAllVoices*/window.__stopAllVoices=function(){['__maryAudio','__witAudio'].forEach(function(k){if(window[k]){try{window[k].pause();window[k].currentTime=0;}catch(e){}}});if(window.speechSynthesis)speechSynthesis.cancel();};

(function(){var orig=window.__maryOff;if(orig)window.__maryOff=function(){window.__stopAllVoices();orig();};})();
;/*hashMary*/window.addEventListener('load',function(){if(location.hash==='#mary'){setTimeout(function(){setTimeout(function(){var m=document.getElementById('maryBtn');if(m)m.click();},400);},400);}});
;/*witnessFunLogoFix*/(function(){function stopV(){if(window.__stopAllVoices)window.__stopAllVoices();}function label(){}function closeWit(){var x=document.getElementById('witnessScroll');if(x)x.classList.remove('open');if(window.__witAudio){try{window.__witAudio.pause();}catch(e){}}}function exitHome(){stopV();document.body.classList.remove('mary-on');closeWit();var m=document.getElementById('maryScroll');if(m)m.classList.remove('open');document.querySelectorAll('.page').forEach(function(p){p.hidden=(p.id!=='home');});try{history.replaceState(null,'','/');}catch(e){}window.scrollTo(0,0);label();}window.__maryOff=function(){stopV();document.body.classList.remove('mary-on');closeWit();var m=document.getElementById('maryScroll');if(m)m.classList.remove('open');};document.addEventListener('click',function(e){var t=e.target;if(!t.closest)return;if(t.closest('#bannerTime')){return;}if(t.closest('.logo')){e.preventDefault();e.stopImmediatePropagation();exitHome();return;}if(!t.closest('#witnessBtn,#witnessScroll,#maryCandle'))closeWit();},true);setInterval(label,500);label();})();

;/*maryCandle*/(function(){var r=document.getElementById('rosaryBtn');if(!r||document.getElementById('maryCandle'))return;var b=document.createElement('button');b.type='button';b.id='maryCandle';b.className='mary-candle';b.setAttribute('aria-label','Candle');b.setAttribute('aria-pressed','true');b.innerHTML='<img class="candle-img" alt="" src="/img/img-c228fd6263fc.svg"><span class="candle-flame-wrap"><svg viewBox="0 0 30 52" aria-hidden="true"><ellipse class="glow" cx="15" cy="34" rx="14" ry="18" fill="rgba(255,190,70,.4)"/><g class="flame"><path d="M15 1 C21 13 25 20 25 31 a10 12 0 1 1 -20 0 C5 20 9 13 15 1Z" fill="#f59e0b"/><path d="M15 17 C19 23 20 27 20 32 a5 7 0 1 1 -10 0 C10 27 11 23 15 17Z" fill="#fde68a"/><ellipse cx="15" cy="37" rx="2.6" ry="4" fill="#fff7d6"/></g></svg></span>';r.parentNode.insertBefore(b,r);b.addEventListener('click',function(e){e.stopPropagation();var unlit=b.classList.toggle('unlit');b.setAttribute('aria-pressed',unlit?'false':'true');});})();

;/*alwaysOn*/document.body.classList.add('always-on');
;/*maryScrollHomeFix*/(function(){function off(){if(window.__stopAllVoices)window.__stopAllVoices();document.body.classList.remove('mary-on');['maryScroll','witnessScroll'].forEach(function(id){var x=document.getElementById(id);if(x)x.classList.remove('open');});var b=document.getElementById('maryBtn');if(b)b.classList.remove('twinkling');var y=document.getElementById('maryYt');if(y)y.innerHTML='';}window.__maryOff=off;window.addEventListener('click',function(e){var t=e.target;if(t.closest&&t.closest('.logo,[data-go]'))off();},true);})();
/*natureMode*/
(function(){var Q=["1. I faced rejection. I chose to take risks in a way that often worked but this time it did not.", "2. I was numb to the situation. I wasn't surprised given the nature of the decision was a risk.", "3. I felt unusually confident the next week and a bit. I thought I was unstoppable despite the obvious. I felt I still had a chance and that kept me going.", "4. Over time the confidence faced and I ended up in a deep depression. Misery of miseries - I had nowhere to go.", "5. I started telling my friends but I feel it got to a point where it was annoying. I didn't want them to associate me with it.", "6. I got into drugs, not because of the situation necessarily, but because it gave me something to look forward to and I had found plugs after having lazily searched over the months.", "7. This only worsened my situation. I didn't really even feel happy on them apart from short bursts. It didn't really affect my life though as I had become better at budgeting."];
var P=[[0,0],[3,.6],[6,1.8],[7.5,4.2],[4.5,7.2],[.5,9],[-3.5,7.8]];
var i=-1,btn=document.getElementById('natureBtn'),scr=document.getElementById('natureScroll');
function next(){i=(i+1)%Q.length;scr.textContent=Q[i];scr.style.setProperty('--nx',P[i][0]+'vw');scr.style.setProperty('--ny',P[i][1]+'vh');if(!scr.classList.contains('open')){scr.classList.add('open');setTimeout(function(){scr.classList.add('placed')},950);}}
function natureTrackId(){return window.__NATURE_TRACK||'eKFTSSKCzWA';}var NATURE_TRACK='eKFTSSKCzWA',naturePlaying=false,naturePlayer=null,natureReady=false,natureWant=false;
function natureHost(){var h=document.getElementById('natureYt');if(!h){h=document.createElement('div');h.id='natureYt';h.style.cssText='position:fixed;left:-9999px;top:0;width:200px;height:113px;overflow:hidden;pointer-events:none';document.body.appendChild(h);}return h;}
function natureDiscState(){var cd=document.getElementById('cdPlayer');if(!cd)return;cd.classList.toggle('spinning',naturePlaying);cd.classList.toggle('paused',!naturePlaying);cd.setAttribute('aria-pressed',String(naturePlaying));cd.setAttribute('aria-label',naturePlaying?'Pause nature music':'Play nature music');}
function natureMakePlayer(){if(naturePlayer||typeof YT==='undefined'||!YT.Player)return;natureHost();naturePlayer=new YT.Player('natureYt',{height:'113',width:'200',videoId:natureTrackId(),playerVars:{playsinline:1,rel:0,loop:1,playlist:natureTrackId(),origin:location.origin},events:{onReady:function(){natureReady=true;if(natureWant){natureWant=false;naturePlayer.playVideo();}},onStateChange:function(e){if(e.data===YT.PlayerState.PLAYING)naturePlaying=true;else if(e.data===YT.PlayerState.PAUSED||e.data===YT.PlayerState.ENDED)naturePlaying=false;natureDiscState();}}});}
(function(){var prev=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=function(){if(prev)prev();natureMakePlayer();};if(typeof YT!=='undefined'&&YT.Player)natureMakePlayer();})();
function natureDiscToggle(){natureHost();if(!naturePlayer){natureWant=true;naturePlaying=true;natureDiscState();natureMakePlayer();if(!naturePlayer){var h=natureHost();h.innerHTML='<iframe id="natureFrame" width="200" height="113" src="https://www.youtube.com/embed/'+natureTrackId()+'?autoplay=1&playsinline=1&rel=0&controls=0&enablejsapi=1&loop=1&playlist='+natureTrackId()+'&origin='+encodeURIComponent(location.origin)+'" allow="autoplay; encrypted-media"></iframe>';}return;}if(!natureReady){natureWant=!natureWant;naturePlaying=natureWant;natureDiscState();return;}if(naturePlaying){naturePlayer.pauseVideo();naturePlaying=false;}else{naturePlayer.playVideo();naturePlaying=true;}natureDiscState();}
function natureDiscOff(){natureWant=false;if(naturePlayer&&natureReady){try{naturePlayer.pauseVideo();}catch(e){}}naturePlaying=false;var cd=document.getElementById('cdPlayer');if(cd){cd.classList.remove('spinning');cd.classList.add('paused');cd.setAttribute('aria-pressed','false');cd.setAttribute('aria-label','Play music');}}
function natureDiscOn(){if(naturePlaying||natureWant)return;natureDiscToggle();}
window.__natureDiscToggle=natureDiscToggle;window.__natureDiscOff=natureDiscOff;window.__natureDiscOn=natureDiscOn;
function off(){natureDiscOff();document.body.classList.remove('nature-on');if(scr)scr.classList.remove('open');document.querySelectorAll('audio').forEach(function(a){try{a.pause()}catch(e){}});}
window.__natureOff=off;
if(btn)btn.addEventListener('click',function(){if(document.body.classList.contains('mary-on')&&window.__maryOff)window.__maryOff();if(window.__cdOff)window.__cdOff();document.body.classList.add('nature-on');i=-1;scr.classList.remove('placed');next();natureDiscOn();});
if(scr)scr.addEventListener('click',next);
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.logo-link,.logo,[data-go],#maryBtn'))off();},true);
})();
;/*natureTopbarExit*/(function(){window.addEventListener('click',function(e){if(!document.body.classList.contains('nature-on'))return;var t=e.target;if(!t.closest||!t.closest('.topbar .logo-link,.topbar .logo,.topbar .banner'))return;e.preventDefault();e.stopImmediatePropagation();if(window.__natureOff)window.__natureOff();else{document.body.classList.remove('nature-on');var s=document.getElementById('natureScroll');if(s)s.classList.remove('open');}if(window.__stopAllVoices)window.__stopAllVoices();document.querySelectorAll('.page').forEach(function(p){p.hidden=(p.id!=='home');});try{history.replaceState(null,'','/');}catch(err){}window.scrollTo(0,0);},true);})();

;/*natureSecondScroll*/(function(){var Q=["Focus on what is in front of you","It is only a problem if you make it one","No matter what you will always have nature"];var P=[[0,0],[-2.5,1.5],[-1,4.5],[1.5,5],[2.5,2],[1,-1]];var i=-1,k=-1,scr=document.getElementById('natureScroll2'),btn=document.getElementById('natureBtn');function next(){if(!scr)return;i=(i+1)%Q.length;k=(k+1)%P.length;var p=P[k];scr.textContent=Q[i];scr.style.setProperty('--mx',p[0]+'vw');scr.style.setProperty('--my',p[1]+'vh');if(!scr.classList.contains('open')){scr.classList.add('open');setTimeout(function(){scr.classList.add('placed')},950);}}if(scr)scr.addEventListener('click',next);if(btn)btn.addEventListener('click',function(){i=-1;k=-1;if(scr)scr.classList.remove('placed');next();});})();
