
document.addEventListener("DOMContentLoaded", async () => {
    "use strict";

    const client = window.myRamadanSupabase;
    const $ = id => document.getElementById(id);

    if (!client) {
        window.location.replace("auth.html?mode=login");
        return;
    }

    let currentUser = null;
    let loggingOut = false;

    function updateUser(user, updateForm = false) {
        if (!user) return;

        currentUser = user;

        const name =
            user.user_metadata?.full_name ||
            user.email?.split("@")[0] ||
            "User";

        const initial = name.trim().charAt(0).toUpperCase();

        $("dash-welcome").textContent =
            `Assalamu Alaikum, ${name}`;

        $("top-name").textContent = name;
        $("sidebar-name").textContent = name;

        $("profile-name").textContent = name;
        $("profile-email").textContent = user.email || "";

        $("profile-current-email").textContent = user.email || "";

        $("top-avatar").textContent = initial;
        $("profile-avatar").textContent = initial;
        $("profile-large-avatar").textContent = initial;

        if (updateForm) {
            $("profile-edit-name").value = name;
        }
    }

    function setMessage(id, text, type = "info") {
        const el = $(id);
        if (!el) return;

        el.textContent = text;
        el.className = `inline-message ${type}`;
    }

    // SESSION CHECK

    try {
        const { data, error } = await client.auth.getSession();

        if (error) throw error;

        if (!data.session?.user) {
            window.location.replace("auth.html?mode=login");
            return;
        }

        updateUser(data.session.user, true);

    } catch (error) {
        console.error("Session error:", error);
        window.location.replace("auth.html?mode=login");
        return;
    }


    // NAVIGATION

    const body = document.body;

    const menuToggle = $("menu-toggle");
    const closeButton = $("close-menu");
    const backdrop = $("drawer-backdrop");

    function openMenu() {
        body.classList.add("sidebar-open");
        menuToggle.setAttribute("aria-expanded", "true");
    }

    function closeMenu() {
        body.classList.remove("sidebar-open");
        menuToggle.setAttribute("aria-expanded", "false");
    }

    menuToggle.addEventListener("click", () => {
        body.classList.contains("sidebar-open")
            ? closeMenu()
            : openMenu();
    });

    closeButton.addEventListener("click", closeMenu);
    backdrop.addEventListener("click", closeMenu);

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") closeMenu();
    });


    // VIEW SWITCHING

    function showView(viewId) {
        document.querySelectorAll("[data-dashboard-view]")
            .forEach(view => {
                view.hidden = view.id !== viewId;
            });

        document.querySelectorAll("[data-view-target]")
            .forEach(button => {
                const active =
                    button.dataset.viewTarget === viewId;

                button.classList.toggle("active", active);

                if (button.tagName === "BUTTON") {
                    button.setAttribute(
                        "aria-pressed",
                        String(active)
                    );
                }
            });

        closeMenu();

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    document.querySelectorAll("[data-view-target]")
        .forEach(button => {
            button.addEventListener("click", () => {
                showView(button.dataset.viewTarget);
            });
        });


    // PROFILE: CHANGE NAME

    $("profile-name-form").addEventListener(
        "submit",
        async event => {
            event.preventDefault();

            const fullName = $("profile-edit-name").value.trim();

            if (!fullName) {
                return setMessage(
                    "profile-name-message",
                    "Please enter your name.",
                    "error"
                );
            }

            const button =
                event.currentTarget.querySelector("button");

            button.disabled = true;
            button.textContent = "Saving...";

            try {
                // Update Supabase Auth metadata.

                const { data, error } =
                    await client.auth.updateUser({
                        data: {
                            full_name: fullName
                        }
                    });

                if (error) throw error;

                if (data.user) {
                    updateUser(data.user);
                }

                // Synchronize the profiles table.

                const { error: dbError } = await client
                    .from("profiles")
                    .update({
                        full_name: fullName
                    })
                    .eq("user_id", currentUser.id);

                if (dbError) {
                    console.error("Profile table sync:", dbError);

                    setMessage(
                        "profile-name-message",
                        "Name updated in your account, but profile database sync failed. Check your profiles RLS policy.",
                        "warning"
                    );
                } else {
                    setMessage(
                        "profile-name-message",
                        "Your name has been updated successfully!",
                        "success"
                    );
                }

            } catch (error) {
                setMessage(
                    "profile-name-message",
                    error.message,
                    "error"
                );

            } finally {
                button.disabled = false;
                button.textContent = "Save Name";
            }
        }
    );


    // PROFILE: CHANGE EMAIL

    $("profile-email-form").addEventListener(
        "submit",
        async event => {
            event.preventDefault();

            const newEmail =
                $("profile-new-email").value.trim();

            if (
                !newEmail ||
                newEmail.toLowerCase() ===
                currentUser.email?.toLowerCase()
            ) {
                return setMessage(
                    "profile-email-message",
                    "Enter a different email address.",
                    "error"
                );
            }

            const button =
                event.currentTarget.querySelector("button");

            button.disabled = true;
            button.textContent = "Updating...";

            try {
                const { error } = await client.auth.updateUser({
                    email: newEmail
                });

                if (error) throw error;

                setMessage(
                    "profile-email-message",
                    "Verification email sent. Confirm the new address through the email link before the change takes effect.",
                    "success"
                );

                $("profile-new-email").value = "";

            } catch (error) {
                setMessage(
                    "profile-email-message",
                    error.message,
                    "error"
                );

            } finally {
                button.disabled = false;
                button.textContent = "Update Email";
            }
        }
    );


    // PROFILE: CHANGE PASSWORD

    $("profile-password-form").addEventListener(
        "submit",
        async event => {
            event.preventDefault();

            const password = $("profile-new-password").value;
            const confirm = $("profile-confirm-password").value;

            if (password.length < 8) {
                return setMessage(
                    "profile-password-message",
                    "Password must be at least 8 characters.",
                    "error"
                );
            }

            if (password !== confirm) {
                return setMessage(
                    "profile-password-message",
                    "Passwords do not match.",
                    "error"
                );
            }

            const button =
                event.currentTarget.querySelector("button");

            button.disabled = true;
            button.textContent = "Updating...";

            try {
                const { error } = await client.auth.updateUser({
                    password: password
                });

                if (error) throw error;

                $("profile-password-form").reset();

                setMessage(
                    "profile-password-message",
                    "Your password has been updated successfully!",
                    "success"
                );

            } catch (error) {
                setMessage(
                    "profile-password-message",
                    error.message,
                    "error"
                );

            } finally {
                button.disabled = false;
                button.textContent = "Update Password";
            }
        }
    );


    // LOGOUT

    async function logout() {
        if (loggingOut) return;

        loggingOut = true;

        const buttons = [
            $("sidebar-logout"),
            $("profile-logout")
        ];

        buttons.forEach(button => {
            if (button) button.disabled = true;
        });

        try {
            const { error } = await client.auth.signOut();

            if (error) throw error;

            window.location.replace("index.html");

        } catch (error) {
            loggingOut = false;

            buttons.forEach(button => {
                if (button) button.disabled = false;
            });

            console.error(error);
            alert("Could not log out. Please try again.");
        }
    }

    $("sidebar-logout").addEventListener("click", logout);
    $("profile-logout").addEventListener("click", logout);


    // AUTH STATE

    client.auth.onAuthStateChange((event, session) => {
        if (!session?.user) {
            if (!loggingOut) {
                window.location.replace("auth.html?mode=login");
            }
            return;
        }

        updateUser(session.user);

    });


    // INITIAL VIEW

    showView("tracker-view");

});
