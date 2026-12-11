import { AfterViewInit, Directive, ElementRef, Input, OnDestroy, Renderer2 } from '@angular/core';
@Directive({selector:'[appTypewriter]'})
export class TypewriterDirective implements AfterViewInit, OnDestroy {
  @Input() typewriterWords:readonly string[]=[];
  private observer?:IntersectionObserver;
  private media?:MediaQueryList;
  private timer?:ReturnType<typeof setTimeout>;
  private visible=true;
  private destroyed=false;
  private word=0;
  private position=0;
  private deleting=false;
  private readonly onMediaChange=():void=>this.refresh();
  constructor(private element:ElementRef<HTMLElement>,private renderer:Renderer2){}
  ngAfterViewInit():void {
    this.media=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):undefined;
    this.media?.addEventListener('change',this.onMediaChange);
    this.renderer.setAttribute(this.element.nativeElement,'aria-hidden','true');
    this.render(this.typewriterWords[0] ?? '');
    if(typeof IntersectionObserver==='function'){
      this.visible=false;
      this.observer=new IntersectionObserver(entries=>{this.visible=entries.some(entry=>entry.isIntersecting);this.refresh();});
      this.observer.observe(this.element.nativeElement);
    }
    this.refresh();
  }
  private render(value:string):void{this.renderer.setProperty(this.element.nativeElement,'textContent',value);}
  private refresh():void{
    this.stop();
    if(this.destroyed)return;
    if(this.media?.matches){this.render(this.typewriterWords[0] ?? '');return;}
    if(this.visible&&this.typewriterWords.length>0)this.schedule(300);
  }
  private schedule(delay:number):void{this.timer=setTimeout(()=>this.tick(),delay);}
  private tick():void{
    if(this.destroyed||!this.visible||this.media?.matches)return;
    const current=this.typewriterWords[this.word];
    if(!current)return;
    if(this.deleting)this.position=Math.max(0,this.position-1);
    else this.position=Math.min(current.length,this.position+1);
    this.render(current.slice(0,this.position));
    if(this.position===current.length&&!this.deleting){this.deleting=true;this.schedule(1700);return;}
    if(this.position===0&&this.deleting){this.deleting=false;this.word=(this.word+1)%this.typewriterWords.length;this.schedule(260);return;}
    this.schedule(this.deleting?38:78);
  }
  private stop():void{if(this.timer!==undefined){clearTimeout(this.timer);this.timer=undefined;}}
  ngOnDestroy():void{this.destroyed=true;this.stop();this.observer?.disconnect();this.media?.removeEventListener('change',this.onMediaChange);}
}