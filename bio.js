/* نبذة القارئ — كروت المشايخ (تعمل على / و/trial/ — مسار الصور يتحدد من مكان الملف نفسه).
   الكروت لا تُحمَّل مع التطبيق: الصورة تُطلب أول مرة يُفتح فيها الكارت فقط. */
(function(){
  var P=(function(){
    try{
      var s=document.currentScript;
      if(!s){var l=document.querySelectorAll('script[src]');for(var i=l.length-1;i>=0;i--){if(/bio\.js/.test(l[i].src)){s=l[i];break}}}
      if(!s)return 'cards/';
      return new URL('cards/',s.src).href;
    }catch(e){return 'cards/'}
  })();
  window.BIO={
    'ahmad-ali-alhuthaifi':{f:'hudaifi.webp'},   /* أحمد بن علي الحذيفي */
    'hussain-alsheikh':{f:'hussein.webp'},       /* حسين بن عبد العزيز آل الشيخ */
    'khalid-alghamdi':{f:'ghamdi.webp'},         /* خالد بن علي الغامدي */
    'muhammad-burhaji':{f:'borhji.webp'},        /* محمد بن أحمد برهجي */
    'alqaria-yassen':{f:'yassin.webp'},          /* القارئ ياسين */
    'waleed-alshamsan':{f:'shamsan.webp'},       /* الوليد بن خالد الشمسان */
    'bader':{f:'turki.webp'},                    /* بدر بن محمد التركي */
    'saleh-aaltalib':{f:'talib.webp'},           /* صالح بن محمد آل طالب */
    'abdullah-alqarafi':{f:'qarafi.webp'}        /* عبدالله بن عبدالمحسن القرافي */
  };

  var box=null,img=null,msg=null,ttl=null,lastFocus=null,pushed=false,cur=null;

  function build(){
    if(box) return;
    box=document.createElement('div');
    box.id='bioM';
    box.hidden=true;
    box.setAttribute('role','dialog');
    box.setAttribute('aria-modal','true');
    box.setAttribute('aria-labelledby','bioTtl');
    box.innerHTML=
      '<div class="bioTop"><b class="bioTtl" id="bioTtl"></b>'+
      '<button type="button" class="bioX" aria-label="إغلاق النبذة">'+
      '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M5 9l7 7 7-7"/></svg>'+
      '<span>إغلاق</span></button></div>'+
      '<div class="bioBody"><img class="bioImg" alt="" width="1080" height="1880" loading="lazy" decoding="async" fetchpriority="low"><div class="bioMsg" hidden></div></div>';
    document.body.appendChild(box);
    ttl=box.querySelector('.bioTtl');
    img=box.querySelector('.bioImg');
    msg=box.querySelector('.bioMsg');
    box.querySelector('.bioX').onclick=function(e){e.preventDefault();e.stopPropagation();close()};
    box.addEventListener('click',function(e){if(e.target===box)close()});
    img.addEventListener('load',function(){msg.hidden=true});
    img.addEventListener('error',function(){
      if(!cur)return;
      showMsg('تعذر تحميل النبذة. اتأكد من الاتصال وجرّب تاني.',true);
    });
    document.addEventListener('keydown',function(e){
      if(box.hidden)return;
      if(e.key==='Escape'){e.preventDefault();close()}
    });
    addEventListener('popstate',function(){
      if(!box.hidden){pushed=false;hide()}
    });
  }

  function showMsg(t,retry){
    msg.textContent='';
    msg.hidden=false;
    var s=document.createElement('span');s.textContent=t;msg.appendChild(s);
    if(retry){
      var b=document.createElement('button');
      b.type='button';b.className='bioRetry';b.textContent='إعادة المحاولة';
      b.onclick=function(){ if(cur){ msg.textContent='جارٍ تحميل النبذة…'; img.src=P+BIO[cur].f+'?r='+Date.now() } };
      msg.appendChild(b);
    }
  }

  function hide(){
    if(!box)return;
    box.hidden=true;
    document.body.classList.remove('bioOpen');
    img.removeAttribute('src');
    cur=null;
    if(lastFocus&&lastFocus.focus){try{lastFocus.focus({preventScroll:true})}catch(e){}}
    lastFocus=null;
  }

  function close(){
    if(!box||box.hidden)return;
    if(pushed){
      pushed=false;
      try{history.back();return}catch(e){}
    }
    hide();
  }

  window.openBio=function(id,name){
    var c=window.BIO&&BIO[id];
    if(!c)return;
    build();
    cur=id;
    lastFocus=document.activeElement;
    ttl.textContent=name||'نبذة';
    img.alt='نبذة عن '+(name||'القارئ');
    img.width=1080;img.height=1880;
    box.hidden=false;
    document.body.classList.add('bioOpen');
    if(img.getAttribute('src')!==P+c.f){
      showMsg('جارٍ تحميل النبذة…',false);
      img.src=P+c.f;
    }else if(img.complete&&img.naturalWidth){msg.hidden=true}
    try{box.querySelector('.bioX').focus({preventScroll:true})}catch(e){}
    if(!pushed){
      pushed=true;
      try{history.pushState({bio:id},'')}catch(e){pushed=false}
    }
  };
})();
