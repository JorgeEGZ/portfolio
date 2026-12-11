import { AfterViewInit, Directive, ElementRef, Input, OnDestroy, Renderer2 } from '@angular/core';
@Directive({selector:'[appReveal]'})
export class RevealDirective implements AfterViewInit, OnDestroy {
  @Input() appReveal:'fade'|'up'|'left'|'right'='fade';
  private observer?:IntersectionObserver;
  constructor(private element:ElementRef<HTMLElement>,private renderer:Renderer2){}
  ngAfterViewInit():void {
    const el=this.element.nativeElement;
    this.renderer.addClass(el,'reveal');
    this.renderer.addClass(el,'reveal-'+this.appReveal);
    if(typeof IntersectionObserver==='undefined'||typeof matchMedia==='undefined'||matchMedia('(prefers-reduced-motion: reduce)').matches){
      this.renderer.addClass(el,'has-revealed');
      this.renderer.addClass(el,'is-in-view');return;
    }
    this.observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(entry.isIntersecting){
          this.renderer.addClass(el,'has-revealed');
          this.renderer.addClass(el,'is-in-view');
        }
        else this.renderer.removeClass(el,'is-in-view');
      }
    },{threshold:0.08});
    this.observer.observe(el);
  }
  ngOnDestroy():void{this.observer?.disconnect();}
}