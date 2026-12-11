import { gameShell } from './shell';

// Arrastra la nave para esquivar bloques y recoger estrellas.
const script = `
var p,obs,stars,spawn,t,grid;
G.reset=function(){p={x:W/2,y:H-120,r:15,tx:W/2};obs=[];stars=[];spawn=0.6;t=0;grid=0};
G.resize=function(){if(p){p.y=H-120}};
G.down=function(px){p.tx=px};
G.move=function(px){p.tx=px};
G.update=function(dt){
  t+=dt;grid=(grid+dt*(120+t*6))%40;
  p.x+=(p.tx-p.x)*Math.min(1,dt*16);
  p.x=Math.max(p.r,Math.min(W-p.r,p.x));
  spawn-=dt;
  if(spawn<=0){
    spawn=Math.max(0.26,0.85-t*0.018);
    var w=34+Math.random()*Math.min(90,W*0.25);
    obs.push({x:Math.random()*(W-w),y:-30,w:w,h:16+Math.random()*14,v:200+t*9+Math.random()*90});
    if(Math.random()<0.4)stars.push({x:24+Math.random()*(W-48),y:-20,v:170+t*4,a:0});
  }
  for(var i=0;i<obs.length;i++){
    var o=obs[i];o.y+=o.v*dt;
    var cx=Math.max(o.x,Math.min(p.x,o.x+o.w)),cy=Math.max(o.y,Math.min(p.y,o.y+o.h));
    if((p.x-cx)*(p.x-cx)+(p.y-cy)*(p.y-cy)<p.r*p.r*0.8){over();return}
  }
  obs=obs.filter(function(o){if(o.y>H){addScore(1);return false}return true});
  for(var j=0;j<stars.length;j++){
    var s=stars[j];s.y+=s.v*dt;s.a+=dt*4;
    if(Math.hypot(s.x-p.x,s.y-p.y)<p.r+13){s.hit=1;addScore(5)}
  }
  stars=stars.filter(function(s){return !s.hit&&s.y<H+20});
};
G.draw=function(){
  x.fillStyle='#0B0A12';x.fillRect(0,0,W,H);
  x.strokeStyle='rgba(56,232,255,0.08)';x.lineWidth=1;x.beginPath();
  for(var gy=grid-40;gy<H;gy+=40){x.moveTo(0,gy);x.lineTo(W,gy)}
  for(var gx=0;gx<W;gx+=40){x.moveTo(gx,0);x.lineTo(gx,H)}
  x.stroke();
  if(!p)return;
  for(var i=0;i<obs.length;i++){var o=obs[i];
    x.fillStyle='rgba(255,61,127,0.25)';rr(o.x-4,o.y-4,o.w+8,o.h+8,8);x.fill();
    x.fillStyle='#FF3D7F';rr(o.x,o.y,o.w,o.h,5);x.fill()}
  for(var j=0;j<stars.length;j++){var s=stars[j];
    x.save();x.translate(s.x,s.y);x.rotate(s.a);x.fillStyle='#FFD23C';x.beginPath();
    for(var k=0;k<10;k++){var r=k%2?5:12,an=k*Math.PI/5;x.lineTo(Math.cos(an)*r,Math.sin(an)*r)}
    x.closePath();x.fill();x.restore()}
  x.fillStyle='rgba(56,232,255,0.22)';x.beginPath();x.arc(p.x,p.y,p.r+9,0,Math.PI*2);x.fill();
  x.fillStyle='#38E8FF';x.beginPath();x.moveTo(p.x,p.y-p.r-4);x.lineTo(p.x+p.r,p.y+p.r);
  x.lineTo(p.x,p.y+p.r*0.45);x.lineTo(p.x-p.r,p.y+p.r);x.closePath();x.fill();
};
`;

export const neonDodgeHtml = gameShell({
  key: 'neon-dodge',
  title: 'NEON DODGE',
  howTo: 'Arrastra el dedo para mover la nave. Esquiva los bloques rosas y atrapa estrellas (+5).',
  accent: '#38E8FF',
  script,
});
