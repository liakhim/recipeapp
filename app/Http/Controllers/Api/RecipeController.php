<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Ingredient;
use App\Models\Recipe;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class RecipeController extends Controller
{
    public function index()
    {
        return Recipe::query()
            ->with('ingredients')
            ->where('is_published', true)
            ->latest()
            ->paginate(12);
    }

    public function store(Request $request)
    {
        $data = $this->validateRecipe($request);
        $ingredients = $data['ingredients'] ?? null;
        unset($data['ingredients']);

        $data['slug'] = $data['slug'] ?? $this->uniqueSlug($data['title']);

        $recipe = Recipe::create($data);
        $this->syncIngredients($recipe, $ingredients);

        return response()->json($recipe->load('ingredients'), 201);
    }

    public function show(Recipe $recipe)
    {
        return $recipe->load('ingredients');
    }

    public function update(Request $request, Recipe $recipe)
    {
        $data = $this->validateRecipe($request, $recipe);
        $ingredients = $data['ingredients'] ?? null;
        unset($data['ingredients']);

        $data['slug'] = $data['slug'] ?? $recipe->slug;

        $recipe->update($data);

        if ($ingredients !== null) {
            $this->syncIngredients($recipe, $ingredients);
        }

        return $recipe->load('ingredients');
    }

    public function destroy(Recipe $recipe)
    {
        $recipe->delete();

        return response()->noContent();
    }

    private function validateRecipe(Request $request, ?Recipe $recipe = null): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => [
                'nullable',
                'string',
                'max:255',
                Rule::unique('recipes', 'slug')->ignore($recipe),
            ],
            'description' => ['nullable', 'string'],
            'ingredients' => ['nullable', 'array'],
            'ingredients.*.id' => ['nullable', 'integer', 'exists:ingredients,id'],
            'ingredients.*.name' => ['required_without:ingredients.*.id', 'string', 'max:255'],
            'ingredients.*.amount' => ['nullable', 'numeric', 'min:0', 'max:999999.99'],
            'ingredients.*.unit' => ['nullable', 'string', 'max:32'],
            'ingredients.*.note' => ['nullable', 'string', 'max:255'],
            'instructions' => ['nullable', 'string'],
            'cooking_time_minutes' => ['nullable', 'integer', 'min:1', 'max:65535'],
            'servings' => ['nullable', 'integer', 'min:1', 'max:65535'],
            'image_url' => ['nullable', 'url', 'max:255'],
            'is_published' => ['boolean'],
        ]);
    }

    private function uniqueSlug(string $title): string
    {
        $slug = Str::slug($title);
        $candidate = $slug;
        $counter = 2;

        while (Recipe::where('slug', $candidate)->exists()) {
            $candidate = "{$slug}-{$counter}";
            $counter++;
        }

        return $candidate;
    }

    private function syncIngredients(Recipe $recipe, ?array $ingredients): void
    {
        if ($ingredients === null) {
            return;
        }

        $syncData = [];

        foreach ($ingredients as $ingredientData) {
            $ingredient = isset($ingredientData['id'])
                ? Ingredient::find($ingredientData['id'])
                : Ingredient::firstOrCreate(
                    ['slug' => Str::slug($ingredientData['name'])],
                    ['name' => $ingredientData['name']]
                );

            if (! $ingredient) {
                continue;
            }

            $syncData[$ingredient->id] = [
                'amount' => $ingredientData['amount'] ?? null,
                'unit' => $ingredientData['unit'] ?? null,
                'note' => $ingredientData['note'] ?? null,
            ];
        }

        $recipe->ingredients()->sync($syncData);
    }
}
