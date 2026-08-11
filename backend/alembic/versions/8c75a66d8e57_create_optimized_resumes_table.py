"""create optimized resumes table

Revision ID: 8c75a66d8e57
Revises: 84dd49318ae9
Create Date: 2026-08-08 22:39:42.832856

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.

revision: str = "8c75a66d8e57"
down_revision: Union[str, Sequence[str], None] = "84dd49318ae9"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Create optimized_resumes table."""

    op.create_table(
        "optimized_resumes",

        sa.Column(
            "id",
            sa.UUID(),
            nullable=False,
        ),

        sa.Column(
            "user_id",
            sa.UUID(),
            nullable=False,
        ),

        sa.Column(
            "job_id",
            sa.UUID(),
            nullable=False,
        ),

        sa.Column(
            "parsed_resume_id",
            sa.UUID(),
            nullable=False,
        ),

        sa.Column(
            "optimized_data",
            sa.JSON(),
            nullable=False,
        ),

        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),

        sa.PrimaryKeyConstraint("id"),

        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.id"],
        ),

        sa.ForeignKeyConstraint(
            ["job_id"],
            ["jobs.id"],
        ),

        sa.ForeignKeyConstraint(
            ["parsed_resume_id"],
            ["parsed_resumes.id"],
        ),
    )


def downgrade() -> None:
    """Drop optimized_resumes table."""

    op.drop_table("optimized_resumes")