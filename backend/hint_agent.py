import os
from dotenv import load_dotenv
from models import Question, HintResponse

load_dotenv()
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")


def _deterministic_hint(q: Question) -> str:
    a = q.coefficient
    b = q.offset
    # Step to remove b
    if b > 0:
        step1 = f"Subtract {b} from both sides to remove +{b}."
    elif b < 0:
        step1 = f"Add {abs(b)} to both sides to remove {b}."
    else:
        step1 = "No constant to move."
    step2 = f"Then divide both sides by {a} to solve for x."
    return f"{step1} {step2}"


def generate_hint(q: Question) -> HintResponse:
    # Always provide a clear numeric hint using the actual coefficients
    numeric_hint = _deterministic_hint(q)

    # If no API key, return the deterministic hint
    if not OPENAI_API_KEY:
        return HintResponse(hint=numeric_hint)

    # Optionally enrich with an LLM, but keep deterministic fallback
    try:
        from openai import OpenAI
        client = OpenAI(api_key=OPENAI_API_KEY)

        prompt = (
            "You are a math tutor. Provide one short, clear hint (max 25 words), "
            "using the exact numbers from the equation. Do not reveal the final answer.\n"
            f"Equation: {q.text}\n"
            f"Baseline hint: {numeric_hint}"
        )
        res = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=60,
            temperature=0.2,
            timeout=10,
        )
        llm_hint = (res.choices[0].message.content or "").strip()
        # Prefer LLM if present; otherwise return deterministic
        return HintResponse(hint=llm_hint or numeric_hint)
    except Exception:
        return HintResponse(hint=numeric_hint)