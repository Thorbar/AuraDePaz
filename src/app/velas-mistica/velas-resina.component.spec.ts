import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VelasResinaComponent } from './velas-resina.component';

describe('VelasResinaComponent', () => {
  let component: VelasResinaComponent;
  let fixture: ComponentFixture<VelasResinaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [VelasResinaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VelasResinaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
