import { TestBed } from '@angular/core/testing';

import { CandleResinaService } from './candle-resina.service';

describe('CandleResinaService', () => {
  let service: CandleResinaService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CandleResinaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
