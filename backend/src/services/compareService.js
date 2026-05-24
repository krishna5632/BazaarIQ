// import { searchBlinkit }
// from '../scrapers/blinkit/scraper.js';

// import { searchZepto }
// from '../scrapers/zepto/scraper.js';


// import { compareProducts }
// from './compareProducts.js';

// async function compare() {

//   console.log(
//     '\nFetching products...\n'
//   );

//   // =========================
//   // FETCH PARALLEL PRODUCTS
//   // =========================

// const results = await Promise.allSettled([

//     searchBlinkit(),

//     searchZepto(),

//   ]);

//   const blinkitProducts =
//     results[0].status === 'fulfilled'
//       ? results[0].value
//       : [];

//   const zeptoProducts =
//     results[1].status === 'fulfilled'
//       ? results[1].value
//       : [];

//   if (results[0].status === 'rejected') {
//     console.error('Blinkit scraper failed:', results[0].reason);
//   }

//   if (results[1].status === 'rejected') {
//     console.error('Zepto scraper failed:', results[1].reason);
//   }

// //   const instamartProducts =
// //     await searchInstamart();

//   // =========================
//   // MERGE PRODUCTS
//   // =========================

//   const allProducts = [

//     ...blinkitProducts,

//     ...zeptoProducts

//   ];

//   // =========================
//   // COMPARE PRODUCTS
//   // =========================

//   const comparisons =

//     compareProducts(
//       allProducts
//     );

//   // =========================
//   // OUTPUT
//   // =========================

//   console.log(
//     '\n======================'
//   );

//   console.log(
//     'FINAL COMPARISON'
//   );

//   console.log(
//     '======================\n'
//   );

//   // total comparisons

//   console.log(
//     `Total Comparisons: ${comparisons.length}\n`
//   );

//    console.log(
//     '======================\n'
//   );


//   console.log(

//     JSON.stringify(

//       comparisons,

//       null,

//       2
//     )
//   );
// }

// compare();