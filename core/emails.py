"""
Admin email notifications via EmailJS.
Fire-and-forget: failures are logged but never block the API response.
"""
import logging
import requests
from django.conf import settings

logger = logging.getLogger(__name__)

EMAILJS_URL = "https://api.emailjs.com/api/v1.0/email/send"


def _send_emailjs(template_id: str, template_params: dict) -> bool:
    """Internal: send a single EmailJS email. Returns True on success."""
    service_id = getattr(settings, 'EMAILJS_SERVICE_ID', '')
    public_key = getattr(settings, 'EMAILJS_PUBLIC_KEY', '')
    if not (service_id and public_key and template_id):
        return False
    try:
        resp = requests.post(
            EMAILJS_URL,
            json={
                "service_id": service_id,
                "template_id": template_id,
                "user_id": public_key,
                "template_params": template_params,
            },
            timeout=10,
        )
        if resp.status_code != 200:
            logger.warning("EmailJS error %s: %s", resp.status_code, resp.text)
            return False
        return True
    except Exception as exc:
        logger.warning("EmailJS send failed: %s", exc)
        return False


def notify_admin_payment_confirmed(booking_id: int, customer_name: str, provider_name: str, amount: str) -> bool:
    """Admin: customer payment confirmed for booking."""
    admin_email = getattr(settings, 'ADMIN_EMAIL', '')
    tpl = getattr(settings, 'EMAILJS_ADMIN_TEMPLATE_ID', '')
    if not (admin_email and tpl):
        return False
    return _send_emailjs(tpl, {
        "to_email": admin_email,
        "subject": f"Payment confirmed — Booking #{booking_id}",
        "message": f"Payment confirmed for booking #{booking_id}.\nCustomer: {customer_name}\nProvider: {provider_name}\nAmount: {amount}\n\nLog in to the admin panel to review.",
    })


def notify_admin_payout_requested(booking_id: int, provider_name: str, provider_email: str, amount: str) -> bool:
    """Admin: provider has completed a job and payout is ready."""
    admin_email = getattr(settings, 'ADMIN_EMAIL', '')
    tpl = getattr(settings, 'EMAILJS_ADMIN_TEMPLATE_ID', '')
    if not (admin_email and tpl):
        return False
    return _send_emailjs(tpl, {
        "to_email": admin_email,
        "subject": f"Payout requested — Booking #{booking_id}",
        "message": f"Provider {provider_name} ({provider_email}) completed booking #{booking_id}.\nAmount to disburse: {amount}\n\nLog in to the admin panel to process the payout.",
    })


def notify_admin_dispute_opened(booking_id: int, customer_name: str, provider_name: str, reason: str) -> bool:
    """Admin: a dispute was opened on a booking."""
    admin_email = getattr(settings, 'ADMIN_EMAIL', '')
    tpl = getattr(settings, 'EMAILJS_ADMIN_TEMPLATE_ID', '')
    if not (admin_email and tpl):
        return False
    return _send_emailjs(tpl, {
        "to_email": admin_email,
        "subject": f"Dispute opened — Booking #{booking_id}",
        "message": f"A dispute was opened on booking #{booking_id}.\nCustomer: {customer_name}\nProvider: {provider_name}\nReason: {reason}\n\nLog in to the admin panel to review.",
    })


def notify_admin_provider_verification_submitted(provider_name: str, provider_email: str) -> bool:
    """Admin: provider submitted verification documents."""
    admin_email = getattr(settings, 'ADMIN_EMAIL', '')
    tpl = getattr(settings, 'EMAILJS_ADMIN_TEMPLATE_ID', '')
    if not (admin_email and tpl):
        return False
    return _send_emailjs(tpl, {
        "to_email": admin_email,
        "subject": f"Provider verification submitted — {provider_name}",
        "message": f"Provider {provider_name} ({provider_email}) submitted identity documents for verification.\n\nLog in to the admin panel to review and approve/reject.",
    })


def notify_customer_payment_confirmed(booking_id: int, customer_email: str, customer_name: str, provider_name: str) -> bool:
    """Customer: their payment was confirmed by admin."""
    tpl = getattr(settings, 'EMAILJS_TEMPLATE_ID', '')
    if not (customer_email and tpl):
        return False
    return _send_emailjs(tpl, {
        "to_email": customer_email,
        "to_name": customer_name,
        "code": f"Booking #{booking_id} payment confirmed. You can now chat with {provider_name}.",
    })


def notify_provider_payout_sent(booking_id: int, provider_email: str, provider_name: str, amount: str) -> bool:
    """Provider: admin sent their payout."""
    tpl = getattr(settings, 'EMAILJS_TEMPLATE_ID', '')
    if not (provider_email and tpl):
        return False
    return _send_emailjs(tpl, {
        "to_email": provider_email,
        "to_name": provider_name,
        "code": f"Your payout of {amount} for booking #{booking_id} has been sent to your bank account.",
    })