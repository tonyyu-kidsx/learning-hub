'use strict';
/* Name boards: every MRT station and bus stop shows its own name and numbers. Drawn by ourselves on one big picture, then hung in the world. */
(function (J) {
  const CW = 384, CH = 96, COLS = 5, hex = c => `rgb(${c.map(v => v * 255 | 0)})`;
  function picture() {
    const all = [...(J.NAMES || []).map(q => ['s' + q[0], q[0], [], q]), ...[...J.STN.values()].map(s => ['m' + s.name, s.name, s.codes]), ...Object.keys(J.BUSAT).map(n => ['b' + n, n, J.BUSES.filter(b => b.s.includes(n)).map(b => [b.id, b.col])])], rows = Math.ceil(all.length / COLS), c = document.createElement('canvas'); c.width = CW * COLS; c.height = CH * rows; const x = c.getContext('2d'), at = new Map(); x.textBaseline = 'middle';
    all.forEach(([k, name, codes, own], i) => {
      const a = i % COLS * CW, b = (i / COLS | 0) * CH, bus = k[0] === 'b'; at.set(k, [i % COLS / COLS, (i / COLS | 0) / rows]); x.fillStyle = own ? own[1] : bus ? '#f6f7f2' : '#17212e'; x.fillRect(a, b, CW, CH); x.textAlign = 'center'; x.fillStyle = own ? own[2] : bus ? '#17212e' : '#fff'; let f = own ? 62 : 46; do { x.font = `bold ${f}px "Avenir Next", Avenir, "Segoe UI", Arial, sans-serif`; f -= 2; } while (x.measureText(name).width > CW - 22 && f > 16); x.fillText(name, a + CW / 2, b + (own ? 50 : 32));
      const w = Math.min(88, (CW - 20) / codes.length - 8), n = codes.length, x0 = a + CW / 2 - (n * (w + 8) - 8) / 2; codes.forEach(([t, col], j) => { x.fillStyle = hex(col); x.beginPath(); x.roundRect ? x.roundRect(x0 + j * (w + 8), b + 58, w, 30, 8) : x.rect(x0 + j * (w + 8), b + 58, w, 30); x.fill(); x.fillStyle = '#fff'; x.font = 'bold 23px "Avenir Next", Avenir, "Segoe UI", Arial, sans-serif'; x.fillText(t, x0 + j * (w + 8) + w / 2, b + 74); });
    });
    return { c, at, du: 1 / COLS, dv: 1 / rows };
  }
  /** Signs(renderer): returns draw(matrix, eye, day, list of boards). A board: { n, bus, x, y (bottom), z, w, yaw (0 = read from the south), lit }. */
  J.Signs = function (R) {
    const gl = R.gl, P = picture(), mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, p = gl.createProgram();
    gl.attachShader(p, mk(gl.VERTEX_SHADER, `#version 300 es
layout(location=0) in vec3 a; layout(location=1) in vec3 b; uniform mat4 uM; out vec3 v; out float d; void main(){ v=b; d=length(a); gl_Position=uM*vec4(a,1.); }`));
    gl.attachShader(p, mk(gl.FRAGMENT_SHADER, `#version 300 es
precision mediump float; in vec3 v; in float d; uniform sampler2D uX; uniform float uD, uFar; out vec4 o; void main(){ float f=smoothstep(uFar*.75,uFar,d); if(f>.98) discard; vec3 c=texture(uX,v.xy).rgb*max(v.z,uD); o=vec4(mix(c,vec3(.70,.83,1.)*uD,f),1.); }`)); gl.linkProgram(p);
    const U = n => gl.getUniformLocation(p, n), uM = U('uM'), uX = U('uX'), uD = U('uD'), uFar = U('uFar'), vb = gl.createBuffer(), va = gl.createVertexArray(), tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, P.c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.activeTexture(gl.TEXTURE0);
    gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12); gl.bindVertexArray(null);
    return (M, e, list) => {
      const f = [], lim = Math.min(e.far, 110); for (const q of list) { const x = q.x - e.x, y = q.y - e.y, z = q.z - e.z; if (x * x + z * z > lim * lim) continue; const nx = Math.sin(q.yaw), nz = Math.cos(q.yaw); if (nx * x + nz * z > 0) continue; const g = P.at.get((q.own ? 's' : q.bus ? 'b' : 'm') + q.n); if (!g) continue; const h = q.w / 8, H = q.w / 4, [u, v] = g, u1 = u + P.du, v1 = v + P.dv, l = q.lit ? 1 : .22, A = [x - nz * q.w / 2, y, z + nx * q.w / 2, u, v1, l], B = [x + nz * q.w / 2, y, z - nx * q.w / 2, u1, v1, l], C = [B[0], y + H, B[2], u1, v, l], D = [A[0], y + H, A[2], u, v, l]; f.push(...A, ...B, ...C, ...A, ...C, ...D); }
      if (!f.length) return; gl.useProgram(p); gl.uniformMatrix4fv(uM, false, M); gl.uniform1f(uD, .25 + .75 * e.day); gl.uniform1f(uFar, e.far); gl.uniform1i(uX, 2); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(f), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, f.length / 6);
    };
  };
})(window.JM);
