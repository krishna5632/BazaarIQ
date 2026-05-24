import { test } from '@playwright/test';

import {
  searchInstamart
} from '../src/scrapers/instamart/scraper.js';

// Increase timeout
test.setTimeout(
  120000
);

test(

  'Extract Instamart product prices',

  async () => {

    await searchInstamart();
  }
);