<?php

namespace Tests\Feature;

use App\Models\Recipe;
use App\Models\Ingredient;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RecipeApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_recipes_can_be_listed(): void
    {
        $recipe = Recipe::create([
            'title' => 'Borscht',
            'slug' => 'borscht',
            'description' => 'Classic soup.',
        ]);
        $ingredient = Ingredient::create([
            'name' => 'Beetroot',
            'slug' => 'beetroot',
        ]);

        $recipe->ingredients()->attach($ingredient, [
            'amount' => 300,
            'unit' => 'g',
        ]);

        $this->getJson('/api/recipes')
            ->assertOk()
            ->assertJsonPath('data.0.title', 'Borscht')
            ->assertJsonPath('data.0.ingredients.0.name', 'Beetroot');
    }

    public function test_recipe_can_be_created(): void
    {
        $this->postJson('/api/recipes', [
            'title' => 'Apple Pie',
            'description' => 'Simple dessert.',
            'ingredients' => [
                ['name' => 'Apples', 'amount' => 2, 'unit' => 'pcs'],
                ['name' => 'Flour', 'amount' => 200, 'unit' => 'g'],
            ],
        ])
            ->assertCreated()
            ->assertJsonPath('title', 'Apple Pie')
            ->assertJsonPath('slug', 'apple-pie')
            ->assertJsonPath('ingredients.0.name', 'Apples')
            ->assertJsonPath('ingredients.0.pivot.amount', 2)
            ->assertJsonPath('ingredients.0.pivot.unit', 'pcs');

        $this->assertDatabaseHas('recipes', [
            'title' => 'Apple Pie',
            'slug' => 'apple-pie',
        ]);
        $this->assertDatabaseHas('ingredients', [
            'name' => 'Apples',
            'slug' => 'apples',
        ]);
        $this->assertDatabaseHas('ingredient_recipe', [
            'amount' => 2,
            'unit' => 'pcs',
        ]);
    }

    public function test_ingredients_can_be_listed(): void
    {
        Ingredient::create([
            'name' => 'Broccoli',
            'slug' => 'broccoli',
            'icon' => '🥦',
        ]);

        $this->getJson('/api/ingredients')
            ->assertOk()
            ->assertJsonPath('data.0.name', 'Broccoli');
    }

    public function test_ingredient_can_be_created(): void
    {
        $this->postJson('/api/ingredients', [
            'name' => 'Garlic',
            'icon' => '🧄',
        ])
            ->assertCreated()
            ->assertJsonPath('name', 'Garlic')
            ->assertJsonPath('slug', 'garlic');

        $this->assertDatabaseHas('ingredients', [
            'name' => 'Garlic',
            'slug' => 'garlic',
        ]);
    }

    public function test_spa_entrypoint_is_available(): void
    {
        $this->get('/app')
            ->assertOk()
            ->assertSee('data-spa-root', false);
    }

    public function test_recipe_spa_route_is_available(): void
    {
        $this->get('/app/recipes/1')
            ->assertOk()
            ->assertSee('data-spa-root', false);
    }

    public function test_shopping_list_spa_route_is_available(): void
    {
        $this->get('/app/shopping-list')
            ->assertOk()
            ->assertSee('data-spa-root', false);
    }
}
