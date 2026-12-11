import { gameShell } from './shell';

// Serpiente clásica: desliza para girar (o toca a un lado de la cabeza).
const script = `
var cols=17,rows,cs,ox,oy,snake,dir,queue,food,acc,step,sx,sy,swiped;
function layout(){cs=Math.floor((W-24)/cols);rows=Math.max(10,Math.floor((H-150)/cs));
  ox=Math.floor((W-cols*cs)/2);oy=Math.floor(70+(H-90-rows*cs)/2)}
function place(){var f,hit;do{f={x:Math.floor(Math.random()*cols),y:Math.floor(Math.random()*rows)};
  hit=snake.some(function(p){return p.x===f.x&&p.y===f.y})}while(hit);food=f}
function turn(dx,dy){var lastDir=queue.length?queue[queue.length-1]:dir;
  if((lastDir.x===-dx&&lastDir.y===-dy)||(lastDir.x===dx&&lastDir.y===dy))return;
  if(queue.length<2)queue.push({x:dx,y:dy})}
G.reset=function(){layout();var cx=Math.floor(cols/2),cy=Math.floor(rows/2);
  snake=[{x:cx,y:cy},{x:cx-1,y:cy},{x:cx-2,y:cy}];dir={x:1,y:0};queue=[];acc=0;step=0.14;sx=null;place()};
G.down=function(px,py){sx=px;sy=py;swiped=false};
G.move=function(px,py){if(sx==null)return;var dx=px-sx,dy=py-sy;
  if(Math.abs(dx)<22&&Math.abs(dy)<22)return;
  if(Math.abs(dx)>Math.abs(dy))turn(dx>0?1:-1,0);else turn(0,dy>0?1:-1);
  sx=px;sy=py;swiped=true};
G.up=function(px,py){
  if(sx!=null&&!swiped){var h=snake[0],hx=ox+h.x*cs+cs/2,hy=oy+h.y*cs+cs/2,d=queue.length?queue[queue.length-1]:dir;
    if(d.x!==0)turn(0,py<hy?-1:1);else turn(px<hx?-1:1,0)}
  sx=null};
function tick(){
  if(queue.length)dir=queue.shift();
  var h={x:snake[0].x+dir.x,y:snake[0].y+dir.y};
  if(h.x<0||h.y<0||h.x>=cols||h.y>=rows){over();return}
  var eat=h.x===food.x&&h.y===food.y;
  for(var i=0;i<snake.length-(eat?0:1);i++)if(snake[i].x===h.x&&snake[i].y===h.y){over();return}
  snake.unshift(h);
  if(eat){addScore(1);step=Math.max(0.065,step-0.004);
    if(snake.length>=cols*rows){over('¡COMPLETADO!');return}place()}
  else snake.pop();
}
G.update=function(dt){acc+=dt;while(acc>=step){acc-=step;tick();if(state!=='play')return}};
G.draw=function(){
  x.fillStyle='#0B0A12';x.fillRect(0,0,W,H);
  if(!snake)return;
  x.fillStyle='#16141F';rr(ox-6,oy-6,cols*cs+12,rows*cs+12,14);x.fill();
  x.fillStyle='#1B1926';
  for(var gy=0;gy<rows;gy++)for(var gx=(gy%2);gx<cols;gx+=2)x.fillRect(ox+gx*cs,oy+gy*cs,cs,cs);
  var fx=ox+food.x*cs+cs/2,fy=oy+food.y*cs+cs/2;
  x.fillStyle='rgba(255,61,127,0.25)';x.beginPath();x.arc(fx,fy,cs*0.7,0,Math.PI*2);x.fill();
  x.fillStyle='#FF3D7F';x.beginPath();x.arc(fx,fy,cs*0.38,0,Math.PI*2);x.fill();
  for(var i=snake.length-1;i>=0;i--){var p=snake[i];
    x.fillStyle=i===0?'#D4FF7A':(i%2?'#B8FF3C':'#A6EB2E');
    rr(ox+p.x*cs+1,oy+p.y*cs+1,cs-2,cs-2,Math.max(3,cs*0.3));x.fill()}
  var h=snake[0],ex=ox+h.x*cs+cs/2+dir.x*cs*0.15,ey=oy+h.y*cs+cs/2+dir.y*cs*0.15;
  x.fillStyle='#0B0A12';var e=cs*0.18;
  x.beginPath();x.arc(ex-dir.y*e,ey-dir.x*e,cs*0.09,0,Math.PI*2);x.fill();
  x.beginPath();x.arc(ex+dir.y*e,ey+dir.x*e,cs*0.09,0,Math.PI*2);x.fill();
};
`;

export const snakeHtml = gameShell({
  key: 'snake',
  title: 'SNAKE',
  howTo: 'Desliza el dedo para girar, o toca a un lado de la cabeza. Come los puntos rosas para crecer. No choques con los bordes ni contigo.',
  accent: '#B8FF3C',
  script,
});
