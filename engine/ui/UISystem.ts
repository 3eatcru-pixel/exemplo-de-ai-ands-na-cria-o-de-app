import { System, World, Entity } from '../ecs';
import { Renderer } from '../renderer/Renderer';
import { InputState } from '../input/InputState';
import { UIElement, UIText, UIButton, UICheckbox, UISlider, UIProgressBar, UITextInput } from './UIComponents';

export class UISystem extends System {
  constructor(private renderer: Renderer, private input: InputState) {
    super();
  }

  update(world: World, dt: number): void {
    const entities = world.query(UIElement);

    for (const entity of entities) {
      const element = world.getComponent(entity, UIElement)!;
      if (!element.isVisible) continue;

      // 1. UIButton Logic
      const button = world.getComponent(entity, UIButton);
      if (button) {
        const isHovered = this.input.mouseX >= element.x && this.input.mouseX <= element.x + element.width &&
                          this.input.mouseY >= element.y && this.input.mouseY <= element.y + element.height;
        
        button.isHovered = isHovered;
        const isPressed = isHovered && this.input.isMouseDown(0);
        
        if (isHovered && this.input.isMouseJustReleased(0) && button.isPressed) {
          if (button.onClick) button.onClick();
        }
        
        button.isPressed = isPressed;
      }

      // 2. UICheckbox Logic
      const checkbox = world.getComponent(entity, UICheckbox);
      if (checkbox) {
        const isHovered = this.input.mouseX >= element.x && this.input.mouseX <= element.x + element.width &&
                          this.input.mouseY >= element.y && this.input.mouseY <= element.y + element.height;
        
        checkbox.isHovered = isHovered;
        
        if (isHovered && this.input.isMouseJustReleased(0)) {
          checkbox.checked = !checkbox.checked;
          if (checkbox.onToggle) checkbox.onToggle(checkbox.checked);
        }
      }

      // 3. UISlider Logic
      const slider = world.getComponent(entity, UISlider);
      if (slider) {
        const isHovered = this.input.mouseX >= element.x && this.input.mouseX <= element.x + element.width &&
                          this.input.mouseY >= element.y && this.input.mouseY <= element.y + element.height;
        
        slider.isHovered = isHovered;

        if (isHovered && this.input.isMouseJustPressed(0)) {
          slider.isDragging = true;
        }

        if (slider.isDragging) {
          if (!this.input.isMouseDown(0)) {
            slider.isDragging = false;
          } else {
            // Calculate relative slider value based on mouse X position
            const relativeX = this.input.mouseX - element.x;
            const newValue = Math.max(0.0, Math.min(1.0, relativeX / element.width));
            slider.value = newValue;
            if (slider.onChange) slider.onChange(newValue);
          }
        }
      }

      // 4. UITextInput Logic
      const inputField = world.getComponent(entity, UITextInput);
      if (inputField) {
        const isHovered = this.input.mouseX >= element.x && this.input.mouseX <= element.x + element.width &&
                          this.input.mouseY >= element.y && this.input.mouseY <= element.y + element.height;
        
        inputField.isHovered = isHovered;

        if (this.input.isMouseJustReleased(0)) {
          inputField.isFocused = isHovered;
        }

        if (inputField.isFocused) {
          // Blink Cursor
          inputField.cursorBlinkTimer += dt;
          if (inputField.cursorBlinkTimer >= 0.5) {
            inputField.showCursor = !inputField.showCursor;
            inputField.cursorBlinkTimer = 0;
          }

          // Read Key input buffer
          if (this.input.characterBuffer.length > 0) {
            let updated = false;
            for (const char of this.input.characterBuffer) {
              if (char === 'Backspace') {
                if (inputField.text.length > 0) {
                  inputField.text = inputField.text.slice(0, -1);
                  updated = true;
                }
              } else if (char === 'Enter') {
                inputField.isFocused = false; // Blur focus on Enter
              } else if (char.length === 1) {
                inputField.text += char;
                updated = true;
              }
            }
            if (updated && inputField.onTextChange) {
              inputField.onTextChange(inputField.text);
            }
          }
        } else {
          inputField.showCursor = false;
        }
      }
    }
  }

  renderUI(world: World): void {
    const entities = world.query(UIElement);
    
    for (const entity of entities) {
      const element = world.getComponent(entity, UIElement)!;
      if (!element.isVisible) continue;

      const button = world.getComponent(entity, UIButton);
      const text = world.getComponent(entity, UIText);
      const checkbox = world.getComponent(entity, UICheckbox);
      const slider = world.getComponent(entity, UISlider);
      const progress = world.getComponent(entity, UIProgressBar);
      const inputField = world.getComponent(entity, UITextInput);

      // --- Button Rendering ---
      if (button) {
        const color = button.isPressed ? button.pressedColor : 
                      button.isHovered ? button.hoverColor : 
                      button.defaultColor;

        // Draw outer subtle highlight / border
        this.renderer.drawRect(element.x - 1, element.y - 1, element.width + 2, element.height + 2, '#3F3F46');
        this.renderer.drawRect(element.x, element.y, element.width, element.height, color);
        
        // Draw text centered
        if (button.text) {
          const charWidth = 9; // Approximate px width for 16px monospace
          const textWidth = button.text.length * charWidth;
          const textX = element.x + (element.width / 2) - (textWidth / 2);
          const textY = element.y + (element.height / 2) - 6;
          this.renderer.drawText(button.text, textX, textY, '16px monospace', button.textColor);
        }
      } 
      
      // --- Simple Text Rendering ---
      else if (text) {
        this.renderer.drawText(text.text, element.x, element.y, text.font, text.color);
      } 
      
      // --- Checkbox Rendering ---
      else if (checkbox) {
        const boxSize = 16;
        const boxY = element.y + (element.height - boxSize) / 2;
        
        // Draw checkbox square border & fill
        const boxColor = checkbox.isHovered ? '#27272A' : checkbox.defaultColor;
        this.renderer.drawRect(element.x, boxY, boxSize, boxSize, '#3F3F46'); // Border
        this.renderer.drawRect(element.x + 1, boxY + 1, boxSize - 2, boxSize - 2, boxColor); // Box fill
        
        if (checkbox.checked) {
          // Draw checkmark fill (inner colored rect)
          this.renderer.drawRect(element.x + 4, boxY + 4, boxSize - 8, boxSize - 8, checkbox.checkedColor);
        }

        // Draw label
        if (checkbox.label) {
          this.renderer.drawText(checkbox.label, element.x + boxSize + 8, element.y + (element.height / 2) - 6, '14px monospace', checkbox.textColor);
        }
      } 
      
      // --- Slider Rendering ---
      else if (slider) {
        const trackHeight = 6;
        const trackY = element.y + (element.height - trackHeight) / 2;
        
        // Draw track
        this.renderer.drawRect(element.x, trackY, element.width, trackHeight, slider.trackColor);
        this.renderer.drawRect(element.x, trackY - 1, element.width, 1, '#18181B'); // Top shadow of track
        
        // Draw thumb button
        const thumbWidth = 10;
        const thumbHeight = element.height;
        const thumbX = element.x + slider.value * (element.width - thumbWidth);
        const thumbColor = slider.isDragging ? '#818CF8' : (slider.isHovered ? '#4F46E5' : slider.thumbColor);
        
        // Border
        this.renderer.drawRect(thumbX - 1, element.y - 1, thumbWidth + 2, thumbHeight + 2, '#3F3F46');
        this.renderer.drawRect(thumbX, element.y, thumbWidth, thumbHeight, thumbColor);

        // Draw label above slider
        if (slider.label) {
          const valPercent = Math.round(slider.value * 100) + '%';
          const sliderText = `${slider.label}: ${valPercent}`;
          this.renderer.drawText(sliderText, element.x, element.y - 12, '12px monospace', slider.textColor);
        }
      } 
      
      // --- Progress Bar Rendering ---
      else if (progress) {
        // Outer Border
        this.renderer.drawRect(element.x - 1, element.y - 1, element.width + 2, element.height + 2, '#27272A');
        // Track
        this.renderer.drawRect(element.x, element.y, element.width, element.height, progress.trackColor);
        // Fill
        const fillWidth = element.width * Math.max(0.0, Math.min(1.0, progress.progress));
        if (fillWidth > 0) {
          this.renderer.drawRect(element.x, element.y, fillWidth, element.height, progress.fillColor);
        }

        // Draw text overlay centered
        if (progress.text) {
          const charWidth = 8;
          const textWidth = progress.text.length * charWidth;
          const textX = element.x + (element.width / 2) - (textWidth / 2);
          const textY = element.y + (element.height / 2) - 6;
          this.renderer.drawText(progress.text, textX, textY, '14px monospace', progress.textColor);
        }
      } 
      
      // --- Text Input Rendering ---
      else if (inputField) {
        const bgColor = inputField.isFocused ? inputField.focusColor : inputField.defaultColor;
        const borderColor = inputField.isFocused ? '#6366F1' : (inputField.isHovered ? '#52525B' : '#27272A');

        // Draw background box with outline
        this.renderer.drawRect(element.x - 1, element.y - 1, element.width + 2, element.height + 2, borderColor);
        this.renderer.drawRect(element.x, element.y, element.width, element.height, bgColor);

        const textX = element.x + 8;
        const textY = element.y + (element.height / 2) - 6;

        // Render input text or placeholder
        if (inputField.text.length > 0) {
          this.renderer.drawText(inputField.text, textX, textY, '14px monospace', inputField.textColor);
          
          // Draw blinking cursor at the end
          if (inputField.showCursor) {
            const charWidth = 8.4; // 14px monospace approx char width
            const cursorX = textX + inputField.text.length * charWidth;
            this.renderer.drawLine(cursorX, element.y + 4, cursorX, element.y + element.height - 4, '#6366F1', 1.5);
          }
        } else {
          this.renderer.drawText(inputField.placeholder, textX, textY, '14px monospace', inputField.placeholderColor);
          
          // Draw blinking cursor at the start
          if (inputField.showCursor) {
            this.renderer.drawLine(textX, element.y + 4, textX, element.y + element.height - 4, '#6366F1', 1.5);
          }
        }
      }
    }
  }
}
