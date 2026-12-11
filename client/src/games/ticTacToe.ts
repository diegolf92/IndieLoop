import { gameShell } from './shell';

// Tres en raya contra una IA sencilla. La puntuación es la racha de victorias.
const script = `
G.persistScore=true;
var LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
var b,turn,aiT,win,endT,s,ox,oy;
function layout(){s=Math.floor(Math.min(W-48,H-260)/3);ox=Math.floor((W-s*3)/2);oy=Math.floor((H-s*3)/2)+20}
function winner(bd){
  for(var i=0;i<8;i++){var l=LINES[i];if(bd[l[0]]&&bd[l[0]]===bd[l[1]]&&bd[l[0]]===bd[l[2]])return {p:bd[l[0]],l:l}}
  return bd.indexOf('')<0?{p:'draw'}:null;
}
function aiMove(){
  var free=[],i;for(i=0;i<9;i++)if(!b[i])free.push(i);
  function winningFor(p){for(var k=0;k<free.length;k++){var c=b.slice();c[free[k]]=p;var w=winner(c);if(w&&w.p===p)return free[k]}return -1}
  var m=winningFor('O');                                  // 1. ganar si puede
  if(m<0&&Math.random()<0.8)m=winningFor('X');            // 2. bloquear (a veces se despista)
  if(m<0&&!b[4])m=4;                                      // 3. centro
  if(m<0){var corners=[0,2,6,8].filter(function(c){return !b[c]});if(corners.length)m=corners[Math.floor(Math.random()*corners.length)]}
  if(m<0)m=free[Math.floor(Math.random()*free.length)];
  return m;
}
function check(){win=winner(b);if(win)endT=0.9}
G.reset=function(){layout();b=['','','','','','','','',''];turn='X';aiT=0;win=null;endT=0};
G.resize=layout;
G.down=function(px,py){
  if(turn!=='X'||win)return;
  var i=Math.floor((px-ox)/s),j=Math.floor((py-oy)/s);
  if(i<0||j<0||i>2||j>2)return;
  var n=j*3+i;if(b[n])return;
  b[n]='X';check();if(!win){turn='O';aiT=0.45}
};
G.update=function(dt){
  if(win){
    endT-=dt;
    if(endT<=0){
      if(win.p==='X'){addScore(1);over('¡GANASTE!','Racha')}
      else if(win.p==='O'){over('PERDISTE','Racha');score=0}
      else over('EMPATE','Racha');
    }
    return;
  }
  if(turn==='O'){aiT-=dt;if(aiT<=0){b[aiMove()]='O';check();turn='X'}}
};
function cellCenter(n){return {x:ox+(n%3)*s+s/2,y:oy+Math.floor(n/3)*s+s/2}}
G.draw=function(){
  x.fillStyle='#0B0A12';x.fillRect(0,0,W,H);
  if(!b)return;
  x.fillStyle='#16141F';rr(ox-10,oy-10,s*3+20,s*3+20,22);x.fill();
  x.strokeStyle='#2C2840';x.lineWidth=4;x.lineCap='round';x.beginPath();
  for(var k=1;k<3;k++){x.moveTo(ox+k*s,oy+12);x.lineTo(ox+k*s,oy+s*3-12);x.moveTo(ox+12,oy+k*s);x.lineTo(ox+s*3-12,oy+k*s)}
  x.stroke();
  var r=s*0.28;
  for(var n=0;n<9;n++){
    var c=cellCenter(n);x.lineWidth=Math.max(6,s*0.07);
    if(b[n]==='X'){x.strokeStyle='#38E8FF';x.beginPath();x.moveTo(c.x-r,c.y-r);x.lineTo(c.x+r,c.y+r);x.moveTo(c.x+r,c.y-r);x.lineTo(c.x-r,c.y+r);x.stroke()}
    else if(b[n]==='O'){x.strokeStyle='#FF3D7F';x.beginPath();x.arc(c.x,c.y,r,0,Math.PI*2);x.stroke()}
  }
  if(win&&win.l){var a=cellCenter(win.l[0]),z=cellCenter(win.l[2]);
    x.strokeStyle='rgba(184,255,60,0.9)';x.lineWidth=8;x.beginPath();x.moveTo(a.x,a.y);x.lineTo(z.x,z.y);x.stroke()}
  x.textAlign='center';x.textBaseline='middle';x.font='800 18px system-ui,sans-serif';
  var msg=win?(win.p==='X'?'¡Tres en raya!':win.p==='O'?'La IA gana esta':'Empate'):(turn==='X'?'Tu turno  ·  X':'La IA piensa…');
  x.fillStyle=turn==='X'&&!win?'#38E8FF':'#A39DBF';x.fillText(msg,W/2,oy-44);
};
`;

export const ticTacToeHtml = gameShell({
  key: 'tic-tac-toe',
  title: 'TIC-TAC-TOE',
  howTo: 'Tú eres X y empiezas. Toca una casilla para marcarla. Alinea tres antes que la IA. Cada victoria suma a tu racha.',
  accent: '#38E8FF',
  script,
});
