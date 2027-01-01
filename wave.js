// Draw two bundles of interwoven waveforms. Only animate during a session.
(() => {
  const el = document.querySelector('#wave');
  const ctx = el.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let w, h, frame, last = 0;
  const bell = (x, pos, width) => Math.exp(-(((x - pos) / width) ** 2));
  function resize() {
    const size = el.getBoundingClientRect();
    w = size.width;
    h = size.height;
    const density = Math.min(2, devicePixelRatio || 1);
    el.width = w * density;
    el.height = h * density;
    ctx.setTransform(density,0,0,density,0,0);
    draw(0);
  }
  function draw(t) {
    ctx.clearRect(0,0,w,h);
    const narrow = w < 650;
    const cy = h * (narrow ? .47 : h < 230 ? .45 : .46);
    const half = w * .5;
    ctx.globalCompositeOperation = 'lighter';
    for (const side of [0,1]) {
      ctx.save();
      ctx.translate(side ? w : 0, cy);
      ctx.scale(side ? -1 : 1,1);
      const reach = half - (narrow ? 30 : 52);
      const height = Math.min(h * .31, reach * .26);
      const colors = side ? ['#30348e','#6962ff','#699bff','#519aff'] : ['#1755b8','#2c96ff','#45daff','#3c95ff'];
      const haze = ctx.createRadialGradient(reach * .51,0,5,reach * .51,0,reach * .49);
      haze.addColorStop(0,side ? '#454aff17' : '#0c97ff12');
      haze.addColorStop(1,'#08194000');
      ctx.fillStyle = haze;
      ctx.fillRect(0,-cy,reach,h);
      const gradient=ctx.createLinearGradient(0,0,reach,0);
      [0,.27,.62,.88,1].forEach((at,i)=>gradient.addColorStop(at, i===4 ? '#518dff00' : colors[i]));
      ctx.strokeStyle=gradient;
      const pulse = t ? .87 + .14*Math.sin(t*2.5 + side) + .12*Math.sin(t*4.3) : 1;
      const breath= t ? .033*Math.sin(t*1.9+side) : 0;
      function path(x,u,b) {
        const f=x + breath*Math.sin(x*Math.PI);
        const envelope=Math.sin(Math.PI * x)**.72;
        const y = f+(side?.038:0);
        const phase = (side ? -.36 : .18) + (t ? .34*Math.sin(t*1.7+side) : 0);
        if(b===0) return height * pulse * envelope *
            (Math.sin(10.5*y + 2.15*u + phase - .33)*(.25+.75*bell(y,.49,.28))*(1-.57*u)
            + .29*Math.sin(y*17 - u*2.9 + .85 + phase) - .09);
        if(b===1) return height * pulse * envelope *
            (.62*Math.sin(10*y - 2.3*u + 2.48 + phase)*(.4+.55*bell(y,.49,.23))
            +.21*Math.cos(16*y-u*1.2)+.12);
        return height * envelope * (.46*Math.sin(y*8 + 3.8*u + phase)+.23*Math.sin(15*y+1.7*u + phase));
      }
      for (let b=0;b<3;b++) {
        const count=(narrow ? [25,18,8] : [46,30,14])[b];
        for(let j=0;j<count;j++) {
          const u=j/(count-1);
          const edge=1-Math.sin(u*Math.PI);
          ctx.globalAlpha=(b===0?.33:b===1?.22:.09)*(.42+.8*edge);
          ctx.lineWidth=(j===0 || j===count-1)?1.25:.78;
          ctx.beginPath();
          for(let k=0;k<=145;k++){
            const x=k/145;
            ctx.lineTo(x*reach,path(x,u,b));
          }
          ctx.stroke();
        }
      }
      let seed=side+772;
      const rnd=()=>((seed=(seed*16807)%2147483647)/2147483647);
      for(let k=0;k<(narrow?48:145);k++){
        const x=rnd();
        const u=rnd();
        const y=path(x,u,k%3)+(rnd()-.5)*height*1.25;
        ctx.globalAlpha = (.12+rnd()*.58)*Math.sin(Math.PI*x);
        ctx.fillStyle= k%4 ? colors[2] : '#c8e5ff';
        ctx.beginPath();ctx.arc(x*reach,y,.3+rnd()*.73,0,Math.PI*2);ctx.fill();
      }
      ctx.restore();
    }
  }
  function tick(now) {
    frame = 0;
    if (reduced.matches || !['live','busy'].includes(document.body.dataset.state)) {
      draw(0);
      return;
    }
    if (now-last > 40) {draw(now / 1000); last=now;}
    frame=requestAnimationFrame(tick);
  }
  window.updateWave = () => { if (!frame) frame=requestAnimationFrame(tick); };
  reduced.addEventListener?.('change',window.updateWave);
  new ResizeObserver(resize).observe(el);
  resize();
})();
