import { Plugin } from "@html_editor/plugin";
import { registry } from "@web/core/registry";
import { BuilderAction } from "@html_builder/core/builder_action";

/**
 * @typedef { Object } DynamicSnippetCarouselOptionShared
 * @property { DynamicSnippetCarouselOptionPlugin['setOptionsDefaultValues'] } setOptionsDefaultValues
 * @property { DynamicSnippetCarouselOptionPlugin['getModelNameFilter'] } getModelNameFilter
 */

export class DynamicSnippetCarouselOptionPlugin extends Plugin {
    static id = "dynamicSnippetCarouselOption";
    static shared = ["setOptionsDefaultValues", "getModelNameFilter"];
    static dependencies = ["dynamicSnippetOption"];
    modelNameFilter = "";
    /** @type {import("plugins").WebsiteResources} */
    resources = {
        builder_actions: {
            SetCarouselSliderSpeedAction,
            DynamicCarouselScrollModeAction,
        },
        on_snippet_dropped_handlers: this.onSnippetDropped.bind(this),
        on_cloned_handlers: ({ cloneEl }) => this.assignUniqueID(cloneEl),
    };
    getModelNameFilter() {
        return this.modelNameFilter;
    }
    async onSnippetDropped({ snippetEl }) {
        this.assignUniqueID(snippetEl);
        if (snippetEl.matches(".s_dynamic_snippet_carousel")) {
            await this.setOptionsDefaultValues(snippetEl, this.modelNameFilter);
        }
    }
    assignUniqueID(snippetEl) {
        const dynamicEl = snippetEl.querySelector("[data-oe-dynamic-filter-snippet]");
        if (!dynamicEl) {
            return;
        }
        const dynamicParams = JSON.parse(dynamicEl.dataset.oeDynamicFilterSnippet);
        if (dynamicParams.wrapper_template_key === "website.s_dynamic_snippet_wrapper_carousel") {
            dynamicParams.wrapper_extra_data.unique_id = `sDynamicCarousel${Date.now()}`;
            dynamicEl.dataset.oeDynamicFilterSnippet = JSON.stringify(dynamicParams);
        }
    }
    async setOptionsDefaultValues(snippetEl, modelNameFilter, contextualFilterDomain = []) {
        await this.dependencies.dynamicSnippetOption.setOptionsDefaultValues(
            snippetEl,
            modelNameFilter,
            contextualFilterDomain,
            { wrapper_extra_data: { carousel_interval: 5000 } }
        );
    }
}

export class SetCarouselSliderSpeedAction extends BuilderAction {
    static id = "setCarouselSliderSpeed";
    apply({ editingElement, value }) {
        const dynamicEl = editingElement.querySelector("[data-oe-dynamic-filter-snippet]");
        const dynamicParams = JSON.parse(dynamicEl.dataset.oeDynamicFilterSnippet);
        dynamicParams.wrapper_extra_data.carousel_interval = value * 1000;
        dynamicEl.dataset.oeDynamicFilterSnippet = JSON.stringify(dynamicParams);
    }
    getValue({ editingElement }) {
        const dynamicEl = editingElement.querySelector("[data-oe-dynamic-filter-snippet]");
        const dynamicParams = JSON.parse(dynamicEl.dataset.oeDynamicFilterSnippet);
        return dynamicParams.wrapper_extra_data.carousel_interval === undefined
            ? undefined
            : dynamicParams.wrapper_extra_data.carousel_interval / 1000;
    }
}

export class DynamicCarouselScrollModeAction extends BuilderAction {
    static id = "dynamicCarouselScrollMode";
    apply({ editingElement, value }) {
        const dynamicEl = editingElement.querySelector("[data-oe-dynamic-filter-snippet]");
        const dynamicParams = JSON.parse(dynamicEl.dataset.oeDynamicFilterSnippet);
        dynamicParams.wrapper_extra_data.scroll_mode = value;
        dynamicEl.dataset.oeDynamicFilterSnippet = JSON.stringify(dynamicParams);
    }
    isApplied({ editingElement, value }) {
        const dynamicEl = editingElement.querySelector("[data-oe-dynamic-filter-snippet]");
        const dynamicParams = JSON.parse(dynamicEl.dataset.oeDynamicFilterSnippet);
        return dynamicParams.wrapper_extra_data.scroll_mode === value;
    }
}

registry
    .category("website-plugins")
    .add(DynamicSnippetCarouselOptionPlugin.id, DynamicSnippetCarouselOptionPlugin);
