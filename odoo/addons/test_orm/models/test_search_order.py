from odoo import fields, models


class TestOrmSearchOrderA(models.Model):
    _name = 'test_orm.search.order.a'
    _description = 'Test ORM Search Order A'

    name = fields.Char()
    m2o_id = fields.Many2one('test_orm.search.order.b')
    m2o_loop_id = fields.Many2one('test_orm.search.order.a')


class TestOrmSearchOrderB(models.Model):
    _name = 'test_orm.search.order.b'
    _description = 'Test ORM Search Order B'

    name = fields.Char()
    m2o_id = fields.Many2one('test_orm.search.order.a')


class TestOrmSearchOrderPartner(models.Model):
    _name = 'test_orm.search.order.partner'
    _description = 'Test ORM Search Order Partner'
    _inherit = ['test_orm.partner']

    user_id = fields.Many2one('test_orm.search.order.users')


class TestOrmSearchOrderUsers(models.Model):
    _name = 'test_orm.search.order.users'
    _description = 'Test ORM Search Order Users'
    _inherits = {'test_orm.search.order.partner': 'partner_id'}

    login = fields.Char()
    partner_id = fields.Many2one('test_orm.search.order.partner', required=True, ondelete='restrict')
