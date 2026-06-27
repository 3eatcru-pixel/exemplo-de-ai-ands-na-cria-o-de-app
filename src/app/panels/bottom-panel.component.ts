import { ChangeDetectionStrategy, Component, input, inject, ChangeDetectorRef, OnInit, OnDestroy } from "@angular/core";
import { CommonModule } from "@angular/common";
import { Subscription } from "rxjs";
import { BeatCruEngine } from "@engine/BeatCruEngine";
import { Animator, AnimationClip, Name, Sprite, EventBus } from "@engine/core";

interface ConsoleLog {
  time: string;
  message: string;
  type: "info" | "warn" | "error" | "success";
}

@Component({
  selector: "app-bottom-panel",
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="h-64 border-t border-zinc-800 bg-[#0F0F11] flex flex-col shrink-0 overflow-hidden" id="bottom-panel-footer">
      <!-- Tabs Bar -->
      <div class="flex items-center justify-between border-b border-zinc-800 px-4 bg-[#0A0A0C] shrink-0 h-9" id="bottom-panel-tabs">
        <div class="flex gap-2">
          <button 
            (click)="setTab('assets')" 
            [class]="'px-4 h-9 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border-b-2 ' + 
                     (activeTab === 'assets' ? 'border-indigo-500 text-white' : 'border-transparent text-zinc-500 hover:text-zinc-300')"
            id="tab-assets"
          >
            <span class="material-icons text-sm">folder</span>
            <span>Project Assets</span>
          </button>
          
          <button 
            (click)="setTab('console')" 
            [class]="'px-4 h-9 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border-b-2 ' + 
                     (activeTab === 'console' ? 'border-indigo-500 text-white' : 'border-transparent text-zinc-500 hover:text-zinc-300')"
            id="tab-console"
          >
            <span class="material-icons text-sm">terminal</span>
            <span>Console Log</span>
            @if (logs.length > 0) {
              <span class="bg-zinc-800 text-zinc-400 text-[9px] px-1.5 py-0.25 rounded-full">{{ logs.length }}</span>
            }
          </button>
          
          <button 
            (click)="setTab('animation')" 
            [class]="'px-4 h-9 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border-b-2 ' + 
                     (activeTab === 'animation' ? 'border-indigo-500 text-white' : 'border-transparent text-zinc-500 hover:text-zinc-300')"
            id="tab-animation"
          >
            <span class="material-icons text-sm">animation</span>
            <span>Animation Studio</span>
          </button>
        </div>
        
        <!-- Tab specific top controls -->
        <div class="flex items-center gap-2">
          @if (activeTab === 'console') {
            <button (click)="clearLogs()" class="px-2 py-1 bg-zinc-900 border border-zinc-800 rounded hover:bg-zinc-800 hover:border-zinc-700 text-[10px] text-zinc-400 transition-all flex items-center gap-1 cursor-pointer">
              <span class="material-icons text-xs">delete_sweep</span>
              <span>Clear Console</span>
            </button>
          } @else if (activeTab === 'animation' && selectedAnimator) {
            <div class="flex items-center gap-2">
              <span class="text-[10px] font-mono text-zinc-500">Target: {{ selectedEntityName }}</span>
              <button (click)="createClipPrompt()" class="px-2.5 py-1 bg-indigo-600 border border-indigo-500 rounded hover:bg-indigo-500 hover:border-indigo-400 text-[10px] text-white font-semibold transition-all flex items-center gap-1 cursor-pointer">
                <span class="material-icons text-xs">add</span>
                <span>Create Clip</span>
              </button>
            </div>
          }
        </div>
      </div>

      <!-- Tab Content Frame -->
      <div class="flex-1 overflow-hidden relative bg-[#0C0C0E]" id="bottom-panel-content">
        
        <!-- === TAB 1: ASSETS VIEW === -->
        @if (activeTab === 'assets') {
          <div class="w-full h-full p-4 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4 overflow-y-auto" id="assets-grid">
            <div class="flex flex-col items-center gap-1.5 p-2 bg-zinc-900/40 border border-zinc-800/60 hover:border-zinc-700 rounded-xl cursor-pointer group transition-all">
              <div class="w-12 h-12 bg-[#121215] border border-zinc-800 rounded-lg flex items-center justify-center group-hover:bg-[#18181C] transition-colors relative">
                <span class="material-icons text-indigo-400 text-2xl">folder</span>
                <span class="absolute bottom-1 right-1 text-[8px] bg-indigo-500/10 text-indigo-400 font-mono px-1 rounded">SYS</span>
              </div>
              <span class="text-[10px] text-zinc-300 font-medium font-mono">textures/</span>
              <span class="text-[8px] text-zinc-600">3 Files</span>
            </div>
            
            <div class="flex flex-col items-center gap-1.5 p-2 bg-zinc-900/40 border border-zinc-800/60 hover:border-zinc-700 rounded-xl cursor-pointer group transition-all">
              <div class="w-12 h-12 bg-[#121215] border border-zinc-800 rounded-lg flex items-center justify-center group-hover:bg-[#18181C] transition-colors">
                <span class="material-icons text-emerald-400 text-2xl">folder</span>
              </div>
              <span class="text-[10px] text-zinc-300 font-medium font-mono">audio/</span>
              <span class="text-[8px] text-zinc-600">2 Files</span>
            </div>

            <div class="flex flex-col items-center gap-1.5 p-2 bg-zinc-900/40 border border-zinc-800/60 hover:border-zinc-700 rounded-xl cursor-pointer group transition-all">
              <div class="w-12 h-12 bg-[#121215] border border-zinc-800 rounded-lg flex items-center justify-center group-hover:bg-[#18181C] transition-colors">
                <span class="material-icons text-violet-400 text-2xl">folder</span>
              </div>
              <span class="text-[10px] text-zinc-300 font-medium font-mono">scripts/</span>
              <span class="text-[8px] text-zinc-600">0 Files</span>
            </div>

            <!-- Predefined Static Assets -->
            <div class="flex flex-col items-center gap-1.5 p-2 bg-zinc-900/40 border border-zinc-800/60 hover:border-zinc-700 rounded-xl cursor-pointer group transition-all">
              <div class="w-12 h-12 bg-[#121215] border border-zinc-800 rounded-lg flex items-center justify-center group-hover:bg-[#18181C] transition-colors">
                <span class="material-icons text-zinc-500 text-2xl">image</span>
              </div>
              <span class="text-[10px] text-zinc-300 font-medium font-mono">demo_player.png</span>
              <span class="text-[8px] text-zinc-600">2.4 KB</span>
            </div>

            <div class="flex flex-col items-center gap-1.5 p-2 bg-zinc-900/40 border border-zinc-800/60 hover:border-zinc-700 rounded-xl cursor-pointer group transition-all">
              <div class="w-12 h-12 bg-[#121215] border border-zinc-800 rounded-lg flex items-center justify-center group-hover:bg-[#18181C] transition-colors">
                <span class="material-icons text-zinc-500 text-2xl">image</span>
              </div>
              <span class="text-[10px] text-zinc-300 font-medium font-mono">tileset_base.png</span>
              <span class="text-[8px] text-zinc-600">4.1 KB</span>
            </div>

            <div class="flex flex-col items-center gap-1.5 p-2 bg-zinc-900/40 border border-zinc-800/60 hover:border-zinc-700 rounded-xl cursor-pointer group transition-all">
              <div class="w-12 h-12 bg-[#121215] border border-zinc-800 rounded-lg flex items-center justify-center group-hover:bg-[#18181C] transition-colors">
                <span class="material-icons text-zinc-500 text-2xl">audiotrack</span>
              </div>
              <span class="text-[10px] text-zinc-300 font-medium font-mono">jump.wav</span>
              <span class="text-[8px] text-zinc-600">12 KB</span>
            </div>
          </div>
        }

        <!-- === TAB 2: CONSOLE LOGS === -->
        @if (activeTab === 'console') {
          <div class="w-full h-full p-4 overflow-y-auto flex flex-col font-mono text-xs text-zinc-300 space-y-1.5 selection:bg-indigo-500/20" id="console-logs-container">
            @for (log of logs; track log.time) {
              <div class="flex gap-2 items-start border-b border-zinc-900/40 pb-1">
                <span class="text-[10px] text-zinc-600 select-none">{{ log.time }}</span>
                <span [class]="'font-bold text-[10px] uppercase select-none tracking-wide ' + 
                                (log.type === 'error' ? 'text-rose-500' : 
                                 log.type === 'warn' ? 'text-amber-500' : 
                                 log.type === 'success' ? 'text-emerald-500' : 'text-indigo-400')">
                  [{{ log.type }}]
                </span>
                <span class="text-zinc-300 leading-normal">{{ log.message }}</span>
              </div>
            }
            @if (logs.length === 0) {
              <div class="flex-1 flex flex-col items-center justify-center text-zinc-600 py-8 select-none">
                <span class="material-icons text-3xl mb-1 text-zinc-800">terminal</span>
                <p class="text-xs">Console is empty. Actions will be logged here.</p>
              </div>
            }
          </div>
        }

        <!-- === TAB 3: ANIMATION TIMELINE STUDIO === -->
        @if (activeTab === 'animation') {
          <div class="w-full h-full flex overflow-hidden" id="animation-studio-view">
            <!-- Left Panel: Clip List & Config -->
            <div class="w-64 border-r border-zinc-800/80 bg-[#121215]/80 p-3 flex flex-col gap-3 h-full overflow-y-auto shrink-0">
              @if (selectedAnimator) {
                <div>
                  <span class="text-[9px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">Clips catalog</span>
                  <div class="space-y-1">
                    @for (clip of animationClips; track clip.name) {
                      <button 
                        (click)="selectClip(clip.name)"
                        [class]="'w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-mono text-left transition-all cursor-pointer ' + 
                                 (selectedClipName === clip.name ? 'bg-indigo-600/10 border border-indigo-500/30 text-white' : 'hover:bg-zinc-800/60 border border-transparent text-zinc-400')"
                      >
                        <div class="flex items-center gap-1.5">
                          <span class="material-icons text-xs">play_circle_filled</span>
                          <span>{{ clip.name }}</span>
                        </div>
                        <span class="text-[9px] bg-zinc-900 px-1 py-0.25 rounded text-zinc-500 font-mono">f: {{ clip.frames.length }}</span>
                      </button>
                    }
                    @if (animationClips.length === 0) {
                      <div class="text-[10px] text-zinc-500 italic p-2 text-center">No animation clips found.</div>
                    }
                  </div>
                </div>

                @if (activeClip) {
                  <div class="space-y-2.5 border-t border-zinc-800/60 pt-3">
                    <span class="text-[9px] font-bold text-zinc-500 uppercase tracking-wider block">Clip configuration</span>
                    
                    <div class="space-y-1">
                      <span class="text-[10px] text-zinc-500 font-medium">Frames Rate (FPS)</span>
                      <div class="flex items-center gap-2">
                        <input 
                          type="number" 
                          [value]="activeClip.fps" 
                          (change)="updateClipFps($any($event.target).value)"
                          class="bg-[#0A0A0C] border border-zinc-800 rounded px-2 py-1 text-xs font-mono text-white w-20 outline-none focus:border-indigo-500"
                        >
                        <span class="text-[10px] text-zinc-500">frames / sec</span>
                      </div>
                    </div>

                    <label for="loop-checkbox" class="flex items-center gap-2 cursor-pointer py-1 select-none">
                      <input 
                        id="loop-checkbox"
                        type="checkbox" 
                        [checked]="activeClip.loop" 
                        (change)="updateClipLoop($any($event.target).checked)"
                        class="rounded border-zinc-700 bg-[#0A0A0C] text-indigo-500 cursor-pointer"
                      >
                      <span class="text-xs text-zinc-300 font-medium">Loop animation</span>
                    </label>

                    <div class="space-y-1">
                      <span class="text-[10px] text-zinc-500 font-medium block">Keyframe Sequencer</span>
                      <div class="flex flex-col gap-1.5 bg-[#0A0A0C] border border-zinc-800 rounded p-2">
                        <div class="text-[10px] font-mono text-indigo-400 break-all bg-indigo-500/5 px-1.5 py-1 rounded">
                          {{ activeClip.frames.join(', ') || '[]' }}
                        </div>
                        <div class="flex gap-1.5">
                          <input 
                            #frameInput
                            type="number" 
                            placeholder="Fr#" 
                            class="bg-zinc-900 border border-zinc-800 rounded px-1.5 py-0.5 text-xs font-mono text-white w-14 outline-none focus:border-indigo-500"
                          >
                          <button 
                            (click)="addFrame(frameInput.value); frameInput.value = ''"
                            class="px-2 py-0.5 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded text-[10px] font-semibold text-zinc-300 cursor-pointer"
                          >
                            Add
                          </button>
                          <button 
                            (click)="popFrame()"
                            class="px-2 py-0.5 bg-zinc-800/40 hover:bg-zinc-800 border border-zinc-800 rounded text-[10px] font-semibold text-zinc-400 cursor-pointer"
                          >
                            Pop
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                }
              } @else {
                <div class="text-[11px] text-zinc-500 text-center py-6">
                  Select an entity in the inspector to review details.
                </div>
              }
            </div>

            <!-- Right Panel: Scrubber / Timeline Track -->
            <div class="flex-1 bg-[#0A0A0C]/80 p-4 flex flex-col justify-between h-full overflow-hidden">
              @if (selectedAnimator && activeClip) {
                <div class="flex-1 flex flex-col gap-4 overflow-hidden">
                  <!-- Playback controls -->
                  <div class="flex items-center justify-between border-b border-zinc-800/50 pb-3 shrink-0">
                    <div class="flex items-center gap-1.5 bg-zinc-900/60 p-1 rounded-lg border border-zinc-800">
                      <button 
                        (click)="playAnimation()" 
                        [class]="'p-1 px-2.5 rounded text-xs flex items-center gap-1 cursor-pointer transition-all ' + 
                                 (selectedAnimator.isPlaying ? 'bg-indigo-600 text-white font-bold' : 'hover:bg-zinc-800 text-zinc-400')"
                      >
                        <span class="material-icons text-xs">play_arrow</span>
                        <span>Play</span>
                      </button>
                      <button 
                        (click)="pauseAnimation()" 
                        [class]="'p-1 px-2.5 rounded text-xs flex items-center gap-1 cursor-pointer transition-all ' + 
                                 (!selectedAnimator.isPlaying && selectedAnimator.timer > 0 ? 'bg-indigo-600 text-white font-bold' : 'hover:bg-zinc-800 text-zinc-400')"
                      >
                        <span class="material-icons text-xs">pause</span>
                        <span>Pause</span>
                      </button>
                      <button 
                        (click)="stopAnimation()" 
                        class="p-1 px-2.5 rounded text-xs flex items-center gap-1 cursor-pointer hover:bg-zinc-800 text-zinc-400 transition-all"
                      >
                        <span class="material-icons text-xs">stop</span>
                        <span>Stop</span>
                      </button>
                    </div>

                    <div class="flex items-center gap-3">
                      <div class="flex items-center gap-1.5">
                        <button (click)="stepFrame(-1)" class="p-1 bg-zinc-900 border border-zinc-800 rounded hover:bg-zinc-800 text-zinc-400 hover:text-white cursor-pointer">
                          <span class="material-icons text-xs">skip_previous</span>
                        </button>
                        <span class="text-xs font-mono text-zinc-300">Frame index: <b class="text-indigo-400">{{ selectedAnimator.currentFrameIndex }}</b></span>
                        <button (click)="stepFrame(1)" class="p-1 bg-zinc-900 border border-zinc-800 rounded hover:bg-zinc-800 text-zinc-400 hover:text-white cursor-pointer">
                          <span class="material-icons text-xs">skip_next</span>
                        </button>
                      </div>
                      <span class="text-[10px] font-mono text-zinc-500 bg-[#121215] px-2 py-1 rounded border border-zinc-800">Clip: {{ activeClip.name }}</span>
                    </div>
                  </div>

                  <!-- Timeline Grid -->
                  <div class="flex-1 overflow-x-auto overflow-y-hidden flex flex-col justify-center min-h-[80px]" id="timeline-grid-scrubber">
                    <span class="text-[9px] font-bold text-zinc-500 uppercase tracking-wider block mb-2 font-mono">Scrub track (Click frame header to set playhead)</span>
                    <div class="flex flex-col relative bg-[#121215] border border-zinc-800 rounded-xl overflow-hidden shadow-inner w-max min-w-full">
                      <!-- Headers row (Frame indices) -->
                      <div class="flex border-b border-zinc-800 divide-x divide-zinc-800/50 bg-[#0F0F11]">
                        @for (f of [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20]; track f) {
                          <button 
                            type="button"
                            (click)="scrubToFrame(f)"
                            [class]="'flex-1 text-center py-1 px-3 text-[9px] font-mono cursor-pointer transition-all select-none border-none bg-transparent ' + 
                                     (selectedAnimator.currentFrameIndex === f ? 'bg-indigo-500/20 text-indigo-300 font-bold' : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900')"
                          >
                            {{ f }}
                          </button>
                        }
                      </div>
                      
                      <!-- Track row (Keyframe cells) -->
                      <div class="flex divide-x divide-zinc-800/30 bg-[#0A0A0C]/50 h-10 items-center">
                        @for (f of [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20]; track f) {
                          <button 
                            type="button"
                            (click)="toggleKeyframe(f)"
                            class="flex-1 flex items-center justify-center h-full relative cursor-pointer group hover:bg-zinc-800/25 border-none bg-transparent"
                          >
                            @if (isKeyframe(f)) {
                              <div class="w-4.5 h-4.5 bg-indigo-500 border border-indigo-400 rotate-45 rounded-sm flex items-center justify-center shadow-md shadow-indigo-500/20">
                                <span class="text-[7px] text-white font-mono -rotate-45 block font-bold">{{ getClipSpriteIndex(f) }}</span>
                              </div>
                            } @else {
                              <div class="w-1.5 h-1.5 bg-zinc-800 rounded-full group-hover:bg-zinc-600 transition-colors"></div>
                            }
                            
                            <!-- Current playhead vertical line -->
                            @if (selectedAnimator.currentFrameIndex === f) {
                              <div class="absolute inset-0 border-x border-indigo-500 bg-indigo-500/10 pointer-events-none"></div>
                            }
                          </button>
                        }
                      </div>
                    </div>
                  </div>

                  <!-- Quick instruction footer inside studio -->
                  <div class="text-[10px] text-zinc-500 italic select-none">
                    * Tip: Click on a node in the timeline track to toggle sprite indices or add new keyframe markers directly!
                  </div>
                </div>
              } @else {
                <div class="flex-1 flex flex-col items-center justify-center text-zinc-500 py-8 text-center select-none" id="empty-state-studio">
                  <span class="material-icons text-3xl mb-1 text-zinc-700">animation</span>
                  <p class="text-xs font-semibold text-zinc-400">Animation Studio Offline</p>
                  <p class="text-[10px] text-zinc-600 max-w-xs leading-normal mt-1">Select an entity with an <b>Animator</b> component in the hierarchy to load its track sequences.</p>
                </div>
              }
            </div>
          </div>
        }
      </div>

      <!-- Footer Bar -->
      <div class="h-6 border-t border-zinc-800 px-3 flex items-center justify-between text-[10px] text-zinc-500 shrink-0 bg-[#0A0A0C]" id="bottom-panel-footer-bar">
        <div>Ready</div>
        <div class="flex gap-4">
          <span>Mem: 420MB</span>
          <span>WebGL2 Ready</span>
        </div>
      </div>
    </footer>
  `,
  styleUrls: []
})
export class BottomPanelComponent implements OnInit, OnDestroy {
  engine = input<BeatCruEngine | null>(null);
  selectedEntityId = input<number | null>(null);

  activeTab: "assets" | "console" | "animation" = "assets";
  selectedClipName = "";

  logs: ConsoleLog[] = [
    { time: "14:09:30", type: "info", message: "BeatCru engine core initialized." },
    { time: "14:09:32", type: "success", message: "WebGL context requested and bound successfully." },
    { time: "14:09:35", type: "info", message: "Asset database synchronized: 5 system assets loaded." }
  ];

  private cdr = inject(ChangeDetectorRef);
  private logSubscription?: Subscription;

  ngOnInit() {
    // Intercept engine console actions via our EventBus
    this.logSubscription = EventBus.getInstance().on("LOG", (data: { message: string; type?: "info" | "warn" | "error" | "success" }) => {
      this.addLog(data.message, data.type || "info");
    });
  }

  ngOnDestroy() {
    if (this.logSubscription) {
      this.logSubscription.unsubscribe();
    }
  }

  setTab(tab: "assets" | "console" | "animation") {
    this.activeTab = tab;
    this.cdr.markForCheck();
  }

  addLog(message: string, type: "info" | "warn" | "error" | "success" = "info") {
    const time = new Date().toLocaleTimeString();
    this.logs.unshift({ time, message, type });
    // Keep logs size reasonable
    if (this.logs.length > 100) {
      this.logs.pop();
    }
    this.cdr.markForCheck();
  }

  clearLogs() {
    this.logs = [];
    this.cdr.markForCheck();
  }

  get selectedAnimator(): Animator | null {
    const engine = this.engine();
    const id = this.selectedEntityId();
    if (!engine || id === null) return null;
    return engine.world.getComponent(id, Animator) || null;
  }

  get selectedEntityName(): string {
    const engine = this.engine();
    const id = this.selectedEntityId();
    if (!engine || id === null) return "Entity";
    const nameComp = engine.world.getComponent(id, Name);
    return nameComp ? nameComp.value : `Entity #${id}`;
  }

  get animationClips(): AnimationClip[] {
    const animator = this.selectedAnimator;
    if (!animator) return [];
    return Array.from(animator.clips.values());
  }

  get activeClip(): AnimationClip | null {
    const animator = this.selectedAnimator;
    if (!animator) return null;
    
    const clips = this.animationClips;
    if (clips.length === 0) return null;

    if (!this.selectedClipName) {
      this.selectedClipName = animator.currentClip || clips[0].name;
    }
    
    return animator.clips.get(this.selectedClipName) || null;
  }

  selectClip(name: string) {
    this.selectedClipName = name;
    const animator = this.selectedAnimator;
    if (animator) {
      animator.currentClip = name;
      animator.currentFrameIndex = 0;
    }
    this.cdr.markForCheck();
  }

  createClipPrompt() {
    const name = prompt("Enter new animation clip name (e.g. Player_Jump):");
    if (!name) return;

    const animator = this.selectedAnimator;
    if (animator) {
      animator.addClip(name, [0, 1, 2, 3], 8, true);
      this.selectedClipName = name;
      this.addLog(`Created animation clip '${name}' for ${this.selectedEntityName}`, "success");
      this.cdr.markForCheck();
    }
  }

  updateClipFps(fps: string) {
    const active = this.activeClip;
    if (active) {
      const val = parseInt(fps, 10);
      if (!isNaN(val) && val > 0) {
        active.fps = val;
        this.addLog(`Updated FPS to ${val} for clip '${active.name}'`, "info");
      }
    }
  }

  updateClipLoop(checked: boolean) {
    const active = this.activeClip;
    if (active) {
      active.loop = checked;
      this.addLog(`Updated Loop to ${checked} for clip '${active.name}'`, "info");
    }
  }

  addFrame(val: string) {
    const active = this.activeClip;
    if (active) {
      const num = parseInt(val, 10);
      if (!isNaN(num) && num >= 0) {
        active.frames.push(num);
        this.addLog(`Added keyframe index ${num} to clip '${active.name}'`, "info");
        this.cdr.markForCheck();
      }
    }
  }

  popFrame() {
    const active = this.activeClip;
    if (active && active.frames.length > 0) {
      const removed = active.frames.pop();
      this.addLog(`Removed keyframe index ${removed} from clip '${active.name}'`, "info");
      this.cdr.markForCheck();
    }
  }

  playAnimation() {
    const animator = this.selectedAnimator;
    if (animator && this.selectedClipName) {
      animator.play(this.selectedClipName);
      this.addLog(`Started playing clip '${this.selectedClipName}'`, "info");
      this.cdr.markForCheck();
    }
  }

  pauseAnimation() {
    const animator = this.selectedAnimator;
    if (animator) {
      animator.isPlaying = false;
      this.addLog(`Paused clip '${this.selectedClipName}'`, "info");
      this.cdr.markForCheck();
    }
  }

  stopAnimation() {
    const animator = this.selectedAnimator;
    if (animator) {
      animator.stop();
      this.addLog(`Stopped and reset animation playback`, "info");
      this.cdr.markForCheck();
    }
  }

  stepFrame(dir: number) {
    const animator = this.selectedAnimator;
    const clip = this.activeClip;
    if (animator && clip && clip.frames.length > 0) {
      let idx = animator.currentFrameIndex + dir;
      if (idx >= clip.frames.length) {
        idx = 0;
      } else if (idx < 0) {
        idx = clip.frames.length - 1;
      }
      animator.currentFrameIndex = idx;
      
      // Update Sprite component frame as well if selected entity has it
      const engine = this.engine();
      const id = this.selectedEntityId();
      if (engine && id !== null) {
        const sprite = engine.world.getComponent(id, Sprite);
        if (sprite) {
          sprite.frameIndex = clip.frames[idx];
        }
      }

      this.cdr.markForCheck();
    }
  }

  scrubToFrame(idx: number) {
    const animator = this.selectedAnimator;
    const clip = this.activeClip;
    if (animator && clip) {
      // Loop or clamp the scrubbed index to fit active clip frames length
      if (clip.frames.length > 0) {
        animator.currentFrameIndex = idx % clip.frames.length;
        
        const engine = this.engine();
        const id = this.selectedEntityId();
        if (engine && id !== null) {
          const sprite = engine.world.getComponent(id, Sprite);
          if (sprite) {
            sprite.frameIndex = clip.frames[animator.currentFrameIndex];
          }
        }
      } else {
        animator.currentFrameIndex = idx;
      }
      this.cdr.markForCheck();
    }
  }

  isKeyframe(index: number): boolean {
    const clip = this.activeClip;
    if (!clip) return false;
    return index < clip.frames.length;
  }

  getClipSpriteIndex(index: number): number {
    const clip = this.activeClip;
    if (!clip || index >= clip.frames.length) return 0;
    return clip.frames[index];
  }

  toggleKeyframe(index: number) {
    const clip = this.activeClip;
    if (!clip) return;

    if (index < clip.frames.length) {
      // Prompt user to update keyframe index
      const val = prompt(`Update frame sprite index for frame slot ${index}:`, String(clip.frames[index]));
      if (val !== null) {
        const spriteIdx = parseInt(val, 10);
        if (!isNaN(spriteIdx) && spriteIdx >= 0) {
          clip.frames[index] = spriteIdx;
          this.addLog(`Updated frame slot ${index} to point to sprite index ${spriteIdx}`, "info");
          this.cdr.markForCheck();
        }
      }
    } else if (index === clip.frames.length) {
      // Allow quickly extending the animation clip by clicking next empty cell
      const val = prompt(`Add frame sprite index to animation:`, "0");
      if (val !== null) {
        const spriteIdx = parseInt(val, 10);
        if (!isNaN(spriteIdx) && spriteIdx >= 0) {
          clip.frames.push(spriteIdx);
          this.addLog(`Extended clip '${clip.name}' with frame index ${spriteIdx}`, "success");
          this.cdr.markForCheck();
        }
      }
    }
  }
}
