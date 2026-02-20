"""
AI service for generating consultation summaries.

Uses OpenAI if OPENAI_API_KEY is configured, otherwise returns a structured
mock summary.
"""

import logging
import textwrap

from django.conf import settings

logger = logging.getLogger(__name__)


def generate_summary(symptoms: str, diagnosis: str) -> str:
    """Generate a clinical summary from symptoms and diagnosis."""
    if settings.OPENAI_API_KEY:
        return _openai_summary(symptoms, diagnosis)
    return _mock_summary(symptoms, diagnosis)


def _openai_summary(symptoms: str, diagnosis: str) -> str:
    """Call OpenAI Chat Completions API to generate a summary."""
    try:
        from openai import OpenAI

        client = OpenAI(api_key=settings.OPENAI_API_KEY)

        prompt = textwrap.dedent(f"""\
            You are a medical AI assistant. Given the following patient
            consultation data, produce a concise, structured clinical summary.

            Symptoms: {symptoms}
            Diagnosis: {diagnosis or "Not yet diagnosed"}

            Provide the summary in the following format:
            - Chief Complaint
            - Key Symptoms
            - Assessment / Diagnosis
            - Recommended Next Steps
        """)

        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=500,
            temperature=0.4,
        )
        return response.choices[0].message.content.strip()

    except Exception as e:
        logger.error("OpenAI API call failed: %s", e)
        return _mock_summary(symptoms, diagnosis)


def _mock_summary(symptoms: str, diagnosis: str) -> str:
    """Return a structured mock summary when no API key is set."""
    diagnosis_text = diagnosis if diagnosis else "Pending further evaluation"
    return textwrap.dedent(f"""\
        **AI-Generated Clinical Summary (Mock)**

        **Chief Complaint:**
        Patient presents with the following symptoms: {symptoms}

        **Assessment / Diagnosis:**
        {diagnosis_text}

        **Recommended Next Steps:**
        - Follow-up appointment in 2 weeks
        - Additional lab work if symptoms persist
        - Patient education on symptom management

        _Note: This is a mock summary generated without an AI API key._\
    """)
