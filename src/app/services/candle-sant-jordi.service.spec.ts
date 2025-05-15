import { TestBed } from '@angular/core/testing';

import { CandleSantJordiService } from './candle-sant-jordi.service';

describe('CandleSantJordiService', () => {
  let service: CandleSantJordiService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CandleSantJordiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
