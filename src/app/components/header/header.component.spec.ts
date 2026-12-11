import { TestBed } from '@angular/core/testing';
import { NgZone } from '@angular/core';
import { By } from '@angular/platform-browser';
import { HeaderComponent } from './header.component';
import { TranslatePipe } from '../../i18n/translate.pipe';
import { LocaleService } from '../../i18n/locale.service';
describe('HeaderComponent navigation',()=>{
  it('opens the complete mobile menu and returns focus on Escape',()=>{
    TestBed.configureTestingModule({declarations:[HeaderComponent],imports:[TranslatePipe]});
    TestBed.inject(LocaleService).setLocale('es');
    const fixture=TestBed.createComponent(HeaderComponent);fixture.detectChanges();
    const toggle=fixture.nativeElement.querySelector('#menu-toggle') as HTMLButtonElement;
    toggle.click();fixture.detectChanges();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    const links=Array.from(fixture.nativeElement.querySelectorAll('#main-navigation a')) as HTMLAnchorElement[];
    expect(links.map(link=>link.getAttribute('href'))).toEqual(['#hero','#about','#experience','#projects','#education','#skills','#capabilities','#contact']);
    expect(links.length).toBe(8);
    document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));fixture.detectChanges();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(fixture.nativeElement.querySelector('#main-navigation')).toBeNull();
    expect(document.activeElement).toBe(toggle);
  });

  it('tracks geometric sections in parallel rows without overriding a clicked visible module',()=>{
    const originalObserver=Object.getOwnPropertyDescriptor(window,'IntersectionObserver');
    let notify: IntersectionObserverCallback | undefined;
    Object.defineProperty(window,'IntersectionObserver',{configurable:true,writable:true,value:class {
      constructor(callback:IntersectionObserverCallback){ notify=callback; }
      observe():void {}
      disconnect():void {}
    }});
    const raf=spyOn(window,'requestAnimationFrame').and.callFake(callback=>{ scheduled=callback; return 1; });
    let scheduled:FrameRequestCallback | undefined;
    const main=document.createElement('main');
    const ids=['hero','about','experience','projects','skills','capabilities','education','contact'];
    const bounds:Record<string,[number,number]>={
      hero:[-1900,-1600],about:[-1500,-1200],experience:[-1100,-800],projects:[-700,-500],
      skills:[-170,430],capabilities:[-20,550],education:[130,750],contact:[-470,600]
    };
    for(const id of ids){
      const section=document.createElement('section');section.id=id;
      spyOn(section,'getBoundingClientRect').and.callFake(()=>({top:bounds[id][0],bottom:bounds[id][1],left:0,right:500,width:500,height:bounds[id][1]-bounds[id][0],x:0,y:bounds[id][0],toJSON:()=>({})}));
      main.appendChild(section);
    }
    document.body.appendChild(main);
    let fixture:ReturnType<typeof TestBed.createComponent<HeaderComponent>> | undefined;
    try {
      TestBed.configureTestingModule({declarations:[HeaderComponent],imports:[TranslatePipe]});
      TestBed.inject(LocaleService).setLocale('es');
      fixture=TestBed.createComponent(HeaderComponent);fixture.detectChanges();
      const header=fixture.componentInstance;
      fixture.autoDetectChanges();
      // Native IntersectionObserver callbacks can run outside Angular. Assert the
      // public indicator updates without a later event or manual detectChanges.
      TestBed.inject(NgZone).runOutsideAngular(()=>{
        notify?.([] as IntersectionObserverEntry[],{} as IntersectionObserver);
        scheduled?.(0);scheduled=undefined;
      });
      expect(fixture.nativeElement.querySelector('.rail-nav a[href="#education"]')?.getAttribute('aria-current')).toBe('location');
      const line=Math.max(140,window.innerHeight*.3);
      const tick=()=>{ notify?.([] as IntersectionObserverEntry[],{} as IntersectionObserver); scheduled?.(0); scheduled=undefined; fixture?.detectChanges(); };
      // The same activation path is used by keyboard-operated navigation links.
      for(const id of ids){
        const previous=bounds[id];bounds[id]=[line-5,line+5];
        fixture.debugElement.query(By.css(`.rail-nav a[href="#${id}"]`)).triggerEventHandler('click',new MouseEvent('click',{bubbles:true,cancelable:true}));
        tick();
        expect(header.active).toBe(id);
        expect(fixture.nativeElement.querySelector(`.rail-nav a[href="#${id}"]`)?.getAttribute('aria-current')).toBe('location');
        bounds[id]=previous;
      }
      // All parallel sections extend beyond the tracking line, including contact,
      // whose top starts much earlier than education's.
      bounds['skills'][1]=bounds['capabilities'][1]=bounds['education'][1]=bounds['contact'][1]=line+400;
      document.dispatchEvent(new WheelEvent('wheel'));
      header.active='projects';tick();
      expect(header.active).toBe('education');
      for(const id of ['skills','capabilities','education','contact']){
        header.onNavigate(id);tick();
        expect(header.active).toBe(id);
        expect(fixture.nativeElement.querySelector(`.rail-nav a[href="#${id}"]`)?.getAttribute('aria-current')).toBe('location');
      }
      // A short final module can be visible below the tracking line near the
      // document bottom, even though the browser cannot scroll it any higher.
      bounds['contact']=[line+20,window.innerHeight-10];
      header.onNavigate('contact');tick();
      expect(header.active).toBe('contact');
      expect(fixture.nativeElement.querySelector('.rail-nav a[href="#contact"]')?.getAttribute('aria-current')).toBe('location');
      // Explicit manual scroll releases click preference; geometry resumes.
      document.dispatchEvent(new WheelEvent('wheel'));tick();
      expect(header.active).toBe('education');
      header.onNavigate('contact');tick();
      bounds['contact']=[window.innerHeight+1,window.innerHeight+100];
      tick();
      expect(header.active).toBe('education');
      // Footer/native anchors must also retain the requested short last panel.
      bounds['contact']=[line+20,window.innerHeight-10];
      window.dispatchEvent(new HashChangeEvent('hashchange',{newURL:window.location.href.split('#')[0]+'#contact'}));
      tick();
      expect(fixture.nativeElement.querySelector('.rail-nav a[href="#contact"]')?.getAttribute('aria-current')).toBe('location');
      expect(raf).toHaveBeenCalled();
      expect(fixture.nativeElement.querySelectorAll('.rail-nav a[href^="#"]').length).toBe(8);
    } finally {
      fixture?.destroy();main.remove();
      if(originalObserver) Object.defineProperty(window,'IntersectionObserver',originalObserver);
      else Reflect.deleteProperty(window,'IntersectionObserver');
    }
  });
});