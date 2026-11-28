package com.example.demo.service;

import com.example.demo.model.Product;
import com.example.demo.model.RecipeItem;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@Service
public class ProductService {
    private final IngredientService ingredientService;
    private final Map<String, Product> productMap = new ConcurrentHashMap<>();
    private final AtomicInteger idCounter = new AtomicInteger(100);

    public ProductService(IngredientService ingredientService) {
        this.ingredientService = ingredientService;
        initDefaultProducts();
    }

    private void initDefaultProducts() {
        // 1. Signature Espresso & Cappuccino
        Product pEspresso = new Product("prod-espresso-coffee", "Espresso Coffee", "កាហ្វេ អេសប្រេសសូ (ជាមួយសូកូឡា)",
            "Cappuccino", "កាពូឈីណូ", 4.53, 35,
            "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80",
            "A cappuccino beverage with 25ml espresso coffee and 85ml fresh milk foam.", "SKU-ESP-001");
        pEspresso.setSubtitle("with Chocolate");
        pEspresso.setRecipe(List.of(
            new RecipeItem("ing-1", "House Espresso Blend Beans", 20.0, "g"),
            new RecipeItem("ing-3", "Organic Whole Milk", 120.0, "ml"),
            new RecipeItem("ing-11", "Compostable Hot Cups (12oz)", 1.0, "cups")
        ));
        productMap.put(pEspresso.getId(), pEspresso);

        Product pCapChoco = new Product("prod-cappuccino-choco", "Cappuccino", "កាហ្វេ កាពូឈីណូ (ជាមួយសូកូឡា)",
            "Cappuccino", "កាពូឈីណូ", 4.53, 40,
            "https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=600&q=80",
            "Rich balanced espresso layered with velvety steamed milk and dusted with Belgian chocolate.", "SKU-CAP-001");
        pCapChoco.setSubtitle("with Chocolate");
        pCapChoco.setRecipe(List.of(
            new RecipeItem("ing-1", "House Espresso Blend Beans", 18.0, "g"),
            new RecipeItem("ing-3", "Organic Whole Milk", 150.0, "ml"),
            new RecipeItem("ing-18", "Belgian Dark Chocolate Mocha Sauce", 15.0, "ml"),
            new RecipeItem("ing-11", "Compostable Hot Cups (12oz)", 1.0, "cups")
        ));
        productMap.put(pCapChoco.getId(), pCapChoco);

        Product pCapOat = new Product("prod-cappuccino-oat", "Cappuccino", "កាហ្វេ កាពូឈីណូ (ទឹកដោះគោ Oat)",
            "Cappuccino", "កាពូឈីណូ", 3.90, 25,
            "https://images.unsplash.com/photo-1577968897966-3d4325b36b61?auto=format&fit=crop&w=600&q=80",
            "Single-origin espresso blended with micro-foamed Oatly Barista oat milk.", "SKU-CAP-002");
        pCapOat.setSubtitle("with Oat Milk");
        pCapOat.setRecipe(List.of(
            new RecipeItem("ing-1", "House Espresso Blend Beans", 18.0, "g"),
            new RecipeItem("ing-4", "Barista Edition Oat Milk", 150.0, "ml"),
            new RecipeItem("ing-11", "Compostable Hot Cups (12oz)", 1.0, "cups")
        ));
        productMap.put(pCapOat.getId(), pCapOat);

        Product pMacchiato = new Product("prod-macchiato-caramel", "Macchiato", "កាហ្វេ ម៉ាគីយ៉ាតូ (ខារ៉ាមែល)",
            "Macchiato", "ម៉ាគីយ៉ាតូ", 4.10, 22,
            "https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=600&q=80",
            "Freshly pulled espresso stained with silky milk foam and salted caramel drizzle.", "SKU-MAC-001");
        pMacchiato.setSubtitle("with Caramel");
        pMacchiato.setRecipe(List.of(
            new RecipeItem("ing-1", "House Espresso Blend Beans", 18.0, "g"),
            new RecipeItem("ing-3", "Organic Whole Milk", 60.0, "ml"),
            new RecipeItem("ing-9", "Salted Caramel Sauce", 20.0, "ml"),
            new RecipeItem("ing-26", "Compostable Hot Cups (8oz)", 1.0, "cups")
        ));
        productMap.put(pMacchiato.getId(), pMacchiato);

        Product pLatteVanilla = new Product("prod-latte-vanilla", "Latte", "កាហ្វេ ឡាតេ (វ៉ានីឡា)",
            "Latte", "ឡាតេ", 4.25, 30,
            "https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=600&q=80",
            "Bold espresso meets creamy steamed milk and organic Madagascar vanilla syrup.", "SKU-LAT-001");
        pLatteVanilla.setSubtitle("with Vanilla");
        pLatteVanilla.setRecipe(List.of(
            new RecipeItem("ing-1", "House Espresso Blend Beans", 18.0, "g"),
            new RecipeItem("ing-3", "Organic Whole Milk", 180.0, "ml"),
            new RecipeItem("ing-8", "Madagascar Vanilla Syrup", 20.0, "ml"),
            new RecipeItem("ing-11", "Compostable Hot Cups (12oz)", 1.0, "cups")
        ));
        productMap.put(pLatteVanilla.getId(), pLatteVanilla);

        Product pAmericano = new Product("prod-americano-classic", "Americano", "កាហ្វេ អាមេរិកាណូ (បុរាណ)",
            "Americano", "អាមេរិកាណូ", 3.50, 35,
            "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80",
            "Double shot intense espresso topped with hot purified water, preserving hazelnut crema.", "SKU-AME-001");
        pAmericano.setSubtitle("with Crema");
        pAmericano.setRecipe(List.of(
            new RecipeItem("ing-1", "House Espresso Blend Beans", 20.0, "g"),
            new RecipeItem("ing-11", "Compostable Hot Cups (12oz)", 1.0, "cups")
        ));
        productMap.put(pAmericano.getId(), pAmericano);

        // 2. Aroma / Cambodian Specialty Signatures
        Product pThnol = new Product("prod-thnol", "Iced Thnol Coffee (Aroma Signature)", "កាហ្វេថ្នល់ទឹកដោះគោ (Aroma Signature)",
            "Aroma Signatures", "កាហ្វេពិសេស Aroma", 2.25, 50,
            "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=600&q=80",
            "Cambodia's iconic dark roasted Robusta espresso blended with creamy condensed milk over ice.", "SKU-AROMA-001");
        pThnol.setRecipe(List.of(
            new RecipeItem("ing-14", "Cambodian Robusta Village Beans", 22.0, "g"),
            new RecipeItem("ing-16", "Sweetened Condensed Milk", 45.0, "ml"),
            new RecipeItem("ing-3", "Organic Whole Milk", 50.0, "ml"),
            new RecipeItem("ing-12", "Cold Beverage Cups (16oz)", 1.0, "cups")
        ));
        productMap.put(pThnol.getId(), pThnol);

        Product pPhum = new Product("prod-phum", "Cafe Phum (Village Roast)", "កាហ្វេភូមិខ្មែរ (Cafe Phum)",
            "Aroma Signatures", "កាហ្វេពិសេស Aroma", 2.00, 45,
            "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=600&q=80",
            "Traditional village-style dark drip coffee, intense and deeply aromatic with rich caramel notes.", "SKU-AROMA-002");
        pPhum.setRecipe(List.of(
            new RecipeItem("ing-14", "Cambodian Robusta Village Beans", 25.0, "g"),
            new RecipeItem("ing-12", "Cold Beverage Cups (16oz)", 1.0, "cups")
        ));
        productMap.put(pPhum.getId(), pPhum);

        Product pPassion = new Product("prod-passion", "Passion Milk Cream Tea", "តែផាសិនទឹកដោះគោស្រស់",
            "Aroma Signatures", "កាហ្វេពិសេស Aroma", 2.50, 35,
            "https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&w=600&q=80",
            "Tart tropical passion fruit seeds shaken with jasmine green tea and topped with sweet milk foam.", "SKU-AROMA-003");
        pPassion.setRecipe(List.of(
            new RecipeItem("ing-20", "Jasmine Green Tea Leaves", 10.0, "g"),
            new RecipeItem("ing-21", "Tropical Passion Fruit Puree", 40.0, "ml"),
            new RecipeItem("ing-3", "Organic Whole Milk", 80.0, "ml"),
            new RecipeItem("ing-12", "Cold Beverage Cups (16oz)", 1.0, "cups")
        ));
        productMap.put(pPassion.getId(), pPassion);

        Product pMatchaTube = new Product("prod-matcha-tube", "Matcha Green Tea Latte", "តែបៃតងម៉ាត់ឆាទឹកដោះគោ",
            "Aroma Signatures", "កាហ្វេពិសេស Aroma", 2.75, 30,
            "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=600&q=80",
            "Japanese Uji ceremonial matcha layered with fresh cold milk and sweet whipped foam.", "SKU-AROMA-004");
        pMatchaTube.setRecipe(List.of(
            new RecipeItem("ing-10", "Ceremonial Uji Matcha Powder", 12.0, "g"),
            new RecipeItem("ing-3", "Organic Whole Milk", 180.0, "ml"),
            new RecipeItem("ing-12", "Cold Beverage Cups (16oz)", 1.0, "cups")
        ));
        productMap.put(pMatchaTube.getId(), pMatchaTube);

        // 3. Hot Coffee / Espresso Bar
        Product p1 = new Product("prod-1", "Artisan Pour Over", "កាហ្វេតម្រង Artisan Pour Over",
            "Hot Coffee", "កាហ្វេក្តៅ", 4.75, 18, 
            "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80",
            "Single-origin Ethiopian Guji heirloom beans with floral jasmine & bright citrus notes.", "SKU-HCF-001");
        p1.setRecipe(List.of(
            new RecipeItem("ing-2", "Ethiopian Guji Heirloom Beans", 18.0, "g"),
            new RecipeItem("ing-11", "Compostable Hot Cups (12oz)", 1.0, "cups")
        ));
        productMap.put(p1.getId(), p1);

        Product p2 = new Product("prod-2", "Velvety Flat White", "កាហ្វេទឹកដោះគោ Flat White",
            "Hot Coffee", "កាហ្វេក្តៅ", 4.50, 14, 
            "https://images.unsplash.com/photo-1577968897966-3d4325b36b61?auto=format&fit=crop&w=600&q=80",
            "Double ristretto with micro-foamed whole milk and silky latte art.", "SKU-HCF-002");
        p2.setRecipe(List.of(
            new RecipeItem("ing-1", "House Espresso Blend Beans", 18.0, "g"),
            new RecipeItem("ing-3", "Organic Whole Milk", 180.0, "ml"),
            new RecipeItem("ing-11", "Compostable Hot Cups (12oz)", 1.0, "cups")
        ));
        productMap.put(p2.getId(), p2);

        Product p3 = new Product("prod-3", "Caramel Brûlée Macchiato", "ម៉ាគីយ៉ាតូ Caramel Brûlée",
            "Hot Coffee", "កាហ្វេក្តៅ", 5.25, 4, 
            "https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=600&q=80",
            "Vanilla steamed milk marked with espresso & salted caramel crunch drizzle.", "SKU-HCF-003");
        p3.setRecipe(List.of(
            new RecipeItem("ing-1", "House Espresso Blend Beans", 18.0, "g"),
            new RecipeItem("ing-3", "Organic Whole Milk", 160.0, "ml"),
            new RecipeItem("ing-9", "Salted Caramel Sauce", 25.0, "ml"),
            new RecipeItem("ing-11", "Compostable Hot Cups (12oz)", 1.0, "cups")
        ));
        productMap.put(p3.getId(), p3);

        Product p4 = new Product("prod-4", "Smoked Spanish Cortado", "កាហ្វេ Cortado",
            "Hot Coffee", "កាហ្វេក្តៅ", 4.25, 12, 
            "https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=600&q=80",
            "1:1 ratio of intense espresso and silky warm milk in a Gibraltar glass.", "SKU-HCF-004");
        p4.setRecipe(List.of(
            new RecipeItem("ing-1", "House Espresso Blend Beans", 18.0, "g"),
            new RecipeItem("ing-3", "Organic Whole Milk", 90.0, "ml"),
            new RecipeItem("ing-26", "Compostable Hot Cups (8oz)", 1.0, "cups")
        ));
        productMap.put(p4.getId(), p4);

        // 4. Iced Coffee & Cold Brew
        Product p5 = new Product("prod-5", "Nitro Cold Brew Reserve", "កាហ្វេត្រជាក់ Nitro Cold Brew",
            "Iced Coffee", "កាហ្វេទឹកកក", 5.50, 8, 
            "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=600&q=80",
            "20-hour slow-steeped cold brew infused with nitrogen for a Guinness-like velvety crema.", "SKU-ICF-001");
        p5.setRecipe(List.of(
            new RecipeItem("ing-1", "House Espresso Blend Beans", 25.0, "g"),
            new RecipeItem("ing-12", "Cold Beverage Cups (16oz)", 1.0, "cups")
        ));
        productMap.put(p5.getId(), p5);

        Product p6 = new Product("prod-6", "Iced Brown Sugar Oat Shaken", "កាហ្វេ Iced Brown Sugar Oat",
            "Iced Coffee", "កាហ្វេទឹកកក", 5.75, 3, 
            "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=600&q=80",
            "Blonde espresso vigorously shaken with dark muscovado sugar, cinnamon, and oat milk.", "SKU-ICF-002");
        p6.setRecipe(List.of(
            new RecipeItem("ing-1", "House Espresso Blend Beans", 18.0, "g"),
            new RecipeItem("ing-4", "Barista Edition Oat Milk", 200.0, "ml"),
            new RecipeItem("ing-7", "Dark Brown Sugar Syrup", 30.0, "ml"),
            new RecipeItem("ing-12", "Cold Beverage Cups (16oz)", 1.0, "cups")
        ));
        productMap.put(p6.getId(), p6);

        Product p7 = new Product("prod-7", "Pistachio Cold Cream Brew", "កាហ្វេ Pistachio Cold Cream",
            "Iced Coffee", "កាហ្វេទឹកកក", 5.95, 15,
            "https://images.unsplash.com/photo-1559496417-e7f25cb247f3?auto=format&fit=crop&w=600&q=80",
            "Smooth iced coffee topped with hand-whipped roasted pistachio sweet cream foam.", "SKU-ICF-003");
        p7.setRecipe(List.of(
            new RecipeItem("ing-1", "House Espresso Blend Beans", 20.0, "g"),
            new RecipeItem("ing-3", "Organic Whole Milk", 100.0, "ml"),
            new RecipeItem("ing-24", "Fresh Heavy Whipping Cream", 40.0, "ml"),
            new RecipeItem("ing-12", "Cold Beverage Cups (16oz)", 1.0, "cups")
        ));
        productMap.put(p7.getId(), p7);

        Product p8 = new Product("prod-8", "Kyoto Slow Drip on Ice", "កាហ្វេជប៉ុន Kyoto Slow Drip",
            "Iced Coffee", "កាហ្វេទឹកកក", 6.25, 6,
            "https://images.unsplash.com/photo-1517256064527-09c73fc73e38?auto=format&fit=crop&w=600&q=80",
            "Extracted drop by drop over 12 hours with Japanese towers; complex and winey.", "SKU-ICF-004");
        p8.setRecipe(List.of(
            new RecipeItem("ing-2", "Ethiopian Guji Heirloom Beans", 25.0, "g"),
            new RecipeItem("ing-12", "Cold Beverage Cups (16oz)", 1.0, "cups")
        ));
        productMap.put(p8.getId(), p8);

        Product pSpanishLatte = new Product("prod-spanish-latte", "Iced Spanish Latte", "កាហ្វេ ឡាតេអេស្ប៉ាញ ទឹកកក",
            "Iced Coffee", "កាហ្វេទឹកកក", 4.85, 20,
            "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=600&q=80",
            "Double shot espresso with velvety textured milk and a swirl of sweet condensed milk.", "SKU-ICF-005");
        pSpanishLatte.setRecipe(List.of(
            new RecipeItem("ing-1", "House Espresso Blend Beans", 20.0, "g"),
            new RecipeItem("ing-3", "Organic Whole Milk", 140.0, "ml"),
            new RecipeItem("ing-16", "Sweetened Condensed Milk", 35.0, "ml"),
            new RecipeItem("ing-12", "Cold Beverage Cups (16oz)", 1.0, "cups")
        ));
        productMap.put(pSpanishLatte.getId(), pSpanishLatte);

        Product pDirtyCoffee = new Product("prod-dirty-coffee", "Artisan Dirty Coffee", "កាហ្វេ Dirty Coffee",
            "Hot Coffee", "កាហ្វេក្តៅ", 4.95, 16,
            "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80",
            "Hot intense double ristretto extracted directly over ice-cold sweet heavy milk.", "SKU-HCF-005");
        pDirtyCoffee.setRecipe(List.of(
            new RecipeItem("ing-1", "House Espresso Blend Beans", 22.0, "g"),
            new RecipeItem("ing-3", "Organic Whole Milk", 100.0, "ml"),
            new RecipeItem("ing-24", "Fresh Heavy Whipping Cream", 40.0, "ml"),
            new RecipeItem("ing-26", "Compostable Hot Cups (8oz)", 1.0, "cups")
        ));
        productMap.put(pDirtyCoffee.getId(), pDirtyCoffee);

        // 5. Specialty Tea & Blended Frappes
        Product p16 = new Product("prod-16", "Ceremonial Uji Matcha Latte", "តែបៃតងជប៉ុន Ceremonial Matcha",
            "Specialty", "ភេសជ្ជៈពិសេស", 5.75, 10, 
            "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=600&q=80",
            "First-harvest Japanese stone-ground green tea whisked with creamy oat milk.", "SKU-SPC-001");
        p16.setRecipe(List.of(
            new RecipeItem("ing-10", "Ceremonial Uji Matcha Powder", 6.0, "g"),
            new RecipeItem("ing-4", "Barista Edition Oat Milk", 220.0, "ml"),
            new RecipeItem("ing-11", "Compostable Hot Cups (12oz)", 1.0, "cups")
        ));
        productMap.put(p16.getId(), p16);

        Product pHojicha = new Product("prod-hojicha-latte", "Kyoto Roasted Hojicha Latte", "តែហូជីឆាជប៉ុន Roasted Hojicha",
            "Specialty", "ភេសជ្ជៈពិសេស", 5.50, 15,
            "https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&w=600&q=80",
            "Toasty smoky Japanese roasted green tea with nutty notes, steamed with oat milk.", "SKU-SPC-002");
        pHojicha.setRecipe(List.of(
            new RecipeItem("ing-19", "Kyoto Roasted Hojicha Powder", 8.0, "g"),
            new RecipeItem("ing-4", "Barista Edition Oat Milk", 200.0, "ml"),
            new RecipeItem("ing-11", "Compostable Hot Cups (12oz)", 1.0, "cups")
        ));
        productMap.put(pHojicha.getId(), pHojicha);

        Product pMocha = new Product("prod-mocha-reserve", "Belgian Dark Chocolate Mocha", "កាហ្វេ ម៉ូកា Belgian Mocha",
            "Hot Coffee", "កាហ្វេក្តៅ", 5.15, 18,
            "https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=600&q=80",
            "Espresso fused with 70% dark Belgian cocoa ganache and textured whole milk.", "SKU-HCF-006");
        pMocha.setRecipe(List.of(
            new RecipeItem("ing-1", "House Espresso Blend Beans", 18.0, "g"),
            new RecipeItem("ing-18", "Belgian Dark Chocolate Mocha Sauce", 30.0, "ml"),
            new RecipeItem("ing-3", "Organic Whole Milk", 160.0, "ml"),
            new RecipeItem("ing-11", "Compostable Hot Cups (12oz)", 1.0, "cups")
        ));
        productMap.put(pMocha.getId(), pMocha);

        Product pFrappe = new Product("prod-frappe-caramel", "Salted Caramel Espresso Frappe", "កាហ្វេក្រឡុក Salted Caramel Frappe",
            "Frappe", "ភេសជ្ជៈក្រឡុក", 5.95, 20,
            "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=600&q=80",
            "Double espresso blended with salted caramel, milk, and topped with mountain whipped cream.", "SKU-FRP-001");
        pFrappe.setRecipe(List.of(
            new RecipeItem("ing-1", "House Espresso Blend Beans", 20.0, "g"),
            new RecipeItem("ing-3", "Organic Whole Milk", 120.0, "ml"),
            new RecipeItem("ing-9", "Salted Caramel Sauce", 35.0, "ml"),
            new RecipeItem("ing-24", "Fresh Heavy Whipping Cream", 30.0, "ml"),
            new RecipeItem("ing-27", "Cold Beverage Cups (20oz)", 1.0, "cups")
        ));
        productMap.put(pFrappe.getId(), pFrappe);

        // 6. Pastries & Artisan Bakery
        Product p9 = new Product("prod-9", "Flaky Almond Croissant", "នំក្រូសង់អាល់ម៉ុន Flaky Croissant",
            "Pastries", "នំបុ័ង & នំខេក", 4.50, 8, 
            "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80",
            "Twice-baked French butter croissant filled with frangipane almond cream.", "SKU-PST-001");
        p9.setRecipe(List.of(
            new RecipeItem("ing-5", "Artisan Almond Frangipane", 1.0, "pcs")
        ));
        productMap.put(p9.getId(), p9);

        Product p10 = new Product("prod-10", "Cardamom Cinnamon Swirl", "នំ Cardamom Brioche Swirl",
            "Pastries", "នំបុ័ង & នំខេក", 4.25, 9, 
            "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80",
            "Swedish bullar knot with fresh ground cardamom and pearl sugar.", "SKU-PST-002");
        p10.setRecipe(List.of(
            new RecipeItem("ing-6", "Cardamom Brioche Knots", 1.0, "pcs")
        ));
        productMap.put(p10.getId(), p10);

        Product pButterCroissant = new Product("prod-butter-croissant", "French Normandy Butter Croissant", "នំក្រូសង់ប័រ Normandy Butter",
            "Pastries", "នំបុ័ង & នំខេក", 3.75, 15,
            "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80",
            "Pure Normandy butter croissant baked fresh every morning with 27 flaky honeycomb layers.", "SKU-PST-003");
        pButterCroissant.setRecipe(List.of(
            new RecipeItem("ing-22", "French Normandy Butter Croissants", 1.0, "pcs")
        ));
        productMap.put(pButterCroissant.getId(), pButterCroissant);

        Product pPainChocolat = new Product("prod-pain-chocolat", "Pain au Chocolat", "នំប៉័ងសូកូឡា Pain au Chocolat",
            "Pastries", "នំបុ័ង & នំខេក", 4.25, 12,
            "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80",
            "Buttery laminated dough wrapped around two batons of bittersweet 64% Valrhona chocolate.", "SKU-PST-004");
        pPainChocolat.setRecipe(List.of(
            new RecipeItem("ing-23", "Pain au Chocolat Pastries", 1.0, "pcs")
        ));
        productMap.put(pPainChocolat.getId(), pPainChocolat);

        // 7. Beans & Retail Merchandise
        Product p13 = new Product("prod-13", "Ethiopian Guji Heirloom (340g)", "គ្រាប់កាហ្វេ Ethiopian Guji (340g)",
            "Beans", "គ្រាប់កាហ្វេ", 18.50, 15,
            "https://images.unsplash.com/photo-1587734195503-904fca47e0e9?auto=format&fit=crop&w=600&q=80",
            "Whole beans. Natural processed heirloom varietals with wild berry & lilac notes.", "SKU-BNS-001");
        p13.setRecipe(List.of(
            new RecipeItem("ing-2", "Ethiopian Guji Heirloom Beans", 340.0, "g")
        ));
        productMap.put(p13.getId(), p13);

        Product pBeansHouse = new Product("prod-beans-house", "House Espresso Blend (500g)", "គ្រាប់កាហ្វេ House Blend (500g)",
            "Beans", "គ្រាប់កាហ្វេ", 22.00, 20,
            "https://images.unsplash.com/photo-1587734195503-904fca47e0e9?auto=format&fit=crop&w=600&q=80",
            "Signature house roast combining Latin American sweet chocolates with African fruitiness.", "SKU-BNS-002");
        pBeansHouse.setRecipe(List.of(
            new RecipeItem("ing-1", "House Espresso Blend Beans", 500.0, "g")
        ));
        productMap.put(pBeansHouse.getId(), pBeansHouse);
    }

    public List<Product> getAllProducts() {
        // Dynamically compute auto-disabling state based on raw ingredient levels
        for (Product product : productMap.values()) {
            if (product.getStock() <= 0) {
                product.setAutoDisabled(true);
                product.setDisabledReason("Finished Stock");
            } else if (!ingredientService.hasSufficientStock(product.getRecipe(), 1)) {
                String missing = ingredientService.getDepletedIngredientName(product.getRecipe());
                product.setAutoDisabled(true);
                product.setDisabledReason("Missing: " + (missing != null ? missing : "Ingredients"));
            } else {
                product.setAutoDisabled(false);
                product.setDisabledReason("");
            }
        }
        return new ArrayList<>(productMap.values());
    }

    public Optional<Product> getProductById(String id) {
        return Optional.ofNullable(productMap.get(id));
    }

    public synchronized Product addProduct(Product product) {
        if (product.getId() == null || product.getId().isBlank()) {
            product.setId("prod-" + idCounter.incrementAndGet());
        }
        if (product.getSku() == null || product.getSku().isBlank()) {
            product.setSku("SKU-" + (int)(Math.random() * 9000 + 1000));
        }
        if (product.getImageUrl() == null || product.getImageUrl().isBlank()) {
            product.setImageUrl("https://images.unsplash.com/photo-1509785307050-d4066910ec1e?auto=format&fit=crop&w=500&q=80");
        }
        productMap.put(product.getId(), product);
        return product;
    }

    public synchronized Optional<Product> updateProduct(String id, Product updated) {
        if (!productMap.containsKey(id)) {
            return Optional.empty();
        }
        Product existing = productMap.get(id);
        existing.setName(updated.getName());
        existing.setCategory(updated.getCategory());
        existing.setPrice(updated.getPrice());
        existing.setStock(updated.getStock());
        if (updated.getImageUrl() != null && !updated.getImageUrl().isBlank()) {
            existing.setImageUrl(updated.getImageUrl());
        }
        if (updated.getDescription() != null) {
            existing.setDescription(updated.getDescription());
        }
        if (updated.getRecipe() != null && !updated.getRecipe().isEmpty()) {
            existing.setRecipe(updated.getRecipe());
        }
        return Optional.of(existing);
    }

    public synchronized Optional<Product> updateStock(String id, int delta) {
        Product product = productMap.get(id);
        if (product == null) {
            return Optional.empty();
        }
        int newStock = Math.max(0, product.getStock() + delta);
        product.setStock(newStock);
        return Optional.of(product);
    }

    public synchronized boolean deductStock(String id, int quantity) {
        Product product = productMap.get(id);
        if (product == null || product.getStock() < quantity) {
            return false;
        }
        product.setStock(product.getStock() - quantity);
        return true;
    }

    public synchronized boolean deleteProduct(String id) {
        return productMap.remove(id) != null;
    }

    public List<Product> getLowStockProducts() {
        return getAllProducts().stream()
                .filter(Product::isLowStock)
                .toList();
    }
}
