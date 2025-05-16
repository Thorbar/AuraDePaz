import { TestBed } from '@angular/core/testing';

import { CandleHalloweenService } from './candle-halloween.service';

describe('CandleHalloweenService', () => {
  let service: CandleHalloweenService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CandleHalloweenService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
