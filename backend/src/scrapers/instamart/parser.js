export function extractProducts(data) {

  try {

    console.log(
      '\nParsing products...\n'
    );

    const printed =
      new Set();

    function traverse(obj) {

      if (

        !obj ||

        typeof obj !== 'object'

      ) {

        return;
      }

      // =========================
      // PRODUCT NAME
      // =========================

      const name =

        obj.name ||

        obj.displayName ||

        obj.productName ||

        '';

      const lowerName =
        name.toLowerCase();

      // =========================
      // FILTER TARGET PRODUCT
      // =========================

      if (

        lowerName.includes(
          'bread'
        )

      ) {

        // Prevent duplicates
        if (

          printed.has(name)

        ) {

          return;
        }

        // =========================
        // PRICE
        // =========================

        const price =

          obj?.price
            ?.offerPrice
            ?.units ||

          obj?.offerPrice ||

          obj?.finalPrice ||

          obj?.price ||

          'N/A';

        // =========================
        // MRP
        // =========================

        const mrp =

          obj?.price
            ?.mrp
            ?.units ||

          obj?.mrp ||

          obj?.originalPrice ||

          'N/A';

        // =========================
        // QUANTITY
        // =========================

        const quantity =

          obj?.quantity ||

          obj?.quantityDescription ||

          obj?.weight ||

          obj?.unit ||

          'N/A';

        // =========================
        // VALID PRODUCT
        // =========================

        if (

          name &&

          price !== 'N/A'

        ) {

          printed.add(name);

          console.log({

            platform:
              'Instamart',

            product:
              name,

            quantity,

            price,

            mrp,

            inStock:

              obj?.inStock ||

              obj?.inventory
                ?.inStock ||

              false
          });
        }
      }

      // Recursive traversal
      for (const key in obj) {

        traverse(obj[key]);
      }
    }

    traverse(data);

  } catch (error) {

    console.log(
      '\nParser Error:\n',
      error
    );
  }
}