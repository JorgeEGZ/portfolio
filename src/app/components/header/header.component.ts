import { AfterViewInit, Component, ElementRef, EventEmitter, HostListener, NgZone, OnDestroy, Output, ViewChild } from '@angular/core';
@Component({selector:'app-header',templateUrl:'./header.component.html',styleUrls:['./header.component.scss']})
export class HeaderComponent implements AfterViewInit, OnDestroy {
  @Output() navigateToSection = new EventEmitter<string>();
  @ViewChild('menuToggle') menuToggle?: ElementRef<HTMLButtonElement>;
  readonly navigationItems = [
    {id:'hero',label:'Inicio',code:'01',icon:'⌂'}, {id:'about',label:'Perfil',code:'02',icon:'♙'},
    {id:'experience',label:'Experiencia',code:'03',icon:'▣'}, {id:'projects',label:'Proyectos',code:'04',icon:'◇'},
    {id:'education',label:'Formación',code:'05',icon:'▤'}, {id:'skills',label:'Stack tecnológico',code:'06',icon:'⬡'},
    {id:'capabilities',label:'Capacidades',code:'07',icon:'✧'}, {id:'contact',label:'Contacto',code:'08',icon:'✉'}
  ];
  active='hero';
  isMobileMenuOpen=false;
  private observer?:IntersectionObserver;
  private frame=0;
  private navigationPreference?:{id:string;seen:boolean;expiresAt:number};
  constructor(private readonly zone:NgZone) {}
  private setActive(id:string):void {
    // IntersectionObserver is not guaranteed to run inside Angular's zone.
    if(this.active!==id) this.zone.run(()=>{this.active=id;});
  }
  @HostListener('window:hashchange',['$event'])
  onHashChange(event:HashChangeEvent):void {
    const id=new URL(event.newURL || window.location.href).hash.slice(1);
    if(!this.navigationItems.some(item=>item.id===id)) return;
    this.navigationPreference={id,seen:false,expiresAt:Date.now()+4000};
    this.setActive(id);
  }
  ngAfterViewInit():void {
    if(typeof IntersectionObserver==='undefined') return;
    this.observer=new IntersectionObserver(()=>{
      if(this.frame) return;
      this.frame=requestAnimationFrame(()=>{
        this.frame=0;
        const line=Math.max(140,window.innerHeight*.3);
        // Read every rectangle once per observer frame: parallel grid panels can
        // occupy the same vertical band despite being far apart in DOM order.
        const sections=Array.from(document.querySelectorAll<HTMLElement>('main > section'),section=>({
          id:section.id,rect:section.getBoundingClientRect()
        }));
        const preferred=sections.find(section=>section.id===this.navigationPreference?.id);
        if(this.navigationPreference){
          if(!this.navigationPreference.seen && Date.now()>this.navigationPreference.expiresAt){
            this.navigationPreference=undefined;
          } else if(preferred && preferred.rect.top<window.innerHeight && preferred.rect.bottom>0){
            this.navigationPreference.seen=true;
            this.setActive(preferred.id);
            return;
          } else if(this.navigationPreference.seen){
            this.navigationPreference=undefined;
          } else {
            // Smooth scrolling may not have brought the target onscreen yet.
            return;
          }
        }
        const selected=sections.find(section=>section.id===this.active);
        if(selected && selected.rect.top<=line && selected.rect.bottom>=line) return;
        const visibleStarted=sections.filter(section=>section.rect.top<=line && section.rect.bottom>0);
        const nearest=visibleStarted.reduce<(typeof sections)[number] | undefined>((best,section)=>
          !best || section.rect.top>best.rect.top ? section : best,undefined);
        if(nearest) this.setActive(nearest.id);
      });
    },{rootMargin:'-10% 0px -45% 0px'});
    document.querySelectorAll('main > section').forEach(section=>this.observer?.observe(section));
  }
  ngOnDestroy():void {this.observer?.disconnect();cancelAnimationFrame(this.frame);}
  onNavigate(id:string):void {this.navigationPreference={id,seen:false,expiresAt:Date.now()+4000};this.active=id;this.isMobileMenuOpen=false;this.navigateToSection.emit(id);queueMicrotask(()=>document.getElementById(id)?.focus({preventScroll:true}));}
  @HostListener('document:wheel')
  @HostListener('document:touchstart')
  @HostListener('document:pointerdown')
  clearNavigationPreference():void {this.navigationPreference=undefined;}
  @HostListener('document:keydown',['$event'])
  clearOnScrollKey(event:KeyboardEvent):void {
    const target=event.target as HTMLElement | null;
    if(target?.isContentEditable || ['INPUT','TEXTAREA','SELECT'].includes(target?.tagName ?? '')) return;
    if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' ','Spacebar'].includes(event.key)) this.clearNavigationPreference();
  }
  toggleMenu():void {this.isMobileMenuOpen=!this.isMobileMenuOpen;}
  @HostListener('document:keydown.escape')
  closeMenu():void {if(this.isMobileMenuOpen){this.isMobileMenuOpen=false;this.menuToggle?.nativeElement.focus();}}
}
