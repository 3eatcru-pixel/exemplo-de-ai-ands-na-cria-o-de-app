export class UIElement {
  constructor(
    public x: number,
    public y: number,
    public width: number,
    public height: number,
    public isVisible: boolean = true
  ) {}
}

export class UIText {
  constructor(
    public text: string,
    public font: string = '16px monospace',
    public color: string = '#ffffff'
  ) {}
}

export class UIButton {
  public isHovered: boolean = false;
  public isPressed: boolean = false;

  constructor(
    public text: string,
    public defaultColor: string = '#27272A',
    public hoverColor: string = '#3F3F46',
    public pressedColor: string = '#18181B',
    public textColor: string = '#ffffff',
    public onClick?: () => void
  ) {}
}

export class UICheckbox {
  public isHovered: boolean = false;

  constructor(
    public checked: boolean = false,
    public label: string = '',
    public defaultColor: string = '#1E1E24',
    public checkedColor: string = '#6366F1',
    public textColor: string = '#ffffff',
    public onToggle?: (checked: boolean) => void
  ) {}
}

export class UISlider {
  public isHovered: boolean = false;
  public isDragging: boolean = false;

  constructor(
    public value: number = 0.5, // 0.0 to 1.0
    public label: string = '',
    public trackColor: string = '#27272A',
    public thumbColor: string = '#6366F1',
    public textColor: string = '#ffffff',
    public onChange?: (value: number) => void
  ) {}
}

export class UIProgressBar {
  constructor(
    public progress: number = 0.0, // 0.0 to 1.0
    public text: string = '',
    public trackColor: string = '#18181B',
    public fillColor: string = '#10B981',
    public textColor: string = '#ffffff'
  ) {}
}

export class UITextInput {
  public isHovered: boolean = false;
  public isFocused: boolean = false;
  public cursorBlinkTimer: number = 0;
  public showCursor: boolean = true;

  constructor(
    public text: string = '',
    public placeholder: string = 'Type here...',
    public defaultColor: string = '#18181B',
    public focusColor: string = '#27272A',
    public textColor: string = '#ffffff',
    public placeholderColor: string = '#71717A',
    public onTextChange?: (text: string) => void
  ) {}
}
