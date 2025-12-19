// static/script.js

document.addEventListener("DOMContentLoaded", () => {
    const searchInput = document.getElementById("meal-name");
    const searchBtn = document.getElementById("search-btn");
    const resultsSection = document.getElementById("results");
    const resultsQueryText = document.getElementById("results-query-text");
    const mealdbContent = document.getElementById("mealdb-content");
    const worldfoodContent = document.getElementById("worldfood-content");
    const resultsErrors = document.getElementById("results-errors");

    // ----- Navbar smooth scroll + active state -----
    const navLinks = document.querySelectorAll(".nav-link");
    navLinks.forEach((link) => {
        link.addEventListener("click", (e) => {
            e.preventDefault();
            const href = link.getAttribute("href");
            if (!href || !href.startsWith("#")) return;

            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({ behavior: "smooth", block: "start" });
            }

            navLinks.forEach((l) => l.classList.remove("active"));
            link.classList.add("active");
        });
    });

    // ----- Feature cards behaviour -----
    const searchCard = document.querySelector(".feature-card[data-card='search']");
    if (searchCard) {
        searchCard.addEventListener("click", () => {
            searchInput.focus();
            searchInput.scrollIntoView({ behavior: "smooth", block: "center" });
        });
    }

    const aiChefCard = document.getElementById("ai-chef-card");
    if (aiChefCard) {
        aiChefCard.addEventListener("click", () => {
            const aiSection = document.getElementById("ai-chef-section");
            if (aiSection) {
                aiSection.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        });
    }

    // ----- Search logic -----
    async function performSearch() {
        const name = searchInput.value.trim();
        if (!name) {
            alert("Please enter a meal name.");
            return;
        }

        resultsErrors.textContent = "";
        mealdbContent.innerHTML = "Loading...";
        worldfoodContent.innerHTML = "Loading...";
        resultsSection.classList.remove("hidden");
        resultsQueryText.textContent = name;

        try {
            const resp = await fetch(`/api/meal-info?name=${encodeURIComponent(name)}`);
            if (!resp.ok) {
                throw new Error(`HTTP ${resp.status}`);
            }
            const data = await resp.json();
            renderMealDB(data.mealdb, data.mealdb_error);
            renderWorldFood(data.worldfood, data.worldfood_error);

            const errorMsgs = [];
            if (data.mealdb_error) errorMsgs.push("TheMealDB: " + data.mealdb_error);
            if (!data.mealdb && !data.mealdb_error) errorMsgs.push("No result from TheMealDB.");
            if (data.worldfood_error) errorMsgs.push("World Food Guide: " + data.worldfood_error);
            if (!data.worldfood && !data.worldfood_error) errorMsgs.push("No close match in World Food Guide.");

            resultsErrors.textContent = errorMsgs.join(" | ");
        } catch (err) {
            mealdbContent.innerHTML = "";
            worldfoodContent.innerHTML = "";
            resultsErrors.textContent = "Request failed: " + err.message;
        }
    }

    function renderMealDB(meal, error) {
        if (error) {
            mealdbContent.textContent = "Error: " + error;
            return;
        }
        if (!meal) {
            mealdbContent.textContent = "No matching meal found in TheMealDB.";
            return;
        }

        let html = "";
        if (meal.thumb) {
            html += `<img src="${meal.thumb}" alt="${meal.name}">`;
        }
        html += `<h4>${meal.name}</h4>`;
        html += `<p><strong>Category:</strong> ${meal.category || "N/A"} | <strong>Area:</strong> ${meal.area || "N/A"}</p>`;
        if (meal.instructions) {
            const snippet =
                meal.instructions.length > 180
                    ? meal.instructions.slice(0, 180) + "..."
                    : meal.instructions;
            html += `<p><strong>Instructions:</strong> ${snippet}</p>`;
        }
        if (Array.isArray(meal.ingredients) && meal.ingredients.length > 0) {
            html += `<p><strong>Ingredients:</strong></p><ul>`;
            meal.ingredients.forEach((item) => {
                const m = item.measure ? ` (${item.measure})` : "";
                html += `<li>${item.ingredient}${m}</li>`;
            });
            html += `</ul>`;
        }

        mealdbContent.innerHTML = html;
    }

    function renderWorldFood(dish, error) {
        if (error) {
            worldfoodContent.textContent = "Error: " + error;
            return;
        }
        if (!dish) {
            worldfoodContent.textContent =
                "No close dish found in World Food Guide for this exact name. " +
                "Try a more generic word like 'chicken', 'biryani', 'pasta', etc.";
            return;
        }

        let html = `<h4>${dish.name}</h4>`;
        if (dish.othernames) {
            html += `<p><strong>Also known as:</strong> ${dish.othernames}</p>`;
        }
        if (dish.ingredients) {
            html += `<p><strong>Ingredients (WorldFood):</strong> ${dish.ingredients}</p>`;
        }
        if (dish.description) {
            const snippet =
                dish.description.length > 220
                    ? dish.description.slice(0, 220) + "..."
                    : dish.description;
            html += `<p><strong>Description:</strong> ${snippet}</p>`;
        }
        if (dish.uri) {
            html += `<p><a href="${dish.uri}" target="_blank" rel="noopener noreferrer">View on WorldFood.Guide ↗</a></p>`;
        }

        worldfoodContent.innerHTML = html;
    }

    // Button + Enter key
    searchBtn.addEventListener("click", (e) => {
        e.preventDefault();
        performSearch();
    });

    searchInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            performSearch();
        }
    });
});
