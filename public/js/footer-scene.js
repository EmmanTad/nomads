/* Footer: coffee photo with a slowly sliding window-light edge, dust and glints. Light-edge and glass positions (LM, LB, FOCUS) are pixel coordinates in images/footer-scene.webp. */
(function(){
    var TAU=Math.PI*2;
  var cv=document.getElementById('ft-scene'),ctx=cv.getContext('2d');
  var box=document.getElementById('ft-media');
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var IW=1426,IH=1774;
  var LM=.68,LB=437,LN=1.2097;           // edge of the window light: y = LB + LM*x, in photo pixels
  var FOCUS={x:700,y:1240};              // glass centre
  var img=new Image(),ready=false;
  var W=1,H=1,u=1,s0=1,vig,soft,grain=[],dust=[],bokeh=[],glints=[];
  var par={x:0,y:0},tgt={x:0,y:0},t=0,last=0,resizeT=0;

  function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var q=Math.imul(a^a>>>15,1|a);q=q+Math.imul(q^q>>>7,61|q)^q;return((q^q>>>14)>>>0)/4294967296}}
  function mk(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}
  function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
  function smooth(a,b,x){var k=clamp((x-a)/(b-a),0,1);return k*k*(3-2*k)}

  function buildSprite(){
    var c=mk(64,64),g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);
    gr.addColorStop(0,'rgba(255,244,224,1)');gr.addColorStop(.35,'rgba(255,232,200,.5)');gr.addColorStop(1,'rgba(255,225,190,0)');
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
  function buildParticles(){
    var R=rng(5),n=clamp(Math.round(W*H/(u*u*20000)),25,60),i;dust=[];bokeh=[];glints=[];
    for(i=0;i<n;i++)dust.push({x:R()*W,y:R()*H,r:(.7+R()*1.5)*u,vx:(R()-.35)*5*u,vy:-(.6+R()*2.6)*u,ph:R()*TAU});
    for(i=0;i<5;i++)bokeh.push({x:R()*W,y:R()*H,r:(8+R()*16)*u,vx:(R()-.4)*3*u,vy:-(.4+R()*1.4)*u,ph:R()*TAU});
    for(i=0;i<26;i++)glints.push({x:495+R()*430,y:930+R()*470,ph:R()*TAU,sp:.25+R()*.5,r:(2+R()*3.5)});
  }

  function setup(){
    u=Math.min(2,window.devicePixelRatio||1);while(u>1&&box.clientWidth*box.clientHeight*u*u>4.2e6)u-=.05;
    W=Math.max(1,Math.round(box.clientWidth*u));H=Math.max(1,Math.round(box.clientHeight*u));
    cv.width=W;cv.height=H;
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    s0=Math.max(W/IW,H/IH)*1.06;
    var rr=Math.hypot(W,H)*.62;
    vig=ctx.createRadialGradient(W*.5,H*.5,Math.min(W,H)*.4,W*.5,H*.5,rr);
    vig.addColorStop(0,'rgba(0,0,0,0)');vig.addColorStop(1,'rgba(0,0,0,.6)');
    buildGrain();buildParticles();
    if(ready&&reduce)draw(6,0);
  }

  // how far the window-light edge has slid, in photo pixels (positive: light creeps into the shadow)
  function edge(tt){
    if(reduce)return 0;
    var k=clamp(tt/3.5,0,1),ease=k*k*(3-2*k);
    return 55*Math.sin(tt*.07)+25*Math.sin(tt*.043+1)-90*(1-ease);
  }

  function draw(tt,dt){
    var i,g,k=reduce?1:1+.02*Math.sin(tt*.06),s=s0*k,e=edge(tt);
    var sx=W*.5,sy=H*.56;
    var cx=reduce?0:par.x*W*.012+Math.sin(tt*.05)*W*.004,cy=reduce?0:par.y*H*.01+Math.cos(tt*.04)*H*.003;
    var ox=clamp(sx-FOCUS.x*s+cx,W-IW*s,0),oy=clamp(sy-FOCUS.y*s+cy,H-IH*s,0);
    function PX(v){return ox+v*s}
    function PY(v){return oy+v*s}

    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
    ctx.fillStyle='#050403';ctx.fillRect(0,0,W,H);
    ctx.drawImage(img,ox,oy,IW*s,IH*s);

    // sliding edge of the window light, kept off the glass
    var bx=700,by=LB+LM*bx,nx=-LM/LN,ny=1/LN;
    function stop(d){return clamp((d+300)/600,0,1)}
    g=ctx.createLinearGradient(PX(bx-nx*300),PY(by-ny*300),PX(bx+nx*300),PY(by+ny*300));
    var paint=false;
    if(e>1){
      var kk=clamp(e/20,0,1),LA=.17*kk;
      g.addColorStop(0,'rgba(255,236,205,0)');g.addColorStop(stop(-e-180),'rgba(255,236,205,0)');
      g.addColorStop(stop(-e-90),'rgba(255,236,205,'+(LA*.3).toFixed(3)+')');
      g.addColorStop(stop(-e),'rgba(255,236,205,'+LA.toFixed(3)+')');g.addColorStop(stop(0),'rgba(255,236,205,'+LA.toFixed(3)+')');
      g.addColorStop(stop(45),'rgba(255,236,205,0)');g.addColorStop(1,'rgba(255,236,205,0)');
      paint='lighter';
    }else if(e<-1){
      var a=-e,k2=clamp(a/20,0,1),DA=.3*k2;
      g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(stop(-45),'rgba(0,0,0,0)');
      g.addColorStop(stop(0),'rgba(0,0,0,'+DA.toFixed(3)+')');g.addColorStop(stop(a),'rgba(0,0,0,'+DA.toFixed(3)+')');
      g.addColorStop(stop(a+70),'rgba(0,0,0,'+(DA*.3).toFixed(3)+')');g.addColorStop(stop(a+150),'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,0)');
      paint='source-over';
    }
    if(paint){
      ctx.save();
      ctx.beginPath();ctx.rect(0,0,W,H);
      ctx.moveTo(PX(514),PY(835));ctx.lineTo(PX(893),PY(835));ctx.lineTo(PX(926),PY(1300));ctx.lineTo(PX(930),PY(1722));ctx.lineTo(PX(488),PY(1722));ctx.lineTo(PX(490),PY(1300));ctx.closePath();
      ctx.clip('evenodd');
      ctx.globalCompositeOperation=paint;ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
      ctx.restore();
    }

    // glints on the glass: slow, occasional twinkle
    ctx.globalCompositeOperation='lighter';
    for(i=0;i<glints.length;i++){
      var q=glints[i],tw=reduce?.3:Math.pow(Math.max(0,Math.sin(tt*q.sp+q.ph)),8);
      if(tw<.02)continue;
      var gr=q.r*s*1.6;
      ctx.globalAlpha=.85*tw;ctx.drawImage(soft,PX(q.x)-gr,PY(q.y)-gr,gr*2,gr*2);
    }
    ctx.globalAlpha=1;

    // cold mist along the table
    var hz=[[260,1560,300,.05,.06,.05],[720,1640,340,.055,.05,.06],[1140,1560,300,.05,.07,.04],[500,1420,260,.03,.05,.07]];
    for(i=0;i<hz.length;i++){
      var b=hz[i],px=PX(b[0]+Math.sin(tt*b[4]+i)*90),py=PY(b[1]+Math.cos(tt*b[5]+i*2)*30),pr=b[2]*s;
      g=ctx.createRadialGradient(px,py,0,px,py,pr);
      g.addColorStop(0,'rgba(228,232,238,'+(b[3]*(.8+.2*Math.sin(tt*.3+i))).toFixed(3)+')');g.addColorStop(1,'rgba(228,232,238,0)');
      ctx.fillStyle=g;ctx.fillRect(px-pr,py-pr,pr*2,pr*2);
    }

    // dust and bokeh, visible where the light falls
    var dx=reduce?0:par.x*W*.012,dy=reduce?0:par.y*H*.008;
    function lit(x,y){
      var ix=(x-ox)/s,iy=(y-oy)/s,d=(-LM*ix+iy-LB)/LN;
      return smooth(-e-50,-e+50,d);
    }
    for(i=0;i<dust.length;i++){
      var p=dust[i];
      if(!reduce){p.x+=(p.vx+Math.sin(tt*.3+p.ph)*2.2*u)*dt;p.y+=p.vy*dt;
        if(p.y<-10)p.y=H+5;if(p.x<-10)p.x=W+5;if(p.x>W+10)p.x=-5}
      var x2=p.x+dx,y2=p.y+dy,a2=(.04+.85*lit(x2,y2))*(.55+.45*Math.sin(tt*1.4+p.ph));
      ctx.globalAlpha=Math.min(1,a2);ctx.drawImage(soft,x2-p.r*2,y2-p.r*2,p.r*4,p.r*4);
    }
    for(i=0;i<bokeh.length;i++){
      var o=bokeh[i];
      if(!reduce){o.x+=(o.vx+Math.sin(tt*.2+o.ph)*2*u)*dt;o.y+=o.vy*dt;
        if(o.y<-40)o.y=H+30;if(o.x<-40)o.x=W+30;if(o.x>W+40)o.x=-30}
      var x3=o.x+dx*1.8,y3=o.y+dy*1.8;
      ctx.globalAlpha=.015+.1*lit(x3,y3);ctx.drawImage(soft,x3-o.r,y3-o.r,o.r*2,o.r*2);
    }
    ctx.globalAlpha=1;

    // film grain, vignette, intro fade
        ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    if(grain.length){ctx.globalCompositeOperation='source-over';ctx.globalAlpha=.55;ctx.fillStyle=grain[reduce?0:Math.floor(tt*12)%4];ctx.fillRect(0,0,W,H);ctx.globalAlpha=1}
    ctx.fillStyle=vig;ctx.fillRect(0,0,W,H);
    if(!reduce){
      var ia=Math.pow(1-Math.min(1,tt/1.4),2)*.85;
      if(ia>.002){ctx.fillStyle='rgba(0,0,0,'+ia.toFixed(3)+')';ctx.fillRect(0,0,W,H)}
    }
  }

  var vis=false;if(window.IntersectionObserver)new IntersectionObserver(function(e){vis=e[0].isIntersecting}).observe(box);else vis=true;
  function frame(now){
    if(!vis||document.hidden){last=now;requestAnimationFrame(frame);return}
    if(now-last<30){requestAnimationFrame(frame);return}
    var dt=Math.min(.07,(now-last)/1000||0);last=now;
    t+=dt;par.x+=(tgt.x-par.x)*.05;par.y+=(tgt.y-par.y)*.05;
    draw(t,dt);requestAnimationFrame(frame);
  }

  img.onload=function(){
    soft=buildSprite();ready=true;setup();
    if(reduce){draw(6,0)}else{
      last=performance.now();requestAnimationFrame(frame);
      box.addEventListener('pointermove',function(e){
        var r=box.getBoundingClientRect();
        tgt.x=(e.clientX-r.left)/r.width-.5;tgt.y=(e.clientY-r.top)/r.height-.5;
      });
      box.addEventListener('pointerleave',function(){tgt.x=0;tgt.y=0});
    }
  };
  img.src='images/footer-scene.webp';

  function onResize(){clearTimeout(resizeT);resizeT=setTimeout(function(){if(ready)setup()},150)}
  if(window.ResizeObserver)new ResizeObserver(onResize).observe(box);else window.addEventListener('resize',onResize);
})();
