import { ControlPanel } from "@web/search/control_panel/control_panel";
import { _t } from "@web/core/l10n/translation";
import { user } from "@web/core/user";
import { useService } from "@web/core/utils/hooks";

import { markup } from "@odoo/owl";

export class CrmControlPanel extends ControlPanel {
    static template = "crm.ControlPanel";

    setup() {
        super.setup();
        this.action = useService("action");
        this.orm = useService("orm");
        this.accessibleTeams = this.env.searchModel.accessibleCrmTeams;
        this.state.selectedTeamId = this.env.searchModel.context?.default_team_id || false;
    }
    get allTeamsLabel() {
        return _t("All");
    }
    get selectedTeamName() {
        const selectedTeam = this.accessibleTeams.find((team) => team.id === this.state.selectedTeamId);
        return selectedTeam?.name || this.allTeamsLabel;
    }
    get showTeamSwitcher() {
        return this.accessibleTeams.length;
    }
    /**
     * When a team is selected in the CRM Team Switcher, open the Pipeline with:
     * - the team as default filter
     * - the team as default team on crm.lead record creation
     * - the team related stages displayed
     * - the previously opened view type restored
     * @param {Number} teamId selected team id (False = "All")
     */
    async onClickTeam(teamId) {
        if (this.state.selectedTeamId === teamId) {
            return;
        }
        this.state.selectedTeamId = teamId;
        const action = await this.orm.call("res.users", "action_open_my_pipeline", [user.userId, teamId]);
        action.help = markup(action.help);
        this.action.doAction(action, {
            clearBreadcrumbs: true,
            ...(this.env.config.viewType && { viewType: this.env.config.viewType }),
        });
    }
}
