import { gameShell } from './shell';

// Endless runner: toca para saltar los cristales. Velocidad creciente.
const script = `
var gy,d,obs,spd,t,spawn,dist,stars,dash;
function ground(){gy=Math.floor(H*0.68)}
G.reset=function(){ground();d={x:Math.max(36,Math.floor(W*0.12)),y:0,vy:0,w:40,h:46,on:true};
  obs=[];spd=380;t=0;spawn=1.0;dist=0;dash=0;stars=[];
  for(var i=0;i<28;i++)stars.push({x:Math.random()*W,y:Math.random()*gy*0.8,r:Math.random()*1.6+0.4})};
G.resize=ground;
G.down=function(){if(d.on){d.vy=-900;d.on=false}};
G.update=function(dt){
  t+=dt;spd=Math.min(920,380+t*14);dist+=spd*dt;dash=(dash+spd*dt)%48;
  score=Math.floor(dist/60);
  d.vy+=2600*dt;d.y+=d.vy*dt;if(d.y>=0){d.y=0;d.vy=0;d.on=true}
  spawn-=dt;
  if(spawn<=0){var n=Math.random()<0.25?2:1,tall=Math.random()<0.45;
    obs.push({x:W+20,w:20*n+(n-1)*6,h:tall?54:36,n:n});spawn=0.8+Math.random()*0.9}
  for(var i=0;i<obs.length;i++){var o=obs[i];o.x-=spd*dt;
    var l=d.x+7,r=d.x+d.w-7,top=gy+d.y-d.h+8,bot=gy+d.y;
    if(r>o.x+3&&l<o.x+o.w-3&&bot>gy-o.h+4){over();return}}
  obs=obs.filter(function(o){return o.x+o.w>-20});
  for(var k=0;k<stars.length;k++){stars[k].x-=spd*dt*0.05;if(stars[k].x<0)stars[k].x+=W}
};
function crystal(px,h,w){x.beginPath();x.moveTo(px,gy);x.lineTo(px+w*0.15,gy-h*0.7);x.lineTo(px+w/2,gy-h);
  x.lineTo(px+w*0.85,gy-h*0.7);x.lineTo(px+w,gy);x.closePath();x.fill()}
function dino(){var bx=d.x,by=gy+d.y-d.h;x.fillStyle='#FFB13C';
  rr(bx,by+14,d.w-6,d.h-26,8);x.fill();                     // cuerpo
  rr(bx+d.w-22,by,24,20,6);x.fill();                          // cabeza
  x.beginPath();x.moveTo(bx+2,by+20);x.lineTo(bx-12,by+26);x.lineTo(bx+2,by+32);x.closePath();x.fill(); // cola
  x.fillStyle='#0B0A12';x.fillRect(bx+d.w-6,by+6,4,4);        // ojo
  x.fillStyle='#FFB13C';var step=d.on?Math.floor(t*12)%2:0;   // patas
  x.fillRect(bx+8,by+d.h-12,7,step?12:8);x.fillRect(bx+d.w-22,by+d.h-12,7,step?8:12)}
G.draw=function(){
  x.fillStyle='#0B0A12';x.fillRect(0,0,W,H);
  if(!d)return;
  x.fillStyle='rgba(244,241,255,0.55)';
  for(var i=0;i<stars.length;i++){x.beginPath();x.arc(stars[i].x,stars[i].y,stars[i].r,0,Math.PI*2);x.fill()}
  x.fillStyle='rgba(181,123,255,0.18)';x.beginPath();x.arc(W*0.78,gy*0.3,38,0,Math.PI*2);x.fill();
  x.fillStyle='#16141F';x.fillRect(0,gy,W,H-gy);
  x.strokeStyle='#B57BFF';x.lineWidth=2;x.beginPath();x.moveTo(0,gy+1);x.lineTo(W,gy+1);x.stroke();
  x.fillStyle='#2C2840';for(var gx=-dash;gx<W;gx+=48)x.fillRect(gx,gy+16,20,3);
  for(var j=0;j<obs.length;j++){var o=obs[j];
    x.fillStyle='rgba(255,61,127,0.25)';crystal(o.x-4,o.h+6,o.w+8);
    x.fillStyle='#FF3D7F';
    if(o.n===2){crystal(o.x,o.h,20);crystal(o.x+26,o.h*0.8,20)}else crystal(o.x,o.h,o.w)}
  dino();
  if(state==='play'&&t<2.5){x.fillStyle='#A39DBF';x.font='700 16px system-ui,sans-serif';x.textAlign='center';
    x.fillText('Toca para saltar',W/2,gy+60)}
};
`;

export const dinoJumpHtml = gameShell({
  key: 'dino-jump',
  title: 'DINO JUMP',
  howTo: 'Toca la pantalla para saltar los cristales. La velocidad aumenta con la distancia. Un choque y se acaba.',
  accent: '#FFB13C',
  script,
});
