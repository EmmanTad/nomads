/* Our Story hero: live neon-sign light over the NOMADS photo. SIGN and CR are pixel coordinates in images/story-hero-scene.webp. */
(function(){
  var TAU=Math.PI*2;
  var cv=document.getElementById('st-scene'),ctx=cv.getContext('2d');
  var box=document.getElementById('st-hero');
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var IW=1436,IH=1754;
  var SIGN={x:699,y:648,hw:390};          // neon sign centre and half width, in photo pixels
  var CR={x:0,y:285,w:1388,h:727};        // region that carries the glow
  var img=new Image(),ready=false;
  var W=1,H=1,u=1,s0=1,vig,hot,lv=[],soft,grain=[],dust=[],bokeh=[];
  var par={x:0,y:0},tgt={x:0,y:0},t=0,last=0,resizeT=0;

  function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var q=Math.imul(a^a>>>15,1|a);q=q+Math.imul(q^q>>>7,61|q)^q;return((q^q>>>14)>>>0)/4294967296}}
  function mk(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}
  function clamp(v,a,b){return Math.max(a,Math.min(b,v))}

  function buildGlow(){
    hot=mk(CR.w,CR.h);var g=hot.getContext('2d');
    g.drawImage(img,CR.x,CR.y,CR.w,CR.h,0,0,CR.w,CR.h);
    var cp=mk(CR.w,CR.h);cp.getContext('2d').drawImage(hot,0,0);
    g.globalCompositeOperation='multiply';g.drawImage(cp,0,0);g.drawImage(cp,0,0);
    function level(div,k){
      var w=Math.ceil(CR.w/div),h=Math.ceil(CR.h/div),c=mk(w,h),q=c.getContext('2d');
      q.imageSmoothingQuality='high';q.drawImage(hot,0,0,w,h);
      var c2=mk(w,h);c2.getContext('2d').drawImage(c,0,0);
      q.globalCompositeOperation='lighter';
      for(var i=0;i<k;i++)q.drawImage(c2,0,0);
      return c;
    }
    lv=[level(3,0),level(8,0),level(20,1)];
  }
  function buildSprite(){
    var c=mk(64,64),g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);
    gr.addColorStop(0,'rgba(235,242,255,1)');gr.addColorStop(.35,'rgba(215,230,255,.5)');gr.addColorStop(1,'rgba(200,220,255,0)');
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
    var R=rng(5),n=clamp(Math.round(W*H/(u*u*28000)),30,60),i;dust=[];bokeh=[];
    for(i=0;i<n;i++)dust.push({x:R()*W,y:R()*H,r:(.7+R()*1.4)*u,vx:(R()-.4)*5*u,vy:-(.8+R()*3)*u,ph:R()*TAU});
    for(i=0;i<6;i++)bokeh.push({x:R()*W,y:R()*H,r:(7+R()*15)*u,vx:(R()-.4)*3*u,vy:-(.4+R()*1.6)*u,ph:R()*TAU});
  }

  function setup(){
    u=Math.min(2,window.devicePixelRatio||1);while(u>1&&box.clientWidth*box.clientHeight*u*u>4.2e6)u-=.05;
    W=Math.max(1,Math.round(box.clientWidth*u));H=Math.max(1,Math.round(box.clientHeight*u));
    cv.width=W;cv.height=H;
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    s0=Math.max(W/IW,H/IH)*1.08;
    var rr=Math.hypot(W,H)*.62;
    vig=ctx.createRadialGradient(W*.5,H*.42,Math.min(W,H)*.35,W*.5,H*.42,rr);
    vig.addColorStop(0,'rgba(0,0,0,0)');vig.addColorStop(1,'rgba(0,0,0,.72)');
    buildGrain();buildDust();
    if(ready&&reduce)draw(5,0);
  }

  // neon intensity: ignition stutter, slow breathing, a rare quick flicker
  var SEQ=[[0,0],[.5,0],[.52,.85],[.62,.85],[.64,.15],[.95,.15],[.97,.8],[1.1,.8],[1.12,.25],[1.5,.25],[1.52,1],[1.7,1],[1.72,.5],[2.1,.5],[2.12,1],[2.4,1]];
  function neon(tt){
    if(reduce)return 1;
    var i,v;
    if(tt<2.4){
      for(i=1;i<SEQ.length;i++){
        if(tt<=SEQ[i][0]){var a=SEQ[i-1],b=SEQ[i],k=(tt-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*k}
      }
    }
    v=.97+.03*Math.sin(tt*.4);
    var slot=Math.floor(tt/12),h=Math.sin(slot*127.1)*43758.5453;h=h-Math.floor(h);
    var local=tt-(slot*12+2+8*h);
    if(local>0&&local<.35)v*=.5+.5*Math.abs(Math.cos(local*18));
    return v;
  }

  function draw(tt,dt){
    var i,g,k=reduce?1:1+.02*Math.sin(tt*.06),s=s0*k,ni=neon(tt);
    var sx=W*.5,sy=H*.4;
    var cx=reduce?0:par.x*W*.014+Math.sin(tt*.05)*W*.004,cy=reduce?0:par.y*H*.01+Math.cos(tt*.04)*H*.003;
    var ox=clamp(sx-SIGN.x*s+cx,W-IW*s,0),oy=clamp(sy-SIGN.y*s+cy,H-IH*s,0);
    function X(v){return ox+v*s}
    function Y(v){return oy+v*s}

    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
    ctx.fillStyle='#040404';ctx.fillRect(0,0,W,H);
    ctx.drawImage(img,ox,oy,IW*s,IH*s);

    var nx=X(SIGN.x),ny=Y(SIGN.y),nw=SIGN.hw*s;

    // dim the tubes and their halo when the sign drops
    var dark=clamp(1-ni,0,1);
    if(dark>.01){
      var c=Math.round(255*(1-dark*.8)),cs='rgb('+c+','+c+','+c+')';
      ctx.save();ctx.globalCompositeOperation='multiply';ctx.translate(nx,ny);ctx.scale(1,.32);
      g=ctx.createRadialGradient(0,0,0,0,0,nw*1.7);
      g.addColorStop(0,cs);g.addColorStop(.5,cs);g.addColorStop(1,'rgb(255,255,255)');
      ctx.fillStyle=g;ctx.fillRect(-nw*1.7,-nw*1.7,nw*3.4,nw*3.4);ctx.restore();
    }

    // neon: sharp boost plus three levels of spill light
    var dx0=X(CR.x),dy0=Y(CR.y),dw=CR.w*s,dh=CR.h*s,nn=clamp(ni,0,1.05);
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=.05*nn;ctx.drawImage(hot,dx0,dy0,dw,dh);
    ctx.globalAlpha=.1*nn;ctx.drawImage(lv[0],dx0,dy0,dw,dh);
    ctx.globalAlpha=.16*nn;ctx.drawImage(lv[1],dx0,dy0,dw,dh);
    ctx.globalAlpha=.2*nn;ctx.drawImage(lv[2],dx0,dy0,dw,dh);
    ctx.globalAlpha=1;

    // cool wash on the wall and a faint reflection on the counter
    g=ctx.createRadialGradient(0,0,0,0,0,nw*1.5);
    ctx.save();ctx.translate(nx,ny);ctx.scale(1,.55);
    g.addColorStop(0,'rgba(205,225,255,'+(.07*nn).toFixed(3)+')');g.addColorStop(1,'rgba(205,225,255,0)');
    ctx.fillStyle=g;ctx.fillRect(-nw*1.5,-nw*1.5,nw*3,nw*3);ctx.restore();
    var ry=Y(1150);
    ctx.save();ctx.translate(nx,ry);ctx.scale(1,.12);
    g=ctx.createRadialGradient(0,0,0,0,0,nw*1.1);
    g.addColorStop(0,'rgba(205,225,255,'+(.08*nn).toFixed(3)+')');g.addColorStop(1,'rgba(205,225,255,0)');
    ctx.fillStyle=g;ctx.fillRect(-nw*1.1,-nw*1.1,nw*2.2,nw*2.2);ctx.restore();

    // slow haze in the neon light
    var hz=[[420,640,230,.05,.08,.06],[700,700,260,.05,.06,.05],[980,640,230,.045,.07,.07],[560,520,200,.035,.09,.05],[860,780,230,.035,.05,.08]];
    for(i=0;i<hz.length;i++){
      var b=hz[i],px=X(b[0]+Math.sin(tt*b[4]+i)*90),py=Y(b[1]+Math.cos(tt*b[5]*.9+i*2)*50),pr=b[2]*s;
      g=ctx.createRadialGradient(px,py,0,px,py,pr);
      g.addColorStop(0,'rgba(205,225,255,'+(b[3]*nn*(.8+.2*Math.sin(tt*.3+i))).toFixed(3)+')');g.addColorStop(1,'rgba(205,225,255,0)');
      ctx.fillStyle=g;ctx.fillRect(px-pr,py-pr,pr*2,pr*2);
    }

    // dust + bokeh catching the neon
    var dx=reduce?0:par.x*W*.012,dy=reduce?0:par.y*H*.008,segHalf=SIGN.hw*s,R2=(240*s)*(240*s);
    function lightAt(x,y){
      var ex=Math.max(0,Math.abs(x-nx)-segHalf),ey=y-ny;
      return Math.min(1.1,Math.exp(-(ex*ex+ey*ey)/R2)*nn);
    }
    for(i=0;i<dust.length;i++){
      var p=dust[i];
      if(!reduce){p.x+=(p.vx+Math.sin(tt*.35+p.ph)*2.5*u)*dt;p.y+=p.vy*dt;
        if(p.y<-10)p.y=H+5;if(p.x<-10)p.x=W+5;if(p.x>W+10)p.x=-5}
      var px2=p.x+dx,py2=p.y+dy,a=(.03+.8*lightAt(px2,py2))*(.55+.45*Math.sin(tt*1.5+p.ph));
      ctx.globalAlpha=Math.min(1,a);ctx.drawImage(soft,px2-p.r*2,py2-p.r*2,p.r*4,p.r*4);
    }
    for(i=0;i<bokeh.length;i++){
      var o=bokeh[i];
      if(!reduce){o.x+=(o.vx+Math.sin(tt*.2+o.ph)*2*u)*dt;o.y+=o.vy*dt;
        if(o.y<-40)o.y=H+30;if(o.x<-40)o.x=W+30;if(o.x>W+40)o.x=-30}
      var bx=o.x+dx*1.8,by=o.y+dy*1.8;
      ctx.globalAlpha=.02+.12*lightAt(bx,by);ctx.drawImage(soft,bx-o.r,by-o.r,o.r*2,o.r*2);
    }
    ctx.globalAlpha=1;

    // film grain, vignette, intro fade
        ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    if(grain.length){ctx.globalCompositeOperation='source-over';ctx.globalAlpha=.55;ctx.fillStyle=grain[reduce?0:Math.floor(tt*12)%4];ctx.fillRect(0,0,W,H);ctx.globalAlpha=1}
    ctx.fillStyle=vig;ctx.fillRect(0,0,W,H);
    if(!reduce){
      var ia=Math.pow(1-Math.min(1,tt/1.2),2)*.85;
      if(ia>.002){ctx.fillStyle='rgba(0,0,0,'+ia.toFixed(3)+')';ctx.fillRect(0,0,W,H)}
    }
  }

  var vis=true;if(window.IntersectionObserver)new IntersectionObserver(function(e){vis=e[0].isIntersecting}).observe(box);
  function frame(now){
    if(!vis||document.hidden){last=now;requestAnimationFrame(frame);return}
    if(now-last<30){requestAnimationFrame(frame);return}
    var dt=Math.min(.07,(now-last)/1000||0);last=now;
    t+=dt;par.x+=(tgt.x-par.x)*.05;par.y+=(tgt.y-par.y)*.05;
    draw(t,dt);requestAnimationFrame(frame);
  }

  img.onload=function(){
    buildGlow();soft=buildSprite();ready=true;setup();
    if(reduce){draw(5,0)}else{
      last=performance.now();requestAnimationFrame(frame);
      box.addEventListener('pointermove',function(e){
        var r=box.getBoundingClientRect();
        tgt.x=(e.clientX-r.left)/r.width-.5;tgt.y=(e.clientY-r.top)/r.height-.5;
      });
      box.addEventListener('pointerleave',function(){tgt.x=0;tgt.y=0});
    }
  };
  img.src='images/story-hero-scene.webp';

  function onResize(){clearTimeout(resizeT);resizeT=setTimeout(function(){if(ready)setup()},150)}
  if(window.ResizeObserver)new ResizeObserver(onResize).observe(box);else window.addEventListener('resize',onResize);
})();
