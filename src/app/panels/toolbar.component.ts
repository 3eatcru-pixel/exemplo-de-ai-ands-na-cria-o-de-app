import { ChangeDetectionStrategy, Component, model, signal, OnInit, OnDestroy } from "@angular/core";
import { CommonModule } from "@angular/common";
import { EventBus } from "@engine/core";
import { Subscription } from "rxjs";

@Component({
  selector: "app-toolbar",
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="h-12 border-b border-zinc-800 bg-[#18181B] flex items-center justify-between px-4 z-10 shrink-0">
      <div class="flex items-center gap-8">
        <div class="flex items-center gap-2">
          <div class="w-6 h-6 bg-indigo-600 rounded flex items-center justify-center text-white font-bold text-xs">
            B
          </div>
          <span class="text-white font-semibold text-sm tracking-tight">BEATCRU ENGINE</span>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <button
          (click)="toggleCrt()"
          class="h-8 px-3 rounded-md font-medium text-xs flex items-center gap-1.5 transition-all cursor-pointer"
          [class.bg-indigo-600]="isCrtActive()"
          [class.text-white]="isCrtActive()"
          [class.bg-[#27272A]]="!isCrtActive()"
          [class.text-[#A1A1AA]]="!isCrtActive()"
          [class.hover_text-white]="!isCrtActive()"
          title="Toggle Retro CRT Monitor Filter"
        >
          <span class="material-icons text-[15px]">monitor</span>
          <span>CRT {{ isCrtActive() ? "ON" : "OFF" }}</span>
        </button>
        <div class="w-[1px] h-4 bg-zinc-700 mx-1"></div>
        <button
          (click)="exportWeb()"
          class="h-8 px-2 rounded-md font-medium text-xs flex items-center justify-center transition-all bg-[#27272A] text-[#A1A1AA] hover:text-white cursor-pointer"
          title="Export HTML5"
        >
          <span class="material-icons text-[16px]">html</span>
        </button>
        <button
          (click)="exportAndroid()"
          class="h-8 px-2 rounded-md font-medium text-xs flex items-center justify-center transition-all bg-[#27272A] text-[#A1A1AA] hover:text-white cursor-pointer"
          title="Export Android (Capacitor)"
        >
          <span class="material-icons text-[16px]">android</span>
        </button>
        <div class="w-[1px] h-4 bg-zinc-700 mx-2"></div>
        <button
          (click)="undo()"
          class="h-8 px-2 rounded-md font-medium text-xs flex items-center justify-center transition-all bg-[#27272A] text-[#A1A1AA] hover:text-white cursor-pointer"
          title="Undo (Ctrl+Z)"
        >
          <span class="material-icons text-[16px]">undo</span>
        </button>
        <button
          (click)="redo()"
          class="h-8 px-2 rounded-md font-medium text-xs flex items-center justify-center transition-all bg-[#27272A] text-[#A1A1AA] hover:text-white cursor-pointer"
          title="Redo (Ctrl+Y)"
        >
          <span class="material-icons text-[16px]">redo</span>
        </button>
        <div class="w-[1px] h-4 bg-zinc-700 mx-2"></div>
        <button
          (click)="togglePlay()"
          class="h-8 px-4 rounded-md font-medium text-xs flex items-center gap-2 transition-all cursor-pointer"
          [class.bg-emerald-500]="isPlaying()"
          [class.text-emerald-950]="isPlaying()"
          [class.hover_bg-emerald-400]="isPlaying()"
          [class.bg-[#27272A]]="!isPlaying()"
          [class.text-[#A1A1AA]]="!isPlaying()"
          [class.hover_text-white]="!isPlaying()"
        >
          <span class="material-icons text-[16px]">{{ isPlaying() ? "stop" : "play_arrow" }}</span>
          {{ isPlaying() ? "Stop" : "Play" }}
        </button>
      </div>
    </header>
  `
})
export class ToolbarComponent implements OnInit, OnDestroy {
  isPlaying = model<boolean>(false);
  isCrtActive = signal<boolean>(true);
  private sub: Subscription | null = null;

  ngOnInit() {
    this.sub = EventBus.getInstance().on('CRT_STATUS_CHANGED', (enabled: boolean) => {
      this.isCrtActive.set(enabled);
    });
  }

  ngOnDestroy() {
    if (this.sub) {
      this.sub.unsubscribe();
    }
  }

  toggleCrt() {
    EventBus.getInstance().emit('TOGGLE_CRT');
  }

  togglePlay() {
    this.isPlaying.set(!this.isPlaying());
  }

  undo() {
    EventBus.getInstance().emit('EDITOR_UNDO');
  }

  redo() {
    EventBus.getInstance().emit('EDITOR_REDO');
  }
  
  exportWeb() {
    EventBus.getInstance().emit('EDITOR_EXPORT_WEB');
  }
  
  exportAndroid() {
    EventBus.getInstance().emit('EDITOR_EXPORT_ANDROID');
  }
}
