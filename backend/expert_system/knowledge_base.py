"""
Knowledge Base for the Personal Digital Footprint Risk Advisor.

The knowledge base holds three kinds of expert knowledge:

1. QUESTIONS   - the assessment questionnaire. Each question is mapped to a
                 *fact name* (e.g. ``password_reuse``) and has a *polarity*:
                   - "risk"       -> answering YES indicates risky behaviour
                   - "protective" -> answering YES indicates good behaviour
                 and a *weight* (1-5) expressing how strongly the behaviour
                 contributes to overall exposure.

2. RULES       - IF-THEN production rules evaluated by the forward-chaining
                 inference engine. A rule's IF part is a list of conditions
                 that must ALL hold in working memory. Its THEN part
                 concludes a risk (type, severity, category) and may *assert*
                 new derived facts, which can in turn trigger further rules
                 (this is what makes the engine chain forward).

3. SEVERITY    - the severity scale and point values used by risk scoring.

No user data is stored here - only expert knowledge.
"""

ANSWER_OPTIONS = [
    {"value": "yes", "label": "Yes"},
    {"value": "no", "label": "No"},
    {"value": "sometimes", "label": "Sometimes"},
    {"value": "not_sure", "label": "Not Sure"},
]
VALID_ANSWERS = {o["value"] for o in ANSWER_OPTIONS}

# ---------------------------------------------------------------------------
# Categories
# ---------------------------------------------------------------------------
CATEGORIES = {
    "social": {
        "name": "Social Media Exposure",
        "short": "Social Media",
        "weight": 0.18,
        "description": "How much of your identity, location and contacts is visible on social platforms.",
    },
    "password": {
        "name": "Password Security",
        "short": "Password Security",
        "weight": 0.25,
        "description": "How well your accounts are protected against credential theft and takeover.",
    },
    "privacy": {
        "name": "Online Privacy",
        "short": "Privacy",
        "weight": 0.15,
        "description": "How much data you leak through cookies, permissions, networks and websites.",
    },
    "activity": {
        "name": "Digital Activity",
        "short": "Digital Activity",
        "weight": 0.20,
        "description": "Day-to-day habits that expose you to phishing, malware and abandoned accounts.",
    },
    "exposure": {
        "name": "Data Exposure",
        "short": "Data Exposure",
        "weight": 0.22,
        "description": "Evidence that your data is already exposed, breached or being targeted.",
    },
}
CATEGORY_ORDER = ["social", "password", "privacy", "activity", "exposure"]

# ---------------------------------------------------------------------------
# Questionnaire  (fact name == question id)
# ---------------------------------------------------------------------------
QUESTIONS = [
    # A. SOCIAL MEDIA EXPOSURE
    {"id": "public_profile", "category": "social", "polarity": "risk", "weight": 4,
     "text": "Do you have public social media profiles?",
     "hint": "Profiles anyone can view without being your friend or follower."},
    {"id": "share_photos", "category": "social", "polarity": "risk", "weight": 3,
     "text": "Do you frequently share personal photographs?",
     "hint": "Selfies, family photos, photos of your home, school or workplace."},
    {"id": "location_sharing", "category": "social", "polarity": "risk", "weight": 5,
     "text": "Do you share your current location?",
     "hint": "Check-ins, location tags, live location or geotagged photos."},
    {"id": "public_contact_info", "category": "social", "polarity": "risk", "weight": 4,
     "text": "Do you publicly share your phone number or email?",
     "hint": "Visible in your bio, posts or profile 'About' section."},
    {"id": "accept_unknown_requests", "category": "social", "polarity": "risk", "weight": 3,
     "text": "Do you accept friend requests from unknown people?",
     "hint": "People you have never met or cannot verify."},

    # B. PASSWORD SECURITY
    {"id": "password_reuse", "category": "password", "polarity": "risk", "weight": 5,
     "text": "Do you reuse passwords across multiple websites?",
     "hint": "Using the same or nearly the same password on more than one account."},
    {"id": "weak_passwords", "category": "password", "polarity": "risk", "weight": 5,
     "text": "Do you use weak or easily guessable passwords?",
     "hint": "Names, birthdays, '123456', 'password' or short simple words."},
    {"id": "two_factor_auth", "category": "password", "polarity": "protective", "weight": 5,
     "text": "Do you enable two-factor authentication?",
     "hint": "A second step such as an authenticator app or SMS code when logging in."},
    {"id": "update_passwords", "category": "password", "polarity": "protective", "weight": 2,
     "text": "Do you regularly update important passwords?",
     "hint": "Email, banking and primary social accounts in particular."},
    {"id": "password_manager", "category": "password", "polarity": "protective", "weight": 3,
     "text": "Do you use a password manager?",
     "hint": "e.g. Bitwarden, 1Password, or your browser's built-in manager."},

    # C. ONLINE PRIVACY
    {"id": "accept_cookies", "category": "privacy", "polarity": "risk", "weight": 2,
     "text": "Do you accept website cookies without checking preferences?",
     "hint": "Clicking 'Accept all' on cookie banners by default."},
    {"id": "review_permissions", "category": "privacy", "polarity": "protective", "weight": 3,
     "text": "Do you regularly review application permissions?",
     "hint": "Camera, microphone, contacts and location access granted to apps."},
    {"id": "public_wifi", "category": "privacy", "polarity": "risk", "weight": 4,
     "text": "Do you use public Wi-Fi without protection?",
     "hint": "Cafe, airport or hotel Wi-Fi without a VPN."},
    {"id": "share_info_unknown_sites", "category": "privacy", "polarity": "risk", "weight": 4,
     "text": "Do you share personal information on unknown websites?",
     "hint": "Entering your name, phone, address or ID details on unfamiliar sites."},
    {"id": "check_privacy_policies", "category": "privacy", "polarity": "protective", "weight": 1,
     "text": "Do you check website privacy policies?",
     "hint": "Looking at how a service collects and shares your data before signing up."},

    # D. DIGITAL ACTIVITY
    {"id": "click_unknown_links", "category": "activity", "polarity": "risk", "weight": 5,
     "text": "Do you frequently click unknown links?",
     "hint": "Links in unexpected emails, SMS, DMs or pop-ups."},
    {"id": "untrusted_downloads", "category": "activity", "polarity": "risk", "weight": 5,
     "text": "Do you download files from untrusted sources?",
     "hint": "Cracked software, unofficial app stores, unknown attachments."},
    {"id": "outdated_apps", "category": "activity", "polarity": "risk", "weight": 3,
     "text": "Do you use outdated applications?",
     "hint": "Postponing OS, browser or app updates for long periods."},
    {"id": "old_accounts_active", "category": "activity", "polarity": "risk", "weight": 3,
     "text": "Do you leave old accounts active?",
     "hint": "Accounts on services you no longer use but never deleted."},
    {"id": "post_sensitive_info", "category": "activity", "polarity": "risk", "weight": 4,
     "text": "Do you post sensitive personal information online?",
     "hint": "Date of birth, address, ID photos, travel plans, school or employer details."},

    # E. DATA EXPOSURE
    {"id": "suspicious_login_alerts", "category": "exposure", "polarity": "risk", "weight": 5,
     "text": "Have you ever received suspicious login alerts?",
     "hint": "Notifications of sign-ins from devices or places you don't recognise."},
    {"id": "data_breach", "category": "exposure", "polarity": "risk", "weight": 5,
     "text": "Have you experienced an account data breach?",
     "hint": "A service you use notified you, or a breach-check site listed your email."},
    {"id": "same_email_everywhere", "category": "exposure", "polarity": "risk", "weight": 2,
     "text": "Do you use the same email for all online accounts?",
     "hint": "One address used for banking, shopping, social and newsletters."},
    {"id": "publicly_searchable", "category": "exposure", "polarity": "risk", "weight": 3,
     "text": "Is your personal information publicly searchable?",
     "hint": "Searching your name shows your phone, address, photos or workplace."},
    {"id": "monitor_account_activity", "category": "exposure", "polarity": "protective", "weight": 3,
     "text": "Do you regularly check for suspicious account activity?",
     "hint": "Reviewing login history, active sessions and connected apps."},
]
QUESTION_MAP = {q["id"]: q for q in QUESTIONS}

# Exposure contribution (0..1) of each answer, by polarity.
# "Not Sure" is treated as moderately risky: not knowing whether you are
# protected usually means you are not.
EXPOSURE_VALUES = {
    "risk":       {"yes": 1.0, "sometimes": 0.6, "not_sure": 0.5, "no": 0.0},
    "protective": {"yes": 0.0, "sometimes": 0.5, "not_sure": 0.7, "no": 1.0},
}

# ---------------------------------------------------------------------------
# Severity scale
# ---------------------------------------------------------------------------
SEVERITY_POINTS = {"Low": 3, "Medium": 6, "High": 10, "Critical": 15}
SEVERITY_RANK = {"Low": 1, "Medium": 2, "High": 3, "Critical": 4}

# ---------------------------------------------------------------------------
# Production rules
# ---------------------------------------------------------------------------
# Condition format: (fact, operator, value)
#   operator "in"     -> fact value must be one of the listed values
#   operator "eq"     -> fact value must equal value
#   operator "is"     -> derived boolean fact must be True (asserted earlier)
# Derived facts (asserted by rules) are prefixed with "d_" for readability.
YES = ["yes"]
YES_SOMETIMES = ["yes", "sometimes"]
RISKY_UNSURE = ["yes", "sometimes", "not_sure"]
NOT_PROTECTED = ["no", "not_sure"]
NOT_PROTECTED_FULLY = ["no", "not_sure", "sometimes"]

RULES = [
    # ---------------- Social media ----------------
    {"id": "R01", "name": "Location Privacy Risk", "category": "social", "severity": "High",
     "conditions": [("public_profile", "in", YES_SOMETIMES), ("location_sharing", "in", YES_SOMETIMES)],
     "asserts": ["d_location_exposed"],
     "explanation": "Your profile is publicly visible and you share your location, so strangers can see where you are or where you regularly go.",
     "recommendations": ["disable_location", "private_profile"]},
    {"id": "R02", "name": "Personal Information Exposure", "category": "social", "severity": "Medium",
     "conditions": [("public_contact_info", "in", YES_SOMETIMES)],
     "asserts": ["d_contact_exposed"],
     "explanation": "Your phone number or email is publicly visible, which enables spam, SIM-swap attempts and targeted phishing.",
     "recommendations": ["hide_contact"]},
    {"id": "R03", "name": "Social Engineering Risk", "category": "social", "severity": "Medium",
     "conditions": [("accept_unknown_requests", "in", YES_SOMETIMES)],
     "asserts": ["d_social_engineering"],
     "explanation": "Accepting requests from unknown people gives fake or malicious accounts access to your friends-only content and trust network.",
     "recommendations": ["verify_requests"]},
    {"id": "R04", "name": "Visual Identity Exposure", "category": "social", "severity": "Medium",
     "conditions": [("public_profile", "in", YES_SOMETIMES), ("share_photos", "in", YES_SOMETIMES)],
     "asserts": ["d_identity_data_exposed"],
     "explanation": "Frequently sharing personal photos on a public profile exposes your face, surroundings and routines to anyone, including impersonators.",
     "recommendations": ["private_profile", "photo_hygiene"]},
    {"id": "R05", "name": "Real-World Tracking Risk", "category": "social", "severity": "High",
     "conditions": [("d_location_exposed", "is", True), ("share_photos", "in", YES)],
     "asserts": [],
     "explanation": "Inferred from Location Privacy Risk: public location data combined with frequent photos makes it possible to track your physical movements and home.",
     "recommendations": ["disable_location", "photo_hygiene"]},

    # ---------------- Password security ----------------
    {"id": "R06", "name": "Password Security Risk", "category": "password", "severity": "High",
     "conditions": [("password_reuse", "in", YES_SOMETIMES)],
     "asserts": ["d_credential_weakness"],
     "explanation": "Reusing passwords means a leak from any one website can unlock your other accounts.",
     "recommendations": ["unique_passwords", "password_manager"]},
    {"id": "R07", "name": "Weak Password Risk", "category": "password", "severity": "High",
     "conditions": [("weak_passwords", "in", RISKY_UNSURE)],
     "asserts": ["d_credential_weakness"],
     "explanation": "Weak or guessable passwords can be cracked in seconds by automated guessing tools.",
     "recommendations": ["strong_passwords", "password_manager"]},
    {"id": "R08", "name": "Account Compromise Risk", "category": "password", "severity": "Critical",
     "conditions": [("two_factor_auth", "in", NOT_PROTECTED), ("password_reuse", "in", YES_SOMETIMES)],
     "asserts": ["d_account_takeover_risk"],
     "explanation": "You reuse passwords and do not use two-factor authentication, so a single leaked password is enough for an attacker to take over your accounts.",
     "recommendations": ["enable_2fa", "unique_passwords"]},
    {"id": "R09", "name": "Missing Account Protection", "category": "password", "severity": "Medium",
     "conditions": [("two_factor_auth", "in", NOT_PROTECTED_FULLY)],
     "asserts": ["d_weak_account_protection"],
     "explanation": "Without two-factor authentication on all important accounts, your password is the only barrier protecting them.",
     "recommendations": ["enable_2fa"]},
    {"id": "R10", "name": "Credential Management Gap", "category": "password", "severity": "Medium",
     "conditions": [("password_manager", "in", NOT_PROTECTED), ("d_credential_weakness", "is", True)],
     "asserts": [],
     "explanation": "Inferred from your password habits: without a password manager, it is very hard to maintain unique, strong passwords, which explains the weaknesses detected.",
     "recommendations": ["password_manager"]},
    {"id": "R11", "name": "Stale Credential Risk", "category": "password", "severity": "Medium",
     "conditions": [("update_passwords", "in", NOT_PROTECTED), ("d_credential_weakness", "is", True)],
     "asserts": [],
     "explanation": "Inferred: weak or reused passwords that are never updated remain usable by attackers indefinitely after a leak.",
     "recommendations": ["rotate_passwords"]},

    # ---------------- Online privacy ----------------
    {"id": "R12", "name": "Tracking & Profiling Risk", "category": "privacy", "severity": "Low",
     "conditions": [("accept_cookies", "in", YES_SOMETIMES)],
     "asserts": ["d_tracking_exposure"],
     "explanation": "Accepting all cookies allows advertisers and data brokers to track your browsing across websites and build a profile of you.",
     "recommendations": ["cookie_control"]},
    {"id": "R13", "name": "App Permission Risk", "category": "privacy", "severity": "Medium",
     "conditions": [("review_permissions", "in", NOT_PROTECTED)],
     "asserts": [],
     "explanation": "Apps you never review may still access your camera, microphone, contacts or location in the background.",
     "recommendations": ["review_permissions"]},
    {"id": "R14", "name": "Unsecured Network Risk", "category": "privacy", "severity": "Medium",
     "conditions": [("public_wifi", "in", YES_SOMETIMES)],
     "asserts": ["d_network_exposure"],
     "explanation": "Unprotected public Wi-Fi can be monitored or spoofed, exposing the sites you visit and the data you send.",
     "recommendations": ["use_vpn"]},
    {"id": "R15", "name": "Data Harvesting Risk", "category": "privacy", "severity": "High",
     "conditions": [("share_info_unknown_sites", "in", YES_SOMETIMES)],
     "asserts": ["d_pii_leak"],
     "explanation": "Personal information entered on unknown websites may be sold, leaked or used for fraud.",
     "recommendations": ["trusted_sites_only"]},
    {"id": "R16", "name": "Uninformed Consent Risk", "category": "privacy", "severity": "Low",
     "conditions": [("check_privacy_policies", "in", NOT_PROTECTED), ("share_info_unknown_sites", "in", YES_SOMETIMES)],
     "asserts": [],
     "explanation": "You share data on unfamiliar sites without checking how they use it, so you may have agreed to data selling or sharing.",
     "recommendations": ["read_policies"]},

    # ---------------- Digital activity ----------------
    {"id": "R17", "name": "Phishing Risk", "category": "activity", "severity": "High",
     "conditions": [("click_unknown_links", "in", YES)],
     "asserts": ["d_phishing_exposure"],
     "explanation": "Frequently clicking unknown links is the most common way attackers steal passwords and install malware.",
     "recommendations": ["verify_links"]},
    {"id": "R18", "name": "Occasional Phishing Exposure", "category": "activity", "severity": "Medium",
     "conditions": [("click_unknown_links", "in", ["sometimes", "not_sure"])],
     "asserts": ["d_phishing_exposure"],
     "explanation": "Occasionally opening unknown links still gives phishing attempts a regular chance to succeed.",
     "recommendations": ["verify_links"]},
    {"id": "R19", "name": "Malware Risk", "category": "activity", "severity": "High",
     "conditions": [("untrusted_downloads", "in", YES_SOMETIMES)],
     "asserts": ["d_malware_exposure"],
     "explanation": "Files from untrusted sources frequently contain spyware, keyloggers or ransomware.",
     "recommendations": ["trusted_downloads", "antivirus"]},
    {"id": "R20", "name": "Network Security Risk", "category": "activity", "severity": "High",
     "conditions": [("d_network_exposure", "is", True), ("untrusted_downloads", "in", YES_SOMETIMES)],
     "asserts": [],
     "explanation": "Inferred: downloading untrusted files over unprotected public networks allows attackers to tamper with downloads in transit.",
     "recommendations": ["use_vpn", "trusted_downloads"]},
    {"id": "R21", "name": "Vulnerable Software Risk", "category": "activity", "severity": "Medium",
     "conditions": [("outdated_apps", "in", RISKY_UNSURE)],
     "asserts": ["d_vulnerable_software"],
     "explanation": "Outdated apps contain publicly known security holes that attackers actively exploit.",
     "recommendations": ["update_software"]},
    {"id": "R22", "name": "Device Compromise Risk", "category": "activity", "severity": "Critical",
     "conditions": [("d_malware_exposure", "is", True), ("d_vulnerable_software", "is", True)],
     "asserts": [],
     "explanation": "Inferred: untrusted downloads running on unpatched software create a high probability of your device being fully compromised.",
     "recommendations": ["antivirus", "update_software"]},
    {"id": "R23", "name": "Unmanaged Digital Identity Risk", "category": "activity", "severity": "Medium",
     "conditions": [("old_accounts_active", "in", RISKY_UNSURE)],
     "asserts": ["d_dormant_accounts"],
     "explanation": "Old, forgotten accounts still hold your data and are rarely monitored, making them easy targets.",
     "recommendations": ["delete_old_accounts"]},
    {"id": "R24", "name": "Sensitive Data Exposure", "category": "activity", "severity": "High",
     "conditions": [("post_sensitive_info", "in", YES_SOMETIMES)],
     "asserts": ["d_pii_leak"],
     "explanation": "Posting sensitive details such as your date of birth, address or ID gives attackers the answers to security questions and identity checks.",
     "recommendations": ["remove_sensitive_posts"]},

    # ---------------- Data exposure ----------------
    {"id": "R25", "name": "Possible Account Compromise", "category": "exposure", "severity": "Critical",
     "conditions": [("suspicious_login_alerts", "in", YES)],
     "asserts": ["d_active_threat"],
     "explanation": "Suspicious login alerts indicate someone may already have tried, or succeeded, to access your account.",
     "recommendations": ["secure_account_now"]},
    {"id": "R26", "name": "Breached Data Risk", "category": "exposure", "severity": "High",
     "conditions": [("data_breach", "in", YES)],
     "asserts": ["d_breach_exposure"],
     "explanation": "Your data has appeared in a breach, so your email and possibly old passwords are circulating among attackers.",
     "recommendations": ["breach_response"]},
    {"id": "R27", "name": "Single Point of Failure Identity", "category": "exposure", "severity": "Low",
     "conditions": [("same_email_everywhere", "in", YES)],
     "asserts": [],
     "explanation": "Using one email everywhere links all your accounts together; compromising that inbox compromises everything.",
     "recommendations": ["separate_emails"]},
    {"id": "R28", "name": "Searchable Identity Risk", "category": "exposure", "severity": "Medium",
     "conditions": [("publicly_searchable", "in", RISKY_UNSURE)],
     "asserts": ["d_identity_data_exposed"],
     "explanation": "Your personal information can be found through search engines or people-search sites.",
     "recommendations": ["reduce_searchability"]},
    {"id": "R29", "name": "Unmonitored Account Risk", "category": "exposure", "severity": "Medium",
     "conditions": [("monitor_account_activity", "in", NOT_PROTECTED)],
     "asserts": [],
     "explanation": "Without checking account activity you may not notice an intrusion until damage is done.",
     "recommendations": ["monitor_accounts"]},

    # ---------------- Composite (chained) rules ----------------
    {"id": "R30", "name": "Credential Stuffing Risk", "category": "password", "severity": "Critical",
     "conditions": [("d_breach_exposure", "is", True), ("d_credential_weakness", "is", True)],
     "asserts": [],
     "explanation": "Inferred: breached credentials combined with weak or reused passwords allow attackers to log in to your other accounts automatically.",
     "recommendations": ["breach_response", "unique_passwords"]},
    {"id": "R31", "name": "Active Account Takeover", "category": "exposure", "severity": "Critical",
     "conditions": [("d_active_threat", "is", True), ("d_weak_account_protection", "is", True)],
     "asserts": [],
     "explanation": "Inferred: suspicious login activity on accounts without full two-factor protection is a strong sign of an ongoing takeover attempt.",
     "recommendations": ["secure_account_now", "enable_2fa"]},
    {"id": "R32", "name": "Targeted Social Engineering", "category": "social", "severity": "High",
     "conditions": [("d_phishing_exposure", "is", True), ("d_social_engineering", "is", True)],
     "asserts": [],
     "explanation": "Inferred: you accept unknown contacts and open unknown links, the exact combination scammers use for targeted attacks.",
     "recommendations": ["verify_requests", "verify_links"]},
    {"id": "R33", "name": "Identity Theft Risk", "category": "exposure", "severity": "Critical",
     "conditions": [("d_identity_data_exposed", "is", True), ("d_contact_exposed", "is", True), ("d_pii_leak", "is", True)],
     "asserts": [],
     "explanation": "Inferred: your photos or searchable profile, contact details and sensitive personal data are all exposed, which is enough for an attacker to impersonate you.",
     "recommendations": ["reduce_searchability", "remove_sensitive_posts", "hide_contact"]},
    {"id": "R34", "name": "Forgotten Account Exploitation", "category": "exposure", "severity": "High",
     "conditions": [("d_dormant_accounts", "is", True), ("d_breach_exposure", "is", True)],
     "asserts": [],
     "explanation": "Inferred: dormant accounts are often the ones exposed in breaches and nobody is watching them for misuse.",
     "recommendations": ["delete_old_accounts", "breach_response"]},
]
RULE_MAP = {r["id"]: r for r in RULES}
