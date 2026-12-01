
document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    const $ = id => document.getElementById(id);

    const toggle = $("chatbot-toggle");
    const panel = $("chatbot-panel");
    const close = $("chatbot-close");
    const form = $("chatbot-form");
    const input = $("chatbot-input");
    const messages = $("chatbot-messages");

    if (!toggle || !panel || !form || !input || !messages) return;

    function openChat() {
        panel.hidden = false;
        toggle.setAttribute("aria-expanded", "true");
        input.focus();
    }

    function closeChat() {
        panel.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
    }

    toggle.addEventListener("click", () => {
        if (panel.hidden) {
            openChat();
        } else {
            closeChat();
        }
    });

    close?.addEventListener("click", closeChat);

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && !panel.hidden) {
            closeChat();
        }
    });

    function addMessage(text, sender) {
        const wrapper = document.createElement("div");
        wrapper.className = `chat-message ${sender}-message`;

        const content = document.createElement("div");
        content.className = "message-content";
        content.textContent = text;

        if (sender === "bot") {
            const avatar = document.createElement("div");
            avatar.className = "message-avatar";
            avatar.textContent = "☾";
            wrapper.appendChild(avatar);
        }

        wrapper.appendChild(content);
        messages.appendChild(wrapper);

        messages.scrollTop = messages.scrollHeight;
    }

    form.addEventListener("submit", event => {
        event.preventDefault();

        const question = input.value.trim();
        if (!question) return;

        addMessage(question, "user");

        input.value = "";

        addMessage(
            "Thank you for your question! The Ramadan AI assistant is not connected yet. Your message is only shown in this preview and has not been sent to an AI service.",
            "bot"
        );
    });

    document.querySelectorAll("[data-chat-prompt]").forEach(button => {
        button.addEventListener("click", () => {
            input.value = button.dataset.chatPrompt || "";
            input.focus();
        });
    });
});
