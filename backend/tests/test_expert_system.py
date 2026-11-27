from conftest import RISKY, SAFE
from expert_system import InvalidAssessmentError, evaluate
from expert_system.knowledge_base import RULES
import pytest


def ids(result):
    return {r["rule_id"] for r in result["fired_rules"]}


def test_at_least_20_rules():
    assert len(RULES) >= 20
    assert len({r["id"] for r in RULES}) == len(RULES)


def test_safe_profile_fires_nothing():
    r = evaluate(SAFE)
    assert r["score"] <= 20 and r["level"] == "Very Low Risk"
    assert r["fired_rules"] == []


def test_risky_profile_is_critical():
    r = evaluate(RISKY)
    assert r["score"] >= 81 and r["level"] == "Critical Risk"
    assert len(r["fired_rules"]) >= 25


def test_rule1_location_privacy():
    r = evaluate(dict(SAFE, public_profile="yes", location_sharing="yes"))
    assert "R01" in ids(r)


def test_rule3_account_compromise_critical():
    r = evaluate(dict(SAFE, password_reuse="yes", two_factor_auth="no"))
    assert {"R06", "R08", "R09"} <= ids(r)
    assert r["level"] in ("High Risk", "Critical Risk")


def test_forward_chaining_derives_new_rules():
    # R30 needs facts derived by R26 (breach) and R06 (reuse) -> fires in cycle 2
    r = evaluate(dict(SAFE, data_breach="yes", password_reuse="yes"))
    fired = {x["rule_id"]: x for x in r["fired_rules"]}
    assert "R30" in fired and fired["R30"]["cycle"] == 2
    assert "breach_exposure" in r["derived_facts"]


def test_suspicious_alert_critical_override():
    r = evaluate(dict(SAFE, suspicious_login_alerts="yes"))
    assert "R25" in ids(r)
    assert r["score"] >= 61 and r["breakdown"]["critical_override"]


def test_different_answers_different_scores():
    scores = {evaluate(SAFE)["score"], evaluate(RISKY)["score"],
              evaluate({k: "sometimes" for k in SAFE})["score"],
              evaluate(dict(SAFE, public_wifi="yes", untrusted_downloads="yes"))["score"]}
    assert len(scores) == 4


def test_recommendations_are_linked_to_rules():
    r = evaluate(dict(SAFE, click_unknown_links="yes"))
    keys = {x["key"] for x in r["recommendations"]}
    assert "verify_links" in keys
    assert all(x["triggered_by"] for x in r["recommendations"])


def test_deterministic():
    assert evaluate(RISKY) == evaluate(RISKY)


def test_invalid_answers():
    with pytest.raises(InvalidAssessmentError):
        evaluate({"public_profile": "yes"})
    with pytest.raises(InvalidAssessmentError):
        evaluate(dict(SAFE, public_profile="maybe"))
