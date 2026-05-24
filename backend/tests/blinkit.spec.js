import { test }
from '@playwright/test';

import {
  searchBlinkit
}
from '../src/scrapers/blinkit/scraper.js';

// =========================
// INCREASE TIMEOUT
// =========================

test.setTimeout(
  180000
);

// 3 minutes

test(

  'Extract Blinkit product prices',

  async () => {

    await searchBlinkit();
  }
);