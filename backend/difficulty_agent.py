from typing import List
from models import HistoryItem


def compute_difficulty(history: List[HistoryItem]) -> str:
    # If we have no signal, start easy
    if not history:
        return "easy"

    # Consider a sliding window of recent performance
    window = history[-10:]  # up to last 10
    total = len(window)
    correct_count = sum(1 for h in window if h.correct)
    accuracy = correct_count / total if total else 0.0
    avg_time_ms = sum(h.time_ms for h in window) / total

    # If very short history, be conservative and step up gradually
    if total < 3:
        if accuracy >= 0.67 and avg_time_ms < 12000:
            return "normal"
        return "easy"

    # Escalate based on accuracy and speed
    if accuracy >= 0.85 and avg_time_ms < 9000:
        return "hard"
    if accuracy >= 0.60 and avg_time_ms < 12000:
        return "normal"

    # If slow or inaccurate, ease difficulty
    if accuracy < 0.5 or avg_time_ms > 15000:
        return "easy"

    return "normal"
