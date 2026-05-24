export async function autoScroll(

  page,

  getProductCount

) {

  let previousCount = 0;

  let sameCountTimes = 0;

  while (sameCountTimes < 3) {

    // =========================
    // CURRENT PRODUCT COUNT
    // =========================

    const currentCount =
      getProductCount();

    console.log(

      `Current Products: ${currentCount}`
    );

    // =========================
    // CHECK NEW PRODUCTS
    // =========================

    if (

      currentCount === previousCount

    ) {

      sameCountTimes++;
    }

    else {

      sameCountTimes = 0;
    }

    previousCount =
      currentCount;

    // =========================
    // SCROLL DOWN
    // =========================

    await page.evaluate(() => {

      window.scrollBy(

        0,

        window.innerHeight * 3
      );
    });

    // =========================
    // WAIT FOR API
    // =========================

    await page.waitForTimeout(
      4000
    );
  }

  console.log(
    '\nReached end of products\n'
  );
}