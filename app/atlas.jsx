'use client';
import { useEffect,useRef } from 'react';

// Render a static stack of contour sheets; no animation loop on mobile.
export default function Atlas() {
  const ref=useRef(null);
  useEffect(()=>{
    let disposed=false, cleanup;
    import('three').then(T=>{
      const host=ref.current;
      if(disposed || !host) return;
      let renderer;
      try { renderer=new T.WebGLRenderer({alpha:true,antialias:true}); } catch {return;}
      const scene=new T.Scene(), camera=new T.OrthographicCamera(-4,4,3,-3,.1,100);
      camera.position.set(6,4.6,6); camera.lookAt(0,0,0);
      const group=new T.Group(); scene.add(group);
      for(let layer=0;layer<12;layer++){
        const points=[];
        for(let step=0;step<160;step++){
          const t=step*Math.PI/80;
          const x=Math.sign(Math.cos(t))*Math.pow(Math.abs(Math.cos(t)),.56)*2.5;
          const z=Math.sign(Math.sin(t))*Math.pow(Math.abs(Math.sin(t)),.56)*1.8;
          points.push(new T.Vector3(x,layer*.13-.7+.33*Math.sin(x*1.1+z*.65+layer*.1),z));
        }
        const line=new T.LineLoop(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:layer===11?0xffc96f:0xc7d8ff}));
        group.add(line);
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio,2)); host.appendChild(renderer.domElement);
      const draw=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;camera.left=-3.15*w/h;camera.right=-camera.left;camera.top=3.15;camera.bottom=-3.15;camera.updateProjectionMatrix();renderer.setSize(w,h);renderer.render(scene,camera);};
      const observer=new ResizeObserver(draw); observer.observe(host);draw();
      cleanup=()=>{observer.disconnect(); group.children.forEach(l=>{l.geometry.dispose();l.material.dispose()});renderer.dispose();renderer.domElement.remove();};
    }).catch(()=>{});
    return ()=>{disposed=true;cleanup?.();};
  },[]);
  return <div ref={ref} className="atlas" aria-hidden="true"/>;
}
