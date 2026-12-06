// Original cuboid models rendered with a fixed isometric camera.
const VoxelWorld = (() => {
  function renderer(canvas, scale=60, origin=[300,100]) {
    const ctx=canvas.getContext('2d');
    const project=(x,y,z)=>[origin[0]+(x-y)*scale,origin[1]+(x+y)*scale/2-z*scale];
    function face(points,color) {
      ctx.fillStyle=color;ctx.beginPath();
      points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();
    }
    function cube(x,y,z,w,d,h,color) {
      const p=(a,b,c)=>project(a,b,c);
      face([p(x,y+d,z),p(x+w,y+d,z),p(x+w,y+d,z+h),p(x,y+d,z+h)],color[1]);
      face([p(x+w,y,z),p(x+w,y+d,z),p(x+w,y+d,z+h),p(x+w,y,z+h)],color[2]);
      face([p(x,y,z+h),p(x+w,y,z+h),p(x+w,y+d,z+h),p(x,y+d,z+h)],color[0]);
    }
    return {ctx,project,cube,face};
  }
  const stone=['#b4b6a0','#737f7b','#536369'];
  const wood=['#b68b59','#7d533f','#513c35'];
  const grass=['#79966d','#526a51','#344c43'];
  const dark=['#4c626a','#293d46','#1e2f36'];
  function character(r,key,x,y,z,time,heart) {
    const bob=Math.sin(time*2.6)*.025;
    const cloth=key==='klaus'?['#eadbb1','#adac95','#7b8e87']:key==='necromancer'?['#b084c2','#71527f','#493d61']:key==='gunther'?stone:key==='marta'?['#c78f68','#94674d','#674a41']:dark;
    const box=(a,b,c,w,d,h,p=cloth)=>r.cube(x+a,y+b,z+c,w,d,h,p);
    if(['beisser','assel'].includes(key)){
      box(-.17,-.18,.08,.34,.36,.17,key==='assel'?['#b76e58','#7d4b45','#503d42']:dark);
      for(const a of [-.2,.15])for(const b of [-.15,.1])box(a,b,0,.06,.08,.12,dark);
      return;
    }
    box(-.12,-.1,0,.08,.13,.15,dark);box(.04,-.1,0,.08,.13,.15,dark);
    box(-.13,-.1,.15+bob,.26,.19,.26);
    box(-.19,-.08,.18+bob,.06,.12,.19);box(.13,-.08,.18-bob,.06,.12,.19);
    const skin=key==='klaus'?['#f8ebc8','#d0c6a7','#9ba999']:key==='gunther'?stone:['#f5c89e','#cd9a7f','#a07970'];
    box(-.12,-.11,.43+bob,.24,.22,.22,skin);
    box(-.07,-.125,.54+bob,.04,.02,.04,dark);box(.04,-.125,.54+bob,.04,.02,.04,dark);
    if(key==='necromancer'||key==='veit')box(-.14,-.12,.64+bob,.28,.24,.07);
    if(key==='klaus')box(-.14,-.12,.36+bob,.28,.23,.06,['#9dcbb1','#629e8d','#3e6f6c']);
    if(key==='gunther')box(-.055,-.12,.29+bob,.11,.035,.1,heart==='moss'?['#bce6a1','#79bd8a','#4d8c72']:['#ffe6a2','#e69b5b','#a56943']);
  }
  function scenery(r,name,x,y,time) {
    const c=(a,b,z,w,d,h,p)=>r.cube(x+a,y+b,z,w,d,h,p);
    if(['Gruft','Beinhaus','Magazin','Turmdach','Leuchtfeuer'].includes(name)){
      const tower=['Turmdach','Leuchtfeuer'].includes(name);
      c(.15,.15,0,.65,.65,tower?1.05:.65,stone);
      c(.12,.12,tower?1.05:.65,.71,.71,.14,dark);
      c(.4,.12,.04,.19,.04,.34,dark);
      if(name==='Leuchtfeuer'){c(.36,.35,1.2,.25,.25,.22,['#fff0b4','#e3ac60','#aa784b']);}
    }else if(['Turmtor','Hoftor','Marta','Seitendurchlass','Wasserstollen','Freier Stollen'].includes(name)){
      for(const a of [.12,.74])c(a,.25,0,.15,.3,.72,stone);
      c(.1,.25,.72,.8,.3,.13,stone);
      if(name!=='Freier Stollen')for(const a of [.35,.5,.65])c(a,.27,.05,.025,.1,.55,dark);
    }else if(name==='Winde'||name==='Glocke'){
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
  function mount(grid,map,state) {
    grid.classList.add('voxel-map');
    const canvas=document.createElement('canvas');canvas.width=660;canvas.height=440;canvas.className='voxel-scene';canvas.setAttribute('aria-hidden','true');grid.append(canvas);
    const r=renderer(canvas);
    const buttons=[...grid.querySelectorAll('button,.rock')];
    buttons.forEach((button,i)=>{
      const [cx,cy]=r.project(i%map.width+.5,Math.floor(i/map.width)+.5,0);
      Object.assign(button.style,{left:(cx-55)/660*100+'%',top:(cy-27)/440*100+'%',width:110/660*100+'%',height:54/440*100+'%'});
    });
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    function frame(time) {
      if(!canvas.isConnected)return;
      r.ctx.clearRect(0,0,660,440);
      const t=reduced?0:time/1000;
      for(let depth=0;depth<map.width+map.tiles.length/map.width;depth++){
        for(let i=0;i<map.tiles.length;i++){
          const x=i%map.width,y=Math.floor(i/map.width);
          if(x+y!==depth)continue;
          const blocked=map.tiles[i]==='#',name=map.places[i]?.[0];
          r.cube(x,y,-.32,1,1,.32,grass);
          if(!blocked)r.cube(x+.08,y+.08,0,.84,.84,.025,['#baa886','#948262','#756c53']);
          if(blocked){
            r.cube(x+.4,y+.4,0,.12,.12,.6,wood);
            for(let n=0;n<3;n++)r.cube(x+.15+n*.07,y+.15+n*.07,.35+n*.24,.7-n*.14,.7-n*.14,.27,['#6c9474','#466d60','#345345']);
          }else{
            if(i===state.pos){
              const a=r.project(x,y,.04),b=r.project(x+1,y,.04),c=r.project(x+1,y+1,.04),d=r.project(x,y+1,.04);
              r.ctx.strokeStyle='#ffe0a0';r.ctx.lineWidth=3;r.ctx.beginPath();[a,b,c,d,a].forEach(([px,py],k)=>k?r.ctx.lineTo(px,py):r.ctx.moveTo(px,py));r.ctx.stroke();
            }
            scenery(r,name,x,y,t);
            if(!state.yard && i===4)character(r,'marta',x+.7,y+.7,0,t);
            if((state.region==='turmhof' && i===0)||(state.region==='schleuse'&&i===2))character(r,'veit',x+.7,y+.3,0,t);
            if(state.yard && !state.yard.won && i===19)character(r,'gunther',x+.65,y+.5,.4,t,state.yard.heart);
            if(i===state.pos){
              character(r,'klaus',x+.25,y+.7,.04,t);
              character(r,'necromancer',x+.55,y+.65,.04,t);
              if(state.yard?.won)character(r,'gunther',x+.8,y+.75,.04,t,state.yard.heart);
            }
          }
        }
      }
      if(!reduced)requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  function actor(node,key,heart) {
    const canvas=document.createElement('canvas');canvas.width=100;canvas.height=120;canvas.setAttribute('aria-hidden','true');node.append(canvas);
    const r=renderer(canvas,105,[50,100]),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    function frame(time){
      if(!canvas.isConnected)return;
      r.ctx.clearRect(0,0,100,120);character(r,key,0,0,0,reduced?0:time/1000,heart);
      if(!reduced)requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  return {mount,actor};
})();
