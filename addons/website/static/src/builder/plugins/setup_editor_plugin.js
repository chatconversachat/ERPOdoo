import { Plugin } from "@html_editor/plugin";
import { registry } from "@web/core/registry";

export class WebsiteSetupEditorPlugin extends Plugin {
    static id = "website.setup_editor_plugin";
    resources = {
        before_setup_editor_handlers: this.injectMissingSnippetNames.bind(this),
    };

    injectMissingSnippetNames() {
        for (const snippetEl of this.document.querySelectorAll("[data-snippet]:not([data-name])")) {
            const snippetInfo = this.config.snippetModel.getSnippetByName(
                "snippet_structure",
                snippetEl.dataset.snippet
            );
            if (snippetInfo) {
                snippetEl.dataset.name = snippetInfo.title;
            }
        }
    }
}

registry.category("website-plugins").add(WebsiteSetupEditorPlugin.id, WebsiteSetupEditorPlugin);
