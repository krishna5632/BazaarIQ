import { SEARCH_CONFIG }
from '../../../config/searchConfig.js';

export const BLINKIT_CONFIG = {

  BASE_URL: 'https://blinkit.com/',

  SEARCH_URL:
    'https://blinkit.com/s/?q=',

  //   DEFAULT_PRODUCT:
  //   SEARCH_CONFIG.product,

  // LOCATION: {

  //   latitude:
  //     SEARCH_CONFIG
  //       .location
  //       .latitude,

  //   longitude:
  //     SEARCH_CONFIG
  //       .location
  //       .longitude,

  //   address:
  //     SEARCH_CONFIG
  //       .location
  //       .address
  // },

  TIMEOUTS: {

    PAGE_LOAD: 60000,

    SEARCH_WAIT: 10000
  }
};