// Rasterize the five rounded strokes of the FluentCall mark at both install sizes.
const zlib = require("node:zlib"), fs = require("node:fs");
const word = v => {const b=Buffer.alloc(4); b.writeUInt32BE(v>>>0);return b;};
function chunk(name, bytes){
  const data=Buffer.concat([Buffer.from(name), bytes]);
  return Buffer.concat([word(bytes.length),data,word(zlib.crc32(data))]);
}
for(const n of [192,512]){
  const rgba=Buffer.alloc(n*(1+4*n));
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const X=(x+.5)*100/n-50, Y=(y+.5)*100/n-50;
    const d=Math.hypot(Math.max(0,Math.abs(X)-28),Math.max(0,Math.abs(Y)-28))-22;
    const a=Math.min(1,Math.max(0,.5-d*n/100));
    const c=Math.max(-2,Math.min(2,Math.round(X/14)));
    const m=Math.hypot(X-c*14,Math.max(0,Math.abs(Y)-[28,16,5][Math.abs(c)]))-4.4;
    const v=Math.max(0,Math.min(1,.5-m*n/100)),i=y*(1+4*n)+x*4+1;
    const p=(X+Y*.65+50)/100;
    [13+80*v,20+(190-103*p)*v,36+217*v,255*a].forEach((s,j)=>rgba[i+j]=Math.round(s));
  }
  fs.writeFileSync('icon-'+n+'.png',Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
    chunk('IHDR',Buffer.concat([word(n),word(n),Buffer.from([8,6,0,0,0])])),chunk('IDAT',zlib.deflateSync(rgba)),chunk('IEND',Buffer.alloc(0))]));
}
