

const signupForm = document.getElementById("signupForm");
const message = document.getElementById("message");

// populate expiration year dropdown
const expYear = document.getElementById("expYear");
const currentYear = new Date().getFullYear();

for (let year = currentYear; year <= currentYear + 10; year++) {
    const option = document.createElement("option");

    option.value = year;
    option.textContent = year;

    expYear.appendChild(option);
}

// handle form submission
signupForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    // clear previous messages
    message.textContent = "";

    // collect form information
    const client = {
        firstName: document.getElementById("firstName").value.trim(),
        lastName: document.getElementById("lastName").value.trim(),
        streetAddress: document.getElementById("streetAddress").value.trim(),
        city: document.getElementById("city").value.trim(),
        state: document.getElementById("state").value.trim().toUpperCase(),
        zipCode: document.getElementById("zipCode").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        email: document.getElementById("email").value.trim(),
        password: document.getElementById("password").value,
        confirmPassword: document.getElementById("confirmPassword").value,
        cardholderName: document.getElementById("cardholderName").value.trim(),
        cardLastFour: document.getElementById("cardNumber").value.slice(-4),
        expMonth: document.getElementById("expMonth").value,
        expYear: document.getElementById("expYear").value
    };

    // validate passwords
    if (client.password !== client.confirmPassword) {
        message.textContent = "Passwords do not match.";
        message.className = "error-message";
        return;
    }

    if (client.password.length < 8) {
        message.textContent = "Password must be at least 8 characters.";
        message.className = "error-message";
        return;
    }

    try {

        // send info to backend
        const response = await fetch("/api/auth/signup", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(client)
        });

        const data = await response.json();

        // registration failed
        if (!response.ok) {
            message.textContent = data.message;
            message.className = "error-message";
            return;
        }

        // registration successful
        message.textContent = data.message;
        message.className = "success-message";

        signupForm.reset();

        // redirect to login page
        setTimeout(() => {
            window.location.href = "/pages/login.html";
        }, 1500);

    } catch (error) {

        console.error("Registration error:", error);

        message.textContent = "Unable to connect to the server.";
        message.className = "error-message";
    }
});