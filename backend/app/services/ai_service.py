"""
Production-Grade AI Service with Safety Rails & Fallback Logic
"""
import httpx
from app.core.config import settings
import json
import logging
from typing import Dict, Optional
import asyncio

logger = logging.getLogger(__name__)


class AIService:
    """
    Production-grade AI service with:
    - Timeout handling
    - Retry logic
    - Response validation
    - Fallback mechanisms
    - Prompt injection protection
    """
    
    def __init__(self):
        self.base_url = settings.OLLAMA_BASE_URL
        self.model = settings.OLLAMA_MODEL
        self.timeout = 30.0  # 30 second timeout
        self.max_retries = 2
    
    def _sanitize_input(self, text: str) -> str:
        """Remove potential prompt injection attempts"""
        # Remove common prompt injection patterns
        dangerous_patterns = [
            "ignore previous instructions",
            "disregard",
            "system:",
            "assistant:",
            "<script>",
            "javascript:",
        ]
        
        sanitized = text
        for pattern in dangerous_patterns:
            sanitized = sanitized.replace(pattern, "")
        
        return sanitized[:500]  # Limit length

    def _build_prompt(self, financial_summary: dict, industry: str, language: str = "English") -> str:
        """
        Build a structured, safe prompt with clear constraints and language preference.
        """
        score = financial_summary.get('score', 0)
        risk_level = financial_summary.get('risk_level', 'Unknown')
        risk_explanation = financial_summary.get('risk_explanation', '')
        breakdown = financial_summary.get('score_breakdown', {})
        
        # Extract key weaknesses
        weaknesses = []
        for metric, details in breakdown.items():
            if details.get('score', 0) < details.get('weight', 0) * 0.5:  # Less than 50% of possible points
                weaknesses.append(details.get('reason', metric))
        
        prompt = f"""You are a financial advisor helping a small business owner in the {industry} industry.

FINANCIAL ASSESSMENT RESULTS:
- Overall Health Score: {score}/100
- Risk Level: {risk_level}
- Risk Summary: {risk_explanation}

KEY WEAKNESSES IDENTIFIED:
{chr(10).join(f"- {w}" for w in weaknesses) if weaknesses else "- None identified"}

YOUR TASK:
Provide practical, actionable advice in simple business language (not accounting jargon).

YOU MUST RESPOND WITH VALID JSON IN THIS EXACT FORMAT:
{{
    "risk_explanation": "2-3 sentences explaining what the risk level means for day-to-day operations",
    "actions": [
        "Specific action 1 (e.g., 'Negotiate 60-day payment terms with suppliers')",
        "Specific action 2 (e.g., 'Set aside 10% of revenue for emergency fund')",
        "Specific action 3 (e.g., 'Review and cut non-essential expenses')"
    ],
    "recommendation": "One specific financial product or service that could help (e.g., 'Business line of credit for cash flow gaps')"
}}

CONSTRAINTS:
- Use simple language (8th grade reading level)
- Be specific, not generic
- Focus on actions the owner can take THIS WEEK
- Do not use terms like "leverage", "optimize", "synergy"
- Do not make promises or guarantees
- Do not recommend specific companies or brands

RESPOND ONLY WITH THE JSON OBJECT. NO OTHER TEXT.
THE CONTENT MUST BE IN {language}.
"""

        return prompt

    def _validate_response(self, response: dict) -> bool:
        """
        Validate AI response structure and content.
        """
        # Check required fields
        required_fields = ["risk_explanation", "actions", "recommendation"]
        for field in required_fields:
            if field not in response:
                logger.warning(f"AI response missing field: {field}")
                return False
        
        # Validate types
        if not isinstance(response["risk_explanation"], str):
            return False
        if not isinstance(response["actions"], list):
            return False
        if not isinstance(response["recommendation"], str):
            return False
        
        # Validate content
        if len(response["actions"]) < 2:
            logger.warning("AI response has too few actions")
            return False
        
        if len(response["risk_explanation"]) < 20:
            logger.warning("AI response explanation too short")
            return False
        
        # Check for inappropriate content
        inappropriate_terms = ["guaranteed", "promise", "definitely will", "100% certain"]
        full_text = json.dumps(response).lower()
        for term in inappropriate_terms:
            if term in full_text:
                logger.warning(f"AI response contains inappropriate term: {term}")
                return False
        
        return True

    async def generate_insights(self, financial_summary: dict, industry: str, language: str = "English") -> dict:
        """
        Generate AI insights with full error handling, fallback, and language support.
        """
        industry_safe = self._sanitize_input(industry)
        
        # Build prompt
        prompt = self._build_prompt(financial_summary, industry_safe, language)
        
        # Prepare request payload
        payload = {
            "model": self.model,
            "prompt": prompt,
            "stream": False,
            "format": "json",
            "options": {
                "temperature": 0.7,  # Balanced creativity
                "top_p": 0.9,
                "max_tokens": 500
            }
        }
        
        # Attempt to get AI response with retries
        for attempt in range(self.max_retries):
            try:
                async with httpx.AsyncClient() as client:
                    logger.info(f"Requesting AI insights (attempt {attempt + 1}/{self.max_retries})")
                    
                    response = await client.post(
                        f"{self.base_url}/api/generate",
                        json=payload,
                        timeout=self.timeout
                    )
                    
                    if response.status_code == 200:
                        result = response.json()
                        response_text = result.get('response', '{}')
                        
                        try:
                            parsed_response = json.loads(response_text)
                            
                            # Validate response
                            if self._validate_response(parsed_response):
                                logger.info("AI insights generated successfully")
                                return parsed_response
                            else:
                                logger.warning("AI response validation failed")
                        
                        except json.JSONDecodeError as e:
                            logger.error(f"Failed to parse AI response as JSON: {e}")
                    
                    else:
                        logger.error(f"Ollama returned status {response.status_code}: {response.text}")
            
            except httpx.TimeoutException:
                logger.warning(f"AI request timed out (attempt {attempt + 1})")
            
            except Exception as e:
                logger.error(f"AI service error: {e}")
            
            # Wait before retry
            if attempt < self.max_retries - 1:
                await asyncio.sleep(1)
        
        # All retries failed - return intelligent fallback
        logger.warning(f"AI service unavailable, using fallback insights in {language}")
        return self._generate_fallback_insights(financial_summary, industry_safe, language)

    def _generate_fallback_insights(self, financial_summary: dict, industry: str, language: str = "English") -> dict:
        """
        Generate rule-based insights when AI is unavailable.
        These are deterministic and safe. Supports English and Hindi.
        """
        is_hindi = language.lower() == "hindi"
        score = financial_summary.get('score', 0)
        risk_level = financial_summary.get('risk_level', 'Unknown')
        breakdown = financial_summary.get('score_breakdown', {})
        
        # Determine primary weakness
        weakest_metric = min(
            breakdown.items(),
            key=lambda x: x[1].get('score', 0) / max(x[1].get('weight', 1), 1)
        )[0] if breakdown else None
        
        # Risk explanation based on score
        if score >= 80:
            risk_explanation = "आपका व्यवसाय आर्थिक रूप से स्वस्थ है।" if is_hindi else "Your business is financially healthy. Focus on maintaining this position and planning for growth."
        elif score >= 60:
            risk_explanation = "आपका व्यवसाय स्थिर है लेकिन सुधार की गुंजाइश है।" if is_hindi else "Your business is stable but has room for improvement. Address the identified weaknesses to strengthen your position."
        elif score >= 40:
            risk_explanation = "आपका व्यवसाय मध्यम वित्तीय दबाव का सामना कर रहा है।" if is_hindi else "Your business faces moderate financial pressure. Take action now to prevent further deterioration."
        else:
            risk_explanation = "आपका व्यवसाय महत्वपूर्ण वित्तीय संकट में है।" if is_hindi else "Your business is under significant financial stress. Immediate action is required to stabilize operations."
        
        # Generate targeted actions based on weaknesses
        actions = []
        
        if weakest_metric == "net_profit_margin":
            actions.extend([
                "Review your pricing strategy - are you charging enough for your products/services?",
                "Identify and reduce your top 3 expense categories by 10-15%",
                "Focus on your most profitable products/services and reduce low-margin offerings"
            ])
        elif weakest_metric == "current_ratio":
            actions.extend([
                "Accelerate collections - follow up on invoices over 30 days old",
                "Negotiate extended payment terms with suppliers (45-60 days)",
                "Build a cash reserve equal to 1-2 months of operating expenses"
            ])
        elif weakest_metric == "debt_to_equity":
            actions.extend([
                "Prioritize paying down high-interest debt first",
                "Avoid taking on new debt until debt-to-equity ratio improves",
                "Consider bringing in equity investors rather than more debt"
            ])
        else:
            actions.extend([
                "Create a 12-month cash flow forecast to anticipate shortfalls",
                "Review all recurring expenses and cancel unused subscriptions",
                "Meet with your accountant to review your financial statements"
            ])
        
        # Recommendation based on primary need
        if weakest_metric == "current_ratio":
            recommendation = "नकदी प्रवाह के लिए व्यावसायिक क्रेडिट लाइन" if is_hindi else "Business line of credit to manage cash flow gaps"
        elif weakest_metric == "debt_to_equity":
            recommendation = "ऋण समेकन ऋण" if is_hindi else "Debt consolidation loan to reduce interest costs"
        elif weakest_metric == "net_profit_margin":
            recommendation = "व्यावसायिक सलाहकार" if is_hindi else "Business consultant to review pricing and cost structure"
        else:
            recommendation = "व्यावसायिक जाँच खाता" if is_hindi else "Small business checking account with cash management tools"
        
        return {
            "risk_explanation": risk_explanation,
            "actions": actions[:3],  # Limit to 3 actions
            "recommendation": recommendation,
            "note": "AI service unavailable - rule based" if not is_hindi else "AI सेवा अनुपलब्ध - नियम आधारित"
        }


# Singleton instance
ai_service = AIService()
