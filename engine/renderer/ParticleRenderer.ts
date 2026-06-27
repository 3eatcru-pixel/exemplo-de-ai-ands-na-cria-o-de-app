import { mat4 } from 'gl-matrix';

const VERTEX_SHADER_SOURCE = `#version 300 es
layout(location = 0) in vec2 a_startPos;
layout(location = 1) in vec2 a_velocity;
layout(location = 2) in float a_birthTime;
layout(location = 3) in float a_life;
layout(location = 4) in vec4 a_color;
layout(location = 5) in float a_size;

uniform mat4 u_projectionMatrix;
uniform float u_time;
uniform vec2 u_camOffset;

out vec4 v_color;

void main() {
    float age = u_time - a_birthTime;
    
    if (age < 0.0 || age > a_life) {
        // Discard by placing outside NDC
        gl_Position = vec4(-2.0, -2.0, 0.0, 1.0);
        v_color = vec4(0.0);
        gl_PointSize = 0.0;
        return;
    }
    
    vec2 currentPos = a_startPos + a_velocity * age;
    // Add a simple gravity effect (optional)
    currentPos.y += 98.0 * age * age;
    
    vec2 screenPos = currentPos - u_camOffset;
    gl_Position = u_projectionMatrix * vec4(screenPos, 0.0, 1.0);
    gl_PointSize = a_size;
    
    float alpha = 1.0 - (age / a_life);
    v_color = a_color * vec4(1.0, 1.0, 1.0, alpha);
}
`;

const FRAGMENT_SHADER_SOURCE = `#version 300 es
precision mediump float;

in vec4 v_color;
out vec4 outColor;

void main() {
    // Simple circular particle
    vec2 pt = gl_PointCoord - vec2(0.5);
    if (dot(pt, pt) > 0.25) discard;
    
    outColor = v_color;
}
`;

const MAX_PARTICLES = 10000;
const FLOATS_PER_PARTICLE = 10; // x, y, vx, vy, birthTime, life, r, g, b, a, size (wait, that's 11. Let's list them: x, y, vx, vy, birth, life, r, g, b, a, size = 11 floats)

export class ParticleRenderer {
  private gl: WebGL2RenderingContext;
  private program: WebGLProgram | null = null;
  private vao: WebGLVertexArrayObject | null = null;
  private vbo: WebGLBuffer | null = null;
  
  private particleData: Float32Array;
  private particleCount: number = 0;
  private writeIndex: number = 0; // Circular buffer for emitting
  
  private projectionLoc: WebGLUniformLocation | null = null;
  private timeLoc: WebGLUniformLocation | null = null;
  private camOffsetLoc: WebGLUniformLocation | null = null;

  constructor(gl: WebGL2RenderingContext) {
    this.gl = gl;
    this.particleData = new Float32Array(MAX_PARTICLES * 11);
  }

  private createShader(type: number, source: string): WebGLShader {
    const gl = this.gl;
    const shader = gl.createShader(type);
    if (!shader) throw new Error("Could not create shader");
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader)!);
    }
    return shader;
  }

  init(): void {
    const gl = this.gl;
    const vs = this.createShader(gl.VERTEX_SHADER, VERTEX_SHADER_SOURCE);
    const fs = this.createShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SOURCE);

    this.program = gl.createProgram();
    if (!this.program) throw new Error("Program creation failed");
    
    gl.attachShader(this.program, vs);
    gl.attachShader(this.program, fs);
    gl.linkProgram(this.program);

    this.projectionLoc = gl.getUniformLocation(this.program, "u_projectionMatrix");
    this.timeLoc = gl.getUniformLocation(this.program, "u_time");
    this.camOffsetLoc = gl.getUniformLocation(this.program, "u_camOffset");

    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    
    this.vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.particleData.byteLength, gl.DYNAMIC_DRAW);

    const stride = 11 * 4;
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, stride, 0); // startPos
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, stride, 8); // velocity
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, stride, 16); // birthTime
    gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 1, gl.FLOAT, false, stride, 20); // life
    gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 4, gl.FLOAT, false, stride, 24); // color
    gl.enableVertexAttribArray(5); gl.vertexAttribPointer(5, 1, gl.FLOAT, false, stride, 40); // size

    gl.bindVertexArray(null);
  }

  emit(x: number, y: number, vx: number, vy: number, life: number, r: number, g: number, b: number, a: number, size: number, currentTime: number) {
    const offset = this.writeIndex * 11;
    this.particleData[offset + 0] = x;
    this.particleData[offset + 1] = y;
    this.particleData[offset + 2] = vx;
    this.particleData[offset + 3] = vy;
    this.particleData[offset + 4] = currentTime;
    this.particleData[offset + 5] = life;
    this.particleData[offset + 6] = r;
    this.particleData[offset + 7] = g;
    this.particleData[offset + 8] = b;
    this.particleData[offset + 9] = a;
    this.particleData[offset + 10] = size;
    
    this.writeIndex = (this.writeIndex + 1) % MAX_PARTICLES;
    if (this.particleCount < MAX_PARTICLES) this.particleCount++;
  }

  render(projectionMatrix: mat4, currentTime: number, camX: number, camY: number) {
    if (this.particleCount === 0) return;
    
    const gl = this.gl;
    gl.useProgram(this.program);
    gl.bindVertexArray(this.vao);
    
    gl.uniformMatrix4fv(this.projectionLoc, false, projectionMatrix);
    gl.uniform1f(this.timeLoc, currentTime);
    gl.uniform2f(this.camOffsetLoc, camX, camY);
    
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    // In a real app we'd only upload the dirty parts or use a ring buffer approach.
    // For simplicity, we upload the whole buffer
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.particleData);
    
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE); // Additive blending for particles
    
    gl.drawArrays(gl.POINTS, 0, this.particleCount);
    
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); // Restore normal blend
    gl.bindVertexArray(null);
  }
}
