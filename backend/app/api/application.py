from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user

from app.models.user import User

from app.schemas.application import (
    ApplicationCreate,
    ApplicationUpdate,
    ApplicationResponse,
)

from app.schemas.application_dashboard import (
    ApplicationDashboardResponse,
)

from app.schemas.application_details import (
    ApplicationDetailsResponse,
)

from app.services.application_service import (
    create_application,
    get_applications,
    get_application,
    update_application,
    delete_application,
    get_application_stats,
    get_application_dashboard,
    get_application_details,
)


router = APIRouter(
    prefix="/applications",
    tags=["Applications"],
)


# ============================================================
# CREATE APPLICATION
# ============================================================

@router.post(
    "/{job_id}",
    response_model=ApplicationResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_job_application(
    job_id: UUID,
    data: ApplicationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    return create_application(
        db=db,
        job_id=job_id,
        current_user=current_user,
        status=data.status,
        notes=data.notes,
    )


# ============================================================
# APPLICATION STATISTICS
# ============================================================

@router.get(
    "/stats",
)
def application_statistics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    return get_application_stats(
        db=db,
        current_user=current_user,
    )


# ============================================================
# APPLICATION DASHBOARD
# ============================================================

@router.get(
    "/dashboard",
    response_model=list[ApplicationDashboardResponse],
)
def application_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    return get_application_dashboard(
        db=db,
        current_user=current_user,
    )


# ============================================================
# GET ALL APPLICATIONS
# ============================================================

@router.get(
    "",
    response_model=list[ApplicationResponse],
)
def list_applications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    return get_applications(
        db=db,
        current_user=current_user,
    )

# ============================================================
# APPLICATION DETAILS
# ============================================================

@router.get(
    "/{application_id}/details",
    response_model=ApplicationDetailsResponse,
)
def application_details(
    application_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_application_details(
        db=db,
        application_id=application_id,
        current_user=current_user,
    )

# ============================================================
# GET SINGLE APPLICATION
# ============================================================

@router.get(
    "/{application_id}",
    response_model=ApplicationDetailsResponse,
)
def get_single_application_details(
    application_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    return get_application_details(
        db=db,
        application_id=application_id,
        current_user=current_user,
    )
   

# ============================================================
# UPDATE APPLICATION
# ============================================================

@router.patch(
    "/{application_id}",
    response_model=ApplicationResponse,
)
def update_job_application(
    application_id: UUID,
    data: ApplicationUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    return update_application(
        db=db,
        application_id=application_id,
        current_user=current_user,
        status=data.status,
        notes=data.notes,
    )


# ============================================================
# DELETE APPLICATION
# ============================================================

@router.delete(
    "/{application_id}",
)
def remove_application(
    application_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    return delete_application(
        db=db,
        application_id=application_id,
        current_user=current_user,
    )