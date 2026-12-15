const productGrid = document.getElementById("productGrid");
const catalogMessage = document.getElementById("catalogMessage");
const categoryFilter = document.getElementById("categoryFilter");

let products = [];

// get products from the database
async function loadProducts() {
    try {
        const response = await fetch("/api/products");

        if (!response.ok) {
            throw new Error("Unable to retrieve products.");
        }

        products = await response.json();

        displayProducts(products);

    } catch (error) {
        catalogMessage.textContent = error.message;
    }
}

// display products in the catalog
function displayProducts(productList) {
    productGrid.innerHTML = "";
    catalogMessage.textContent = "";

    if (productList.length === 0) {
        catalogMessage.textContent = "No products found.";
        return;
    }
    productList.forEach(product => {
        const card = createProductCard(product);
        productGrid.appendChild(card);
    });
}

// create an individual product card
function createProductCard(product) {
    const card = document.createElement("a");
    card.className = "product-card";
    card.href = `/pages/product.html?id=${product.product_id}`;

    // product image
    if (product.image_path) {
        const image = document.createElement("img");
        image.src = product.image_path;
        image.alt = product.product_name;
        image.className = "product-image";
        card.appendChild(image);
    } else {
        const placeholder = document.createElement("div");
        placeholder.className = "product-placeholder";
        placeholder.textContent = "No image available";
        card.appendChild(placeholder);
    }

    // product information
    const info = document.createElement("div");
    info.className = "product-info";

    const category = document.createElement("span");
    category.className = "product-category";
    category.textContent = product.category;

    const name = document.createElement("h3");
    name.className = "product-name";
    name.textContent = product.product_name;

    const brand = document.createElement("p");
    brand.className = "product-brand";
    brand.textContent = product.brand;

    const description = document.createElement("p");
    description.className = "product-description";
    description.textContent = product.description || "";

    const price = document.createElement("p");
    price.className = "product-price";
    price.textContent = 
        `$${Number(product.unit_price).toFixed(2)} / ${formatPricingUnit(product.pricing_unit)}`;

    info.append(category, name, brand, description, price);
    card.appendChild(info);

    return card;
}

// format pricing units for display
function formatPricingUnit(unit) {
    if (unit === "sqft") {
        return "sq. ft.";
    }

    return unit;
}

// filter products by category
function filterProducts() {
    const selectedCategory = categoryFilter.value;

    if (selectedCategory === "") {
        displayProducts(products);
    } else {
        const filteredProducts = products.filter(
            product => product.category === selectedCategory
        );

        displayProducts(filteredProducts);
    }
}

categoryFilter.addEventListener("change", filterProducts);

// load products when the page opens
loadProducts();