import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CountUpDirective } from './count-up.directive';
import { Typewriter } from './typewriter';

@Component({
  imports: [CountUpDirective, Typewriter],
  template: `
    <span data-testid="a" appCountUp=">92%"></span>
    <span data-testid="b" appCountUp="7.68 / 10"></span>
    <app-typewriter [words]="['AI/ML Engineer', 'Data Engineer']" />
  `,
})
class Host {}

describe('motion helpers', () => {
  it('count-up renders the real final value (no flash of zero)', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[data-testid="a"]')!.textContent).toBe('>92%');
    expect(el.querySelector('[data-testid="b"]')!.textContent).toBe('7.68 / 10');
  });

  it('typewriter exposes every phrase to screen readers', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const sr = (fixture.nativeElement as HTMLElement).querySelector('app-typewriter .sr-only')!;
    expect(sr.textContent).toBe('AI/ML Engineer, Data Engineer');
  });
});
