import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { RevealDirective } from './reveal.directive';
@Component({template:'<div appReveal="left">Contenido</div>'})
class HostComponent {}
describe('RevealDirective',()=>{
  it('exposes content when IntersectionObserver is unavailable',()=>{
    const original=window.IntersectionObserver;
    Object.defineProperty(window,'IntersectionObserver',{value:undefined,configurable:true});
    try{
      TestBed.configureTestingModule({declarations:[HostComponent,RevealDirective]});
      const fixture=TestBed.createComponent(HostComponent);fixture.detectChanges();
      const node=fixture.nativeElement.querySelector('div') as HTMLElement;
      expect(node.classList.contains('reveal-left')).toBeTrue();
      expect(node.classList.contains('is-in-view')).toBeTrue();
      expect(node.classList.contains('has-revealed')).toBeTrue();
    }finally{Object.defineProperty(window,'IntersectionObserver',{value:original,configurable:true});}
  });
  it('keeps revealed content visible when offscreen, pauses motion and disconnects on destroy',()=>{
    const original=window.IntersectionObserver;
    let instance: MockObserver | undefined;
    class MockObserver implements IntersectionObserver {
      readonly root=null;
      readonly rootMargin='0px';
      readonly thresholds=[0];
      disconnected=false;
      constructor(private callback:IntersectionObserverCallback){instance=this;}
      observe(_target:Element):void{}
      unobserve(_target:Element):void{}
      disconnect():void{this.disconnected=true;}
      takeRecords():IntersectionObserverEntry[]{return [];}
      emit(target:Element,isIntersecting:boolean):void{
        this.callback([{target,isIntersecting} as IntersectionObserverEntry],this);
      }
    }
    Object.defineProperty(window,'IntersectionObserver',{value:MockObserver,configurable:true});
    // Exercise the observer path independently of the Windows host motion preference.
    spyOn(window, 'matchMedia').and.callFake(query => ({
      matches: false, media: query, onchange: null,
      addListener: () => undefined, removeListener: () => undefined,
      addEventListener: () => undefined, removeEventListener: () => undefined,
      dispatchEvent: () => true
    }));
    try{
      TestBed.configureTestingModule({declarations:[HostComponent,RevealDirective]});
      const fixture=TestBed.createComponent(HostComponent);fixture.detectChanges();
      const node=fixture.nativeElement.querySelector('div') as HTMLElement;
      expect(node.classList.contains('has-revealed')).toBeFalse();
      expect(instance).toBeDefined();
      instance!.emit(node,true);
      expect(node.classList.contains('has-revealed')).toBeTrue();
      expect(node.classList.contains('is-in-view')).toBeTrue();
      instance!.emit(node,false);
      expect(node.classList.contains('has-revealed')).toBeTrue();
      expect(node.classList.contains('is-in-view')).toBeFalse();
      fixture.destroy();
      expect(instance!.disconnected).toBeTrue();
    }finally{Object.defineProperty(window,'IntersectionObserver',{value:original,configurable:true});}
  });
});