import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateCandleComponent } from './create-candle.component';

describe('CreateCandleComponent', () => {
  let component: CreateCandleComponent;
  let fixture: ComponentFixture<CreateCandleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CreateCandleComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreateCandleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
