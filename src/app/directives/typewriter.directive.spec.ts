import { Component } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { TypewriterDirective } from './typewriter.directive';
@Component({template:'<span appTypewriter [typewriterWords]="words"></span>'})
class HostComponent { readonly words=['Full Stack Developer.','Software Developer.']; }
describe('TypewriterDirective',()=>{
  it('cleans its timer and stops writing after destruction',fakeAsync(()=>{
    TestBed.configureTestingModule({declarations:[HostComponent,TypewriterDirective]});
    const original=window.IntersectionObserver;
    Object.defineProperty(window,'IntersectionObserver',{value:undefined,configurable:true});
    try{
      const fixture=TestBed.createComponent(HostComponent);fixture.detectChanges();
      const slot=fixture.nativeElement.querySelector('span') as HTMLElement;
      expect(slot.getAttribute('aria-hidden')).toBe('true');
      fixture.destroy();const text=slot.textContent;
      tick(3000);expect(slot.textContent).toBe(text);
    }finally{Object.defineProperty(window,'IntersectionObserver',{value:original,configurable:true});}
  }));
});