// Shared original party meshes in tile units. +Y is the character's front.
const CharacterModels = (() => {
  const size=256, anchorX=128, anchorY=162, pixelsPerTile=94;
  const fullTurn=2*Math.PI;
  const bone={body:0,leftArm:1,rightArm:2,leftLeg:3,rightLeg:4,head:5,cloak:6,eyes:7,jaw:8};
  const add=(a,b)=>a.map((v,i)=>v+b[i]);
  const sub=(a,b)=>a.map((v,i)=>v-b[i]);
  const mul=(a,n)=>a.map(v=>v*n);
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const unit=a=>mul(a,1/(Math.hypot(...a)||1));

  function sculpt(key) {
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

    if(key==='marta'){
      const face=paint('bb876a',.21), cheek=paint('c59373',.22), lips=paint('844c43');
      const crease=paint('976653'), silver=paint('b8b2a0'), silverShade=paint('7f8178');
      const kerchief=paint('934b3a'), clothFold=paint('b06a4c'), clothShade=paint('71382e');
      const shirt=paint('c4ac87'), shirtShade=paint('9a8369'), apron=paint('684839');
      const worn=paint('956445'), stitch=paint('c3a076'), buckle=paint('bc9258',.61);
      const iron=paint('737976',.54), edge=paint('aab0a5',.68);
      const head=bone.head;

      for(const side of [-1,1]){
        const leg=side<0?bone.leftLeg:bone.rightLeg;
        const arm=side<0?bone.leftArm:bone.rightArm;
        oval([side*.09,.035,.059],[.062,.102,.047],boot,leg);
        loft([[.052,side*.092,.041,.064,.098],[.081,side*.092,.031,.061,.089],
          [.133,side*.091,.008,.057,.064],[.176,side*.089,-.004,.057,.06]],leather,leg);
        oval([side*.088,-.012,.236],[.072,.081,.13],shirtShade,leg);
        oval([side*.174,.004,.686],[.080,.088,.081],shirt,arm);
        tube([[side*.177,.006,.694],[side*.204,.013,.624],[side*.204,.029,.55]],
          [.066,.055,.049],shirt,arm,12);
        const raise=side===1?.15:0;
        tube([[side*.204,.028,.549],[side*.207,.080,.487+raise*.65],
          [side*.213,.112,.440+raise]], [.039,.038,.032],face,arm,11);
        oval([side*.215,.115,.438+raise],[.043,.038,.055],cheek,arm);
        for(let i=0;i<3;i++)
          stroke([[side*.194+i*.016,.145,.459+raise],[side*.198+i*.016,.15,.43+raise]],
            .0038,crease,arm);
      }
      loft([[.21,0,-.005,.168,.097],[.25,0,-.006,.184,.110],
        [.39,0,0,.163,.112],[.50,0,.005,.163,.118],[.61,0,.001,.183,.111],
        [.70,0,-.008,.181,.092],[.755,0,-.016,.116,.071]],shirt,bone.body,22,.055);
      // The leather apron lies over the blouse, with the mends from her portrait.
      loft([[.203,0,.091,.18,.031],[.252,0,.088,.169,.038],
        [.40,0,.083,.153,.045],[.47,0,.095,.14,.036],
        [.60,0,.112,.123,.028],[.652,0,.100,.127,.018]],apron,bone.body,22,.045);
      for(const side of [-1,1]){
        stroke([[side*.109,.116,.613],[side*.122,.097,.679],[side*.129,.066,.731],
          [side*.114,.015,.755],[side*.085,-.038,.740]],.014,apron);
        oval([side*.106,.135,.624],[.015,.008,.017],buckle);
        stroke([[side*.156,.109,.251],[side*.139,.127,.380],[side*.118,.133,.558]],.0045,worn);
      }
      oval([.055,.133,.36],[.067,.011,.066],worn);
      for(let i=0;i<6;i++)
        stroke([[-.065+i*.019,.142,.476],[-.060+i*.019,.142,.488]],.0035,stitch);
      for(const side of [-1,1])for(let i=0;i<4;i++)
        stroke([[.056+side*.059,.135,.328+i*.020],[.056+side*.048,.142,.332+i*.020]],
          .003,stitch);

      oval([0,.015,.790],[.069,.071,.074],face,head);
      loft([[.827,0,.034,.051,.050],[.845,0,.035,.077,.065],
        [.883,0,.026,.107,.079],[.925,0,.013,.123,.088],
        [.962,0,.006,.119,.090],[1.004,0,-.011,.112,.093],
        [1.048,0,-.024,.094,.076],[1.067,0,-.025,.032,.033]],face,head,26);
      for(const side of [-1,1]){
        oval([side*.112,.003,.920],[.018,.031,.039],cheek,head);
        oval([side*.073,.082,.918],[.036,.019,.029],cheek,head);
        oval([side*.052,.095,.954],[.030,.013,.016],crease,head);
        oval([side*.052,.105,.951],[.021,.009,.0075],paint('d5bfa3'),bone.eyes);
        oval([side*.049,.111,.951],[.008,.006,.008],paint('55463a',.48),bone.eyes,5,10);
        stroke([[side*.024,.104,.965],[side*.052,.104,.975],[side*.079,.089,.968]],.006,silverShade,head);
        stroke([[side*.064,.111,.933],[side*.09,.089,.936],[side*.105,.072,.944]],.003,crease,head);
        stroke([[side*.032,.117,.913],[side*.046,.107,.895],[side*.058,.095,.880]],.0035,crease,head);
        for(let i=0;i<5;i++)
          oval([side*(.045+i*.011),.103-i*.0034,.918+(i%2)*.012],
            [.0028,.002,.0028],crease,head,4,6);
      }
      oval([0,.096,.937],[.024,.024,.032],face,head);
      oval([0,.114,.916],[.029,.025,.016],cheek,head);
      stroke([[-.043,.098,.880],[-.018,.111,.887],[.012,.112,.887],[.039,.099,.885]],.0056,lips,head);
      stroke([[-.026,.105,.875],[0,.112,.873],[.022,.108,.878]],.0045,cheek,head);

      // Front curls peek out from the tied rust-red kerchief.
      oval([0,-.041,1.013],[.128,.095,.070],silverShade,head,8,20);
      loft([[.957,0,-.079,.115,.062],[1.011,0,-.040,.137,.082],
        [1.052,-.006,-.022,.134,.109],[1.096,-.012,-.033,.102,.092],
        [1.118,-.022,-.050,.071,.068],[1.124,-.026,-.061,.018,.024]],
        kerchief,head,24,.055);
      stroke([[-.117,.033,1.018],[-.083,.072,1.047],[-.036,.080,1.077],
        [.025,.068,1.093],[.081,.038,1.076],[.120,.004,1.042]],.008,clothFold,head);
      oval([-.016,-.123,.994],[.058,.038,.036],clothShade,head);
      tube([[-.003,-.126,1.002],[-.048,-.145,.961],[-.071,-.126,.906]],
        [.033,.024,.005],kerchief,head);
      for(const side of [-1,1])for(let i=0;i<3;i++)
        tube([[side*(.054+i*.026),.056,1.041-i*.008],[side*(.081+i*.016),.061,1.018-i*.013],
          [side*(.117+i*.004),.036,.976-i*.015],[side*.111,.003,.929-i*.010]],
          [.008,.011,.012,.004],i%2?silverShade:silver,head,8);

      // Three interwoven strands come over Marta's left shoulder.
      for(let strand=0;strand<3;strand++){
        const points=Array.from({length:17},(_,i)=>{
          const t=i/16,angle=t*fullTurn*3.1+strand*fullTurn/3;
          return [-.115-.054*Math.sin(t*Math.PI*.8)+.022*Math.cos(angle),
            .009+.115*Math.sin(t*Math.PI*.49)+.015*Math.sin(angle),.945-t*.285];
        });
        tube(points,points.map((_,i)=>.014-.004*i/16),
          strand===1?silverShade:silver,bone.cloak,8);
      }
      oval([-.147,.122,.662],[.024,.024,.015],clothShade,bone.cloak);
      tube([[-.146,.124,.663],[-.155,.130,.632],[-.147,.141,.606]],
        [.019,.018,.002],silver,bone.cloak,9);

      // The broad iron blade reads in silhouette with the spade over her shoulder.
      const tool=bone.rightArm;
      tube([[.247,.099,.10],[.240,.138,.59],[.241,.109,.94],[.240,.101,1.055]],
        [.016,.018,.017,.021],wood,tool,11);
      loft([[1.006,.242,.102,.021,.016],[1.036,.245,.106,.068,.022],
        [1.119,.248,.114,.074,.023],[1.187,.250,.118,.055,.019],
        [1.228,.252,.119,.006,.008]],iron,tool,16);
      stroke([[.180,.123,1.071],[.182,.131,1.137],[.205,.132,1.193],[.252,.126,1.226],
        [.292,.128,1.19]],.0055,edge,tool);
      return new Float32Array(data);
    }

    if(key==='klaus'){
      const boneColor=paint('d9c59d',.24), boneLight=paint('ead8b2',.25);
      const boneShade=paint('aa9470',.22), socket=paint('332b28');
      const hat=paint('335f59'), hatLight=paint('4b7870'), hatDark=paint('294642');
      const scarf=paint('657042'), scarfLight=paint('8b9454'), scarfDark=paint('485338');
      const jacket=paint('746047'), patch=paint('9d7951'), stitching=paint('cab082');
      const bronze=paint('a8894c',.7), feather=paint('d0b384',.27);
      for(const side of [-1,1]){
        const leg=side<0?bone.leftLeg:bone.rightLeg;
        const arm=side<0?bone.leftArm:bone.rightArm;
        oval([side*.089,.028,.055],[.043,.079,.045],leather,leg);
        tube([[side*.087,.002,.094],[side*.090,-.016,.20],[side*.078,0,.32]],
          [.021,.016,.024],boneColor,leg,11);
        oval([side*.09,-.005,.21],[.024,.027,.029],boneLight,leg);
        tube([[side*.080,.016,.255],[side*.093,.020,.17],[side*.094,.038,.094]],
          [.009,.007,.011],boneShade,leg,8);
        oval([side*.076,-.005,.35],[.049,.049,.055],boneColor);
        tube([[side*.04,.029,.341],[side*.064,.045,.38],[side*.103,.005,.385]],
          [.015,.021,.013],boneLight);
        oval([side*.153,-.002,.674],[.047,.061,.07],jacket,arm);
        tube([[side*.175,.001,.665],[side*.195,.019,.562],[side*.204,.033,.522]],
          [.021,.016,.022],boneColor,arm,11);
        oval([side*.203,.029,.523],[.026,.027,.027],boneLight,arm);
        for(const offset of [-.013,.013])
          tube([[side*.204+offset,.029,.516],[side*.218+offset,.035,.459],[side*.218+offset,.045,.413]],
            [.012,.008,.014],boneColor,arm,9);
        oval([side*.217,.050,.397],[.033,.036,.035],boneLight,arm);
        for(let i=0;i<3;i++)
          stroke([[side*.198+i*.016,.071,.412],[side*.198+i*.016,.085,.391],[side*.195+i*.016,.077,.375]],
            .006,boneShade,arm);
        tube([[side*.025,0,.685],[side*.079,.013,.694],[side*.13,0,.681]],
          [.016,.018,.019],boneLight);
        // Narrow open jacket leaves the ribs readable.
        loft([[.37,side*.13,-.018,.036,.068],[.47,side*.143,-.018,.032,.077],
          [.59,side*.137,-.028,.042,.075],[.68,side*.12,-.032,.047,.063]],
          jacket,bone.body,14);
        for(let i=0;i<4;i++)
          stroke([[side*.153,.047,.424+i*.043],[side*.17,.048,.434+i*.043]],
            .005,stitching);
      }
      tube([[0,-.015,.37],[0,-.035,.48],[0,-.043,.61],[0,-.035,.752]],
        [.028,.023,.024,.023],boneColor);
      for(let row=0;row<6;row++){
        const z=.455+row*.041;
        const wide=.091+Math.sin(row/5*Math.PI)*.048;
        for(const side of [-1,1])
          tube([[0,.074,z],[side*.063,.094,z+.004],[side*wide,.046,z+.015],
            [side*(wide+.003),-.025,z+.025],[side*.074,-.073,z+.033]],
            [.011,.012,.012,.013,.009],row%2?boneLight:boneColor,bone.body,9);
      }
      loft([[.36,0,0,.143,.079],[.388,0,0,.149,.083],[.401,0,0,.145,.081]],leather);
      oval([0,.085,.381],[.026,.014,.020],bronze);
      oval([-.115,.065,.436],[.029,.014,.039],patch);

      // A curved grin, separate teeth, cheek arches and deep eye sockets.
      const head=bone.head,jaw=bone.jaw;
      loft([[.889,0,.012,.053,.045],[.922,0,.001,.086,.076],
        [.97,0,-.008,.122,.092],[1.027,0,-.016,.126,.102],
        [1.068,0,-.021,.101,.09],[1.092,0,-.026,.048,.045],
        [1.10,0,-.026,.006,.006]],boneColor,head,28);
      for(const side of [-1,1]){
        oval([side*.061,.080,.984],[.042,.022,.039],boneShade,head);
        oval([side*.061,.096,.984],[.034,.019,.032],socket,head);
        stroke([[side*.024,.103,1.014],[side*.049,.107,1.024],[side*.080,.096,1.019],
          [side*.104,.069,1.002]],.010,boneLight,head);
        tube([[side*.112,.026,.989],[side*.106,.067,.954],[side*.073,.087,.935]],
          [.017,.020,.014],boneLight,head,10);
        tube([[side*.086,.002,.935],[side*.092,.052,.877],[side*.058,.100,.862],[0,.108,.86]],
          [.016,.018,.020,.019],boneColor,jaw,12);
        oval([side*.093,.007,.938],[.019,.022,.022],boneShade,jaw);
      }
      loft([[.925,0,.094,.007,.011],[.953,0,.108,.018,.013],[.973,0,.096,.006,.01]],socket,head,10);
      // Teeth follow a dental arc with a visible gap between the two rows.
      for(let i=0;i<9;i++){
        const angle=(i-4)*.17,xx=Math.sin(angle)*.09,yy=.113-Math.abs(xx)*.25;
        oval([xx,yy,.917+Math.abs(xx)*.09],[.008,.013,.017],boneLight,head,5,8);
        oval([xx,yy+.002,.879+Math.abs(xx)*.08],[.008,.012,.013],boneLight,jaw,5,8);
      }

      loft([[.695,0,-.006,.115,.080],[.727,0,-.012,.18,.118],
        [.759,0,-.026,.163,.106],[.777,0,-.027,.103,.07]],scarf,bone.body,24,.08);
      tube([[.116,.031,.748],[.098,.092,.723],[.056,.12,.690],[.035,.124,.646],
        [.020,.132,.588],[.045,.129,.530]], [.038,.039,.035,.030,.030,.019],scarfLight,bone.cloak,12);
      for(let i=0;i<5;i++)
        stroke([[.021+i*.009,.137,.557],[.018+i*.01,.14,.527],[.015+i*.012,.14,.511-(i%2)*.015]],
          .005,scarfDark,bone.cloak);
      oval([-.10,.10,.728],[.034,.019,.036],bronze);
      oval([-.10,.119,.728],[.022,.007,.023],hatDark);
      stroke([[-.117,.125,.728],[-.1,.128,.745],[-.083,.126,.729],[-.1,.127,.713],[-.117,.125,.728]],.004,bronze);

      // Wavy brim and bent crown make Klaus recognisable from the map camera.
      const brimRings=[.02,.50,1].map((v,j)=>Array.from({length:32},(_,i)=>{
        const a=i/32*fullTurn,rx=.201*v,ry=.165*v;
        return [rx*Math.cos(a)-.012,ry*Math.sin(a)-.012,
          1.08+Math.cos(a)*.029+Math.sin(3*a)*.009*v+(j===1?.013:0)];
      }));
      mesh(brimRings,hat,head);
      loft([[1.083,-.012,-.01,.130,.103],[1.118,-.025,-.013,.126,.099],
        [1.166,-.043,-.021,.108,.086],[1.211,-.067,-.026,.074,.069],
        [1.24,-.10,-.026,.041,.046],[1.237,-.137,-.023,.022,.025],
        [1.217,-.154,-.018,.006,.007]],hat,head,24,.06);
      loft([[1.098,-.02,-.013,.133,.105],[1.122,-.027,-.015,.127,.101]],leather,head,24);
      stroke([[-.016,.103,1.126],[-.038,.087,1.17],[-.054,.067,1.208]],.004,stitching,head);
      for(let i=0;i<4;i++)
        stroke([[-.004-i*.012,.105-i*.012,1.137+i*.017],[-.025-i*.012,.105-i*.012,1.141+i*.017]],.004,stitching,head);
      tube([[.10,-.028,1.117],[.139,-.046,1.182],[.181,-.048,1.241],[.19,-.045,1.283]],
        [.009,.013,.015,.001],feather,head,8);
      for(let i=0;i<4;i++){
        const z=1.17+i*.022,x=.133+i*.016;
        stroke([[x,-.047,z],[x+.022,-.044,z+.008],[x+.025,-.04,z+.022]],.006,feather,head);
      }

      // The left hand balances the shaft while the right hand swings the spade.
      const tool=bone.rightArm;
      stroke([[.239,.05,.14],[.237,.05,.35],[.238,.046,.56],[.239,.04,.73]],.014,wood,tool);
      stroke([[.217,.05,.736],[.217,.05,.778],[.26,.05,.778],[.26,.05,.736]],.009,leather,tool);
      loft([[.047,.237,.054,.003,.009],[.073,.237,.054,.043,.014],
        [.115,.237,.054,.061,.018],[.173,.237,.054,.055,.016],[.19,.237,.054,.016,.013]],
        paint('839792',.7),tool,12);
      stroke([[.214,.074,.114],[.237,.076,.086],[.26,.074,.114]],.004,paint('c7c9ab',.7),tool);
      return new Float32Array(data);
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

  function buildRenderer(key) {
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
      uniform float breath, blink, cape, glance, cameraSlope, jawOpen;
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
        if(id>7.5){
          p.yz=rotate2(p.yz-vec2(.005,.94),vec2(cos(jawOpen),sin(jawOpen)))+vec2(.005,.94);
          n.yz=rotate2(n.yz,vec2(cos(jawOpen),sin(jawOpen)));
        }
        if(id>4.5 && (id<5.5 || id>6.5)){
          p.xz=rotate2(p.xz-vec2(0.,.79),vec2(cos(glance),sin(glance)))+vec2(0.,.79);
          n.xz=rotate2(n.xz,vec2(cos(glance),sin(glance)));
        }
        if(id>6.5 && id<7.5)p.y-=blink*.025;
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
    ['position','normal','color','surface'].forEach((name,index)=>gl.bindAttribLocation(program,index,name));
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const data=sculpt(key);
    const buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
    const attrs=['position','normal','color','surface'];
    for(let i=0;i<attrs.length;i++){
      const loc=gl.getAttribLocation(program,attrs[i]);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc,3,gl.FLOAT,false,48,12*i);
    }
    const names=['direction','swing[0]','fall','breath','blink','cape','glance','cameraSlope','jawOpen'];
    const uniforms=Object.fromEntries(names.map(name=>[name,gl.getUniformLocation(program,name)]));
    gl.enable(gl.DEPTH_TEST);
    gl.viewport(0,0,size,size);
    canvas.addEventListener('webglcontextrestored',()=>{renderer=undefined;});
    return {canvas,gl,uniforms,idleFrames:new Map(),
      meshes:new Map([[key,{buffer,count:data.length/12}]])};
  }

  let renderer;
  const swing=new Float32Array(8);
  function draw(r,x,y,z,time,direction,progress,action,t,key='necromancer') {
    if(renderer===undefined){
      try{renderer=buildRenderer(key);}
      catch(error){console.warn('Party mesh unavailable',error);renderer=null;}
    }
    if(!renderer||renderer.gl.isContextLost())return false;
    const {canvas,gl,uniforms,idleFrames,meshes}=renderer;
    let geometry=meshes.get(key);
    if(!geometry){
      const data=sculpt(key),buffer=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
      geometry={buffer,count:data.length/12};
      meshes.set(key,geometry);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,geometry.buffer);
    for(let i=0;i<4;i++)gl.vertexAttribPointer(i,3,gl.FLOAT,false,48,12*i);
    const {count}=geometry;
    const [dx,dy]=direction;
    const closeUp=r.scale>=100;
    const [px,py]=r.project(x,y,z);
    const scale=r.scale/pixelsPerTile;
    const paint=source=>r.ctx.drawImage(source,px-anchorX*scale,py-anchorY*scale,size*scale,size*scale);
    // Reuse idle poses across frames. Move and combat still use their current joint angles.
    const idle=progress===undefined&&!action;
    const cycle=4;
    const frame=idle?Math.floor(time%cycle*12):0;
    const cacheKey=`${key}/${closeUp}/${dx}/${dy}/${frame}`;
    if(idle){
      const cached=idleFrames.get(cacheKey);
      if(cached){paint(cached);return true;}
      time=frame/12;
    }
    const gait=progress===undefined?0:Math.sin(progress*fullTurn);
    const lift=progress===undefined?0:.027*Math.sin(progress*Math.PI)**2;
    const release=Math.min(1,t/.16);
    const cast=action==='cast'||action==='heal';
    const angles=[gait*.43,-gait*.43,gait*.64,-gait*.64];
    if(key==='marta')angles[1]+=.028*Math.sin(time*Math.PI/2);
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
    gl.uniform1f(uniforms.jawOpen,key==='klaus' ? .03+.035*Math.sin(time*Math.PI)+(action==='hit'?.13:0)+(action==='strike'?.08:0):0);
    gl.uniform1f(uniforms.glance,Math.sin(time*Math.PI/2)*.036+(cast?-.14*release:0));
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES,0,count);
    if(idle){
      const snapshot=document.createElement('canvas');
      snapshot.width=snapshot.height=closeUp?size:120;
      snapshot.getContext('2d').drawImage(canvas,0,0,snapshot.width,snapshot.height);
      if(idleFrames.size>=800)idleFrames.delete(idleFrames.keys().next().value);
      idleFrames.set(cacheKey,snapshot);
      paint(snapshot);
    }else paint(canvas);
    return true;
  }
  return {draw};
})();
