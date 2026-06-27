import { ChangeDetectionStrategy, Component, model, input, output, ChangeDetectorRef, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import { AssetManager } from "@engine/assets/AssetManager";
import { AudioEngine } from "@engine/audio/AudioEngine";

@Component({
  selector: "app-module-sidebar",
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside class="w-64 border-r border-zinc-800 flex flex-col bg-[#121215] shrink-0 h-full">
      <div class="p-3 border-b border-zinc-800 flex justify-between items-center">
        <h3 class="text-xs font-bold text-zinc-300">MODULES</h3>
      </div>
      <div class="flex-1 p-2 space-y-1 text-xs overflow-y-auto">
        <button
          (click)="currentModule.set('Scene')"
          [class.node-active]="currentModule() === 'Scene'"
          [class.opacity-60]="currentModule() !== 'Scene'"
          class="w-full flex items-center gap-2 p-1.5 rounded hover:bg-[#27272A]/50 hover:opacity-100 transition-colors text-left font-medium"
        >
          <span class="material-icons text-[14px]">view_in_ar</span>
          Scene
        </button>

        <button
          (click)="currentModule.set('Tilemap')"
          [class.node-active]="currentModule() === 'Tilemap'"
          [class.opacity-60]="currentModule() !== 'Tilemap'"
          class="w-full flex items-center gap-2 p-1.5 rounded hover:bg-[#27272A]/50 hover:opacity-100 transition-colors text-left font-medium"
        >
          <span class="material-icons text-[14px]">grid_on</span>
          Tilemap
        </button>

        <button
          (click)="currentModule.set('Sprite')"
          [class.node-active]="currentModule() === 'Sprite'"
          [class.opacity-60]="currentModule() !== 'Sprite'"
          class="w-full flex items-center gap-2 p-1.5 rounded hover:bg-[#27272A]/50 hover:opacity-100 transition-colors text-left font-medium"
        >
          <span class="material-icons text-[14px]">image</span>
          Sprite
        </button>

        <button
          (click)="currentModule.set('Animation')"
          [class.node-active]="currentModule() === 'Animation'"
          [class.opacity-60]="currentModule() !== 'Animation'"
          class="w-full flex items-center gap-2 p-1.5 rounded hover:bg-[#27272A]/50 hover:opacity-100 transition-colors text-left font-medium"
        >
          <span class="material-icons text-[14px]">animation</span>
          Animation
        </button>

        <button
          (click)="currentModule.set('Physics')"
          [class.node-active]="currentModule() === 'Physics'"
          [class.opacity-60]="currentModule() !== 'Physics'"
          class="w-full flex items-center gap-2 p-1.5 rounded hover:bg-[#27272A]/50 hover:opacity-100 transition-colors text-left font-medium"
        >
          <span class="material-icons text-[14px]">science</span>
          Physics
        </button>

        <button
          (click)="currentModule.set('Audio')"
          [class.node-active]="currentModule() === 'Audio'"
          [class.opacity-60]="currentModule() !== 'Audio'"
          class="w-full flex items-center gap-2 p-1.5 rounded hover:bg-[#27272A]/50 hover:opacity-100 transition-colors text-left font-medium"
        >
          <span class="material-icons text-[14px]">volume_up</span>
          Audio
        </button>

        <button
          (click)="currentModule.set('Assets')"
          [class.node-active]="currentModule() === 'Assets'"
          [class.opacity-60]="currentModule() !== 'Assets'"
          class="w-full flex items-center gap-2 p-1.5 rounded hover:bg-[#27272A]/50 hover:opacity-100 transition-colors text-left font-medium"
        >
          <span class="material-icons text-[14px]">folder</span>
          Assets
        </button>

        <button
          (click)="currentModule.set('Export')"
          [class.node-active]="currentModule() === 'Export'"
          [class.opacity-60]="currentModule() !== 'Export'"
          class="w-full flex items-center gap-2 p-1.5 rounded hover:bg-[#27272A]/50 hover:opacity-100 transition-colors text-left font-medium"
        >
          <span class="material-icons text-[14px]">file_download</span>
          Export
        </button>

        <div class="label-caps mt-6 ml-1.5">Properties</div>
        @if (currentModule() === "Scene") {
          <div class="ml-1.5 mr-1.5 mt-2 space-y-1">
            <div class="flex justify-between items-center mb-2">
              <span class="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Scene Hierarchy</span>
              <button class="text-zinc-500 hover:text-zinc-300">+</button>
            </div>
            @for (entity of entitiesList(); track entity.id) {
              <button
                class="w-full flex items-center gap-2 p-1.5 rounded transition-colors text-left"
                [class.node-active]="selectedEntityId() === entity.id"
                [class.opacity-80]="selectedEntityId() !== entity.id"
                [class.hover_bg-white_5]="selectedEntityId() !== entity.id"
                (click)="selectedEntityId.set(entity.id)"
              >
                <span class="material-icons text-[12px] opacity-70">
                  {{ entity.name === 'MainCamera' ? 'videocam' : 'extension' }}
                </span>
                {{ entity.name }}
              </button>
            }
          </div>
        } @else if (currentModule() === "Tilemap") {
          <div class="ml-1.5 mr-1.5 mt-2">
            <div class="text-[10px] text-zinc-500 mb-1">Selected Tile</div>
            <div class="flex flex-wrap gap-1">
              @for (tile of [0, 1, 2, 3, 4, 5, 6, 7]; track tile) {
                <button
                  class="w-8 h-8 rounded border transition-colors flex items-center justify-center text-xs font-mono bg-[#18181B]"
                  [class.border-indigo-500]="selectedTile() === tile"
                  [class.text-indigo-400]="selectedTile() === tile"
                  [class.border-[#27272A]]="selectedTile() !== tile"
                  [class.hover_border-zinc-500]="selectedTile() !== tile"
                  (click)="selectedTile.set(tile)"
                >
                  {{ tile }}
                </button>
              }
            </div>

            <div class="text-[10px] text-zinc-500 mt-4 mb-1">Target Layer</div>
            <div class="flex gap-1 bg-[#18181B] p-0.5 rounded border border-[#27272A]">
              <button
                (click)="activeLayer.set('background')"
                [class.bg-zinc-800]="activeLayer() === 'background'"
                [class.text-indigo-400]="activeLayer() === 'background'"
                class="flex-1 py-1 text-[10px] font-bold rounded hover:text-white transition-colors cursor-pointer"
              >
                BG
              </button>
              <button
                (click)="activeLayer.set('main')"
                [class.bg-zinc-800]="activeLayer() === 'main'"
                [class.text-indigo-400]="activeLayer() === 'main'"
                class="flex-1 py-1 text-[10px] font-bold rounded hover:text-white transition-colors cursor-pointer"
              >
                MAIN
              </button>
              <button
                (click)="activeLayer.set('foreground')"
                [class.bg-zinc-800]="activeLayer() === 'foreground'"
                [class.text-indigo-400]="activeLayer() === 'foreground'"
                class="flex-1 py-1 text-[10px] font-bold rounded hover:text-white transition-colors cursor-pointer"
              >
                FG
              </button>
            </div>

            <div class="text-[10px] text-zinc-500 mt-4 mb-1">Tools</div>
            <div class="flex gap-1">
              <button
                (click)="tool.set('draw')"
                [class.bg-indigo-600_20]="tool() === 'draw'"
                [class.text-indigo-400]="tool() === 'draw'"
                [class.border-indigo-500_50]="tool() === 'draw'"
                class="flex-1 py-1.5 rounded bg-[#18181B] hover:bg-[#27272A] text-xs border border-[#27272A] transition-colors"
              >
                Draw
              </button>
              <button
                (click)="tool.set('erase')"
                [class.bg-red-500_20]="tool() === 'erase'"
                [class.text-red-400]="tool() === 'erase'"
                [class.border-red-500_50]="tool() === 'erase'"
                class="flex-1 py-1.5 rounded bg-[#18181B] hover:bg-[#27272A] text-xs border border-[#27272A] transition-colors"
              >
                Erase
              </button>
            </div>

            <!-- Autotile Option Block -->
            <div class="mt-4 p-2 bg-[#18181B] border border-zinc-800/80 rounded-lg space-y-1.5">
              <label class="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  [checked]="isAutotileEnabled()" 
                  (change)="isAutotileEnabled.set($any($event.target).checked)" 
                  class="rounded border-zinc-700 bg-[#0A0A0C] text-indigo-500 cursor-pointer"
                >
                <span class="text-[11px] text-zinc-300 font-semibold select-none">Smart Autotile (16x)</span>
              </label>
              <p class="text-[10px] text-zinc-500 leading-normal select-none">
                Paints terrains with dynamic, intelligent auto-calculating border edges.
              </p>
            </div>
          </div>
        } @else if (currentModule() === "Sprite") {
          <div class="ml-1.5 mr-1.5 mt-2 space-y-4">
            <div class="space-y-1">
              <div class="text-[10px] text-zinc-500">Sprite Source</div>
              <button class="w-full text-left px-2 py-1.5 bg-[#18181B] border border-zinc-800 rounded text-xs text-zinc-300 flex items-center justify-between hover:border-zinc-700">
                <span>Select Image...</span>
                <span class="material-icons text-[14px]">file_upload</span>
              </button>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div class="space-y-1">
                <div class="text-[10px] text-zinc-500">Frame Width</div>
                <input type="number" value="16" class="input-dark w-full">
              </div>
              <div class="space-y-1">
                <div class="text-[10px] text-zinc-500">Frame Height</div>
                <input type="number" value="16" class="input-dark w-full">
              </div>
            </div>
            <div class="space-y-1">
              <div class="text-[10px] text-zinc-500">Pivot</div>
              <select class="input-dark w-full appearance-none">
                <option>Center</option>
                <option>Top Left</option>
                <option>Bottom Center</option>
              </select>
            </div>
          </div>
        } @else if (currentModule() === "Animation") {
          <div class="ml-1.5 mr-1.5 mt-2 space-y-4">
            <div class="space-y-1">
              <div class="text-[10px] text-zinc-500">Animation Clip</div>
              <select class="input-dark w-full appearance-none">
                <option>Player_Walk</option>
                <option>Player_Idle</option>
                <option>Player_Jump</option>
              </select>
            </div>
            <div class="space-y-1">
              <div class="text-[10px] text-zinc-500">Frames (Indices)</div>
              <input type="text" value="0, 1, 2, 3" class="input-dark w-full">
            </div>
            <div class="space-y-1">
              <div class="text-[10px] text-zinc-500">FPS</div>
              <input type="number" value="12" class="input-dark w-full">
            </div>
            <label class="flex items-center gap-2 cursor-pointer mt-2">
              <input type="checkbox" checked class="rounded border-zinc-700 bg-[#18181B] text-indigo-500">
              <span class="text-xs text-zinc-400">Loop Animation</span>
            </label>
          </div>
        } @else if (currentModule() === "Physics") {
          <div class="ml-1.5 mr-1.5 mt-2 space-y-4">
            <div class="space-y-1">
              <div class="text-[10px] text-zinc-500">Global Gravity</div>
              <input type="text" value="9.8" class="input-dark w-full">
            </div>
            <div class="space-y-1">
              <div class="text-[10px] text-zinc-500">Physics Step (ms)</div>
              <input type="number" value="16" class="input-dark w-full">
            </div>
            <label class="flex items-center gap-2 cursor-pointer mt-2">
              <input type="checkbox" checked class="rounded border-zinc-700 bg-[#18181B] text-indigo-500">
              <span class="text-xs text-zinc-400">Show Debug Colliders</span>
            </label>
          </div>
        } @else if (currentModule() === "Audio") {
          <div class="ml-1.5 mr-1.5 mt-2 space-y-4">
            <div class="space-y-1">
              <div class="text-[10px] text-zinc-500">Master Volume</div>
              <input type="range" class="w-full accent-indigo-500">
            </div>
            <div class="space-y-1 mt-4">
              <div class="text-[10px] text-zinc-500">Audio Channels</div>
              <div class="flex items-center justify-between text-xs text-zinc-400 py-1">
                <span>Music</span>
                <span>75%</span>
              </div>
              <div class="flex items-center justify-between text-xs text-zinc-400 py-1">
                <span>SFX</span>
                <span>100%</span>
              </div>
              <div class="flex items-center justify-between text-xs text-zinc-400 py-1">
                <span>UI</span>
                <span>50%</span>
              </div>
            </div>
          </div>
        } @else if (currentModule() === "Export") {
          <div class="ml-1.5 mr-1.5 mt-2 space-y-4">
            <div class="space-y-1">
              <div class="text-[10px] text-zinc-500">Target Platform</div>
              <select class="input-dark w-full appearance-none">
                <option>Web (HTML5)</option>
                <option>Windows</option>
                <option>Linux</option>
                <option>macOS</option>
                <option>Android</option>
                <option>iOS</option>
              </select>
            </div>
            <div class="space-y-1">
              <div class="text-[10px] text-zinc-500">Build Type</div>
              <select class="input-dark w-full appearance-none">
                <option>Release</option>
                <option>Debug</option>
              </select>
            </div>
            <button (click)="onExport()" class="w-full mt-4 bg-zinc-700 hover:bg-zinc-600 text-white font-medium py-2 rounded text-xs transition-colors shadow-sm">
              Export JSON
            </button>
            <button (click)="onExportWeb()" class="w-full mt-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2 rounded text-xs transition-colors shadow-sm">
              Export Web (HTML5)
            </button>
            <div class="mt-2 text-center text-zinc-500 text-[10px]">OR</div>
            <label class="w-full mt-2 bg-[#27272A] hover:bg-[#3F3F46] text-zinc-300 font-medium py-2 rounded text-xs transition-colors shadow-sm cursor-pointer block text-center border border-zinc-700">
              Import JSON
              <input type="file" accept=".json" (change)="onImport($event)" class="hidden">
            </label>
          </div>
        } @else if (currentModule() === "Assets") {
          <div class="ml-1.5 mr-1.5 mt-2 space-y-4">
            <div class="space-y-2">
              <div class="text-[10px] text-zinc-500 font-bold uppercase tracking-wider mb-2">Assets Explorer</div>
              
              <!-- Section: Images/Textures -->
              <div class="space-y-1">
                <div class="text-[10px] text-indigo-400 font-medium">Textures / Images</div>
                <div class="bg-[#18181B] rounded border border-zinc-800 p-2 space-y-1 max-h-32 overflow-y-auto">
                  @for (img of texturesList; track img.key) {
                    <div class="flex items-center justify-between text-[11px] text-zinc-300 py-1 border-b border-zinc-800 last:border-0">
                      <div class="flex items-center gap-1.5 truncate">
                        <span class="material-icons text-[12px] text-zinc-500">image</span>
                        <span class="truncate" [title]="img.key">{{ img.key }}</span>
                      </div>
                      <span class="text-[9px] text-zinc-500 font-mono">{{ img.width }}x{{ img.height }}</span>
                    </div>
                  } @empty {
                    <div class="text-[10px] text-zinc-600 italic text-center py-2">No textures loaded</div>
                  }
                </div>
                <!-- Upload image button -->
                <label class="w-full flex items-center justify-center gap-1 bg-[#1E1E24] hover:bg-[#27272A] text-zinc-300 font-medium py-1.5 rounded text-[11px] border border-zinc-800 cursor-pointer transition-colors mt-1">
                  <span class="material-icons text-[12px]">add_photo_alternate</span>
                  Add Texture...
                  <input type="file" accept="image/*" (change)="onUploadTexture($event)" class="hidden">
                </label>
              </div>

              <!-- Section: Audio Clips -->
              <div class="space-y-1 mt-3">
                <div class="text-[10px] text-emerald-400 font-medium">Audio Clips</div>
                <div class="bg-[#18181B] rounded border border-zinc-800 p-2 space-y-1 max-h-32 overflow-y-auto">
                  @for (aud of audioList; track aud.key) {
                    <div class="flex items-center justify-between text-[11px] text-zinc-300 py-1 border-b border-zinc-800 last:border-0">
                      <div class="flex items-center gap-1.5 truncate">
                        <span class="material-icons text-[12px] text-zinc-500">volume_up</span>
                        <span class="truncate" [title]="aud.key">{{ aud.key }}</span>
                      </div>
                      <button (click)="onPlayAudioPreview(aud.key)" class="text-zinc-500 hover:text-emerald-400 p-0.5 transition-colors cursor-pointer">
                        <span class="material-icons text-[12px]">play_arrow</span>
                      </button>
                    </div>
                  } @empty {
                    <div class="text-[10px] text-zinc-600 italic text-center py-2">No audio loaded</div>
                  }
                </div>
                <!-- Upload audio button -->
                <label class="w-full flex items-center justify-center gap-1 bg-[#1E1E24] hover:bg-[#27272A] text-zinc-300 font-medium py-1.5 rounded text-[11px] border border-zinc-800 cursor-pointer transition-colors mt-1">
                  <span class="material-icons text-[12px]">library_music</span>
                  Add Audio...
                  <input type="file" accept="audio/*" (change)="onUploadAudio($event)" class="hidden">
                </label>
              </div>

            </div>
          </div>
        } @else {
          <div class="text-[10px] text-zinc-600 italic text-center py-4">
            Nothing selected
          </div>
        }
      </div>
    </aside>
  `
})
export class ModuleSidebarComponent {
  private cdr = inject(ChangeDetectorRef);

  currentModule = model<"Scene" | "Tilemap" | "Sprite" | "Animation" | "Physics" | "Audio" | "Assets" | "Export">("Tilemap");
  selectedTile = model<number>(1);
  tool = model<"draw" | "erase">("draw");
  selectedEntityId = model<number | null>(null);
  isAutotileEnabled = model<boolean>(false);
  activeLayer = model<"background" | "main" | "foreground">("main");
  
  entitiesList = input<{id: number, name: string}[]>([]);
  
  exportProject = output<void>();
  exportWebProject = output<void>();
  importProject = output<Event>();

  onExport() {
    this.exportProject.emit();
  }

  onExportWeb() {
    this.exportWebProject.emit();
  }

  onImport(event: Event) {
    this.importProject.emit(event);
  }

  get texturesList() {
    return AssetManager.getInstance().getLoadedTextures();
  }

  get audioList() {
    return AssetManager.getInstance().getLoadedAudio();
  }

  onUploadTexture(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        const img = new Image();
        img.onload = () => {
          const key = file.name.replace(/\.[^/.]+$/, "");
          AssetManager.getInstance().addTexture(key, img);
          this.cdr.markForCheck();
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    }
  }

  onUploadAudio(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const reader = new FileReader();
      reader.onload = async (e) => {
        const arrayBuffer = e.target?.result as ArrayBuffer;
        try {
          const context = AudioEngine.getInstance().getContext();
          const audioBuffer = await context.decodeAudioData(arrayBuffer);
          const key = file.name.replace(/\.[^/.]+$/, "");
          AssetManager.getInstance().addAudio(key, audioBuffer);
          this.cdr.markForCheck();
        } catch (error) {
          console.error("Failed to decode audio file", error);
        }
      };
      reader.readAsArrayBuffer(file);
    }
  }

  onPlayAudioPreview(key: string) {
    const buffer = AssetManager.getInstance().getAudio(key);
    if (buffer) {
      AudioEngine.getInstance().playSfx(buffer, 1.0, 1.0);
    }
  }
}
