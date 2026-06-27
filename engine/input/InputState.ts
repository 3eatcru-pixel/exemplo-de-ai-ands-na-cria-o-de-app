export class InputState {
  private keys = new Set<string>();
  private previousKeys = new Set<string>();
  
  public mouseX = 0;
  public mouseY = 0;
  private mouseButtons = new Set<number>();
  private previousMouseButtons = new Set<number>();
  
  private canvas: HTMLCanvasElement | null = null;
  
  private gamepadIndex: number | null = null;
  private gamepadButtons: boolean[] = [];
  private previousGamepadButtons: boolean[] = [];
  private gamepadAxes: number[] = [];
  
  public touches: Map<number, { x: number, y: number }> = new Map();
  private previousTouches: Map<number, { x: number, y: number }> = new Map();

  public characterBuffer: string[] = [];

  constructor(canvas?: HTMLCanvasElement) {
    if (typeof window !== "undefined") {
      window.addEventListener("keydown", (e) => {
        this.keys.add(e.code);
        // Capture typing for UITextInput components
        if (e.key.length === 1 || e.key === "Backspace" || e.key === "Enter") {
          this.characterBuffer.push(e.key);
        }
      });
      window.addEventListener("keyup", (e) => this.keys.delete(e.code));
      
      window.addEventListener("gamepadconnected", (e) => {
        if (this.gamepadIndex === null) {
          this.gamepadIndex = e.gamepad.index;
          console.log(`Gamepad connected: ${e.gamepad.id}`);
        }
      });
      
      window.addEventListener("gamepaddisconnected", (e) => {
        if (this.gamepadIndex === e.gamepad.index) {
          this.gamepadIndex = null;
          console.log(`Gamepad disconnected`);
        }
      });
      
      if (canvas) {
        this.canvas = canvas;
        canvas.addEventListener('mousemove', (e) => {
          const rect = canvas.getBoundingClientRect();
          this.mouseX = Math.floor((e.clientX - rect.left) / (rect.width / canvas.width));
          this.mouseY = Math.floor((e.clientY - rect.top) / (rect.height / canvas.height));
        });
        canvas.addEventListener('mousedown', (e) => this.mouseButtons.add(e.button));
        canvas.addEventListener('mouseup', (e) => this.mouseButtons.delete(e.button));
        canvas.addEventListener('contextmenu', (e) => e.preventDefault());
        
        // Touch events
        canvas.addEventListener('touchstart', (e) => {
          e.preventDefault();
          const rect = canvas.getBoundingClientRect();
          for (let i = 0; i < e.changedTouches.length; i++) {
            const touch = e.changedTouches[i];
            const tx = Math.floor((touch.clientX - rect.left) / (rect.width / canvas.width));
            const ty = Math.floor((touch.clientY - rect.top) / (rect.height / canvas.height));
            this.touches.set(touch.identifier, { x: tx, y: ty });
            
            // Map first touch to mouse for convenience
            if (i === 0) {
              this.mouseX = tx;
              this.mouseY = ty;
              this.mouseButtons.add(0);
            }
          }
        }, { passive: false });
        
        canvas.addEventListener('touchmove', (e) => {
          e.preventDefault();
          const rect = canvas.getBoundingClientRect();
          for (let i = 0; i < e.changedTouches.length; i++) {
            const touch = e.changedTouches[i];
            const tx = Math.floor((touch.clientX - rect.left) / (rect.width / canvas.width));
            const ty = Math.floor((touch.clientY - rect.top) / (rect.height / canvas.height));
            this.touches.set(touch.identifier, { x: tx, y: ty });
            
            if (i === 0) {
              this.mouseX = tx;
              this.mouseY = ty;
            }
          }
        }, { passive: false });
        
        canvas.addEventListener('touchend', (e) => {
          e.preventDefault();
          for (let i = 0; i < e.changedTouches.length; i++) {
            const touch = e.changedTouches[i];
            this.touches.delete(touch.identifier);
            
            if (i === 0) {
              this.mouseButtons.delete(0);
            }
          }
        }, { passive: false });
        
        canvas.addEventListener('touchcancel', (e) => {
          e.preventDefault();
          for (let i = 0; i < e.changedTouches.length; i++) {
            const touch = e.changedTouches[i];
            this.touches.delete(touch.identifier);
            
            if (i === 0) {
              this.mouseButtons.delete(0);
            }
          }
        }, { passive: false });
      }
    }
  }

  update() {
    this.previousKeys = new Set(this.keys);
    this.previousMouseButtons = new Set(this.mouseButtons);
    this.characterBuffer = [];
    
    this.previousTouches.clear();
    for (const [id, pos] of this.touches.entries()) {
      this.previousTouches.set(id, { ...pos });
    }
    
    this.previousGamepadButtons = [...this.gamepadButtons];
    
    if (this.gamepadIndex !== null) {
      const gamepad = navigator.getGamepads()[this.gamepadIndex];
      if (gamepad) {
        this.gamepadButtons = gamepad.buttons.map(b => b.pressed);
        this.gamepadAxes = [...gamepad.axes];
      }
    }
  }

  isDown(code: string): boolean {
    return this.keys.has(code);
  }

  isJustPressed(code: string): boolean {
    return this.keys.has(code) && !this.previousKeys.has(code);
  }

  isJustReleased(code: string): boolean {
    return !this.keys.has(code) && this.previousKeys.has(code);
  }

  isMouseDown(button: number = 0): boolean {
    return this.mouseButtons.has(button);
  }

  isMouseJustPressed(button: number = 0): boolean {
    return this.mouseButtons.has(button) && !this.previousMouseButtons.has(button);
  }

  isMouseJustReleased(button: number = 0): boolean {
    return !this.mouseButtons.has(button) && this.previousMouseButtons.has(button);
  }
  
  isGamepadButtonDown(button: number): boolean {
    return !!this.gamepadButtons[button];
  }
  
  isGamepadButtonJustPressed(button: number): boolean {
    return !!this.gamepadButtons[button] && !this.previousGamepadButtons[button];
  }
  
  getGamepadAxis(axis: number): number {
    return this.gamepadAxes[axis] || 0;
  }
  
  isTouchDown(id: number): boolean {
    return this.touches.has(id);
  }
  
  isTouchJustPressed(id: number): boolean {
    return this.touches.has(id) && !this.previousTouches.has(id);
  }
  
  isTouchJustReleased(id: number): boolean {
    return !this.touches.has(id) && this.previousTouches.has(id);
  }
  
  getTouch(id: number): { x: number, y: number } | undefined {
    return this.touches.get(id);
  }
  
  getAllTouches(): Map<number, { x: number, y: number }> {
    return this.touches;
  }
}
