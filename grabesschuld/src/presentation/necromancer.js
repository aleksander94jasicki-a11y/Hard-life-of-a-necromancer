// Original sculpted geometry in tile units. +Y is the character's front.
const NecromancerModel = (() => {
  const size=224, anchorX=112, anchorY=162, pixelsPerTile=94;
  const fullTurn=2*Math.PI;
  const bone={body:0,leftArm:1,rightArm:2,leftLeg:3,rightLeg:4,head:5,cloak:6,eyes:7};
  const add=(a,b)=>a.map((v,i)=>v+b[i]);
  const sub=(a,b)=>a.map((v,i)=>v-b[i]);
  const mul=(a,n)=>a.map(v=>v*n);
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const unit=a=>mul(a,1/(Math.hypot(...a)||1));

  function sculpt() {
    const data=[];
    const paint=(hex,gloss=.18,glow=0)=>[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)/255).concat(gloss,glow);
    const skin=paint('c28a63',.26), nose=paint('ce9372',.26);
    const hair=paint('241b26',.36), curl=paint('35252e',.38), brow=paint('352127');
    const mantle=paint('63324d'), lapel=paint('804261'), velvet=paint('42243e');
    const coat=paint('563149'), linen=paint('c2a789'), leather=paint('67453c');
    const boot=paint('413137'), sole=paint('29252d'), bronze=paint('bd8a52',.8);
    const ivory=paint('dfc49a',.28), trim=paint('b1905a',.34);
    const plum=paint('753462'), dark=paint('271c29'), iris=paint('604226',.6);
    const gem=paint('ab66e6',.72,.70), wood=paint('654132',.24);
    function vertex(p,n,mat,joint) {data.push(...p,...n,...mat,joint);}
    function mesh(rings,mat,joint) {
      const count=rings[0].length;
      const normals=rings.map((row,j)=>row.map((p,i)=>{
        const around=sub(row[(i+1)%count],row[(i+count-1)%count]);
        const along=sub(rings[Math.min(j+1,rings.length-1)][i],rings[Math.max(j-1,0)][i]);
        return unit(cross(around,along));
      }));
      for(let j=0;j<rings.length-1;j++)for(let i=0;i<count;i++){
        const next=(i+1)%count;
        for(const [a,b] of [[j,i],[j,next],[j+1,next],[j,i],[j+1,next],[j+1,i]])
          vertex(rings[a][b],normals[a][b],mat,joint);
      }
    }
    function loft(profile,mat,joint=bone.body,facets=20,pleats=0) {
      const rings=profile.map(([z,x,y,rx,ry],j)=>Array.from({length:facets},(_,i)=>{
        const a=i/facets*fullTurn;
        const fold=1+pleats*Math.cos(5*a+.4*j);
        return [x+rx*Math.cos(a)*fold,y+ry*Math.sin(a)*fold,z];
      }));
      mesh(rings,mat,joint);
    }
    function oval(center,radii,mat,joint=bone.body,rings=7,facets=14) {
      const [x,y,z]=center,[rx,ry,rz]=radii;
      const profile=Array.from({length:rings+1},(_,i)=>{
        const a=Math.PI*(.005+.99*i/rings)-Math.PI/2;
        return [z+rz*Math.sin(a),x,y,rx*Math.cos(a),ry*Math.cos(a)];
      });
      loft(profile,mat,joint,facets);
    }
    function tube(points,radii,mat,joint=bone.body,facets=9) {
      const rings=points.map((p,i)=>{
        const tangent=unit(sub(points[Math.min(i+1,points.length-1)],points[Math.max(i-1,0)]));
        const first=unit(cross(tangent,Math.abs(tangent[2])>.85?[0,1,0]:[0,0,1]));
        const second=cross(tangent,first);
        return Array.from({length:facets},(_,j)=>{
          const a=j/facets*fullTurn;
          return add(p,mul(add(mul(first,Math.cos(a)),mul(second,Math.sin(a))),radii[i]));
        });
      });
      mesh(rings,mat,joint);
    }
    function stroke(points,radius,mat,joint=bone.body) {
      tube(points,points.map((_,i)=>i===0||i===points.length-1?radius*.46:radius),mat,joint,7);
    }

    // Long split coat, raised collar and layered mantle from the painted silhouette.
    loft([[.27,0,-.015,.169,.109],[.35,0,-.011,.172,.122],[.43,0,0,.136,.11],
      [.52,0,.004,.161,.112],[.63,0,.005,.196,.12],[.72,0,-.009,.193,.10],
      [.76,0,-.02,.126,.075],[.78,0,-.02,.057,.044]],coat,bone.body,24,.055);
    loft([[.12,0,-.074,.133,.067],[.17,0,-.081,.213,.083],[.32,0,-.072,.226,.083],
      [.48,0,-.077,.198,.091],[.61,0,-.074,.186,.087],[.72,0,-.069,.158,.085],
      [.754,0,-.05,.092,.06]],velvet,bone.cloak,24,.095);
    for(const s of [-1,1]){
      const arm=s<0?bone.leftArm:bone.rightArm,leg=s<0?bone.leftLeg:bone.rightLeg;
      oval([s*.092,0,.236],[.057,.066,.148],dark,leg);
      loft([[.038,s*.089,.046,.048,.083],[.053,s*.089,.049,.058,.094],
        [.086,s*.089,.030,.058,.097],[.125,s*.089,0,.053,.069],
        [.173,s*.093,-.012,.048,.059],[.20,s*.093,-.005,.047,.054]],boot,leg);
      oval([s*.089,.053,.04],[.057,.094,.022],sole,leg);
      stroke([[s*.057,.058,.163],[s*.087,.068,.168],[s*.121,.054,.162]],.008,trim,leg);
      oval([s*.177,0,.684],[.083,.092,.085],mantle,arm);
      oval([s*.204,.013,.591],[.066,.073,.102],coat,arm);
      oval([s*.207,.028,.501],[.052,.065,.071],lapel,arm);
      oval([s*.204,.038,.438],[.039,.044,.055],skin,arm);
      stroke([[s*.176,.077,.47],[s*.207,.090,.473],[s*.236,.070,.477]],.009,trim,arm);
      tube([[s*.005,.129,.591],[s*.076,.137,.644],[s*.142,.110,.700],
        [s*.164,.040,.755],[s*.135,-.058,.793],[s*.079,-.102,.780]],
        [.013,.039,.061,.061,.042,.005],lapel,bone.body,13);
      stroke([[s*.008,.163,.587],[s*.076,.176,.627],[s*.149,.154,.683],
        [s*.188,.063,.758],[s*.157,-.057,.815]],.008,trim);
      stroke([[s*.070,.116,.292],[s*.085,.129,.363],[s*.112,.114,.463],
        [s*.130,.110,.534]],.007,plum);
    }
    // The open collar frames the neck, with linen edges instead of a solid bib.
    for(const s of [-1,1])
      stroke([[s*.013,.139,.630],[s*.036,.129,.673],[s*.054,.105,.720],[s*.061,.063,.754]],.014,linen);
    oval([0,.057,.743],[.058,.050,.066],skin);
    oval([0,.139,.587],[.025,.018,.023],bronze);
    stroke([[-.008,.158,.571],[-.016,.163,.530],[-.027,.158,.501]],.008,ivory);
    oval([-.028,.158,.494],[.014,.012,.014],ivory);
    stroke([[.016,.157,.581],[.064,.153,.555],[.119,.12,.537]],.006,bronze);
    loft([[.407,0,0,.157,.118],[.435,0,0,.151,.117],[.448,0,0,.146,.114]],leather);
    oval([.005,.119,.426],[.042,.016,.028],bronze);
    oval([.005,.134,.426],[.023,.008,.015],dark);
    oval([-.13,.063,.361],[.041,.034,.069],leather);
    oval([.113,.104,.364],[.023,.023,.045],paint('685d80',.48));
    oval([.113,.104,.41],[.017,.017,.017],bronze);

    const head=bone.head;
    oval([0,.001,.793],[.064,.066,.088],skin,head);
    loft([[.839,0,.044,.043,.039],[.849,0,.047,.063,.052],
      [.878,0,.025,.089,.073],[.917,0,.008,.109,.089],[.946,0,.004,.118,.089],
      [.975,0,0,.115,.087],[1.013,0,-.006,.112,.090],[1.051,0,-.009,.103,.08],
      [1.084,0,-.014,.078,.067],[1.105,0,-.016,.021,.022]],skin,head,28);
    // Warm eyes, uneven brows, a pronounced nose and a quiet, wry mouth.
    for(const s of [-1,1]){
      oval([s*.111,.004,.944],[.021,.031,.042],nose,head);
      oval([s*.122,.021,.946],[.009,.013,.024],paint('955a50'),head);
      oval([s*.052,.079,.955],[.039,.017,.024],paint('98604d'),head);
      oval([s*.052,.094,.951],[.027,.012,.011],paint('d9b8a0',.32),bone.eyes);
      oval([s*.045,.104,.952],[.010,.007,.010],iris,bone.eyes);
      oval([s*.043,.11,.953],[.0045,.003,.006],dark,bone.eyes,6,10);
      oval([s*.041,.112,.956],[.0024,.002,.003],ivory,bone.eyes,5,8);
      stroke([[s*.023,.094,.972],[s*.045,.091,.981+(s<0?.006:0)],
        [s*.070,.084,.978],[s*.085,.071,.969]],.0076,brow,head);
    }
    oval([0,.092,.943],[.022,.025,.038],skin,head);
    oval([0,.113,.92],[.025,.029,.017],nose,head);
    for(const s of [-1,1])oval([s*.018,.114,.914],[.015,.015,.010],skin,head);
    stroke([[-.040,.095,.883],[-.015,.108,.886],[.012,.109,.886],[.038,.091,.890]],.0057,paint('714139'),head);
    stroke([[-.023,.097,.878],[0,.104,.875],[.022,.101,.881]],.005,paint('ae6b58'),head);
    stroke([[-.06,.067,.871],[-.043,.08,.855],[-.016,.092,.847],[.015,.091,.847],[.044,.078,.861]],.0065,paint('66473e'),head);
    oval([0,-.024,1.049],[.128,.104,.088],hair,head,12,24);
    // Layered curved locks have their own silhouettes, not a helmet shape.
    for(let i=0;i<18;i++){
      const a=i/18*fullTurn;
      const c=Math.cos(a),s=Math.sin(a);
      const front=Math.max(0,s);
      const points=[[.065*c,-.022+.063*s,1.112],
        [.109*c,-.013+.089*s,1.093+(i%3)*.008],
        [.126*c-.012*s,-.013+.111*s+.011*c,1.059+.023*front],
        [.135*c-.027*s,-.017+.115*s+.029*c,.999+.046*front],
        [.118*c-.031*s,-.014+.103*s+.030*c,.936+.101*front]];
      if(front>.65)points[4][2]-=(i%2?.052:.015);
      tube(points,[.013,.028,.029,.022,.0025],i%3===0?curl:hair,head,10);
    }
    for(let i=0;i<6;i++) {
      const x=-.09+i*.031;
      tube([[x,-.021,1.106],[x+.013,.012,1.134],[x+.033,.057,1.122],
        [x+.023,.098,1.08],[x+.006,.106,1.036+(i%3)*.013]],
        [.008,.024,.021,.016,.002],i%2?hair:curl,head,10);
    }

    const staff=bone.rightArm;
    stroke([[.248,.053,.067],[.234,.053,.27],[.237,.064,.50],[.247,.044,.74],[.259,.032,.95]],.014,wood,staff);
    for(const dz of [0,.029,.058])oval([.257,.034,.887+dz],[.026,.026,.008],bronze,staff,5,12);
    oval([.259,.033,.975],[.035,.035,.057],gem,staff,6,9);
    for(let i=0;i<3;i++){
      const a=i/3*fullTurn;
      stroke([[.258,.032,.905],[.258+.043*Math.cos(a),.032+.043*Math.sin(a),.954],
        [.258+.035*Math.cos(a+.6),.032+.035*Math.sin(a+.6),.991]],.006,bronze,staff);
    }
    return new Float32Array(data);
  }

  function buildRenderer() {
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=size;
    const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true});
    if(!gl)return null;
    const program=gl.createProgram();
    function attach(type,source){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    attach(gl.VERTEX_SHADER,`
      attribute vec3 position;
      attribute vec3 normal;
      attribute vec3 color;
      attribute vec3 surface;
      uniform vec2 direction;
      uniform vec2 swing[4];
      uniform vec2 fall;
      uniform float breath, blink, cape, glance, cameraSlope;
      varying vec3 vNormal, vColor, vLocal;
      varying vec2 vSurface;
      vec2 rotate2(vec2 xy,vec2 cs) {return vec2(dot(xy,vec2(cs.x,-cs.y)),dot(xy,cs.yx));}
      void main(){
        vec3 p=position, n=normal;
        float id=surface.z;
        if(id>.5 && id<4.5){
          vec2 cs=swing[0];
          if(id>1.5)cs=swing[1];
          if(id>2.5)cs=swing[2];
          if(id>3.5)cs=swing[3];
          float pivot=id<2.5?.675:.35;
          p.yz=rotate2(p.yz-vec2(0.,pivot),cs)+vec2(0.,pivot);
          n.yz=rotate2(n.yz,cs);
        }
        if(id>4.5 && (id<5.5 || id>6.5)){
          p.xz=rotate2(p.xz-vec2(0.,.79),vec2(cos(glance),sin(glance)))+vec2(0.,.79);
          n.xz=rotate2(n.xz,vec2(cos(glance),sin(glance)));
        }
        if(id>6.5)p.y-=blink*.025;
        if(id>5.5 && id<6.5)p.y+=cape*(.75-p.z);
        p.z+=breath*smoothstep(.03,.78,p.z);
        p.yz=rotate2(p.yz,fall);
        n.yz=rotate2(n.yz,fall);
        p.xy=rotate2(p.xy,direction);
        n.xy=rotate2(n.xy,direction);
        float px=(p.x-p.y)*${pixelsPerTile}.+${anchorX}.;
        float py=((p.x+p.y)*cameraSlope-p.z)*${pixelsPerTile}.+${anchorY}.;
        gl_Position=vec4(px/${size/2}.-1.,1.-py/${size/2}.,-(p.x+p.y+p.z*2.*cameraSlope)*.36,1.);
        vNormal=n;
        vColor=color;
        vLocal=position;
        vSurface=surface.xy;
      }`);
    attach(gl.FRAGMENT_SHADER,`
      precision mediump float;
      varying vec3 vNormal, vColor, vLocal;
      varying vec2 vSurface;
      void main(){
        vec3 n=normalize(vNormal);
        vec3 key=normalize(vec3(-.26,.66,.76));
        vec3 eye=normalize(vec3(1.,1.,1.));
        float soft=max(0.,dot(n,key));
        float blue=max(0.,dot(n,normalize(vec3(.8,-.4,.55))));
        float rim=pow(1.-abs(dot(n,eye)),2.);
        float spec=pow(max(0.,dot(n,normalize(key+eye))),24.)*vSurface.x;
        float grain=sin(vLocal.z*381.+sin(vLocal.x*237.)*2.)*.018;
        vec3 light=vec3(.59,.53,.62)+vec3(.61,.55,.49)*soft+vec3(.11,.15,.25)*blue;
        vec3 shade=vColor*(light+grain)+vec3(.44,.30,.34)*spec;
        shade+=vec3(.17,.14,.29)*blue*rim+vSurface.y*vec3(.42,.23,.42);
        gl_FragColor=vec4(shade,1.);
      }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const data=sculpt();
    const buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
    const attrs=['position','normal','color','surface'];
    for(let i=0;i<attrs.length;i++){
      const loc=gl.getAttribLocation(program,attrs[i]);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc,3,gl.FLOAT,false,48,12*i);
    }
    const names=['direction','swing[0]','fall','breath','blink','cape','glance','cameraSlope'];
    const uniforms=Object.fromEntries(names.map(name=>[name,gl.getUniformLocation(program,name)]));
    gl.enable(gl.DEPTH_TEST);
    gl.viewport(0,0,size,size);
    canvas.addEventListener('webglcontextrestored',()=>{renderer=undefined;});
    return {canvas,gl,uniforms,count:data.length/12,idleFrames:new Map()};
  }

  let renderer;
  const swing=new Float32Array(8);
  function draw(r,x,y,z,time,direction,progress,action,t) {
    if(renderer===undefined){
      try{renderer=buildRenderer();}
      catch(error){console.warn('Necromancer mesh unavailable',error);renderer=null;}
    }
    if(!renderer||renderer.gl.isContextLost())return false;
    const {canvas,gl,uniforms,count,idleFrames}=renderer;
    const [dx,dy]=direction;
    const closeUp=r.scale>=100;
    const [px,py]=r.project(x,y,z);
    const scale=r.scale/pixelsPerTile;
    const paint=source=>r.ctx.drawImage(source,px-anchorX*scale,py-anchorY*scale,size*scale,size*scale);
    // Reuse idle poses across frames. Move and combat still use their current joint angles.
    const idle=progress===undefined&&!action;
    const cycle=4;
    const frame=idle?Math.floor(time%cycle*20):0;
    const key=`${closeUp}/${dx}/${dy}/${frame}`;
    if(idle){
      const cached=idleFrames.get(key);
      if(cached){paint(cached);return true;}
      time=frame/20;
    }
    const gait=progress===undefined?0:Math.sin(progress*fullTurn);
    const lift=progress===undefined?0:.027*Math.sin(progress*Math.PI)**2;
    const release=Math.min(1,t/.16);
    const cast=action==='cast'||action==='heal';
    const angles=[gait*.43,-gait*.43,gait*.64,-gait*.64];
    if(cast){
      angles[0]=.62*Math.sin(release*Math.PI/2);
      angles[1]=.91*Math.sin(release*Math.PI/2);
    }
    if(action==='strike')angles[1]=-.43+Math.min(1,t/.23)*1.55;
    if(action==='hit')angles[0]=.31*Math.sin(Math.min(1,t/.14)*Math.PI);
    for(let i=0;i<4;i++){swing[i*2]=Math.cos(angles[i]);swing[i*2+1]=Math.sin(angles[i]);}
    const fall=action==='fall'?-1.42*Math.min(1,t/.38):0;
    const face=Math.atan2(-dx,dy)-(closeUp?.36:0);
    gl.uniform2f(uniforms.direction,Math.cos(face),Math.sin(face));
    gl.uniform2fv(uniforms['swing[0]'],swing);
    gl.uniform2f(uniforms.fall,Math.cos(fall),Math.sin(fall));
    gl.uniform1f(uniforms.cameraSlope,closeUp?.28:.5);
    gl.uniform1f(uniforms.breath,Math.sin(time*Math.PI)*.012+lift);
    gl.uniform1f(uniforms.blink,time%4>3.75&&time%4<3.90?1:0);
    gl.uniform1f(uniforms.cape,Math.sin(time*Math.PI)*.035+gait*.038);
    gl.uniform1f(uniforms.glance,Math.sin(time*Math.PI/2)*.036+(cast?-.14*release:0));
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES,0,count);
    if(idle){
      const snapshot=document.createElement('canvas');
      snapshot.width=snapshot.height=closeUp?size:120;
      snapshot.getContext('2d').drawImage(canvas,0,0,snapshot.width,snapshot.height);
      if(idleFrames.size>=400)idleFrames.delete(idleFrames.keys().next().value);
      idleFrames.set(key,snapshot);
      paint(snapshot);
    }else paint(canvas);
    return true;
  }
  return {draw};
})();
