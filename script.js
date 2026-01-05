// LOGIN
const loginForm = document.getElementById("loginForm");
const loginSection = document.getElementById("loginSection");
const appSection = document.getElementById("appSection");
const themeToggle = document.getElementById("themeToggle");

loginForm.addEventListener("submit", function(e){
    e.preventDefault();
    const username = document.getElementById("username").value;
    localStorage.setItem("user", username);
    showApp();
});

if(localStorage.getItem("user")) showApp();

function showApp(){
    loginSection.style.display = "none";
    appSection.style.display = "block";
    displayRecipes();
    applyTheme(localStorage.getItem("theme") || "light");
}

function logout(){
    localStorage.removeItem("user");
    location.reload();
}

// DARK/LIGHT MODE
themeToggle.addEventListener("click", function(){
    const current = document.body.classList.contains("dark-mode") ? "dark" : "light";
    const newTheme = current === "dark" ? "light" : "dark";
    applyTheme(newTheme);
    localStorage.setItem("theme", newTheme);
});

function applyTheme(theme){
    if(theme==="dark"){
        document.body.classList.add("dark-mode");
        themeToggle.innerText = "☀️ Light Mode";
    } else {
        document.body.classList.remove("dark-mode");
        themeToggle.innerText = "🌙 Dark Mode";
    }
}

// RECIPE LOGIC
let editIndex = null;
let selectedRating = 0;

// Add/Edit Rating stars
const ratingStars = document.querySelectorAll("#rating span");
ratingStars.forEach(star=>{
    star.addEventListener("mouseover", function(){
        const val = parseInt(this.getAttribute("data-value"));
        highlightStars(val);
    });
    star.addEventListener("mouseout", function(){
        highlightStars(selectedRating);
    });
    star.addEventListener("click", function(){
        selectedRating = parseInt(this.getAttribute("data-value"));
        highlightStars(selectedRating);
    });
});

function highlightStars(rating){
    ratingStars.forEach(star=>{
        star.classList.toggle("selected", parseInt(star.getAttribute("data-value")) <= rating);
    });
}

function showAddRecipeForm(){
    const form = document.getElementById("recipeForm");
    form.reset();

    editIndex = null;
    selectedRating = 0;
    highlightStars(0);

    document.getElementById("formTitle").innerText = "Add Recipe";
    document.getElementById("recipeFormContainer").style.display = "block";
}


function hideAddRecipeForm(){
    document.getElementById("recipeFormContainer").style.display = "none";
}




document.getElementById("recipeForm").addEventListener("submit", function(e){
    e.preventDefault();
    const name = document.getElementById("recipeName").value;
    const ingredients = document.getElementById("ingredients").value.split(",").map(i=>i.trim());
    const instructions = document.getElementById("instructions").value;
    const imageInput = document.getElementById("image");
    const username = localStorage.getItem("user");

    const reader = new FileReader();
    reader.onload = function(){
        const image = reader.result;
        saveRecipe(name, ingredients, instructions, image);
    };

    if(imageInput.files[0]){
        reader.readAsDataURL(imageInput.files[0]);
    } else {
        let recipes = JSON.parse(localStorage.getItem("recipes")) || [];
        const image = editIndex !== null ? recipes[editIndex].image : '';
        saveRecipe(name, ingredients, instructions, image);
    }
});

function saveRecipe(name, ingredients, instructions, image){
    let recipes = JSON.parse(localStorage.getItem("recipes")) || [];

    const newRecipe = { 
        name, 
        ingredients, 
        instructions, 
        image, 
        ratings: {} 
    };

    if(editIndex !== null){
        newRecipe.ratings = recipes[editIndex].ratings || {};
        recipes[editIndex] = newRecipe;
    } else {
        recipes.push(newRecipe);
    }

    localStorage.setItem("recipes", JSON.stringify(recipes));

    hideAddRecipeForm();
    displayRecipes();
}


// DISPLAY RECIPES WITH MULTI-USER RATINGS
function displayRecipes(){
    const container = document.getElementById("recipeContainer");
    const recipes = JSON.parse(localStorage.getItem("recipes")) || [];
    const username = localStorage.getItem("user");
    container.innerHTML = "";

    if(recipes.length===0){ container.innerHTML="<p>No recipes found. Add some!</p>"; return;}

    recipes.forEach((recipe, index)=>{
        const card = document.createElement("div");
        card.className="recipe-card";

        const userRating = recipe.ratings[username] || 0;

        let starsHTML="";
        for(let i=1;i<=5;i++){
            const starClass = i<=userRating ? "filled-star":"";
            starsHTML+=`<span class="card-star ${starClass}" data-index="${index}" data-value="${i}">&#9733;</span>`;
        }

        card.innerHTML=`
            <img src="${recipe.image || 'https://via.placeholder.com/150'}" alt="${recipe.name}">
            <h3>${recipe.name}</h3>
            <p><strong>Ingredients:</strong> ${recipe.ingredients.join(", ")}</p>
            <p><strong>Instructions:</strong> ${recipe.instructions}</p>
            <p><strong>Your Rating:</strong> <span class="recipe-rating">${starsHTML}</span></p>
            <div class="actions">
                <button onclick="editRecipe(${index})">Edit</button>
                <button onclick="deleteRecipe(${index})">Delete</button>
            </div>
        `;
        container.appendChild(card);
    });

    // Interactive stars
    document.querySelectorAll(".card-star").forEach(star=>{
        star.addEventListener("mouseover", function(){
            const val=parseInt(this.getAttribute("data-value"));
            const idx=parseInt(this.getAttribute("data-index"));
            highlightCardStars(idx,val);
        });
        star.addEventListener("mouseout", function(){
            const idx=parseInt(this.getAttribute("data-index"));
            const recipes = JSON.parse(localStorage.getItem("recipes")) || [];
            const rating = recipes[idx].ratings[username] || 0;
            highlightCardStars(idx,rating);
        });
        star.addEventListener("click", function(){
            const val=parseInt(this.getAttribute("data-value"));
            const idx=parseInt(this.getAttribute("data-index"));
            const recipes = JSON.parse(localStorage.getItem("recipes")) || [];
            if(!recipes[idx].ratings) recipes[idx].ratings={};
            recipes[idx].ratings[username]=val;
            localStorage.setItem("recipes", JSON.stringify(recipes));
            highlightCardStars(idx,val);
        });
    });
}

function highlightCardStars(recipeIndex,rating){
    const stars=document.querySelectorAll(`.card-star[data-index='${recipeIndex}']`);
    stars.forEach(star=>{
        star.classList.toggle("filled-star", parseInt(star.getAttribute("data-value"))<=rating);
    });
}

function editRecipe(index){
    editIndex=index;
    const recipes=JSON.parse(localStorage.getItem("recipes")) || [];
    const recipe=recipes[index];
    document.getElementById("recipeName").value=recipe.name;
    document.getElementById("ingredients").value=recipe.ingredients.join(", ");
    document.getElementById("instructions").value=recipe.instructions;
    document.getElementById("recipeFormContainer").style.display="block";
    document.getElementById("formTitle").innerText="Edit Recipe";
    selectedRating=recipe.ratings[localStorage.getItem("user")] || 0;
    highlightStars(selectedRating);
}

function deleteRecipe(index){
    const recipes=JSON.parse(localStorage.getItem("recipes")) || [];
    recipes.splice(index,1);
    localStorage.setItem("recipes",JSON.stringify(recipes));
    displayRecipes();
}


