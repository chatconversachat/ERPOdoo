import { registry } from "@web/core/registry";
import { Whatsapp } from "./whatsapp.js";

export const WhatsappEdit = (I) =>
    class extends I {
        shouldStop() {
            // Do not restart the interaction on option change since interaction
            // is not impacted by any of the options.
            return false;
        }

        start() {
            super.start();
            // If the snippet was just added, open the chatbox by default.
            // Otherwise, mount it in its normal (closed) state.
            const shouldShow = this.el.dataset.shouldShowChatbox === "true";
            this.mountChatbox({ show: shouldShow });
            if (shouldShow) {
                delete this.el.dataset.shouldShowChatbox;
            }
        }

        // In edit mode, we don't want redirection when clicking the send
        // as it would be disruptive for the user who is trying to edit snippet.
        sendMessage() {}

        onKeydownMessage(ev) {
            ev.preventDefault();
        }

        toggleChat() {
            this.chatbox.classList.toggle("d-none");
        }
    };

registry.category("public.interactions.edit").add("website.whatsapp", {
    Interaction: Whatsapp,
    mixin: WhatsappEdit,
});
