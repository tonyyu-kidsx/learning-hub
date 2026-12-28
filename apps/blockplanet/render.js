'use strict';
/* Joshua's Block Planet — drawing with WebGL2: sky, chunks, creatures, particles, the hand. Everything is placed relative to the eye, so far-away worlds stay steady. */
(function (J) {
  const SKY = `
uniform vec3 uSun; uniform float uDay; uniform float uWater;
vec3 skyCol(vec3 d){
  float up=clamp(d.y,0.,1.); vec3 day=mix(vec3(.70,.83,1.),vec3(.33,.56,.96),pow(up,.55)); vec3 night=mix(vec3(.035,.05,.10),vec3(.008,.012,.035),pow(up,.5));
  vec3 c=mix(night,day,uDay); float dusk=1.-smoothstep(.0,.38,abs(uSun.y+.02)); vec2 h=normalize(d.xz+vec2(1e-5)), s=normalize(uSun.xz+vec2(1e-5));
  float g=pow(clamp(dot(h,s)*.5+.5,0.,1.),5.)*pow(1.-up,3.5)*dusk; c=mix(c,vec3(1.,.50,.20),g*.85); c=mix(c,vec3(.95,.62,.55),pow(1.-up,6.)*dusk*.25);
  if(uWater>.2&&uWater<.5) return mix(vec3(.30,.09,.055),vec3(.13,.035,.05),up); if(uWater>1.5) return vec3(.75,.22,.03); if(uWater>.5) return vec3(.05,.16,.38)*(.25+.75*uDay); return c; }`;
  const LIGHT = `
uniform float uNightEye; vec3 lit(float s,float b){ s=s/(4.-3.*s); b=b/(4.-3.*b); vec3 k=s*mix(vec3(.24,.29,.46),vec3(1.),uDay)+b*vec3(1.12,.93,.70)*(1.-.35*s*uDay); k=max(k,vec3(.055+uNightEye)); k=min(k,vec3(1.)); vec3 q=1.-k; q*=q; return mix(k,1.-q*q,.28); }`;
  const SHADE = `uniform highp sampler2DShadow uS; uniform mat4 uSM; uniform vec3 uSL; uniform float uSh; uniform float uHeld;
float shade(vec3 p,vec3 n,float soft){ if(uSh<=0.) return 1.; vec3 c=(uSM*vec4(p+n*.06,1.)).xyz*.5+.5; float e=smoothstep(.5,.4,max(abs(c.x-.5),abs(c.y-.5))); if(e<=0.) return 1.; c.z-=.0007; float t=.7/2048., s=(texture(uS,c+vec3(-t,-t,0.))+texture(uS,c+vec3(t,-t,0.))+texture(uS,c+vec3(-t,t,0.))+texture(uS,c+vec3(t,t,0.)))*.25; s*=mix(smoothstep(0.,.25,dot(n,uSL)),1.,soft); return mix(1.,s,e*uSh); }
vec3 sunlit(vec3 c,vec3 p,float soft,float sky){ vec3 n=normalize(cross(dFdx(p),dFdy(p))); if(dot(n,p)>0.) n=-n; if(soft>.5) n=vec3(0.,1.,0.); float k=smoothstep(.15,.9,sky), s=shade(p,n,soft); float lo=(1.-smoothstep(.05,.5,uSun.y))*step(0.,uSun.y); vec3 hot=mix(vec3(1.12,1.07,.98),vec3(1.34,.98,.66),lo), cool=mix(vec3(.55,.62,.80),vec3(.56,.52,.74),lo); return c*mix(vec3(1.),mix(cool,hot,s),k*min(1.,uSh*1.2)); }
float near(float b,vec3 p){ return max(b,uHeld*clamp(1.-length(p)/11.,0.,1.)); }`;
  const VS = `#version 300 es
precision highp float; precision highp int; layout(location=0) in uvec4 aP; layout(location=1) in uvec4 aL; layout(location=2) in vec4 aC;
uniform mat4 uM; uniform vec3 uO; uniform float uT; out vec3 vUV; out vec4 vL; out vec3 vD; flat out int vF;
void main(){ vec3 p=vec3(aP.xyz)/256.; int fl=int(aC.a*255.+.5); vec3 w=p+uO; if(fl==2){ w.xz+=vec2(sin(uT*1.6+p.x*.785+p.z*.393),cos(uT*1.3+p.z*.785))*.075; } if(fl==3){ w+=vec3(sin(uT*1.1+p.y*1.7+p.z*.785),sin(uT*1.4+p.x*.785)*.5,cos(uT*1.2+p.x*1.571+p.y))*.028; } if(fl==1){ w.y+=(sin(uT*1.7+p.x*1.571+p.z*.785)+sin(uT*1.1+p.z*1.571))*.018-.02; }
 gl_Position=uM*vec4(w,1.); float lay=float(aP.w); if(fl==1) lay+=mod(floor(uT*5.),8.); vUV=vec3(vec2(aL.xy)/16.,lay); vL=vec4(vec2(aL.zw)/255.,0.,0.); vL.zw=vec2(0.); vC=aC.rgb; vD=w; vF=fl; }`.replace('out vec3 vD;', 'out vec3 vD; out vec3 vC;');
  const FS = `#version 300 es
precision highp float; precision highp sampler2DArray; precision highp sampler2DShadow; in vec3 vUV; in vec4 vL; in vec3 vD; in vec3 vC; flat in int vF; uniform sampler2DArray uX; uniform float uFar; uniform float uClear; uniform float uT; out vec4 o; ${SKY} ${LIGHT} ${SHADE}
void main(){ vec4 t=texture(uX,vUV); if(uClear<.5&&t.a<.5) discard; vec3 c=sunlit(t.rgb*vC*lit(vL.x,near(vL.y,vD)),vD,vF==2||vF==4?1.:0.,vL.x); float a=1.;
 if(uClear>.5){ a=.72; if(vF==1){ vec3 v=normalize(vD); vec3 n=normalize(vec3(sin(vD.x*2.+uT*1.3)*.05,1.,cos(vD.z*2.3+uT)*.05)); float f=pow(1.-abs(dot(-v,n)),3.); vec3 r=reflect(v,n); r.y=abs(r.y); c=mix(c,skyCol(r),f*.55*vL.x); float sp=pow(max(dot(r,uSun),0.),220.)*uDay*vL.x; c+=sp*vec3(1.,.9,.7); a=mix(.66,.92,f)+sp; } }
 float d=length(vD.xz), f=uWater>.5?1.-exp(-length(vD)*(uWater>1.5?1.4:.075)):smoothstep(uFar*.62,uFar*.97,d); if(f>0.){ vec3 h=normalize(vD); h.y=max(h.y*.4,0.); c=mix(c,skyCol(normalize(h)),f); a=mix(a,1.,f); } o=vec4(c,a); }`;
  // whole blocks need no test for holes, so the graphics chip can leave out everything that is hidden behind them
  const FSO = FS.replace('if(uClear<.5&&t.a<.5) discard;', ''), DNO = `#version 300 es
precision highp float; void main(){}`;
  const BVS = `#version 300 es
precision highp float; layout(location=0) in vec3 aP; layout(location=1) in vec3 aU; layout(location=2) in vec4 aC; layout(location=3) in vec2 aL; uniform mat4 uM; out vec3 vU; out vec4 vC; out vec2 vL; out vec3 vD; void main(){ gl_Position=uM*vec4(aP,1.); vU=aU; vC=aC; vL=aL; vD=aP; }`;
  const BFS = `#version 300 es
precision highp float; precision highp sampler2DArray; precision highp sampler2DShadow; in vec3 vU; in vec4 vC; in vec2 vL; in vec3 vD; uniform sampler2DArray uX; uniform float uFar; uniform float uFog; out vec4 o; ${SKY} ${LIGHT} ${SHADE}
void main(){ vec4 t=texture(uX,vU); if(t.a<.5) discard; vec3 k=vL.x<0.?vec3(1.):lit(vL.x,uFog>.5?near(vL.y,vD):vL.y); vec3 c=t.rgb*vC.rgb*k; if(vL.x>=0.&&uFog>.5&&uFog<1.5) c=sunlit(c,vD,0.,vL.x); float f=uFog<.5?0.:uWater>.5?1.-exp(-length(vD)*(uWater>1.5?1.4:.075)):smoothstep(uFar*.62,uFar*.97,length(vD.xz)); if(uFog>1.5) f=smoothstep(uFar*1.1,uFar*2.2,length(vD.xz)); vec3 h=normalize(vD); h.y=max(h.y*.4,0.); o=vec4(mix(c,skyCol(normalize(h)),uFog>1.5?0.:f),vC.a*(uFog>1.5?1.-f:1.)); }`;
  const DFS = `#version 300 es
precision highp float; precision highp sampler2DArray; in vec3 vUV; uniform sampler2DArray uX; void main(){ if(texture(uX,vUV).a<.5) discard; }`, DBF = DFS.replace(/vUV/g, 'vU');
  const SVS = `#version 300 es
precision highp float; out vec2 p; void main(){ p=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.; gl_Position=vec4(p,.9999,1.); }`;
  const SFS = `#version 300 es
precision highp float; in vec2 p; uniform vec3 uR,uU,uF; uniform float uT; out vec4 o; ${SKY}
float h3(vec3 q){ return fract(sin(dot(q,vec3(12.9898,78.233,37.719)))*43758.5453); }
void main(){ vec3 d=normalize(uF+uR*p.x+uU*p.y); vec3 c=skyCol(d); if(uWater<.2){ float g=max(dot(d,uSun),0.); c+=vec3(1.,.82,.55)*(pow(g,260.)*.55+pow(g,14.)*.13)*(.25+.75*uDay)*smoothstep(-.12,.06,uSun.y); } if(uWater<.2&&uDay<.7&&d.y>0.){ float a=asin(uSun.y); float cs=cos(a),sn=sin(a); vec3 q=vec3(d.x*cs+d.y*sn,-d.x*sn+d.y*cs,d.z); vec3 g=floor(q*150.); float s=h3(g); vec3 l=fract(q*150.)-.5; if(s>.9972) c+=smoothstep(.5,.15,length(l))*(1.-uDay/.7)*(.6+.4*sin(uT*2.+s*9000.))*smoothstep(0.,.2,d.y); } o=vec4(c,1.); }`;

  J.mat = {
    persp(fov, asp, n, f) { const t = 1 / Math.tan(fov / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]; },
    mul(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
    view(yaw, pitch, roll) { const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), R = [cy, 0, -sy], F = [-sy * cp, sp, -cy * cp], U = [sy * sp, cp, cy * sp]; let r = R, u = U; if (roll) { const c = Math.cos(roll), s = Math.sin(roll); r = R.map((v, i) => v * c + U[i] * s); u = U.map((v, i) => v * c - R[i] * s); } return { m: [r[0], u[0], -F[0], 0, r[1], u[1], -F[1], 0, r[2], u[2], -F[2], 0, 0, 0, 0, 1], R: r, U: u, F }; },
  };
  /** A small 3D pose: move, turn, scale — used for creatures and the hand. */
  class Pose {
    constructor(a) { this.a = a || [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]; }
    c() { return new Pose(this.a.slice()); }
    t(x, y, z) { const a = this.a; a[9] += a[0] * x + a[3] * y + a[6] * z; a[10] += a[1] * x + a[4] * y + a[7] * z; a[11] += a[2] * x + a[5] * y + a[8] * z; return this; }
    _r(i, j, t) { const a = this.a, c = Math.cos(t), s = Math.sin(t); for (let k = 0; k < 3; k++) { const p = a[i + k], q = a[j + k]; a[i + k] = p * c + q * s; a[j + k] = q * c - p * s; } return this; }
    rx(t) { return this._r(3, 6, t); } ry(t) { return this._r(6, 0, t); } rz(t) { return this._r(0, 3, t); }
    s(x, y, z) { const a = this.a; if (y === undefined) y = z = x; for (let k = 0; k < 3; k++) { a[k] *= x; a[3 + k] *= y; a[6 + k] *= z; } return this; }
    p(x, y, z) { const a = this.a; return [a[0] * x + a[3] * y + a[6] * z + a[9], a[1] * x + a[4] * y + a[7] * z + a[10], a[2] * x + a[5] * y + a[8] * z + a[11]]; }
  }
  J.Pose = Pose;
  /** Loose quads for one frame. A corner = 12 floats. */
  class Batch {
    constructor(max) { this.max = max; this.f = new Float32Array(max * 48); this.n = 0; }
    quad(a, b, c, d, lay, u0, v0, u1, v1, col, sky, lamp) { if (this.n >= this.max) return; const f = this.f; let i = this.n++ * 48; const P = [a, b, c, d], U = [u0, u1, u1, u0], V = [v1, v1, v0, v0]; for (let k = 0; k < 4; k++) { const p = P[k]; f[i++] = p[0]; f[i++] = p[1]; f[i++] = p[2]; f[i++] = U[k]; f[i++] = V[k]; f[i++] = lay; f[i++] = col[0]; f[i++] = col[1]; f[i++] = col[2]; f[i++] = col[3] === undefined ? 1 : col[3]; f[i++] = sky; f[i++] = lamp; } }
    /** Box in a pose; tex: one name or [right, left, top, bottom, front(+z), back]. uv: texture pixels per 1/16 unit. */
    box(m, x0, y0, z0, x1, y1, z1, tex, col, sky, lamp, flat) {
      for (let f = 0; f < 6; f++) { const o = J.FO[f], U = J.FU[f], V = J.FV[f], P = J.CO.map(([cu, cv]) => m.p(o[0] + U[0] * cu + V[0] * cv ? x1 : x0, o[1] + U[1] * cu + V[1] * cv ? y1 : y0, o[2] + U[2] * cu + V[2] * cv ? z1 : z0)), k = flat ? 1 : J.SH[f], w = f < 2 ? z1 - z0 : x1 - x0, h = f === 2 || f === 3 ? z1 - z0 : y1 - y0, t = typeof tex === 'string' ? tex : tex[f], face = t[0] === 'f' && t[1] === '_'; const big = face ? [.5, .5] : [Math.min(1, w * 1), Math.min(1, h * 1)]; this.quad(P[0], P[1], P[2], P[3], typeof t === 'number' ? t : J.layer[t], 0, 0, big[0], big[1], [col[0] * k, col[1] * k, col[2] * k, col[3]], sky, lamp); }
    }
  }
  J.Batch = Batch;
  const thin = {};
  /** A flat item picture as a thick plate, like a held sword: list of [corners, u, v, side]. Size 1×1, centred. */
  J.plate = name => { if (thin[name]) return thin[name]; const q = J.texList[J.layer[name]], on = (x, y) => x >= 0 && y >= 0 && x < 16 && y < 16 && q.d[(y * 16 + x) * 4 + 3] > 0, o = [], t = 1 / 32, X = x => x / 16 - .5, Y = y => .5 - y / 16;
    o.push([[-.5, -.5, t], [.5, -.5, t], [.5, .5, t], [-.5, .5, t], 0, 0, 1, 1, 1], [[.5, -.5, -t], [-.5, -.5, -t], [-.5, .5, -t], [.5, .5, -t], 1, 0, 0, 1, .8]);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (on(x, y)) { const u = [x / 16 + .02, y / 16 + .02, x / 16 + .04, y / 16 + .04]; if (!on(x, y - 1)) o.push([[X(x), Y(y), t], [X(x + 1), Y(y), t], [X(x + 1), Y(y), -t], [X(x), Y(y), -t], ...u, .95]); if (!on(x, y + 1)) o.push([[X(x), Y(y + 1), -t], [X(x + 1), Y(y + 1), -t], [X(x + 1), Y(y + 1), t], [X(x), Y(y + 1), t], ...u, .5]); if (!on(x - 1, y)) o.push([[X(x), Y(y + 1), -t], [X(x), Y(y + 1), t], [X(x), Y(y), t], [X(x), Y(y), -t], ...u, .65]); if (!on(x + 1, y)) o.push([[X(x + 1), Y(y + 1), t], [X(x + 1), Y(y + 1), -t], [X(x + 1), Y(y), -t], [X(x + 1), Y(y), t], ...u, .65]); }
    return thin[name] = o; };
  /** Any item as a small model in a pose: a little block, or a plate. */
  J.drawItem = function (B, m, id, sky, lamp) {
    const b = J.items[id], flat = J.flatTex(id), g = b.tint ? [J.GREEN[0] * 1.35, J.GREEN[1] * 1.2, J.GREEN[2] * 1.2] : [1, 1, 1];
    if (flat) { const L = J.layer[flat]; for (const q of J.plate(flat)) B.quad(m.p(...q[0]), m.p(...q[1]), m.p(...q[2]), m.p(...q[3]), L, q[4], q[5], q[6], q[7], [g[0] * q[8], g[1] * q[8], g[2] * q[8]], sky, lamp); return; }
    for (const q of J.boxes(id, 0, b.shape === 'fence' ? dx => dx !== 0 : null)) for (let f = 0; f < 6; f++) { const o = J.FO[f], U = J.FU[f], V = J.FV[f], e = J.CO.map(([cu, cv]) => [o[0] + U[0] * cu + V[0] * cv ? q[3] : q[0], o[1] + U[1] * cu + V[1] * cv ? q[4] : q[1], o[2] + U[2] * cu + V[2] * cv ? q[5] : q[2]]), P = e.map(v => m.p(v[0] / 16 - .5, v[1] / 16 - .5, v[2] / 16 - .5)), uv = v => f === 0 ? [16 - v[2], 16 - v[1]] : f === 1 ? [v[2], 16 - v[1]] : f === 2 ? [v[0], v[2]] : f === 3 ? [v[0], 16 - v[2]] : f === 4 ? [v[0], 16 - v[1]] : [16 - v[0], 16 - v[1]], a = uv(e[0]), c = uv(e[2]), k = J.SH[f], tn = b.tint || b.tintTop && f === 2 ? [J.GREEN[0] * 1.35, J.GREEN[1] * 1.2, J.GREEN[2] * 1.2] : [1, 1, 1]; B.quad(P[0], P[1], P[2], P[3], J.texOf(id, 0, f), a[0] / 16, c[1] / 16, c[0] / 16, a[1] / 16, [tn[0] * k, tn[1] * k, tn[2] * k], sky, lamp); if (b.fringe && f !== 2 && f !== 3) B.quad(P[0], P[1], P[2], P[3], J.layer[b.fringe], 0, 0, 1, 1, [J.GREEN[0] * 1.35 * k, J.GREEN[1] * 1.2 * k, J.GREEN[2] * 1.2 * k], sky, lamp); }
  };

  J.Renderer = function (cv) {
    const gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.JM_TEST }); if (!gl) return null;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const prog = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u }; };
    const cp = prog(VS, FS), op = prog(VS, FSO), dn = prog(VS, DNO), HOLES = J.texList.map(q => { for (let k = 3; k < 1024; k += 4) if (q.d[k] < 250) return true; return false; }), bp = prog(BVS, BFS), sp = prog(SVS, SFS), dp = prog(VS, DFS), db = prog(BVS, DBF), n = J.texList.length, SN = 2048, SR = 58;
    const tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 5, gl.RGBA8, 16, 16, n);
    J.texList.forEach((q, i) => { let d = q.d, s = 16; const cut = (() => { let c = 0; for (let k = 3; k < 1024; k += 4) if (!d[k]) c++; return c > 0 && c < 256; })(); if (cut) { d = d.slice(); let r = 0, g = 0, b = 0, m = 0; for (let k = 0; k < 1024; k += 4) if (d[k + 3]) { r += d[k]; g += d[k + 1]; b += d[k + 2]; m++; } for (let k = 0; k < 1024; k += 4) if (!d[k + 3]) { d[k] = r / m; d[k + 1] = g / m; d[k + 2] = b / m; } }
      for (let l = 0; l < 5; l++) { gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, l, 0, 0, i, s, s, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(d.buffer, d.byteOffset, s * s * 4)); if (s === 1) break; const h = s >> 1, e = new Uint8ClampedArray(h * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < h; x++) for (let c = 0; c < 4; c++) { const p = (y * 2 * s + x * 2) * 4 + c, v = (d[p] + d[p + 4] + d[p + s * 4] + d[p + s * 4 + 4]) / 4; e[(y * h + x) * 4 + c] = c === 3 && cut ? Math.min(255, v * 1.35) : v; } d = e; s = h; } });
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.NEAREST_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const ib = gl.createBuffer(); { const a = new Uint32Array(60000 * 6); for (let i = 0; i < 60000; i++) { const q = i * 4; a.set([q, q + 1, q + 2, q, q + 2, q + 3], i * 6); } gl.bindVertexArray(null); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, a, gl.STATIC_DRAW); }
    function part(old, data, count) { if (!count) { if (old) { gl.deleteBuffer(old.b); gl.deleteVertexArray(old.v); } return null; } const o = old || { b: gl.createBuffer(), v: gl.createVertexArray() }; gl.bindVertexArray(o.v); gl.bindBuffer(gl.ARRAY_BUFFER, o.b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); if (!old) { gl.enableVertexAttribArray(0); gl.vertexAttribIPointer(0, 4, gl.UNSIGNED_SHORT, 16, 0); gl.enableVertexAttribArray(1); gl.vertexAttribIPointer(1, 4, gl.UNSIGNED_BYTE, 16, 8); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 16, 12); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); } gl.bindVertexArray(null); o.n = count; return o; }
    // the sun's own picture of the land, for shadows
    const stex = gl.createTexture(), sfb = gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, stex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SN, SN); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b)); gl.bindFramebuffer(gl.FRAMEBUFFER, sfb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, stex, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); const canShade = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE0);
    const dyn = gl.createBuffer(), dv = gl.createVertexArray(); gl.bindVertexArray(dv); gl.bindBuffer(gl.ARRAY_BUFFER, dyn); [[0, 3, 0], [1, 3, 12], [2, 4, 24], [3, 2, 40]].forEach(([l, s, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, 48, o); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bindVertexArray(null); const ev = gl.createVertexArray();
    /** The quads of a mesh with whole ones first, then the ones with holes in their picture. Gives back how many are whole. */
    function sort(u8, n) { const a = new Uint32Array(u8.buffer, u8.byteOffset, n * 16), p = new Uint16Array(u8.buffer, u8.byteOffset, n * 32), o = new Uint32Array(n * 16); let i = 0, j = 0; for (let q = 0; q < n; q++) if (!HOLES[p[q * 32 + 3]]) i++; const whole = i; i = 0; j = whole; for (let q = 0; q < n; q++) { const t = HOLES[p[q * 32 + 3]] ? j++ : i++; for (let k = 0, x = q * 16, y = t * 16; k < 16; k++) o[y + k] = a[x + k]; } return [o, whole]; }
    const some = (m, from, to) => { if (to <= from) return; gl.bindVertexArray(m.v); gl.drawElements(gl.TRIANGLES, (to - from) * 6, gl.UNSIGNED_INT, from * 24); };
    let turn = 0, old = null;
    const R = {
      gl, scale: 1, drawn: 0, shadow: canShade, can: canShade,
      upload(c, m) { c.mesh = c.mesh || {}; if (m.sn) { const [d, k] = sort(m.solid, m.sn); c.mesh.s = part(c.mesh.s, d, m.sn); c.mesh.s.k = k; } else c.mesh.s = part(c.mesh.s, null, 0); c.mesh.c = part(c.mesh.c, m.clear, m.cn); c.mesh.y0 = m.y0; c.mesh.y1 = m.y1; },
      free(c) { if (c.mesh) { part(c.mesh.s, null, 0); part(c.mesh.c, null, 0); c.mesh = null; } },
      size() { const d = Math.min(window.devicePixelRatio || 1, 1.75) * R.scale, w = Math.max(2, Math.round(cv.clientWidth * d)), h = Math.max(2, Math.round(cv.clientHeight * d)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } return w / h; },
      frame(e) {       // e: x y z yaw pitch roll fov day sun water far time night, chunks, batches {solid, blend, over, hand}
        const asp = R.size(), P = J.mat.persp(e.fov, asp, .06, e.far * 2.6 + 60), V = J.mat.view(e.yaw, e.pitch, e.roll), M = J.mat.mul(P, V.m); let SM = null, SL = null, SK = 0; const put = (b, m, q) => { gl.useProgram(q.p); gl.uniformMatrix4fv(q.u.uM, false, m); gl.bindVertexArray(dv); gl.bindBuffer(gl.ARRAY_BUFFER, dyn); gl.bufferData(gl.ARRAY_BUFFER, b.f.subarray(0, b.n * 48), gl.DYNAMIC_DRAW); gl.drawElements(gl.TRIANGLES, b.n * 6, gl.UNSIGNED_INT, 0); };
        if (R.shadow && !e.water) { const sunUp = e.sun[1] > 0, s = sunUp ? e.sun : e.sun.map(v => -v); let a = Math.round(Math.atan2(s[1], s[0]) / .008) * .008; const h = Math.min(1, Math.max(0, (s[1] - .05) / .2)); SK = h * (sunUp ? .35 + .65 * e.day : .4 * (1 - e.day));
          if (SK > .02) { a = Math.max(.16, Math.min(Math.PI - .16, a)); const n = Math.hypot(1, .25), X = [Math.cos(a) / n, Math.sin(a) / n, .25 / n]; SL = X; const rl = Math.hypot(X[1], X[0]), r = [-X[1] / rl, X[0] / rl, 0], u = [X[1] * r[2] - X[2] * r[1], X[2] * r[0] - X[0] * r[2], X[0] * r[1] - X[1] * r[0]], tx = 2 * SR / SN, off = q => { const v = q[0] * e.x + q[1] * e.y + q[2] * e.z; return v - Math.floor(v / tx) * tx; }, D = 150;
            const dx = old ? e.x - old.x : 9, dy = old ? e.y - old.y : 9, dz = old ? e.z - old.z : 9;
            // the sun's picture is made every second time; in between it is only moved along with the eye
            if (old && old.a === a && turn++ % 2 === 0 && Math.abs(dx) + Math.abs(dy) + Math.abs(dz) < 1.5) { const o = old.m; SM = o.slice(); for (let i = 12; i < 15; i++) SM[i] += o[i - 12] * dx + o[i - 8] * dy + o[i - 4] * dz; }
            else {
            SM = [r[0] / SR, u[0] / SR, -X[0] / D, 0, r[1] / SR, u[1] / SR, -X[1] / D, 0, r[2] / SR, u[2] / SR, -X[2] / D, 0, off(r) / SR, off(u) / SR, 0, 1]; old = { x: e.x, y: e.y, z: e.z, a, m: SM }; turn = 0;
            gl.bindFramebuffer(gl.FRAMEBUFFER, sfb); gl.viewport(0, 0, SN, SN); gl.depthMask(true); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); const cast = [];
            for (const c of e.chunks()) { const m = c.mesh; if (!m || !m.s) continue; const x = c.cx * 16 - e.x, z = c.cz * 16 - e.z, cy = (m.y0 + m.y1) / 2 - e.y, lim = SR + 14 + (m.y1 - m.y0) / 2, pr = q => Math.abs(q[0] * (x + 8) + q[1] * cy + q[2] * (z + 8)); if (pr(r) > lim || pr(u) > lim) continue; cast.push([m.s, x, z]); }
            for (const [q, whole] of [[dn, true], [dp, false]]) { gl.useProgram(q.p); gl.uniformMatrix4fv(q.u.uM, false, SM); if (q.u.uT) gl.uniform1f(q.u.uT, e.time % 1000); for (const [m, x, z] of cast) if (whole ? m.k : m.n > m.k) { gl.uniform3f(q.u.uO, x, -e.y, z); some(m, whole ? 0 : m.k, whole ? m.k : m.n); } }
            if (e.solid.n) put(e.solid, SM, db); if (e.me && e.me.n) put(e.me, SM, db); gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null); } } }
        gl.viewport(0, 0, cv.width, cv.height); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
        const env = q => { gl.useProgram(q.p); gl.uniform3fv(q.u.uSun, e.sun); gl.uniform1f(q.u.uDay, e.day); gl.uniform1f(q.u.uWater, e.water); if (q.u.uT) gl.uniform1f(q.u.uT, e.time % 1000); if (q.u.uFar) gl.uniform1f(q.u.uFar, e.far); if (q.u.uNightEye) gl.uniform1f(q.u.uNightEye, e.night || 0); if (q.u.uM) gl.uniformMatrix4fv(q.u.uM, false, M); if (q.u.uS) { gl.uniform1i(q.u.uS, 1); gl.uniform1f(q.u.uSh, SM ? SK : 0); if (SM) { gl.uniformMatrix4fv(q.u.uSM, false, SM); gl.uniform3fv(q.u.uSL, SL); } gl.uniform1f(q.u.uHeld, e.held || 0); } };
        gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); env(sp); const th = Math.tan(e.fov / 2); gl.uniform3fv(sp.u.uR, V.R.map(v => v * th * asp)); gl.uniform3fv(sp.u.uU, V.U.map(v => v * th)); gl.uniform3fv(sp.u.uF, V.F); gl.bindVertexArray(ev); gl.drawArrays(gl.TRIANGLES, 0, 3);
        const loose = (b, fog, m) => { if (!b || !b.n) return; env(bp); if (m) gl.uniformMatrix4fv(bp.u.uM, false, m); gl.uniform1f(bp.u.uFog, fog); gl.bindVertexArray(dv); gl.bindBuffer(gl.ARRAY_BUFFER, dyn); gl.bufferData(gl.ARRAY_BUFFER, b.f.subarray(0, b.n * 48), gl.DYNAMIC_DRAW); gl.drawElements(gl.TRIANGLES, b.n * 6, gl.UNSIGNED_INT, 0); };
        gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE); loose(e.sky, 0); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
        // which chunks can be seen
        const pl = []; for (const [i, s] of [[0, 1], [0, -1], [1, 1], [1, -1]]) pl.push([M[3] + s * M[i], M[7] + s * M[4 + i], M[11] + s * M[8 + i], M[15] + s * M[12 + i]]); const see = []; let quads = 0;
        for (const c of e.chunks()) { const m = c.mesh; if (!m || !m.s && !m.c) continue; const x = c.cx * 16 - e.x, y0 = m.y0 - e.y, y1 = m.y1 - e.y, z = c.cz * 16 - e.z, dd = Math.hypot(x + 8, z + 8); if (dd > e.far + 14) continue; let ok = true; for (const q of pl) if (q[0] * (q[0] > 0 ? x + 16 : x) + q[1] * (q[1] > 0 ? y1 : y0) + q[2] * (q[2] > 0 ? z + 16 : z) + q[3] < 0) { ok = false; break; } if (ok) see.push([dd, c, x, -e.y, z]); } see.sort((a, b) => a[0] - b[0]); R.drawn = see.length;
        gl.enable(gl.CULL_FACE); for (const q of [op, cp]) { env(q); gl.uniform1f(q.u.uClear, 0); for (const [, c, x, y, z] of see) { const m = c.mesh.s; if (!m || (q === op ? !m.k : m.n <= m.k)) continue; gl.uniform3f(q.u.uO, x, y, z); some(m, q === op ? 0 : m.k, q === op ? m.k : m.n); quads += q === op ? m.k : m.n - m.k; } }
        gl.disable(gl.CULL_FACE); loose(e.solid, 1); if (e.boards && e.boards.length) { R.signs = R.signs || J.Signs(R); R.signs(M, e, e.boards); } gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1, -2); gl.depthMask(false); loose(e.over, 1); gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(true); loose(e.clouds, 2);
        env(cp); gl.uniform1f(cp.u.uClear, 1); for (let i = see.length - 1; i >= 0; i--) { const [, c, x, y, z] = see[i]; if (c.mesh.c) { gl.uniform3f(cp.u.uO, x, y, z); gl.bindVertexArray(c.mesh.c.v); gl.drawElements(gl.TRIANGLES, c.mesh.c.n * 6, gl.UNSIGNED_INT, 0); quads += c.mesh.c.n; } } loose(e.blend, 1); gl.disable(gl.BLEND);
        if (e.hand && e.hand.n) { gl.clear(gl.DEPTH_BUFFER_BIT); loose(e.hand, 0, J.mat.persp(1.22, asp, .02, 20)); } gl.bindVertexArray(null); R.quads = quads;
      },
    };
    return R;
  };
})(window.JM);
