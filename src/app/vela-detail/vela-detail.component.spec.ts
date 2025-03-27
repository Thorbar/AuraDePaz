import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VelaDetailComponent } from './vela-detail.component';

describe('VelaDetailComponent', () => {
  let component: VelaDetailComponent;
  let fixture: ComponentFixture<VelaDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [VelaDetailComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VelaDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
