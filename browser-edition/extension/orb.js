// A geodesic sphere rendered locally. No WebGL context, textures or network requests.
const setOrbConnected = (() => {
    const canvas=document.getElementById("orb"), ctx=canvas.getContext("2d");
    if (!ctx) return () => {};
    const ratio=Math.min(window.devicePixelRatio||1,3);
    canvas.width=120*ratio; canvas.height=116*ratio;
    ctx.scale(ratio,ratio);
    const normalize=p=>p.map(v=>v/Math.hypot(...p));
    const middle=(a,b)=>normalize(a.map((v,i)=>v+b[i]));
    const phi=(1+Math.sqrt(5))/2;
    const vertices=[[-1,phi,0],[1,phi,0],[-1,-phi,0],[1,-phi,0],[0,-1,phi],[0,1,phi],
        [0,-1,-phi],[0,1,-phi],[phi,0,-1],[phi,0,1],[-phi,0,-1],[-phi,0,1]].map(normalize);
    const facets=[];
    for (let i=0;i<12;i++) for (let j=i+1;j<12;j++) for(let k=j+1;k<12;k++) {
        const [a,b,c]=[vertices[i],vertices[j],vertices[k]];
        const adjacent=(p,q)=>Math.hypot(...p.map((v,n)=>v-q[n]))<1.1;
        if(!adjacent(a,b)||!adjacent(a,c)||!adjacent(b,c))continue;
        const ab=middle(a,b),ac=middle(a,c),bc=middle(b,c);
        facets.push([a,ab,ac],[b,bc,ab],[c,ac,bc],[ab,bc,ac]);
    }
    const reduce=matchMedia("(prefers-reduced-motion: reduce)");
    let online=false, frame=0, angle=.38, last=0;
    function draw(time){
        frame=0;
        const moving=online&&!reduce.matches&&!document.hidden&&!document.getElementById("overview").hidden;
        if(moving && last)angle+=Math.min(time-last,80)*.00055;
        last=moving?time:0;
        const rot=([x,y,z])=>{
            const u=x*Math.cos(angle)+z*Math.sin(angle), v=z*Math.cos(angle)-x*Math.sin(angle);
            return [u,.94*y-.34*v,.34*y+.94*v];
        };
        ctx.clearRect(0,0,120,116);
        const faces=facets.map(f=>f.map(rot));
        const depth=f=>f.reduce((s,p)=>s+p[2],0);
        faces.sort((a,b)=>depth(a)-depth(b));
        for(const face of faces){
            const n=normalize([0,1,2].map(i=>face.reduce((s,p)=>s+p[i],0)));
            const light=Math.max(0,-.47*n[0]+.68*n[1]+.51*n[2]);
            ctx.fillStyle=online?`hsl(215 79% ${18+46*light}%)`:`hsl(217 10% ${19+20*light}%)`;
            ctx.strokeStyle=online?"rgba(150,201,255,.38)":"rgba(166,178,195,.28)";
            ctx.lineWidth=.65;
            ctx.beginPath();
            face.forEach(([x,y,z],i)=>{
                const r=45/(1-z*.11), px=60+x*r,py=58-y*r;
                if(i)ctx.lineTo(px,py);else ctx.moveTo(px,py);
            });
            ctx.closePath();ctx.fill();ctx.stroke();
        }
        if(moving)frame=requestAnimationFrame(draw);
    }
    function update(){
        cancelAnimationFrame(frame);
        last=0;
        draw(performance.now());
    }
    reduce.addEventListener("change",update);
    document.addEventListener("visibilitychange",update);
    new MutationObserver(update).observe(document.getElementById("overview"),{attributes:true,attributeFilter:["hidden"]});
    update();
    return connected=>{online=connected;update();};
})();
