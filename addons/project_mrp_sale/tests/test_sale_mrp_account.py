# Part of Odoo. See LICENSE file for full copyright and licensing details.

from odoo.addons.sale_mrp.tests.test_multistep_manufacturing import TestMultistepManufacturing
from odoo.tests import common, Form


@common.tagged('post_install', '-at_install')
class TestSaleMrpAccount(TestMultistepManufacturing):

    def test_mo_get_project_from_so(self):
        """ ensure the project of MO is inherited from the SO if no project is set """
        project = self.env['project.project'].create({
            'name': 'SO Project',
        })
        self.sale_order.project_id = project
        self.assertFalse(self.sale_order.mrp_production_ids.project_id)
        self.sale_order.action_confirm()
        self.assertEqual(self.sale_order.mrp_production_ids.project_id, project)

    def test_aal_billable_type_manufacturing_order(self):
        """ This test ensures that when a MO generate an aal, its billable type are correctly set. The category is
        tested in project_mrp_account. """
        mo_form = Form(self.env['mrp.production'])
        mo_form.product_id = self.product
        mo_form.bom_id = self.bom
        mo_form.product_qty = 1
        mo_form.project_id = self.project
        mo = mo_form.save()
        mo.action_confirm()
        mo.button_mark_done()
        self.assertEqual(mo.move_raw_ids.analytic_account_line_ids.billable_type, '14_manufacturing_order')
        self.assertEqual(mo.move_raw_ids.analytic_account_line_ids.category_report, 'costs')
