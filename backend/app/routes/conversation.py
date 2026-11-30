from fastapi import APIRouter
from app.models.conversation import (
    ConversationMessageRequest,
    ConversationMessageResponse,
    ConversationResetRequest,
)
from app.services.conversation_service import (
    process_conversation_message,
    reset_conversation_session,
)

router = APIRouter(prefix="/api/conversation", tags=["Conversation"])


@router.post("/message", response_model=ConversationMessageResponse)
def send_conversation_message(
    payload: ConversationMessageRequest,
) -> ConversationMessageResponse:
    return process_conversation_message(payload)


@router.post("/reset")
def reset_conversation(payload: ConversationResetRequest) -> dict[str, str]:
    return reset_conversation_session(payload.session_id)
