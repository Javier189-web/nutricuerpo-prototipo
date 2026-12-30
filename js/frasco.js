/* NutriCuerpo · Frasco
   Un solo frasco para todas las fórmulas. Dos renders (etiqueta blanca y negra) guardan la luz;
   la tarjeta gráfica pone encima la etiqueta de cada fórmula y la gira. Sin librerías 3D.
   Si no hay WebGL2 se queda la imagen fija que ya está en el HTML. */
(() => {
  const TAPA = { wolverine: '#C04524', glow: '#B4935A', hair: '#B57A56', love: '#A84E86', nad: '#CFC5B5', testosterona: '#22302F', skinny: '#553024' };
  const lin = h => [1, 3, 5].map(i => { const s = parseInt(h.slice(i, i + 2), 16) / 255; return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4; });
  const VS = '#version 300 es\nin vec2 p;out vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const FS = `#version 300 es
precision highp float;in vec2 uv;out vec4 o;
uniform sampler2D W,N,A,B;uniform float s;uniform vec3 ta,tb;
const float R=.49256,Y0=.38934,Y1=.95383,YT=.08306;
vec3 srg(vec3 c){c=max(c,0.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
void main(){
  vec4 w=texture(W,uv);vec3 n=texture(N,uv).rgb;vec3 luz=max(w.rgb-n,0.)/.8;vec3 c=w.rgb;
  float x=(uv.x-.5)/R;float k=s+asin(clamp(x,-.99999,.99999))/6.2831853;
  float f=max(fwidth(k),.0004);float b=smoothstep(.5-f,.5+f,k);
  float y=(uv.y-Y0)/(Y1-Y0);
  vec3 la=texture(A,vec2(clamp(k+.5,.001,.999),y)).rgb,lb=texture(B,vec2(clamp(k-.5,.001,.999),y)).rgb;
  if(y>0.&&y<1.&&abs(x)<1.)c=mix(la,lb,b)*luz+n;
  if(uv.y<YT)c=mix(ta,tb,b)*luz+n;
  o=vec4(srg(c)*w.a,w.a);
}`;
  const mapa = async u => {
    const b = await (await fetch(u)).blob();
    return createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  };

  window.Frasco = class {
    /** el: contenedor con <img> y <canvas>; claves: fórmulas en orden */
    constructor(el, claves) {
      this.el = el; this.claves = claves; this.t = 0; this.giro = 0; this.tex = {}; this.listo = false; this.pide = 0;
      this.cv = el.querySelector('canvas');
      const gl = this.gl = this.cv && this.cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
      if (!gl) return;
      const sh = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); return x; };
      const pr = this.pr = gl.createProgram();
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { this.gl = null; return; }
      gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const p = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
      this.u = {}; ['W', 'N', 'A', 'B', 's', 'ta', 'tb'].forEach(n => this.u[n] = gl.getUniformLocation(pr, n));
      ['W', 'N', 'A', 'B'].forEach((n, i) => gl.uniform1i(this.u[n], i));
      this.ani = gl.getExtension('EXT_texture_filter_anisotropic');
      new ResizeObserver(() => this.mide()).observe(el);
      this.cv.addEventListener('webglcontextlost', e => { e.preventDefault(); el.classList.remove('listo'); this.gl = null; });
    }
    textura(img, unidad) {
      const gl = this.gl, t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unidad); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (this.ani) gl.texParameterf(gl.TEXTURE_2D, this.ani.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      return t;
    }
    async carga() {
      if (!this.gl || this.cargando) return this;
      this.cargando = true;
      try {
        const [w, n] = await Promise.all(['blanca', 'negra'].map(x => mapa(`media/frasco/base-${x}.webp`)));
        if (!this.gl) return this;
        this.textura(w, 0); this.textura(n, 1);
        const et = await Promise.all([...new Set(this.claves)].map(async k => [k, await mapa(`media/frasco/etq-${k}.webp`)]));
        if (!this.gl) return this;
        et.forEach(([k, i]) => this.tex[k] = this.textura(i, 2));
        this.listo = true; this.mide(); this.dibuja(); this.el.classList.add('listo');
      } catch (_) { /* se queda la imagen fija */ }
      return this;
    }
    mide() {
      if (!this.gl) return;
      const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(this.el.clientWidth * d), h = Math.round(this.el.clientHeight * d);
      if (w && h && (this.cv.width !== w || this.cv.height !== h)) { this.cv.width = w; this.cv.height = h; if (this.listo) this.dibuja(); }
    }
    pon(t, giro = this.giro) { this.t = t; this.giro = giro; if (this.listo && !this.pide) this.pide = requestAnimationFrame(() => { this.pide = 0; this.dibuja(); }); }
    dibuja() {
      const gl = this.gl; if (!gl || !this.listo) return;
      const n = this.claves.length, v = this.t + this.giro;
      /* k = s ± .25 en el frente visible, así que siempre bastan dos etiquetas vecinas: A (centro 0) y B (centro 1).
         Con s < .25 asoma por la izquierda el final de la anterior: ese borde cae en k < -.25, fuera del frente. */
      const i = Math.floor(v), s = v - i;
      const A = this.claves[((i % n) + n) % n], B = this.claves[(((i + 1) % n) + n) % n];
      gl.viewport(0, 0, this.cv.width, this.cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.tex[A]);
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.tex[B]);
      gl.uniform1f(this.u.s, s); gl.uniform3fv(this.u.ta, lin(TAPA[A])); gl.uniform3fv(this.u.tb, lin(TAPA[B]));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  };
})();
