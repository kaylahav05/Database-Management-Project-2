async function loadProductManagement() {
    dashboardContent.innerHTML = `
        <div class="management-toolbar">
            <h1>Product Management</h1>
            <button id="addProductButton">+ Add Product</button>
        </div>
        <div class="dashboard-panel management-table-container">
            <table class="management-table">
                <thead><tr>
                    <th>Image</th><th>Product</th><th>Category</th>
                    <th>Brand</th><th>Price</th><th>Status</th><th>Actions</th>
                </tr></thead>
                <tbody id="productTableBody"></tbody>
            </table>
            <p id="productManagementMessage"></p>
        </div>`;

    document.getElementById("addProductButton").onclick = () => displayProductForm();
    const table = document.getElementById("productTableBody");
    const message = document.getElementById("productManagementMessage");

    try {
        const response = await fetch("/api/products/admin");
        if (!response.ok) throw new Error("Unable to retrieve products.");

        const products = await response.json();
        products.forEach(product => displayProductRow(product, table));
        message.textContent = `Showing ${products.length} products.`;
    } catch (error) {
        message.textContent = error.message;
    }
}

function displayProductRow(product, table) {
    const row = table.insertRow();
    const imageCell = row.insertCell();

    if (product.image_path) {
        const image = document.createElement("img");
        image.src = product.image_path;
        image.alt = product.product_name;
        image.className = "management-product-image";
        imageCell.appendChild(image);
    } else {
        imageCell.textContent = "No image";
    }

    const unit = product.pricing_unit === "sqft" ? "sq. ft." : product.pricing_unit;
    const price = `$${Number(product.unit_price).toFixed(2)} / ${unit}`;
    const active = Number(product.is_active) === 1;

    const values = [product.product_name, product.category, product.brand, price];
    values.forEach(value => row.insertCell().textContent = value);

    const status = row.insertCell();
    status.textContent = active ? "Active" : "Inactive";
    status.className = active ? "status-active" : "status-inactive";

    const actions = row.insertCell();
    actions.className = "management-actions";
    actions.innerHTML = `
        <button class="edit-button">Edit</button>
        <button class="${active ? "deactivate-button" : "reactivate-button"}">
            ${active ? "Deactivate" : "Reactivate"}
        </button>`;

    actions.children[0].onclick = () => displayProductForm(product);
    actions.children[1].onclick = () => updateProductStatus(product.product_id, active, actions.children[1]);
}

async function updateProductStatus(id, active, button) {
    const url = `/api/products/${id}${active ? "" : "/activate"}`;
    const message = document.getElementById("productManagementMessage");
    button.disabled = true;

    try {
        const response = await fetch(url, {
            method: active ? "DELETE" : "PATCH"
        });

        if (!response.ok) throw new Error("Unable to update product status.");
        if (message.isConnected) await loadProductManagement();

    } catch (error) {
        message.textContent = error.message;
    } finally {
        button.disabled = false;
    }
}

function displayProductForm(product = null) {
    dashboardContent.innerHTML = `
        <div class="management-toolbar">
            <h1>${product ? "Edit Product" : "Add Product"}</h1>
        </div>

        <div class="dashboard-panel">
            <form id="productForm" class="product-form">

                <div class="form-row">
                    <div class="form-group">
                        <label for="productName">Product Name</label>
                        <input id="productName" name="product_name" maxlength="150" required>
                    </div>
                    <div class="form-group">
                        <label for="productCategory">Category</label>
                        <select id="productCategory" name="category" required>
                            <option value="">Select Category</option>
                            <option>Hardwood</option>
                            <option>Engineered Wood</option>
                            <option>Laminate</option>
                            <option>Vinyl Plank</option>
                            <option>Ceramic Tile</option>
                            <option>Porcelain Tile</option>
                            <option>Carpet</option>
                            <option>Other</option>
                        </select>
                    </div>
                </div>

                <div class="form-row">
                    <div class="form-group">
                        <label for="productBrand">Brand</label>
                        <input id="productBrand" name="brand" maxlength="100" required>
                    </div>
                    <div class="form-group">
                        <label for="productMaterial">Material / Style</label>
                        <input id="productMaterial" name="material" maxlength="100" required>
                    </div>
                    <div class="form-group">
                        <label for="productColor">Color</label>
                        <input id="productColor" name="color" maxlength="50" required>
                    </div>
                </div>

                <div class="form-row">
                    <div class="form-group">
                        <label for="unitPrice">Unit Price ($)</label>
                        <input type="number" id="unitPrice" name="unit_price"
                            min="0.01" max="99999999.99" step="0.01" required>
                    </div>
                    <div class="form-group">
                        <label for="pricingUnit">Pricing Unit</label>
                        <select id="pricingUnit" name="pricing_unit" required>
                            <option value="">Select Unit</option>
                            <option value="sqft">Square Foot</option>
                            <option value="box">Box</option>
                            <option value="piece">Piece</option>
                        </select>
                    </div>
                </div>

                <div class="form-row">
                    <div class="form-group">
                        <label for="lengthInches">Length (inches)</label>
                        <input type="number" id="lengthInches" name="length_inches"
                            min="0.01" step="0.01">
                    </div>
                    <div class="form-group">
                        <label for="widthInches">Width (inches)</label>
                        <input type="number" id="widthInches" name="width_inches"
                            min="0.01" step="0.01">
                    </div>
                    <div class="form-group">
                        <label for="coverageSqft">Coverage (sq. ft., required for boxes)</label>
                        <input type="number" id="coverageSqft" name="coverage_sqft"
                            min="0.01" step="0.01">
                    </div>
                </div>

                <div class="form-group">
                    <label for="productDescription">Description</label>
                    <textarea id="productDescription" name="description" rows="4"></textarea>
                </div>

                <div class="form-group">
                    <label for="productImage">Product Image (optional)</label>
                    <input type="file" id="productImage" name="image"
                        accept=".jpg,.jpeg,.png,.webp,.avif">
                    ${product ? "<small>Leave empty to keep the existing image.</small>" : ""}
                </div>

                <p id="productFormMessage"></p>

                <div class="product-form-actions">
                    <button type="button" id="cancelProductButton">Cancel</button>
                    <button type="submit" id="saveProductButton">
                        ${product ? "Save Changes" : "Add Product"}
                    </button>
                </div>

            </form>
        </div>`;

    const form = document.getElementById("productForm");

    if (product) {
        for (const field of form.elements) {
            if (field.name && field.type !== "file") {
                field.value = product[field.name] ?? "";
            }
        }
    }

    document.getElementById("cancelProductButton").onclick = loadProductManagement;

    form.onsubmit = event => {
        event.preventDefault();
        saveProduct(product, form);
    };
}

async function saveProduct(product, form) {
    const message = document.getElementById("productFormMessage");
    const button = document.getElementById("saveProductButton");
    const url = product ? `/api/products/${product.product_id}` : "/api/products";

    button.disabled = true;
    message.textContent = "";

    try {
        const response = await fetch(url, {
            method: product ? "PUT" : "POST",
            body: new FormData(form)
        });

        if (!response.ok) {
            const data = await response.json().catch(() => null);
            throw new Error(data?.message || "Unable to save product.");
        }

        if (form.isConnected) await loadProductManagement();

    } catch (error) {
        message.textContent = error.message;
    } finally {
        button.disabled = false;
    }
}