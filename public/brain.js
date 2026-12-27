// A closed, two-sided relief of the original circuit mark. Geometry uses the
// artwork's 1254-unit coordinate system. Build nested contours around each lobe.
function makeBrain(canvas, image) {
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});
  if(!gl)return;
  const program=gl.createProgram();
  function shader(kind,code) {
    const obj=gl.createShader(kind);
    gl.shaderSource(obj,code);
    gl.compileShader(obj);
    if(!gl.getShaderParameter(obj,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(obj));
    gl.attachShader(program,obj);
    gl.deleteShader(obj);
  }
  shader(gl.VERTEX_SHADER,`
    attribute vec3 point, normal;
    attribute vec2 uv, belt;
    uniform float turn;
    varying vec2 tex, seam;
    varying vec3 N;

    void main(){
      float c=cos(turn),s=sin(turn);
      mat3 rot=mat3(c,0.,-s, 0.,1.,0., s,0.,c);
      vec3 pos=rot*point;
      N=rot*normal;

      seam=belt;
      tex=uv;
      float w=1.-pos.z/4000.;
      gl_Position=vec4(pos.xy/648.,-pos.z/1400.,w);
    }`);
  shader(gl.FRAGMENT_SHADER,`
    precision highp float;
    varying vec2 tex,seam;
    varying vec3 N;

    uniform sampler2D artwork;
    void main(){
      vec3 n=normalize(N);
      float edge=1.-abs(n.z);
      float shininess=pow(max(0.,dot(n,normalize(vec3(-.42,.54,1.)))),28.);
      float bounce=pow(max(0.,dot(n,normalize(vec3(.64,-.25,1.)))),38.);
      float f=abs(seam.y);
      float rib=abs(fract(f*5.+.5)-.5);
      float segment=fract(seam.x*46.);
      float copper=step(.37,f)*step(f,.63);
      vec3 metal=mix(vec3(.025,.19,.22),vec3(.61,.245,.075),copper);
      float bevel=.45+.38*cos(f*31.416)+.16*sin(f*94.248);
      vec3 shell=metal*bevel*(.9+.25*n.y);
      shell+=vec3(.12,.93,.91)*(1.-smoothstep(.015,.07,rib))*step(.09,segment);
      shell+=vec3(.94,.41,.12)*step(.83,segment)*step(.33,rib)*step(f,.75);
      shell+=vec3(.28,.64,.72)*shininess+vec3(.72,.35,.15)*bounce;
      vec3 art=texture2D(artwork,tex).rgb;
      vec3 color=mix(shell,art*(.84+.2*abs(n.z)),smoothstep(.64,.88,f));
      color+=vec3(.16,.85,.95)*pow(edge,3.)*.65;
      color+=vec3(.24,.31,.33)*shininess*.48;
      gl_FragColor=vec4(color,1.);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const vertices=[],indices=[];
  function body(outline,cx,cy,depth) {
    const points=[];
    for(let i=0;i<outline.length;i++){
      const at=k=>outline[(i+k+outline.length)%outline.length];
      for(let j=0;j<5;j++){
        const u=j/5;
        points.push([0,1].map(k=>{
          const [a,b,c,d]=[-1,0,1,2].map(v=>at(v)[k]);
          return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*b-a-3*c+d)));
        }));
      }
    }
    const base=vertices.length/10, count=points.length;
    const rows=64;
    function pos(i,k){
      const [x,y]=points[(i+count)%count];
      const angle=k/rows*Math.PI-Math.PI/2;
      const f=Math.sin(angle);
      const radius=Math.pow(Math.max(0,Math.cos(angle)),.70)*
        (1+.009*Math.cos(5*Math.PI*f)*(1-Math.abs(f)));
      const height=depth*(1-.15*Math.pow((y-cy)/400,2));
      return [cx-627+(x-cx)*radius,600-cy-(y-cy)*radius,
        f*height*(.94+.06*radius)];
    }
    for(let k=0;k<=rows;k++){
      for(let i=0;i<=count;i++){
        const p=pos(i,k), r=Math.min(rows-1,Math.max(1,k));
        const diff=(a,b)=>a.map((v,m)=>v-b[m]);
        const a=diff(pos(i+1,r),pos(i-1,r)),b=diff(pos(i,r+1),pos(i,r-1));
        const normal=[b[1]*a[2]-b[2]*a[1],b[2]*a[0]-b[0]*a[2],b[0]*a[1]-b[1]*a[0]];
        const len=Math.hypot(...normal)||1;
        // Wrap both faces onto the casing before the machined edge begins.
        const [x,y]=points[i%count],angle=k/rows*Math.PI-Math.PI/2;
        const uvScale=Math.min(1,Math.pow(Math.cos(angle),.70)*1.22);
        vertices.push(...p,...normal.map(v=>v/len),(cx+(x-cx)*uvScale)/1254,
          (cy+(y-cy)*uvScale)/1254,i/count,Math.sin(angle));
        if(i<count && k<rows){
          const v=base+k*(count+1)+i;
          indices.push(v,v+1,v+count+1,v+1,v+count+2,v+count+1);
        }
      }
    }
  }
  body([[125,568],[148,492],[192,452],[209,383],[262,324],[307,311],
    [353,265],[422,245],[450,200],[538,205],[622,171],[735,163],[861,197],
    [951,252],[1008,330],[1019,375],[1066,425],[1087,502],[1129,552],
    [1131,638],[1097,714],[1052,745],[1017,810],[927,867],[821,893],
    [720,902],[619,863],[508,862],[407,838],[345,785],[295,741],[218,726],
    [154,672]],627,534,312);
  body([[659,803],[775,800],[821,906],[856,1002],[834,1016],[756,1015],
    [728,972],[690,899]],753,912,84);
  const buffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
  for(const [name,size,offset] of [['point',3,0],['normal',3,3],['uv',2,6],['belt',2,8]]){
    const loc=gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc,size,gl.FLOAT,false,40,offset*4);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,image);
  gl.enable(gl.DEPTH_TEST);
  const turn=gl.getUniformLocation(program,'turn');
  if(gl.getError()!==gl.NO_ERROR)return;
  return angle=>{
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(turn,angle);
    gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
  };
}