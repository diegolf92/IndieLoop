/**
 * Plantilla HTML común para los minijuegos.
 * Cada juego aporta un script que define el objeto `G`:
 *   G.reset(), G.update(dt), G.draw(), G.down(x, y), G.move(x, y), G.up(x, y)
 *   G.persistScore = true  → la puntuación no se reinicia entre rondas
 * y puede llamar a addScore(n), score = n y over(titulo?, etiqueta?).
 * La plantilla gestiona canvas, bucle, puntuación, récord y menús.
 */
export interface GameShellOptions {
  key: string; // clave para guardar el récord
  title: string;
  howTo: string;
  accent: string;
  script: string;
}

export function gameShell({ key, title, howTo, accent, script }: GameShellOptions): string {
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style>
  html,body{margin:0;height:100%;background:#0B0A12;overflow:hidden;touch-action:none;
    -webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;
    font-family:system-ui,-apple-system,Roboto,sans-serif;color:#F4F1FF}
  canvas{display:block;width:100vw;height:100vh;touch-action:none}
  #ov{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;
    gap:14px;background:rgba(11,10,18,.82);text-align:center;padding:24px}
  #ovT{font-size:34px;font-weight:900;letter-spacing:1px;color:${accent}}
  #ovS{font-size:16px;color:#A39DBF;max-width:300px;line-height:1.45}
  #btn{margin-top:10px;border:0;border-radius:999px;padding:16px 44px;font-size:18px;font-weight:900;
    letter-spacing:1px;background:${accent};color:#0B0A12}
  #btn:active{transform:scale(.96)}
</style>
</head>
<body>
<canvas id="c"></canvas>
<div id="ov"><div id="ovT"></div><div id="ovS"></div><button id="btn">JUGAR</button></div>
<script>
(function(){
  var c=document.getElementById('c'),x=c.getContext('2d');
  var ov=document.getElementById('ov'),ovT=document.getElementById('ovT'),ovS=document.getElementById('ovS'),btn=document.getElementById('btn');
  var W=0,H=0,D=1,state='menu',score=0,best=0,last=0,KEY=${JSON.stringify('il_best_' + key)};
  var ACCENT=${JSON.stringify(accent)};
  try{best=+(localStorage.getItem(KEY)||0)}catch(e){}
  function resize(){D=Math.min(window.devicePixelRatio||1,2);W=innerWidth;H=innerHeight;
    c.width=Math.floor(W*D);c.height=Math.floor(H*D);x.setTransform(D,0,0,D,0,0);if(G.resize)G.resize()}
  function addScore(n){score+=n}
  function over(title,label){if(state!=='play')return;state='over';
    if(score>best){best=score;try{localStorage.setItem(KEY,String(best))}catch(e){}}
    ovT.textContent=title||'GAME OVER';ovS.textContent=(label||'Puntos')+': '+score+'  ·  Récord: '+best;
    btn.textContent='REINTENTAR';ov.style.display='flex'}
  function start(){if(!G.persistScore)score=0;G.reset();state='play';ov.style.display='none';last=performance.now()}
  function rr(px,py,w,h,r){x.beginPath();x.moveTo(px+r,py);x.arcTo(px+w,py,px+w,py+h,r);x.arcTo(px+w,py+h,px,py+h,r);
    x.arcTo(px,py+h,px,py,r);x.arcTo(px,py,px+w,py,r);x.closePath()}
  function hud(){x.fillStyle='rgba(11,10,18,.55)';rr(W/2-70,12,140,40,20);x.fill();
    x.fillStyle='#F4F1FF';x.font='900 22px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';
    x.fillText(String(score),W/2,32);x.textAlign='left';x.fillStyle='#6E6890';x.font='700 12px system-ui,sans-serif';
    x.fillText('RÉCORD '+best,12,32)}

  var G={};
  ${script}

  c.addEventListener('pointerdown',function(e){e.preventDefault();if(state==='play'&&G.down)G.down(e.clientX,e.clientY)});
  c.addEventListener('pointermove',function(e){if(state==='play'&&G.move)G.move(e.clientX,e.clientY)});
  c.addEventListener('pointerup',function(e){if(state==='play'&&G.up)G.up(e.clientX,e.clientY)});
  btn.addEventListener('click',start);
  addEventListener('resize',resize);
  resize();G.reset();
  ovT.textContent=${JSON.stringify(title)};ovS.textContent=${JSON.stringify(howTo)};
  function loop(t){var dt=Math.min((t-last)/1000,0.05);last=t;if(state==='play')G.update(dt);G.draw();if(state!=='menu')hud();requestAnimationFrame(loop)}
  requestAnimationFrame(function(t){last=t;loop(t)});
})();
</script>
</body>
</html>`;
}
