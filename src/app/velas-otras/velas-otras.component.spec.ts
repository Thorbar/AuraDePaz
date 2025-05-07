import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VelasOtrasComponent } from './velas-otras.component';

describe('VelasOtrasComponent', () => {
  let component: VelasOtrasComponent;
  let fixture: ComponentFixture<VelasOtrasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [VelasOtrasComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VelasOtrasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
