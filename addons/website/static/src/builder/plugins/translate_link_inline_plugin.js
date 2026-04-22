import { Plugin } from "@html_editor/plugin";
import { registry } from "@web/core/registry";
import { selectElements } from "@html_editor/utils/dom_traversal";

export class TranslateLinkInlinePlugin extends Plugin {
    static id = "translateLinkInline";
    /** @type {import("plugins").WebsiteResources} */
    resources = {
        create_link_handlers: (linkEl) => linkEl.classList.add("o_translate_inline"),
        before_insert_processors: (container) => {
            for (const linkEl of container.querySelectorAll("a")) {
                linkEl.classList.add("o_translate_inline");
            }
            return container;
        },
<<<<<<< 339ec30e872cd2d68d9889541fabaaa1ab22b079
||||||| 5e69337389b9a6e15788798062dc39824f8c4442
        on_replaced_media_handlers: ({ newMediaEl }) => {
            this.markTranslateInline(newMediaEl);
        },
=======
        on_replaced_media_handlers: ({ newMediaEl }) => {
            this.markTranslateInline(newMediaEl);
        },
        on_snippet_dropped_handlers: ({ snippetEl }) => {
            for (const linkEl of selectElements(snippetEl, "a")) {
                // Links inside `.o_not_editable` are not editable in
                // translation mode, so they should not be marked as inline
                // translatable.
                // This notably avoids issues with `s_table_of_content`,
                // whose navbar links are inside `.o_not_editable`.
                const closestNotEditableEl = linkEl.closest(".o_not_editable");
                if (!closestNotEditableEl) {
                    linkEl.classList.add("o_translate_inline");
                }
            }
        },
>>>>>>> f4a6b42d5f975f0b1a64da25870e6bcbf8526caf
    };
}

registry.category("website-plugins").add(TranslateLinkInlinePlugin.id, TranslateLinkInlinePlugin);
