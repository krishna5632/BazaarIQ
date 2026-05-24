export function extractProducts(obj) {

  const products = [];

  if (
    !obj ||
    typeof obj !== 'object'
  ) {
    return products;
  }

  // =========================
  // ZEPTO PRODUCT STRUCTURE
  // =========================

  if (
    obj.productResponse &&
    obj.productResponse.product &&
    obj.productResponse.productVariant
  ) {
    const product = obj.productResponse.product;
    const variant = obj.productResponse.productVariant;

    products.push({
      platform: 'Zepto',
      product: product.name,
      brand: product.brand || null,
      price: obj.productResponse.sellingPrice / 100,
      mrp: obj.productResponse.mrp / 100,
      inventory: obj.productResponse.availableQuantity || 0,
      category:
        obj.productResponse.primaryCategoryName ||
        product.category ||
        null,
      quantityText: variant.formattedPacksize || null,
      quantity: variant.formattedPacksize || null,
      unit: null,
      weightInGrams: null,
      image:
        product.image?.url ||
        product.image ||
        null,
    });
  }

  // =========================
  // RECURSIVE TRAVERSAL
  // =========================

  for (const key in obj) {
    const nestedProducts = extractProducts(obj[key]);
    if (nestedProducts && nestedProducts.length) {
      products.push(...nestedProducts);
    }
  }

  return products;
}