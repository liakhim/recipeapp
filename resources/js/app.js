import './bootstrap';

const appRoot = document.querySelector('[data-spa-root]');

const routes = [
    { name: 'home', pattern: /^\/app\/?$/, render: renderHome },
    { name: 'shopping-list', pattern: /^\/app\/shopping-list\/?$/, render: renderShoppingList },
    { name: 'recipe', pattern: /^\/app\/recipes\/(\d+)\/?$/, render: ([, id]) => renderRecipeDetail(id) },
    { name: 'placeholder', pattern: /^\/app\/(favorites|profile|category\/[^/]+)\/?$/, render: ([, page]) => renderPlaceholder(page) },
];

const fallbackRecipes = [
    {
        id: 1,
        title: 'Паста с курицей и брокколи',
        description: '520 ккал',
        cooking_time_minutes: 20,
        image_url: '/assets/2222.jpg',
        ingredients: ['Куриное филе', 'Брокколи', 'Паста', 'Сливки 10%'],
        servings: 2,
    },
    {
        id: 2,
        title: 'Лосось с рисом и авокадо',
        description: '610 ккал',
        cooking_time_minutes: 25,
        image_url: '/assets/1.webp',
        ingredients: ['Лосось', 'Рис', 'Авокадо', 'Кунжут'],
        servings: 2,
    },
    {
        id: 3,
        title: 'Чечевичный суп с овощами',
        description: '320 ккал',
        cooking_time_minutes: 15,
        image_url: '/assets/2222.jpg',
        ingredients: ['Чечевица', 'Морковь', 'Томаты', 'Зелень'],
        servings: 3,
    },
];

if (appRoot) {
    document.addEventListener('click', handleSpaClick);
    window.addEventListener('popstate', renderRoute);
    renderRoute();
}

function navigateTo(path) {
    if (window.location.pathname === path) {
        return;
    }

    window.history.pushState({}, '', path);
    renderRoute();
}

function renderRoute() {
    const path = window.location.pathname;
    const route = routes.find((candidate) => candidate.pattern.test(path));

    if (!route) {
        renderNotFound();
        return;
    }

    const match = path.match(route.pattern);
    route.render(match);
    window.scrollTo({ top: 0 });
}

function handleSpaClick(event) {
    const link = event.target.closest('a[href]');

    if (!link || link.target || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
    }

    const url = new URL(link.href, window.location.origin);

    if (url.origin !== window.location.origin || !url.pathname.startsWith('/app')) {
        return;
    }

    event.preventDefault();
    navigateTo(url.pathname);
}

function renderHome() {
    appRoot.className = 'phone-shell';
    appRoot.innerHTML = `
        <header class="topbar">
            <a class="brand" href="/app">Green<span>Plate</span></a>
        </header>

        <section class="intro">
            <h1>Что будем готовить?</h1>
        </section>

        <form class="search-card" action="/app" method="get">
            <span aria-hidden="true">⌕</span>
            <input name="search" type="search" placeholder="Найти рецепт, ингредиент, блюдо...">
        </form>

        <section class="ingredient-card">
            <div class="ingredient-copy">
                <h2>Что есть<br>у вас дома?</h2>
                <p>Выберите ингредиенты,<br>а мы подберем рецепты</p>
                <div class="ingredient-pills" aria-label="Ингредиенты">
                    <button type="button">🍅</button>
                    <button type="button">🥑</button>
                    <button type="button">🥦</button>
                    <button type="button">＋</button>
                </div>
            </div>
            <img src="/assets/1.webp" alt="Салат с курицей и авокадо">
            <a class="round-action" href="/app/recipes/1" aria-label="Перейти к подбору">→</a>
        </section>

        <section class="section-block">
            <div class="section-heading">
                <h2>Рекомендации для вас</h2>
                <a href="/app/category/recommended">Смотреть все</a>
            </div>
            <div id="recipes" class="recipe-strip" aria-live="polite">
                <article class="recipe-tile is-loading"></article>
                <article class="recipe-tile is-loading"></article>
            </div>
        </section>

        <a class="shopping-card" href="/app/shopping-list">
            <div class="basket-icon">🧺</div>
            <div>
                <h2>Список покупок</h2>
                <p>Добавляйте ингредиенты<br>и ничего не забудьте!</p>
            </div>
            <span>→</span>
        </a>

        <section class="section-block categories-block">
            <h2>Популярное</h2>
            <div class="categories-row">
                <a href="/app/category/quick"><span>🔥</span>Быстрые</a>
                <a href="/app/category/healthy"><span>🥗</span>Полезные</a>
                <a href="/app/category/world"><span>🌍</span>Кухни мира</a>
                <a href="/app/category/desserts"><span>🧁</span>Десерты</a>
                <a href="/app/category/vegan"><span>🌱</span>Вегетарианские</a>
            </div>
        </section>

        ${bottomNav('home')}
    `;

    loadRecipes();
}

function loadRecipes() {
    fetch('/api/recipes', { headers: { Accept: 'application/json' } })
        .then((response) => {
            if (!response.ok) {
                throw new Error('Failed to load recipes');
            }

            return response.json();
        })
        .then((payload) => {
            const recipes = payload.data ?? payload;
            renderRecipes(recipes.length ? recipes : fallbackRecipes);
        })
        .catch((error) => {
            console.error(error);
            renderRecipes(fallbackRecipes);
        });
}

function renderRecipes(recipes) {
    const recipesRoot = document.querySelector('#recipes');

    if (!recipesRoot) {
        return;
    }

    recipesRoot.className = 'recipe-strip';
    recipesRoot.innerHTML = recipes.map((recipe, index) => {
        const imageUrl = recipe.image_url || fallbackRecipes[index % fallbackRecipes.length].image_url;
        const time = recipe.cooking_time_minutes || [20, 25, 15][index % 3];
        const calories = recipe.description || ['520 ккал', '610 ккал', '320 ккал'][index % 3];

        return `
            <article class="recipe-tile">
                <a href="/app/recipes/${recipe.id}" class="recipe-image-link" aria-label="Открыть рецепт ${escapeHtml(recipe.title)}">
                    <img src="${escapeHtml(imageUrl)}" alt="${escapeHtml(recipe.title)}">
                    <span class="time-badge">◷ ${escapeHtml(time)} мин</span>
                    <span class="favorite-button" aria-hidden="true">♡</span>
                </a>
                <h3>${escapeHtml(recipe.title)}</h3>
                <p>🔥 ${escapeHtml(calories)}</p>
            </article>
        `;
    }).join('');
}

function renderShoppingList() {
    const missingItems = [
        { icon: '🧄', name: 'Чеснок' },
        { icon: '🫙', name: 'Оливковое масло' },
        { icon: '🧀', name: 'Пармезан' },
    ];
    const availableItems = [
        { icon: '🌿', name: 'Куриное филе' },
        { icon: '🥦', name: 'Брокколи' },
        { icon: '🍝', name: 'Паста' },
        { icon: '🥛', name: 'Сливки 10%' },
    ];

    appRoot.className = 'phone-shell shopping-list-shell';
    appRoot.innerHTML = `
        <header class="simple-page-header">
            <a href="/app" aria-label="Назад">‹</a>
            <span>Список покупок</span>
            <i aria-hidden="true"></i>
        </header>

        <section class="shopping-list-card">
            <div class="shopping-list-title">
                <h1>Список покупок</h1>
                <p>${missingItems.length} товара</p>
            </div>
            <div class="shopping-list-section">
                <h2>Не хватает</h2>
                <ul>${missingItems.map((item) => shoppingItemTemplate(item, false)).join('')}</ul>
            </div>
            <div class="shopping-list-divider"></div>
            <div class="shopping-list-section">
                <h2>У вас есть</h2>
                <ul>${availableItems.map((item) => shoppingItemTemplate(item, true)).join('')}</ul>
            </div>
            <button class="share-list-button" type="button">Поделиться списком</button>
        </section>
        ${bottomNav('shopping-list')}
    `;
}

function shoppingItemTemplate(item, checked) {
    return `
        <li class="shopping-list-item ${checked ? 'is-checked' : ''}">
            <span class="shopping-item-name"><b>${item.icon}</b>${escapeHtml(item.name)}</span>
            <span class="shopping-check" aria-hidden="true">${checked ? '✓' : ''}</span>
        </li>
    `;
}

function renderRecipeDetail(recipeId) {
    fetch(`/api/recipes/${recipeId}`, { headers: { Accept: 'application/json' } })
        .then((response) => {
            if (!response.ok) {
                throw new Error('Recipe fallback');
            }

            return response.json();
        })
        .then(drawRecipeDetail)
        .catch(() => {
            const recipe = fallbackRecipes.find((item) => String(item.id) === String(recipeId)) ?? fallbackRecipes[0];
            drawRecipeDetail(recipe);
        });
}

function drawRecipeDetail(recipe) {
    const ingredients = normalizeIngredients(recipe.ingredients);
    const calories = recipe.description?.match(/\d+\s*ккал/i)?.[0] || recipe.description || '520 ккал';
    const servings = recipe.servings || 2;
    const steps = recipeSteps(recipe);

    appRoot.className = 'phone-shell recipe-detail-shell';
    appRoot.innerHTML = `
        <article class="cooking-card">
            <header class="cooking-header">
                <a href="/app" aria-label="Назад">‹</a>
                <h1>${escapeHtml(recipe.title)}</h1>
                <span aria-hidden="true"></span>
            </header>

            <nav class="recipe-tabs" aria-label="Разделы рецепта">
                <button type="button" data-recipe-tab="ingredients">Ингредиенты</button>
                <button class="is-active" type="button" data-recipe-tab="steps">Шаги</button>
                <button type="button" data-recipe-tab="nutrition">Пищевая ценность</button>
            </nav>

            <div class="recipe-tab-panel" data-recipe-panel="ingredients" hidden>
                <div class="ingredients-heading compact">
                    <h2>Ингредиенты</h2>
                    <span>${escapeHtml(servings)} порции</span>
                </div>
                <ul class="ingredients-list cooking-ingredients-list">
                    ${ingredients.map((ingredient, index) => `
                        <li><span><b>${ingredientIcon(index)}</b>${escapeHtml(ingredient.name)}</span><small>${escapeHtml(ingredient.amount)}</small></li>
                    `).join('')}
                </ul>
            </div>

            <div class="recipe-tab-panel" data-recipe-panel="steps">
                <ol class="cooking-steps">
                    ${steps.map((step, index) => `
                        <li class="cooking-step">
                            <img src="${escapeHtml(step.image)}" alt="Шаг ${index + 1}">
                            <div><p>${escapeHtml(step.text)}</p><small>◷ ${escapeHtml(step.time)} мин</small></div>
                            <span aria-hidden="true">✓</span>
                        </li>
                    `).join('')}
                </ol>
            </div>

            <div class="recipe-tab-panel" data-recipe-panel="nutrition" hidden>
                <div class="nutrition-grid">
                    <div><strong>${escapeHtml(calories)}</strong><span>Калории</span></div>
                    <div><strong>32 г</strong><span>Белки</span></div>
                    <div><strong>18 г</strong><span>Жиры</span></div>
                    <div><strong>64 г</strong><span>Углеводы</span></div>
                </div>
                <p class="nutrition-note">Расчет примерный и зависит от точного веса ингредиентов и способа приготовления.</p>
            </div>

            <button class="start-cooking cooking-start" type="button">Начать готовить</button>
        </article>
    `;

    bindRecipeTabs();
}

function renderPlaceholder(page) {
    const title = pageTitle(page);

    appRoot.className = 'phone-shell shopping-list-shell';
    appRoot.innerHTML = `
        <header class="simple-page-header">
            <a href="/app" aria-label="Назад">‹</a>
            <span>${escapeHtml(title)}</span>
            <i aria-hidden="true"></i>
        </header>
        <section class="shopping-list-card empty-page-card">
            <h1>${escapeHtml(title)}</h1>
            <p>Раздел подготовлен в роутинге SPA и будет наполнен данными следующим этапом.</p>
            <a class="share-list-button empty-page-link" href="/app">На главную</a>
        </section>
    `;
}

function renderNotFound() {
    appRoot.className = 'phone-shell shopping-list-shell';
    appRoot.innerHTML = `
        <header class="simple-page-header">
            <a href="/app" aria-label="Назад">‹</a>
            <span>Не найдено</span>
            <i aria-hidden="true"></i>
        </header>
        <section class="shopping-list-card empty-page-card">
            <h1>Страница не найдена</h1>
            <p>Такого экрана пока нет в приложении.</p>
            <a class="share-list-button empty-page-link" href="/app">Вернуться домой</a>
        </section>
    `;
}

function bindRecipeTabs() {
    const tabs = appRoot.querySelectorAll('[data-recipe-tab]');
    const panels = appRoot.querySelectorAll('[data-recipe-panel]');

    tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            tabs.forEach((item) => item.classList.toggle('is-active', item === tab));
            panels.forEach((panel) => {
                panel.hidden = panel.dataset.recipePanel !== tab.dataset.recipeTab;
            });
        });
    });
}

function recipeSteps(recipe) {
    const explicitSteps = typeof recipe.instructions === 'string'
        ? recipe.instructions.split(/\r?\n/).map((step) => step.trim()).filter(Boolean)
        : [];
    const defaultSteps = [
        'Отварите пасту в подсоленной воде согласно инструкции на упаковке.',
        'Нарежьте куриное филе на кусочки и обжарьте на сковороде до золотистой корочки.',
        'Добавьте брокколи и жарьте еще 3-4 минуты.',
        'Влейте сливки, посолите, поперчите и тушите 2-3 минуты.',
    ];
    const images = ['/assets/2222.jpg', '/assets/1.webp', '/assets/2222.jpg', '/assets/1.webp'];

    return (explicitSteps.length ? explicitSteps : defaultSteps).map((text, index) => ({
        text,
        image: images[index % images.length],
        time: [8, 6, 4, 3][index % 4],
    }));
}

function normalizeIngredients(ingredients) {
    const fallbackAmounts = ['300 г', '150 г', '120 г', '100 мл'];
    const values = Array.isArray(ingredients) && ingredients.length ? ingredients : fallbackRecipes[0].ingredients;

    return values.map((ingredient, index) => {
        if (typeof ingredient === 'object' && ingredient !== null) {
            const pivotAmount = ingredient.pivot?.amount;
            const pivotUnit = ingredient.pivot?.unit;
            const pivotNote = ingredient.pivot?.note;
            const amount = ingredient.amount || ingredient.quantity || pivotAmount;
            const unit = ingredient.unit || pivotUnit;

            return {
                name: ingredient.name || ingredient.title || `Ингредиент ${index + 1}`,
                amount: [amount, unit, pivotNote].filter(Boolean).join(' ') || fallbackAmounts[index % fallbackAmounts.length],
            };
        }

        return {
            name: ingredient,
            amount: fallbackAmounts[index % fallbackAmounts.length],
        };
    });
}

function bottomNav(active) {
    return `
        <nav class="bottom-nav bottom-nav-four" aria-label="Основная навигация">
            <a class="${active === 'home' ? 'is-active' : ''}" href="/app"><span>⌂</span>Главная</a>
            <a class="${active === 'favorites' ? 'is-active' : ''}" href="/app/favorites"><span>♡</span>Избранное</a>
            <a class="${active === 'shopping-list' ? 'is-active' : ''}" href="/app/shopping-list"><span>🧺</span>Список покупок</a>
            <a class="${active === 'profile' ? 'is-active' : ''}" href="/app/profile"><span>♙</span>Профиль</a>
        </nav>
    `;
}

function pageTitle(page) {
    const titles = {
        favorites: 'Избранное',
        profile: 'Профиль',
        'category/quick': 'Быстрые рецепты',
        'category/healthy': 'Полезные рецепты',
        'category/world': 'Кухни мира',
        'category/desserts': 'Десерты',
        'category/vegan': 'Вегетарианские',
        'category/recommended': 'Рекомендации',
    };

    return titles[page] ?? 'Раздел';
}

function ingredientIcon(index) {
    return ['🍗', '🥦', '🧀', '🥛'][index % 4];
}

function escapeHtml(value) {
    return String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
}
