import { WebExporter } from './WebExporter';
import { World } from '../ecs/World';
import { ChunkedTilemap } from '../tilemap/ChunkedTilemap';
import JSZip from 'jszip';

export class AndroidExporter {
  static async exportApkSource(world: World, tilemap: ChunkedTilemap): Promise<Blob> {
    const htmlContent = await WebExporter.exportHtml5(world, tilemap);
    
    const zip = new JSZip();

    zip.file('package.json', JSON.stringify({
      name: "beatcru-android-game",
      version: "1.0.0",
      description: "BeatCru Engine Game Export",
      dependencies: {
        "@capacitor/core": "^5.0.0",
        "@capacitor/android": "^5.0.0"
      },
      devDependencies: {
        "@capacitor/cli": "^5.0.0"
      },
      scripts: {
        "build": "echo 'already built'",
        "sync": "cap sync android"
      }
    }, null, 2));

    zip.file('capacitor.config.json', JSON.stringify({
      appId: "com.beatcru.game",
      appName: "BeatCru Game",
      webDir: "www",
      bundledWebRuntime: false
    }, null, 2));

    zip.folder('www')?.file('index.html', htmlContent);

    zip.file('README.md', `# BeatCru Android Export
To run this game on Android:
1. Ensure Node.js and Android Studio are installed.
2. Run \`npm install\`
3. Run \`npx cap add android\` (if not already added)
4. Run \`npx cap run android\` or open the \`android/\` folder in Android Studio.
`);

    return await zip.generateAsync({ type: 'blob' });
  }
}
