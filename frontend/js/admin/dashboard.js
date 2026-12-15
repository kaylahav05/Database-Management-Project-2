const dashboardContent = document.getElementById("dashboardContent");
const dashboardNav = document.querySelector(".dashboard-nav");

// save the original overview content
const overviewContent = dashboardContent.innerHTML;

// verify administrator access
async function checkAdminAccess() {
    try {
        const response = await fetch("/api/auth/me");
        if (!response.ok) {
            window.location.replace("/pages/login.html");
            return false;
        }
        const data = await response.json();
        if (data.user.role !== "admin") {
            window.location.replace("/");
            return false;
        }
        document.getElementById("adminName").textContent =
            `${data.user.firstName} ${data.user.lastName}`;

        return true;

    } catch (error) {
        console.error("Authorization error:", error);
        window.location.replace("/pages/login.html");
        return false;
    }
}

// switch dashboard sections
function switchSection(section) {
    updateActiveTab(section);
    switch (section) {

        case "overview":
            loadOverview();
            break;

        case "products":
            loadProductManagement();
            break;

        case "requests":
            displayPlaceholder("Project Requests");
            break;

        case "negotiations":
            displayPlaceholder("Quote Negotiations");
            break;

        case "orders":
            displayPlaceholder("Installation Orders");
            break;

        case "billing":
            displayPlaceholder("Billing and Disputes");
            break;

        case "clients":
            displayPlaceholder("Client Management");
            break;
    }
}

// highlight selected navigation tab
function updateActiveTab(section) {

    const buttons = dashboardNav.querySelectorAll("button");
    buttons.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.section === section
        );
    });
}

// restore overview content
function loadOverview() {
    dashboardContent.innerHTML = overviewContent;
}

// temporary for unfinished sections
function displayPlaceholder(title) {
    dashboardContent.replaceChildren();
    const heading = document.createElement("h1");
    heading.textContent = title;
    const message = document.createElement("p");
    message.textContent = "This section is under development.";

    dashboardContent.append(heading, message);
}

// initialize dashboard
async function initializeDashboard() {
    const authorized = await checkAdminAccess();
    if (!authorized) {
        return;
    }
    document.addEventListener("click", event => {
        const button = event.target.closest("button[data-section]");
        if (button) {
            switchSection(button.dataset.section);
        }
    });
    switchSection("overview");
}

initializeDashboard();