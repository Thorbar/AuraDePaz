import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VelasNavidadComponent } from './velas-navidad.component';

describe('VelasNavidadComponent', () => {
  let component: VelasNavidadComponent;
  let fixture: ComponentFixture<VelasNavidadComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [VelasNavidadComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VelasNavidadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
