import { ProjectExporter } from './ProjectExporter';
import { World } from '../ecs/World';
import { ChunkedTilemap } from '../tilemap/ChunkedTilemap';

export class WebExporter {
  static async exportHtml5(world: World, tilemap: ChunkedTilemap): Promise<string> {
    const projectJson = ProjectExporter.exportWorld(world, tilemap);
    
    // We create a minimal standalone HTML file.
    // In a real scenario, we'd bundle the TS engine to JS. 
    // Here we'll just inject a placeholder script that shows the JSON, 
    // or ideally fetch a pre-built engine bundle if we had one.
    // Since we don't have a pre-built bundle accessible at runtime in the browser easily,
    // we will generate an HTML file that has the JSON and a message.

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>BeatCru Engine Game</title>
  <style>
    body { margin: 0; background: #0A0A0C; color: white; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; font-family: sans-serif; }
    canvas { background: #111; box-shadow: 0 4px 6px rgba(0,0,0,0.3); image-rendering: pixelated; }
  </style>
</head>
<body>
  <h2>BeatCru HTML5 Export</h2>
  <canvas id="gameCanvas" width="640" height="360"></canvas>
  <script type="application/json" id="projectData">
${projectJson}
  </script>
  <script>
    // In a full implementation, the BeatCruEngine JS bundle would be injected here.
    console.log("Project Data Loaded!");
    const data = JSON.parse(document.getElementById('projectData').textContent);
    console.log(data);
    
    const ctx = document.getElementById('gameCanvas').getContext('2d');
    ctx.fillStyle = '#111';
    ctx.fillRect(0, 0, 640, 360);
    ctx.fillStyle = '#4ade80';
    ctx.font = '16px monospace';
    ctx.fillText('Engine Bundle Not Embedded (WIP)', 180, 180);
  </script>
</body>
</html>`;

    return html;
  }
}
