// High-fidelity Coffee Shop data with recipe mappings, raw ingredients, modifiers, and staff PINs

export const INITIAL_INGREDIENTS = [
  { id: "ing-1", name: "House Espresso Blend Beans", nameKm: "គ្រាប់កាហ្វេ House Blend", unit: "g", stock: 4500, minThreshold: 600, costPerUnit: 0.03 },
  { id: "ing-2", name: "Ethiopian Guji Heirloom Beans", nameKm: "គ្រាប់កាហ្វេ Ethiopian Guji", unit: "g", stock: 3200, minThreshold: 400, costPerUnit: 0.04 },
  { id: "ing-3", name: "Organic Whole Milk", nameKm: "ទឹកដោះគោសុទ្ធ Organic", unit: "ml", stock: 9500, minThreshold: 1500, costPerUnit: 0.003 },
  { id: "ing-4", name: "Barista Edition Oat Milk", nameKm: "ទឹកដោះគោ Oat Milk Barista", unit: "ml", stock: 7000, minThreshold: 1000, costPerUnit: 0.005 },
  { id: "ing-5", name: "Artisan Almond Frangipane", nameKm: "នំ Almond Frangipane", unit: "pcs", stock: 28, minThreshold: 6, costPerUnit: 1.80 },
  { id: "ing-6", name: "Cardamom Brioche Knots", nameKm: "នំ Cardamom Brioche", unit: "pcs", stock: 24, minThreshold: 6, costPerUnit: 1.50 },
  { id: "ing-7", name: "Dark Brown Sugar Syrup", nameKm: "ទឹកស្ករត្នោត Dark Brown Sugar", unit: "ml", stock: 2800, minThreshold: 400, costPerUnit: 0.015 },
  { id: "ing-8", name: "Madagascar Vanilla Syrup", nameKm: "ទឹកស៊ីរ៉ូវ៉ានីឡា Madagascar", unit: "ml", stock: 2200, minThreshold: 350, costPerUnit: 0.018 },
  { id: "ing-9", name: "Salted Caramel Sauce", nameKm: "ទឹកជ្រលក់ Salted Caramel", unit: "ml", stock: 1900, minThreshold: 300, costPerUnit: 0.02 },
  { id: "ing-10", name: "Ceremonial Uji Matcha Powder", nameKm: "ម្សៅតែបៃតង Ceremonial Uji Matcha", unit: "g", stock: 900, minThreshold: 150, costPerUnit: 0.12 },
  { id: "ing-11", name: "Compostable Hot Cups (12oz)", nameKm: "កែវក្រដាសក្តៅ (12oz)", unit: "cups", stock: 350, minThreshold: 50, costPerUnit: 0.08 },
  { id: "ing-12", name: "Cold Beverage Cups (16oz)", nameKm: "កែវភេសជ្ជៈត្រជាក់ (16oz)", unit: "cups", stock: 350, minThreshold: 50, costPerUnit: 0.10 },
  { id: "ing-13", name: "Colombian Geisha Reserve Beans", nameKm: "គ្រាប់កាហ្វេ Colombia Geisha", unit: "g", stock: 2200, minThreshold: 300, costPerUnit: 0.06 },
  { id: "ing-14", name: "Cambodian Robusta Village Beans", nameKm: "គ្រាប់កាហ្វេរ៉ូប៊ូស្តាខ្មែរ Robusta", unit: "g", stock: 4000, minThreshold: 500, costPerUnit: 0.02 },
  { id: "ing-15", name: "Artisan Almond Milk", nameKm: "ទឹកដោះគោអាល់ម៉ុន Almond Milk", unit: "ml", stock: 4500, minThreshold: 800, costPerUnit: 0.006 },
  { id: "ing-16", name: "Sweetened Condensed Milk", nameKm: "ទឹកដោះគោខាប់ Condensed Milk", unit: "ml", stock: 5500, minThreshold: 800, costPerUnit: 0.004 },
  { id: "ing-17", name: "Roasted Hazelnut Syrup", nameKm: "ទឹកស៊ីរ៉ូគ្រាប់ហេស៊ែលណាត់ Hazelnut", unit: "ml", stock: 1800, minThreshold: 300, costPerUnit: 0.018 },
  { id: "ing-18", name: "Belgian Dark Chocolate Mocha Sauce", nameKm: "ទឹកសូកូឡា Belgian Mocha", unit: "ml", stock: 2500, minThreshold: 400, costPerUnit: 0.022 },
  { id: "ing-19", name: "Kyoto Roasted Hojicha Powder", nameKm: "ម្សៅតែជប៉ុនលីង Roasted Hojicha", unit: "g", stock: 750, minThreshold: 120, costPerUnit: 0.10 },
  { id: "ing-20", name: "Jasmine Green Tea Leaves", nameKm: "ស្លឹកតែផ្កាម្លិះ Jasmine Green Tea", unit: "g", stock: 1500, minThreshold: 250, costPerUnit: 0.025 },
  { id: "ing-21", name: "Tropical Passion Fruit Puree", nameKm: "ទឹកផ្លែផាសិនសុទ្ធ Passion Puree", unit: "ml", stock: 2400, minThreshold: 400, costPerUnit: 0.016 },
  { id: "ing-22", name: "French Normandy Butter Croissants", nameKm: "នំក្រូសង់ប័រ Normandy Butter Croissant", unit: "pcs", stock: 35, minThreshold: 8, costPerUnit: 1.20 },
  { id: "ing-23", name: "Pain au Chocolat Pastries", nameKm: "នំប៉័ងសូកូឡា Pain au Chocolat", unit: "pcs", stock: 30, minThreshold: 6, costPerUnit: 1.40 },
  { id: "ing-24", name: "Fresh Heavy Whipping Cream", nameKm: "ក្រែមទឹកដោះគោ Heavy Cream", unit: "ml", stock: 3500, minThreshold: 500, costPerUnit: 0.008 },
  { id: "ing-25", name: "Brown Sugar Boba Pearls", nameKm: "គ្រាប់គុជស្ករត្នោត Boba Pearls", unit: "g", stock: 2500, minThreshold: 400, costPerUnit: 0.01 },
  { id: "ing-26", name: "Compostable Hot Cups (8oz)", nameKm: "កែវក្រដាសក្តៅតូច (8oz)", unit: "cups", stock: 220, minThreshold: 40, costPerUnit: 0.07 },
  { id: "ing-27", name: "Cold Beverage Cups (20oz)", nameKm: "កែវភេសជ្ជៈត្រជាក់ធំ (20oz)", unit: "cups", stock: 240, minThreshold: 40, costPerUnit: 0.12 },
  { id: "ing-28", name: "Eco Drink Sip Lids", nameKm: "គម្របកែវបរិស្ថាន Eco Lids", unit: "lids", stock: 650, minThreshold: 100, costPerUnit: 0.03 },
  { id: "ing-29", name: "Biodegradable Paper Straws", nameKm: "ទុយោក្រដាសធម្មជាតិ Straws", unit: "straws", stock: 700, minThreshold: 100, costPerUnit: 0.02 },
  { id: "ing-30", name: "Barista Thermal Sticker Rolls", nameKm: "ក្រដាសបិទកែវ Barista Stickers", unit: "rolls", stock: 30, minThreshold: 5, costPerUnit: 2.50 }
];

export const INITIAL_PRODUCTS = [
  {
    id: "prod-espresso-coffee",
    name: "Espresso Coffee",
    subtitle: "with Chocolate",
    nameKm: "កាហ្វេ អេសប្រេសសូ (ជាមួយសូកូឡា)",
    category: "Cappuccino",
    categoryKm: "កាពូឈីណូ",
    price: 4.53,
    rating: 4.5,
    reviews: 2330,
    stock: 35,
    imageUrl: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80",
    topDownImage: "https://images.unsplash.com/photo-1577968897966-3d4325b36b61?auto=format&fit=crop&w=800&q=80",
    description: "A cappuccino is an approximately 150 ml (5 oz) beverage, with 25 ml of espresso coffee and 85ml of fresh milk the fo... Read More",
    fullDescription: "A cappuccino is an approximately 150 ml (5 oz) beverage, with 25 ml of espresso coffee and 85ml of fresh milk and velvety foam. Handcrafted by artisan baristas with high-mountain Arabica beans and finished with delicate latte art.",
    sku: "SKU-ESP-001",
    recipe: [
      { ingredientId: "ing-1", ingredientName: "House Espresso Blend Beans", quantity: 20, unit: "g" },
      { ingredientId: "ing-3", ingredientName: "Organic Whole Milk", quantity: 120, unit: "ml" },
      { ingredientId: "ing-11", ingredientName: "Compostable Hot Cups (12oz)", quantity: 1, unit: "cups" }
    ]
  },
  {
    id: "prod-cappuccino-choco",
    name: "Cappuccino",
    subtitle: "with Chocolate",
    nameKm: "កាហ្វេ កាពូឈីណូ (ជាមួយសូកូឡា)",
    category: "Cappuccino",
    categoryKm: "កាពូឈីណូ",
    price: 4.53,
    rating: 4.8,
    reviews: 1980,
    stock: 40,
    imageUrl: "https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=600&q=80",
    topDownImage: "https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=800&q=80",
    description: "A rich, balanced espresso layered with velvety steamed milk and crowned with delicate froth, dusted with Belgian dark chocolate powder.",
    sku: "SKU-CAP-001",
    recipe: [
      { ingredientId: "ing-1", ingredientName: "House Espresso Blend Beans", quantity: 18, unit: "g" },
      { ingredientId: "ing-3", ingredientName: "Organic Whole Milk", quantity: 150, unit: "ml" },
      { ingredientId: "ing-11", ingredientName: "Compostable Hot Cups (12oz)", quantity: 1, unit: "cups" }
    ]
  },
  {
    id: "prod-cappuccino-oat",
    name: "Cappuccino",
    subtitle: "with Oat Milk",
    nameKm: "កាហ្វេ កាពូឈីណូ (ទឹកដោះគោ Oat)",
    category: "Cappuccino",
    categoryKm: "កាពូឈីណូ",
    price: 3.90,
    rating: 4.9,
    reviews: 2120,
    stock: 25,
    imageUrl: "https://images.unsplash.com/photo-1577968897966-3d4325b36b61?auto=format&fit=crop&w=600&q=80",
    topDownImage: "https://images.unsplash.com/photo-1577968897966-3d4325b36b61?auto=format&fit=crop&w=800&q=80",
    description: "Single-origin espresso blended with micro-foamed Oatly Barista oat milk for a naturally sweet, silky plant-based experience.",
    sku: "SKU-CAP-002",
    recipe: [
      { ingredientId: "ing-1", ingredientName: "House Espresso Blend Beans", quantity: 18, unit: "g" },
      { ingredientId: "ing-4", ingredientName: "Barista Edition Oat Milk", quantity: 150, unit: "ml" },
      { ingredientId: "ing-11", ingredientName: "Compostable Hot Cups (12oz)", quantity: 1, unit: "cups" }
    ]
  },
  {
    id: "prod-macchiato-caramel",
    name: "Macchiato",
    subtitle: "with Caramel",
    nameKm: "កាហ្វេ ម៉ាគីយ៉ាតូ (ខារ៉ាមែល)",
    category: "Macchiato",
    categoryKm: "ម៉ាគីយ៉ាតូ",
    price: 4.10,
    rating: 4.7,
    reviews: 1450,
    stock: 22,
    imageUrl: "https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=600&q=80",
    topDownImage: "https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=800&q=80",
    description: "Freshly pulled espresso stained with a spoonful of silky milk foam and drizzled with handmade salted caramel.",
    sku: "SKU-MAC-001",
    recipe: [
      { ingredientId: "ing-1", ingredientName: "House Espresso Blend Beans", quantity: 18, unit: "g" },
      { ingredientId: "ing-3", ingredientName: "Organic Whole Milk", quantity: 60, unit: "ml" },
      { ingredientId: "ing-9", ingredientName: "Salted Caramel Sauce", quantity: 20, unit: "ml" }
    ]
  },
  {
    id: "prod-latte-vanilla",
    name: "Latte",
    subtitle: "with Vanilla",
    nameKm: "កាហ្វេ ឡាតេ (វ៉ានីឡា)",
    category: "Latte",
    categoryKm: "ឡាតេ",
    price: 4.25,
    rating: 4.6,
    reviews: 1870,
    stock: 30,
    imageUrl: "https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=600&q=80",
    topDownImage: "https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=800&q=80",
    description: "Bold espresso meets creamy steamed milk and fragrant organic Madagascar vanilla syrup for everyday bliss.",
    sku: "SKU-LAT-001",
    recipe: [
      { ingredientId: "ing-1", ingredientName: "House Espresso Blend Beans", quantity: 18, unit: "g" },
      { ingredientId: "ing-3", ingredientName: "Organic Whole Milk", quantity: 180, unit: "ml" }
    ]
  },
  {
    id: "prod-americano-classic",
    name: "Americano",
    subtitle: "with Crema",
    nameKm: "កាហ្វេ អាមេរិកាណូ (បុរាណ)",
    category: "Americano",
    categoryKm: "អាមេរិកាណូ",
    price: 3.50,
    rating: 4.5,
    reviews: 1200,
    stock: 35,
    imageUrl: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80",
    topDownImage: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80",
    description: "Two shots of intense espresso topped with hot purified water, preserving an aromatic hazelnut crema.",
    sku: "SKU-AME-001",
    recipe: [
      { ingredientId: "ing-1", ingredientName: "House Espresso Blend Beans", quantity: 20, unit: "g" }
    ]
  },
  {
    id: "prod-thnol",
    name: "Iced Thnol Coffee (Aroma Signature)",
    nameKm: "កាហ្វេថ្នល់ទឹកដោះគោ (Aroma Signature)",
    category: "Aroma Signatures",
    categoryKm: "កាហ្វេពិសេស Aroma",
    price: 2.25,
    stock: 50,
    imageUrl: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=600&q=80",
    description: "Cambodia's iconic dark roasted Robusta espresso blended with creamy sweetened condensed milk over crushed ice.",
    sku: "SKU-AROMA-001",
    recipe: [
      { ingredientId: "ing-1", ingredientName: "House Espresso Blend Beans", quantity: 20, unit: "g" },
      { ingredientId: "ing-3", ingredientName: "Organic Whole Milk", quantity: 50, unit: "ml" },
      { ingredientId: "ing-12", ingredientName: "Cold Beverage Cups (16oz)", quantity: 1, unit: "cups" }
    ]
  },
  {
    id: "prod-phum",
    name: "Cafe Phum (Village Roast)",
    nameKm: "កាហ្វេភូមិខ្មែរ (Cafe Phum)",
    category: "Aroma Signatures",
    categoryKm: "កាហ្វេពិសេស Aroma",
    price: 2.00,
    stock: 45,
    imageUrl: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=600&q=80",
    description: "Traditional village-style dark drip coffee, intense and deeply aromatic with rich caramel notes.",
    sku: "SKU-AROMA-002",
    recipe: [
      { ingredientId: "ing-1", ingredientName: "House Espresso Blend Beans", quantity: 22, unit: "g" },
      { ingredientId: "ing-12", ingredientName: "Cold Beverage Cups (16oz)", quantity: 1, unit: "cups" }
    ]
  },
  {
    id: "prod-passion",
    name: "Passion Milk Cream Tea",
    nameKm: "តែផាសិនទឹកដោះគោស្រស់",
    category: "Aroma Signatures",
    categoryKm: "កាហ្វេពិសេស Aroma",
    price: 2.50,
    stock: 35,
    imageUrl: "https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&w=600&q=80",
    description: "Tart tropical passion fruit seeds shaken with jasmine green tea and topped with sweet milk foam.",
    sku: "SKU-AROMA-003",
    recipe: [
      { ingredientId: "ing-3", ingredientName: "Organic Whole Milk", quantity: 120, unit: "ml" },
      { ingredientId: "ing-12", ingredientName: "Cold Beverage Cups (16oz)", quantity: 1, unit: "cups" }
    ]
  },
  {
    id: "prod-matcha-tube",
    name: "Matcha Green Tea Latte",
    nameKm: "តែបៃតងម៉ាត់ឆាទឹកដោះគោ",
    category: "Aroma Signatures",
    categoryKm: "កាហ្វេពិសេស Aroma",
    price: 2.75,
    stock: 30,
    imageUrl: "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=600&q=80",
    description: "Japanese Uji ceremonial matcha layered with fresh cold milk and sweet whipped foam.",
    sku: "SKU-AROMA-004",
    recipe: [
      { ingredientId: "ing-10", ingredientName: "Ceremonial Uji Matcha Powder", quantity: 15, unit: "g" },
      { ingredientId: "ing-3", ingredientName: "Organic Whole Milk", quantity: 180, unit: "ml" },
      { ingredientId: "ing-12", ingredientName: "Cold Beverage Cups (16oz)", quantity: 1, unit: "cups" }
    ]
  },
  {
    id: "prod-1",
    name: "Artisan Pour Over",
    nameKm: "កាហ្វេតម្រង Artisan Pour Over",
    category: "Hot Coffee",
    categoryKm: "កាហ្វេក្តៅ",
    price: 4.75,
    stock: 18,
    imageUrl: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80",
    description: "Single-origin Ethiopian Yirgacheffe with floral jasmine & bright citrus notes.",
    sku: "SKU-HCF-001",
    recipe: [
      { ingredientId: "ing-2", ingredientName: "Ethiopian Guji Heirloom Beans", quantity: 18, unit: "g" },
      { ingredientId: "ing-11", ingredientName: "Compostable Hot Cups (12oz)", quantity: 1, unit: "cups" }
    ]
  },
  {
    id: "prod-2",
    name: "Velvety Flat White",
    nameKm: "កាហ្វេទឹកដោះគោ Flat White",
    category: "Hot Coffee",
    categoryKm: "កាហ្វេក្តៅ",
    price: 4.50,
    stock: 14,
    imageUrl: "https://images.unsplash.com/photo-1577968897966-3d4325b36b61?auto=format&fit=crop&w=600&q=80",
    description: "Double ristretto espresso folded with micro-textured steamed whole milk.",
    sku: "SKU-HCF-002",
    recipe: [
      { ingredientId: "ing-1", ingredientName: "House Espresso Blend Beans", quantity: 18, unit: "g" },
      { ingredientId: "ing-3", ingredientName: "Organic Whole Milk", quantity: 180, unit: "ml" },
      { ingredientId: "ing-11", ingredientName: "Compostable Hot Cups (12oz)", quantity: 1, unit: "cups" }
    ]
  },
  {
    id: "prod-3",
    name: "Caramel Brûlée Macchiato",
    nameKm: "ម៉ាគីយ៉ាតូ Caramel Brûlée",
    category: "Hot Coffee",
    categoryKm: "កាហ្វេក្តៅ",
    price: 5.25,
    stock: 4, // Low stock indicator
    imageUrl: "https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=600&q=80",
    description: "Vanilla steamed milk marked with rich espresso and house salted caramel crunch.",
    sku: "SKU-HCF-003",
    recipe: [
      { ingredientId: "ing-1", ingredientName: "House Espresso Blend Beans", quantity: 18, unit: "g" },
      { ingredientId: "ing-3", ingredientName: "Organic Whole Milk", quantity: 160, unit: "ml" },
      { ingredientId: "ing-9", ingredientName: "Salted Caramel Sauce", quantity: 25, unit: "ml" },
      { ingredientId: "ing-11", ingredientName: "Compostable Hot Cups (12oz)", quantity: 1, unit: "cups" }
    ]
  },
  {
    id: "prod-4",
    name: "Smoked Spanish Cortado",
    nameKm: "កាហ្វេ Cortado",
    category: "Hot Coffee",
    categoryKm: "កាហ្វេក្តៅ",
    price: 4.25,
    stock: 12,
    imageUrl: "https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=600&q=80",
    description: "1:1 ratio of intense espresso and silky warm milk in a Gibraltar glass.",
    sku: "SKU-HCF-004",
    recipe: [
      { ingredientId: "ing-1", ingredientName: "House Espresso Blend Beans", quantity: 18, unit: "g" },
      { ingredientId: "ing-3", ingredientName: "Organic Whole Milk", quantity: 90, unit: "ml" },
      { ingredientId: "ing-11", ingredientName: "Compostable Hot Cups (12oz)", quantity: 1, unit: "cups" }
    ]
  },
  {
    id: "prod-5",
    name: "Nitro Cold Brew Reserve",
    nameKm: "កាហ្វេត្រជាក់ Nitro Cold Brew",
    category: "Iced Coffee",
    categoryKm: "កាហ្វេទឹកកក",
    price: 5.50,
    stock: 8,
    imageUrl: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=600&q=80",
    description: "20-hour steeped cold brew infused with nitrogen for a Guinness-like velvety crema.",
    sku: "SKU-ICF-001",
    recipe: [
      { ingredientId: "ing-1", ingredientName: "House Espresso Blend Beans", quantity: 25, unit: "g" },
      { ingredientId: "ing-12", ingredientName: "Cold Beverage Cups (16oz)", quantity: 1, unit: "cups" }
    ]
  },
  {
    id: "prod-6",
    name: "Iced Brown Sugar Oat Shaken",
    nameKm: "កាហ្វេ Iced Brown Sugar Oat",
    category: "Iced Coffee",
    categoryKm: "កាហ្វេទឹកកក",
    price: 5.75,
    stock: 3, // Low stock indicator
    imageUrl: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=600&q=80",
    description: "Blonde espresso vigorously shaken with dark muscovado sugar, cinnamon, and oat milk.",
    sku: "SKU-ICF-002",
    recipe: [
      { ingredientId: "ing-1", ingredientName: "House Espresso Blend Beans", quantity: 18, unit: "g" },
      { ingredientId: "ing-4", ingredientName: "Barista Edition Oat Milk", quantity: 200, unit: "ml" },
      { ingredientId: "ing-7", ingredientName: "Dark Brown Sugar Syrup", quantity: 30, unit: "ml" },
      { ingredientId: "ing-12", ingredientName: "Cold Beverage Cups (16oz)", quantity: 1, unit: "cups" }
    ]
  },
  {
    id: "prod-7",
    name: "Pistachio Cold Cream Brew",
    nameKm: "កាហ្វេ Pistachio Cold Cream",
    category: "Iced Coffee",
    categoryKm: "កាហ្វេទឹកកក",
    price: 5.95,
    stock: 15,
    imageUrl: "https://images.unsplash.com/photo-1559496417-e7f25cb247f3?auto=format&fit=crop&w=600&q=80",
    description: "Smooth iced coffee topped with hand-whipped roasted pistachio sweet cream.",
    sku: "SKU-ICF-003",
    recipe: [
      { ingredientId: "ing-1", ingredientName: "House Espresso Blend Beans", quantity: 20, unit: "g" },
      { ingredientId: "ing-3", ingredientName: "Organic Whole Milk", quantity: 100, unit: "ml" },
      { ingredientId: "ing-12", ingredientName: "Cold Beverage Cups (16oz)", quantity: 1, unit: "cups" }
    ]
  },
  {
    id: "prod-8",
    name: "Kyoto Slow Drip on Ice",
    nameKm: "កាហ្វេជប៉ុន Kyoto Slow Drip",
    category: "Iced Coffee",
    categoryKm: "កាហ្វេទឹកកក",
    price: 6.25,
    stock: 6,
    imageUrl: "https://images.unsplash.com/photo-1517256064527-09c73fc73e38?auto=format&fit=crop&w=600&q=80",
    description: "Extracted drop by drop over 12 hours with Japanese towers; complex and winey.",
    sku: "SKU-ICF-004",
    recipe: [
      { ingredientId: "ing-2", ingredientName: "Ethiopian Guji Heirloom Beans", quantity: 25, unit: "g" },
      { ingredientId: "ing-12", ingredientName: "Cold Beverage Cups (16oz)", quantity: 1, unit: "cups" }
    ]
  },
  {
    id: "prod-9",
    name: "Flaky Almond Croissant",
    nameKm: "នំក្រូសង់អាល់ម៉ុន Flaky Croissant",
    category: "Pastries",
    categoryKm: "នំបុ័ង & នំខេក",
    price: 4.50,
    stock: 2, // Low stock indicator
    imageUrl: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80",
    description: "Double-baked pure French butter croissant filled with almond frangipane.",
    sku: "SKU-PST-001",
    recipe: [
      { ingredientId: "ing-5", ingredientName: "Artisan Almond Frangipane", quantity: 1, unit: "pcs" }
    ]
  },
  {
    id: "prod-10",
    name: "Cardamom Cinnamon Swirl",
    nameKm: "នំ Cardamom Brioche Swirl",
    category: "Pastries",
    categoryKm: "នំបុ័ង & នំខេក",
    price: 4.25,
    stock: 9,
    imageUrl: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80",
    description: "Scandinavian style brioche knot spiced with crushed cardamom & pearl sugar.",
    sku: "SKU-PST-002",
    recipe: [
      { ingredientId: "ing-6", ingredientName: "Cardamom Brioche Knots", quantity: 1, unit: "pcs" }
    ]
  },
  {
    id: "prod-13",
    name: "Ethiopian Guji Heirloom (340g)",
    nameKm: "គ្រាប់កាហ្វេ Ethiopian Guji (340g)",
    category: "Beans",
    categoryKm: "គ្រាប់កាហ្វេ",
    price: 18.50,
    stock: 15,
    imageUrl: "https://images.unsplash.com/photo-1587734195503-904fca47e0e9?auto=format&fit=crop&w=600&q=80",
    description: "Whole beans. Natural processed heirloom varietals with wild berry & lilac notes.",
    sku: "SKU-BNS-001",
    recipe: [
      { ingredientId: "ing-2", ingredientName: "Ethiopian Guji Heirloom Beans", quantity: 340, unit: "g" }
    ]
  },
  {
    id: "prod-16",
    name: "Uji Ceremonial Matcha Latte",
    nameKm: "តែបៃតងជប៉ុន Ceremonial Matcha",
    category: "Specialty",
    categoryKm: "ភេសជ្ជៈពិសេស",
    price: 5.75,
    stock: 10,
    imageUrl: "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=600&q=80",
    description: "Stone-ground ceremonial grade green tea whisked fresh with oat milk & honey.",
    sku: "SKU-SPC-001",
    recipe: [
      { ingredientId: "ing-10", ingredientName: "Ceremonial Uji Matcha Powder", quantity: 6, unit: "g" },
      { ingredientId: "ing-4", ingredientName: "Barista Edition Oat Milk", quantity: 220, unit: "ml" },
      { ingredientId: "ing-11", ingredientName: "Compostable Hot Cups (12oz)", quantity: 1, unit: "cups" }
    ]
  },
  {
    id: "prod-spanish-latte",
    name: "Iced Spanish Latte",
    nameKm: "កាហ្វេ ឡាតេអេស្ប៉ាញ ទឹកកក",
    category: "Iced Coffee",
    categoryKm: "កាហ្វេទឹកកក",
    price: 4.85,
    rating: 4.9,
    reviews: 1420,
    stock: 20,
    imageUrl: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=600&q=80",
    description: "Double shot espresso with velvety textured milk and a swirl of sweet condensed milk.",
    sku: "SKU-ICF-005",
    recipe: [
      { ingredientId: "ing-1", ingredientName: "House Espresso Blend Beans", quantity: 20, unit: "g" },
      { ingredientId: "ing-3", ingredientName: "Organic Whole Milk", quantity: 140, unit: "ml" },
      { ingredientId: "ing-16", ingredientName: "Sweetened Condensed Milk", quantity: 35, unit: "ml" },
      { ingredientId: "ing-12", ingredientName: "Cold Beverage Cups (16oz)", quantity: 1, unit: "cups" }
    ]
  },
  {
    id: "prod-dirty-coffee",
    name: "Artisan Dirty Coffee",
    nameKm: "កាហ្វេ Dirty Coffee",
    category: "Hot Coffee",
    categoryKm: "កាហ្វេក្តៅ",
    price: 4.95,
    rating: 4.8,
    reviews: 890,
    stock: 16,
    imageUrl: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80",
    description: "Hot intense double ristretto extracted directly over ice-cold sweet heavy milk.",
    sku: "SKU-HCF-005",
    recipe: [
      { ingredientId: "ing-1", ingredientName: "House Espresso Blend Beans", quantity: 22, unit: "g" },
      { ingredientId: "ing-3", ingredientName: "Organic Whole Milk", quantity: 100, unit: "ml" },
      { ingredientId: "ing-24", ingredientName: "Fresh Heavy Whipping Cream", quantity: 40, unit: "ml" },
      { ingredientId: "ing-26", ingredientName: "Compostable Hot Cups (8oz)", quantity: 1, unit: "cups" }
    ]
  },
  {
    id: "prod-hojicha-latte",
    name: "Kyoto Roasted Hojicha Latte",
    nameKm: "តែហូជីឆាជប៉ុន Roasted Hojicha",
    category: "Specialty",
    categoryKm: "ភេសជ្ជៈពិសេស",
    price: 5.50,
    rating: 4.8,
    reviews: 670,
    stock: 15,
    imageUrl: "https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&w=600&q=80",
    description: "Toasty smoky Japanese roasted green tea with nutty notes, steamed with oat milk.",
    sku: "SKU-SPC-002",
    recipe: [
      { ingredientId: "ing-19", ingredientName: "Kyoto Roasted Hojicha Powder", quantity: 8, unit: "g" },
      { ingredientId: "ing-4", ingredientName: "Barista Edition Oat Milk", quantity: 200, unit: "ml" },
      { ingredientId: "ing-11", ingredientName: "Compostable Hot Cups (12oz)", quantity: 1, unit: "cups" }
    ]
  },
  {
    id: "prod-mocha-reserve",
    name: "Belgian Dark Chocolate Mocha",
    nameKm: "កាហ្វេ ម៉ូកា Belgian Mocha",
    category: "Hot Coffee",
    categoryKm: "កាហ្វេក្តៅ",
    price: 5.15,
    rating: 4.9,
    reviews: 1350,
    stock: 18,
    imageUrl: "https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=600&q=80",
    description: "Espresso fused with 70% dark Belgian cocoa ganache and textured whole milk.",
    sku: "SKU-HCF-006",
    recipe: [
      { ingredientId: "ing-1", ingredientName: "House Espresso Blend Beans", quantity: 18, unit: "g" },
      { ingredientId: "ing-18", ingredientName: "Belgian Dark Chocolate Mocha Sauce", quantity: 30, unit: "ml" },
      { ingredientId: "ing-3", ingredientName: "Organic Whole Milk", quantity: 160, unit: "ml" },
      { ingredientId: "ing-11", ingredientName: "Compostable Hot Cups (12oz)", quantity: 1, unit: "cups" }
    ]
  },
  {
    id: "prod-frappe-caramel",
    name: "Salted Caramel Espresso Frappe",
    nameKm: "កាហ្វេក្រឡុក Salted Caramel Frappe",
    category: "Frappe",
    categoryKm: "ភេសជ្ជៈក្រឡុក",
    price: 5.95,
    rating: 4.9,
    reviews: 1780,
    stock: 20,
    imageUrl: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=600&q=80",
    description: "Double espresso blended with salted caramel, milk, and topped with mountain whipped cream.",
    sku: "SKU-FRP-001",
    recipe: [
      { ingredientId: "ing-1", ingredientName: "House Espresso Blend Beans", quantity: 20, unit: "g" },
      { ingredientId: "ing-3", ingredientName: "Organic Whole Milk", quantity: 120, unit: "ml" },
      { ingredientId: "ing-9", ingredientName: "Salted Caramel Sauce", quantity: 35, unit: "ml" },
      { ingredientId: "ing-24", ingredientName: "Fresh Heavy Whipping Cream", quantity: 30, unit: "ml" },
      { ingredientId: "ing-27", ingredientName: "Cold Beverage Cups (20oz)", quantity: 1, unit: "cups" }
    ]
  },
  {
    id: "prod-butter-croissant",
    name: "French Normandy Butter Croissant",
    nameKm: "នំក្រូសង់ប័រ Normandy Butter",
    category: "Pastries",
    categoryKm: "នំបុ័ង & នំខេក",
    price: 3.75,
    rating: 4.9,
    reviews: 2450,
    stock: 15,
    imageUrl: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80",
    description: "Pure Normandy butter croissant baked fresh every morning with 27 flaky honeycomb layers.",
    sku: "SKU-PST-003",
    recipe: [
      { ingredientId: "ing-22", ingredientName: "French Normandy Butter Croissants", quantity: 1, unit: "pcs" }
    ]
  },
  {
    id: "prod-pain-chocolat",
    name: "Pain au Chocolat",
    nameKm: "នំប៉័ងសូកូឡា Pain au Chocolat",
    category: "Pastries",
    categoryKm: "នំបុ័ង & នំខេក",
    price: 4.25,
    rating: 4.8,
    reviews: 1890,
    stock: 12,
    imageUrl: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80",
    description: "Buttery laminated dough wrapped around two batons of bittersweet 64% Valrhona chocolate.",
    sku: "SKU-PST-004",
    recipe: [
      { ingredientId: "ing-23", ingredientName: "Pain au Chocolat Pastries", quantity: 1, unit: "pcs" }
    ]
  },
  {
    id: "prod-beans-house",
    name: "House Espresso Blend (500g)",
    nameKm: "គ្រាប់កាហ្វេ House Blend (500g)",
    category: "Beans",
    categoryKm: "គ្រាប់កាហ្វេ",
    price: 22.00,
    rating: 5.0,
    reviews: 950,
    stock: 20,
    imageUrl: "https://images.unsplash.com/photo-1587734195503-904fca47e0e9?auto=format&fit=crop&w=600&q=80",
    description: "Signature house roast combining Latin American sweet chocolates with African fruitiness.",
    sku: "SKU-BNS-002",
    recipe: [
      { ingredientId: "ing-1", ingredientName: "House Espresso Blend Beans", quantity: 500, unit: "g" }
    ]
  }
];

export const CATEGORIES = [
  { id: "all", name: "All Menu", nameKm: "មុខទំនិញទាំងអស់", icon: "Coffee", color: "amber" },
  { id: "Hot Coffee", name: "Hot Coffee", nameKm: "កាហ្វេក្តៅ", icon: "Flame", color: "orange" },
  { id: "Iced Coffee", name: "Iced Coffee", nameKm: "កាហ្វេទឹកកក", icon: "Snowflake", color: "sky" },
  { id: "Aroma Signatures", name: "Aroma Signatures", nameKm: "កាហ្វេពិសេស Aroma", icon: "Sparkles", color: "purple" },
  { id: "Cappuccino", name: "Cappuccino", nameKm: "កាពូឈីណូ", icon: "Coffee", color: "amber" },
  { id: "Latte", name: "Latte", nameKm: "ឡាតេ", icon: "Milk", color: "amber" },
  { id: "Macchiato", name: "Macchiato", nameKm: "ម៉ាគីយ៉ាតូ", icon: "Coffee", color: "amber" },
  { id: "Americano", name: "Americano", nameKm: "អាមេរិកាណូ", icon: "Coffee", color: "amber" },
  { id: "Specialty", name: "Specialty Drinks", nameKm: "ភេសជ្ជៈពិសេស", icon: "CupSoda", color: "purple" },
  { id: "Frappe", name: "Ice Blended Frappe", nameKm: "ភេសជ្ជៈក្រឡុក", icon: "Snowflake", color: "sky" },
  { id: "Pastries", name: "Pastries", nameKm: "នំបុ័ង & នំខេក", icon: "Croissant", color: "amber" },
  { id: "Beans", name: "Coffee Beans", nameKm: "គ្រាប់កាហ្វេ", icon: "Sparkles", color: "emerald" }
];

export const INITIAL_ORDERS = [
  {
    id: "ord-1",
    orderNumber: "ORD-1036",
    buzzerNumber: "Table 04",
    items: [
      { productId: "prod-1", productName: "Artisan Pour Over", unitPrice: 4.75, quantity: 2, subtotal: 9.50, notes: "Oat milk on side" },
      { productId: "prod-9", productName: "Flaky Almond Croissant", unitPrice: 4.50, quantity: 1, subtotal: 4.50, notes: "Warmed up" }
    ],
    subtotal: 14.00,
    tax: 1.12,
    discount: 0.0,
    total: 15.12,
    paymentMethod: "CARD",
    amountPaid: 15.12,
    change: 0.0,
    orderType: "DINE_IN",
    cashierName: "Liam Vance",
    customerName: "Emma Watson",
    createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
    status: "COMPLETED"
  },
  {
    id: "ord-2",
    orderNumber: "ORD-1037",
    buzzerNumber: "Buzzer #08",
    items: [
      { productId: "prod-5", productName: "Nitro Cold Brew Reserve", unitPrice: 5.50, quantity: 2, subtotal: 11.00, notes: "Extra ice" }
    ],
    subtotal: 11.00,
    tax: 0.88,
    discount: 1.0,
    total: 10.88,
    paymentMethod: "QR_CODE",
    amountPaid: 20.00,
    change: 9.12,
    orderType: "TAKEAWAY",
    cashierName: "Liam Vance",
    customerName: "Alex Rivera",
    createdAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
    status: "COMPLETED"
  },
  {
    id: "ord-3",
    orderNumber: "ORD-1038",
    buzzerNumber: "Table 02",
    items: [
      { productId: "prod-2", productName: "Velvety Flat White", unitPrice: 4.50, quantity: 2, subtotal: 9.00, notes: "Extra hot" }
    ],
    subtotal: 9.00,
    tax: 0.72,
    discount: 0.0,
    total: 9.72,
    paymentMethod: "CASH",
    amountPaid: 20.00,
    change: 10.28,
    orderType: "DINE_IN",
    cashierName: "Sophia Bennett",
    customerName: "David Miller",
    createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    status: "COMPLETED"
  },
  {
    id: "ord-4",
    orderNumber: "ORD-1039",
    buzzerNumber: "Buzzer #14",
    items: [
      { productId: "prod-6", productName: "Iced Brown Sugar Oat Shaken", unitPrice: 5.75, quantity: 3, subtotal: 17.25, notes: "Light ice" }
    ],
    subtotal: 17.25,
    tax: 1.38,
    discount: 0.0,
    total: 18.63,
    paymentMethod: "CARD",
    amountPaid: 18.63,
    change: 0.0,
    orderType: "TAKEAWAY",
    cashierName: "Marcus Thorne",
    customerName: "Alex Rivera",
    createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    status: "COMPLETED"
  },
  {
    id: "ord-5",
    orderNumber: "ORD-1040",
    buzzerNumber: "VIP 01",
    items: [
      { productId: "prod-3", productName: "Caramel Brûlée Macchiato", unitPrice: 5.25, quantity: 1, subtotal: 5.25, notes: "Extra drizzle" },
      { productId: "prod-9", productName: "Flaky Almond Croissant", unitPrice: 4.50, quantity: 1, subtotal: 4.50, notes: "Warmed up" }
    ],
    subtotal: 9.75,
    tax: 0.78,
    discount: 0.0,
    total: 10.53,
    paymentMethod: "QR_CODE",
    amountPaid: 10.53,
    change: 0.0,
    orderType: "DINE_IN",
    cashierName: "Chloe Chen",
    customerName: "Michael Scott",
    createdAt: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
    status: "COMPLETED"
  },
  {
    id: "ord-6",
    orderNumber: "ORD-1041",
    channel: "ONLINE_ECOMMERCE",
    buzzerNumber: "Delivery #01",
    items: [
      { productId: "prod-latte-vanilla", productName: "Latte (with Vanilla)", unitPrice: 4.25, quantity: 2, subtotal: 8.50, notes: "Less sweet 50%" },
      { productId: "prod-butter-croissant", productName: "French Normandy Butter Croissant", unitPrice: 3.75, quantity: 2, subtotal: 7.50, notes: "Freshly baked" }
    ],
    subtotal: 16.00,
    tax: 1.28,
    discount: 0.0,
    total: 17.28,
    rielTotal: "70,850",
    paymentMethod: "BAKONG_KHQR",
    amountPaid: 17.28,
    change: 0.0,
    orderType: "DELIVERY",
    cashierName: "Online Store",
    customerName: "Phara",
    customerPhone: "096 927 6538",
    deliveryAddress: "#45, Street 288, Sangkat Boeng Keng Kang 1, Phnom Penh",
    carrier: "Cellcard 4G LTE",
    notes: "Online Store (Phnom Penh Delivery)",
    createdAt: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
    status: "COMPLETED"
  },
  {
    id: "ord-7",
    orderNumber: "ORD-1042",
    channel: "ONLINE_ECOMMERCE",
    buzzerNumber: "Pickup #02",
    items: [
      { productId: "prod-thnol", productName: "Iced Thnol Coffee (Aroma Signature)", unitPrice: 2.25, quantity: 2, subtotal: 4.50, notes: "Normal ice, condensed milk" },
      { productId: "prod-pain-chocolat", productName: "Pain au Chocolat", unitPrice: 4.25, quantity: 1, subtotal: 4.25, notes: "Warm up" }
    ],
    subtotal: 8.75,
    tax: 0.70,
    discount: 0.0,
    total: 9.45,
    rielTotal: "38,750",
    paymentMethod: "BAKONG_KHQR",
    amountPaid: 9.45,
    change: 0.0,
    orderType: "PICKUP",
    cashierName: "Online Store",
    customerName: "Sophea Kem",
    customerPhone: "012 888 999",
    deliveryAddress: "Pickup at Aroma Coffee Roastery BKK1",
    notes: "Online Store (Store Pickup)",
    createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    status: "COMPLETED"
  }
];

export const MODIFIER_GROUPS = [
  {
    id: "temperature",
    name: "Temperature",
    nameKm: "សីតុណ្ហភាព",
    required: false,
    options: [
      { id: "temp-hot", name: "Hot", nameKm: "ក្តៅ", price: 0.00 },
      { id: "temp-iced", name: "Iced", nameKm: "ត្រជាក់ (ទឹកកក)", price: 0.00 },
      { id: "temp-frappe", name: "Ice Blended / Frappe", nameKm: "ក្រឡុក (Frappe)", price: 0.50 }
    ]
  },
  {
    id: "size",
    name: "Cup Size",
    nameKm: "ទំហំកែវ",
    required: true,
    options: [
      { id: "sz-sm", name: "Small (8oz)", nameKm: "តូច (8oz)", price: 0.00 },
      { id: "sz-reg", name: "Medium (12oz)", nameKm: "កណ្តាល (12oz)", price: 0.50 },
      { id: "sz-lrg", name: "Large (16oz)", nameKm: "ធំ (16oz)", price: 1.00 },
      { id: "sz-xl", name: "Extra Large (20oz)", nameKm: "ធំពិសេស (20oz)", price: 1.50 }
    ]
  },
  {
    id: "sweetness",
    name: "Sweetness Score",
    nameKm: "កម្រិតជាតិស្ករ",
    required: false,
    options: [
      { id: "sw-100", name: "100% Regular Sweet", nameKm: "100% ផ្អែមធម្មតា", price: 0.00 },
      { id: "sw-75", name: "75% Less Sweet", nameKm: "75% ផ្អែមល្មម", price: 0.00 },
      { id: "sw-50", name: "50% Half Sweet", nameKm: "50% ផ្អែមពាក់កណ្តាល", price: 0.00 },
      { id: "sw-25", name: "25% Slight Sweet", nameKm: "25% ផ្អែមតិច", price: 0.00 },
      { id: "sw-0", name: "0% Sugar Free", nameKm: "0% គ្មានស្ករ", price: 0.00 },
      { id: "sw-120", name: "120% Extra Sweet", nameKm: "120% ផ្អែមខ្លាំង", price: 0.00 }
    ]
  },
  {
    id: "ice",
    name: "Ice Level Score",
    nameKm: "កម្រិតទឹកកក",
    required: false,
    options: [
      { id: "ice-100", name: "100% Regular Ice", nameKm: "100% ទឹកកកធម្មតា", price: 0.00 },
      { id: "ice-70", name: "70% Normal Ice", nameKm: "70% ទឹកកកសមល្មម", price: 0.00 },
      { id: "ice-50", name: "50% Less Ice", nameKm: "50% ទឹកកកតិច", price: 0.00 },
      { id: "ice-0", name: "0% No Ice", nameKm: "0% គ្មានទឹកកក", price: 0.00 },
      { id: "ice-extra", name: "Extra Ice", nameKm: "ទឹកកកច្រើន", price: 0.00 }
    ]
  },
  {
    id: "milk",
    name: "Milk Selection",
    nameKm: "ប្រភេទទឹកដោះគោ",
    required: false,
    options: [
      { id: "m-whole", name: "Organic Whole Milk", nameKm: "ទឹកដោះគោសុទ្ធ Whole Milk", price: 0.00 },
      { id: "m-oat", name: "Barista Edition Oat Milk", nameKm: "ទឹកដោះគោ Oat Milk Barista", price: 0.75 },
      { id: "m-almond", name: "Artisan Almond Milk", nameKm: "ទឹកដោះគោ Almond Milk", price: 0.75 },
      { id: "m-soy", name: "Organic Soy Milk", nameKm: "ទឹកសណ្តែកសៀង Soy Milk", price: 0.60 },
      { id: "m-coconut", name: "Creamy Coconut Milk", nameKm: "ខ្ទិះដូង Coconut Milk", price: 0.60 },
      { id: "m-condensed", name: "Sweet Condensed Milk", nameKm: "ទឹកដោះគោខាប់ Condensed Milk", price: 0.40 },
      { id: "m-breve", name: "Half & Half Breve", nameKm: "ទឹកដោះគោ Breve (Half & Half)", price: 0.80 },
      { id: "m-none", name: "No Milk (Black)", nameKm: "មិនដាក់ទឹកដោះគោ (កាហ្វេខ្មៅ)", price: 0.00 }
    ]
  },
  {
    id: "shots",
    name: "Espresso Intensity",
    nameKm: "កម្រិតកាហ្វេ Espresso",
    required: false,
    options: [
      { id: "s-standard", name: "Standard Shot(s)", nameKm: "កម្រិតធម្មតា Standard Shot", price: 0.00 },
      { id: "s-decaf", name: "Decaf Swiss Water", nameKm: "Decaf គ្មានជាតិកាហ្វេអ៊ីន", price: 0.00 },
      { id: "s-extra1", name: "+1 Extra Ristretto Shot", nameKm: "+1 បន្ថែម Ristretto Shot", price: 0.95 },
      { id: "s-extra2", name: "+2 Extra Double Shot", nameKm: "+2 បន្ថែម Double Shot", price: 1.80 },
      { id: "s-extra3", name: "+3 Extra Triple Shot", nameKm: "+3 បន្ថែម Triple Shot", price: 2.50 }
    ]
  },
  {
    id: "beans",
    name: "Coffee Bean Blend",
    nameKm: "ប្រភេទគ្រាប់កាហ្វេ",
    required: false,
    options: [
      { id: "b-house", name: "Signature House Blend", nameKm: "House Blend ប្រចាំហាង", price: 0.00 },
      { id: "b-ethiopian", name: "Single-Origin Ethiopian Guji", nameKm: "Ethiopian Guji ផ្កាម្លិះ", price: 0.60 },
      { id: "b-colombia", name: "Colombia Geisha Reserve", nameKm: "Colombia Geisha ពិសេស", price: 1.20 }
    ]
  },
  {
    id: "syrup",
    name: "Artisan Syrup Infusion",
    nameKm: "រសជាតិទឹកស៊ីរ៉ូបន្ថែម",
    required: false,
    options: [
      { id: "syr-none", name: "No Syrup", nameKm: "មិនបន្ថែមស៊ីរ៉ូ", price: 0.00 },
      { id: "syr-vanilla", name: "Madagascar Vanilla", nameKm: "វ៉ានីឡា Madagascar", price: 0.60 },
      { id: "syr-caramel", name: "Salted Caramel", nameKm: "ខារ៉ាមែល Salted Caramel", price: 0.60 },
      { id: "syr-brownsugar", name: "Dark Palm Brown Sugar", nameKm: "ស្ករត្នោត Dark Brown Sugar", price: 0.60 },
      { id: "syr-hazelnut", name: "Roasted Hazelnut", nameKm: "គ្រាប់ហេស៊ែលណាត់ Hazelnut", price: 0.60 },
      { id: "syr-whitemocha", name: "Belgian White Mocha", nameKm: "សូកូឡាស White Mocha", price: 0.75 },
      { id: "syr-lavender", name: "Lavender Blossom", nameKm: "ផ្កាឡាវេនឌ័រ Lavender", price: 0.75 }
    ]
  },
  {
    id: "toppings",
    name: "Premium Toppings & Foam",
    nameKm: "គ្រឿងបន្ថែម & ពពុះ",
    required: false,
    options: [
      { id: "top-none", name: "No Extra Topping", nameKm: "មិនបន្ថែមគ្រឿង", price: 0.00 },
      { id: "top-whip", name: "Whipped Cream", nameKm: "ក្រែម Whipped Cream", price: 0.60 },
      { id: "top-coldfoam", name: "Sweet Vanilla Cold Foam", nameKm: "ពពុះត្រជាក់ Vanilla Cold Foam", price: 0.75 },
      { id: "top-cheesefoam", name: "Sea Salt Cheese Foam", nameKm: "ពពុះឈីស Sea Salt Cheese", price: 0.85 },
      { id: "top-boba", name: "Brown Sugar Boba", nameKm: "គ្រាប់គុជស្ករត្នោត Boba", price: 0.75 },
      { id: "top-jelly", name: "Artisan Coffee Jelly", nameKm: "ចាហួយកាហ្វេ Coffee Jelly", price: 0.75 },
      { id: "top-cinnamon", name: "Cinnamon Dusting", nameKm: "រោយម្សៅឈើអែម Cinnamon", price: 0.00 }
    ]
  },
  {
    id: "prep",
    name: "Bakery & Serving Prep",
    nameKm: "ការរៀបចំ & ដុតកម្ដៅ",
    required: false,
    options: [
      { id: "prep-std", name: "Standard Serving", nameKm: "ការរៀបចំធម្មតា", price: 0.00 },
      { id: "prep-warm", name: "Warmed Up / Toasted", nameKm: "ដុតកម្ដៅ / អាំងក្តៅៗ", price: 0.00 },
      { id: "prep-butter", name: "Extra Butter on Side", nameKm: "បន្ថែមប័រដាច់ដោយឡែក", price: 0.50 },
      { id: "prep-cut", name: "Cut in Half", nameKm: "កាត់ពាក់កណ្តាល", price: 0.00 },
      { id: "prep-exhot", name: "Extra Hot (Drink)", nameKm: "ក្តៅខ្លាំង Extra Hot", price: 0.00 },
      { id: "prep-doublecup", name: "Double Cupped", nameKm: "ដាក់កែវពីរជាន់", price: 0.00 }
    ]
  }
];

export const DEMO_CUSTOMERS = [
  {
    id: "cust-sophara",
    name: "Sophara Len",
    phone: "0969276538",
    email: "lensophara@gmail.com",
    password: "password123",
    district: "Boeng Keng Kang",
    address: "#45, Street 288, Sangkat Boeng Keng Kang 1, Phnom Penh",
    tier: "Diamond VIP Member",
    points: 350,
    stamps: 8,
    avatar: "",
    visits: 19,
    favoriteDrink: "Iced Thnol Coffee (Aroma Signature)"
  },
  {
    id: "cust-0",
    name: "Phara",
    phone: "0969276538",
    email: "phara.len@gmail.com",
    district: "Boeng Keng Kang",
    address: "#45, Street 288, Sangkat Boeng Keng Kang 1, Phnom Penh",
    tier: "Gold VIP Member",
    points: 250,
    stamps: 6,
    avatar: "",
    visits: 18,
    favoriteDrink: "Iced Spanish Latte"
  },
  {
    id: "cust-1",
    name: "Sophea Kem",
    phone: "012888999",
    email: "sophea.kem@gmail.com",
    district: "Boeng Keng Kang",
    address: "#88, Street 51, BKK1, Phnom Penh",
    tier: "Gold VIP",
    points: 280,
    stamps: 8, // 8 of 10 coffee stamps collected (Buy 9 Get 1 Free)
    avatar: "",
    visits: 24,
    favoriteDrink: "Iced Brown Sugar Oat Shaken"
  },
  {
    id: "cust-2",
    name: "David Miller",
    phone: "017333444",
    email: "david.miller@yahoo.com",
    district: "Tuol Kouk",
    address: "#12, Street 315, Tuol Kouk, Phnom Penh",
    tier: "Silver Member",
    points: 150,
    stamps: 9, // 9 of 10 coffee stamps - 1 FREE REWARD DRINK READY!
    avatar: "",
    visits: 12,
    favoriteDrink: "Velvety Flat White"
  },
  {
    id: "cust-3",
    name: "Emma Watson",
    phone: "077123456",
    email: "emma.watson@gmail.com",
    tier: "Platinum Roaster",
    points: 450,
    stamps: 5,
    avatar: "",
    visits: 38,
    favoriteDrink: "Ceremonial Uji Matcha Latte"
  },
  {
    id: "cust-4",
    name: "Alex Rivera",
    phone: "010555666",
    email: "alex.rivera@gmail.com",
    tier: "Bronze Member",
    points: 80,
    stamps: 3,
    avatar: "",
    visits: 5,
    favoriteDrink: "Nitro Cold Brew Reserve"
  }
];

export const SYSTEM_PERMISSIONS = [
  { id: 'canAccessPos', label: 'POS Terminal & Register', labelKm: 'ស្ថានីយគិតប្រាក់ (POS)', category: 'Sales & POS', categoryKm: 'ការលក់ & បញ្ជរគិតប្រាក់', description: 'Take orders, apply discounts, and tender checkout', descriptionKm: 'ទទួលការកម្ម៉ង់ បញ្ចុះតម្លៃ និងគិតប្រាក់' },
  { id: 'canAccessKds', label: 'Kitchen Display System (KDS)', labelKm: 'ប្រព័ន្ធបង្ហាញផ្ទះបាយ (KDS)', category: 'Kitchen & Bar', categoryKm: 'ផ្ទះបាយ & អ្នកឆុង', description: 'View and mark drinks as completed in preparation queue', descriptionKm: 'មើលជួររៀបចំភេសជ្ជៈ និងបញ្ជាក់ការឆុងរួចរាល់' },
  { id: 'canAccessDashboard', label: 'Live Executive Dashboard', labelKm: 'ផ្ទាំងគ្រប់គ្រងទូទៅផ្ទាល់', category: 'Analytics', categoryKm: 'ការវិភាគ & ស្ថិតិ', description: 'View real-time sales revenue, charts, and metrics', descriptionKm: 'មើលចំណូលលក់ផ្ទាល់ ក្រាហ្វិក និងស្ថិតិ' },
  { id: 'canAccessInventory', label: 'Inventory & BOM Recipes', labelKm: 'ស្តុក & រូបមន្តផ្សំ', category: 'Operations', categoryKm: 'ប្រតិបត្តិការ & ស្តុក', description: 'Inspect stock levels, manage recipes, and receive supplies', descriptionKm: 'ត្រួតពិនិត្យស្តុក គ្រប់គ្រងរូបមន្ត និងទទួលទំនិញចូល' },
  { id: 'canAccessOrders', label: 'Order History & Receipts', labelKm: 'ប្រវត្តិការកម្ម៉ង់ & វិក្កយបត្រ', category: 'Sales & POS', categoryKm: 'ការលក់ & បញ្ជរគិតប្រាក់', description: 'View transaction ledger, receipts, re-print, and void', descriptionKm: 'មើលបញ្ជីប្រតិបត្តិការ បោះពុម្ពឡើងវិញ និងលុបវិក្កយបត្រ' },
  { id: 'canAccessReports', label: 'Management Reports & BI', labelKm: 'របាយការណ៍គ្រប់គ្រង & ហិរញ្ញវត្ថុ', category: 'Financials', categoryKm: 'ហិរញ្ញវត្ថុ & សាច់ប្រាក់', description: 'View COGS, peak heatmaps, spoilage, and Z-reports', descriptionKm: 'មើលថ្លៃដើមទំនិញ ម៉ោងលក់ដាច់ខ្លាំង និងរបាយការណ៍បិទវេន' },
  { id: 'canPerformOverrides', label: 'POS Manager Overrides', labelKm: 'ការអនុញ្ញាតពិសេសពីប្រធានហាង', category: 'Authorizations', categoryKm: 'ការអនុញ្ញាត & សិទ្ធិពិសេស', description: 'Authorize item voids, refunds, and discounts > 15%', descriptionKm: 'អនុញ្ញាតការលុបទំនិញ សងប្រាក់ និងបញ្ចុះតម្លៃលើស 15%' },
  { id: 'canSeeExpectedCash', label: 'Expected Cash Reconciliation', labelKm: 'ការផ្ទៀងផ្ទាត់សាច់ប្រាក់រំពឹងទុក', category: 'Financials', categoryKm: 'ហិរញ្ញវត្ថុ & សាច់ប្រាក់', description: 'View expected drawer balance (Disable for Blind Drop)', descriptionKm: 'មើលចំនួនសាច់ប្រាក់រំពឹងទុកក្នុងថត (បិទសម្រាប់ Blind Drop)' },
  { id: 'canManageStaff', label: 'User & Permission Management', labelKm: 'ការគ្រប់គ្រងបុគ្គលិក & សិទ្ធិ', category: 'Administration', categoryKm: 'ការគ្រប់គ្រងប្រព័ន្ធ', description: 'Add/edit staff, set wages, PINs, and grant permissions', descriptionKm: 'បន្ថែម/កែប្រែបុគ្គលិក កំណត់ប្រាក់ខែ លេខកូដ PIN និងសិទ្ធិ' },
  { id: 'canEditInventory', label: 'Modify Stock & Supplies', labelKm: 'កែប្រែស្តុក & វត្ថុធាតុដើម', category: 'Operations', categoryKm: 'ប្រតិបត្តិការ & ស្តុក', description: 'Adjust stock quantities, write off damaged goods', descriptionKm: 'កែតម្រូវបរិមាណស្តុក កត់ត្រាទំនិញខូចខាត' },
  { id: 'canEditMenu', label: 'Menu Catalog Management', labelKm: 'គ្រប់គ្រងបញ្ជីមុខម្ហូប & តម្លៃ', category: 'Operations', categoryKm: 'ប្រតិបត្តិការ & ស្តុក', description: 'Add, edit, or delete beverages, prices, and categories', descriptionKm: 'បន្ថែម កែប្រែ ឬលុបមុខភេសជ្ជៈ តម្លៃ និងប្រភេទ' }
];

export const ROLE_PERMISSIONS = {
  ADMIN: {
    role: "ADMIN",
    title: "Admin / Owner",
    titleKm: "ម្ចាស់ហាង / អ្នកគ្រប់គ្រងជាន់ខ្ពស់",
    badgeColor: "bg-purple-50 text-purple-700 border-purple-200",
    description: "Unrestricted access. Manages staff, financial reports, system configuration, menus, and inventory.",
    descriptionKm: "សិទ្ធិពេញលេញគ្រប់គ្រងបុគ្គលិក របាយការណ៍ហិរញ្ញវត្ថុ ការកំណត់ប្រព័ន្ធ មុខម្ហូប និងស្តុក។",
    allowedTabs: ['pos', 'dashboard', 'inventory', 'orders', 'reports', 'kds', 'staff', 'slideshow'],
    canPerformOverrides: true,
    canSeeExpectedCash: true,
    canManageStaff: true,
    canEditInventory: true,
    canEditMenu: true,
    permissions: [
      'canAccessPos', 'canAccessKds', 'canAccessDashboard', 'canAccessInventory', 
      'canAccessOrders', 'canAccessReports', 'canPerformOverrides', 'canSeeExpectedCash', 
      'canManageStaff', 'canEditInventory', 'canEditMenu'
    ]
  },
  MANAGER: {
    role: "MANAGER",
    title: "Store Manager",
    titleKm: "ប្រធានគ្រប់គ្រងហាង",
    badgeColor: "bg-amber-50 text-amber-700 border-amber-200",
    description: "Access to daily reports, inventory receiving, KDS, staff shift roster, and manager authorization overrides.",
    descriptionKm: "សិទ្ធិមើលរបាយការណ៍ប្រចាំថ្ងៃ ទទួលស្តុក ផ្ទះបាយ KDS បញ្ជីបុគ្គលិក និងអនុញ្ញាតការកែប្រែពិសេស។",
    allowedTabs: ['pos', 'dashboard', 'inventory', 'orders', 'reports', 'kds', 'staff', 'slideshow'],
    canPerformOverrides: true,
    canSeeExpectedCash: true,
    canManageStaff: true,
    canEditInventory: true,
    canEditMenu: false,
    permissions: [
      'canAccessPos', 'canAccessKds', 'canAccessDashboard', 'canAccessInventory', 
      'canAccessOrders', 'canAccessReports', 'canPerformOverrides', 'canSeeExpectedCash', 
      'canManageStaff', 'canEditInventory'
    ]
  },
  CASHIER: {
    role: "CASHIER",
    title: "Cashier",
    titleKm: "បេឡាធិការ (គិតប្រាក់)",
    badgeColor: "bg-sky-50 text-sky-700 border-sky-200",
    description: "Restricted strictly to POS ordering screen and shift reconciliation. Cannot access backend reports.",
    descriptionKm: "សិទ្ធិលើអេក្រង់គិតប្រាក់ POS និងផ្ទៀងផ្ទាត់សាច់ប្រាក់បិទវេន មិនអាចចូលមើលរបាយការណ៍ទូទៅបានឡើយ។",
    allowedTabs: ['pos', 'orders'],
    canPerformOverrides: false,
    canSeeExpectedCash: false, // Blind cash drop
    canManageStaff: false,
    canEditInventory: false,
    canEditMenu: false,
    permissions: [
      'canAccessPos', 'canAccessOrders'
    ]
  },
  BARISTA: {
    role: "BARISTA",
    title: "Barista / Kitchen",
    titleKm: "អ្នកឆុងកាហ្វេ / ផ្ទះបាយ",
    badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
    description: "Restricted to Kitchen Display System (KDS) drink preparation queue and order fulfillment.",
    descriptionKm: "សិទ្ធិលើអេក្រង់ផ្ទះបាយ KDS ដើម្បីមើលជួររៀបចំភេសជ្ជៈ និងបញ្ជាក់ការឆុងរួចរាល់។",
    allowedTabs: ['kds', 'orders'],
    canPerformOverrides: false,
    canSeeExpectedCash: false,
    canManageStaff: false,
    canEditInventory: false,
    canEditMenu: false,
    permissions: [
      'canAccessKds', 'canAccessOrders'
    ]
  },
  SECURITY: {
    role: "SECURITY",
    title: "Security & Compliance Officer",
    titleKm: "មន្ត្រីសុវត្ថិភាព & អនុលោមភាព",
    badgeColor: "bg-indigo-50 text-indigo-700 border-indigo-200",
    description: "Monitors security audit trails, cashier voids, manager overrides, shift discrepancies, and user access.",
    descriptionKm: "ត្រួតពិនិត្យកំណត់ហេតុសុវត្ថិភាព ការលុបវិក្កយបត្រ គម្លាតសាច់ប្រាក់ និងការចូលប្រើប្រាស់របស់បុគ្គលិក។",
    allowedTabs: ['pos', 'dashboard', 'orders', 'reports', 'staff'],
    canPerformOverrides: true,
    canSeeExpectedCash: true,
    canManageStaff: true,
    canEditInventory: false,
    canEditMenu: false,
    permissions: [
      'canAccessPos', 'canAccessDashboard', 'canAccessOrders', 'canAccessReports', 
      'canPerformOverrides', 'canSeeExpectedCash', 'canManageStaff'
    ]
  },
  USER: {
    role: "USER",
    title: "Authorized User",
    titleKm: "អ្នកប្រើប្រាស់មានសិទ្ធិ",
    badgeColor: "bg-slate-100 text-slate-700 border-slate-200",
    description: "Access to live dashboard, orders, inventory, and POS.",
    descriptionKm: "សិទ្ធិចូលមើលផ្ទាំងគ្រប់គ្រងផ្ទាល់ ប្រវត្តិបញ្ជាទិញ និងស្ថានីយ POS។",
    allowedTabs: ['dashboard', 'pos', 'inventory', 'orders', 'reports', 'kds', 'staff', 'slideshow'],
    canPerformOverrides: true,
    canSeeExpectedCash: true,
    canManageStaff: true,
    canEditInventory: true,
    canEditMenu: true,
    permissions: [
      'canAccessPos', 'canAccessKds', 'canAccessDashboard', 'canAccessInventory', 
      'canAccessOrders', 'canAccessReports', 'canPerformOverrides', 'canSeeExpectedCash', 
      'canManageStaff', 'canEditInventory', 'canEditMenu'
    ]
  },
  CUSTOMER: {
    role: "CUSTOMER",
    title: "Customer & VIP",
    titleKm: "សមាជិកអតិថិជន VIP",
    badgeColor: "bg-amber-950/80 text-amber-300 border-amber-800",
    description: "Access to live dashboard, order history, and POS terminal.",
    descriptionKm: "សិទ្ធិចូលមើលផ្ទាំងគ្រប់គ្រងផ្ទាល់ ប្រវត្តិកម្ម៉ង់ និងស្ថានីយ POS។",
    allowedTabs: ['dashboard', 'pos', 'inventory', 'orders', 'reports', 'kds', 'staff', 'slideshow'],
    canPerformOverrides: true,
    canSeeExpectedCash: true,
    canManageStaff: true,
    canEditInventory: true,
    canEditMenu: true,
    permissions: [
      'canAccessPos', 'canAccessKds', 'canAccessDashboard', 'canAccessInventory', 
      'canAccessOrders', 'canAccessReports', 'canPerformOverrides', 'canSeeExpectedCash', 
      'canManageStaff', 'canEditInventory', 'canEditMenu'
    ]
  }
};

export const DEMO_USERS = [
  {
    id: "usr-owner",
    name: "Len Sophara",
    email: "lensophara@gmail.com",
    password: "admin",
    role: "ADMIN",
    title: "System Owner & Lead Architect",
    pin: "7777",
    hourlyRate: 50.00,
    status: "ACTIVE",
    phone: "+855 12 888 999",
    avatar: "",
    faceEnrolled: false,
    lastLoginIp: "127.0.0.1",
    lastLoginDevice: "Desktop • Windows 11 (Google Verified)",
    lastLoginAt: new Date().toISOString(),
    lastLoginMethod: "GOOGLE_OAUTH",
    permissions: [
      'canAccessPos', 'canAccessKds', 'canAccessDashboard', 'canAccessInventory', 
      'canAccessOrders', 'canAccessReports', 'canPerformOverrides', 'canSeeExpectedCash', 
      'canManageStaff', 'canEditInventory', 'canEditMenu'
    ]
  },
  {
    id: "usr-3",
    name: "Marcus Thorne",
    email: "admin@cafe.com",
    password: "77778888",
    role: "ADMIN",
    title: "Administrator / Owner",
    pin: "77778888",
    hourlyRate: 28.00,
    status: "ACTIVE",
    phone: "+855 12 345 673",
    avatar: "",
    faceEnrolled: false,
    lastLoginIp: "103.216.54.12",
    lastLoginDevice: "Desktop • Windows 11 (Chrome 124)",
    lastLoginAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    lastLoginMethod: "PASSWORD",
    permissions: [
      'canAccessPos', 'canAccessKds', 'canAccessDashboard', 'canAccessInventory', 
      'canAccessOrders', 'canAccessReports', 'canPerformOverrides', 'canSeeExpectedCash', 
      'canManageStaff', 'canEditInventory', 'canEditMenu'
    ]
  },
  {
    id: "usr-2",
    name: "Sophia Bennett",
    email: "manager@cafe.com",
    password: "manager123",
    role: "MANAGER",
    title: "Store Manager",
    pin: "2222",
    hourlyRate: 22.00,
    status: "ACTIVE",
    phone: "+855 12 345 672",
    avatar: "",
    faceEnrolled: false,
    lastLoginIp: "192.168.1.102 (Manager Pad)",
    lastLoginDevice: "Tablet • iPad Pro (Safari 17)",
    lastLoginAt: new Date(Date.now() - 140 * 60 * 1000).toISOString(),
    lastLoginMethod: "PIN",
    permissions: [
      'canAccessPos', 'canAccessKds', 'canAccessDashboard', 'canAccessInventory', 
      'canAccessOrders', 'canAccessReports', 'canPerformOverrides', 'canSeeExpectedCash', 
      'canManageStaff', 'canEditInventory'
    ]
  },
  {
    id: "usr-4",
    name: "Chloe Chen",
    email: "cashier@cafe.com",
    password: "cashier123",
    role: "CASHIER",
    title: "Head Cashier & Register",
    pin: "4444",
    hourlyRate: 12.50,
    status: "ACTIVE",
    phone: "+855 12 345 674",
    avatar: "",
    faceEnrolled: false,
    lastLoginIp: "192.168.1.105 (POS Station #01)",
    lastLoginDevice: "POS Terminal • Windows 10 (POS Kiosk)",
    lastLoginAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    lastLoginMethod: "PIN",
    permissions: [
      'canAccessPos'
    ]
  },
  {
    id: "usr-1",
    name: "Liam Vance",
    email: "barista@cafe.com",
    password: "coffee123",
    role: "BARISTA",
    title: "Lead Barista & Roaster",
    pin: "1111",
    hourlyRate: 14.00,
    status: "ACTIVE",
    phone: "+855 12 345 671",
    avatar: "",
    faceEnrolled: false,
    lastLoginIp: "192.168.1.108 (Kitchen KDS)",
    lastLoginDevice: "Tablet • Android 13 (Chrome 122)",
    lastLoginAt: new Date(Date.now() - 220 * 60 * 1000).toISOString(),
    lastLoginMethod: "FACE_BIOMETRIC",
    permissions: [
      'canAccessKds', 'canAccessOrders'
    ]
  },
  {
    id: "usr-5",
    name: "Security Officer",
    email: "security@cafe.com",
    password: "security123",
    role: "SECURITY",
    title: "Security & Compliance Officer",
    pin: "5555",
    hourlyRate: 25.00,
    status: "ACTIVE",
    phone: "+855 12 345 675",
    avatar: "",
    faceEnrolled: false,
    lastLoginIp: "103.216.54.88 (HQ VPN)",
    lastLoginDevice: "Desktop • macOS Sonoma (Safari 17)",
    lastLoginAt: new Date(Date.now() - 340 * 60 * 1000).toISOString(),
    lastLoginMethod: "PASSWORD",
    permissions: [
      'canAccessPos', 'canAccessDashboard', 'canAccessOrders', 'canAccessReports', 
      'canPerformOverrides', 'canSeeExpectedCash', 'canManageStaff'
    ]
  }
];

export const PHOTO_PRESETS = [
  { name: "Espresso Shot", url: "https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=600&q=80" },
  { name: "Iced Latte", url: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=600&q=80" },
  { name: "Cappuccino", url: "https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=600&q=80" },
  { name: "Pour Over", url: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80" },
  { name: "Golden Croissant", url: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80" },
  { name: "Coffee Bag", url: "https://images.unsplash.com/photo-1587734195503-904fca47e0e9?auto=format&fit=crop&w=600&q=80" },
  { name: "Cinnamon Muffin", url: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80" },
  { name: "Matcha Tea", url: "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=600&q=80" }
];
