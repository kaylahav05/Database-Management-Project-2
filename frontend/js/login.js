const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");

loginForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    message.textContent = "";

    // get login information
    const credentials = {
        email: document.getElementById("email").value.trim(),
        password: document.getElementById("password").value
    };

    try {

        const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(credentials)
        });

        const data = await response.json();

        //failed
        if (!response.ok) {
            message.textContent = data.message;
            message.className = "error-message";
            return;
        }

        // redirect based on account type
        if (data.role === "admin") {
            window.location.href = "/pages/admin-dashboard.html";
        } else {
            window.location.href = "/pages/index.html";
        }

    } catch (error) {

        console.error("Login error:", error);

        message.textContent = "Unable to connect to the server.";
        message.className = "error-message";
    }
});