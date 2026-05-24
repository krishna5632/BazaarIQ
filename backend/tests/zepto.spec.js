import { test }
from '@playwright/test';

import {
  searchZepto
}
from '../src/scrapers/zepto/scraper.js';

// Increase timeout
test.setTimeout(120000);

test(

  'Extract Zepto product prices',

  async () => {

    await searchZepto();

  }
);