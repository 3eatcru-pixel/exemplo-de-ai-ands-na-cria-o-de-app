import { ChangeDetectionStrategy, Component, input } from "@angular/core";
import { CommonModule } from "@angular/common";
import { Transform, Sprite, Name, Animator } from "@engine/core";
import { BeatCruEngine } from "@engine/BeatCruEngine";

@Component({
  selector: "app-inspector-panel",
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside class="w-72 border-l border-zinc-800 flex flex-col bg-[#121215] shrink-0 h-full">
      <div class="p-3 border-b border-zinc-800">
        <h3 class="text-xs font-bold text-zinc-300">INSPECTOR</h3>
      </div>
      <div class="flex-1 p-4 overflow-y-auto space-y-6">
        @if (selectedEntityId() !== null) {
          <div class="text-sm font-semibold text-white">{{ selectedName?.value || 'Entity' }}</div>
          
          @if (selectedTransform) {
            <section>
              <div class="label-caps">Transform</div>
              <div class="grid grid-cols-2 gap-3 mb-2">
                <div class="space-y-1">
                  <div class="text-[10px] text-zinc-500">Position X</div>
                  <input type="text" [value]="selectedTransform.x.toFixed(1)" (change)="updateTransform('x', $event)" class="input-dark">
                </div>
                <div class="space-y-1">
                  <div class="text-[10px] text-zinc-500">Position Y</div>
                  <input type="text" [value]="selectedTransform.y.toFixed(1)" (change)="updateTransform('y', $event)" class="input-dark">
                </div>
              </div>
            </section>
          }
          
          @if (selectedSprite) {
            <section>
              <div class="label-caps">Sprite Renderer</div>
              <div class="space-y-3">
                <div class="space-y-1">
                  <div class="text-[10px] text-zinc-500">Color Tint</div>
                  <div class="flex gap-2">
                    <div class="w-6 h-6 border border-zinc-700 rounded" [style.backgroundColor]="selectedSprite.tint"></div>
                    <input type="text" [value]="selectedSprite.tint" (change)="updateSpriteTint($event)" class="input-dark flex-1">
                  </div>
                </div>
              </div>
            </section>
          }
          
          @if (selectedAnimator) {
            <section>
              <div class="label-caps">Animator</div>
              <div class="space-y-3">
                <div class="space-y-1">
                  <div class="text-[10px] text-zinc-500">Current Clip</div>
                  <input type="text" [value]="selectedAnimator.currentClip || 'None'" readonly class="input-dark flex-1 opacity-50 cursor-not-allowed">
                </div>
                <div class="space-y-1">
                  <div class="text-[10px] text-zinc-500">Current Frame</div>
                  <input type="text" [value]="selectedAnimator.currentFrameIndex" readonly class="input-dark flex-1 opacity-50 cursor-not-allowed">
                </div>
              </div>
            </section>
          }
        } @else {
          <div class="text-[10px] text-zinc-600 italic text-center py-4">
            No entity selected
          </div>
        }
      </div>
    </aside>
  `
})
export class InspectorPanelComponent {
  selectedEntityId = input<number | null>(null);
  engine = input<BeatCruEngine | null>(null);

  get selectedTransform() {
    const id = this.selectedEntityId();
    const eng = this.engine();
    if (id === null || !eng?.world) return null;
    return eng.world.getComponent(id, Transform);
  }

  get selectedSprite() {
    const id = this.selectedEntityId();
    const eng = this.engine();
    if (id === null || !eng?.world) return null;
    return eng.world.getComponent(id, Sprite);
  }

  get selectedName() {
    const id = this.selectedEntityId();
    const eng = this.engine();
    if (id === null || !eng?.world) return null;
    return eng.world.getComponent(id, Name);
  }

  get selectedAnimator() {
    const id = this.selectedEntityId();
    const eng = this.engine();
    if (id === null || !eng?.world) return null;
    return eng.world.getComponent(id, Animator);
  }

  updateTransform(axis: 'x' | 'y', event: Event) {
    const val = parseFloat((event.target as HTMLInputElement).value);
    const transform = this.selectedTransform;
    if (transform && !isNaN(val)) {
      if (axis === 'x') transform.x = val;
      if (axis === 'y') transform.y = val;
      transform.position[0] = transform.x;
      transform.position[1] = transform.y;
    }
  }

  updateSpriteTint(event: Event) {
    const val = (event.target as HTMLInputElement).value;
    const sprite = this.selectedSprite;
    if (sprite) {
      sprite.tint = val;
    }
  }
}
