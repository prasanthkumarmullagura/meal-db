from flask import Flask, render_template, request, jsonify, redirect, url_for
import requests

app = Flask(__name__)

MEALDB_BASE = "https://www.themealdb.com/api/json/v1/1"


# --- Helpers ---
def fetch_meals_by_search(query: str = ""):
    """Search meals by name. Empty query returns many default meals."""
    url = f"{MEALDB_BASE}/search.php"
    resp = requests.get(url, params={"s": query}, timeout=10)
    resp.raise_for_status()
    data = resp.json()
    return data.get("meals") or []


def fetch_meal_by_id(meal_id: str):
    url = f"{MEALDB_BASE}/lookup.php"
    resp = requests.get(url, params={"i": meal_id}, timeout=10)
    resp.raise_for_status()
    data = resp.json()
    meals = data.get("meals") or []
    return meals[0] if meals else None


# --- Routes ---
@app.route("/")
def index():
    return render_template("index.html")




@app.route("/meal/<meal_id>", methods=["GET"])
def meal_detail(meal_id):
    meal = fetch_meal_by_id(meal_id)
    if not meal:
        return redirect(url_for("index"))
    # build ingredients list for template convenience
    ingredients = []
    for i in range(1, 21):
        ing = meal.get(f"strIngredient{i}")
        meas = meal.get(f"strMeasure{i}")
        if ing and ing.strip():
            ingredients.append({"ingredient": ing.strip(), "measure": (meas or "").strip()})
    return render_template("details.html", meal=meal, ingredients=ingredients)


# Simple API endpoint (optional)
@app.route("/api/meal-info")
def meal_info_api():
    name = (request.args.get("name") or "").strip()
    if not name:
        return jsonify({"error": "Provide ?name=..."}), 400
    meal = fetch_meals_by_search(name)
    return jsonify({"query": name, "results": meal})

# Search Route (POST form + least ingredients sorting)
@app.route("/search", methods=["GET", "POST"])
def search():
    meals = []
    query = ""

    if request.method == "POST":
        query = request.form.get("query", "").strip()

        # fetch all meals matching query
        meals = fetch_meals_by_search(query)

        # sort by number of ingredients (least first)
        meals = sorted(meals, key=lambda m: count_ingredients(m))

    return render_template("search_results.html", query=query, meals=meals)
#ingredient
def count_ingredients(meal):
    count = 0
    for i in range(1, 21):
        ing = meal.get(f"strIngredient{i}")
        if ing and ing.strip():
            count += 1
    return count
@app.route("/categories")
def categories_page():
    return render_template("categories.html")

@app.route("/areas")
def areas_page():
    return render_template("areas.html")

@app.route("/smart")
def smart_page():
    return "<h2>Smart Ingredients Page Coming Soon</h2>"

@app.route("/steps")
def steps_page():
    return "<h2>Cooking Steps Coming Soon</h2>"

@app.route("/ai")
def ai_page():
    return "<h2>AI Chef Chat Coming Soon</h2>"


if __name__ == "__main__":
    # make sure host=0.0.0.0 if you want to test from other devices; for dev, default is fine
    app.run(debug=True)
