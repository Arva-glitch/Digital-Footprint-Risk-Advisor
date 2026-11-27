"""
Forward-chaining inference engine.

Algorithm
---------
1. Answers are converted into facts and loaded into WORKING MEMORY.
2. The engine repeatedly scans the rule base (match phase). Every rule whose
   conditions are all satisfied by working memory and that has not fired yet
   is placed on the AGENDA (conflict set).
3. Rules on the agenda are fired in order of severity (conflict resolution:
   most severe first, then rule id). Firing records the conclusion and
   asserts any new derived facts into working memory.
4. Because new facts may satisfy other rules, steps 2-3 repeat (a new
   *cycle*) until a cycle fires no rules (fixed point / quiescence).

Each fired rule records the cycle it fired in and the facts that matched,
which provides the explanation facility ("why was this risk identified?").
"""
from .knowledge_base import QUESTION_MAP, RULES, SEVERITY_RANK, VALID_ANSWERS


class InvalidAssessmentError(ValueError):
    pass


def answers_to_facts(answers: dict) -> dict:
    """Validate raw answers and convert them into structured facts."""
    if not isinstance(answers, dict):
        raise InvalidAssessmentError("Answers must be an object of question_id: answer.")
    missing = [qid for qid in QUESTION_MAP if qid not in answers]
    if missing:
        raise InvalidAssessmentError(f"Missing answers for: {', '.join(missing)}")
    unknown = [k for k in answers if k not in QUESTION_MAP]
    if unknown:
        raise InvalidAssessmentError(f"Unknown questions: {', '.join(unknown)}")
    facts = {}
    for qid, value in answers.items():
        v = str(value).strip().lower().replace(" ", "_")
        if v not in VALID_ANSWERS:
            raise InvalidAssessmentError(f"Invalid answer '{value}' for {qid}.")
        facts[qid] = v
    return facts


def _condition_holds(cond, memory):
    fact, op, value = cond
    if fact not in memory:
        return False
    actual = memory[fact]
    if op == "in":
        return actual in value
    if op == "eq":
        return actual == value
    if op == "is":
        return actual is value
    raise ValueError(f"Unknown operator {op}")


def _describe_condition(cond, memory):
    fact, op, _ = cond
    if fact.startswith("d_"):
        return f"{fact[2:]} = true (derived)"
    return f"{fact} = {memory[fact]}"


class InferenceEngine:
    def __init__(self, rules=None):
        self.rules = rules if rules is not None else RULES

    def run(self, facts: dict) -> dict:
        memory = dict(facts)            # working memory
        fired_ids = set()
        fired = []
        trace = []
        cycle = 0

        while True:
            cycle += 1
            agenda = [r for r in self.rules
                      if r["id"] not in fired_ids
                      and all(_condition_holds(c, memory) for c in r["conditions"])]
            if not agenda:
                break
            # Conflict resolution: severity desc, then id
            agenda.sort(key=lambda r: (-SEVERITY_RANK[r["severity"]], r["id"]))
            new_facts = []
            for rule in agenda:
                matched = [_describe_condition(c, memory) for c in rule["conditions"]]
                fired_ids.add(rule["id"])
                for f in rule["asserts"]:
                    if memory.get(f) is not True:
                        memory[f] = True
                        new_facts.append(f)
                fired.append({
                    "rule_id": rule["id"],
                    "name": rule["name"],
                    "category": rule["category"],
                    "severity": rule["severity"],
                    "explanation": rule["explanation"],
                    "matched_conditions": matched,
                    "asserted_facts": [f[2:] for f in rule["asserts"]],
                    "cycle": cycle,
                    "recommendations": rule["recommendations"],
                })
            trace.append({"cycle": cycle,
                          "fired": [r["id"] for r in agenda],
                          "new_facts": [f[2:] for f in new_facts]})

        derived = sorted(k[2:] for k, v in memory.items() if k.startswith("d_") and v is True)
        return {"fired_rules": fired, "derived_facts": derived,
                "trace": trace, "cycles": len(trace)}
