<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Ingredient;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class IngredientController extends Controller
{
    public function index()
    {
        return Ingredient::query()
            ->orderBy('name')
            ->paginate(50);
    }

    public function store(Request $request)
    {
        $data = $this->validateIngredient($request);
        $data['slug'] = $data['slug'] ?? $this->uniqueSlug($data['name']);

        return response()->json(Ingredient::create($data), 201);
    }

    public function show(Ingredient $ingredient)
    {
        return $ingredient;
    }

    public function update(Request $request, Ingredient $ingredient)
    {
        $data = $this->validateIngredient($request, $ingredient);
        $data['slug'] = $data['slug'] ?? $ingredient->slug;

        $ingredient->update($data);

        return $ingredient;
    }

    public function destroy(Ingredient $ingredient)
    {
        $ingredient->delete();

        return response()->noContent();
    }

    private function validateIngredient(Request $request, ?Ingredient $ingredient = null): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'slug' => [
                'nullable',
                'string',
                'max:255',
                Rule::unique('ingredients', 'slug')->ignore($ingredient),
            ],
            'icon' => ['nullable', 'string', 'max:255'],
        ]);
    }

    private function uniqueSlug(string $name): string
    {
        $slug = Str::slug($name);
        $candidate = $slug;
        $counter = 2;

        while (Ingredient::where('slug', $candidate)->exists()) {
            $candidate = "{$slug}-{$counter}";
            $counter++;
        }

        return $candidate;
    }
}
