
document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    const $ = id => document.getElementById(id);
    const client = window.myRamadanSupabase;

    const loginForm = $("login-form");
    const signupForm = $("signup-form");
    const recoveryForm = $("recovery-form");

    const message = $("auth-message");

    let recoveryActive = window.location.hash.includes("type=recovery");

    function setMessage(text, type = "info") {
        message.textContent = text;
        message.className = `inline-message ${type}`;
    }

    function setBusy(form, busy, text = "Please wait...") {
        const button = form.querySelector('button[type="submit"]');
        if (!button) return;

        if (busy) {
            button.dataset.oldText = button.textContent;
            button.disabled = true;
            button.textContent = text;
        } else {
            button.disabled = false;
            button.textContent = button.dataset.oldText || "Submit";
        }
    }

    function showMode(mode) {
        const login = mode === "login";
        const signup = mode === "signup";

        loginForm.hidden = !login;
        signupForm.hidden = !signup;
        recoveryForm.hidden = true;

        $("show-login").classList.toggle("active", login);
        $("show-signup").classList.toggle("active", signup);

        $("auth-heading").textContent =
            signup ? "Create Your Account" : "Welcome Back";

        $("auth-description").textContent =
            signup
                ? "Start your personal Ramadan journey."
                : "Login to continue your Ramadan journey.";

        setMessage("");
    }

    if (!client) {
        $("supabase-setup-warning").hidden = false;
        loginForm.querySelector("button").disabled = true;
        signupForm.querySelector("button").disabled = true;
        return;
    }

    function showRecovery() {
        recoveryActive = true;

        loginForm.hidden = true;
        signupForm.hidden = true;
        recoveryForm.hidden = false;

        $("show-login").hidden = true;
        $("show-signup").hidden = true;

        $("auth-heading").textContent = "Reset Password";
        $("auth-description").textContent =
            "Create a new password for your account.";

        setMessage("Enter your new password.", "info");
    }

    $("show-login").addEventListener("click", () => showMode("login"));
    $("show-signup").addEventListener("click", () => showMode("signup"));

    // LOGIN
    loginForm.addEventListener("submit", async event => {
        event.preventDefault();

        setMessage("");
        setBusy(loginForm, true, "Logging in...");

        try {
            const email = $("login-email").value.trim();
            const password = $("login-password").value;

            const { error } = await client.auth.signInWithPassword({
                email,
                password
            });

            if (error) throw error;

            window.location.replace("dashboard.html");

        } catch (error) {
            setMessage(error.message, "error");
            setBusy(loginForm, false);
        }
    });

    // SIGN UP
    signupForm.addEventListener("submit", async event => {
        event.preventDefault();

        const fullName = $("signup-name").value.trim();
        const email = $("signup-email").value.trim();
        const password = $("signup-password").value;
        const confirm = $("signup-confirm-password").value;

        if (password.length < 8) {
            return setMessage("Password must be at least 8 characters.", "error");
        }

        if (password !== confirm) {
            return setMessage("Passwords do not match.", "error");
        }

        setBusy(signupForm, true, "Creating account...");

        try {
            const { data, error } = await client.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        full_name: fullName
                    },
                    emailRedirectTo: new URL(
                        "dashboard.html",
                        window.location.href
                    ).href
                }
            });

            if (error) throw error;

            signupForm.reset();

            if (data.session) {
                window.location.replace("dashboard.html");
            } else {
                showMode("login");
                setMessage(
                    "Account created! Please verify your email before logging in.",
                    "success"
                );
                setBusy(signupForm, false);
            }

        } catch (error) {
            setMessage(error.message, "error");
            setBusy(signupForm, false);
        }
    });

    // FORGOT PASSWORD
    $("forgot-password").addEventListener("click", async () => {
        const email = $("login-email").value.trim();

        if (!email) {
            return setMessage("Enter your email address first.", "error");
        }

        try {
            const { error } = await client.auth.resetPasswordForEmail(
                email,
                {
                    redirectTo: new URL(
                        "auth.html",
                        window.location.href
                    ).href
                }
            );

            if (error) throw error;

            setMessage("Password reset email sent!", "success");

        } catch (error) {
            setMessage(error.message, "error");
        }
    });

    // UPDATE PASSWORD
    recoveryForm.addEventListener("submit", async event => {
        event.preventDefault();

        const password = $("new-password").value;
        const confirm = $("confirm-new-password").value;

        if (password.length < 8) {
            return setMessage("Password must be at least 8 characters.", "error");
        }

        if (password !== confirm) {
            return setMessage("Passwords do not match.", "error");
        }

        setBusy(recoveryForm, true, "Updating...");

        try {
            const { error } = await client.auth.updateUser({
                password
            });

            if (error) throw error;

            recoveryForm.reset();
            await client.auth.signOut();

            recoveryActive = false;
            $("show-login").hidden = false;
            $("show-signup").hidden = false;

            showMode("login");
            setMessage("Password updated. Please login.", "success");

        } catch (error) {
            setMessage(error.message, "error");
            setBusy(recoveryForm, false);
        }
    });

    // AUTH STATE
    client.auth.onAuthStateChange((event, session) => {

        if (event === "PASSWORD_RECOVERY") {
            showRecovery();
            return;
        }

        if (session?.user && !recoveryActive) {
            window.location.replace("dashboard.html");
        }
    });

    client.auth.getSession().then(({ data, error }) => {
        if (error) {
            setMessage(error.message, "error");
            return;
        }

        if (data.session && !recoveryActive) {
            window.location.replace("dashboard.html");
        }
    });

    const initialMode = new URLSearchParams(
        window.location.search
    ).get("mode");

    showMode(initialMode === "signup" ? "signup" : "login");
});
