// services/extractAttributes.js

// ============================================================
// EXTRACT ATTRIBUTES
//
// Changes from original:
//  • Many more category keywords (ghee, protein bar, coconut
//    water, butter, paneer, etc.)
//  • Brand patterns sorted longest-first so "mother dairy"
//    matches before "dairy" (prevents partial shadows)
//  • Weight tolerance now uses a ratio in compareProducts;
//    we just return the raw value here
//  • Multiplier regex extended to handle "2 x 500g" notation
// ============================================================

export function extractAttributes(productName) {
  const text        = productName.toLowerCase();
  const cleanedText = text.replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const normalizedText = cleanedText.replace(/\s+/g, '');
  const tokens      = cleanedText.split(/\s+/).filter(Boolean);

  // ── Brands ───────────────────────────────────────────────
  // Sort longest first so multi-word brands match before their
  // substrings (e.g. "mother dairy" before "dairy").
  const brandPatterns = [
    'akshayakalpa',
    'kwality walls',
    'baskin robbins',
    'country delight',
    'english oven',
    'the health factory',
    'protein chef',
    'milky mist',
    'mother dairy',
    'good day',
    'dairy milk',
    'fruit fusion',
    'huber holly',
    'cream bell',
    'britannia',
    'theobroma',
    'heritage',
    'haldirams',
    'tropicana',
    'nandini',
    'balaji',
    'cadbury',
    'kurkure',
    'sunfeast',
    'havmor',
    'go zero',
    'nestle',
    'sprite',
    'pepsi',
    'frooti',
    'ananda',
    'modern',
    'arokya',
    'parle',
    'maggi',
    'yippee',
    'oreo',
    'lays',
    'amul',
    'nic',
    'lotte',
    'dairy day',
    'mercelys',
    'arun',
    'mimo',
    'noto',
    'coca cola',
    'saffola',
    'fortune',
    'patanjali',
    'dabur',
    'mtr',
    'priya',
    'idhayam',
    'ksdl',
    'gokul',
    'nandini',
    'vijaya',
    'mahananda',
  ].sort((a, b) => b.length - a.length);

  let brand = null;
  for (const item of brandPatterns) {
    const normalizedBrand = item.replace(/\s+/g, '');
    if (normalizedText.includes(normalizedBrand)) {
      brand = item;
      break;
    }
  }

  // ── Categories ───────────────────────────────────────────
  // Order matters: more specific entries first.
  const categoryKeywords = {
    icecream:    ['ice cream', 'icecream', 'kulfi', 'gelato'],
    soft_drink:  ['cola', 'soda', 'soft drink', 'fizzy'],
    coconut_water:['coconut water', 'tender coconut water'],
    juice:       ['juice', 'nectar', 'squash', 'drink'],
    milk:        ['milk', 'toned', 'full cream', 'skimmed', 'double toned'],
    curd:        ['curd', 'yogurt', 'dahi', 'yoghurt'],
    paneer:      ['paneer'],
    butter:      ['butter', 'makhan'],
    ghee:        ['ghee', 'clarified butter'],
    cheese:      ['cheese', 'mozzarella', 'cheddar', 'processed cheese'],
    bread:       ['bread', 'bun', 'pav', 'loaf'],
    chips:       ['chips', 'nachos', 'crisps'],
    biscuit:     ['biscuit', 'cookie', 'cracker'],
    chocolate:   ['chocolate', 'cocoa', 'choco'],
    noodles:     ['noodles', 'pasta', 'macaroni', 'spaghetti'],
    rice:        ['rice', 'basmati', 'sona masoori'],
    atta:        ['atta', 'flour', 'maida', 'sooji', 'rava'],
    oil:         ['oil', 'groundnut oil', 'sunflower oil', 'coconut oil', 'olive oil'],
    tea:         ['tea', 'chai'],
    coffee:      ['coffee', 'espresso', 'cappuccino'],
    sugar:       ['sugar', 'jaggery', 'gur'],
    salt:        ['salt', 'namak', 'sendha namak'],
    protein_bar: ['protein bar', 'energy bar', 'granola bar', 'cereal bar'],
    protein_powder:['whey', 'protein powder', 'mass gainer', 'casein'],
    dry_fruits:  ['almond', 'cashew', 'walnut', 'raisin', 'dates', 'dry fruits', 'pista'],
    pulses:      ['dal', 'lentil', 'rajma', 'chana', 'moong', 'toor', 'urad'],
    eggs:        ['egg', 'eggs'],
    honey:       ['honey'],
    jam:         ['jam', 'jelly', 'marmalade'],
    sauce:       ['sauce', 'ketchup', 'mayonnaise', 'dip'],
    spices:      ['turmeric', 'cumin', 'pepper', 'chilli', 'coriander', 'masala', 'garam masala'],
    soap:        ['soap', 'handwash', 'bodywash'],
    shampoo:     ['shampoo', 'conditioner', 'hair wash'],
    detergent:   ['detergent', 'washing powder', 'dishwash'],
  };

  let category = 'other';
  for (const [cat, keywords] of Object.entries(categoryKeywords)) {
    if (keywords.some(kw => cleanedText.includes(kw))) {
      category = cat;
      break;
    }
  }

  // ── Quantity & unit ───────────────────────────────────────
  // Extended to handle "2 x 500g" and "2x500g" multiplier inline.
  const quantityRegex =
    /(\d+(?:\.\d+)?)\s*[xX×]\s*(\d+(?:\.\d+)?)\s*(kg|g|gm|mg|ml|l|litre|liter|pcs?|packs?)|(\d+(?:\.\d+)?)\s*(kg|g|gm|mg|ml|l|litre|liter|pcs?|packs?)/i;

  const qm = cleanedText.match(quantityRegex);

  let quantity     = null;
  let unit         = null;
  let weightInGrams = null;

  if (qm) {
    if (qm[1] && qm[3]) {
      // Multiplier form: "2 x 500g"
      const multiplier = parseFloat(qm[1]);
      quantity = parseFloat(qm[2]) * multiplier;
      unit     = qm[3].toLowerCase();
    } else {
      quantity = parseFloat(qm[4]);
      unit     = qm[5].toLowerCase();
    }

    const u = unit;
    if      (u === 'kg')                          weightInGrams = quantity * 1000;
    else if (u === 'g' || u === 'gm')             weightInGrams = quantity;
    else if (u === 'mg')                          weightInGrams = quantity / 1000;
    else if (u === 'l' || u === 'litre' || u === 'liter') weightInGrams = quantity * 1000;
    else if (u === 'ml')                          weightInGrams = quantity;
    // pcs/packs → no gram equivalent; leave as null
  }

  // ── Flavors ───────────────────────────────────────────────
  const flavorKeywords = [
    'belgian chocolate',
    'black forest',
    'fruit fusion',
    'alphonso mango',
    'tender coconut',
    'cotton candy',
    'cheese cake',
    'red velvet',
    'mud cake',
    'hazelnut',
    'butterscotch',
    'strawberry',
    'pistachio',
    'blueberry',
    'chocolate',
    'caramel',
    'coconut',
    'vanilla',
    'brownie',
    'cookies',
    'almond',
    'orange',
    'coffee',
    'mango',
    'cream',
    'fudge',
    'jamun',
    'pista',
    'mint',
    'cola',
  ].sort((a, b) => b.length - a.length); // match longer phrases first

  const flavor = flavorKeywords.filter(f => cleanedText.includes(f));

  // ── Dietary tags ─────────────────────────────────────────
  const dietaryKeywords = [
    'vegan',
    'organic',
    'sugar free',
    'zero added sugar',
    'gluten free',
    'high protein',
    'guilt free',
    'low calorie',
  ];
  const dietary = dietaryKeywords.filter(d => cleanedText.includes(d));

  return {
    brand,
    category,
    subCategory: category,
    quantity,
    unit,
    weightInGrams,
    flavor,
    dietary,
    features: [],
    tokens,
  };
}