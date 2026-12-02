import L from "leaflet";
import { CountryRecord, SspId, HorizonYear } from "../types/ssp";

export interface HazardRenderState { country: CountryRecord; ssp: SspId; year: HorizonYear; }

const MAX_PARTICLES = 110;
type PKind = "rain" | "ember" | "smoke" | "debris" | "hail";
interface P { x:number; y:number; vx:number; vy:number; life:number; max:number; r:number; kind:PKind; }
const pool: P[] = [];
const add = (p: P) => { if (pool.length >= MAX_PARTICLES) pool.splice(0,1); pool.push(p); };
const rn = () => Math.random();

function tickPool(ctx: CanvasRenderingContext2D, kind: PKind) {
  for (let i = pool.length - 1; i >= 0; i--) {
    const p = pool[i]; if (p.kind !== kind) continue;
    p.x += p.vx; p.y += p.vy; p.life++;
    const a = 1 - p.life / p.max;
    if (kind === "rain") {
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + p.vx*5, p.y + p.vy*5);
      ctx.strokeStyle = `rgba(140,190,255,${a*0.7})`; ctx.lineWidth = p.r; ctx.stroke();
    } else if (kind === "ember") {
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28);
      ctx.fillStyle = `rgba(255,${80+rn()*60|0},0,${a*0.9})`; ctx.fill();
    } else if (kind === "smoke") {
      p.r += 0.15; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28);
      ctx.fillStyle = `rgba(80,80,80,${a*0.3})`; ctx.fill();
    } else if (kind === "debris") {
      ctx.fillStyle = `rgba(100,100,80,${a*0.65})`; ctx.fillRect(p.x, p.y, p.r, p.r);
    } else if (kind === "hail") {
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28);
      ctx.strokeStyle = `rgba(200,230,255,${a*0.85})`; ctx.lineWidth=1; ctx.stroke();
      if (p.life === p.max-2) { ctx.beginPath(); ctx.arc(p.x,p.y,p.r*3,0,6.28);
        ctx.strokeStyle="rgba(180,220,255,0.4)"; ctx.stroke(); }
    }
    if (p.life >= p.max) pool.splice(i, 1);
  }
}

function spiral(ctx: CanvasRenderingContext2D, cx:number, cy:number, t:number, arms:number, spd:number, color:string) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(t*spd);
  for (let a=0; a<arms; a++) {
    ctx.beginPath();
    for (let i=0; i<75; i++) { const ag=(a*6.28/arms)+i*0.13, r=4+i*1.5;
      i===0 ? ctx.moveTo(Math.cos(ag)*r, Math.sin(ag)*r) : ctx.lineTo(Math.cos(ag)*r, Math.sin(ag)*r); }
    ctx.strokeStyle=color; ctx.lineWidth=1.6; ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(0,0,9,0,6.28); ctx.strokeStyle="rgba(255,255,255,0.75)"; ctx.lineWidth=2; ctx.stroke();
  ctx.restore();
}

function drawMonsoonCyclone(ctx:CanvasRenderingContext2D, cx:number, cy:number, t:number, bx:number, by:number) {
  spiral(ctx, bx, by, t, 3, 0.9, "rgba(100,160,255,0.5)");
  if (rn()<0.35) add({x:bx+(rn()-.5)*160, y:by+(rn()-.5)*160, vx:-0.6, vy:2.4, life:0, max:28, r:1.2, kind:"rain"});
  tickPool(ctx, "rain");
}

function drawHurricaneTornado(ctx:CanvasRenderingContext2D, cx:number, cy:number, t:number) {
  spiral(ctx, cx, cy, t, 4, 1.1, "rgba(80,120,210,0.45)");
  for (let f=0;f<2;f++) {
    const fx=cx+(f?38:-38)+Math.sin(t*1.3+f)*10, fy=cy+20;
    ctx.beginPath(); ctx.moveTo(fx-12, fy-30); ctx.quadraticCurveTo(fx+Math.sin(t+f)*8, fy, fx+4, fy+40);
    ctx.strokeStyle="rgba(60,80,180,0.5)"; ctx.lineWidth=3; ctx.stroke();
  }
  if (rn()<0.4) { const a=rn()*6.28;
    add({x:cx+Math.cos(a)*50, y:cy+Math.sin(a)*50, vx:Math.cos(a+1.57)*1.8, vy:Math.sin(a+1.57)*1.8, life:0, max:40, r:2, kind:"debris"}); }
  tickPool(ctx, "debris");
}

function drawHeatWildfire(ctx:CanvasRenderingContext2D, cx:number, cy:number, t:number) {
  for (let b=0;b<4;b++) {
    const dy=Math.sin(t*1.4+b*1.1)*6;
    ctx.beginPath(); ctx.moveTo(cx-70, cy-30+b*18+dy);
    ctx.bezierCurveTo(cx-20,cy-24+b*18+dy*1.3, cx+20,cy-36+b*18+dy, cx+70,cy-30+b*18+dy);
    ctx.strokeStyle=`rgba(255,${140-b*20},0,${0.18+b*0.04})`; ctx.lineWidth=4+b; ctx.stroke();
  }
  if (rn()<0.5) add({x:cx+(rn()-.5)*100, y:cy+30, vx:(rn()-.5)*1.4, vy:-1.6-rn()*1.2, life:0, max:50, r:1.5+rn(), kind:"ember"});
  if (rn()<0.25) add({x:cx+(rn()-.5)*60, y:cy, vx:(rn()-.5)*0.6, vy:-0.8-rn()*0.5, life:0, max:70, r:6+rn()*6, kind:"smoke"});
  tickPool(ctx, "ember"); tickPool(ctx, "smoke");
}

function drawHailAlpine(ctx:CanvasRenderingContext2D, cx:number, cy:number, t:number) {
  if (rn()<0.5) add({x:cx+(rn()-.5)*140, y:cy-60, vx:(rn()-.5), vy:3.5+rn()*2, life:0, max:30, r:2.5+rn()*1.5, kind:"hail"});
  tickPool(ctx, "hail");
  const pulse=(Math.sin(t*0.8)+1)*0.5;
  ctx.beginPath(); ctx.arc(cx, cy+10, 20+pulse*12, 0, 6.28);
  ctx.strokeStyle=`rgba(140,210,255,${0.3*pulse})`; ctx.lineWidth=2; ctx.stroke();
}

function drawSurgeRings(ctx:CanvasRenderingContext2D, cx:number, cy:number, t:number) {
  for (let r=0;r<3;r++) {
    const ph=(t*0.7+r*0.9)%(6.28), rad=24+r*22+Math.sin(ph)*8;
    const al=0.5-r*0.12-(Math.sin(ph)*0.5+0.5)*0.2, hue=180+Math.sin(ph)*60;
    ctx.beginPath(); ctx.arc(cx, cy, rad, 0, 6.28);
    ctx.strokeStyle=`hsla(${hue},80%,60%,${al})`; ctx.lineWidth=2.5-r*0.4; ctx.stroke();
  }
}

function drawInlandPulse(ctx:CanvasRenderingContext2D, cx:number, cy:number, t:number) {
  const h=(Math.sin(t*1.1)+1)*0.5, fl=(Math.sin(t*1.4+1.8)+1)*0.5;
  ctx.beginPath(); ctx.arc(cx,cy,28+h*10,0,6.28); ctx.strokeStyle=`rgba(255,160,30,${h*0.45+0.15})`; ctx.lineWidth=2.5; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx,cy,42+fl*12,0,6.28); ctx.strokeStyle=`rgba(60,140,255,${fl*0.35})`; ctx.lineWidth=2; ctx.stroke();
}

export function startHazardOverlay(map: L.Map, getState: () => HazardRenderState): () => void {
  const container = map.getContainer();
  const canvas = document.createElement("canvas");
  canvas.id = "hazard-canvas";
  canvas.style.cssText = "position:absolute;inset:0;pointer-events:none;z-index:420;";
  container.style.position = "relative";
  container.appendChild(canvas);
  const ctx = canvas.getContext("2d")!;
  let rafId = 0;
  const t0 = performance.now();

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = container.clientWidth, h = container.clientHeight;
    canvas.width = w*dpr; canvas.height = h*dpr;
    canvas.style.width = w+"px"; canvas.style.height = h+"px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();

  function render() {
    const { country, ssp, year } = getState(); void ssp; void year;
    const t = (performance.now() - t0) / 1000;
    ctx.clearRect(0, 0, container.clientWidth, container.clientHeight);

    const { hazard_profile, coordinates, iso3 } = country;
    const [lat, lon] = coordinates;
    const { x: cx, y: cy } = map.latLngToContainerPoint(L.latLng(lat, lon));

    if (hazard_profile.regime === "monsoon_cyclone") {
      const origin = iso3 === "IND" ? L.latLng(14.5, 88.0) : L.latLng(lat, lon);
      const { x: bx, y: by } = map.latLngToContainerPoint(origin);
      drawMonsoonCyclone(ctx, cx, cy, t, bx, by);
    } else if (hazard_profile.regime === "hurricane_tornado") {
      drawHurricaneTornado(ctx, cx, cy, t);
    } else if (hazard_profile.regime === "heat_wildfire") {
      drawHeatWildfire(ctx, cx, cy, t);
    } else {
      drawHailAlpine(ctx, cx, cy, t);
    }

    hazard_profile.sea_level_surge_active
      ? drawSurgeRings(ctx, cx, cy, t)
      : drawInlandPulse(ctx, cx, cy, t);

    rafId = requestAnimationFrame(render);
  }

  rafId = requestAnimationFrame(render);
  const onMapChange = () => resize();
  map.on("move zoom resize viewreset", onMapChange);

  return () => {
    cancelAnimationFrame(rafId);
    map.off("move zoom resize viewreset", onMapChange);
    canvas.remove();
    pool.length = 0;
  };
}
