"""PDF risk report generator (ReportLab)."""
from datetime import datetime, timezone
from io import BytesIO

from reportlab.graphics.shapes import Drawing, Rect, String
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (KeepTogether, Paragraph, SimpleDocTemplate,
                                Spacer, Table, TableStyle)

PROJECT = "Personal Digital Footprint Risk Advisor"
TAGLINE = "Understand Your Digital Presence. Protect Your Online Identity."

NAVY = colors.HexColor("#0b1026")
VIOLET = colors.HexColor("#7c3aed")
CYAN = colors.HexColor("#06b6d4")
LIGHT = colors.HexColor("#f1f5f9")
SEVERITY_COLORS = {"Low": colors.HexColor("#22c55e"), "Medium": colors.HexColor("#eab308"),
                   "High": colors.HexColor("#f97316"), "Critical": colors.HexColor("#ef4444")}


def level_color(score):
    if score <= 20: return colors.HexColor("#22c55e")
    if score <= 40: return colors.HexColor("#84cc16")
    if score <= 60: return colors.HexColor("#eab308")
    if score <= 80: return colors.HexColor("#f97316")
    return colors.HexColor("#ef4444")


def _local(iso):
    dt = datetime.fromisoformat(iso.rstrip("Z")).replace(tzinfo=timezone.utc).astimezone()
    return dt.strftime("%d %B %Y, %I:%M %p")


def _bar(score, width=62 * mm, height=4 * mm):
    d = Drawing(width, height)
    d.add(Rect(0, 0, width, height, fillColor=LIGHT, strokeColor=None))
    d.add(Rect(0, 0, width * score / 100.0, height, fillColor=level_color(score), strokeColor=None))
    return d


def _summary_text(data):
    sc = data["severity_counts"]
    n = len(data["triggered_rules"])
    worst = data["categories"] and max(data["categories"], key=lambda c: c["score"])
    if n == 0:
        return ("No risk rules were triggered by your answers. Your digital footprint shows strong "
                "privacy and security habits. Keep them up and re-assess periodically.")
    text = (f"Your overall Digital Footprint Risk Score is <b>{data['score']}/100</b> "
            f"(<b>{data['level']}</b>). The expert system fired <b>{n}</b> rule(s) over "
            f"{data['cycles']} inference cycle(s): {sc['Critical']} critical, {sc['High']} high, "
            f"{sc['Medium']} medium and {sc['Low']} low severity. Your most exposed area is "
            f"<b>{worst['name']}</b> ({worst['score']}/100). ")
    if sc["Critical"]:
        text += "Critical findings need immediate attention - start with the top recommendations below. "
    if data.get("comparison"):
        d = data["comparison"]["delta"]
        text += (f"Compared with your previous assessment ({data['comparison']['previous_score']}/100), "
                 f"your risk has {'decreased' if d < 0 else 'increased' if d > 0 else 'not changed'}"
                 f"{f' by {abs(d)} points' if d else ''}.")
    return text


def build_report(data: dict) -> BytesIO:
    buf = BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=A4, leftMargin=18 * mm, rightMargin=18 * mm,
                            topMargin=16 * mm, bottomMargin=16 * mm,
                            title=f"{PROJECT} - Report #{data['id']}", author=PROJECT)
    ss = getSampleStyleSheet()
    h1 = ParagraphStyle("h1", parent=ss["Title"], textColor=NAVY, fontSize=20, spaceAfter=2)
    tag = ParagraphStyle("tag", parent=ss["Normal"], alignment=TA_CENTER, textColor=VIOLET, fontSize=9.5)
    h2 = ParagraphStyle("h2", parent=ss["Heading2"], textColor=VIOLET, fontSize=13, spaceBefore=10, spaceAfter=6)
    body = ParagraphStyle("body", parent=ss["Normal"], fontSize=9.5, leading=13)
    small = ParagraphStyle("small", parent=body, fontSize=8.5, leading=11, textColor=colors.HexColor("#475569"))
    cell = ParagraphStyle("cell", parent=body, fontSize=8.5, leading=11)

    story = [Paragraph(PROJECT, h1), Paragraph(TAGLINE, tag), Spacer(1, 8)]

    meta = Table([
        ["User", data["user"]["name"], "Assessment ID", f"#{data['id']}"],
        ["Email", data["user"]["email"], "Date", _local(data["created_at"])],
    ], colWidths=[22 * mm, 62 * mm, 28 * mm, 62 * mm])
    meta.setStyle(TableStyle([
        ("FONTSIZE", (0, 0), (-1, -1), 9), ("TEXTCOLOR", (0, 0), (0, -1), colors.grey),
        ("TEXTCOLOR", (2, 0), (2, -1), colors.grey), ("BOTTOMPADDING", (0, 0), (-1, -1), 4)]))
    story += [meta, Spacer(1, 8)]

    score_tbl = Table([[
        Paragraph(f"<font size=34 color='{level_color(data['score']).hexval()}'><b>{data['score']}</b></font>"
                  f"<font size=12 color='#64748b'> / 100</font>", body),
        Paragraph(f"<font size=15><b>{data['level']}</b></font><br/>"
                  f"<font size=9 color='#64748b'>Behavioural exposure {data['breakdown']['behavioural_exposure']} | "
                  f"Rule pressure {data['breakdown']['rule_pressure']} | "
                  f"Rule points {data['breakdown']['total_rule_points']}"
                  f"{' | Critical override applied' if data['breakdown']['critical_override'] else ''}</font>", body),
    ]], colWidths=[48 * mm, 126 * mm], rowHeights=[26 * mm])
    score_tbl.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), LIGHT), ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 10), ("LINEBEFORE", (0, 0), (0, -1), 4, level_color(data["score"]))]))
    story += [score_tbl]

    # Category analysis
    story.append(Paragraph("Category-wise Analysis", h2))
    rows = [["Category", "Score", "Level", "Rules", ""]]
    for c in data["categories"]:
        rows.append([c["name"], str(c["score"]), c["level"], str(c["rules_fired"]), _bar(c["score"])])
    t = Table(rows, colWidths=[46 * mm, 15 * mm, 30 * mm, 13 * mm, 70 * mm])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), NAVY), ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTSIZE", (0, 0), (-1, -1), 9), ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, LIGHT]),
        ("TOPPADDING", (0, 0), (-1, -1), 5), ("BOTTOMPADDING", (0, 0), (-1, -1), 5)]))
    story.append(t)

    # Vulnerabilities
    story.append(Paragraph("Detected Vulnerabilities", h2))
    if not data["triggered_rules"]:
        story.append(Paragraph("No vulnerabilities detected.", body))
    for r in data["triggered_rules"]:
        sev = SEVERITY_COLORS[r["severity"]]
        block = Table([[
            Paragraph(f"<b>{r['name']}</b> <font color='{sev.hexval()}'>[{r['severity']}]</font>", body),
        ], [Paragraph(r["explanation"], small)]], colWidths=[174 * mm])
        block.setStyle(TableStyle([("LINEBEFORE", (0, 0), (0, -1), 3, sev),
                                   ("LEFTPADDING", (0, 0), (-1, -1), 8),
                                   ("TOPPADDING", (0, 0), (-1, -1), 2), ("BOTTOMPADDING", (0, 0), (-1, -1), 2)]))
        story += [KeepTogether([block, Spacer(1, 4)])]

    # Triggered rules
    story.append(Paragraph("Triggered Expert System Rules", h2))
    if data["triggered_rules"]:
        rows = [["Rule", "Cycle", "IF (matched facts)", "THEN"]]
        for r in data["triggered_rules"]:
            rows.append([r["rule_id"], str(r["cycle"]),
                         Paragraph(" AND ".join(r["matched_conditions"]), cell),
                         Paragraph(f"{r['name']} ({r['severity']})", cell)])
        t = Table(rows, colWidths=[14 * mm, 13 * mm, 92 * mm, 55 * mm], repeatRows=1)
        t.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), NAVY), ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTSIZE", (0, 0), (-1, -1), 8.5), ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, LIGHT])]))
        story.append(t)
        if data["derived_facts"]:
            story.append(Spacer(1, 4))
            story.append(Paragraph("<b>Derived facts (forward chaining):</b> " + ", ".join(data["derived_facts"]), small))
    else:
        story.append(Paragraph("No rules fired.", body))

    # Recommendations
    story.append(Paragraph("Personalized Recommendations", h2))
    for rec in data["recommendations"]:
        sev = SEVERITY_COLORS.get(rec["priority"], CYAN)
        steps = "".join(f"<br/>&nbsp;&nbsp;- {s}" for s in rec["steps"])
        by = f" <font color='#94a3b8'>(from {', '.join(rec['triggered_by'])})</font>" if rec["triggered_by"] else ""
        story.append(KeepTogether([Paragraph(
            f"<b>{rec['rank']}. {rec['title']}</b> <font color='{sev.hexval()}'>[{rec['priority']} priority]</font>{by}"
            f"<br/>{rec['text']}<font size=8.5 color='#475569'>{steps}</font>", body), Spacer(1, 5)]))

    story.append(Paragraph("Final Security Summary", h2))
    story.append(Paragraph(_summary_text(data), body))
    story.append(Spacer(1, 10))
    story.append(Paragraph("Generated by the rule-based expert system. This report is based solely on your "
                           "self-reported answers and is for educational guidance; it is not a professional "
                           "security audit.", small))

    def footer(canvas, _doc):
        canvas.saveState()
        canvas.setFont("Helvetica", 7.5)
        canvas.setFillColor(colors.grey)
        canvas.drawString(18 * mm, 9 * mm, f"{PROJECT} - Confidential report for {data['user']['name']}")
        canvas.drawRightString(A4[0] - 18 * mm, 9 * mm, f"Page {_doc.page}")
        canvas.restoreState()

    doc.build(story, onFirstPage=footer, onLaterPages=footer)
    buf.seek(0)
    return buf
