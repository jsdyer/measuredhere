// A small original atlas for an illustrative globe. Coordinates are approximate
// longitudes and latitudes, with no administrative boundaries.
const shores=[
  '-168 65 -160 71 -134 69 -129 72 -111 68 -94 71 -83 66 -91 61 -94 58 -85 55 -80 51 -78 57 -73 62 -62 60 -57 52 -68 48 -60 46 -75 40 -81 33 -80 25 -87 30 -95 29 -97 23 -93 18 -87 21 -88 17 -83 13 -78 9 -81 7 -91 14 -104 19 -112 29 -115 25 -117 32 -124 40 -123 50 -133 56 -146 60 -161 56 -152 62',
  '-83 70 -76 74 -63 70 -61 63 -68 65 -72 69 -80 66',
  '-111 72 -114 76 -97 78 -96 73','-99 80 -88 83 -63 81 -77 76 -91 76',
  '-79 8 -74 11 -61 10 -53 4 -50 0 -42 -2 -34 -8 -39 -18 -44 -23 -50 -25 -55 -35 -63 -42 -66 -49 -65 -55 -73 -53 -76 -43 -70 -35 -70 -20 -78 -10 -81 -4',
  '-74 78 -55 83 -25 83 -13 76 -23 69 -43 59 -52 63 -55 72',
  '-85 23 -75 21 -77 20 -84 21','-74 20 -68 19 -71 18','-24 66 -18 67 -13 64 -22 63',
  '-16 14 -17 22 -10 29 -6 36 11 37 17 32 27 32 33 30 39 16 44 11 51 12 48 2 42 -3 38 -12 36 -19 31 -28 23 -35 17 -34 13 -20 10 -2 3 5 -9 5',
  '-9 37 -9 43 -3 44 -5 48 6 53 11 55 21 55 21 60 14 56 6 58 6 63 17 69 29 71 42 67 51 70 70 72 82 69 103 77 116 72 139 70 155 71 179 66 166 60 156 54 156 62 140 59 133 51 140 46 129 41 123 38 120 30 108 21 107 12 104 9 98 16 104 1 94 10 89 22 78 7 72 21 62 25 54 25 51 16 44 13 37 25 35 34 22 39 16 42 18 38 12 43 6 43 -2 37',
  '113 -21 121 -17 131 -12 139 -17 142 -11 153 -26 150 -34 140 -38 131 -31 118 -34 114 -28',
  '47 -13 50 -16 48 -25 44 -23','-7 50 0 52 -3 58 -6 57 -4 53','-10 51 -10 55 -6 54 -7 51',
  '130 31 139 39 146 44 141 36','106 -6 115 -8 107 -9','107 2 116 7 116 -3 110 -4',
  '131 -1 141 -2 151 -8 141 -8','166 -47 173 -39 178 -37 175 -44',
  '-180 -73 -120 -75 -72 -64 -55 -76 -1 -72 44 -67 73 -71 110 -67 146 -68 180 -76 180 -90 -180 -90'
];
function texture(){
  const source=document.createElement('canvas');
  source.width=1080;
  source.height=540;
  const c=source.getContext('2d');
  c.translate(540,270);
  c.scale(3,-3);
  c.fillStyle='#1c88c0';
  c.fillRect(-180,-90,360,180);
  for(let lat=-60;lat<=60;lat+=30){
    c.fillStyle='#8df4ff46';
    c.fillRect(-180,lat,360,.52);
    c.fillRect(2*lat,-90,.6,180);
    c.fillRect(2*lat+30,-90,.6,180);
  }
  const g=c.createLinearGradient(0,80,0,-76);
  for(const [n,color] of [[0,'#e2fcff'],[.15,'#83ddaa'],[.30,'#7cd67b'],[.37,'#fbdf8e'],[.5,'#54c98f'],[.69,'#a9de84'],[1,'#fff']])g.addColorStop(n,color);
  const worlds=new Path2D();
  for(const path of shores)worlds.addPath(new Path2D('M'+path+'Z'));
  c.lineJoin='round';
  c.strokeStyle='#86fbf9';
  c.lineWidth=2.4;
  c.stroke(worlds);
  c.fillStyle=g;
  c.fill(worlds);
  c.fillStyle='#fff6cd';
  c.fill(new Path2D('M-17 17L38 15 32 30 24 29 2 33 -9 27Z'));
  c.fillStyle='#1185ae';
  c.fill(new Path2D('M-92 48L-87 49 -83 47 -86 43 -82 45 -77 43 -85 42 -88 45Z'));
  c.fillStyle='#e9faff';
  c.fill(new Path2D('M-67 78L-50 81 -25 81 -25 73 -42 62 -49 68 -51 75Z'));
  for(let i=0;i<45;i++){
    const x=((i*113)%360)-180,y=62-((i*41)%126);
    c.fillStyle=i%2?'#efffffbc':'#bcf7ffc0';
    c.beginPath();
    c.ellipse(x,y,5+i%8,1.6+i%2,.23*Math.sin(i),0,2*Math.PI);
    c.fill();
    c.beginPath();
    c.ellipse(x+3,y+1,4,2.5,0,0,2*Math.PI);
    c.fill();
  }
  return c.getImageData(0,0,1080,540).data;
}

export function planets(canvases){
  const size=320, map=texture(), points=[];
  // Inverse orthographic projection at 23° north. Precompute lighting and
  // texture coordinates, then rotate in longitude around the Earth's axis.
  const tilt=23*Math.PI/180,ct=Math.cos(tilt),st=Math.sin(tilt);
  for(let j=0;j<size;j++){
    for(let i=0;i<size;i++){
      const x=(i+.5)*2/size-1,y=1-(j+.5)*2/size;
      if(x*x+y*y>1)continue;
      const z=Math.sqrt(1-x*x-y*y);
      const lon=Math.atan2(x,z*ct-y*st);
      const lat=Math.asin(y*ct+z*st);
      const light=Math.min(1.13,.49+.65*Math.max(0,-.56*x+.44*y+.69*z));
      points.push(i+j*size,Math.floor(270-lat*540/Math.PI)*1080,Math.round(lon*540/Math.PI)+1080,light,(1-z)**4);
    }
  }
  const p=new Float32Array(points);
  const draw=canvases.map(canvas=>{
    canvas.width=canvas.height=size;
    const ctx=canvas.getContext('2d'),img=ctx.createImageData(size,size);
    return turn=>{
      const data=img.data,shift=Math.round(540-258-turn*1080)+1080;
      for(let k=0;k<p.length;k+=5){
        const i=4*p[k],s=4*(p[k+1]+(p[k+2]+shift)%1080),l=p[k+3],rim=p[k+4];
        data[i]=map[s]*l+rim*95;
        data[i+1]=map[s+1]*l+rim*160;
        data[i+2]=map[s+2]*l+rim*145+13;
        data[i+3]=255;
      }
      ctx.putImageData(img,0,0);
    };
  });
  let id;
  function reset(){
    cancelAnimationFrame(id);
    draw.forEach(render=>render(0));
  }
  reset();
  return {reset,spin(times,finish){
    cancelAnimationFrame(id);
    let start,last;
    function frame(t){
      start??=t;
      if(last===undefined || t-last>=30 || t-start>=Math.max(...times)){
        for(const [i,time] of times.entries()){
          if(last===undefined||last-start<time)draw[i](Math.min(1,(t-start)/time));
        }
        last=t;
      }
      if(t-start<Math.max(...times))id=requestAnimationFrame(frame);
      else finish();
    }
    id=requestAnimationFrame(frame);
  }};
}
