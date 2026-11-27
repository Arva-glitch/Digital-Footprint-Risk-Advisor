"""
Recommendation engine.

Each fired rule references recommendation keys. The engine collects the keys
from all fired rules, de-duplicates them, assigns each recommendation the
priority of the most severe rule that requested it, and returns them ordered
by priority. Every recommendation lists the rules that triggered it, so the
user can see *why* it was suggested.
"""
from .knowledge_base import SEVERITY_RANK

RECOMMENDATIONS = {
    "disable_location": ("Disable public location sharing",
        "Disable public location sharing on social media platforms.",
        ["Turn off location tags and check-ins on posts.",
         "Strip location (EXIF) data from photos before sharing.",
         "Post about places after you have left them."]),
    "private_profile": ("Make your profiles private",
        "Set your social media profiles to private and limit who can see your posts.",
        ["Review privacy settings on each platform.",
         "Restrict old posts to friends only.",
         "Hide your friends/followers list."]),
    "hide_contact": ("Hide your phone number and email",
        "Remove your phone number and email from public profiles and bios.",
        ["Set contact info visibility to 'Only me'.",
         "Use a separate contact email for public listings."]),
    "verify_requests": ("Verify unknown contacts",
        "Only accept friend or follow requests from people you know and can verify.",
        ["Check mutual connections and account age.",
         "Remove existing contacts you don't recognise."]),
    "photo_hygiene": ("Share photos more carefully",
        "Avoid photos that reveal your home, school, workplace, routines or documents.",
        ["Check backgrounds for addresses, badges or number plates.",
         "Share personal photos with a close-friends list instead of publicly."]),
    "unique_passwords": ("Use unique passwords",
        "Use unique and strong passwords for every account.",
        ["Start with email, banking and primary social accounts.",
         "Never reuse your email password anywhere else."]),
    "strong_passwords": ("Strengthen your passwords",
        "Replace weak passwords with long passphrases of at least 12-16 characters.",
        ["Avoid names, birthdays and common words.",
         "Use a random multi-word passphrase or a generated password."]),
    "password_manager": ("Adopt a password manager",
        "Use a reputable password manager to generate and store unique passwords.",
        ["Install a trusted manager from its official website or app store.",
         "Protect the manager with a strong master passphrase and 2FA."]),
    "enable_2fa": ("Enable two-factor authentication",
        "Enable two-factor authentication on important accounts.",
        ["Prefer an authenticator app over SMS where possible.",
         "Store backup codes somewhere safe and offline."]),
    "rotate_passwords": ("Update important passwords",
        "Change passwords for critical accounts, especially any that were reused or exposed.",
        ["Prioritise email and financial accounts.",
         "Change a password immediately after any breach notice."]),
    "cookie_control": ("Control cookies and tracking",
        "Reject non-essential cookies and use privacy-focused browser settings.",
        ["Choose 'Reject all' or customise cookie banners.",
         "Enable tracking protection or use a privacy extension."]),
    "review_permissions": ("Review app permissions",
        "Regularly review and revoke unnecessary app permissions.",
        ["Check camera, microphone, contacts and location access monthly.",
         "Uninstall apps you no longer use."]),
    "use_vpn": ("Protect yourself on public Wi-Fi",
        "Use a trusted VPN or mobile data on public Wi-Fi and avoid sensitive logins there.",
        ["Turn off auto-connect to open networks.",
         "Only visit HTTPS sites on public networks."]),
    "trusted_sites_only": ("Share personal data only with trusted sites",
        "Do not enter personal information on unfamiliar websites.",
        ["Check the domain name carefully before entering data.",
         "Share the minimum information required."]),
    "read_policies": ("Check privacy policies",
        "Skim privacy policies for data selling and sharing before signing up to new services.",
        ["Look for sections on 'third parties' and 'data sale'.",
         "Prefer services that let you delete your data."]),
    "verify_links": ("Verify links before clicking",
        "Verify URLs before clicking links and avoid suspicious attachments.",
        ["Hover over or long-press links to see the real destination.",
         "Go to websites directly instead of via message links.",
         "Be suspicious of urgency, prizes and threats."]),
    "trusted_downloads": ("Download only from trusted sources",
        "Download software and files only from official stores and vendor websites.",
        ["Avoid cracked or pirated software.",
         "Scan attachments before opening them."]),
    "antivirus": ("Run security protection",
        "Keep built-in security protection enabled and run a full device scan.",
        ["Enable real-time protection (e.g. Windows Security).",
         "Run a full scan if you have downloaded untrusted files."]),
    "update_software": ("Keep software updated",
        "Install operating system, browser and app updates promptly.",
        ["Enable automatic updates.",
         "Remove software that no longer receives updates."]),
    "delete_old_accounts": ("Close old accounts",
        "Delete or deactivate accounts you no longer use.",
        ["List old accounts by searching your email for 'welcome' messages.",
         "Download any data you need, then request deletion."]),
    "remove_sensitive_posts": ("Remove sensitive information",
        "Remove posts containing your date of birth, address, ID documents or travel plans.",
        ["Review your old posts and bios.",
         "Never post photos of ID cards, tickets or boarding passes."]),
    "secure_account_now": ("Secure your account immediately",
        "Secure your account immediately, change its password from the official website, and review active sessions.",
        ["Navigate to the official site yourself - don't use links from alert emails.",
         "Sign out of all other sessions and remove unknown devices.",
         "Check recovery email/phone and forwarding rules for changes."]),
    "breach_response": ("Respond to the data breach",
        "Change the password of the breached account and every account that shared it.",
        ["Check your email on a reputable breach-notification service.",
         "Watch for phishing that references the breach."]),
    "separate_emails": ("Separate your email addresses",
        "Use separate email addresses (or aliases) for important accounts and for sign-ups.",
        ["Keep one private address for banking and recovery.",
         "Use aliases for shopping and newsletters."]),
    "reduce_searchability": ("Reduce your searchable footprint",
        "Search your own name and remove or request removal of exposed personal information.",
        ["Request removal from people-search sites.",
         "Use search engines' personal-information removal tools."]),
    "monitor_accounts": ("Monitor account activity",
        "Regularly check login history, active sessions and connected apps on key accounts.",
        ["Enable login alerts.",
         "Review connected third-party apps every few months."]),
}

GENERAL_RECOMMENDATION = {
    "key": "maintain_hygiene",
    "title": "Maintain your good security habits",
    "text": "No significant risks were detected. Keep reviewing your privacy settings and repeat this assessment periodically.",
    "steps": ["Re-run this assessment every few months.", "Keep 2FA and updates enabled."],
    "priority": "Low",
    "triggered_by": [],
}


def generate(fired_rules: list) -> list:
    collected = {}
    for rule in fired_rules:
        for key in rule["recommendations"]:
            title, text, steps = RECOMMENDATIONS[key]
            rec = collected.setdefault(key, {
                "key": key, "title": title, "text": text, "steps": steps,
                "priority": rule["severity"], "triggered_by": [],
            })
            rec["triggered_by"].append(rule["rule_id"])
            if SEVERITY_RANK[rule["severity"]] > SEVERITY_RANK[rec["priority"]]:
                rec["priority"] = rule["severity"]
    recs = sorted(collected.values(),
                  key=lambda r: (-SEVERITY_RANK[r["priority"]], -len(r["triggered_by"]), r["title"]))
    return recs or [dict(GENERAL_RECOMMENDATION)]
