// Original cuboid models rendered with a fixed isometric camera.
const VoxelWorld = (() => {
  // Small original procedural materials. Patterns are reused, never random per frame.
  const patterns=new Map();
  const terrainCache=new Map();
  const propCache=new Map();
  function material(top,left,right,texture){const p=[top,left,right];p.texture=texture;return p;}
  const stone=material('#aaa995','#747f79','#4b5c61','stone');
  const wood=material('#b18b5b','#805c43','#503d34','wood');
  const grass=material('#6d8864','#4b6049','#33493e','earth');
  const dark=material('#465b63','#293d46','#1e2f36','cloth');
  const palette=(top,left,right)=>material(top,left,right,'cloth');
  function pattern(ctx,kind){
    if(patterns.has(kind))return patterns.get(kind);
    const c=document.createElement('canvas');c.width=c.height=48;
    const g=c.getContext('2d');
    if(kind==='cloth'){
      g.strokeStyle='#f8e9c011';g.lineWidth=.5;
      for(let n=0;n<48;n+=4){g.beginPath();g.moveTo(n,0);g.lineTo(n,48);g.moveTo(0,n);g.lineTo(48,n);g.stroke();}
    }else for(let i=0;i<65;i++){
      const x=(i*17+i*i*3)%48,y=(i*29+i*i*7)%48;
      g.fillStyle=i%3?'#081b2414':'#f7e7b820';
      g.fillRect(x,y,kind==='wood'?.65:1+i%2,kind==='wood'?8+i%15:.7+i%2);
    }
    if(kind==='stone'){
      g.strokeStyle='#15252b1a';g.lineWidth=.65;
      for(let y=6;y<48;y+=17){g.beginPath();g.moveTo(0,y);g.lineTo(48,y+2);g.stroke();
        for(let x=(y%2)*12;x<48;x+=24){g.beginPath();g.moveTo(x,y);g.lineTo(x+1,y+17);g.stroke();}}
    }
    const value=ctx.createPattern(c,'repeat');patterns.set(kind,value);return value;
  }
  function renderer(canvas,scale=66,origin=[303,99]) {
    const ctx=canvas.getContext('2d');
    const project=(x,y,z)=>[origin[0]+(x-y)*scale,origin[1]+(x+y)*scale/2-z*scale];
    function face(points,color,texture){
      ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
      ctx.fillStyle=color;ctx.fill();
      if(texture){ctx.fillStyle=pattern(ctx,texture);ctx.fill();}
    }
    // Face culling also works for the articulated limbs, in world space.
    function surfaces(v,color){
      const faces=[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];
      return faces.flatMap(ids=>{
        const q=ids.map(i=>v[i]),a=q[0],b=q[1],c=q[2];
        const u=b.map((n,i)=>n-a[i]),w=c.map((n,i)=>n-a[i]);
        const n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];
        if(n[0]+n[1]+n[2]<=0)return [];
        const shade=n[2]>Math.abs(n[0])+Math.abs(n[1])?0:n[0]>n[1]?2:1;
        return [{points:q.map(p=>project(...p)),color:color[shade],texture:color.texture,depth:q.reduce((s,p)=>s+p[0]+p[1]+p[2],0)/4}];
      });
    }
    const vertices=(x,y,z,w,d,h)=>[[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z],[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]];
    function cube(x,y,z,w,d,h,color){for(const f of surfaces(vertices(x,y,z,w,d,h),color))face(f.points,f.color,f.texture);}
    return {ctx,project,cube,face,surfaces,vertices,scale};
  }
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  function walk(){
    let segments=[], started=0, facing=[0,1],awaitingFrame=false;
    function sample(time){
      if(awaitingFrame){started=time;awaitingFrame=false;}
      while(segments.length && time>=started+segments[0].duration){
        const step=segments.shift();
        facing=step.direction;
        started+=step.duration;
      }
      if(!segments.length)return {direction:facing};
      const step=segments[0];
      const progress=Math.max(0,(time-started)/step.duration);
      const [x,y]=step.from.map((coordinate,i)=>coordinate+(step.to[i]-coordinate)*progress);
      return {x,y,progress,direction:step.direction};
    }
    function move(path,width,repeated){
      if(path.length<2)return;
      const point=tile=>[tile%width,Math.floor(tile/width)];
      const time=performance.now();
      sample(time);
      const next=path.slice(1).map((tile,i)=>{
        const from=point(path[i]),to=point(tile);
        return {from,to,direction:[to[0]-from[0],to[1]-from[1]],duration:repeated?80:200};
      });
      if(reducedMotion.matches){
        segments=[];
        facing=next.at(-1).direction;
        return;
      }
      if(!segments.length){started=time;awaitingFrame=true;}
      else {
        // Catch up on rapid input while following every legal corner.
        const step=segments[0];
        const elapsed=Math.max(0,time-started);
        step.from=step.from.map((coordinate,i)=>coordinate+(step.to[i]-coordinate)*elapsed/step.duration);
        step.duration-=elapsed;
        started=time;
      }
      segments.push(...next);
      const total=segments.reduce((duration,step)=>duration+step.duration,0);
      if(total>480)for(const step of segments)step.duration*=480/total;
    }
    return {move,sample,reset(){segments=[];facing=[0,1];awaitingFrame=false;}};
  }
  function character(r,key,x,y,z,time,heart,direction=[0,1],progress,action='',actionTime=0) {
    const walking=progress!==undefined;
    const gait=walking?Math.sin(progress*Math.PI*2):0;
    const idle=Math.sin(time*2.2);
    const bob=walking?Math.sin(progress*Math.PI)**2*.035:idle*.009;
    const skeleton=key==='klaus',golem=key==='gunther';
    const cloth=key==='necromancer'?palette('#925d99','#683b72','#382b52'):
      skeleton?palette('#869563','#596541','#384a37'):
      key==='marta'?palette('#d0b999','#a28d71','#746958'):
      key==='jorin'?palette('#cfa567','#9b7349','#654c39'):dark;
    const bone=palette('#f5e2b9','#c5b48f','#8c9486');
    const skin=palette('#d6a179','#b77f60','#895b50');
    const leather=material('#95704c','#684c38','#45362e','wood');
    const gold=palette('#e6c481','#b68a4e','#735634');
    const hair=palette('#342f32','#24252d','#171e27');
    const steel=material('#bdc9be','#84999b','#4e6770','stone');
    const teal=palette('#658d85','#3e6c68','#294c50');
    const gray=palette('#d6ccae','#b1ab9a','#777f7b');
    const queue=[];
    const cast=action==='cast'||action==='heal',strike=action==='strike';
    const pulse=cast?(Math.sin(actionTime*12)+1)*.5:0;
    const blink=time>0&&time%5.7>5.55;
    function box(a,b,c,w,d,h,p=cloth,limb=''){
      const arm=limb.startsWith('arm'),left=limb.endsWith('L');
      const pivot=arm?.70:.36;
      let angle=(left?1:-1)*gait*(arm?.50:.65);
      if(cast&&arm&&!left)angle=-1.15*Math.min(1,actionTime/.1);
      if(strike&&arm)angle=-1.3+Math.min(1,actionTime/.23)*1.8;
      const verts=r.vertices(a,b,c,w,d,h).map(([px,py,pz])=>{
        if(limb==='hat'){const v=px,p=pz-1.065;px=v*Math.cos(-.12)+p*Math.sin(-.12);pz=1.065-v*Math.sin(-.12)+p*Math.cos(-.12);}
        else if(limb){const v=py,p=pz-pivot;py=v*Math.cos(angle)-p*Math.sin(angle);pz=pivot+v*Math.sin(angle)+p*Math.cos(angle);}
        if(action==='fall'){
          const angle=Math.min(1,actionTime/.38)*1.5,oldY=py;
          py=py*Math.cos(angle)+pz*Math.sin(angle);pz=Math.max(.02,pz*Math.cos(angle)-oldY*Math.sin(angle));
        }
        const [dx,dy]=direction;
        return [x+px*dy+py*dx,y-px*dx+py*dy,z+pz+bob];
      });
      queue.push(...r.surfaces(verts,p));
    }
    const limb=(name,a,b,c,w,d,h,p)=>box(a,b,c,w,d,h,p,name);
    // Soft contact shadows anchor models to their tiles instead of floating.
    const [sx,sy]=r.project(x,y,z+.005);
    r.ctx.fillStyle='#0b181956';r.ctx.beginPath();r.ctx.ellipse(sx,sy,r.scale*(golem?.26:.20),r.scale*.095,0,0,Math.PI*2);r.ctx.fill();
    const mesh=['necromancer','klaus','marta'].includes(key)&&CharacterModels.draw(r,x,y,z,time,direction,progress,action,actionTime,key);
    if(mesh){
      // The mesh shares the terrain projection and the existing action effects.
    }else if(['beisser','assel'].includes(key)){
      const shell=key==='assel'?palette('#bb8168','#805547','#4e3d3b'):stone;
      for(let i=0;i<4;i++)box(-.20,-.24+i*.12,.12+Math.sin(time*4+i)*.009,.40,.13,.20-i*.015,shell);
      for(const a of [-.25,.18])for(let i=0;i<3;i++)limb('legL',a,-.2+i*.17,0,.07,.12,.17,dark);
      for(const a of [-.12,.07])box(a,.24,.22,.045,.03,.045,gold);
    }else if(golem){
      for(const [a,side] of [[-.23,'L'],[.07,'R']]){
        limb('leg'+side,a,-.13,.03,.18,.25,.16,dark);
        limb('leg'+side,a,-.10,.17,.16,.19,.22,stone);
      }
      box(-.29,-.17,.38,.58,.34,.40,stone);
      box(-.23,-.15,.78,.46,.30,.13,stone);
      box(-.18,-.15,.91,.36,.28,.27,stone);
      for(const [a,side] of [[-.44,'L'],[.28,'R']]){
        limb('arm'+side,a,-.13,.53,.18,.26,.23,stone);
        limb('arm'+side,a,-.12,.30,.17,.23,.23,dark);
        limb('arm'+side,a,-.11,.27,.18,.23,.13,stone);
      }
      const core=heart==='moss'?palette('#d5f3a2','#8bc695','#4c8c7c'):palette('#fff0ba','#f1a465','#b76944');
      box(-.12,.172,.47,.24,.022,.23,dark);box(-.075,.198,.52,.15,.02,.14,core);
      for(const a of [-.11,.065])box(a,.137,1.06,.06,.02,.035,core);
      box(-.1,.138,.96,.20,.023,.026,dark);
      for(const [a,b,c] of [[-.25,.16,.7],[.12,.16,.4],[-.17,-.17,.94]])box(a,b,c,.07,.04,.075,heart==='moss'?grass:dark);
    }else{
      // Boots and knees articulate around the hips, with opposite arm swing.
      for(const [a,side] of [[-.14,'L'],[.045,'R']]){
        limb('leg'+side,a,-.085,.035,.095,.20,.105,leather);
        limb('leg'+side,a,-.07,.14,.085,.125,.235,skeleton?bone:dark);
        if(skeleton)limb('leg'+side,a-.005,-.075,.23,.095,.13,.045,bone);
      }
      if(skeleton){
        box(-.14,-.09,.36,.28,.17,.11,leather);
        box(-.035,-.06,.45,.07,.09,.30,bone);
        for(let i=0;i<4;i++){
          box(-.14,-.07,.48+i*.052,.28,.15,.024,bone);
          box(-.15,-.08,.48+i*.052,.026,.14,.04,bone);
          box(.124,-.08,.48+i*.052,.026,.14,.04,bone);
        }
      }else{
        box(-.16,-.11,.36,.32,.23,.36);
        if(key==='necromancer'){
          // The portrait's fallen hood, plum mantle, gold seams and bone clasp.
          box(-.21,-.17,.54,.42,.14,.21);
          for(let i=0;i<4;i++)box(-.18+i*.09,-.17+Math.sin(time*2.1+i)*.013,.14+(i%2)*.04,.085,.06,.40,cloth);
          box(-.165,-.09,.25,.07,.23,.18);box(.10,-.09,.27,.07,.23,.18);
          box(-.022,.13,.46,.044,.025,.23,palette('#d2b98c','#ad9977','#827259'));
          for(const a of [-.12,.105])box(a,.133,.4,.015,.018,.22,gold);
          box(-.02,.15,.61,.04,.025,.055,bone);
          box(.05,.145,.4,.028,.03,.09,teal);
        }
        box(-.165,-.115,.38,.33,.24,.045,leather);box(-.035,.13,.385,.07,.025,.045,gold);
        if(key==='marta'){
          // Patched leather apron and shoulder straps, matching the painted portrait.
          box(-.14,.125,.23,.28,.035,.37,leather);
          box(.045,.166,.30,.075,.009,.09,wood);
          for(const a of [-.115,.08])box(a,.13,.59,.028,.024,.14,leather);
          for(let i=0;i<5;i++)box(-.1+i*.04,.166,.40,.018,.012,.009,gold);
        }
        if(key==='jorin'){box(.07,.135,.36,.18,.12,.19,leather);box(.07,.257,.49,.18,.018,.05,gold);}
      }
      for(const [a,side] of [[-.235,'L'],[.16,'R']]){
        limb('arm'+side,a,-.065,.49,.075,.14,.24,skeleton?bone:cloth);
        limb('arm'+side,a,-.06,.39,.075,.13,.105,skeleton?bone:skin);
        if(skeleton)limb('arm'+side,a-.005,-.065,.56,.085,.15,.035,bone);
      }
      box(-.055,-.04,.73,.11,.11,.10,skeleton?bone:skin);
      if(skeleton){
        box(-.145,-.105,.86,.29,.22,.21,bone);
        box(-.11,-.08,.79-Math.max(0,Math.sin(time*1.7))*.012,.22,.20,.07,bone);
        for(const a of [-.108,.035])box(a,.117,.945,.074,.018,.068,dark);
        box(-.025,.12,.903,.05,.027,.05,dark);
        box(-.11,.125,.847,.22,.016,.025,dark);
        for(let i=0;i<6;i++)box(-.1+i*.037,.145,.839,.023,.012,.04,bone);
        // Crooked teal brim, stepped crown, ochre feather and bronze brooch.
        box(-.23,-.17,1.065,.46,.34,.045,teal,'hat');
        box(-.16,-.10,1.11,.30,.23,.085,teal,'hat');box(-.19,-.09,1.195,.20,.18,.07,teal,'hat');box(-.23,-.08,1.25,.12,.14,.05,teal,'hat');
        box(.1,-.06,1.20,.025,.025,.18,gold,'hat');box(.125,-.06,1.27,.028,.025,.1,gold,'hat');
        box(-.19,-.12,.70,.38,.27,.11,cloth);
        box(.05,.17+Math.sin(time*2.3)*.017,.53,.12,.035,.22,cloth);box(.10,.195,.49,.055,.025,.08,cloth);
        box(-.12,.16,.73,.07,.03,.065,gold);
      }else{
        box(-.13,-.095,.84,.26,.21,.22,skin);
        box(-.11,-.08,.80,.22,.19,.07,skin);
        for(const a of [-.079,.042]){
          box(a,.118,.965,.04,.013,blink?.005:.018,dark);
          box(a-.005,.116,1.002,.05,.012,.012,key==='marta'?gray:hair);
        }
        box(-.022,.12,.92,.044,.04,.055,skin);box(-.052,.118,.872,.104,.014,.012,leather);
        for(const a of [-.153,.13])box(a,-.015,.92,.023,.08,.07,skin);
        if(key==='necromancer'){
          box(-.14,-.115,1.044,.28,.23,.055,hair);box(-.145,-.115,.92,.035,.12,.135,hair);
          for(let i=0;i<9;i++)box(-.15+(i%5)*.062,-.13+Math.floor(i/5)*.17,1.05+(i%3)*.012,.074,.075,.06,hair);
          box(.10,-.08,.95,.045,.1,.14,hair);
          box(-.08,.12,.853,.16,.018,.023,hair);
          // Staff and floating soul light follow the right hand.
          limb('armR',.205,.02,.05,.028,.03,.86,wood);
          limb('armR',.18,-.005,.89,.08,.08,.065,gold);
          limb('armR',.193,.006,.94,.055,.055,.065,palette('#e9c8fa','#b287d1','#7362a6'));
        }else if(key==='marta'){
          box(-.14,-.11,1.02,.28,.22,.045,gray);
          box(-.15,-.14,1.055,.30,.20,.065,palette('#be7255','#984d40','#653939'));
          box(-.17,-.14,.98,.06,.1,.09,leather);
          for(let i=0;i<5;i++)box(-.172+(i%2)*.018,.04,.68+i*.06,.055,.07,.065,gray);
          limb('armR',.215,.02,.10,.027,.03,.89,wood);
          limb('armR',.157,-.005,.98,.14,.055,.18,steel);
        }else if(key==='jorin'){
          box(-.21,-.17,1.065,.42,.34,.045,leather);box(-.14,-.1,1.11,.28,.20,.12,cloth);
        }else if(key==='veit'){
          box(-.145,-.12,1.055,.29,.24,.07,steel);box(-.18,-.13,1.04,.36,.26,.03,steel);
          box(-.1,.135,.57,.2,.025,.12,steel);
          limb('armR',.20,.02,.02,.025,.025,1.16,wood);limb('armR',.16,.005,1.17,.1,.05,.14,steel);
        }
      }
    }
    if(action==='hit'||action==='fall'){
      const life=Math.min(1,actionTime/(action==='fall'?.42:.14));
      const [cx,cy]=r.project(x,y,z+.5);
      for(let i=0;i<7;i++){
        const angle=i*2.4,reach=life*r.scale*.32;
        r.ctx.fillStyle=i%2?'#e6c28b':'#d0d8b4';
        r.ctx.fillRect(cx+Math.cos(angle)*reach,cy+Math.sin(angle)*reach-life*r.scale*.2,2.2,2.2);
      }
    }
    queue.sort((a,b)=>a.depth-b.depth);
    for(const f of queue)r.face(f.points,f.color,r.scale>=100?f.texture:undefined);
    if(key==='necromancer'){
      const light=cast?.38:.17;
      glow(r,x+.24,y+.04,z+.98+bob, r.scale*(light+pulse*.08),'rgba(192,148,245,.30)');
      if(!reducedMotion.matches)for(let i=0;i<3;i++){
        const phase=(time*.45+i/3)%1;
        const [a,b]=r.project(x+.24+Math.sin(time*2+i)*.035,y+.04,z+1.02+bob+phase*.2);
        r.ctx.fillStyle='rgba(225,192,255,'+(1-phase)*.7+')';r.ctx.fillRect(a,b,1.5,1.5);
      }
    }
  }
  function glow(r,x,y,z,size,color){
    const [px,py]=r.project(x,y,z);
    const light=r.ctx.createRadialGradient(px,py,0,px,py,size);
    light.addColorStop(0,color);light.addColorStop(1,'rgba(255,180,80,0)');
    r.ctx.fillStyle=light;r.ctx.fillRect(px-size,py-size,size*2,size*2);
  }
  const water=material('#487c81','#346770','#254d5e','earth');
  const wetStone=material('#748c85','#516e68','#39585b','stone');
  const iron=material('#a3aa9b','#627273','#414e52','stone');
  const copper=material('#c4a06b','#92784f','#64583d','stone');

  function footbridge(c,start=.06,length=.88) {
    for(const x of [.18,.70])for(const y of [.16,.76])
      c(x,y,-.12,.09,.09,.27,wood);
    for(const x of [.18,.70])c(x,start,.08,.09,length,.07,wood);
    for(let i=0;i<7;i++)c(.12,start+i*length/7,.15,.72,length/7-.012,.055,wood);
    for(const x of [.15,.80])for(const y of [start,start+length-.06])
      c(x,y,.205,.06,.06,.17,wetStone);
  }

  function sluiceBed(c,x,y,walkable) {
    // The channel runs beneath the existing path across the second row.
    if(y===1){
      c(0,.06,-.13,1,.88,.03,water);
      c(0,0,-.09,1,.06,.12,wetStone);
      c(0,.94,-.09,1,.06,.12,wetStone);
      if(walkable)footbridge(c);
      return true;
    }
    if(x===4&&y===0){
      c(.13,.26,-.13,.68,.74,.03,water);
      for(const a of [.07,.81])c(a,.2,-.11,.10,.8,.20,wetStone);
      c(.12,.18,-.11,.70,.10,.20,wetStone);
      return true;
    }
    if(x===1&&y===2&&!walkable){
      c(.12,.05,-.11,.76,.75,.07,dark);
      for(const a of [.12,.70])c(a,.10,-.06,.18,.57,.30,wetStone);
      c(.12,.06,.23,.76,.20,.14,wetStone);
      return true;
    }
    return false;
  }

  function ripples(r,x,y,time) {
    const pool=x===4&&y===0;
    if(y!==1&&!pool)return;
    for(let i=0;i<5;i++){
      const phase=(time*.37+i*.217)%1;
      const a=pool?.22+phase*.34:.06+phase*.64;
      const b=pool?.34+i*.115:.14+i*.17;
      const [left,top]=r.project(x+a,y+b,-.098);
      const [right,bottom]=r.project(x+a+.19,y+b,-.098);
      r.ctx.globalAlpha=.18+Math.sin(phase*Math.PI)*.32;
      r.ctx.strokeStyle=i%2?'#b7dcd0':'#77bab9';
      r.ctx.lineWidth=i%2?.55:1.15;
      r.ctx.beginPath();r.ctx.moveTo(left,top);r.ctx.lineTo(right,bottom);r.ctx.stroke();
    }
    r.ctx.globalAlpha=1;
  }

  function scenery(r,name,x,y,time) {
    const c=(a,b,z,w,d,h,p)=>r.cube(x+a,y+b,z,w,d,h,p);
    if(name==='Friedhofstor'||name==='Werkhoftor'){
      for(const a of [.12,.74])c(a,.23,0,.14,.27,.72,stone);
      c(.10,.23,.72,.80,.28,.08,wood);
      if(name==='Werkhoftor')c(.73,.20,.81,.18,.32,.08,dark);
    }else if(name==='Bildstock'){
      c(.18,.23,0,.61,.54,.12,stone);
      c(.30,.30,.12,.37,.34,.50,stone);
      c(.35,.25,.37,.26,.04,.19,dark);
      c(.24,.24,.62,.48,.43,.095,stone);
      c(.31,.29,.715,.34,.32,.09,dark);
      for(const a of [.23,.65])c(a,.27,.02,.045,.07,.20,grass);
    }else if(name==='Weglicht'){
      c(.87,.15,0,.07,.07,1.20,wood);
      c(.74,.08,1.11,.23,.22,.07,dark);
      for(const a of [.76,.91])c(a,.12,.86,.025,.14,.26,iron);
      c(.79,.13,.89,.10,.10,.18,['#ffe1a0','#b88c53','#745b40']);
      c(.74,.08,.85,.23,.22,.04,dark);
    }else if(name==='Wachsteg'){
      footbridge(c,.23,.70);
      for(const b of [.34,.74])c(.12,b,.22,.07,.07,.43,wood);
      c(.10,.32,.58,.08,.50,.065,wood);
    }else if(name==='Pegelsteg'||name==='Pegelkammer'){
      if(name==='Pegelkammer'){
        c(.08,.18,.01,.70,.55,.08,wetStone);
        c(.10,.16,.09,.70,.44,.10,wetStone);
        c(.15,.18,.19,.58,.25,.14,wetStone);
        c(.24,.17,.32,.38,.12,.40,dark);
        for(let i=0;i<4;i++)c(.26,.30,.38+i*.073,.14+i*.053,.025,.021,copper);
      }
      c(.78,.27,.19,.075,.075,.56,wood);
      c(.73,.22,.75,.17,.17,.15,iron);
      if(name==='Pegelkammer')c(.76,.25,.77,.119,.119,.10,['#dcffce','#9ed9a5','#659c85']);
    }else if(name==='Unterlauf'){
      for(const [a,b,h] of [[.05,.13,.105],[.18,.14,.075],[.04,.39,.13],[.08,.72,.085]])
        c(a,b,.045,.16,.21,h,wetStone);
      for(const a of [.11,.25,.41])c(a,.075,.046,.027,.027,.14,grass);
    }else if(name==='Wachpfad'){
      c(.12,.12,.02,.76,.76,.045,wood);
      for(const y of [.18,.36,.54,.72])c(.15,y,.066,.7,.025,.02,stone);
    }else if(name==='Rastbank'){
      c(.15,.25,0,.1,.5,.24,wood);c(.72,.25,0,.1,.5,.24,wood);c(.12,.2,.24,.74,.6,.1,wood);
    }else if(name==='Leuchtgarten'){
      c(.15,.2,0,.65,.6,.15,stone);
      for(const a of [.25,.48,.67])c(a,.4,.15,.1,.1,.18,['#d0ffc0','#86b89a','#537e74']);
    }else if(['Gruft','Beinhaus','Magazin','Turmdach','Leuchtfeuer'].includes(name)){
      const tower=['Turmdach','Leuchtfeuer'].includes(name);
      const height=tower?1.42:.89;
      c(.15,.15,0,.65,.65,height,stone);
      c(.12,.12,height,.71,.71,.14,dark);
      c(.35,.12,.04,.29,.04,.60,dark);
      for(const a of [.25,.65])c(a,.105,.08,.09,.07,.64,stone);
      c(.25,.10,.70,.49,.09,.10,stone);
      c(.2,.2,height+.14,.55,.55,.05,stone);
      if(name==='Gruft'){
        for(const a of [.2,.68]){c(a,.08,.18,.06,.06,.16,wood);c(a,.08,.34,.06,.06,.07,['#fff1bd','#e5ad61','#a87548']);}
      }
      if(name==='Leuchtfeuer'){c(.36,.35,1.59,.25,.25,.22,['#fff0b4','#e3ac60','#aa784b']);}
    }else if(['Turmtor','Hoftor','Marta','Seitendurchlass','Wasserstollen','Freier Stollen'].includes(name)){
      for(const a of [.12,.74])c(a,.25,0,.15,.3,.72,stone);
      c(.1,.25,.72,.8,.3,.13,stone);
      if(name!=='Freier Stollen')for(const a of [.35,.5,.65])c(a,.27,.05,.025,.1,.55,dark);
    }else if(name==='Winde'){
      for(const a of [.13,.75]){
        c(a,.3,.19,.12,.40,.16,wetStone);
        c(a,.39,.35,.11,.13,.65,wood);
      }
      c(.15,.39,.69,.69,.14,.09,iron);
      for(const b of [.35,.53])c(.38,b,.55,.21,.09,.32,copper);
      c(.42,.43,.38,.14,.12,.56,copper);
      c(.35,.43,.62,.28,.12,.17,copper);
      c(.47,.44,.08,.035,.035,.55,iron);
      c(.20,.48,.08,.61,.09,.22,wetStone);
    }else if(name==='Glocke'){
      for(const a of [.17,.73])c(a,.2,0,.08,.45,.7,wood);
      c(.12,.2,.67,.72,.15,.09,wood);
      c(.35,.3,.28,.3,.27,.3,['#e9c982','#ae8e54','#816745']);
    }else if(['Regenbeet','Grünes Regenbeet'].includes(name)){
      c(.1,.12,0,.8,.7,.12,wood);
      if(name==='Grünes Regenbeet')for(const a of [.25,.55])for(const b of [.3,.6])c(a,b,.12,.12,.12,.2,grass);
    }else if(['Esse','Brunnen'].includes(name)){
      for(const a of [.18,.62])c(a,.2,0,.18,.6,.4,stone);
      c(.18,.2,0,.62,.15,.4,stone);c(.18,.65,0,.62,.15,.4,stone);
      c(.36,.36,.1,.25,.25,.12,name==='Esse'?['#ffd390','#f0985d','#bc6948']:['#90c8d1','#518b9c','#366578']);
    }else if(['Arbeitstisch','Werkbank','Gerätekiste','Schrottlager'].includes(name)){
      c(.12,.2,0,.12,.12,.25,wood);c(.7,.6,0,.12,.12,.25,wood);c(.1,.15,.25,.76,.62,.12,wood);
      c(.25,.3,.37,.2,.18,.1,stone);
    }
  }
  function terrain(r,map,region){
    const yard=region==='werkhof',wet=region==='schleuse',home=region==='turmhof',road=region==='road';
    const soil=material('#718067','#59634d','#384c42','earth');
    const paving=wet?material('#a1b0a0','#7a9084','#4c6d6a','stone'):
      home?material('#a3ae8e','#7b8a70','#566d5d','stone'):material('#b5aa8e','#918a70','#696d5d','stone');
    for(let depth=0;depth<map.width+map.tiles.length/map.width;depth++)for(let i=0;i<map.tiles.length;i++){
      const x=i%map.width,y=Math.floor(i/map.width);if(x+y!==depth)continue;
      const blocked=map.tiles[i]==='#';
      r.cube(x,y,-.34,1,1,wet?.20:.34,soil);
      const channel=wet&&sluiceBed(
        (a,b,z,w,d,h,p)=>r.cube(x+a,y+b,z,w,d,h,p),x,y,!blocked
      );
      if(wet&&!channel)r.cube(x,y,-.14,1,1,.14,soil);
      // Broken slabs, shallow joints and moss replace the flat beige tile plates.
      if(road&&!blocked){
        const earth=material('#847b64','#5a6555','#3d5148','earth');
        r.cube(x+.03,y+.03,-.015,.94,.94,.035,earth);
        for(const a of [.20,.68]){
          r.cube(x+a,y+.02,.022,.11,.96,.012,dark);
          for(let n=0;n<3;n++)r.cube(x+a+.025,y+.08+n*.31,.035,.045,.12,.009,stone);
        }
        if(i===8||i===13){
          r.cube(x+.10,y+.12,.025,.74,.14,.035,wood);
          r.cube(x+.10,y+.70,.025,.74,.14,.035,wood);
        }
      }
      if(!blocked&&!channel&&!road){
        r.cube(x+.025,y+.025,-.01,.95,.95,.035,material('#637568','#455d51','#364b43','earth'));
        for(let row=0;row<3;row++)for(let col=0;col<3;col++){
          const n=(i*31+row*17+col*7)%13;
          const inset=.055+n*.001;
          r.cube(x+inset+col*.30,y+inset+row*.30,.018+(n%3)*.004,.272,.272,.025,paving);
          if(n<3)r.cube(x+inset+col*.30,y+inset+row*.30,.047,.08,.045,.006,grass);
        }
        if(yard&&i%3===0)for(let k=0;k<3;k++)r.cube(x+.12,y+.20+k*.19,.052,.72,.15,.035,wood);
      }
      // Edge strata and roots give the diorama physical thickness.
      if(x===map.width-1)for(let n=0;n<4;n++)r.cube(x+1.001,y+.08+n*.23,-.22+(n%2)*.05,.004,.14,.026,dark);
      if(y===map.tiles.length/map.width-1)for(let n=0;n<4;n++)r.cube(x+.08+n*.23,y+1.001,-.22+(n%2)*.05,.14,.004,.026,dark);
      if(!channel&&(blocked||i%4===1)){
        for(let n=0;n<4;n++){
          const a=.05+(n%2)*.84,b=.07+Math.floor(n/2)*.82;
          r.cube(x+a,y+b,0,.025,.025,.06+(n%2)*.03,grass);
          if(n===i%4)r.cube(x+a-.012,y+b,.07,.05,.04,.025,palette('#d6c89a','#b1a37a','#7d8163'));
        }
      }
    }
  }
  function tree(r,x,y,seed){
    r.cube(x+.43,y+.42,0,.14,.14,.78,wood);
    r.cube(x+.30,y+.40,.45,.32,.10,.09,wood);
    for(let n=0;n<4;n++){
      const a=.12+(n%2)*.29,b=.13+Math.floor(n/2)*.27;
      r.cube(x+a,y+b,.53+(n%3)*.12,.40,.39,.29,grass);
    }
    r.cube(x+.25,y+.23,.90+(seed%2)*.07,.50,.49,.30,material('#7a9878','#4e7562','#34584c','earth'));
    r.cube(x+.35,y+.32,1.19+(seed%2)*.07,.29,.28,.18,grass);
  }
  function prop(r,name,x,y,seed=0){
    if(!name)return;
    const key=name==='tree'?'tree'+seed%2:name;
    let canvas=propCache.get(key);
    if(!canvas){
      canvas=document.createElement('canvas');canvas.width=300;canvas.height=480;
      const paint=renderer(canvas,66,[75,150]);paint.ctx.scale(2,2);
      if(name==='tree')tree(paint,0,0,seed);else scenery(paint,name,0,0,0);
      propCache.set(key,canvas);
    }
    const [px,py]=r.project(x,y,0);
    r.ctx.drawImage(canvas,px-75,py-150,150,240);
  }
  function mount(grid,map,state,motion) {
    grid.classList.add('voxel-map');
    const canvas=document.createElement('canvas');canvas.width=1320;canvas.height=880;canvas.className='voxel-scene';canvas.setAttribute('aria-hidden','true');grid.append(canvas);
    const r=renderer(canvas);r.ctx.scale(2,2);
    const region=state.region||(state.yard?'werkhof':'friedhof');
    const isSluice=region==='schleuse';
    const isRoad=region==='road';
    const terrainKey=region+'|'+map.width+'|'+map.tiles;
    let ground=terrainCache.get(terrainKey);
    if(!ground){
      ground=document.createElement('canvas');ground.width=1320;ground.height=880;
      const base=renderer(ground);base.ctx.scale(2,2);terrain(base,map,region);
      if(terrainCache.size>=12)terrainCache.delete(terrainCache.keys().next().value);
      terrainCache.set(terrainKey,ground);
    }
    const buttons=[...grid.querySelectorAll('button,.rock')];
    buttons.forEach((button,i)=>{
      const [cx,cy]=r.project(i%map.width+.5,Math.floor(i/map.width)+.5,0);
      Object.assign(button.style,{left:(cx-55)/660*100+'%',top:(cy-27)/440*100+'%',width:110/660*100+'%',height:54/440*100+'%'});
    });
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    function frame(time) {
      if(!canvas.isConnected)return;
      r.ctx.clearRect(0,0,660,440);
      r.ctx.drawImage(ground,0,0,660,440);
      const t=reduced?0:time/1000;
      const pose=motion.sample(time);
      const moving=!reduced && pose.progress!==undefined;
      const partyX=moving?pose.x:state.pos%map.width;
      const partyY=moving?pose.y:Math.floor(state.pos/map.width);
      const partyTile=Math.floor(partyX+.5)+Math.floor(partyY+.5)*map.width;
      grid.classList.toggle('walking',moving);
      for(let depth=0;depth<map.width+map.tiles.length/map.width;depth++){
        for(let i=0;i<map.tiles.length;i++){
          const x=i%map.width,y=Math.floor(i/map.width);
          if(x+y!==depth)continue;
          const blocked=map.tiles[i]==='#',name=map.places[i]?.[0];
          if(blocked){
            if(isRoad){
              const height=.16+(i%3)*.09;
              for(let n=0;n<3;n++)r.cube(x+.12+n*.23,y+.26,0,.23,.34,height+(n%2)*.14,stone);
              r.cube(x+.23,y+.31,height,.38,.18,.035,grass);
              if(i%2===0){
                r.cube(x+.63,y+.68,0,.065,.065,.75,wood);
                r.cube(x+.50,y+.68,.49,.30,.065,.06,wood);
              }
              continue;
            }
            if(isSluice){
              ripples(r,x,y,t);
              continue;
            }
            const near=Math.abs(x-partyX)+Math.abs(y-partyY)<1.25&&x+y>partyX+partyY;
            r.ctx.globalAlpha=near?.30:1;prop(r,'tree',x,y,i);r.ctx.globalAlpha=1;
          }else{
            if(i===state.pos){
              const a=r.project(x,y,.04),b=r.project(x+1,y,.04),c=r.project(x+1,y+1,.04),d=r.project(x,y+1,.04);
              r.ctx.strokeStyle=moving?'#d8b981':'#ffe0a0';r.ctx.lineWidth=moving?2:4;r.ctx.beginPath();[a,b,c,d,a].forEach(([px,py],k)=>k?r.ctx.lineTo(px,py):r.ctx.moveTo(px,py));r.ctx.stroke();
            }
            const strength=reduced?1:1+Math.sin(t*2)*.05;
            if(['Gruft','Esse','Leuchtfeuer','Weglicht'].includes(name)){
              glow(r,x+.5,y+.5,.04,80*strength,'rgba(255,191,98,.28)');
            }
            if(state.harvest?.lit && (name==='Pegelsteg'||name==='Pegelkammer'))glow(r,x+.4,y+.4,.5,60,'rgba(158,243,179,.4)');
            if(name==='Leuchtgarten')glow(r,x+.5,y+.5,.08,65,'rgba(153,237,174,.25)');
            prop(r,name,x,y);
            if(name==='Weglicht')glow(r,x+.84,y+.18,.98,48*strength,'rgba(255,196,104,.38)');
            if(name==='Gruft')glow(r,x+.47,y+.12,.36,36*strength,'rgba(255,203,112,.42)');
            if(name==='Esse'){
              glow(r,x+.5,y+.5,.24,45*strength,'rgba(255,160,77,.45)');
              if(!reduced)for(let n=0;n<4;n++){
                const phase=(t*.4+n*.25)%1;
                const [a,b]=r.project(x+.5+Math.sin(t*2+n)*.08,y+.5,.25+phase*.65);
                r.ctx.fillStyle='rgba(255,206,122,'+(1-phase)+')';r.ctx.fillRect(a,b,1.5,2.5);
              }
            }
            if(name==='Leuchtfeuer')glow(r,x+.48,y+.48,1.70,65*strength,'rgba(255,218,133,.5)');
            if(state.region==='turmhof' && state.tower?.built){
              const home=state.tower;
              if(i===Brief.courierTile(home)){
                character(r,'jorin',x+.28,y+.72,0,t);
                if(!home.letter)glow(r,x+.28,y+.72,.7,23,'rgba(255,222,153,.32)');
              }
              if(i===15 && home.route==='tunnel' && home.discovery!=='done')glow(r,x+.5,y+.5,.2,45,'rgba(160,244,180,.38)');
            }
            if((state.region==='friedhof'||(!state.region&&!state.yard)) && i===4)character(r,'marta',x+.7,y+.7,0,t);
            if((state.region==='turmhof' && i===0)||(state.region==='schleuse'&&i===2))character(r,'veit',x+.7,y+.3,0,t);
            if(!state.region && state.yard && !state.yard.won && i===19)character(r,'gunther',x+.65,y+.5,.4,t,state.yard.heart);
            if(i===partyTile){
              const progress=moving?pose.progress:undefined;
              const bridgeHeight=isSluice? .04+.16*Math.max(0,1-Math.abs(partyY-1)): .04;
              const party=[
                ['klaus',.21,.86],
                ['necromancer',.50,.57]
              ];
              if(state.yard?.won)party.push(['gunther',.84,.23]);
              party.sort((a,b)=>a[1]+a[2]-b[1]-b[2]);
              for(const [key,ox,oy] of party)character(r,key,partyX+ox,partyY+oy,bridgeHeight,t,state.yard?.heart,pose.direction,progress);
            }
            if(name==='Unterlauf' && state.sluice?.warning){
              const red=state.sluice.warning==='confirmed';
              r.cube(x+.075,y+.89,.045,.095,.095,.73,wood);
              r.cube(x+.03,y+.85,.52,.20,.17,.24,iron);
              const marker=red?['#fac0a1','#c65a4b','#803d3c']:['#ffebba','#e0b45d','#996c44'];
              r.cube(x+.022,y+.865,.585,.225,.165,.125,marker);
              r.cube(x+.10,y+1.034,.625,.065,.014,.022,copper);
            }
          }
        }
      }
      if(!reduced)requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  function actor(node,key,heart) {
    const canvas=document.createElement('canvas');canvas.width=200;canvas.height=240;canvas.setAttribute('aria-hidden','true');node.append(canvas);
    const r=renderer(canvas,153,[100,212]),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lastAction='',actionStart=0;
    function frame(time){
      if(!canvas.isConnected)return;
      const action=reduced?'':node.dataset.motion||'';
      if(action!==lastAction){lastAction=action;actionStart=time;}
      r.ctx.clearRect(0,0,200,240);
      // A gentle breathing pose with character-specific cloth and soul light.
      character(r,key,0,0,0,reduced?0:time/1000,heart,[0,1],undefined,action,(time-actionStart)/1000);
      if(!reduced)requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  return {mount,actor,walk};
})();
