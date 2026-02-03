import random
import logging

logger = logging.getLogger(__name__)

class BankingService:
    @staticmethod
    async def get_real_time_balance(account_id: str = "DEFAULT"):
        """Mock Banking API for SME balance fetching."""
        # Simulated delay for API call
        logger.info(f"Fetching real-time balance for account: {account_id}")
        return {
            "account_id": account_id,
            "current_balance": random.uniform(50000, 250000),
            "currency": "USD",
            "last_reconciled": "2026-02-01T10:00:00Z"
        }

class GSTService:
    @staticmethod
    async def get_gst_filing_status(registration_number: str = "MOCK-GST-123"):
        """Mock GST API for SME compliance tracking."""
        logger.info(f"Fetching GST status for: {registration_number}")
        return {
            "registration_number": registration_number,
            "status": "Active",
            "last_filed_month": "January 2026",
            "filing_consistency_score": 95,
            "pending_notices": 0
        }
