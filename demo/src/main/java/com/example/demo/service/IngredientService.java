package com.example.demo.service;

import com.example.demo.model.Ingredient;
import com.example.demo.model.RecipeItem;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class IngredientService {
    private final Map<String, Ingredient> ingredientMap = new ConcurrentHashMap<>();

    public IngredientService() {
        initDefaultIngredients();
    }

    private void initDefaultIngredients() {
        List<Ingredient> defaults = List.of(
            new Ingredient("ing-1", "House Espresso Blend Beans", "គ្រាប់កាហ្វេ House Blend", "g", 4500, 600, 0.03),
            new Ingredient("ing-2", "Ethiopian Guji Heirloom Beans", "គ្រាប់កាហ្វេ Ethiopian Guji", "g", 3200, 400, 0.04),
            new Ingredient("ing-3", "Organic Whole Milk", "ទឹកដោះគោសុទ្ធ Organic", "ml", 9500, 1500, 0.003),
            new Ingredient("ing-4", "Barista Edition Oat Milk", "ទឹកដោះគោ Oat Milk Barista", "ml", 7000, 1000, 0.005),
            new Ingredient("ing-5", "Artisan Almond Frangipane", "នំ Almond Frangipane", "pcs", 28, 6, 1.80),
            new Ingredient("ing-6", "Cardamom Brioche Knots", "នំ Cardamom Brioche", "pcs", 24, 6, 1.50),
            new Ingredient("ing-7", "Dark Brown Sugar Syrup", "ទឹកស្ករត្នោត Dark Brown Sugar", "ml", 2800, 400, 0.015),
            new Ingredient("ing-8", "Madagascar Vanilla Syrup", "ទឹកស៊ីរ៉ូវ៉ានីឡា Madagascar", "ml", 2200, 350, 0.018),
            new Ingredient("ing-9", "Salted Caramel Sauce", "ទឹកជ្រលក់ Salted Caramel", "ml", 1900, 300, 0.02),
            new Ingredient("ing-10", "Ceremonial Uji Matcha Powder", "ម្សៅតែបៃតង Uji Matcha", "g", 900, 150, 0.12),
            new Ingredient("ing-11", "Compostable Hot Cups (12oz)", "កែវក្រដាសក្តៅ (12oz)", "cups", 350, 50, 0.08),
            new Ingredient("ing-12", "Cold Beverage Cups (16oz)", "កែវភេសជ្ជៈត្រជាក់ (16oz)", "cups", 350, 50, 0.10),
            new Ingredient("ing-13", "Colombian Geisha Reserve Beans", "គ្រាប់កាហ្វេ Colombia Geisha", "g", 2200, 300, 0.06),
            new Ingredient("ing-14", "Cambodian Robusta Village Beans", "គ្រាប់កាហ្វេរ៉ូប៊ូស្តាខ្មែរ Robusta", "g", 4000, 500, 0.02),
            new Ingredient("ing-15", "Artisan Almond Milk", "ទឹកដោះគោអាល់ម៉ុន Almond Milk", "ml", 4500, 800, 0.006),
            new Ingredient("ing-16", "Sweetened Condensed Milk", "ទឹកដោះគោខាប់ Condensed Milk", "ml", 5500, 800, 0.004),
            new Ingredient("ing-17", "Roasted Hazelnut Syrup", "ទឹកស៊ីរ៉ូគ្រាប់ហេស៊ែលណាត់ Hazelnut", "ml", 1800, 300, 0.018),
            new Ingredient("ing-18", "Belgian Dark Chocolate Mocha Sauce", "ទឹកសូកូឡា Belgian Mocha", "ml", 2500, 400, 0.022),
            new Ingredient("ing-19", "Kyoto Roasted Hojicha Powder", "ម្សៅតែជប៉ុនលីង Roasted Hojicha", "g", 750, 120, 0.10),
            new Ingredient("ing-20", "Jasmine Green Tea Leaves", "ស្លឹកតែផ្កាម្លិះ Jasmine Green Tea", "g", 1500, 250, 0.025),
            new Ingredient("ing-21", "Tropical Passion Fruit Puree", "ទឹកផ្លែផាសិនសុទ្ធ Passion Puree", "ml", 2400, 400, 0.016),
            new Ingredient("ing-22", "French Normandy Butter Croissants", "នំក្រូសង់ប័រ Normandy Butter Croissant", "pcs", 35, 8, 1.20),
            new Ingredient("ing-23", "Pain au Chocolat Pastries", "នំប៉័ងសូកូឡា Pain au Chocolat", "pcs", 30, 6, 1.40),
            new Ingredient("ing-24", "Fresh Heavy Whipping Cream", "ក្រែមទឹកដោះគោ Heavy Cream", "ml", 3500, 500, 0.008),
            new Ingredient("ing-25", "Brown Sugar Boba Pearls", "គ្រាប់គុជស្ករត្នោត Boba Pearls", "g", 2500, 400, 0.01),
            new Ingredient("ing-26", "Compostable Hot Cups (8oz)", "កែវក្រដាសក្តៅតូច (8oz)", "cups", 220, 40, 0.07),
            new Ingredient("ing-27", "Cold Beverage Cups (20oz)", "កែវភេសជ្ជៈត្រជាក់ធំ (20oz)", "cups", 240, 40, 0.12),
            new Ingredient("ing-28", "Eco Drink Sip Lids", "គម្របកែវបរិស្ថាន Eco Lids", "lids", 650, 100, 0.03),
            new Ingredient("ing-29", "Biodegradable Paper Straws", "ទុយោក្រដាសធម្មជាតិ Straws", "straws", 700, 100, 0.02),
            new Ingredient("ing-30", "Barista Thermal Sticker Rolls", "ក្រដាសបិទកែវ Barista Stickers", "rolls", 30, 5, 2.50)
        );

        for (Ingredient ing : defaults) {
            ingredientMap.put(ing.getId(), ing);
        }
    }

    public List<Ingredient> getAllIngredients() {
        return new ArrayList<>(ingredientMap.values());
    }

    public Optional<Ingredient> getIngredientById(String id) {
        return Optional.ofNullable(ingredientMap.get(id));
    }

    public synchronized Ingredient restockIngredient(String id, double delta) {
        Ingredient ing = ingredientMap.get(id);
        if (ing != null) {
            ing.setStock(Math.max(0, Math.round((ing.getStock() + delta) * 100.0) / 100.0));
            return ing;
        }
        return null;
    }

    public synchronized boolean hasSufficientStock(List<RecipeItem> recipe, int quantity) {
        if (recipe == null || recipe.isEmpty()) return true;
        for (RecipeItem item : recipe) {
            Ingredient ing = ingredientMap.get(item.getIngredientId());
            if (ing == null || ing.getStock() < (item.getQuantity() * quantity)) {
                return false;
            }
        }
        return true;
    }

    public synchronized String getDepletedIngredientName(List<RecipeItem> recipe) {
        if (recipe == null) return null;
        for (RecipeItem item : recipe) {
            Ingredient ing = ingredientMap.get(item.getIngredientId());
            if (ing == null || ing.getStock() < item.getQuantity()) {
                return ing != null ? ing.getName() : "Raw material";
            }
        }
        return null;
    }

    public synchronized void deductForRecipe(List<RecipeItem> recipe, int quantity) {
        if (recipe == null) return;
        for (RecipeItem item : recipe) {
            Ingredient ing = ingredientMap.get(item.getIngredientId());
            if (ing != null) {
                double needed = item.getQuantity() * quantity;
                ing.setStock(Math.max(0, Math.round((ing.getStock() - needed) * 100.0) / 100.0));
            }
        }
    }

    public List<Ingredient> getLowStockIngredients() {
        return ingredientMap.values().stream()
                .filter(Ingredient::isLowStock)
                .toList();
    }
}
