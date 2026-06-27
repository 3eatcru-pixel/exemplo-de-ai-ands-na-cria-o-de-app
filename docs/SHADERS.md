# PROGRAMAÇÃO DE SHADERS (WebGL2)

A renderização acelerada por GPU da **BeatCru Engine** baseia-se em shaders customizados em conformidade com as especificações da linguagem **GLSL ES 3.00** do WebGL2. Esses shaders garantem a união eficiente de lotes de desenho de sprites estáticos e dinâmicos em um único passo de rasterização.

## 1. Vertex Shader (Sombreador de Vértices)

O Vertex Shader é responsável por converter as coordenadas lógicas bidimensionais dos vértices das entidades em coordenadas normalizadas de dispositivo (**NDC - Normalized Device Coordinates**) aplicando a matriz de projeção ortográfica configurada com base no zoom e scroll da Câmera:

```glsl
#version 300 es
layout(location = 0) in vec2 a_position;   // Posição física (x, y)
layout(location = 1) in vec2 a_texCoord;   // Coordenadas UV da textura (u, v)
layout(location = 2) in vec4 a_color;      // Cor com canal alpha (r, g, b, a)

uniform mat4 u_projectionMatrix;            // Matriz ortográfica de projeção

out vec2 v_texCoord;
out vec4 v_color;

void main() {
    // Projeta as coordenadas no espaço 3D homogêneo
    gl_Position = u_projectionMatrix * vec4(a_position, 0.0, 1.0);
    v_texCoord = a_texCoord;
    v_color = a_color;
}
```

---

## 2. Fragment Shader (Sombreador de Fragmentos / Pixels)

O Fragment Shader calcula a cor final de cada pixel a ser desenhado na tela, possuindo suporte nativo a colorização de silhuetas e controle dinâmico de amostras de textura:

```glsl
#version 300 es
precision mediump float;

in vec2 v_texCoord;
in vec4 v_color;

uniform sampler2D u_texture;  // Unidade de amostragem de textura 2D
uniform bool u_useTexture;     // Flag de controle: Usa textura ou cor plana?

out vec4 outColor;

void main() {
    if (u_useTexture) {
        // Amostra a textura na coordenada UV e multiplica pela cor do vértice (Modulate)
        vec4 texColor = texture(u_texture, v_texCoord);
        outColor = texColor * v_color;
    } else {
        // Desenha utilizando cor plana (útil para debuggers de colisores e polígonos)
        outColor = v_color;
    }
}
```

---

## Estrutura de Atributos Intercalados (Interleaved Vertex Data)

Para evitar múltiplos binds de buffer que degradam o desempenho da GPU, a BeatCru agrupa todos os atributos geométricos em um único buffer sequencial conhecido como **Interleaved Array**:

- **Stride (Passo):** $8$ floats por vértice ($32$ bytes no total).
- **Atributos:**
  - **`a_position`:** 2 floats (`x`, `y`) no deslocamento $0$.
  - **`a_texCoord`:** 2 floats (`u`, `v`) no deslocamento $8$ bytes.
  - **`a_color`:** 4 floats (`r`, `g`, `b`, `a`) no deslocamento $16$ bytes.

---

## Mistura de Cores (Blending)

Para suportar spritesheets transparentes do formato PNG, o contexto WebGL é configurado com transparência Alpha padrão baseada no fator de mistura:

```typescript
gl.enable(gl.BLEND);
gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
```

Isso garante que as cores de fundo vazadas por canais transparentes dos Sprites de 16-bits apareçam corretas de forma transparente nas sobreposições dinâmicas de cenário.
