"""Expert system package: knowledge base, inference engine, scoring and recommendations."""
from . import recommendation_engine, risk_scoring
from .inference_engine import InferenceEngine, InvalidAssessmentError, answers_to_facts


def evaluate(answers: dict) -> dict:
    """Full pipeline: answers -> facts -> forward chaining -> score -> recommendations."""
    facts = answers_to_facts(answers)
    inference = InferenceEngine().run(facts)
    scoring = risk_scoring.calculate(facts, inference["fired_rules"])
    recommendations = recommendation_engine.generate(inference["fired_rules"])
    return {
        "facts": facts,
        "fired_rules": inference["fired_rules"],
        "derived_facts": inference["derived_facts"],
        "trace": inference["trace"],
        "cycles": inference["cycles"],
        **scoring,
        "recommendations": recommendations,
    }


__all__ = ["evaluate", "InvalidAssessmentError"]
