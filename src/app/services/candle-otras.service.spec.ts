import { TestBed } from '@angular/core/testing';

import { CandleOtrasService } from './candle-otras.service';

describe('CandleOtrasService', () => {
  let service: CandleOtrasService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CandleOtrasService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
