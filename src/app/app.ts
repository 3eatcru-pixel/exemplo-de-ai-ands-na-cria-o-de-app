import {
  ChangeDetectionStrategy,
  Component,
  signal,
  ElementRef,
  ViewChild,
  AfterViewInit,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { EventBus } from "@engine/core";
import { BeatCruEngine } from "@engine/BeatCruEngine";
import { ProjectExporter } from "@engine/utils/ProjectExporter";
import { ProjectImporter } from "@engine/utils/ProjectImporter";
import { CommandHistory } from "@engine/editor/CommandHistory";
import { TileBatchCommand } from "@engine/editor/Commands";
import { AutotileSystem } from "@engine/tilemap";
import { InspectorPanelComponent } from "./panels/inspector-panel.component";
import { ModuleSidebarComponent } from "./panels/module-sidebar.component";

import { ToolbarComponent } from "./panels/toolbar.component";
import { BottomPanelComponent } from "./panels/bottom-panel.component";

import { WebExporter } from "@engine/utils/WebExporter";
import { AndroidExporter } from "@engine/utils/AndroidExporter";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [CommonModule, InspectorPanelComponent, ModuleSidebarComponent, ToolbarComponent, BottomPanelComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="flex h-screen w-full flex-col bg-[#0F0F11] text-[#A1A1AA] font-sans selection:bg-indigo-500/30 overflow-hidden"
    >
      <app-toolbar [(isPlaying)]="isPlaying" (isPlayingChange)="onPlayStateChange($event)"></app-toolbar>

      <main class="flex-1 flex overflow-hidden">
        <!-- Sidebar / Tool Panel -->
        <app-module-sidebar 
          [(currentModule)]="currentModule"
          [(selectedTile)]="selectedTile"
          [(tool)]="tool"
          [(selectedEntityId)]="selectedEntityId"
          [(isAutotileEnabled)]="isAutotileEnabled"
          [(activeLayer)]="activeLayer"
          [entitiesList]="entitiesList()"
          (exportProject)="exportData()"
          (exportWebProject)="exportWebData()"
          (importProject)="importData($event)">
        </app-module-sidebar>

        <!-- Main Editor View -->
        <div
          class="flex-1 bg-[#0A0A0C] relative flex items-center justify-center grid-bg overflow-hidden"
          #viewportContainer
        >
          <!-- Top Overlay Stats -->
          <div class="absolute top-4 left-4 flex gap-2 z-20 pointer-events-none" [class.hidden]="currentModule() === 'Sprite' || currentModule() === 'Animation'">
            <div class="bg-zinc-800/80 px-2 py-1 rounded text-[10px] text-zinc-400 backdrop-blur-sm">FPS: {{ fps() }}</div>
            <div class="bg-zinc-800/80 px-2 py-1 rounded text-[10px] text-zinc-400 backdrop-blur-sm">Entities: {{ entityCount() }}</div>
            @if (mouseGridX() >= 0) {
              <div class="bg-zinc-800/80 px-2 py-1 rounded text-[10px] text-zinc-400 backdrop-blur-sm">Pos: {{ mouseGridX() }}, {{ mouseGridY() }}</div>
            }
          </div>

          <div
            class="relative shadow-2xl ring-1 ring-zinc-800 z-10"
            [style.cursor]="currentModule() === 'Tilemap' ? 'crosshair' : 'default'"
            [class.hidden]="currentModule() === 'Sprite' || currentModule() === 'Animation'"
          >
            <canvas
              #gameCanvas
              class="block bg-[#0A0A0C]"
              width="640"
              height="360"
              (mousedown)="onMouseDown($event)"
              (mousemove)="onMouseMove($event)"
              (mouseup)="onMouseUp()"
              (mouseleave)="onMouseUp()"
              (contextmenu)="$event.preventDefault()"
              style="image-rendering: pixelated; width: 640px; height: 360px;"
            >
            </canvas>
          </div>

          <!-- Sprite Editor Viewport -->
          @if (currentModule() === 'Sprite') {
            <div class="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#0C0C0E] p-6 text-zinc-300">
              <div class="max-w-md w-full bg-[#121215] border border-zinc-800 rounded-xl p-5 shadow-xl space-y-4">
                <div class="flex items-center justify-between pb-3 border-b border-zinc-800/60">
                  <div class="flex items-center gap-2">
                    <span class="material-icons text-indigo-400">image</span>
                    <h2 class="text-sm font-bold text-white uppercase tracking-wider">Sprite Editor Workstation</h2>
                  </div>
                  <span class="bg-indigo-500/10 text-indigo-400 text-[10px] font-mono px-2 py-0.5 rounded-full">ACTIVE</span>
                </div>
                
                <div class="flex flex-col items-center justify-center bg-[#0A0A0C] border border-dashed border-zinc-800 rounded-lg p-6 min-h-[160px] relative overflow-hidden">
                  <div class="flex flex-col items-center space-y-2">
                    <div class="w-16 h-16 border border-indigo-500/30 rounded flex items-center justify-center bg-indigo-500/5 select-none relative">
                      <span class="material-icons text-3xl text-indigo-400 animate-pulse">filter_b_and_w</span>
                      <div class="absolute inset-0 border border-white/5 grid grid-cols-4 grid-rows-4">
                        @for (i of [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16]; track i) {
                          <div class="border-[0.5px] border-zinc-800/40"></div>
                        }
                      </div>
                    </div>
                    <span class="text-xs text-zinc-400 font-medium font-mono">demo_player</span>
                    <span class="text-[10px] text-zinc-600">64 x 16 pixels | 4 Frames</span>
                  </div>
                </div>

                <div class="grid grid-cols-2 gap-3 text-xs">
                  <div class="p-2.5 bg-[#18181B] border border-zinc-800/80 rounded-lg">
                    <span class="text-zinc-500 block text-[10px] font-bold uppercase tracking-wider mb-1">Grid Configuration</span>
                    <div class="text-white font-mono font-medium">16 x 16 slice</div>
                  </div>
                  <div class="p-2.5 bg-[#18181B] border border-zinc-800/80 rounded-lg">
                    <span class="text-zinc-500 block text-[10px] font-bold uppercase tracking-wider mb-1">Pivot Center</span>
                    <div class="text-white font-mono font-medium">Center</div>
                  </div>
                </div>

                <div class="text-center text-[10px] text-zinc-500 italic">
                  Textures can be added, sliced, and assigned to entities under the Assets sidebar.
                </div>
              </div>
            </div>
          }

          <!-- Animation Clip Editor Viewport -->
          @if (currentModule() === 'Animation') {
            <div class="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#0C0C0E] p-6 text-zinc-300">
              <div class="max-w-md w-full bg-[#121215] border border-zinc-800 rounded-xl p-5 shadow-xl space-y-4">
                <div class="flex items-center justify-between pb-3 border-b border-zinc-800/60">
                  <div class="flex items-center gap-2">
                    <span class="material-icons text-emerald-400">animation</span>
                    <h2 class="text-sm font-bold text-white uppercase tracking-wider">Animation Studio</h2>
                  </div>
                  <span class="bg-emerald-500/10 text-emerald-400 text-[10px] font-mono px-2 py-0.5 rounded-full">PREVIEW</span>
                </div>

                <!-- Animated character preview block -->
                <div class="flex flex-col items-center justify-center bg-[#0A0A0C] border border-dashed border-zinc-800 rounded-lg py-8 px-6 min-h-[160px] relative">
                  <div class="w-12 h-12 flex items-center justify-center bg-[#18181B] border border-zinc-800 rounded-lg relative overflow-hidden mb-3">
                    <div class="w-6 h-6 bg-indigo-500/80 rounded-md animate-bounce"></div>
                  </div>
                  <div class="text-xs text-zinc-300 font-bold font-mono">Player_Walk</div>
                  <div class="text-[10px] text-zinc-500 mt-1">Frames: [0, 1, 2, 3] @ 12 FPS (Looping)</div>
                </div>

                <!-- Playback controls -->
                <div class="flex items-center justify-between p-2 bg-[#18181B] border border-zinc-800/80 rounded-lg text-xs">
                  <button class="flex items-center gap-1 hover:text-white text-emerald-400 transition-colors cursor-pointer">
                    <span class="material-icons text-sm">play_arrow</span>
                    <span>Play Clip</span>
                  </button>
                  <div class="h-4 w-[1px] bg-zinc-800"></div>
                  <button class="flex items-center gap-1 hover:text-white text-zinc-400 transition-colors cursor-pointer">
                    <span class="material-icons text-sm">pause</span>
                    <span>Pause</span>
                  </button>
                  <div class="h-4 w-[1px] bg-zinc-800"></div>
                  <span class="text-[10px] font-mono text-zinc-500">Speed: 1.0x</span>
                </div>

                <div class="text-center text-[10px] text-zinc-500 italic">
                  Create and manage keyframed sprite clip sequences, then bind them to entities.
                </div>
              </div>
            </div>
          }
        </div>

        <!-- Inspector Sidebar -->
        <app-inspector-panel [selectedEntityId]="selectedEntityId()" [engine]="engine"></app-inspector-panel>
      </main>

      <app-bottom-panel [engine]="engine" [selectedEntityId]="selectedEntityId()"></app-bottom-panel>
    </div>
  `,
})
export class App implements AfterViewInit {
  currentModule = signal<"Scene" | "Tilemap" | "Sprite" | "Animation" | "Physics" | "Audio" | "Assets" | "Export">("Tilemap");
  selectedTile = signal<number>(1);
  tool = signal<"draw" | "erase">("draw");
  isAutotileEnabled = signal<boolean>(false);
  activeLayer = signal<"background" | "main" | "foreground">("main");
  isPlaying = signal(false);
  fps = signal(0);
  entityCount = signal(0);
  
  entitiesList = signal<{id: number, name: string}[]>([]);
  selectedEntityId = signal<number | null>(null);

  mouseGridX = signal(-1);
  mouseGridY = signal(-1);
  isDragging = false;

  camX = signal(0);
  camY = signal(0);

  @ViewChild("gameCanvas") canvasRef!: ElementRef<HTMLCanvasElement>;

  engine: BeatCruEngine | null = null;
  private pollInterval: ReturnType<typeof setInterval> | undefined;
  
  commandHistory = new CommandHistory();
  currentTileCommand: TileBatchCommand | null = null;

  ngAfterViewInit() {
    if (typeof window !== "undefined") {
      this.initEngine();
    }
  }

  private initEngine() {
    const canvas = this.canvasRef.nativeElement;
    this.engine = new BeatCruEngine(canvas);
    this.engine.start();

    // Poll engine for UI updates
    this.pollInterval = setInterval(() => {
      this.refreshUI();
    }, 100);

    EventBus.getInstance().on('EDITOR_UNDO', () => {
      this.commandHistory.undo();
    });

    EventBus.getInstance().on('EDITOR_REDO', () => {
      this.commandHistory.redo();
    });
    
    EventBus.getInstance().on('EDITOR_EXPORT_WEB', () => {
      this.exportWebData();
    });
    
    EventBus.getInstance().on('EDITOR_EXPORT_ANDROID', () => {
      this.exportAndroidData();
    });
  }

  private refreshUI() {
    if (!this.engine) return;
    this.fps.set(this.engine.getFps());
    this.entityCount.set(this.engine.getEntityCount());
    this.entitiesList.set(this.engine.getEntities());
    const cam = this.engine.getCameraPos();
    this.camX.set(cam.x);
    this.camY.set(cam.y);
  }

  onPlayStateChange(playing: boolean) {
    const bus = EventBus.getInstance();
    if (playing) {
      bus.emit('START_ENGINE');
    } else {
      bus.emit('STOP_ENGINE');
    }
  }

  // --- Mouse Handling ---

  onMouseDown(e: MouseEvent) {
    if (this.currentModule() !== "Tilemap" || this.isPlaying()) return;
    this.isDragging = true;

    // Sync active layer state with the engine immediately
    EventBus.getInstance().emit('UPDATE_EDITOR_STATE', {
      currentModule: this.currentModule(),
      tool: this.tool(),
      activeLayer: this.activeLayer()
    });

    if (this.engine) {
      this.currentTileCommand = new TileBatchCommand(this.engine.tilemap, this.activeLayer());
    }
    this.applyTool(e);
  }

  onMouseMove(e: MouseEvent) {
    this.updateMouseGrid(e);
    if (this.isDragging) {
      this.applyTool(e);
    }
  }

  onMouseUp() {
    this.isDragging = false;
    if (this.currentTileCommand && this.currentTileCommand.hasChanges()) {
      // Don't execute it, it's already executed incrementally by applyTool
      // Wait, applyTool actually modifies the tilemap, so the command needs to just record the state?
      // Yes, if applyTool changes the tilemap, TileBatchCommand's execute() will just re-apply it.
      // But we shouldn't call execute() if it's already applied. 
      // Actually, we SHOULD call execute() to push it to history, and modify applyTool to use the command.
      this.commandHistory.execute(this.currentTileCommand);
    }
    this.currentTileCommand = null;
  }

  private updateMouseGrid(e: MouseEvent) {
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    // Calculate scale if CSS size differs from canvas intrinsic size
    const scaleX = this.canvasRef.nativeElement.width / rect.width;
    const scaleY = this.canvasRef.nativeElement.height / rect.height;

    const x = (e.clientX - rect.left) * scaleX + this.camX();
    const y = (e.clientY - rect.top) * scaleY + this.camY();

    const ts = 32; // Assuming 32x32 tiles
    const gx = Math.floor(x / ts);
    const gy = Math.floor(y / ts);

    this.mouseGridX.set(gx);
    this.mouseGridY.set(gy);

    EventBus.getInstance().emit('UPDATE_EDITOR_STATE', {
      mouseGridX: gx,
      mouseGridY: gy,
      currentModule: this.currentModule(),
      tool: this.tool(),
      activeLayer: this.activeLayer()
    });
  }

  private applyTool(e: MouseEvent) {
    const gx = this.mouseGridX();
    const gy = this.mouseGridY();

    if (gx < 0 || gy < 0) return;

    // Support right click for erase
    const isErase = this.tool() === "erase" || e.buttons === 2;
    const tileId = isErase ? 0 : this.selectedTile();

    if (this.currentTileCommand && this.engine) {
      if (this.isAutotileEnabled()) {
        const baseGroupId = this.selectedTile();
        const config = { baseId: baseGroupId, groupId: baseGroupId };

        if (isErase) {
          // Determine group base of the tile we are erasing to update correct neighbors
          let eraseGroupId = baseGroupId;
          const prevTile = this.engine.tilemap.getTile(gx, gy, this.activeLayer());
          for (const baseId of [1, 2, 3, 4, 5, 6, 7]) {
            if (prevTile >= baseId && prevTile < baseId + 16) {
              eraseGroupId = baseId;
              break;
            }
          }
          AutotileSystem.erase(
            this.engine.tilemap,
            gx,
            gy,
            { baseId: eraseGroupId, groupId: eraseGroupId },
            (tx, ty, prev, next) => {
              this.currentTileCommand?.addExplicitChange(tx, ty, prev, next);
            },
            this.activeLayer()
          );
        } else {
          AutotileSystem.paint(
            this.engine.tilemap,
            gx,
            gy,
            config,
            (tx, ty, prev, next) => {
              this.currentTileCommand?.addExplicitChange(tx, ty, prev, next);
            },
            this.activeLayer()
          );
        }
      } else {
        this.currentTileCommand.addChange(gx, gy, tileId);
        this.engine.tilemap.setTile(gx, gy, tileId, this.activeLayer());
      }
    }
  }

  exportData() {
    if (this.engine) {
      const data = ProjectExporter.exportWorld(this.engine.world, this.engine.tilemap);
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'beatcru_project.json';
      a.click();
      URL.revokeObjectURL(url);
    }
  }

  async exportWebData() {
    if (this.engine) {
      const htmlString = await WebExporter.exportHtml5(this.engine.world, this.engine.tilemap);
      const blob = new Blob([htmlString], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'index.html';
      a.click();
      URL.revokeObjectURL(url);
    }
  }
  
  async exportAndroidData() {
    if (this.engine) {
      const blob = await AndroidExporter.exportApkSource(this.engine.world, this.engine.tilemap);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'android-capacitor-export.zip';
      a.click();
      URL.revokeObjectURL(url);
    }
  }

  importData(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0] && this.engine) {
      const file = input.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        const json = e.target?.result as string;
        if (json && this.engine) {
          ProjectImporter.importWorld(json, this.engine.world, this.engine.tilemap);
          this.refreshUI();
        }
      };
      reader.readAsText(file);
    }
  }
}
