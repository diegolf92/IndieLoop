import { gameShell } from './shell';

// Toca para soltar el bloque. Solo la parte que encaja se queda en la torre.
const script = `
var BH=28,stack,cur,dir,speed,cam,falls,base;
function color(i){return 'hsl('+((i*14+260)%360)+',85%,62%)'}
G.reset=function(){
  var w=Math.min(W*0.6,260);base=H-90;
  stack=[{x:(W-w)/2,w:w}];cur={x:0,w:w};dir=1;speed=170;cam=0;falls=[];
};
G.down=function(){
  var top=stack[stack.length-1];
  if(Math.abs(cur.x-top.x)<5){cur.x=top.x;addScore(2)}
  var l=Math.max(cur.x,top.x),r=Math.min(cur.x+cur.w,top.x+top.w),ov=r-l,lvl=stack.length;
  if(ov<=0){falls.push({x:cur.x,w:cur.w,lvl:lvl,dy:0,v:0});over();return}
  if(cur.x<l)falls.push({x:cur.x,w:l-cur.x,lvl:lvl,dy:0,v:0});
  if(cur.x+cur.w>r)falls.push({x:r,w:cur.x+cur.w-r,lvl:lvl,dy:0,v:0});
  stack.push({x:l,w:ov});addScore(1);
  dir=stack.length%2?1:-1;cur={x:dir>0?-ov:W,w:ov};speed=Math.min(460,speed+11);
};
G.update=function(dt){
  cur.x+=dir*speed*dt;
  if(cur.x+cur.w>W+20){dir=-1}
  if(cur.x<-20){dir=1}
  var target=Math.max(0,stack.length-Math.floor((base-120)/BH)+2)*BH;
  cam+=(target-cam)*Math.min(1,dt*5);
  for(var i=0;i<falls.length;i++){falls[i].v+=900*dt;falls[i].dy+=falls[i].v*dt}
  falls=falls.filter(function(f){return f.dy<H});
};
function yOf(lvl){return base-lvl*BH+cam}
G.draw=function(){
  x.fillStyle='#0B0A12';x.fillRect(0,0,W,H);
  if(!stack)return;
  for(var i=0;i<stack.length;i++){var b=stack[i],y=yOf(i);
    if(y>H||y<-BH)continue;x.fillStyle=color(i);rr(b.x,y,b.w,BH-3,5);x.fill()}
  for(var j=0;j<falls.length;j++){var f=falls[j];x.globalAlpha=0.7;x.fillStyle=color(f.lvl);
    rr(f.x,yOf(f.lvl)+f.dy,f.w,BH-3,5);x.fill();x.globalAlpha=1}
  var cy=yOf(stack.length);x.fillStyle=color(stack.length);rr(cur.x,cy,cur.w,BH-3,5);x.fill();
  x.fillStyle='rgba(255,255,255,0.06)';x.fillRect(0,base+BH,W,H-base);
};
`;

export const stackUpHtml = gameShell({
  key: 'stack-up',
  title: 'STACK UP',
  howTo: 'Toca la pantalla para soltar el bloque. Lo que sobresale se cae. Encaje perfecto: +2.',
  accent: '#B57BFF',
  script,
});
