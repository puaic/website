"use client";
import { useEffect, useRef } from "react";

type Particle = { x:number; y:number; vx:number; vy:number; size:number; color:string; phase:number };
const colors = ["#4165cf","#0898c8","#786bd4","#d87861","#387ebd"];

export function AiNetwork() {
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const canvas=ref.current;
    const ctx=canvas?.getContext("2d",{alpha:true});
    if(!canvas || !ctx) return;
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    let width=0,height=0,particles:Particle[]=[],frame=0,last=0;
    let disposed=false;
    const draw=(now:number,dt=0)=>{
      ctx.clearRect(0,0,width,height);
      for(const p of particles){
        p.x+=p.vx*dt; p.y+=p.vy*dt;
        if(p.x<0||p.x>width){p.x=Math.max(0,Math.min(width,p.x));p.vx=-p.vx;}
        if(p.y<0||p.y>height){p.y=Math.max(0,Math.min(height,p.y));p.vy=-p.vy;}
      }
      const range=width<600?124:172;
      ctx.lineWidth=1;
      for(let i=0;i<particles.length;i++){
        const a=particles[i];
        for(let j=i+1;j<particles.length;j++){
          const b=particles[j], dx=a.x-b.x,dy=a.y-b.y, d2=dx*dx+dy*dy;
          if(d2>range*range)continue;
          const strength=(1-Math.sqrt(d2)/range)*.57;
          ctx.strokeStyle=`rgba(67,104,178,${strength})`;
          ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
        }
      }
      for(const p of particles){
        const pulse=reduced.matches ? .8 : .76+Math.sin(now/1400+p.phase)*.16;
        ctx.fillStyle=p.color;ctx.globalAlpha=.12;
        ctx.beginPath();ctx.arc(p.x,p.y,p.size+3,0,Math.PI*2);ctx.fill();
        ctx.globalAlpha=pulse;
        ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill();
      }
      ctx.globalAlpha=1;
    };
    const resize=()=>{
      const box=canvas.getBoundingClientRect();
      width=Math.max(1,Math.round(box.width));height=Math.max(1,Math.round(box.height));
      const dpr=Math.min(devicePixelRatio||1,1.5);
      canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      const count=Math.min(66,Math.max(24,Math.round(width*height/24000)));
      particles=Array.from({length:count},(_,i)=>{
        const angle=Math.random()*Math.PI*2,speed=17+Math.random()*17;
        return{x:Math.random()*width,y:Math.random()*height,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,size:2.45+Math.random()*1.25,color:colors[i%colors.length],phase:Math.random()*Math.PI*2};
      });
      draw(0);
      canvas.dataset.ready="true";
    };
    const tick=(now:number)=>{
      if(disposed || document.hidden || reduced.matches){frame=0;return;}
      if(now-last>=40){const dt=last?Math.min(.08,(now-last)/1000):0;last=now;draw(now,dt);}
      frame=requestAnimationFrame(tick);
    };
    const restart=()=>{
      cancelAnimationFrame(frame);frame=0;last=0;
      if(!document.hidden&&!reduced.matches)frame=requestAnimationFrame(tick);
      else draw(0);
    };
    resize();restart();
    window.addEventListener("resize",resize,{passive:true});
    document.addEventListener("visibilitychange",restart);
    reduced.addEventListener("change",restart);
    return()=>{disposed=true;cancelAnimationFrame(frame);window.removeEventListener("resize",resize);document.removeEventListener("visibilitychange",restart);reduced.removeEventListener("change",restart);};
  },[]);
  return <canvas ref={ref} className="ambientNeuralCanvas" aria-hidden="true"/>;
}
