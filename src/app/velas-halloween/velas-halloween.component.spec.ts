import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VelasHalloweenComponent } from './velas-halloween.component';

describe('VelasHalloweenComponent', () => {
  let component: VelasHalloweenComponent;
  let fixture: ComponentFixture<VelasHalloweenComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [VelasHalloweenComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VelasHalloweenComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
