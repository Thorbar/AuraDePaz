import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MainCandleComponent } from './main-candle.component';

describe('MainCandleComponent', () => {
  let component: MainCandleComponent;
  let fixture: ComponentFixture<MainCandleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MainCandleComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MainCandleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
