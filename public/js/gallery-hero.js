/* Gallery hero (same scene as the menu hero, framed on the moon): live moon-room light over the NOMADS interior photo. Lamp and moon positions (LAMPS, MOON) are pixel coordinates in images/gallery-hero-scene.webp. */
(function(){
  var TAU=Math.PI*2;
  var cv=document.getElementById('gl-scene'),ctx=cv.getContext('2d');
  var hero=document.getElementById('gl-hero');
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var IW=1426,IH=1794;
  // light sources in photo pixels
  var LAMPS=[{x:103,y:325,sw:100,ph:0},{x:448,y:512,sw:68,ph:1.7},{x:632,y:622,sw:50,ph:3.1}];
  var MOON={x:871,y:619,r:137};
  var img=new Image(),ready=false;
  var W=1,H=1,u=1,s0=1,ox0=0,oy0=0,vig,bloomA,bloomB,soft,grain=[],dust=[],bokeh=[];
  var par={x:0,y:0},tgt={x:0,y:0},t=0,last=0,resizeT=0;

  function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var q=Math.imul(a^a>>>15,1|a);q=q+Math.imul(q^q>>>7,61|q)^q;return((q^q>>>14)>>>0)/4294967296}}
  function mk(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}
  function clamp(v,a,b){return Math.max(a,Math.min(b,v))}

  function mkBloom(div,passes){
    var w=Math.ceil(IW/div),h=Math.ceil(IH/div),c=mk(w,h),g=c.getContext('2d');
    g.imageSmoothingQuality='high';g.drawImage(img,0,0,w,h);
    var cp=mk(w,h);cp.getContext('2d').drawImage(c,0,0);
    g.globalCompositeOperation='multiply';
    for(var i=0;i<passes;i++)g.drawImage(cp,0,0);
    return c;
  }
  function buildSprite(){
    var c=mk(64,64),g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);
    gr.addColorStop(0,'rgba(255,244,215,1)');gr.addColorStop(.35,'rgba(255,236,190,.55)');gr.addColorStop(1,'rgba(255,230,180,0)');
    g.fillStyle=gr;g.fillRect(0,0,64,64);return c;
  }
  function buildGrain(){
    var R=rng(99),k,i;grain=[];
    for(k=0;k<4;k++){
      var c=mk(200,200),g=c.getContext('2d'),d=g.createImageData(200,200);
      for(i=0;i<d.data.length;i+=4){var v=R()*255;d.data[i]=d.data[i+1]=d.data[i+2]=255;d.data[i+3]=v*.16}
      g.putImageData(d,0,0);grain.push(ctx.createPattern(c,'repeat'));
    }
  }
  function buildDust(){
    var R=rng(5),n=clamp(Math.round(W*H/(u*u*26000)),30,60),i;dust=[];bokeh=[];
    for(i=0;i<n;i++)dust.push({x:R()*W,y:R()*H,r:(.7+R()*1.5)*u,vx:(R()-.3)*6*u,vy:-(1+R()*4)*u,ph:R()*TAU});
    for(i=0;i<7;i++)bokeh.push({x:R()*W,y:R()*H,r:(7+R()*16)*u,vx:(R()-.4)*3*u,vy:-(.5+R()*2)*u,ph:R()*TAU});
  }

  function setup(){
    u=Math.min(2,window.devicePixelRatio||1);while(u>1&&hero.clientWidth*hero.clientHeight*u*u>4.2e6)u-=.05;
    W=Math.max(1,Math.round(hero.clientWidth*u));H=Math.max(1,Math.round(hero.clientHeight*u));
    cv.width=W;cv.height=H;
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    var narrow=hero.clientWidth<720;
    s0=Math.max(W/IW,H/IH)*1.08;
    var ar=hero.clientWidth/hero.clientHeight,fx,fy;
    if(ar>1.9){fx=870;fy=700}else if(ar>1.25){fx=860;fy=720}else if(ar>.85){fx=830;fy=740}else{fx=790;fy=780}
    ox0=W/2-fx*s0;oy0=H/2-fy*s0;
    var rr=Math.hypot(W,H)*.62;
    vig=ctx.createRadialGradient(W*.55,H*.45,Math.min(W,H)*.35,W*.55,H*.45,rr);
    vig.addColorStop(0,'rgba(0,0,0,0)');vig.addColorStop(1,'rgba(0,0,0,.7)');
    buildGrain();buildDust();
    if(ready&&reduce)draw(2,0);
  }

  function flick(ph,tt){
    var a=.5+.5*Math.sin(tt*.38+ph*2.1),b=.6+.4*Math.sin(tt*.15+ph);
    return .9+.1*a*b+.01*Math.sin(tt*.9+ph);
  }

  function draw(tt,dt){
    var i,g,k=reduce?1:1+.012*Math.sin(tt*.1),s=s0*k;
    var cx=reduce?0:par.x*W*.014+Math.sin(tt*.07)*W*.004,cy=reduce?0:par.y*H*.01+Math.cos(tt*.05)*H*.003;
    var ox=clamp(W/2+(ox0-W/2)*k+cx,W-IW*s,0),oy=clamp(H/2+(oy0-H/2)*k+cy,H-IH*s,0);
    function X(v){return ox+v*s}
    function Y(v){return oy+v*s}
    var pulse=.9+.1*Math.sin(tt*.35);

    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
    ctx.fillStyle='#050403';ctx.fillRect(0,0,W,H);
    ctx.drawImage(img,ox,oy,IW*s,IH*s);

    // bloom from the photo's own highlights
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=.16*pulse;ctx.drawImage(bloomA,ox,oy,IW*s,IH*s);
    ctx.globalAlpha=.2*pulse;ctx.drawImage(bloomB,ox,oy,IW*s,IH*s);
    ctx.globalAlpha=1;

    // lamps
    var bulbs=[];
    for(i=0;i<LAMPS.length;i++){
      var l=LAMPS[i],f=flick(l.ph,tt),w=l.sw*s,bx=X(l.x)+Math.sin(tt*.27+l.ph)*w*.12,by=Y(l.y)+Math.cos(tt*.21+l.ph)*w*.05;
      bulbs.push({x:bx,y:by,w:w,f:f});
      if(f<.94){ // dips: darken the glow a touch
        ctx.globalCompositeOperation='source-over';
        g=ctx.createRadialGradient(bx,by,0,bx,by,w*1.5);
        g.addColorStop(0,'rgba(0,0,0,'+((.94-f)*2.2).toFixed(3)+')');g.addColorStop(1,'rgba(0,0,0,0)');
        ctx.fillStyle=g;ctx.fillRect(bx-w*1.5,by-w*1.5,w*3,w*3);
      }
      ctx.globalCompositeOperation='lighter';
      g=ctx.createRadialGradient(bx,by,0,bx,by,w*2.4);
      g.addColorStop(0,'rgba(255,200,120,'+(.13*f).toFixed(3)+')');g.addColorStop(1,'rgba(255,190,100,0)');
      ctx.fillStyle=g;ctx.fillRect(bx-w*2.4,by-w*2.4,w*4.8,w*4.8);
      // soft light cone under the shade
      var cy0=Y(l.y+l.sw*.55),ch=w*4.2;
      g=ctx.createLinearGradient(0,cy0,0,cy0+ch);
      g.addColorStop(0,'rgba(255,214,150,'+(.07*f).toFixed(3)+')');g.addColorStop(1,'rgba(255,214,150,0)');
      ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(bx-w*.55,cy0);ctx.lineTo(bx+w*.55,cy0);ctx.lineTo(bx+w*1.7,cy0+ch);ctx.lineTo(bx-w*1.7,cy0+ch);ctx.closePath();ctx.fill();
      // star streak
      g=ctx.createLinearGradient(bx-w*1.2,0,bx+w*1.2,0);
      g.addColorStop(0,'rgba(255,240,200,0)');g.addColorStop(.5,'rgba(255,240,200,'+(.22*f).toFixed(3)+')');g.addColorStop(1,'rgba(255,240,200,0)');
      ctx.fillStyle=g;ctx.fillRect(bx-w*1.2,by-u,w*2.4,2*u);
    }

    // moon
    var mx=X(MOON.x),my=Y(MOON.y),mr=MOON.r*s;
    ctx.globalCompositeOperation='lighter';
    g=ctx.createRadialGradient(mx,my,mr*.9,mx,my,mr*3.2);
    g.addColorStop(0,'rgba(255,240,205,'+(.1*pulse).toFixed(3)+')');g.addColorStop(1,'rgba(255,240,205,0)');
    ctx.fillStyle=g;ctx.fillRect(mx-mr*3.2,my-mr*3.2,mr*6.4,mr*6.4);
    ctx.save();
    ctx.beginPath();ctx.arc(mx,my,mr*.97,0,TAU);ctx.clip();
    // a slow sweep of light across the craters
    var hx=mx+Math.sin(tt*.09)*mr*.6,hy=my+Math.cos(tt*.065)*mr*.45;
    g=ctx.createRadialGradient(hx,hy,0,hx,hy,mr*.9);
    g.addColorStop(0,'rgba(255,246,225,.1)');g.addColorStop(1,'rgba(255,246,225,0)');
    ctx.fillStyle=g;ctx.fillRect(mx-mr,my-mr,mr*2,mr*2);
    ctx.globalCompositeOperation='source-over';
    var sx=mx-Math.sin(tt*.09)*mr*.7,sy=my-Math.cos(tt*.065)*mr*.55;
    g=ctx.createRadialGradient(sx,sy,0,sx,sy,mr*.9);
    g.addColorStop(0,'rgba(0,0,0,.2)');g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g;ctx.fillRect(mx-mr,my-mr,mr*2,mr*2);
    ctx.restore();
    ctx.save();ctx.globalCompositeOperation='lighter';
    ctx.shadowColor='rgba(255,240,205,'+(.7*pulse).toFixed(3)+')';ctx.shadowBlur=mr*.3;
    ctx.strokeStyle='rgba(255,246,225,'+(.14*pulse).toFixed(3)+')';ctx.lineWidth=mr*.035;
    ctx.beginPath();ctx.arc(mx,my,mr*1.0,0,TAU);ctx.stroke();ctx.restore();

    // a broad band of warm light drifting slowly across the wall
    var bp=.5+.5*Math.sin(tt*.07-1.2),bxc=X(-150+bp*1700),bwid=IW*s*.32;
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.translate(bxc,Y(700));ctx.rotate(-.35);
    g=ctx.createLinearGradient(-bwid,0,bwid,0);
    g.addColorStop(0,'rgba(255,214,150,0)');g.addColorStop(.5,'rgba(255,214,150,'+(.075*(.7+.3*Math.sin(tt*.2))).toFixed(3)+')');g.addColorStop(1,'rgba(255,214,150,0)');
    ctx.fillStyle=g;ctx.fillRect(-bwid,-IH*s,bwid*2,IH*s*2);ctx.restore();
    // drifting haze near the lights
    ctx.globalCompositeOperation='lighter';
    var hz=[[760,560,230,.05,.11,.07],[980,720,260,.045,.09,.06],[820,430,200,.04,.13,.05],[250,420,220,.04,.1,.08],[520,600,200,.035,.12,.06],[120,540,230,.04,.08,.05]];
    for(i=0;i<hz.length;i++){
      var b=hz[i],px=X(b[0]+Math.sin(tt*b[4]*.55+i)*90),py=Y(b[1]+Math.cos(tt*b[5]*.7+i*2)*55),pr=b[2]*s;
      g=ctx.createRadialGradient(px,py,0,px,py,pr);
      g.addColorStop(0,'rgba(255,226,175,'+(b[3]*(.8+.2*Math.sin(tt*.3+i))).toFixed(3)+')');g.addColorStop(1,'rgba(255,226,175,0)');
      ctx.fillStyle=g;ctx.fillRect(px-pr,py-pr,pr*2,pr*2);
    }

    // dust + bokeh, brighter where the light falls
    var dx=reduce?0:par.x*W*.012,dy=reduce?0:par.y*H*.008;
    function lightAt(x,y){
      var sum=0,j,q;
      for(j=0;j<bulbs.length;j++){q=bulbs[j];var d2=(x-q.x)*(x-q.x)+(y-q.y)*(y-q.y);sum+=Math.exp(-d2/(q.w*q.w*9))*q.f}
      var m2=(x-mx)*(x-mx)+(y-my)*(y-my);sum+=Math.exp(-m2/(mr*mr*9))*.9;
      return Math.min(sum,1.2);
    }
    for(i=0;i<dust.length;i++){
      var p=dust[i];
      if(!reduce){p.x+=(p.vx+Math.sin(tt*.4+p.ph)*3*u)*dt;p.y+=p.vy*dt;
        if(p.y<-10)p.y=H+5;if(p.x<-10)p.x=W+5;if(p.x>W+10)p.x=-5}
      var sx2=p.x+dx,sy2=p.y+dy,a=(.03+.75*Math.min(1,lightAt(sx2,sy2)))*(.55+.45*Math.sin(tt*1.7+p.ph));
      ctx.globalAlpha=Math.min(1,a);ctx.drawImage(soft,sx2-p.r*2,sy2-p.r*2,p.r*4,p.r*4);
    }
    for(i=0;i<bokeh.length;i++){
      var o=bokeh[i];
      if(!reduce){o.x+=(o.vx+Math.sin(tt*.2+o.ph)*2*u)*dt;o.y+=o.vy*dt;
        if(o.y<-40)o.y=H+30;if(o.x<-40)o.x=W+30;if(o.x>W+40)o.x=-30}
      var bx2=o.x+dx*1.8,by2=o.y+dy*1.8,ba=.02+.12*Math.min(1,lightAt(bx2,by2));
      ctx.globalAlpha=ba;ctx.drawImage(soft,bx2-o.r,by2-o.r,o.r*2,o.r*2);
    }
    ctx.globalAlpha=1;

    // film grain, vignette, intro fade
        ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    if(grain.length){ctx.globalCompositeOperation='source-over';ctx.globalAlpha=.55;ctx.fillStyle=grain[reduce?0:Math.floor(tt*12)%4];ctx.fillRect(0,0,W,H);ctx.globalAlpha=1}
    ctx.fillStyle=vig;ctx.fillRect(0,0,W,H);
    if(!reduce){
      var ia=Math.pow(1-Math.min(1,tt/1.6),2)*.9;
      if(ia>.002){ctx.fillStyle='rgba(0,0,0,'+ia.toFixed(3)+')';ctx.fillRect(0,0,W,H)}
    }
  }

  var vis=true;if(window.IntersectionObserver)new IntersectionObserver(function(e){vis=e[0].isIntersecting}).observe(hero);
  function frame(now){
    if(!vis||document.hidden){last=now;requestAnimationFrame(frame);return}
    if(now-last<30){requestAnimationFrame(frame);return}
    var dt=Math.min(.05,(now-last)/1000||0);last=now;
    t+=dt;par.x+=(tgt.x-par.x)*.05;par.y+=(tgt.y-par.y)*.05;
    draw(t,dt);requestAnimationFrame(frame);
  }

  img.onload=function(){
    bloomA=mkBloom(6,1);bloomB=mkBloom(18,2);soft=buildSprite();ready=true;
    setup();
    if(reduce){draw(2,0)}else{
      last=performance.now();requestAnimationFrame(frame);
      hero.addEventListener('pointermove',function(e){
        var r=hero.getBoundingClientRect();
        tgt.x=(e.clientX-r.left)/r.width-.5;tgt.y=(e.clientY-r.top)/r.height-.5;
      });
      hero.addEventListener('pointerleave',function(){tgt.x=0;tgt.y=0});
    }
  };
  img.src='images/gallery-hero-scene.webp';

  function onResize(){clearTimeout(resizeT);resizeT=setTimeout(function(){if(ready)setup()},150)}
  if(window.ResizeObserver)new ResizeObserver(onResize).observe(hero);else window.addEventListener('resize',onResize);
})();
