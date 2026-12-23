// One football for the whole page. Raw WebGL: a truncated icosahedron computed per pixel, no library.
const Ball = (() => {
  const el = document.getElementById('ball');
  const P = (1 + Math.sqrt(5)) / 2, C = [];
  for (const a of [-1, 1]) for (const b of [-P, P]) C.push([0, a, b], [a, b, 0], [b, 0, a]);          // 12 pentagons
  for (const a of [-1, 1]) for (const b of [-1, 1]) { for (const c of [-1, 1]) C.push([a, b, c]); C.push([0, a / P, b * P], [a / P, b * P, 0], [b * P, 0, a / P]); } // 20 hexagons
  const flat = new Float32Array(C.flatMap(v => { const l = Math.hypot(...v); return v.map(n => n / l); }));
  let R = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const mul = (a, b) => { const o = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[c + 3] + a[r * 3 + 2] * b[c + 6]); return o; };
  const rot = (x, y, z, t) => { const c = Math.cos(t), s = Math.sin(t), k = 1 - c; return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k]; };
  R = mul(rot(0, 0, 1, .4), rot(1, 0, 0, .62));

  const gl = el.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });
  let U = {}, night = 0;
  if (gl) {
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `precision highp float;
uniform vec2 res;uniform mat3 R;uniform float night;uniform vec3 C[32];
float blob(vec2 p,vec2 c,vec2 s){vec2 d=(p-c)/s;return smoothstep(1.25,.35,length(d));}
void main(){
  vec2 p=(gl_FragCoord.xy/res*2.-1.)*2.;float r=length(p),px=4./res.x;
  float day=blob(p,vec2(.34,-.36),vec2(1.02,.96))*.34;
  float four=(blob(p,vec2(.6,-.5),vec2(.95,.8))+blob(p,vec2(-.6,-.5),vec2(.95,.8))+blob(p,vec2(.5,.5),vec2(.9,.8))+blob(p,vec2(-.5,.5),vec2(.9,.8)))*.2;
  float sha=mix(day,four,night);vec4 o=vec4(.02,.06,.17,1.)*sha;
  float cov=smoothstep(1.+px,1.-px,r);
  if(cov>0.){
    float rr=min(r,.999);vec2 q=r>rr?p*(rr/r):p;vec3 n=vec3(q,sqrt(1.-rr*rr)),m=n*R;
    float t1=9.,t2=9.;int id=0;
    for(int i=0;i<32;i++){float d=dot(m,C[i]);if(d>.2){float t=(i<12?.9392:.9150)/d;if(t<t1){t2=t1;t1=t;id=i;}else if(t<t2)t2=t;}}
    float e=t2-t1;float seam=smoothstep(.004,.026,e),puff=smoothstep(0.,.13,e);
    vec3 c=id<12?vec3(.045,.12,.3):vec3(.985,.99,1.);
    c=mix(id<12?vec3(.02,.05,.15):vec3(.5,.57,.68),c,seam);
    vec3 L=normalize(vec3(-.48,.62,.72));float df=max(dot(n,L),0.);
    float top=pow(max(n.z,0.),.6);
    float light=mix(.5+.62*df,.34+.5*top+.32*df,night);
    c*=light*(.9+.1*puff);c+=pow(max(dot(reflect(-L,n),vec3(0.,0.,1.)),0.),26.)*.22;
    c=mix(c,c*vec3(.62,.76,1.),(1.-n.z)*.55);
    o=mix(o,vec4(c,1.),cov);
  }
  gl_FragColor=o;}`));
    gl.linkProgram(p); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0);
    for (const k of ['res', 'R', 'night']) U[k] = gl.getUniformLocation(p, k);
    gl.uniform3fv(gl.getUniformLocation(p, 'C'), flat);
  }
  let queued = false, zoom = 1;
  // sharp at any size: the drawing grows with the ball, in steps, up to a safe limit for phones
  const want = () => Math.min(1280, Math.ceil(el.clientWidth * Math.max(1, zoom) * Math.min(devicePixelRatio || 1, 2) / 96) * 96) || 2;
  const paint = () => {
    queued = false; const n = want();
    if (el.width !== n) el.width = el.height = n;
    if (!gl) { const c = el.getContext('2d'); if (!c) return; c.clearRect(0, 0, n, n); c.fillStyle = '#fff'; c.beginPath(); c.arc(n / 2, n / 2, n / 4, 0, 7); c.fill(); c.lineWidth = n / 60; c.strokeStyle = '#0a1c44'; c.stroke(); return; }
    gl.viewport(0, 0, n, n); gl.uniform2f(U.res, n, n); gl.uniform1f(U.night, night);
    gl.uniformMatrix3fv(U.R, false, [R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]]);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const draw = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
  return {
    el, draw, get r() { return el.clientWidth / 4; },
    set night(v) { night = Math.max(0, Math.min(1, v)); },
    // dx and dy: how far the ball travelled over the ground, in px, y down
    roll(dx, dy) { const d = Math.hypot(dx, dy); if (d < .01) return; R = mul(rot(dy / d, dx / d, 0, Math.min(d / (this.r * zoom), 1.1)), R); draw(); },
    at(x, y, s = 1) { if (s !== zoom) { zoom = s; if (el.width !== want()) draw(); } el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s.toFixed(3)})`; }
  };
})();
