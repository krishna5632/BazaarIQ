  export function extractProducts(data) {

    const products = [];

    const seenProducts =
      new Set();

    function traverse(obj) {

      // =========================
      // NULL CHECK
      // =========================

      if (

        !obj ||

        typeof obj !== 'object'

      ) {

        return;
      }

      // =========================
      // PRODUCT DETECTION
      // =========================

      if (

        obj.display_name &&

        obj.normal_price &&

        obj.display_name.text &&

        obj.normal_price.text

      ) {

        const productName =

          obj.display_name.text
            .trim();

        // =========================
        // DEDUPLICATION
        // =========================

        if (

          !seenProducts.has(
            productName
          )

        ) {

          seenProducts.add(
            productName
          );

          // =========================
          // PRICE
          // =========================

          const price =

            Number(

              obj.normal_price.text
                .replace(/[^\d]/g, '')
            ) || 0;

          const mrp =

            obj.mrp
              ? Number(

                  obj.mrp.text
                    .replace(/[^\d]/g, '')
                )
              : 0;

          // =========================
          // QUANTITY EXTRACTION
          // =========================

          let quantityText =
            null;

          // =========================
          // EXTRACT TEXT HELPER
          // =========================

          const extractText = field => {

            if (!field) {
              return null;
            }

            if (typeof field === 'string') {
              return field.trim();
            }

            if (typeof field.text === 'string') {
              return field.text.trim();
            }

            if (typeof field.value === 'string') {
              return field.value.trim();
            }

            return null;
          };

          // =========================
          // QUANTITY REGEX
          // =========================

          const quantityRegex =

            /\b\d+(?:\.\d+)?\s?(kg|g|gm|grams?|mg|ml|l|litre|liter|ltr|cl|pcs|pc|piece|pieces|pack|packs|pouch|bottle|carton|loaf|slice)\b/i;

          // =========================
          // DIRECT FIELDS
          // =========================

          const candidateFields = [

            obj.pack_size,

            obj.quantity,

            obj.subtitle,

            obj.details,

            obj.description,

            obj.short_description,

            obj.product_size,

            obj.size,

            obj.net_quantity,

            obj.variant_text,

            obj.meta
          ];

          for (const field of candidateFields) {

            const text =
              extractText(field);

            if (

              text &&
              quantityRegex.test(text)

            ) {

              quantityText = text;

              break;
            }
          }

          // =========================
          // FALLBACK:
          // SEARCH ENTIRE OBJECT
          // =========================

          if (!quantityText) {

            const serialized =

              JSON.stringify(obj);

            const match =
              serialized.match(

                /\d+(?:\.\d+)?\s?(kg|g|gm|grams?|mg|ml|l|litre|liter|ltr|cl|pcs|pc|piece|pieces|pack|packs|pouch|bottle|carton|loaf|slice)/i
              );

            if (match) {

              quantityText =
                match[0];
            }
          }

          // =========================
          // FINAL FALLBACK:
          // SEARCH PRODUCT NAME
          // =========================

          if (!quantityText) {

            const nameMatch =

              productName.match(

                /\d+(?:\.\d+)?\s?(kg|g|gm|grams?|mg|ml|l|litre|liter|ltr|cl|pcs|pc|piece|pieces|pack|packs|pouch|bottle|carton|loaf|slice)/i
              );

            if (nameMatch) {

              quantityText =
                nameMatch[0];
            }
          }

          // =========================
          // PARSE QUANTITY
          // =========================

          let quantity = null;

          let unit = null;

          let weightInGrams =
            null;

          if (quantityText) {

            // =========================
            // NORMALIZE
            // =========================

            const normalizedQuantity =

              quantityText
                .toLowerCase()
                .replace(/\s+/g, ' ')
                .trim();

            let match =

              normalizedQuantity.match(

                /(\d+)\s*x\s*(\d+(?:\.\d+)?)\s?(kg|g|gm|mg|ml|l|litre|liter|ltr|cl)/i
              );

            // =========================
            // MULTIPACK
            // =========================

            if (match) {

              const packCount =
                parseFloat(match[1]);

              const singleQty =
                parseFloat(match[2]);

              unit =
                match[3]
                  .toLowerCase();

              quantity =
                packCount * singleQty;
            }

            // =========================
            // NORMAL PATTERN
            // =========================

            else {

              match =

                normalizedQuantity.match(

                  /(\d+(?:\.\d+)?)\s?(kg|g|gm|grams?|mg|ml|l|litre|liter|ltr|cl|pcs|pc|piece|pieces|pack|packs|pouch|bottle|carton|loaf|slice)/i
                );

              // =========================
              // PACK OF 2
              // =========================

              if (!match) {

                match =

                  normalizedQuantity.match(

                    /(?:pack|packs|pouch|bottle|carton|loaf|slice)\s*(?:of\s*)?(\d+)/i
                  );

                if (match) {

                  quantity =
                    parseFloat(
                      match[1]
                    );

                  unit = 'pack';
                }
              }

              // =========================
              // STANDARD
              // =========================

              else {

                quantity =
                  parseFloat(
                    match[1]
                  );

                unit =
                  match[2]
                    .toLowerCase();
              }
            }

            // =========================
            // STANDARDIZATION
            // =========================

            if (

              quantity &&
              unit

            ) {

              switch (unit) {

                case 'kg':

                  weightInGrams =
                    quantity * 1000;

                  break;

                case 'g':

                case 'gm':

                case 'grams':

                  weightInGrams =
                    quantity;

                  break;

                case 'mg':

                  weightInGrams =
                    quantity / 1000;

                  break;

                case 'l':

                case 'litre':

                case 'liter':

                case 'ltr':

                  weightInGrams =
                    quantity * 1000;

                  break;

                case 'ml':

                  weightInGrams =
                    quantity;

                  break;

                case 'cl':

                  weightInGrams =
                    quantity * 10;

                  break;

                default:

                  weightInGrams =
                    null;
              }
            }
          }

          // =========================
          // IMAGE EXTRACTION
          // =========================

          const image =

            obj.image?.url ||

            obj.image_url ||

            obj.thumbnail ||

            obj.image ||

            obj.product_image ||

            null;
          // =========================
          // PRODUCT OBJECT
          // =========================

          const product = {

            platform:
              'Blinkit',

            product:
              productName,

            price,
            image,

            mrp,

            inventory:
              obj.inventory || 0,

            merchant_id:
              obj.merchant_id || 'N/A',

            quantityText,

            quantity,

            unit,

            weightInGrams
          };

          // =========================
          // STORE PRODUCT
          // =========================

          products.push(
            product
          );

          console.log(
            product
          );
        }
      }

      // =========================
      // RECURSIVE TRAVERSAL
      // =========================

      for (const key in obj) {

        traverse(obj[key]);
      }
    }

    // =========================
    // START
    // =========================

    traverse(data);

    return products;
  }