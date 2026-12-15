const navbar = document.getElementById("navbar");

// generate the navigation bar
function createNavbar() {
    navbar.innerHTML = `
        <a href="/" class="site-brand">
            Anna Johnson's Flooring
        </a>

        <nav class="site-nav">

            <div id="guestNav" class="nav-actions" hidden>
                <a href="/pages/login.html">Log In</a>
                <a href="/pages/signup.html">Sign Up</a>
            </div>

            <div id="userNav" class="nav-actions" hidden>
                <a id="accountLink" href="#">My Account</a>

                <form action="/api/auth/logout" method="POST">
                    <button type="submit">Log Out</button>
                </form>
            </div>

        </nav>
    `;
}

// determine which navigation to display
async function loadNavbar() {
    try {
        const response = await fetch("/api/auth/me");

        if (response.status === 401) {
            displayGuestNav();
            return;
        }

        if (!response.ok) {
            throw new Error("Unable to retrieve session.");
        }

        const data = await response.json();

        displayUserNav(data.user);

    } catch (error) {
        console.error("Navbar error:", error);
        displayGuestNav();
    }
}

// display navigation for guests
function displayGuestNav() {
    document.getElementById("guestNav").hidden = false;
    document.getElementById("userNav").hidden = true;
}

// display navigation for logged-in users
function displayUserNav(user) {
    document.getElementById("guestNav").hidden = true;
    document.getElementById("userNav").hidden = false;

    const accountLink = document.getElementById("accountLink");

    if (user.role === "admin") {
        accountLink.textContent = "Admin Dashboard";
        accountLink.href = "/pages/admin-dashboard.html";
    } else {
        accountLink.textContent = "My Account";
        accountLink.href = "/pages/account.html";
    }
}

// initialize navigation
createNavbar();
loadNavbar();