import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DynamicButtons } from './dynamic-buttons';

describe('DynamicButtons', () => {
  let component: DynamicButtons;
  let fixture: ComponentFixture<DynamicButtons>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DynamicButtons],
    }).compileComponents();

    fixture = TestBed.createComponent(DynamicButtons);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
