// Each map cell paints its own ground, connected path and optional landmark.
const PixelTiles = (() => {
  const size=48;
  function paint(canvas,map,index) {
    canvas.width=size;canvas.height=size;
    const c=canvas.getContext('2d');
    const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
    let seed=index+17;
    const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
    box(0,0,48,48,'#406454');
    for(let i=0;i<95;i++){
      const x=rand(47),y=rand(48);
      box(x,y,1+rand(3),1,['#507c5e','#355548','#648666'][i%3]);
      if(i%9===0)box(x+1,y-1,1,1,'#91a06c');
    }
    const blocked=map.tiles[index]==='#',w=map.width;
    if(!blocked){
      const neighbors=[[-1,0,0,20,25,11],[1,0,23,20,25,11],[0,-1,18,0,13,28],[0,1,18,23,13,25]];
      for(const [dx,dy,x,y,b,h] of neighbors){
        const col=index%w+dx,row=Math.floor(index/w)+dy;
        if(col<0||row<0||col>=w||row*w+col>=map.tiles.length||map.tiles[row*w+col]==='#')continue;
        box(x,y,b,h,'#988762');box(x+1,y+1,b-1,h-1,'#ad9a72');
        for(let i=0;i<8;i++)box(x+rand(b),y+rand(h),2,1,'#84765e');
      }
    }
    const stone='#899391',shadow='#43555a',ink='#26383e',light='#b8b8a0',wood='#735343',gold='#e4b45f';
    function tree(x,y){
      box(x-1,y+12,3,7,wood);
      for(const [a,b,v] of [[0,0,3],[-2,3,7],[-4,7,11],[-6,11,15]]){
        box(x+a-1,y+b,v,5,'#223e40');box(x+a,y+b,v-2,3,'#386453');box(x+a,y+b,2,2,'#63855d');
      }
    }
    if(blocked){tree(11,7);tree(32,1);tree(23,19);return;}
    const place=map.places[index]?.[0];
    if(place==='Turmdach'||place==='Leuchtfeuer'){
      box(9,2,28,28,shadow);box(11,3,24,25,stone);
      for(let y=6;y<28;y+=6)box(12,y,22,1,light);
      box(19,9,8,12,ink);box(21,10,4,10,place==='Leuchtfeuer'?gold:shadow);
      box(7,0,7,5,stone);box(20,0,7,5,stone);box(32,0,7,5,stone);
    }else if(place==='Regenbeet'||place==='Grünes Regenbeet'){
      box(5,9,38,20,wood);box(7,11,34,16,'#524d3e');
      if(place==='Grünes Regenbeet')for(let x=10;x<39;x+=7){box(x,16,2,8,'#76a96b');box(x-2,15,6,3,'#9ac078');}
      box(4,4,4,13,stone);
    }else if(place==='Arbeitstisch'){
      box(5,16,37,7,wood);box(8,23,4,7,ink);box(34,23,4,7,ink);box(13,13,10,3,stone);
    }else if(place==='Turmtor'||place==='Seitendurchlass'){
      box(5,5,37,24,shadow);box(8,7,31,20,stone);box(18,11,12,18,ink);
    }else if(['Wachsteg','Schleusensteg','Unterlauf','Wasserstollen','Freier Stollen'].includes(place)){
      box(0,7,48,16,'#31586b');
      for(let i=0;i<14;i++)box(rand(46),8+rand(14),2,1,'#527c8e');
      if(place==='Wasserstollen'||place==='Freier Stollen'){
        box(13,5,23,21,ink);box(16,8,17,15,shadow);
        if(place==='Wasserstollen')for(let x=17;x<33;x+=4)box(x,7,2,16,light);
      }else if(place!=='Unterlauf'){
        box(3,12,42,8,wood);
        for(let x=4;x<45;x+=5)box(x,12,1,8,'#a48157');
      }
    }else if(place==='Winde'||place==='Gerätekiste'){
      box(13,10,24,16,shadow);box(15,11,20,13,wood);
      box(15,12,20,2,gold);box(23,17,4,4,stone);
      if(place==='Winde'){box(17,4,3,14,stone);box(17,4,12,3,stone);}
    }else if(place==='Esse'){
      box(9,10,27,19,ink); box(11,12,23,14,stone);box(15,17,14,8,'#ce6943');box(18,19,8,6,gold);box(26,3,7,10,shadow);
    }else if(place==='Werkbank'){
      box(4,17,39,7,wood);box(7,24,4,8,ink);box(36,24,4,8,ink);box(7,14,8,3,stone);
    }else if(place==='Schrottlager'){
      for(let j=0;j<12;j++){const x=8+rand(23),y=9+rand(13);box(x,y,9,6,shadow);box(x+1,y,6,2,j%2?stone:'#bd8461');}
    }else if(place==='Gruft'||place==='Beinhaus'||place==='Magazin'){
      box(7,11,33,18,ink);box(9,12,29,15,stone);
      for(let j=0;j<3;j++)for(let i=0;i<4;i++)box(9+i*7+j%2*2,13+j*4,5,1,light);
      for(let y=0;y<8;y++)box(7-y,4+y,32+y*2,1,place==='Gruft'?'#41566a':'#854a4a');
      box(19,16,10,13,shadow);box(21,17,6,12,ink);box(12,21,2,3,gold);box(33,21,2,3,gold);
    }else if(place==='Brunnen'){
      box(12,18,24,9,shadow);box(10,17,28,5,stone);box(13,17,22,3,ink);
      box(12,9,2,12,wood);box(33,9,2,12,wood);box(10,7,27,3,wood);box(23,10,1,8,gold);
    }else if(place==='Marta'||place==='Hoftor'){
      for(const x of [6,35]){box(x,6,6,23,shadow);box(x,6,3,22,stone);box(x-1,4,8,4,light);}
      for(let x=14;x<34;x+=4)box(x,11,1,13,ink);
      box(12,14,23,2,ink);box(12,20,23,2,ink);
    }else if(place==='Glocke'){
      box(10,6,4,23,wood);box(33,6,4,23,wood);box(8,4,31,4,wood);
      box(21,9,6,3,gold);box(19,12,10,6,'#be8847');box(17,18,14,3,gold);box(23,21,2,2,ink);
    }else if(index%3===0){box(3,8,7,7,shadow);box(4,6,5,7,stone);box(5,8,3,1,light);}
    else if(index%3===1)tree(6,1);
  }
  return {paint};
})();
