import { Directive,ElementRef ,Renderer2,HostListener} from '@angular/core';

@Directive({
  selector: '[appZoomAndDarkMode]',
})
export class ZoomAndDarkMode {
    constructor(private el: ElementRef, private renderer: Renderer2) {}

  @HostListener('mouseenter')
  onMouseEnter() {
    this.renderer.setStyle(this.el.nativeElement, 'transform', 'scale(1.2)');
    this.renderer.setStyle(this.el.nativeElement, 'transition', '0.8s');
  }

  @HostListener('mouseleave')
  onMouseLeave() {
    this.renderer.setStyle(this.el.nativeElement, 'transform', 'scale(1)');
  }
}
