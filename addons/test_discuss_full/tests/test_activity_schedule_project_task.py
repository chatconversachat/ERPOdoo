# Part of Odoo. See LICENSE file for full copyright and licensing details.

from odoo.tests import tagged
from odoo.addons.mail.tests.common import MailCommon


@tagged("post_install", "-at_install")
class TestActivityScheduleProjectTask(MailCommon):
    """Test activity scheduling with different user access levels.

    Uses project.task as a sample model to verify that:
    - Admin users can schedule activities for anyone without errors
    - Users without write access can schedule activities for themselves
    - Users without write access cannot schedule activities for others
    """

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        project = cls.env["project.project"].create({"name": "Test Project"})
        cls.task = cls.env["project.task"].create([
            {"name": "Task A", "project_id": project.id},
            {"name": "Task B", "project_id": project.id},
            {"name": "Task C", "project_id": project.id},
        ])
        cls.readonly_user = cls.env["res.users"].create({
            "name": "Readonly User",
            "login": "readonly_user",
            "email": "readonly_user@example.com",
            "group_ids": [(6, 0, [cls.env.ref("base.group_user").id])],
        })

    def _open_activity_schedule_wizard(self, records, user):
        """Helper method to create an activity schedule wizard"""
        return self.env["mail.activity.schedule"].with_user(user).with_context(
            active_model=records._name,
            active_ids=records.ids
        ).new()

    def test_activity_schedule_project_task(self):
        """Test activity scheduling on project tasks with different access levels"""
        # Admin can schedule activity without any error
        form = self._open_activity_schedule_wizard(self.task, user=self.user_admin)
        form.activity_user_id = self.readonly_user
        self.assertFalse(form.has_error)
        self.assertFalse(form.error)

        # User with no write access can schedule activity for themselves
        form = self._open_activity_schedule_wizard(self.task, user=self.readonly_user)
        form.activity_user_id = self.readonly_user
        self.assertFalse(form.has_error)

        # User with no write access cannot schedule activity for others
        form.activity_user_id = self.user_admin
        self.assertTrue(form.has_error)
        self.assertIn("You don't have write access on this record to schedule activity for others.", form.error)
