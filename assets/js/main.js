
(function(){
  var b=document.querySelector('[data-burger]'),d=document.querySelector('[data-drawer]');
  if(b&&d){
    var last=null;
    function open(){d.classList.add('is-open');d.setAttribute('aria-hidden','false');b.setAttribute('aria-expanded','true');
      document.body.style.overflow='hidden';last=document.activeElement;
      var f=d.querySelector('[data-close]');if(f)f.focus();}
    function close(){d.classList.remove('is-open');d.setAttribute('aria-hidden','true');b.setAttribute('aria-expanded','false');
      document.body.style.overflow='';if(last)last.focus();}
    b.addEventListener('click',open);
    d.querySelectorAll('[data-close],a').forEach(function(el){el.addEventListener('click',close);});
    document.addEventListener('keydown',function(e){
      if(!d.classList.contains('is-open'))return;
      if(e.key==='Escape'){close();return;}
      if(e.key==='Tab'){
        var f=d.querySelectorAll('a,button'),n=f.length;if(!n)return;
        var first=f[0],lastEl=f[n-1];
        if(e.shiftKey&&document.activeElement===first){e.preventDefault();lastEl.focus();}
        else if(!e.shiftKey&&document.activeElement===lastEl){e.preventDefault();first.focus();}
      }
    });
  }

  var root=document.querySelector('[data-calc]');
  if(!root)return;
  var DEF={vnutrennyaya:{h:2.8,b:0.28,w:1.0},naruzhnyaya:{h:3.0,b:0.28,w:1.2},
           pandus:{h:0.9,b:0.28,w:1.2}};
  var st={type:'vnutrennyaya',h:2.8,b:0.28,w:1.0};
  var out=root.querySelector('[data-sum]'),sub=root.querySelector('[data-sub]'),
      lines=root.querySelector('[data-lines]'),copyBtn=root.querySelector('[data-copy]');
  function num(v,d){return (Math.round(v*100)/100).toFixed(d).replace('.',',');}
  function fmtM(v){return num(v,2)+' м';}
  function calc(){
    var t=st.type;
    if(t==='pandus'){
      var len=st.h*20, ang=Math.atan(st.h/len)*180/Math.PI;
      var plats=Math.max(1,Math.ceil(len/9));
      return {sum:num(len,1)+' м',unit:'длина пандуса',
        sub:'уклон 1:20 ('+num(ang,1)+'°), ширина '+num(st.w,2)+' м, перепад '+num(st.h,2)+' м',
        rows:[['Длина наклонной части',fmtM(len)],['Угол подъёма',num(ang,1)+'°'],
              ['Площадки',plats+' шт.'],['Площадь настила',num(len*st.w,1)+' м²']]};
    }
    var N=Math.max(3,Math.round(st.h/0.18)), rise=st.h/N, run=(N-1)*st.b;
    var ang2=Math.atan(rise/st.b)*180/Math.PI;
    var comfort=(rise>=0.15&&rise<=0.18)?'в норме':'вне удобного диапазона 150–180 мм';
    var marches=run>6?2:1;
    return {sum:N+'',unit:'ступеней',
      sub:'подступенок '+Math.round(rise*1000)+' мм, проступь '+Math.round(st.b*1000)+' мм, угол '+num(ang2,1)+'°',
      rows:[['Высота подступенка',Math.round(rise*1000)+' мм ('+comfort+')'],
            ['Длина марша',fmtM(run)],['Угол наклона',num(ang2,1)+'°'],
            ['Маршей',marches===2?'2 с площадкой':'1'],['Ширина марша',num(st.w,2)+' м']]};
  }
  function draw(){
    var r=calc();
    out.innerHTML=r.sum+' <small>'+r.unit+'</small>';
    sub.textContent=r.sub;
    lines.innerHTML=r.rows.map(function(x){return '<div><span>'+x[0]+'</span><b>'+x[1]+'</b></div>';}).join('');
    root.querySelectorAll('[data-row]').forEach(function(row){
      var k=row.getAttribute('data-row'),v=row.querySelector('.tb-range'),o=row.querySelector('.tb-row__val');
      if(!v||!o)return;
      o.textContent = k==='h' ? num(st.h,2)+' м' : num(st[k],2)+' м';
    });
  }
  function setType(t){
    st.type=t; st.h=DEF[t].h; st.b=DEF[t].b; st.w=DEF[t].w;
    root.querySelectorAll('[data-type]').forEach(function(c){
      c.setAttribute('aria-pressed', c.getAttribute('data-type')===t?'true':'false');});
    root.querySelectorAll('[data-row]').forEach(function(row){
      var k=row.getAttribute('data-row'),v=row.querySelector('.tb-range');
      if(v&&st[k]!==undefined){v.value=st[k];}});
    draw();
  }
  root.querySelectorAll('[data-type]').forEach(function(c){
    c.addEventListener('click',function(){setType(c.getAttribute('data-type'));});});
  root.querySelectorAll('.tb-range').forEach(function(v){
    v.addEventListener('input',function(){var k=v.closest('[data-row]').getAttribute('data-row');
      st[k]=parseFloat(v.value);draw();});});
  if(copyBtn){
    copyBtn.addEventListener('click',function(){
      var r=calc(),t=root.querySelector('[data-type][aria-pressed="true"]');
      var name=t?t.textContent.trim():'Лестница';
      var txt='Здравствуйте! Нужна металлическая конструкция.\nКонструкция: '+name+
        '\nИтог: '+r.sum+' '+r.unit+'\n'+r.sub+'\n'+
        r.rows.map(function(x){return '— '+x[0]+': '+x[1];}).join('\n');
      function done(){copyBtn.textContent='Скопировано';setTimeout(function(){copyBtn.textContent='Скопировать расчёт';},1600);}
      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(done,done);}
      else{var a=document.createElement('textarea');a.value=txt;document.body.appendChild(a);a.select();
        try{document.execCommand('copy');}catch(e){}a.remove();done();}
    });
  }
  draw();
})();

/* ===== калькулятор навеса ===== */
(function(){
  var root=document.querySelector('[data-calc-naves]');
  if(!root)return;
  var st={L:6,W:4,H:2.6,mat:'profastil'};
  var out=root.querySelector('[data-sum]'),sub=root.querySelector('[data-sub]'),
      lines=root.querySelector('[data-lines]'),copyBtn=root.querySelector('[data-copy-naves]');
  function n1(v){return (Math.round(v*10)/10).toString().replace('.',',');}
  function n2(v){return (Math.round(v*100)/100).toString().replace('.',',');}
  function calc(){
    var S=st.L*st.W, posts=(Math.ceil(st.L/3)+1)*2, farms=Math.ceil(st.L/3)+1, roof;
    if(st.mat==='polikarbonat'){
      var sh=Math.ceil(S/12.6);
      roof=['Кровля: поликарбонат','лист 2,1×6 м — '+sh+' шт.'];
    }else if(st.mat==='cherepica'){
      roof=['Кровля: металлочерепица',Math.ceil(st.L/1.1)+' лист. (полезная ширина 1,1 м)'];
    }else{
      roof=['Кровля: профнастил',Math.ceil(st.L/1.1)+' лист. (полезная ширина 1,1 м)'];
    }
    return {
      sum:n1(S), unit:'м² навеса',
      sub:'длина '+n1(st.L)+' м × вылет '+n1(st.W)+' м, высота под кромкой '+n1(st.H)+' м',
      rows:[['Площадь под кровлей',n1(S)+' м²'],
            ['Стойки',posts+' шт. (шаг до 3 м)'],
            ['Фермы',farms+' шт.'],
            roof,
            ['Жёлоб',n1(st.L)+' м'],
            ['Водосточные трубы','2 × '+n1(st.H)+' м']]
    };
  }
  function draw(){
    var r=calc();
    out.innerHTML=r.sum+' <small>'+r.unit+'</small>';
    sub.textContent=r.sub;
    lines.innerHTML=r.rows.map(function(x){return '<div><span>'+x[0]+'</span><b>'+x[1]+'</b></div>';}).join('');
    root.querySelectorAll('[data-row]').forEach(function(row){
      var k=row.getAttribute('data-row'),v=row.querySelector('.tb-row__val');
      if(v)v.textContent=n1(st[k])+' м';
    });
  }
  root.querySelectorAll('[data-mat]').forEach(function(c){
    c.addEventListener('click',function(){
      st.mat=c.getAttribute('data-mat');
      root.querySelectorAll('[data-mat]').forEach(function(x){
        x.setAttribute('aria-pressed', x===c?'true':'false');});
      draw();
    });
  });
  root.querySelectorAll('.tb-range').forEach(function(v){
    v.addEventListener('input',function(){
      var k=v.closest('[data-row]').getAttribute('data-row');
      st[k]=parseFloat(v.value); draw();
    });
  });
  if(copyBtn){
    copyBtn.addEventListener('click',function(){
      var r=calc(),t=root.querySelector('[data-mat][aria-pressed="true"]');
      var txt='Здравствуйте! Нужен навес.\nРазмер: '+n1(st.L)+' × '+n1(st.W)+' м, высота '+n1(st.H)+' м'+
        (t?', кровля: '+t.textContent.trim().toLowerCase():'')+
        '\nПлощадь: '+r.sum+' м²\n'+r.rows.map(function(x){return '— '+x[0]+': '+x[1];}).join('\n');
      function done(){copyBtn.textContent='Скопировано';setTimeout(function(){copyBtn.textContent='Скопировать расчёт';},1600);}
      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(done,done);}
      else{var a=document.createElement('textarea');a.value=txt;document.body.appendChild(a);a.select();
        try{document.execCommand('copy');}catch(e){}a.remove();done();}
    });
  }
  draw();
})();

/* ===== «обсудить с мастером»: копируем расчёт и ведём на контакты ===== */
(function(){
  var links=document.querySelectorAll('[data-discuss]');
  if(!links.length)return;
  function textOf(box){
    var sum=box.querySelector('[data-sum]'), sub=box.querySelector('[data-sub]'),
        lines=box.querySelector('[data-lines]');
    if(!sum)return '';
    var t='Расчёт с сайта «Техника бизнеса»\n'+sum.textContent.replace(/\s+/g,' ').trim();
    if(sub&&sub.textContent.trim())t+='\n'+sub.textContent.replace(/\s+/g,' ').trim();
    if(lines)t+='\n'+lines.textContent.replace(/\s+/g,' ').trim();
    return t;
  }
  function legacyCopy(t){
    try{
      var ta=document.createElement('textarea');ta.value=t;
      ta.style.cssText='position:fixed;left:-9999px;top:0';document.body.appendChild(ta);
      ta.select();document.execCommand('copy');ta.remove();
    }catch(e){}
  }
  Array.prototype.forEach.call(links,function(a){
    a.addEventListener('click',function(e){
      var box=a.closest('[data-calc-naves]')||a.closest('[data-calc]')||document;
      var t=textOf(box);
      if(!t)return;
      var url=a.getAttribute('href')||'kontakty.html', gone=false;
      function go(){ if(gone)return; gone=true; window.location.href=url; }
      e.preventDefault();
      if(navigator.clipboard&&navigator.clipboard.writeText){
        navigator.clipboard.writeText(t).then(go,function(){legacyCopy(t);go();});
        setTimeout(go,700);
      }else{legacyCopy(t);go();}
    });
  });
})();
