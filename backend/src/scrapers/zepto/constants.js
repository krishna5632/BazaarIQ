import { SEARCH_CONFIG }
from '../../../config/searchConfig.js';


export const ZEPTO_CONFIG = {

  BASE_URL:
    'https://www.zeptonow.com/',

  SEARCH_URL:
    'https://www.zeptonow.com/search?query=',

    //  DEFAULT_PRODUCT:
    //  SEARCH_CONFIG.product,
  // =========================
  // LOCATION CONFIG
  // =========================


  // LOCATION: {

  //   latitude:
  //     SEARCH_CONFIG
  //       .location
  //       .latitude,

  //   longitude:
  //     SEARCH_CONFIG
  //       .location
  //       .longitude,

  //   // address:
  //   //   SEARCH_CONFIG
  //   //     .location
  //   //     .address
  // },

  // =========================
  // TIMEOUTS
  // =========================

  TIMEOUTS: {

    PAGE_LOAD: 60000,

    SEARCH_WAIT: 15000
  }
};