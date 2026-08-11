"""link parsed resumes to resumes

Revision ID: f489b197b4eb
Revises: 56839819c07e
Create Date: 2026-08-11 16:10:27.180756

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision: str = "f489b197b4eb"
down_revision: Union[str, Sequence[str], None] = "56839819c07e"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # ========================================================
    # 1. Add resume_id to parsed_resumes
    #
    # Temporarily nullable because existing parsed resumes
    # already exist in the database.
    # ========================================================

    op.add_column(
        "parsed_resumes",
        sa.Column(
            "resume_id",
            postgresql.UUID(as_uuid=True),
            nullable=True,
        ),
    )

    # ========================================================
    # 2. Link existing parsed resumes to the user's
    #    currently uploaded resume
    # ========================================================

    op.execute(
        """
        UPDATE parsed_resumes
        SET resume_id = resumes.id
        FROM resumes
        WHERE parsed_resumes.user_id = resumes.user_id
        """
    )

    # ========================================================
    # 3. Create foreign key
    #
    # ON DELETE SET NULL is intentional.
    #
    # If the user replaces/deletes Resume A:
    #
    # Resume A          -> deleted
    # ParsedResume A    -> preserved
    # JobAnalysis       -> preserved
    #
    # resume_id becomes NULL.
    # ========================================================

    op.create_foreign_key(
        "fk_parsed_resumes_resume_id_resumes",
        "parsed_resumes",
        "resumes",
        ["resume_id"],
        ["id"],
        ondelete="SET NULL",
    )

    # ========================================================
    # 4. Remove the UNIQUE constraint on user_id
    #
    # A user can now have multiple historical ParsedResume
    # records.
    # ========================================================

    op.drop_constraint(
        "parsed_resumes_user_id_key",
        "parsed_resumes",
        type_="unique",
    )


def downgrade() -> None:
    # ========================================================
    # Remove foreign key
    # ========================================================

    op.drop_constraint(
        "fk_parsed_resumes_resume_id_resumes",
        "parsed_resumes",
        type_="foreignkey",
    )

    # ========================================================
    # Restore UNIQUE constraint
    #
    # WARNING:
    # Downgrade can fail if multiple parsed resumes exist for
    # the same user.
    # ========================================================

    op.create_unique_constraint(
        "parsed_resumes_user_id_key",
        "parsed_resumes",
        ["user_id"],
    )

    # ========================================================
    # Remove resume_id
    # ========================================================

    op.drop_column(
        "parsed_resumes",
        "resume_id",
    )
