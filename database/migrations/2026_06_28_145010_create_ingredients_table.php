<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('ingredients', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('icon')->nullable();
            $table->timestamps();
        });

        Schema::create('ingredient_recipe', function (Blueprint $table) {
            $table->id();
            $table->foreignId('recipe_id')->constrained()->cascadeOnDelete();
            $table->foreignId('ingredient_id')->constrained()->cascadeOnDelete();
            $table->decimal('amount', 8, 2)->nullable();
            $table->string('unit', 32)->nullable();
            $table->string('note')->nullable();
            $table->timestamps();

            $table->unique(['recipe_id', 'ingredient_id']);
        });

        DB::table('recipes')
            ->whereNotNull('ingredients')
            ->orderBy('id')
            ->get(['id', 'ingredients'])
            ->each(function ($recipe) {
                $ingredients = json_decode($recipe->ingredients, true);

                if (! is_array($ingredients)) {
                    return;
                }

                foreach ($ingredients as $ingredient) {
                    $name = is_array($ingredient) ? ($ingredient['name'] ?? $ingredient['title'] ?? null) : $ingredient;

                    if (! is_string($name) || trim($name) === '') {
                        continue;
                    }

                    $slug = Str::slug($name);
                    $now = now();
                    $ingredientId = DB::table('ingredients')->where('slug', $slug)->value('id');

                    if (! $ingredientId) {
                        $ingredientId = DB::table('ingredients')->insertGetId([
                            'name' => $name,
                            'slug' => $slug,
                            'created_at' => $now,
                            'updated_at' => $now,
                        ]);
                    }

                    DB::table('ingredient_recipe')->updateOrInsert(
                        [
                            'recipe_id' => $recipe->id,
                            'ingredient_id' => $ingredientId,
                        ],
                        [
                            'amount' => is_array($ingredient) ? ($ingredient['amount'] ?? null) : null,
                            'unit' => is_array($ingredient) ? ($ingredient['unit'] ?? null) : null,
                            'note' => is_array($ingredient) ? ($ingredient['note'] ?? null) : null,
                            'created_at' => $now,
                            'updated_at' => $now,
                        ]
                    );
                }
            });

        Schema::table('recipes', function (Blueprint $table) {
            $table->dropColumn('ingredients');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('recipes', function (Blueprint $table) {
            $table->json('ingredients')->nullable()->after('description');
        });

        Schema::dropIfExists('ingredient_recipe');
        Schema::dropIfExists('ingredients');
    }
};
