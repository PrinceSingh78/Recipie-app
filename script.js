const searchBox= document.querySelector("#searchbox");
const button = document.querySelector("#btn");
const recipeContainer = document.querySelector(".recipe-container");

// एक हेल्पर: 1..20 ingredients+measures इकट्ठे करना
function buildIngredients(meal){
  const items = [];
  for(let i=1;i<=20;i++){
    const ing = meal[`strIngredient${i}`];
    const mea = meal[`strMeasure${i}`];
    if(ing && ing.trim()){
      items.push(`${ing}${mea && mea.trim() ? ` — ${mea}` : ""}`);
    }
  }
  return items;
}

// किसी भी खुले ओवरले को बंद करो (एक समय में एक ही खुले)
function closeAnyOpenOverlay(){
  document.querySelectorAll(".recipe .overlay.open").forEach(el => el.classList.remove("open"));
}

// कार्ड HTML बनाना (image + text + button + overlay)
function createRecipeCard(meal){
  const recipeDiv = document.createElement("div");
  recipeDiv.classList.add('recipe');

  recipeDiv.innerHTML = `
    <img src ="${meal.strMealThumb}" alt="${meal.strMeal}">
    <h3>${meal.strMeal}</h3>
    <p><span>${meal.strArea}</span> Dish</p>
    <p>Belongs To <span>${meal.strCategory}</span> category</p>
    <button class="open-recipe">View Recipe</button>

    <!-- Card overlay -->
    <div class="overlay" role="dialog" aria-modal="true" aria-label="Recipe details for ${meal.strMeal}">
      <div class="ov-header">
        <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
        <button class="close" title="Close">&times;</button>
      </div>
      <div class="ov-body">
        <div class="pills">
          <span class="pill">${meal.strCategory}</span>
          <span class="pill">${meal.strArea}</span>
        </div>
        <h2>${meal.strMeal}</h2>
        <div class="section-title">Ingredients</div>
        <ul class="ingredients"></ul>
        <div class="section-title">Instructions</div>
        <div class="instructions"></div>
        ${meal.strYoutube ? `<a class="pill" href="${meal.strYoutube}" target="_blank" rel="noopener noreferrer">Watch on YouTube</a>` : ""}
      </div>
    </div>
  `;

  // Ingredients भरें
  const ul = recipeDiv.querySelector(".ingredients");
  buildIngredients(meal).forEach(t=>{
    const li = document.createElement("li");
    li.textContent = t;
    ul.appendChild(li);
  });
  // Instructions
  recipeDiv.querySelector(".instructions").textContent =
    (meal.strInstructions || "").trim();

  // Open/Close हैंडलर्स
  const openBtn = recipeDiv.querySelector(".open-recipe");
  const overlay = recipeDiv.querySelector(".overlay");
  const closeBtn = recipeDiv.querySelector(".close");

  function openOverlay(){
    closeAnyOpenOverlay();
    overlay.classList.add("open");
    closeBtn.focus();
  }
  function closeOverlay(){
    overlay.classList.remove("open");
  }

  openBtn.addEventListener("click", openOverlay);
  closeBtn.addEventListener("click", closeOverlay);

  // बैकड्रॉप पर क्लिक से भी बंद
  overlay.addEventListener("click",(e)=>{
    if(e.target === overlay) closeOverlay();
  });
  // ESC से बंद
  document.addEventListener("keydown",(e)=>{
    if(e.key === "Escape" && overlay.classList.contains("open")) closeOverlay();
  });

  return recipeDiv;
}

// Fetch & render
const fetchRecipies = async (query)=>{
  recipeContainer.innerHTML = "<h2>Fetching Recipes...</h2>";
  if (!query) { alert("Please enter a recipe"); recipeContainer.innerHTML = ""; return; }

  try{
    const data = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`);
    const response = await data.json();
    recipeContainer.innerHTML = "";

    if(!response.meals){
      recipeContainer.innerHTML = `<h2>No Recipe found</h2>`;
      return;
    }

    response.meals.forEach(meal => {
      const card = createRecipeCard(meal);
      recipeContainer.appendChild(card);
    });
  }catch(err){
    console.error(err);
    recipeContainer.innerHTML = "<h2>Something went wrong. Please try again.</h2>";
  }
};

// Search button
button.addEventListener("click", (e)=>{
  e.preventDefault();
  const inputValue = searchBox.value.trim();
  fetchRecipies(inputValue);
});
