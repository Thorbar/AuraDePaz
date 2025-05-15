import { TestBed } from '@angular/core/testing';

import { CandleNavidadService } from './candle-navidad.service';

describe('CandleNavidadService', () => {
  let service: CandleNavidadService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CandleNavidadService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
