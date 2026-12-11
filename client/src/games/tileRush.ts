import { gameShell } from './shell';

// Toca la casilla iluminada antes de que se apague. 3 vidas.
const script = `
var lit,ttl,life,lives,flash,pop,s,ox,oy;
function layout(){s=Math.floor(Math.min(W-40,H-220)/4);ox=(W-s*4)/2;oy=(H-s*4)/2+30}
function next(){var n;do{n=Math.floor(Math.random()*16)}while(n===lit);lit=n;life=Math.max(0.5,1.4-score*0.035);ttl=life}
function miss(){lives--;flash=0.3;if(lives<=0){over();return}next()}
G.reset=function(){layout();lives=3;flash=0;pop=null;lit=-1;next()};
G.resize=layout;
G.down=function(px,py){
  var i=Math.floor((px-ox)/s),j=Math.floor((py-oy)/s);
  if(i<0||j<0||i>3||j>3)return;
  var n=j*4+i;
  if(n===lit){addScore(1);pop={n:n,t:0.25};next()}else miss();
};
G.update=function(dt){ttl-=dt;if(flash>0)flash-=dt;if(pop){pop.t-=dt;if(pop.t<=0)pop=null}if(ttl<=0)miss()};
G.draw=function(){
  x.fillStyle=flash>0?'#2A0E1C':'#0B0A12';x.fillRect(0,0,W,H);
  if(!s)return;
  for(var n=0;n<16;n++){
    var i=n%4,j=Math.floor(n/4),px=ox+i*s+5,py=oy+j*s+5,w=s-10;
    if(n===lit){
      var k=Math.max(0,ttl/life);
      x.fillStyle='rgba(184,255,60,0.25)';rr(px-4,py-4,w+8,w+8,16);x.fill();
      x.fillStyle='#B8FF3C';rr(px,py,w,w,12);x.fill();
      x.fillStyle='rgba(11,10,18,0.35)';rr(px+8,py+w-14,(w-16)*k,6,3);x.fill();
    }else{
      x.fillStyle=pop&&pop.n===n?'#4B5D2A':'#211E2E';rr(px,py,w,w,12);x.fill();
    }
  }
  x.font='900 26px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';
  for(var l=0;l<3;l++){x.fillStyle=l<lives?'#FF3D7F':'#2C2840';x.fillText('\\u2665',W/2-36+l*36,oy-40)}
};
`;

export const tileRushHtml = gameShell({
  key: 'tile-rush',
  title: 'TILE RUSH',
  howTo: 'Toca la casilla verde antes de que se apague. Cada acierto acelera el ritmo. Tienes 3 vidas.',
  accent: '#B8FF3C',
  script,
});
