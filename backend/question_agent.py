import random
from typing import Tuple
from models import Question


def _random_int_in_range(min_inclusive: int, max_inclusive: int, exclude: Tuple[int, ...] = ()) -> int:
    exclude_set = set(exclude)
    while True:
        v = random.randint(min_inclusive, max_inclusive)
        if v not in exclude_set:
            return v


def _format_signed(value: int) -> str:
    if value == 0:
        return ""
    sign = "+" if value > 0 else "-"
    magnitude = abs(value)
    return f" {sign} {magnitude}"


def _render_equation(a: int, b: int, c: int) -> str:
    if a == 1:
        a_part = "x"
    elif a == -1:
        a_part = "-x"
    else:
        a_part = f"{a}x"
    b_part = "" if b == 0 else _format_signed(b)
    return f"{a_part}{b_part} = {c}"


def _gen_linear(sol_range: Tuple[int, int], coef_range: Tuple[int, int], off_range: Tuple[int, int],
                min_abs_coef: int, min_abs_off: int, difficulty: str) -> Question:
    solution = _random_int_in_range(sol_range[0], sol_range[1], exclude=(0,))
    while True:
        coefficient = _random_int_in_range(coef_range[0], coef_range[1], exclude=(0, 1, -1))
        if abs(coefficient) >= min_abs_coef:
            break
    while True:
        offset = random.randint(off_range[0], off_range[1])
        if abs(offset) >= min_abs_off:
            break
    right_side = coefficient * solution + offset
    text = _render_equation(coefficient, offset, right_side)
    return Question(
        coefficient=coefficient,
        offset=offset,
        right_side=right_side,
        solution=solution,
        text=text,
        difficulty=difficulty,
    )


def _gen_fraction_division(difficulty: str) -> Question:
    # Form: x/d + b = c, choose solution as multiple of d so c is integer
    d = _random_int_in_range(2, 9)
    k = _random_int_in_range(2, 15)
    solution = k * d if random.choice([True, False]) else -k * d
    # offsets a bit larger when harder
    if difficulty == "hard":
        b = _random_int_in_range(-50, 50)
    else:
        b = _random_int_in_range(-20, 20)
    c = solution // d + b
    text = f"x/{d} {_format_signed(b)} = {c}" if b != 0 else f"x/{d} = {c}"
    return Question(
        coefficient=0,
        offset=0,
        right_side=c,
        solution=solution,
        text=text,
        difficulty=difficulty,
        form="fraction",
    )


def _gen_factorial(difficulty: str) -> Question:
    # Form: x! = N, restrict to small x to keep numbers readable
    x = _random_int_in_range(3, 8)
    # make it a bit larger in hard mode
    if difficulty == "hard":
        x = _random_int_in_range(5, 9)
    # compute factorial
    n = 1
    for i in range(2, x + 1):
        n *= i
    text = f"x! = {n}"
    return Question(
        coefficient=0,
        offset=0,
        right_side=n,
        solution=x,
        text=text,
        difficulty=difficulty,
        form="factorial",
    )


def generate_question(difficulty: str = "normal") -> Question:
    # Hard mode: mix in fraction/division and factorial problems
    if difficulty == "hard":
        kind = random.choice(["linear", "fraction", "factorial", "linear"])  # bias toward linear
        if kind == "fraction":
            return _gen_fraction_division(difficulty)
        if kind == "factorial":
            return _gen_factorial(difficulty)
        # fallthrough to linear with big ranges
        return _gen_linear(sol_range=(-30, 30), coef_range=(-40, 40), off_range=(-120, 120),
                           min_abs_coef=5, min_abs_off=10, difficulty=difficulty)

    # Normal mode: tougher linear, sometimes fraction form
    if difficulty == "normal":
        if random.random() < 0.25:  # occasional fraction
            return _gen_fraction_division(difficulty)
        return _gen_linear(sol_range=(-12, 12), coef_range=(-18, 18), off_range=(-40, 40),
                           min_abs_coef=3, min_abs_off=3, difficulty=difficulty)

    # Easy mode: simple linear
    return _gen_linear(sol_range=(-5, 5), coef_range=(-6, 6), off_range=(-10, 10),
                       min_abs_coef=2, min_abs_off=0, difficulty=difficulty)
