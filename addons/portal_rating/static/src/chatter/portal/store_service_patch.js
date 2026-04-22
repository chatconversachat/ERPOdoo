import { patch } from "@web/core/utils/patch";

import { Message } from "@mail/core/common/message_model";
import { Thread as ThreadComponent } from "@mail/core/common/thread";
import { Thread as ThreadModel } from "@mail/core/common/thread_model";
import { Store } from "@mail/core/common/store_service";
import { PortalChatterService } from "@portal/chatter/portal/portal_chatter_service";

let isReviewChatter = false;

patch(PortalChatterService.prototype, {
    setup() {
        super.setup(...arguments);
        const chatterEl = document.querySelector(".o_portal_chatter");
        if (
            chatterEl?.getAttribute("data-display_rating") === "True" &&
            parseInt(chatterEl.getAttribute("data-allow_composer"))
        ) {
            this.store.FETCH_LIMIT = 3;
            isReviewChatter = true;
        }
    },
});

patch(Message.prototype, {
    get bubbleColor() {
        if (isReviewChatter) return undefined;
        return super.bubbleColor;
    },

    async remove() {
        if (!isReviewChatter) {
            return super.remove(...arguments);
        }
        const thread = this.thread;
        const wasRating = Boolean(this.rating_value || this.rating_id);
        if (!thread || !wasRating) {
            return super.remove(...arguments);
        }
        const data = await super.remove(...arguments);
        // Wait for the server's cascading rating_rating update to commit
        // before re-fetching, to avoid serialization conflicts.
        await new Promise((resolve) => setTimeout(resolve, 500));
        thread.loadOlder = false;
        const fetched = await thread.fetchMessages();
        const limit = thread.store.FETCH_LIMIT;
        thread.loadOlder = fetched.length > limit;
        thread.messages = fetched.slice(-limit);
        return data;
    },
});

patch(ThreadComponent.prototype, {
    onClickLoadOlder() {
        this.props.thread._reviewManualLoad = true;
        try {
            return super.onClickLoadOlder(...arguments);
        } finally {
            this.props.thread._reviewManualLoad = false;
        }
    },
});

patch(ThreadModel.prototype, {
    async fetchMoreMessages() {
        if (isReviewChatter && !this._reviewManualLoad) {
            return;
        }
        return super.fetchMoreMessages(...arguments);
    },

    async fetchNewMessages(options = {}) {
        if (!isReviewChatter) {
            return super.fetchNewMessages(...arguments);
        }
        const origLimit = this.store.FETCH_LIMIT;
        this._reviewFetchBumped = true;
        this.store.FETCH_LIMIT = origLimit + 1;
        await super.fetchNewMessages(options);
        this._reviewFetchBumped = false;
        this.store.FETCH_LIMIT = origLimit;
        if (this.messages.length > origLimit) {
            this.messages = this.messages.slice(-origLimit);
        }
    },

    async fetchMessages(options = {}) {
        if (!isReviewChatter || this._reviewFetchBumped) {
            return super.fetchMessages(...arguments);
        }
        const origLimit = this.store.FETCH_LIMIT;
        this._reviewFetchBumped = true;
        this.store.FETCH_LIMIT = origLimit + 1;
        try {
            return await super.fetchMessages(options);
        } finally {
            this._reviewFetchBumped = false;
            this.store.FETCH_LIMIT = origLimit;
        }
    },
});

patch(Store.prototype, {
    async getMessagePostParams({ postData }) {
        const params = await super.getMessagePostParams(...arguments);
        if (postData.rating_value) {
            params.post_data.rating_value = postData.rating_value;
        }
        return params;
    },
});
