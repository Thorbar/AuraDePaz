import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VelasSantJordiComponent } from './velas-sant-jordi.component';

describe('VelasSantJordiComponent', () => {
  let component: VelasSantJordiComponent;
  let fixture: ComponentFixture<VelasSantJordiComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [VelasSantJordiComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VelasSantJordiComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
