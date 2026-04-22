from odoo import models


class IrActionsReport(models.Model):
    _inherit = 'ir.actions.report'

    def get_paperformat(self):
        if self.env.context.get('account_report_pdf_export'):
            return self.env.ref('base.paperformat_euro')
        return super().get_paperformat()
