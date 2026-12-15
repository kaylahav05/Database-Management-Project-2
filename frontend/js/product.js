const productDetails = document.getElementById("productDetails");
const productMessage = document.getElementById("productMessage");
const requestButton = document.getElementById("requestButton");

// retrieve product ID from URL
const params = new URLSearchParams(window.location.search);
const productId = params.get("id");

// retrieve product from database
async function loadProduct() {
    try {
        if (!productId || !/^[1-9]\d*$/.test(productId)) {
            throw new Error("Invalid product ID.");
        }

        const response = await fetch(
            `/api/products/${productId}`
        );

        if (!response.ok) {
            throw new Error("Unable to retrieve product.");
        }

        const product = await response.json();

        displayProduct(product);

    } catch (error) {
        productMessage.textContent = error.message;
    }
}

// display product information
function displayProduct(product) {

    document.title = `${product.product_name} | Flooring Management`;

    document.getElementById("productName").textContent =
        product.product_name;

    document.getElementById("productCategory").textContent =
        product.category;

    document.getElementById("productBrand").textContent =
        product.brand;

    document.getElementById("productDescription").textContent =
        product.description || "";

    document.getElementById("productPrice").textContent =
        `$${Number(product.unit_price).toFixed(2)} / ${formatPricingUnit(product.pricing_unit)}`;

    displayProductImage(product);
    displaySpecifications(product);

    productDetails.hidden = false;
}

// display product image
function displayProductImage(product) {
    const image = document.getElementById("productImage");
    const placeholder = document.getElementById("imagePlaceholder");

    if (product.image_path) {
        image.src = product.image_path;
        image.alt = product.product_name;
        image.hidden = false;
        placeholder.hidden = true;

        image.onerror = function () {
            image.hidden = true;
            placeholder.hidden = false;
        };

    } else {
        image.hidden = true;
        placeholder.hidden = false;
    }
}

// display product specifications
function displaySpecifications(product) {

    const table = document.getElementById("specificationTable");

    table.innerHTML = "";

    addSpecification("Category", product.category);
    addSpecification("Brand", product.brand);
    addSpecification("Material", product.material);
    addSpecification("Color", product.color);

    addSpecification(
        "Pricing Unit",
        formatPricingUnit(product.pricing_unit)
    );

    if (product.length_inches !== null &&
        product.width_inches !== null) {

        addSpecification(
            "Dimensions",
            `${Number(product.length_inches)} × ${Number(product.width_inches)} inches`
        );
    }
    if (product.coverage_sqft !== null) {
        addSpecification(
            "Package Coverage",
            `${Number(product.coverage_sqft)} sq. ft.`
        );
    }
}

// create a specification table row
function addSpecification(label, value) {

    const table = document.getElementById("specificationTable");

    const row = document.createElement("tr");

    const labelCell = document.createElement("td");
    labelCell.textContent = label;

    const valueCell = document.createElement("td");
    valueCell.textContent = value;

    row.append(labelCell, valueCell);
    table.appendChild(row);
}

// format pricing unit
function formatPricingUnit(unit) {
    if (unit === "sqft") {
        return "sq. ft.";
    }

    return unit;
}

// open project request form
requestButton.addEventListener("click", () => {
    window.location.href =
        `/pages/request.html?product_id=${productId}`;
});

// load product when page opens
loadProduct();