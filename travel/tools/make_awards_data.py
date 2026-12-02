"""Build the awards page's data.js from its seven csv files (see README.md).

The csv columns, checks and publish rules are defined in
australia/awards/DATA-SCHEMA.md (sections 2, 5 and 6). Every check runs first;
any ERROR stops the run before data.js is written. Only awards that pass the
publish rules go into data.js, so research rows (PARTIAL, wholesale ...) stay
in the csv files. data.js is a plain <script> so the page works from file://.
"""
import argparse
import csv
import datetime
import json
import math
import os
import re
import sys
import urllib.parse

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from list_data import read_csv

FILES = ["competitions", "businesses", "locations", "awards", "award_attributions", "sources", "award_sources"]

REQUIRED = {
    "competitions": ["competition_id", "official_name", "short_name_zh", "short_name_en", "organiser",
                     "competition_type", "award_system", "entrant_scope", "region_scope", "website_url"],
    "businesses": ["business_id", "official_name", "business_type", "scope"],
    "locations": ["location_id", "business_id", "location_name", "street_address", "suburb", "city", "state_code",
                  "postcode", "latitude", "longitude", "location_role", "location_type", "operating_status",
                  "location_source_url", "location_verified_at"],
    "awards": ["award_id", "competition_id", "award_year", "class_code", "category", "category_group",
               "official_award_title", "award_level", "recipient_type", "recipient_name", "verification_status"],
    "award_attributions": ["attribution_id", "award_id", "business_id", "relationship_type", "attribution_status"],
    "sources": ["source_id", "source_title", "source_url", "publisher", "source_type", "is_official", "verified_at"],
    "award_sources": ["award_id", "source_id", "stance", "evidence_note"],
}

STATES = ["NSW", "VIC", "QLD", "SA", "WA", "TAS", "ACT", "NT"]
STATUSES = ["VERIFIED", "PARTIAL", "DISPUTED", "REJECTED"]
ENUMS = {
    ("competitions", "competition_type"): ["bakery", "coffee"],
    ("competitions", "award_system"): ["medal_by_score", "placing", "ranking"],
    ("competitions", "entrant_scope"): ["business", "individual", "mixed"],
    ("businesses", "business_type"): ["bakery", "cafe", "roaster"],
    # national_supermarket: Woolworths, Coles - kept as research, never published (D12, 2026-11-03)
    ("businesses", "scope"): ["retail", "wholesale", "manufacturer", "supermarket", "national_supermarket",
                              "chain_franchise", "other"],
    ("locations", "state_code"): STATES,
    ("locations", "location_role"): ["shop", "bakehouse", "hq"],
    ("locations", "location_type"): ["standalone", "supermarket_counter", "factory_shop", "in_supermarket"],
    ("locations", "operating_status"): ["open", "temporarily_closed", "closed", "moved", "unknown"],
    ("awards", "category_group"): ["bread", "sourdough", "viennoiserie", "pastry_pie", "tart_choux", "cake",
                                   "biscuit", "gluten_free", "coffee_espresso", "coffee_milk", "coffee_filter",
                                   "coffee_other", "overall"],
    ("awards", "award_level"): ["champion", "medal", "placing", "ranking"],
    ("awards", "medal_type"): ["gold", "silver", "bronze"],
    ("awards", "recipient_type"): ["business", "location", "individual_for_business", "individual"],
    ("awards", "verification_status"): STATUSES,
    ("award_attributions", "relationship_type"): ["entrant", "entrant_location", "staff_entry",
                                                  "employee_individual"],
    ("award_attributions", "attribution_status"): STATUSES,
    ("sources", "source_type"): ["official_results", "official_pdf", "official_page", "media", "business_site",
                                 "map"],
    # interim: a trade report quoting the organiser, accepted until the official results are out
    # (Golden Bean 2026: BeanScene; user chose A, 2026-12-02). Shown on the card as a media report.
    ("sources", "is_official"): ["yes", "no", "interim"],
    ("award_sources", "stance"): ["supports", "conflicts"],
}
LIST_COLUMNS = {("businesses", "business_type"), ("businesses", "related_refs")}
URL_COLUMNS = {"website_url", "instagram_url", "location_source_url", "source_url", "archive_url"}
DATE_COLUMNS = {"event_date", "location_verified_at", "published_at", "verified_at", "google_checked_at"}
INT_COLUMNS = {"award_year", "rank", "class_places_awarded", "google_reviews"}
DECIMAL_COLUMNS = {"latitude", "longitude", "score", "google_rating"}
# locations.csv, optional (v2-4 Q2, 2026-11-04): Google Maps stars and review count, shown on the
# store's 📍 button. All three are filled together or left empty.
GOOGLE_COLUMNS = ["google_rating", "google_reviews", "google_checked_at"]

ID_COLUMNS = {"competitions": "competition_id", "businesses": "business_id", "locations": "location_id",
              "awards": "award_id", "award_attributions": "attribution_id", "sources": "source_id"}
ID_PREFIX = {"businesses": "B-", "locations": "L-", "award_attributions": "AT-", "sources": "S-"}
REFS = [("locations", "business_id", "businesses"), ("locations", "moved_to_location_id", "locations"),
        ("awards", "competition_id", "competitions"), ("award_attributions", "award_id", "awards"),
        ("award_attributions", "business_id", "businesses"), ("award_attributions", "location_id", "locations"),
        ("award_sources", "award_id", "awards"), ("award_sources", "source_id", "sources")]

# category_group is filled by hand (DATA-SCHEMA.md 2.4); these only cross-check it, as a WARNING.
# Matched in order on the class name before its "(e.g. ...)" examples, so "Sweet Breads" is cake, not bread.
# Sweet tarts and choux are tart_choux, savoury pies and filo are pastry_pie, and RAS 25A
# "Creative" (three viennoiserie portions) is viennoiserie (user chose A, 2026-11-02).
GROUP_KEYWORDS = [(r"gluten free", "gluten_free"),
                  (r"sweet bread|cake|torte|gateau|pudding|brownie|slice", "cake"),
                  (r"sponge", "cake"),  # Queensland Baking Show "Decorated Sponge"
                  (r"biscuit|macaron", "biscuit"),
                  (r"shortcrust|sweet pie|apple pie|tart|choux|eclair|profiterole", "tart_choux"),
                  (r"pie|pastie|pastry|sausage roll|quiche|filo|kataifi", "pastry_pie"),
                  (r"viennoiserie|croissant|creative", "viennoiserie"),
                  (r"sour ?dough", "sourdough"),
                  # Queensland Baking Show tin loaves: "Hi-Top", "Five Strand Plait", "Wholemeal Cob", "Grain Rolls"
                  (r"bread|loaf|baguette|ciabatta|hi-top|plait|cob|rolls?\b", "bread")]
GBA_GROUPS = {"1": "coffee_espresso", "8": "coffee_espresso", "10": "coffee_espresso",
              "2": "coffee_milk", "9": "coffee_milk", "11": "coffee_milk", "3": "coffee_filter",
              "4": "coffee_other", "5": "coffee_other", "6": "coffee_other", "7": "coffee_other"}

YEARS = (2024, 2026)
# Australia Post ranges; 0200-0299 and 0800-0999 are written without the leading 0 here.
POSTCODES = {"NSW": [(1000, 2599), (2619, 2899), (2921, 2999)], "ACT": [(200, 299), (2600, 2618), (2900, 2920)],
             "VIC": [(3000, 3999), (8000, 8999)], "QLD": [(4000, 4999), (9000, 9999)], "SA": [(5000, 5999)],
             "WA": [(6000, 6999)], "TAS": [(7000, 7999)], "NT": [(800, 999)]}
LAT_RANGE = (-44, -10)
LNG_RANGE = (112, 154)
STALE_DAYS = 180
NEAR_METRES = 20
# Two stores of one business that really are separate shops in the same building (Tuga's
# takeaway bakery and its dine-in café, 17 m apart): put this in either store's notes.
DISTINCT_MARK = "已確認不同店"

# Publish rules (DATA-SCHEMA.md section 5, D1-D3).
PUBLISHED_SCOPES = ["retail", "supermarket", "chain_franchise"]
LEVEL_ORDER = {"champion": 0, "top": 1, "also": 2}
RANKING_SIZE = 100  # World's 100 Best Coffee Shops: rank 1-100
TYPE_ZH = {"bakery": "烘焙", "cafe": "咖啡", "roaster": "咖啡"}


def val(row, column):
    return (row.get(column) or "").strip()


def split_list(value):
    # business_type and related_refs: "roaster；cafe" (either ; or ；)
    return [v.strip() for v in re.split("[;；]", value) if v.strip()]


def to_int(value):
    return int(value) if re.fullmatch(r"\d+", value) else None


def to_float(value):
    try:
        return float(value)
    except ValueError:
        return None


def to_date(value):
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", value):
        return None
    try:
        return datetime.date.fromisoformat(value)
    except ValueError:
        return None


def line(i):
    return i + 2  # row 0 is on line 2, under the header


def metres_apart(a, b):
    lat1, lng1, lat2, lng2 = map(math.radians, a + b)
    h = math.sin((lat2 - lat1) / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin((lng2 - lng1) / 2) ** 2
    return 6371000 * 2 * math.asin(math.sqrt(h))


def name_key(name):
    # "Bonfire Bread PTY LTD" and "bonfire-bread" -> "bonfirebread"
    return re.sub(r"[^a-z0-9]", "", re.sub(r"\bpty\.?\s*ltd\.?", "", name.lower()))


def load(folder):
    tables = {name: read_csv(os.path.join(folder, name + ".csv")) for name in FILES}
    picks = os.path.join(folder, REVIEW_PICKS + ".csv")
    tables[REVIEW_PICKS] = read_csv(picks) if os.path.exists(picks) else []
    return tables


# ── Google review picks (REVIEW-PICKS.md; user chose C 2026-11-02: the card shows the
# recommended ones, the details list the top 3 drinks and food). Optional file. ──
REVIEW_PICKS = "review_picks"
PICK_COLUMNS = ["business_id", "section", "rank", "item_zh", "item_en", "mentions", "avg_stars", "low_count",
                "sample_size", "verdict", "checked_at"]
PICK_SECTIONS = ["drink", "food"]
PICK_VERDICTS = ["recommended", "mentioned"]


MIN_MENTIONS = 5  # v2-4 Q3 (user chose A, 2026-11-04): the same rule as scripts/map-list.js


def recommended(mentions, avg, low, sample):
    # brisbane/cafe/TOP3.md: mentioned in 5+ reviews, average >= 4.5 stars and at most 1 in 10
    # of the latest reviews at 1-2 stars
    return mentions >= MIN_MENTIONS and avg >= 4.5 and low * 10 <= sample


def check_review_picks(tables, errors):
    rows = tables.get(REVIEW_PICKS, [])
    if rows:
        for column in PICK_COLUMNS:
            if column not in rows[0]:
                errors.append("%s.csv column %s is missing" % (REVIEW_PICKS, column))
    business_ids = {val(b, "business_id") for b in tables["businesses"]}
    seen = set()
    for i, r in enumerate(rows):
        where = "%s.csv:%d" % (REVIEW_PICKS, line(i))
        for column in PICK_COLUMNS:
            if column != "item_en" and not val(r, column):
                errors.append("%s %s is empty" % (where, column))
        if val(r, "business_id") and val(r, "business_id") not in business_ids:
            errors.append("%s business_id %s is not in businesses.csv" % (where, val(r, "business_id")))
        if val(r, "section") not in PICK_SECTIONS:
            errors.append("%s section %r must be one of %s" % (where, val(r, "section"), ", ".join(PICK_SECTIONS)))
        if val(r, "verdict") not in PICK_VERDICTS:
            errors.append("%s verdict %r must be one of %s" % (where, val(r, "verdict"), ", ".join(PICK_VERDICTS)))
        rank = to_int(val(r, "rank"))
        if rank not in (1, 2, 3):
            errors.append("%s rank must be 1, 2 or 3" % where)
        key = (val(r, "business_id"), val(r, "section"), rank)
        if key in seen:
            errors.append("%s %s %s rank %s is listed twice" % (where, key[0], key[1], rank))
        seen.add(key)
        if val(r, "checked_at") and not to_date(val(r, "checked_at")):
            errors.append("%s checked_at %r must be YYYY-MM-DD" % (where, val(r, "checked_at")))
        mentions, low, sample = to_int(val(r, "mentions")), to_int(val(r, "low_count")), to_int(val(r, "sample_size"))
        avg = to_float(val(r, "avg_stars"))
        if None in (mentions, low, sample) or avg is None or not 1 <= avg <= 5 or not 0 < sample <= 30 \
                or low > sample:
            errors.append("%s mentions, avg_stars (1-5), low_count and sample_size (1-30) must be numbers" % where)
            continue
        rule = "recommended" if recommended(mentions, avg, low, sample) else "mentioned"
        if val(r, "verdict") in PICK_VERDICTS and val(r, "verdict") != rule:
            errors.append("%s verdict %s does not match the rule (%d mentions, %.2f stars, %d of %d low -> %s)"
                          % (where, val(r, "verdict"), mentions, avg, low, sample, rule))


def review_picks(tables, business_id):
    # -> {"checkedAt", "drink": [...], "food": [...]} in rank order, or None
    rows = [r for r in tables.get(REVIEW_PICKS, []) if val(r, "business_id") == business_id]
    if not rows:
        return None
    out = {"checkedAt": max(val(r, "checked_at") for r in rows)}
    for section in PICK_SECTIONS:
        mine = sorted((r for r in rows if val(r, "section") == section), key=lambda r: int(val(r, "rank")))
        out[section] = [dict({"zh": val(r, "item_zh"), "en": val(r, "item_en"), "mentions": int(val(r, "mentions")),
                              "stars": round(float(val(r, "avg_stars")), 1), "rec": val(r, "verdict") == "recommended"},
                             # optional: an item that isn't coffee or a dish, e.g. 🍺 for beer
                             **({"icon": val(r, "icon")} if val(r, "icon") else {}))
                        for r in mine]
    return out


def check_cells(tables, errors):
    for name in FILES:
        rows = tables[name]
        for column in REQUIRED[name]:
            if rows and column not in rows[0]:
                errors.append("%s.csv column %s is missing" % (name, column))
        for i, r in enumerate(rows):
            where = "%s.csv:%d" % (name, line(i))
            if None in r:
                errors.append("%s has more cells than the header" % where)
            for column in r:
                if column is None:
                    continue
                value = val(r, column)
                if not value:
                    if column in REQUIRED[name]:
                        errors.append("%s %s is empty" % (where, column))
                    continue
                allowed = ENUMS.get((name, column))
                if allowed:
                    for v in split_list(value) if (name, column) in LIST_COLUMNS else [value]:
                        if v not in allowed:
                            errors.append("%s %s '%s' must be one of %s" % (where, column, v, ", ".join(allowed)))
                if column in URL_COLUMNS and not value.startswith("https://"):
                    errors.append("%s %s '%s' must start with https://" % (where, column, value))
                if column in DATE_COLUMNS and to_date(value) is None:
                    errors.append("%s %s '%s' must be a YYYY-MM-DD date" % (where, column, value))
                if column in INT_COLUMNS and to_int(value) is None:
                    errors.append("%s %s '%s' must be a whole number" % (where, column, value))
                if column in DECIMAL_COLUMNS and to_float(value) is None:
                    errors.append("%s %s '%s' must be a number" % (where, column, value))


def check_ids(tables, errors):
    ids = {}
    for name, column in ID_COLUMNS.items():
        seen = {}
        for i, r in enumerate(tables[name]):
            v = val(r, column)
            if not v:
                continue
            prefix = ID_PREFIX.get(name)
            if prefix and not v.startswith(prefix):
                errors.append("%s.csv:%d %s '%s' must start with %s" % (name, line(i), column, v, prefix))
            if v in seen:
                errors.append("%s.csv duplicate %s %s (rows %d, %d)" % (name, column, v, seen[v], line(i)))
            else:
                seen[v] = line(i)
        ids[name] = set(seen)
    for name, column, target in REFS:
        for i, r in enumerate(tables[name]):
            v = val(r, column)
            if v and v not in ids[target]:
                errors.append("%s.csv:%d %s %s not in %s.csv" % (name, line(i), column, v, target))


def interim_only(a):
    # An interim source may back champions, golds and placings only, never a silver (user chose A,
    # 2026-12-02: only the champions, runners-up and category golds the trade report names).
    return val(a, "award_level") != "medal" or val(a, "medal_type") == "gold"


def check_awards(tables, errors, warnings):
    sources = {val(s, "source_id"): s for s in tables["sources"]}
    stances, interim = {}, set()
    for s in tables["award_sources"]:
        kind = val(sources.get(val(s, "source_id"), {}), "is_official")
        if kind == "yes":
            stances.setdefault(val(s, "award_id"), set()).add(val(s, "stance"))
        elif kind == "interim" and val(s, "stance") == "supports":
            interim.add(val(s, "award_id"))
    seen = {}
    for i, a in enumerate(tables["awards"]):
        where = "awards.csv:%d" % line(i)
        award_id, comp, level, medal = (val(a, c) for c in ("award_id", "competition_id", "award_level",
                                                             "medal_type"))
        rank, year, status = to_int(val(a, "rank")), to_int(val(a, "award_year")), val(a, "verification_status")
        if level == "medal" and (not medal or val(a, "rank")):
            errors.append("%s award_level=medal needs medal_type and no rank" % where)
        if level == "placing" and (medal or not val(a, "rank")):
            errors.append("%s award_level=placing needs rank and no medal_type" % where)
        if level == "champion" and (medal or val(a, "rank")):
            errors.append("%s award_level=champion needs no medal_type and no rank" % where)
        if level == "ranking" and (medal or not val(a, "rank")):
            errors.append("%s award_level=ranking needs rank and no medal_type" % where)
        if level == "ranking" and rank is not None and not 1 <= rank <= RANKING_SIZE:
            errors.append("%s rank %d must be 1-%d in a ranking" % (where, rank, RANKING_SIZE))
        elif level != "ranking" and rank is not None and rank not in (1, 2, 3):
            errors.append("%s rank %d must be 1, 2 or 3" % (where, rank))
        places = to_int(val(a, "class_places_awarded"))
        if places is not None and (level != "placing" or not 1 <= places <= 3):
            errors.append("%s class_places_awarded needs award_level=placing and 1-3" % where)
        elif places is not None and rank is not None and rank > places:
            errors.append("%s rank %d but the class handed out only %d place(s)" % (where, rank, places))
        if year is not None and not YEARS[0] <= year <= YEARS[1]:
            errors.append("%s award_year %d must be %d-%d" % (where, year, YEARS[0], YEARS[1]))
        if year is not None and comp and award_id and not award_id.startswith("%s-%d-" % (comp, year)):
            errors.append("%s award_id %s must start with %s-%d-" % (where, award_id, comp, year))
        if status and status != "VERIFIED" and not val(a, "verification_note"):
            errors.append("%s verification_note is empty (needed when status is %s)" % (where, status))
        official_support = "supports" in stances.get(award_id, ())
        if status == "VERIFIED" and not official_support and award_id in interim:
            if interim_only(a):
                warnings.append("%s %s rests on an interim source only; replace it once the official results "
                                "are published" % (where, award_id))
            else:
                errors.append("%s %s is a %s medal; an interim source backs only champions, golds and placings"
                              % (where, award_id, medal))
        elif status == "VERIFIED" and not official_support:
            errors.append("%s %s is VERIFIED but has no official supports source" % (where, award_id))
        if status == "VERIFIED" and "conflicts" in stances.get(award_id, ()):
            errors.append("%s %s is VERIFIED but an official source conflicts (make it DISPUTED)"
                          % (where, award_id))
        # GB has no entry numbers, so fall back to the title and product for the same-row test.
        ident = val(a, "entry_number") or val(a, "rank") or (val(a, "official_award_title"), val(a, "product_name"))
        key = (comp, val(a, "award_year"), val(a, "class_code"), ident, val(a, "recipient_name").lower())
        if key in seen:
            errors.append("awards.csv duplicate award (rows %d, %d): %s" % (seen[key], line(i), award_id))
        else:
            seen[key] = line(i)


def expected_group(a):
    # GB classes are numbered (Cat 1 ...); champions go by their product ("Champion Biscuit"),
    # or overall when the title names none ("Champion Product of Show").
    if val(a, "competition_id") == "GBA" and val(a, "class_code") == "CHAMPION":
        return "overall"  # overall champion and runner-up
    if val(a, "competition_id") == "GBA" and val(a, "award_level") != "champion":
        number = re.sub(r"\D", "", val(a, "class_code"))
        if number:
            return GBA_GROUPS.get(number)
        # 2026: the trade report names the categories without numbers (12 categories, not 11)
        name = val(a, "category").lower()
        for word, group in (("espresso", "coffee_espresso"), ("milk", "coffee_milk"), ("filter", "coffee_filter")):
            if word in name and not (word == "milk" and "alternative" in name):
                return group
        return "coffee_other"
    if val(a, "award_level") == "ranking":
        return "overall"  # a shop ranking names no item
    head = re.split(r"[(,]| [-–] ", val(a, "category"))[0].lower()  # RAS 2025 writes "Creative – Three"
    found = [group for pattern, group in GROUP_KEYWORDS if re.search(r"\b(%s)" % pattern, head)]
    if not found:
        return "overall" if val(a, "award_level") == "champion" else None
    # A champion title naming two kinds ("Champion Cake / Pastry of the Show") fits either.
    if val(a, "award_level") == "champion" and " / " in head and val(a, "category_group") in found:
        return val(a, "category_group")
    return found[0]


def check_groups(tables, warnings):
    for i, a in enumerate(tables["awards"]):
        where, filled = "awards.csv:%d" % line(i), val(a, "category_group")
        expected = expected_group(a)
        if not filled:
            continue
        if expected is None:
            warnings.append("%s class name '%s' matches no category_group keyword; check %s by hand"
                            % (where, val(a, "category"), filled))
        elif expected != filled:
            warnings.append("%s category_group is %s but class name '%s' looks like %s"
                            % (where, filled, val(a, "category"), expected))


def check_attributions(tables, errors):
    locations = {val(l, "location_id"): l for l in tables["locations"]}
    for i, at in enumerate(tables["award_attributions"]):
        where = "award_attributions.csv:%d" % line(i)
        award_id, business_id, location_id = (val(at, c) for c in ("award_id", "business_id", "location_id"))
        if award_id and not val(at, "attribution_id").startswith("AT-%s-" % award_id):
            errors.append("%s attribution_id must start with AT-%s-" % (where, award_id))
        loc = locations.get(location_id)
        if loc and val(loc, "business_id") != business_id:
            errors.append("%s location %s belongs to %s, not %s"
                          % (where, location_id, val(loc, "business_id"), business_id))
        if val(at, "relationship_type") == "entrant_location" and not location_id:
            errors.append("%s relationship_type=entrant_location needs location_id" % where)


def check_locations(tables, today, errors, warnings):
    coords = {}
    for i, l in enumerate(tables["locations"]):
        where = "locations.csv:%d" % line(i)
        postcode, state = val(l, "postcode"), val(l, "state_code")
        if postcode and not re.fullmatch(r"\d{4}", postcode):
            errors.append("%s postcode '%s' must be 4 digits" % (where, postcode))
        elif postcode and state in POSTCODES and not any(lo <= int(postcode) <= hi for lo, hi in POSTCODES[state]):
            errors.append("%s postcode %s is not in %s" % (where, postcode, state))
        lat, lng = to_float(val(l, "latitude")), to_float(val(l, "longitude"))
        if lat is not None and not LAT_RANGE[0] <= lat <= LAT_RANGE[1]:
            errors.append("%s latitude %s is outside Australia (%d to %d)" % (where, lat, LAT_RANGE[0], LAT_RANGE[1]))
        if lng is not None and not LNG_RANGE[0] <= lng <= LNG_RANGE[1]:
            errors.append("%s longitude %s is outside Australia (%d to %d)" % (where, lng, LNG_RANGE[0], LNG_RANGE[1]))
        if val(l, "operating_status") == "moved" and not val(l, "moved_to_location_id"):
            errors.append("%s operating_status=moved needs moved_to_location_id" % where)
        filled = [bool(val(l, c)) for c in GOOGLE_COLUMNS]
        if any(filled) and not all(filled):
            errors.append("%s %s must be filled together" % (where, ", ".join(GOOGLE_COLUMNS)))
        rating = to_float(val(l, "google_rating"))
        if rating is not None and not 1 <= rating <= 5:
            errors.append("%s google_rating %s must be 1-5" % (where, rating))
        stale(where, "location_verified_at", val(l, "location_verified_at"), today, warnings)
        if lat is not None and lng is not None:
            confirmed = DISTINCT_MARK in val(l, "notes")
            for other_id, other, other_confirmed in coords.get(val(l, "business_id"), []):
                gap = metres_apart((lat, lng), other)
                if gap < NEAR_METRES and not (confirmed or other_confirmed):
                    warnings.append("locations.csv %s and %s are %d m apart (same shop twice?)"
                                    % (other_id, val(l, "location_id"), gap))
            coords.setdefault(val(l, "business_id"), []).append((val(l, "location_id"), (lat, lng), confirmed))
    for i, s in enumerate(tables["sources"]):
        stale("sources.csv:%d" % line(i), "verified_at", val(s, "verified_at"), today, warnings)


def stale(where, column, value, today, warnings):
    checked = to_date(value)
    if checked and (today - checked).days > STALE_DAYS:
        warnings.append("%s %s %s is over %d days old" % (where, column, value, STALE_DAYS))


def check_names(tables, warnings):
    seen = {}
    for b in tables["businesses"]:
        key = name_key(val(b, "official_name"))
        if key in seen:
            warnings.append("businesses.csv %s and %s have nearly the same name (same business twice?)"
                            % (seen[key], val(b, "business_id")))
        else:
            seen[key] = val(b, "business_id")


def check(tables, today):
    # -> (errors, warnings); data.js is only written when errors is empty.
    errors, warnings = [], []
    check_cells(tables, errors)
    check_ids(tables, errors)
    check_awards(tables, errors, warnings)
    check_attributions(tables, errors)
    check_locations(tables, today, errors, warnings)
    check_names(tables, warnings)
    check_groups(tables, warnings)
    check_review_picks(tables, errors)
    return errors, warnings


def tier(a):
    # D1: champion, gold and 1st place make a business qualify ("top");
    # silver and 2nd place are only listed once it does ("also"); bronze and 3rd are never listed.
    # A place in a ranking (World's 100 Best Coffee Shops) always counts: being in the top 100
    # is the award (user chose A, 2026-11-02). Its rank is not a podium place.
    # D11 (Queensland Baking Show): a 1st place in a class that handed out no 2nd place does not
    # make a business qualify; it is listed as "also" (user chose this, 2026-11-03).
    level = val(a, "award_level")
    if level == "ranking":
        return "top"
    if level == "placing" and val(a, "rank") == "1" and alone_in_class(a):
        return "also"
    if level == "champion" or val(a, "medal_type") == "gold" or (level == "placing" and val(a, "rank") == "1"):
        return "top"
    if val(a, "medal_type") == "silver" or (level == "placing" and val(a, "rank") == "2"):
        return "also"
    return None


def alone_in_class(a):
    # awards.csv class_places_awarded (optional): how many placings the class handed out.
    return val(a, "class_places_awarded") == "1"


def skip_reason(a, at, b, open_shops, official_supports):
    # The first publish rule (DATA-SCHEMA.md section 5) this award link fails, or None.
    if val(a, "verification_status") != "VERIFIED":
        return "award is %s" % val(a, "verification_status")
    if val(a, "award_id") not in official_supports:
        return "no official supports source"
    if val(at, "attribution_status") != "VERIFIED":
        return "attribution is %s" % val(at, "attribution_status")
    if val(b, "scope") not in PUBLISHED_SCOPES:
        return "business scope is %s (%s)" % (val(b, "scope"), "D12" if val(b, "scope") == "national_supermarket"
                                              else "D2")
    if val(a, "recipient_type") == "individual":
        return "individual award (D3)"
    if tier(a) is None:
        return "%s is not listed (D1)" % (val(a, "medal_type") or "rank %s" % val(a, "rank"))
    location_id = val(at, "location_id")
    if val(b, "scope") == "chain_franchise" and not location_id:
        return "franchise award has no location (D2)"
    if location_id and val(b, "scope") != "retail" and location_id not in open_shops:
        return "awarded location is not an open shop"
    return None


def pick_locations(b, links, open_shops):
    # retail: every open shop; supermarket: the awarded ones, or all when an award names only the brand;
    # chain_franchise: only the awarded ones (skip_reason already dropped brand-only franchise awards).
    shops = [l for l in open_shops.values() if val(l, "business_id") == val(b, "business_id")]
    awarded = {val(at, "location_id") for _, at in links}
    if val(b, "scope") == "retail" or (val(b, "scope") == "supermarket" and "" in awarded):
        return shops
    return [l for l in shops if val(l, "location_id") in awarded]


def location_entry(b, l):
    address = "%s, %s %s %s" % (val(l, "street_address"), val(l, "suburb"), val(l, "state_code"), val(l, "postcode"))
    query = urllib.parse.quote(val(b, "official_name") + " " + address)
    entry = {
        "id": val(l, "location_id"),
        "name": val(l, "location_name"),
        "address": address,
        "suburb": val(l, "suburb"),
        "city": val(l, "city"),
        "state": val(l, "state_code"),
        "lat": float(val(l, "latitude")),
        "lng": float(val(l, "longitude")),
        "type": val(l, "location_type"),
        "mapsUrl": "https://www.google.com/maps/search/?api=1&query=" + query,
    }
    if val(l, "google_rating"):
        # "📍 Mittagong ★ 4.6（1,203）" (v2-4 Q2)
        entry["google"] = {"rating": float(val(l, "google_rating")), "reviews": int(val(l, "google_reviews")),
                           "checkedAt": val(l, "google_checked_at")}
    return entry


def award_entry(a, at, shown_ids, sources_for):
    score = to_float(val(a, "score")) if val(a, "score") else None
    sources = sources_for.get(val(a, "award_id"), [])
    entry = {
        "id": val(a, "award_id"),
        "comp": val(a, "competition_id"),
        "year": int(val(a, "award_year")),
        "level": val(a, "award_level"),
        "medal": val(a, "medal_type") or None,
        "rank": int(val(a, "rank")) if val(a, "rank") else None,
        "tier": tier(a),
        "score": score,
        "title": val(a, "official_award_title"),
        "category": val(a, "category"),
        "group": val(a, "category_group"),
        "product": val(a, "product_name"),
        # A retail award whose location has closed is kept at brand level.
        "locationId": val(at, "location_id") if val(at, "location_id") in shown_ids else None,
        "relation": val(at, "relationship_type"),
        "sources": [dict({"title": val(s, "source_title"), "url": val(s, "source_url"),
                          "archive": val(s, "archive_url"), "ref": val(s, "source_reference")},
                         # shown as a media report, official results not yet published
                         **({"interim": True} if val(s, "is_official") == "interim" else {}))
                    for s in sources],
        "verifiedAt": max(val(s, "verified_at") for s in sources),
    }
    if entry["relation"] == "staff_entry":
        entry["recipient"] = val(a, "recipient_name")  # shown as 由 X 代表參賽
    if val(a, "award_level") == "placing" and alone_in_class(a):
        entry["aloneInClass"] = True  # shown as 該班只頒出這一個名次
    return entry


def award_sort_key(e):
    return (-e["year"], LEVEL_ORDER["champion" if e["level"] == "champion" else e["tier"]], -(e["score"] or 0), e["id"])


def summary(awards):
    ranks = [e["rank"] for e in awards if e["level"] == "ranking"]
    return {
        "champion": sum(e["level"] == "champion" for e in awards),
        "top100": len(ranks),                       # places in the World's 100 Best Coffee Shops
        "best100": min(ranks) if ranks else None,   # its best rank
        "gold": sum(e["medal"] == "gold" for e in awards),
        "first": sum(e["level"] == "placing" and e["rank"] == 1 and e["tier"] == "top" for e in awards),
        "also": sum(e["tier"] == "also" for e in awards),
        "years": sorted({e["year"] for e in awards}),
    }


def build(tables):
    # -> (businesses for data.js, [(award_id, business_id, reason)] for every award link left out)
    awards = {val(a, "award_id"): a for a in tables["awards"]}
    sources = {val(s, "source_id"): s for s in tables["sources"]}
    open_shops = {val(l, "location_id"): l for l in tables["locations"]
                  if val(l, "location_role") == "shop" and val(l, "operating_status") == "open"}
    sources_for, official_supports = {}, set()
    for s in tables["award_sources"]:
        if val(s, "stance") == "supports":
            source = sources[val(s, "source_id")]
            sources_for.setdefault(val(s, "award_id"), []).append(source)
            # check_awards already stopped an interim source from backing a silver.
            if val(source, "is_official") in ("yes", "interim"):
                official_supports.add(val(s, "award_id"))

    links, skipped = {}, []
    businesses = {val(b, "business_id"): b for b in tables["businesses"]}
    for at in tables["award_attributions"]:
        a, b = awards[val(at, "award_id")], businesses[val(at, "business_id")]
        reason = skip_reason(a, at, b, open_shops, official_supports)
        if reason:
            skipped.append((val(a, "award_id"), val(b, "business_id"), reason))
        else:
            links.setdefault(val(b, "business_id"), []).append((a, at))

    out = []
    for business_id, b in businesses.items():
        mine = links.get(business_id, [])
        if not mine:
            continue
        reason = None
        if not any(tier(a) == "top" for a, _ in mine):
            reason = "business has no champion, gold or 1st place (D1)"
        shops = pick_locations(b, mine, open_shops) if not reason else []
        if not reason and not shops:
            reason = "business has no open shop"
        if reason:
            skipped += [(val(a, "award_id"), business_id, reason) for a, _ in mine]
            continue
        shown_ids = {val(l, "location_id") for l in shops}
        entries = sorted((award_entry(a, at, shown_ids, sources_for) for a, at in mine), key=award_sort_key)
        picks = review_picks(tables, business_id)
        out.append(dict({
            "id": business_id,
            "name": val(b, "official_name"),
            "types": split_list(val(b, "business_type")),
            "scope": val(b, "scope"),
            "descZh": val(b, "description_zh"),
            "descEn": val(b, "description_en"),
            "website": val(b, "website_url"),
            "instagram": val(b, "instagram_url"),
            "related": split_list(val(b, "related_refs")),
            "locations": [location_entry(b, l) for l in shops],
            "awards": entries,
            "summary": summary(entries),
        }, **({"reviewPicks": picks} if picks else {})))
    # UI-PLAN.md section 5: champions, then World's 100 Best places, then gold + 1st, then the
    # latest year, then the name.
    out.sort(key=lambda s: (-s["summary"]["champion"], -s["summary"]["top100"], s["summary"]["best100"] or 999,
                            -(s["summary"]["gold"] + s["summary"]["first"]),
                            -max(s["summary"]["years"]), s["name"].lower()))
    return out, skipped


def competitions(tables):
    return [{"id": val(c, "competition_id"), "name": val(c, "official_name"), "zh": val(c, "short_name_zh"),
             "en": val(c, "short_name_en"), "type": val(c, "competition_type"),
             "system": val(c, "award_system"), "website": val(c, "website_url")} for c in tables["competitions"]]


# ── My Maps import (one language for everyone: Chinese and English side by side; user chose A, 2026-11-02) ──
MYMAPS_HEADER = ["名稱 Name", "緯度 Latitude", "經度 Longitude", "類型 Type", "最高榮譽 Top award", "獎項 Awards",
                 "得獎品項 Winning items", "地址 Address"]
TYPE_BOTH = {"烘焙": "烘焙 Bakery", "咖啡": "咖啡 Coffee"}
LEVELS_ZH = (("champion", "冠軍"), ("gold", "金牌"), ("first", "第 1 名"))
LEVELS_EN = (("champion", "Champion"), ("gold", "Gold"), ("first", "1st"))
TOP_AWARD = {"champion": "冠軍 Champion", "gold": "金牌 Gold medal", "first": "第 1 名 1st place"}
ITEMS_SHOWN = 3
# The same item rules as scripts/awards.js winningItems() / awards-filter.js itemName() (UI-PLAN 3.7),
# so the My Maps panel names the same items as the card.
NO_ITEM = re.compile(r"^(champion )?(product of show|overall champion|viennoiserie)$", re.I)
SMALL_WORDS = {"a", "an", "and", "au", "de", "di", "in", "of", "on", "or", "the", "with"}


def level_key(a):
    if a["level"] == "champion":
        return "champion"
    if a["level"] == "ranking":
        return "top100"
    if a["level"] == "medal":
        return a["medal"]
    return "first" if a["rank"] == 1 else "second"


def title_case(text):
    if not text or text != text.upper():
        return text

    def word(m):
        sep, w = m.group(1), m.group(2)
        if m.start() > 0 and sep == " " and w in SMALL_WORDS:
            return m.group(0)
        return sep + w[0].upper() + w[1:]
    return re.sub(r"(^|[\s\-(/])([a-z]+)", word, text.lower())


def short_class(category):
    text = re.sub(r"^(\d+\s*x\s+|\d+\s*gm?\s+|\d+\s+)+", "", category, flags=re.I)  # "2 x Caramel Slice", "450gm Cob"
    text = re.sub(r"\s*\([^)]*\)", "", text)
    text = re.sub(r",\s*including.*$", "", text, flags=re.I)
    text = re.sub(r"\s*-\s*Minimum.*$", "", text, flags=re.I)
    text = re.sub(r",?\s*etc\.?$", "", text, flags=re.I)
    return text.strip()


def item_name(business, a):
    if a["level"] == "ranking":
        return None  # a shop ranking names no drink or dish
    if a["product"]:
        text = a["product"]
        brand = business["name"].upper() + " "
        if text.upper().startswith(brand):
            text = text[len(brand):]
    else:
        if a["level"] == "champion" and NO_ITEM.match(a["category"]):
            return None
        text = re.sub(r",.*$", "", re.sub(r"^Champion ", "", short_class(a["category"])))
    return title_case(text.strip()) or None


def winning_items(business):
    items, by_key = [], {}
    for a in business["awards"]:
        if a["tier"] != "top":
            continue
        name = item_name(business, a)
        if not name:
            continue
        key = re.sub(r"s$", "", name.lower())  # "Croissants" = "Croissant"
        item = by_key.get(key)
        if not item:
            item = by_key[key] = {"name": name, "champion": 0, "total": 0, "year": 0, "order": len(items)}
            items.append(item)
        item["champion"] += level_key(a) == "champion"
        item["total"] += 1
        item["year"] = max(item["year"], a["year"])
    items.sort(key=lambda i: (-(i["champion"] > 0), -i["total"], -i["year"], i["order"]))
    return [i["name"] for i in items]


def year_range(years, zh):
    lo, hi = min(years), max(years)
    return ("%d 年" % lo if zh else str(lo)) if lo == hi else "%d–%d" % (lo, hi)


def awards_text(business):
    # Two lines, as the card's summary: headline awards only, no "also recommended" (UI-PLAN 3.6).
    s = business["summary"]
    top_years = [a["year"] for a in business["awards"] if a["tier"] == "top"] or s["years"]
    zh_parts = ["%s %d" % (label, s[k]) for k, label in LEVELS_ZH if s[k]]
    en_parts = ["%s %d" % (label, s[k]) for k, label in LEVELS_EN if s[k]]
    if s.get("top100"):  # World's 100 Best: its best rank, not a count
        zh_parts.insert(0, "世界百大 第 %d 名" % s["best100"])
        en_parts.insert(0, "World's 100 Best #%d" % s["best100"])
    zh = " · ".join(zh_parts + [year_range(top_years, True)])
    en = " · ".join(en_parts)
    return zh + "\n" + en


def mymaps_rows(businesses):
    # One row per published location; My Maps colours the pins by 類型 Type.
    rows = []
    for b in businesses:
        s = b["summary"]
        if s["champion"]:
            top = TOP_AWARD["champion"]
        elif s.get("top100"):
            top = "世界百大 第 %d 名 World's 100 Best #%d" % (s["best100"], s["best100"])
        else:
            top = TOP_AWARD["gold" if s["gold"] else "first"]
        items = "、".join(winning_items(b)[:ITEMS_SHOWN])
        for l in b["locations"]:
            rows.append(["%s · %s" % (b["name"], l["name"]), l["lat"], l["lng"], TYPE_BOTH[TYPE_ZH[b["types"][0]]],
                         top, awards_text(b), items, l["address"]])
    return rows


def write_mymaps(businesses, path):
    with open(path, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(MYMAPS_HEADER)
        w.writerows(mymaps_rows(businesses))


def report(tables, businesses, skipped):
    statuses = {}
    for a in tables["awards"]:
        statuses[val(a, "verification_status")] = statuses.get(val(a, "verification_status"), 0) + 1
    print("awards.csv by status:", ", ".join("%s %d" % (k, statuses[k]) for k in STATUSES if k in statuses))
    published = sum(len(b["awards"]) for b in businesses)
    print("award links: %d published, %d not published (of %d in award_attributions.csv)"
          % (published, len(skipped), len(tables["award_attributions"])))
    reasons = {}
    for award_id, business_id, reason in skipped:
        reasons.setdefault(reason, []).append("%s %s" % (business_id, award_id))
    for reason, items in sorted(reasons.items()):
        print("  not published, %s: %d" % (reason, len(items)))
        for item in items:
            print("    " + item)
    states = {}
    for b in businesses:
        for state in {l["state"] for l in b["locations"]}:
            states[state] = states.get(state, 0) + 1
    print("businesses by state:", ", ".join("%s %d" % (k, states[k]) for k in STATES if k in states))


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("folder", help="the awards page folder, e.g. travel/australia/awards")
    p.add_argument("--out", help="default: data.js in the folder")
    p.add_argument("--data-as-of", required=True, help="shown on the page, e.g. 2026-11")
    p.add_argument("--mymaps-url", default="", help="Google My Maps embed URL for the overview map")
    p.add_argument("--mymaps-out", help="also write a My Maps import csv (put it outside the repo, e.g. Downloads)")
    p.add_argument("--today", help="date for the %d-day freshness check, default today" % STALE_DAYS)
    args = p.parse_args(argv)

    tables = load(args.folder)
    today = datetime.date.fromisoformat(args.today) if args.today else datetime.date.today()
    errors, warnings = check(tables, today)
    for w in warnings:
        print("WARNING", w)
    for e in errors:
        print("ERROR", e)
    if errors:
        print("%d errors; data.js not written" % len(errors))
        return 1

    businesses, skipped = build(tables)
    data = {
        "dataAsOf": args.data_as_of,
        "myMapsEmbedUrl": args.mymaps_url,
        "competitions": competitions(tables),
        "businesses": businesses,
    }
    out = args.out or os.path.join(args.folder, "data.js")
    with open(out, "w", encoding="utf-8", newline="\n") as f:
        f.write("// 由 make_awards_data.py 產生，請勿手改；csv 更新後重新產生。\n")
        f.write("var PAGE_DATA = ")
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write(";\n")
    print("%d businesses, %d locations -> %s"
          % (len(businesses), sum(len(b["locations"]) for b in businesses), out))
    report(tables, businesses, skipped)
    if args.mymaps_out:
        write_mymaps(businesses, args.mymaps_out)
        print("My Maps ->", args.mymaps_out)
    return 0


if __name__ == "__main__":
    sys.exit(main())
