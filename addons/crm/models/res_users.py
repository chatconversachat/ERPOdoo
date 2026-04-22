from ast import literal_eval

from odoo import _, api, fields, models


class ResUsers(models.Model):
    _inherit = "res.users"

    pipeline_team_id = fields.Many2one('crm.team', string='Pipeline Selected Sales Team', ondelete='set null')

    @api.depends_context(
        'crm_formatted_display_name_team',
        'formatted_display_name')
    def _compute_display_name(self):
        super()._compute_display_name()
        formatted_display_name = self.env.context.get('formatted_display_name')
        team_id = self.env.context.get('crm_formatted_display_name_team', 0)
        if formatted_display_name and team_id:
            leader_id = self.env['crm.team'].browse(team_id).user_id
            for user in self.filtered(lambda u: u == leader_id):
                user.display_name += " --%s--" % _("(Team Leader)")

    def action_open_my_pipeline(self, team_id=None):
        """
        Open the crm.lead pipeline with the user selected team as default or fallback on "All" teams.
        :param team_id: id of the new team to select (False = "All").
                        If set to None, open current selected team.
        """
        self.ensure_one()
        if team_id is not None:
            self.pipeline_team_id = team_id
        action = self.env['ir.actions.actions']._for_xml_id('crm.crm_lead_action_pipeline')
        action['help'] = self.env['ir.ui.view']._render_template('crm.crm_action_helper', values={'team': self.pipeline_team_id})
        if self.pipeline_team_id:
            action['context'] = {
                **literal_eval(action.get('context', '{}').strip()),
                'default_team_id': self.pipeline_team_id.id,
                'search_default_team_id': self.pipeline_team_id.id,
            }
        return action
