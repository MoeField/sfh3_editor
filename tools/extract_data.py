#!/usr/bin/env python3
"""Extract SFH3 static tables from the four decompiled SWF trees.

The output is consumed by web/data.js.  Run from the repository root:

    python3 tools/extract_data.py

This is a deliberate source-to-data pipeline: the editor's catalogs should be
derived from Stats_Guns.as / Stats_Classes.as / Stats_Perks.as rather than
hand-maintained lists.
"""
from __future__ import annotations

import json
import math
import os
import re
import sys
from typing import Any

VERSIONS = {
    "english": "decompiled/v20.3s_english/scripts",
    "u77": "decompiled/v20.3s_u77/scripts/scripts",
    "pzwboy": "decompiled/v20.8s_pzwboy/scripts/scripts",
    "xbkp": "decompiled/v20.8s_xbkp/scripts/scripts",
}


def find_calls(text: str) -> list[str]:
    """Return the argument text of every addItem(...) call."""
    out: list[str] = []
    pos = 0
    while True:
        match = re.search(r"addItem\s*\(", text[pos:])
        if not match:
            break
        start = pos + match.end() - 1
        depth = 0
        i = start
        in_string = False
        escaped = False
        while i < len(text):
            ch = text[i]
            if in_string:
                if escaped:
                    escaped = False
                elif ch == "\\":
                    escaped = True
                elif ch == '"':
                    in_string = False
            else:
                if ch == '"':
                    in_string = True
                elif ch == "(":
                    depth += 1
                elif ch == ")":
                    depth -= 1
                    if depth == 0:
                        break
            i += 1
        out.append(text[start + 1:i])
        pos = i + 1
    return out


def split_args(text: str) -> list[str]:
    args: list[str] = []
    depth = 0
    in_string = False
    escaped = False
    current = ""
    for ch in text:
        if in_string:
            current += ch
            if escaped:
                escaped = False
            elif ch == "\\":
                escaped = True
            elif ch == '"':
                in_string = False
            continue
        if ch == '"':
            in_string = True
            current += ch
            continue
        if ch in "[{(":
            depth += 1
        elif ch in "]})":
            depth -= 1
        if ch == "," and depth == 0:
            args.append(current.strip())
            current = ""
        else:
            current += ch
    if current.strip():
        args.append(current.strip())
    return args


def parse_value(text: str) -> Any:
    text = text.strip()
    if text.startswith('"') and text.endswith('"'):
        body = text[1:-1]
        return body.replace('\\"', '"').replace("\\\\", "\\")
    if text == "true":
        return True
    if text == "false":
        return False
    if text == "null":
        return None
    if re.fullmatch(r"-?\d+", text):
        return int(text)
    if re.fullmatch(r"-?\d+\.\d*", text):
        return float(text)
    if text.startswith("[") and text.endswith("]"):
        inner = text[1:-1].strip()
        return [parse_value(x) for x in split_args(inner)] if inner else []
    if text.startswith("{") and text.endswith("}"):
        # Objects are only needed for a few fields; keep them as raw source so
        # that weapon extra flags (bp/isDual/...) can still be inspected.
        return {"__raw__": text}
    return text


def calls_to_rows(text: str) -> list[list[Any]]:
    rows: list[list[Any]] = []
    for raw in find_calls(text):
        row = [parse_value(x) for x in split_args(raw)]
        # Skip the addItem declaration, whose first arguments are type annotations.
        if any(isinstance(x, str) and re.match(r"^[A-Za-z_]\w*:", x) for x in row[:3]):
            continue
        rows.append(row)
    return rows


def load(name: str, filename: str) -> str:
    path = os.path.join(VERSIONS[name], filename)
    with open(path, encoding="utf-8", errors="replace") as handle:
        return handle.read()


def class_rows(name: str) -> list[list[Any]]:
    rows = calls_to_rows(load(name, "Stats_Classes.as"))
    # The Engineer appears twice: DEBUGMODE branch first, release branch last.
    seen: dict[str, int] = {}
    for index, row in enumerate(rows):
        seen[str(row[0])] = index
    return [row for index, row in enumerate(rows) if seen.get(str(row[0])) == index]


def weapon_rows(name: str) -> list[list[Any]]:
    return calls_to_rows(load(name, "Stats_Guns.as"))


def perk_rows(name: str) -> list[list[Any]]:
    return calls_to_rows(load(name, "Stats_Perks.as"))


def first(rows: list[list[Any]], predicate) -> list[Any]:
    for row in rows:
        if predicate(row):
            return row
    raise KeyError("row not found")


def main() -> int:
    guns = {name: weapon_rows(name) for name in VERSIONS}
    classes = {name: class_rows(name) for name in VERSIONS}
    perks = {name: perk_rows(name) for name in VERSIONS}

    for name in VERSIONS:
        if (len(guns[name]), len(classes[name]), len(perks[name])) != (66, 9, 109):
            print(f"{name}: unexpected table sizes", file=sys.stderr)
            return 1

    weapons = []
    for i, base in enumerate(guns["english"]):
        u77 = guns["u77"][i]
        pzw = guns["pzwboy"][i]
        xbk = guns["xbkp"][i]
        extra = base[16] if len(base) > 16 and isinstance(base[16], dict) else {}
        weapons.append({
            "id": base[1],
            "u77Id": u77[1],
            "type": base[0],
            "name": base[2] or base[1],
            "namePerf": base[3] or base[2] or base[1],
            "pzwboyName": pzw[2] or pzw[1],
            "u77Name": u77[2] or u77[1],
            "xbkpName": xbk[2] or xbk[1],
            "costMod": base[4],
            "dmg": base[5],
            "clipSize": base[6],
            "range": base[7],
            "aim": base[8],
            "fireType": base[9],
            "rps": base[10],
            "xOff": base[11],
            "yOff": base[12],
            "extra": extra.get("__raw__", "{}"),
            "bp": '"bp":true' in extra.get("__raw__", ""),
            "itemArIndex": -1,
        })
    item_index = 0
    for weapon in weapons:
        if weapon["type"] <= 10:
            weapon["itemArIndex"] = item_index
            item_index += 1
    if item_index != 55:
        print("itemAr count is not 55", file=sys.stderr)
        return 1

    classes_out = []
    for i, base in enumerate(classes["english"]):
        pzw = classes["pzwboy"][i]
        u77 = classes["u77"][i]
        xbk = classes["xbkp"][i]
        classes_out.append({
            "id": base[0],
            "name": base[1],
            "pzwboyName": pzw[1],
            "u77Name": u77[1],
            "xbkpName": xbk[1],
            "size": base[2],
            "health": base[3],
            "crit": base[4],
            "aim": base[5],
            "mobile": base[6],
            "aggro": base[7],
            "traits": base[8],
            "streaks": base[9],
            "frames": base[10],
            "perks": base[11],
            "primary": base[12],
            "secondary": base[13],
            "desc": base[14],
        })

    xbkp_akq = first(classes["xbkp"], lambda row: row[0] == "akq")
    class_overrides = {
        "xbkp": {
            "akq": {
                "size": xbkp_akq[2],
                "health": xbkp_akq[3],
                "crit": xbkp_akq[4],
                "aim": xbkp_akq[5],
                "mobile": xbkp_akq[6],
                "aggro": xbkp_akq[7],
                "traits": xbkp_akq[8],
                "streaks": xbkp_akq[9],
                "frames": xbkp_akq[10],
                "perks": xbkp_akq[11],
                "primary": xbkp_akq[12],
                "secondary": xbkp_akq[13],
                "desc": xbkp_akq[14],
            }
        }
    }

    perks_out = []
    for i, base in enumerate(perks["english"]):
        pzw = perks["pzwboy"][i]
        u77 = perks["u77"][i]
        xbk = perks["xbkp"][i]
        perks_out.append({
            "id": base[1],
            "type": base[0],
            "name": base[2],
            "armorName": base[3],
            "val": base[4],
            "lvlCost": base[5],
            "clash": base[6],
            "desc": base[7],
            "pzwboyName": pzw[2],
            "u77Name": u77[2] or u77[1],
            "xbkpName": xbk[2],
            "pzwboyArmorName": pzw[3],
            "u77ArmorName": u77[3],
            "xbkpArmorName": xbk[3],
        })

    data = {
        "maxLevel": 30,
        "maxMission": 60,
        "profiles": [
            {"id": "english", "label": "英文原版", "weaponId": "id", "nameKey": "name", "classOverride": ""},
            {"id": "pzwboy", "label": "Pzwboy 汉化", "weaponId": "id", "nameKey": "pzwboyName", "classOverride": ""},
            {"id": "u77", "label": "U77 汉化（中文武器 ID）", "weaponId": "u77Id", "nameKey": "u77Name", "classOverride": ""},
            {"id": "xbkp", "label": "西部苦力怕 汉化/平衡版", "weaponId": "id", "nameKey": "xbkpName", "classOverride": "xbkp"},
        ],
        "weaponTypes": ["手枪", "冲锋枪", "近战", "步枪", "双持", "狙击", "霰弹枪", "机枪", "爆炸武器", "元素武器", "实验武器", "武器模组", "装备模组"],
        "weapons": weapons,
        "classes": classes_out,
        "classOverrides": class_overrides,
        "perks": perks_out,
        "rarities": [{"id": 0, "name": "普通"}, {"id": 1, "name": "精制"}, {"id": 2, "name": "无瑕"}, {"id": 3, "name": "定制"}, {"id": 4, "name": "破损"}, {"id": 5, "name": "原型"}],
        "upgrades": [{"bit": 1, "name": "伤害强化"}, {"bit": 2, "name": "射速强化"}, {"bit": 4, "name": "精准强化"}, {"bit": 8, "name": "弹匣强化"}, {"bit": 16, "name": "等级需求 -1"}],
    }

    # Achievements: achOrder + getAchievement metadata, kept explicit because
    # they are spread across switch branches.
    data["achievements"] = [
        {"index": 0, "id": "campaign", "name": "The End?", "desc": "Beat the game."},
        {"index": 1, "id": "challenges", "name": "Strike Force Hero", "desc": "Complete all Challenges."},
        {"index": 2, "id": "levelmax", "name": "Maxed Out", "desc": "Reach level 30 with any Soldier."},
        {"index": 3, "id": "hard", "name": "Battle Hero", "desc": "Complete all Stages on Hard."},
        {"index": 4, "id": "insane", "name": "Veteran", "desc": "Complete all Stages on Insane."},
        {"index": 5, "id": "upgrade", "name": "Heavily Equipped", "desc": "Upgrade a weapon to 5 stars."},
        {"index": 6, "id": "buy", "name": "Big Spender", "desc": "Spend $750,000 funds.", "max": 750000},
        {"index": 7, "id": "sell", "name": "Entrepreneur", "desc": "Sell $100,000 worth of items.", "max": 100000},
        {"index": 8, "id": "enemies", "name": "Take out the Trash", "desc": "Defeat 500 enemies.", "max": 500},
        {"index": 9, "id": "eng", "name": "Turret Master", "desc": "Get 150 kills with Turrets as an Engineer.", "max": 150},
        {"index": 10, "id": "mer", "name": "Unfair Advantage", "desc": "Get 200 killstreak kills as a Mercenary.", "max": 200},
        {"index": 11, "id": "gun", "name": "Going Streaking", "desc": "Activate 75 killstreaks as a Gunslinger.", "max": 75},
        {"index": 12, "id": "sni", "name": "Boom, Headshot!", "desc": "Get 175 headshot kills as a Sniper.", "max": 175},
        {"index": 13, "id": "jug", "name": "Iron Man", "desc": "Take 100,000 damage as a Juggernaut.", "max": 100000},
        {"index": 14, "id": "eli", "name": "Elementalist", "desc": "Kill 250 status afflicted enemies as an Elite.", "max": 250},
        {"index": 15, "id": "med", "name": "Close Call", "desc": "Activate 75 killstreaks as a Medic.", "max": 75},
        {"index": 16, "id": "nin", "name": "Assassin", "desc": "Kill 175 unaware enemies as a Ninja.", "max": 175},
        {"index": 17, "id": "classes", "name": "Diversity", "desc": "Unlock all Classes.", "max": 8},
        {"index": 18, "id": "secret1", "name": "Heads Up!", "desc": "Found a Future Soldier!"},
        {"index": 19, "id": "secret2", "name": "Thumbs Up!", "desc": "High Five the Future Soldier!"},
        {"index": 20, "id": "secret3", "name": "Cold Feet!", "desc": "Thaw the Future Soldier!"},
    ]

    # Missions are read from Stats_Missions.as.  Keep the raw authoring values;
    # empty mode/map entries are resolved by addItem through the maps rotation.
    mission_rows = []
    with open(os.path.join(VERSIONS["english"], "Stats_Missions.as"), encoding="utf-8", errors="replace") as handle:
        mission_text = handle.read()
    for raw in find_calls(mission_text):
        row = [parse_value(x) for x in split_args(raw)]
        if len(row) < 7 or any(isinstance(x, str) and re.match(r"^[A-Za-z_]\w*:", x) for x in row[:3]):
            continue
        mission_rows.append(row)
    if len(mission_rows) != 60:
        print("unexpected mission count", len(mission_rows), file=sys.stderr)
        return 1
    # Resolve the empty mode/map entries the same way Stats_Missions.addItem()
    # does: consume maps[iMap] and increment iMap.  Also resolve -1 rewards to
    # the gold formula and 0 scores to the mode's startscore.
    map_pairs = [(m.group(1), m.group(2)) for m in re.finditer(
        r'maps\.push\(\{\s*"mode":"([^"]+)",\s*"map":"([^"]+)"\s*\}\)', mission_text)]
    start_scores = {"dm": 10, "tdm": 25, "elim": 5, "telim": 5, "ctf": 3,
                    "dom": 50, "one": 10, "gg": 15, "tgg": 25, "zom": 10}
    team_modes = {"tdm", "telim", "ctf", "dom", "tgg"}
    missions = []
    i_map = 0
    for index, row in enumerate(mission_rows):
        authored_mode = row[1]
        mode = authored_mode
        map_name = row[3]
        if not mode:
            mode, map_name = map_pairs[i_map]
            i_map += 1
        team1, team2 = row[4], row[5]
        if not authored_mode and mode not in team_modes:
            team1, team2 = 1, 7
        score = row[2] or start_scores.get(mode, 0)
        rewards = []
        for reward_index, reward in enumerate(row[6]):
            if reward == -1:
                base_req = math.ceil((index + 1) * 0.3)
                level_req = [0, base_req, base_req + 10, 30][reward_index + 1]
                rewards.append(100 + level_req * 25)
            else:
                rewards.append(reward)
        missions.append({
            "index": index,
            "challenge": row[0],
            "mode": mode,
            "score": score,
            "map": map_name,
            "team1": team1,
            "team2": team2,
            "rewards": rewards,
            "desc": row[8] if len(row) > 8 and isinstance(row[8], str) else "",
        })
    data["missions"] = missions
    data["challenges"] = [m["index"] for m in data["missions"] if m["challenge"]]

    out_path = os.path.join("web", "data.js")
    with open(out_path, "w", encoding="utf-8") as handle:
        handle.write("/* Generated by tools/extract_data.py from the four decompiled SWF trees.  Do not edit by hand. */\n")
        handle.write("window.SFH3_DATA = ")
        json.dump(data, handle, ensure_ascii=False, indent=1)
        handle.write(";\n")
    print(f"wrote {out_path}: {len(weapons)} weapons, {len(classes_out)} classes, {len(perks_out)} perks, {len(data['missions'])} missions")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
