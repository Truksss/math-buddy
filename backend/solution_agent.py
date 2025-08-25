from typing import List
from models import Question


def solve_linear_steps(q: Question) -> List[str]:
    a = q.coefficient
    b = q.offset
    c = q.right_side
    steps: List[str] = []
    if b != 0:
        op = "Subtract" if b > 0 else "Add"
        steps.append(f"{op} {abs(b)} to both sides: {a}x = {c - b}")
        c = c - b
    steps.append(f"Divide both sides by {a}: x = {c} / {a}")
    steps.append(f"Compute: x = {q.solution}")
    return steps


def solve_fraction_steps(q: Question) -> List[str]:
    # Expect form like x/d +/- b = c
    # Extract d by parsing text; fallback to generic
    steps: List[str] = []
    text = q.text.replace(" ", "")
    try:
        # parse like x/7+12=25 or x/7=25
        left, right = text.split("=")
        right_val = int(right)
        d_str = left.split("/")[1].split("+")[0].split("-")[0]
        d = int(d_str)
        # get b sign
        if "+" in left:
            b_str = left.split("+")[1]
            b = int(b_str)
            steps.append(f"Subtract {b} from both sides: x/{d} = {right_val - b}")
            right_val = right_val - b
        elif "-" in left:
            b_str = left.split("-")[1]
            b = int(b_str)
            steps.append(f"Add {b} to both sides: x/{d} = {right_val + b}")
            right_val = right_val + b
        steps.append(f"Multiply both sides by {d}: x = {right_val * d}")
        steps.append(f"Compute: x = {q.solution}")
        return steps
    except Exception:
        # Generic fallback
        steps.append("Move the constant term to the other side.")
        steps.append("Multiply both sides by the denominator to isolate x.")
        steps.append(f"Compute: x = {q.solution}")
        return steps


def solve_factorial_steps(q: Question) -> List[str]:
    steps: List[str] = []
    steps.append("Recall: n! = 1·2·...·n")
    steps.append(f"Find n such that n! = {q.right_side}.")
    steps.append(f"Trial: {q.solution}! = {q.right_side} → so x = {q.solution}.")
    return steps


def solution_steps(q: Question) -> List[str]:
    form = (q.form or "linear").lower()
    if form == "fraction":
        return solve_fraction_steps(q)
    if form == "factorial":
        return solve_factorial_steps(q)
    return solve_linear_steps(q)
