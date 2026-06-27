import { Renderer, RenderOptions } from './Renderer';
import { mat4 } from 'gl-matrix';
import { ParticleRenderer } from './ParticleRenderer';

const VERTEX_SHADER_SOURCE = `#version 300 es
layout(location = 0) in vec2 a_position;
layout(location = 1) in vec2 a_texCoord;
layout(location = 2) in vec4 a_color;

uniform mat4 u_projectionMatrix;

out vec2 v_texCoord;
out vec4 v_color;

void main() {
    gl_Position = u_projectionMatrix * vec4(a_position, 0.0, 1.0);
    v_texCoord = a_texCoord;
    v_color = a_color;
}
`;

const FRAGMENT_SHADER_SOURCE = `#version 300 es
precision mediump float;

in vec2 v_texCoord;
in vec4 v_color;

uniform sampler2D u_texture;
uniform bool u_useTexture;

out vec4 outColor;

void main() {
    if (u_useTexture) {
        vec4 texColor = texture(u_texture, v_texCoord);
        outColor = texColor * v_color;
    } else {
        outColor = v_color;
    }
}
`;

const POST_VERTEX_SHADER_SOURCE = `#version 300 es
layout(location = 0) in vec2 a_position;
out vec2 v_texCoord;

void main() {
    v_texCoord = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const POST_FRAGMENT_SHADER_SOURCE = `#version 300 es
precision mediump float;

in vec2 v_texCoord;
out vec4 outColor;

uniform sampler2D u_screenTexture;
uniform float u_time;
uniform bool u_crtEnabled;

vec2 curve(vec2 uv) {
    uv = (uv - 0.5) * 2.0;
    uv.x *= 1.1;
    uv.x *= 1.0 + pow((abs(uv.y) / 5.0), 2.0);
    uv.y *= 1.0 + pow((abs(uv.x) / 4.0), 2.0);
    uv = (uv / 2.0) + 0.5;
    return uv;
}

void main() {
    vec2 uv = v_texCoord;
    if (u_crtEnabled) {
        uv = curve(uv);
        if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
            outColor = vec4(0.0, 0.0, 0.0, 1.0);
            return;
        }
    }

    vec4 col;
    if (u_crtEnabled) {
        float aberration = 0.003;
        col.r = texture(u_screenTexture, uv + vec2(aberration, 0.0)).r;
        col.g = texture(u_screenTexture, uv).g;
        col.b = texture(u_screenTexture, uv - vec2(aberration, 0.0)).b;
        col.a = 1.0;

        float scanline = sin(uv.y * 360.0 * 3.14159) * 0.12;
        col.rgb -= scanline;

        float flicker = sin(u_time * 10.0) * 0.004;
        col.rgb += flicker;

        float vignette = uv.x * uv.y * (1.0 - uv.x) * (1.0 - uv.y);
        vignette = clamp(pow(16.0 * vignette, 0.25), 0.0, 1.0);
        col.rgb *= vignette;
    } else {
        col = texture(u_screenTexture, uv);
    }

    outColor = col;
}
`;

const MAX_BATCH_SPRITES = 2000;
const VERTICES_PER_SPRITE = 4;
const INDICES_PER_SPRITE = 6;
const FLOATS_PER_VERTEX = 8; // x, y, u, v, r, g, b, a

export class WebGLRenderer extends Renderer {
  private gl: WebGL2RenderingContext;
  private program: WebGLProgram | null = null;
  private projectionMatrixLoc: WebGLUniformLocation | null = null;
  private useTextureLoc: WebGLUniformLocation | null = null;
  
  // Post-processing CRT / Scanline filter properties
  public isPostProcessEnabled: boolean = true;
  public isCrtEnabled: boolean = true;
  private fbo: WebGLFramebuffer | null = null;
  private fboTexture: WebGLTexture | null = null;
  private postProcessProgram: WebGLProgram | null = null;
  private quadVao: WebGLVertexArrayObject | null = null;
  private quadVbo: WebGLBuffer | null = null;
  
  private screenTextureLoc: WebGLUniformLocation | null = null;
  private timeLoc: WebGLUniformLocation | null = null;
  private crtEnabledLoc: WebGLUniformLocation | null = null;
  
  private vao: WebGLVertexArrayObject | null = null;
  private vbo: WebGLBuffer | null = null;
  private ebo: WebGLBuffer | null = null;
  
  private vertexData: Float32Array;
  private spriteCount: number = 0;
  private projectionMatrix: mat4;
  
  private currentTexture: WebGLTexture | null = null;
  private textures: Map<any, WebGLTexture> = new Map();
  private isDrawingTextured: boolean = false;
  private textCanvasCache: Map<string, HTMLCanvasElement> = new Map();
  private particleRenderer: ParticleRenderer | null = null;
  private time: number = 0;
  private camX: number = 0;
  private camY: number = 0;

  constructor(canvas: HTMLCanvasElement) {
    super(canvas);
    const gl = canvas.getContext('webgl2');
    if (!gl) {
      throw new Error('WebGL2 não suportado pelo navegador.');
    }
    this.gl = gl;
    this.vertexData = new Float32Array(MAX_BATCH_SPRITES * VERTICES_PER_SPRITE * FLOATS_PER_VERTEX);
    this.projectionMatrix = mat4.create();
    this.particleRenderer = new ParticleRenderer(this.gl);
  }

  private createShader(type: number, source: string): WebGLShader {
    const shader = this.gl.createShader(type);
    if (!shader) throw new Error("Could not create shader");
    this.gl.shaderSource(shader, source);
    this.gl.compileShader(shader);
    const success = this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS);
    if (!success) {
      const info = this.gl.getShaderInfoLog(shader);
      this.gl.deleteShader(shader);
      throw new Error(`Could not compile shader: ${info}`);
    }
    return shader;
  }

  init(): void {
    const gl = this.gl;
    const vertexShader = this.createShader(gl.VERTEX_SHADER, VERTEX_SHADER_SOURCE);
    const fragmentShader = this.createShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SOURCE);

    this.program = gl.createProgram();
    if (!this.program) throw new Error("Could not create program");
    
    gl.attachShader(this.program, vertexShader);
    gl.attachShader(this.program, fragmentShader);
    gl.linkProgram(this.program);
    
    const success = gl.getProgramParameter(this.program, gl.LINK_STATUS);
    if (!success) {
      const info = gl.getProgramInfoLog(this.program);
      gl.deleteProgram(this.program);
      throw new Error(`Could not link program: ${info}`);
    }

    this.projectionMatrixLoc = gl.getUniformLocation(this.program, "u_projectionMatrix");
    this.useTextureLoc = gl.getUniformLocation(this.program, "u_useTexture");

    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    
    this.vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.vertexData.byteLength, gl.DYNAMIC_DRAW);
    
    const stride = FLOATS_PER_VERTEX * 4;
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, stride, 0);
    
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, stride, 2 * 4);
    
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 4, gl.FLOAT, false, stride, 4 * 4);

    const indices = new Uint16Array(MAX_BATCH_SPRITES * INDICES_PER_SPRITE);
    for (let i = 0, j = 0; i < MAX_BATCH_SPRITES * INDICES_PER_SPRITE; i += 6, j += 4) {
      indices[i + 0] = j + 0;
      indices[i + 1] = j + 1;
      indices[i + 2] = j + 2;
      indices[i + 3] = j + 2;
      indices[i + 4] = j + 3;
      indices[i + 5] = j + 0;
    }

    this.ebo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ebo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

    gl.bindVertexArray(null);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    
    this.updateProjection();
    
    if (this.particleRenderer) {
      this.particleRenderer.init();
    }

    // Compile post-processing shaders
    try {
      const postVertShader = this.createShader(gl.VERTEX_SHADER, POST_VERTEX_SHADER_SOURCE);
      const postFragShader = this.createShader(gl.FRAGMENT_SHADER, POST_FRAGMENT_SHADER_SOURCE);
      this.postProcessProgram = gl.createProgram();
      if (!this.postProcessProgram) throw new Error("Could not create post process program");
      gl.attachShader(this.postProcessProgram, postVertShader);
      gl.attachShader(this.postProcessProgram, postFragShader);
      gl.linkProgram(this.postProcessProgram);

      const postSuccess = gl.getProgramParameter(this.postProcessProgram, gl.LINK_STATUS);
      if (!postSuccess) {
        const info = gl.getProgramInfoLog(this.postProcessProgram);
        gl.deleteProgram(this.postProcessProgram);
        throw new Error(`Could not link post process program: ${info}`);
      }

      this.screenTextureLoc = gl.getUniformLocation(this.postProcessProgram, "u_screenTexture");
      this.timeLoc = gl.getUniformLocation(this.postProcessProgram, "u_time");
      this.crtEnabledLoc = gl.getUniformLocation(this.postProcessProgram, "u_crtEnabled");

      // Quad geometry for full-screen post-processing
      const quadVertices = new Float32Array([
        -1.0,  1.0,
        -1.0, -1.0,
         1.0, -1.0,
        -1.0,  1.0,
         1.0, -1.0,
         1.0,  1.0
      ]);

      this.quadVao = gl.createVertexArray();
      gl.bindVertexArray(this.quadVao);
      this.quadVbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.quadVbo);
      gl.bufferData(gl.ARRAY_BUFFER, quadVertices, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(null);

      // Create offscreen Framebuffer (FBO)
      this.recreateFbo(this.canvas.width, this.canvas.height);
    } catch (e) {
      console.error("Error initializing post-processing:", e);
    }
  }

  private recreateFbo(width: number, height: number) {
    const gl = this.gl;
    if (this.fbo) {
      gl.deleteFramebuffer(this.fbo);
    }
    if (this.fboTexture) {
      gl.deleteTexture(this.fboTexture);
    }
    
    this.fbo = gl.createFramebuffer();
    this.fboTexture = gl.createTexture();
    
    gl.bindTexture(gl.TEXTURE_2D, this.fboTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.fboTexture, 0);
    
    const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
    if (status !== gl.FRAMEBUFFER_COMPLETE) {
      console.error("Framebuffer is not complete:", status);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  private updateProjection() {
    mat4.ortho(this.projectionMatrix, 0, this.canvas.width, this.canvas.height, 0, -1, 1);
  }

  resize(width: number, height: number): void {
    this.canvas.width = width;
    this.canvas.height = height;
    this.gl.viewport(0, 0, width, height);
    this.updateProjection();
    this.recreateFbo(width, height);
  }

  clear(options?: RenderOptions): void {
    const gl = this.gl;
    if (this.isPostProcessEnabled && this.fbo) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    } else {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    const color = options?.clearColor || [0, 0, 0, 1];
    gl.clearColor(color[0], color[1], color[2], color[3]);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  }

  private flush() {
    if (this.spriteCount === 0) return;
    
    const gl = this.gl;
    gl.useProgram(this.program);
    gl.bindVertexArray(this.vao);
    
    gl.uniformMatrix4fv(this.projectionMatrixLoc, false, this.projectionMatrix);
    
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    const view = this.vertexData.subarray(0, this.spriteCount * VERTICES_PER_SPRITE * FLOATS_PER_VERTEX);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, view);
    
    if (this.isDrawingTextured && this.currentTexture) {
      gl.uniform1i(this.useTextureLoc, 1);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.currentTexture);
    } else {
      gl.uniform1i(this.useTextureLoc, 0);
    }
    
    gl.drawElements(gl.TRIANGLES, this.spriteCount * INDICES_PER_SPRITE, gl.UNSIGNED_SHORT, 0);
    
    this.spriteCount = 0;
    gl.bindVertexArray(null);
  }

  private getOrCreateTexture(image: HTMLImageElement | HTMLCanvasElement): WebGLTexture {
    if (this.textures.has(image)) {
      return this.textures.get(image)!;
    }
    const gl = this.gl;
    const tex = gl.createTexture();
    if (!tex) throw new Error("Could not create texture");
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.textures.set(image, tex);
    return tex;
  }

  private parseColor(c: string | [number, number, number, number]): [number, number, number, number] {
    if (Array.isArray(c)) return c;
    // basic parsing for css color string for demo, assuming hex #RRGGBBAA or rgb(r, g, b)
    if (c.startsWith('#')) {
      const hex = c.replace('#', '');
      const r = parseInt(hex.substring(0,2), 16)/255;
      const g = parseInt(hex.substring(2,4), 16)/255;
      const b = parseInt(hex.substring(4,6), 16)/255;
      const a = hex.length === 8 ? parseInt(hex.substring(6,8), 16)/255 : 1.0;
      return [r,g,b,a];
    }
    // Very rudimentary fallback
    return [1, 1, 1, 1];
  }

  drawRect(x: number, y: number, width: number, height: number, color: string | [number, number, number, number]): void {
    if (this.isDrawingTextured || this.spriteCount >= MAX_BATCH_SPRITES) {
      this.flush();
    }
    this.isDrawingTextured = false;
    
    const [r, g, b, a] = this.parseColor(color);
    
    const offset = this.spriteCount * VERTICES_PER_SPRITE * FLOATS_PER_VERTEX;
    let i = offset;
    
    // Top-left
    this.vertexData[i++] = x; this.vertexData[i++] = y;
    this.vertexData[i++] = 0; this.vertexData[i++] = 0;
    this.vertexData[i++] = r; this.vertexData[i++] = g; this.vertexData[i++] = b; this.vertexData[i++] = a;
    
    // Top-right
    this.vertexData[i++] = x + width; this.vertexData[i++] = y;
    this.vertexData[i++] = 0; this.vertexData[i++] = 0;
    this.vertexData[i++] = r; this.vertexData[i++] = g; this.vertexData[i++] = b; this.vertexData[i++] = a;
    
    // Bottom-right
    this.vertexData[i++] = x + width; this.vertexData[i++] = y + height;
    this.vertexData[i++] = 0; this.vertexData[i++] = 0;
    this.vertexData[i++] = r; this.vertexData[i++] = g; this.vertexData[i++] = b; this.vertexData[i++] = a;
    
    // Bottom-left
    this.vertexData[i++] = x; this.vertexData[i++] = y + height;
    this.vertexData[i++] = 0; this.vertexData[i++] = 0;
    this.vertexData[i++] = r; this.vertexData[i++] = g; this.vertexData[i++] = b; this.vertexData[i++] = a;
    
    this.spriteCount++;
  }

  drawImage(image: any, x: number, y: number, width?: number, height?: number): void {
    const tex = this.getOrCreateTexture(image);
    if (!this.isDrawingTextured || this.currentTexture !== tex || this.spriteCount >= MAX_BATCH_SPRITES) {
      this.flush();
      this.currentTexture = tex;
      this.isDrawingTextured = true;
    }
    
    const w = width ?? image.width;
    const h = height ?? image.height;
    
    const offset = this.spriteCount * VERTICES_PER_SPRITE * FLOATS_PER_VERTEX;
    let i = offset;
    
    const r = 1, g = 1, b = 1, a = 1; // Default tint
    
    // Top-left
    this.vertexData[i++] = x; this.vertexData[i++] = y;
    this.vertexData[i++] = 0; this.vertexData[i++] = 0;
    this.vertexData[i++] = r; this.vertexData[i++] = g; this.vertexData[i++] = b; this.vertexData[i++] = a;
    
    // Top-right
    this.vertexData[i++] = x + w; this.vertexData[i++] = y;
    this.vertexData[i++] = 1; this.vertexData[i++] = 0;
    this.vertexData[i++] = r; this.vertexData[i++] = g; this.vertexData[i++] = b; this.vertexData[i++] = a;
    
    // Bottom-right
    this.vertexData[i++] = x + w; this.vertexData[i++] = y + h;
    this.vertexData[i++] = 1; this.vertexData[i++] = 1;
    this.vertexData[i++] = r; this.vertexData[i++] = g; this.vertexData[i++] = b; this.vertexData[i++] = a;
    
    // Bottom-left
    this.vertexData[i++] = x; this.vertexData[i++] = y + h;
    this.vertexData[i++] = 0; this.vertexData[i++] = 1;
    this.vertexData[i++] = r; this.vertexData[i++] = g; this.vertexData[i++] = b; this.vertexData[i++] = a;
    
    this.spriteCount++;
  }

  drawSprite(image: any, x: number, y: number, width: number, height: number, u0: number, v0: number, u1: number, v1: number, tint?: string | [number, number, number, number]): void {
    const tex = this.getOrCreateTexture(image);
    if (!this.isDrawingTextured || this.currentTexture !== tex || this.spriteCount >= MAX_BATCH_SPRITES) {
      this.flush();
      this.currentTexture = tex;
      this.isDrawingTextured = true;
    }
    
    const offset = this.spriteCount * VERTICES_PER_SPRITE * FLOATS_PER_VERTEX;
    let i = offset;
    
    const [r, g, b, a] = tint ? this.parseColor(tint) : [1, 1, 1, 1];
    
    // Top-left
    this.vertexData[i++] = x; this.vertexData[i++] = y;
    this.vertexData[i++] = u0; this.vertexData[i++] = v0;
    this.vertexData[i++] = r; this.vertexData[i++] = g; this.vertexData[i++] = b; this.vertexData[i++] = a;
    
    // Top-right
    this.vertexData[i++] = x + width; this.vertexData[i++] = y;
    this.vertexData[i++] = u1; this.vertexData[i++] = v0;
    this.vertexData[i++] = r; this.vertexData[i++] = g; this.vertexData[i++] = b; this.vertexData[i++] = a;
    
    // Bottom-right
    this.vertexData[i++] = x + width; this.vertexData[i++] = y + height;
    this.vertexData[i++] = u1; this.vertexData[i++] = v1;
    this.vertexData[i++] = r; this.vertexData[i++] = g; this.vertexData[i++] = b; this.vertexData[i++] = a;
    
    // Bottom-left
    this.vertexData[i++] = x; this.vertexData[i++] = y + height;
    this.vertexData[i++] = u0; this.vertexData[i++] = v1;
    this.vertexData[i++] = r; this.vertexData[i++] = g; this.vertexData[i++] = b; this.vertexData[i++] = a;
    
    this.spriteCount++;
  }

  drawText(text: string, x: number, y: number, font: string = '16px monospace', color: string | [number, number, number, number] = '#ffffff'): void {
    const colorStr = typeof color === 'string' ? color : `rgba(${color[0]*255},${color[1]*255},${color[2]*255},${color[3]})`;
    const key = `${text}_${font}_${colorStr}`;
    
    let textCanvas = this.textCanvasCache.get(key);
    if (!textCanvas) {
      textCanvas = document.createElement('canvas');
      const ctx = textCanvas.getContext('2d');
      if (ctx) {
        ctx.font = font;
        const metrics = ctx.measureText(text);
        // Add padding to avoid clipping
        textCanvas.width = Math.max(1, Math.ceil(metrics.width));
        // Approximate height
        textCanvas.height = parseInt(font, 10) * 1.5 || 24; 
        
        // Re-set font after resize
        ctx.font = font;
        ctx.textBaseline = 'top';
        ctx.fillStyle = colorStr;
        ctx.fillText(text, 0, 0);
      }
      this.textCanvasCache.set(key, textCanvas);
      // To avoid unbounded memory growth, limit cache size
      if (this.textCanvasCache.size > 200) {
         const firstKey = this.textCanvasCache.keys().next().value;
         if (firstKey) this.textCanvasCache.delete(firstKey);
      }
    }
    
    // Draw the generated canvas as an image
    this.drawImage(textCanvas, x, y);
  }

  drawLine(x1: number, y1: number, x2: number, y2: number, color: string | [number, number, number, number] = [1, 1, 1, 1], thickness: number = 1): void {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.sqrt(dx * dx + dy * dy);
    if (len === 0) return;
    
    const nx = -dy / len;
    const ny = dx / len;
    
    const t2 = thickness / 2;
    
    const p1x = x1 + nx * t2;
    const p1y = y1 + ny * t2;
    const p2x = x1 - nx * t2;
    const p2y = y1 - ny * t2;
    const p3x = x2 - nx * t2;
    const p3y = y2 - ny * t2;
    const p4x = x2 + nx * t2;
    const p4y = y2 + ny * t2;

    if (this.isDrawingTextured || this.spriteCount >= MAX_BATCH_SPRITES) {
      this.flush();
    }
    this.isDrawingTextured = false;
    
    const [r, g, b, a] = this.parseColor(color);
    
    const offset = this.spriteCount * VERTICES_PER_SPRITE * FLOATS_PER_VERTEX;
    let i = offset;
    
    this.vertexData[i++] = p1x; this.vertexData[i++] = p1y;
    this.vertexData[i++] = 0; this.vertexData[i++] = 0;
    this.vertexData[i++] = r; this.vertexData[i++] = g; this.vertexData[i++] = b; this.vertexData[i++] = a;
    
    this.vertexData[i++] = p4x; this.vertexData[i++] = p4y;
    this.vertexData[i++] = 0; this.vertexData[i++] = 0;
    this.vertexData[i++] = r; this.vertexData[i++] = g; this.vertexData[i++] = b; this.vertexData[i++] = a;
    
    this.vertexData[i++] = p3x; this.vertexData[i++] = p3y;
    this.vertexData[i++] = 0; this.vertexData[i++] = 0;
    this.vertexData[i++] = r; this.vertexData[i++] = g; this.vertexData[i++] = b; this.vertexData[i++] = a;
    
    this.vertexData[i++] = p2x; this.vertexData[i++] = p2y;
    this.vertexData[i++] = 0; this.vertexData[i++] = 0;
    this.vertexData[i++] = r; this.vertexData[i++] = g; this.vertexData[i++] = b; this.vertexData[i++] = a;
    
    this.spriteCount++;
  }
  
  emitParticle(x: number, y: number, vx: number, vy: number, life: number, color: [number, number, number, number], size: number): void {
    if (this.particleRenderer) {
      this.particleRenderer.emit(x, y, vx, vy, life, color[0], color[1], color[2], color[3], size, this.time);
    }
  }

  updateTime(time: number): void {
    this.time = time;
  }

  private camZoom: number = 1;

  setCamera(x: number, y: number, zoom: number = 1): void {
    this.camX = x;
    this.camY = y;
    this.camZoom = zoom;
    
    // Recompute projection matrix with zoom
    const width = this.canvas.width;
    const height = this.canvas.height;
    mat4.ortho(this.projectionMatrix, 0, width, height, 0, -1, 1);
    if (zoom !== 1 && zoom > 0) {
      mat4.translate(this.projectionMatrix, this.projectionMatrix, [width / 2, height / 2, 0]);
      mat4.scale(this.projectionMatrix, this.projectionMatrix, [zoom, zoom, 1]);
      mat4.translate(this.projectionMatrix, this.projectionMatrix, [-width / 2, -height / 2, 0]);
    }
  }

  render(): void {
    this.flush();
    if (this.particleRenderer) {
      this.particleRenderer.render(this.projectionMatrix, this.time, this.camX, this.camY);
    }

    const gl = this.gl;
    if (this.isPostProcessEnabled && this.fbo && this.fboTexture && this.postProcessProgram && this.quadVao) {
      // 1. Unbind the framebuffer so we draw to the actual screen
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      
      // 2. Clear the actual screen
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      
      // 3. Set up viewport
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      
      // 4. Bind post-process shaders
      gl.useProgram(this.postProcessProgram);
      
      // 5. Set uniforms
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.fboTexture);
      gl.uniform1i(this.screenTextureLoc, 0);
      gl.uniform1f(this.timeLoc, this.time);
      gl.uniform1i(this.crtEnabledLoc, this.isCrtEnabled ? 1 : 0);
      
      // 6. Draw full-screen quad
      gl.bindVertexArray(this.quadVao);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.bindVertexArray(null);
    }
  }
}
