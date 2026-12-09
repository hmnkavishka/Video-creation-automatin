import json, re, sys
D = sys.argv[1]
W = json.load(open(D + "/words.json"))
sents = []; cur = []
for x in W:
    cur.append(x)
    if re.search(r'[.!?"]$', x["word"]) and not x["word"].endswith(',"'):
        sents.append(cur); cur = []
if cur: sents.append(cur)
S = lambda i: sents[i][0]["start"]
def wt(i, word):
    for x in sents[i]:
        if word.lower() in x["word"].lower(): return x["start"]
    raise KeyError((i, word))
def you(**k):
    d = {"id": "you"}; d.update(k); return d
scenes = []
def add(i, sc, start=None, note=None):
    sc["start"] = round(start if start is not None else S(i), 3)
    sc["note"] = note or " ".join(x["word"] for x in sents[i])
    scenes.append(sc)
def T(text, at, style="speech", x=0.5, y=0.2, **k):
    d = {"text": text, "at": at, "style": style, "x": x, "y": y}; d.update(k); return d
def F(name, at, volume=0.4): return {"name": name, "at": at, "volume": volume}
def cam(a, b, **k):
    d = {"zoomFrom": a, "zoomTo": b}; d.update(k); return d
SHELF_BAG = {"type": "chips", "x": 0.3, "y": 0.6, "scale": 0.8}
def bag(x, y, scale=0.7, at=None, open_=False):
    d = {"type": "chips-open" if open_ else "chips", "x": x, "y": y, "scale": scale}
    if at is not None: d["at"] = at
    return d
KITCHEN = {"setting": "kitchen", "time": "night"}
def kitchen(**k):
    d = dict(KITCHEN); d.update(k); return d
CLOSE = dict(x=0.5, y=0.98, scale=1.8)

# --- Hook
add(0, {"setting": "void", "props": [{"type": "clock", "x": 0.3, "y": 0.72, "scale": 1.3}],
        "text": [T("3:07 AM", S(0) + 0.3, "big", 0.66, 0.42)], "sfx": [F("tick", S(0) + 0.3, 0.5)], "camera": cam(1.0, 1.06)})
add(1, {"setting": "livingroom", "time": "night", "camera": cam(1.0, 1.06, panX=0.02), "effects": ["dim"]})
add(2, {"setting": "bedroom", "time": "night", "characters": [{"id": "mom", "x": 0.44, "y": 0.6, "action": "lie", "mood": "sleeping"}],
        "text": [T("zzz", S(2) + 0.4, x=0.22, y=0.38)], "sfx": [F("snore", S(2), 0.3)], "camera": cam(1.0, 1.05)})
add(3, {"setting": "bedroom", "time": "night", "characters": [you(x=0.44, y=0.6, action="lie", mood="sleepy")],
        "props": [{"type": "lamp", "x": 0.6, "y": 0.66}], "camera": cam(1.1, 1.16)})
add(4, {"setting": "void", "characters": [you(**CLOSE, mood="sad")], "camera": cam(1.0, 1.08)})
add(5, {"setting": "void", "characters": [you(**CLOSE, mood="shocked", action="shake")],
        "text": [T("GRRRR", S(5), "title", 0.78, 0.35)], "effects": ["shake"], "sfx": [F("thud", S(5), 0.6), F("boom", S(5), 0.35)]})
add(6, {"setting": "void", "text": [T("LOUDLY.", S(6), "big", 0.5, 0.45, color="#ffcf4a")], "effects": ["flash"], "sfx": [F("thud", S(6), 0.7)]})
add(7, {"setting": "void", "characters": [you(**CLOSE, mood="scared")],
        "text": [T("a tiny angry bear", wt(7, "tiny"), "speech", 0.5, 0.18)], "camera": cam(1.05, 1.12)})
add(8, {"setting": "void", "characters": [you(x=0.32, y=0.98, scale=1.8, mood="thinking")],
        "props": [{"type": "question", "x": 0.7, "y": 0.5, "at": S(8) + 0.8}], "sfx": [F("pop", S(8) + 0.8, 0.3)]})
add(9, {"setting": "void", "props": [{"type": "chips", "x": 0.5, "y": 0.72, "scale": 2.2, "glow": True}],
        "text": [T("1 BAG OF CHIPS", wt(9, "chips"), "title", 0.5, 0.16)], "sfx": [F("chime", wt(9, "chips"), 0.35)], "camera": cam(1.0, 1.08)})
add(10, kitchen(props=[SHELF_BAG], camera=cam(1.4, 1.5, panX=-0.1, panY=-0.08), text=[T("top shelf", S(10), "label", 0.3, 0.2)]))
add(11, kitchen(props=[SHELF_BAG], camera=cam(1.5, 1.6, panX=-0.1, panY=-0.08), text=[T("behind the cereal", S(11), "label", 0.3, 0.2)]))
add(12, {"setting": "void", "text": [T("NOT A SNACK.", S(12), "big", 0.5, 0.45)], "sfx": [F("pop", S(12), 0.3)]})
add(13, {"setting": "void", "characters": [you(**CLOSE, mood="angry")],
         "text": [T("A MISSION.", wt(13, "mission"), "title", 0.5, 0.15)], "effects": ["flash"], "sfx": [F("sting", wt(13, "mission"), 0.4)]})
# --- Sneaking
add(14, {"setting": "bedroom", "time": "night", "characters": [you(x=0.42, toX=0.6, action="walk", mood="scared")], "camera": cam(1.0, 1.05), "sfx": [F("swoosh", S(14), 0.25)]})
add(15, {"setting": "bedroom", "time": "night", "characters": [you(x=0.6, mood="shocked")], "camera": cam(1.5, 1.6, panY=0.18),
         "text": [T("cold!", wt(15, "cold"), "speech", 0.5, 0.45)]})
add(16, {"setting": "void", "characters": [you(**CLOSE, mood="scared")], "sfx": [F("heartbeat", S(16), 0.5)], "camera": cam(1.0, 1.08)})
add(17, {"setting": "livingroom", "time": "night", "characters": [you(x=0.2, toX=0.32, action="walk", mood="scared")], "text": [T("step", S(17), "speech", 0.26, 0.25)], "sfx": [F("tick", S(17), 0.4)]})
add(18, {"setting": "livingroom", "time": "night", "characters": [you(x=0.32, toX=0.44, action="walk", mood="scared")], "text": [T("step", S(18), "speech", 0.4, 0.25)], "sfx": [F("tick", S(18), 0.4)]})
add(19, {"setting": "livingroom", "time": "night", "characters": [you(x=0.44, mood="shocked", action="shake")],
         "text": [T("CREAK", wt(19, "creaks"), "title", 0.44, 0.18, color="#ff4d4d")], "effects": ["shake"], "sfx": [F("creak", wt(19, "creaks"), 0.7)], "camera": cam(1.1, 1.18)})
add(20, {"setting": "void", "characters": [you(**CLOSE, mood="scared")], "text": [T("FREEZE", S(20), "big", 0.8, 0.35)], "sfx": [F("heartbeat", S(20), 0.6)]})
add(21, {"setting": "livingroom", "time": "night", "characters": [you(x=0.44, mood="scared")], "camera": cam(1.0, 1.03), "effects": ["dim"]})
add(22, {"setting": "bedroom", "time": "night", "characters": [{"id": "dad", "x": 0.44, "y": 0.6, "action": "lie", "mood": "sleeping"}],
         "sfx": [F("snore", S(22), 0.3)], "camera": cam(1.0, 1.05)})
add(23, kitchen(characters=[you(x=0.95, toX=0.42, action="walk", mood="scared", facing=-1)], sfx=[F("whoosh", S(23), 0.3)]))
add(24, kitchen(props=[SHELF_BAG], characters=[you(x=0.42, action="reach", mood="thinking", facing=-1)], camera=cam(1.15, 1.22, panX=-0.06)))
add(25, kitchen(props=[SHELF_BAG], characters=[you(x=0.42, action="reach", mood="happy", facing=-1)], camera=cam(1.4, 1.5, panX=-0.1, panY=-0.06)))
# --- Crinkle!
add(26, {"setting": "void", "props": [{"type": "chips", "x": 0.5, "y": 0.74, "scale": 2.0, "at": S(26)}],
         "text": [T("CRINKLE", S(26), "big", 0.5, 0.3, color="#ffcf4a")], "effects": ["shake", "flash"], "sfx": [F("crinkle", S(26), 0.9)]})
add(27, {"setting": "void", "characters": [you(**CLOSE, mood="shocked", action="shake")], "effects": ["shake"], "sfx": [F("boom", S(27), 0.35)]})
add(28, {"setting": "sky", "time": "night", "text": [T("FIREWORKS", wt(28, "fireworks"), "title", 0.5, 0.3), T("+ THUNDER", wt(28, "thunderstorm"), "title", 0.5, 0.45, color="#ff4d4d")],
         "effects": ["flash", "shake"], "sfx": [F("boom", wt(28, "fireworks"), 0.5), F("boom", wt(28, "thunderstorm"), 0.6)]})
add(29, {"setting": "livingroom", "time": "night", "props": [{"type": "dog", "x": 0.5, "y": 0.78, "scale": 1.4}], "camera": cam(1.1, 1.2),
         "text": [T("!", wt(29, "lifts"), "title", 0.6, 0.38)], "sfx": [F("sting", wt(29, "lifts"), 0.35)]})
add(30, kitchen(props=[bag(0.3, 0.66, 0.6)], characters=[you(x=0.4, mood="scared", facing=-1)], camera=cam(1.0, 1.04)))
add(31, kitchen(props=[bag(0.3, 0.66, 0.6)], characters=[you(x=0.4, mood="scared", facing=-1)], camera=cam(1.3, 1.36, panX=-0.06), sfx=[F("heartbeat", S(31), 0.5)]))
add(32, {"setting": "void", "text": [T("10 SECONDS", S(32), "big", 0.5, 0.45)], "sfx": [F("tick", S(32), 0.5)]})
add(33, {"setting": "void", "text": [T("20", S(33), "big", 0.5, 0.45, color="#ffcf4a")], "sfx": [F("tick", S(33), 0.5)]})
add(34, {"setting": "livingroom", "time": "night", "props": [{"type": "dog", "x": 0.5, "y": 0.78, "scale": 1.4}], "camera": cam(1.2, 1.1),
         "text": [T("zzz", wt(34, "down"), "speech", 0.62, 0.42)], "sfx": [F("snore", S(34) + 0.5, 0.25)]})
# --- Plan 1: slow motion
add(35, {"setting": "void", "characters": [you(**CLOSE, mood="thinking")], "sfx": [F("click", S(35), 0.4)]})
add(36, {"setting": "void", "text": [T("NEW PLAN", S(36), "big", 0.5, 0.42)], "sfx": [F("pop", S(36), 0.3)]})
add(37, {"setting": "void", "text": [T("SLOW MOTION", S(37), "title", 0.5, 0.45)], "effects": ["blur-in"], "sfx": [F("rewind", S(37), 0.3)]})
add(38, kitchen(props=[bag(0.56, 0.72, 0.9)], characters=[you(x=0.62, action="reach", mood="scared", facing=-1)], camera=cam(1.15, 1.25),
                 text=[T("1 mm", wt(38, "millimeter"), "label", 0.5, 0.25)]))
for k, w in [(39, "Crinkle"), (40, "Crackle"), (41, "Crinkle")]:
    xs = {39: 0.3, 40: 0.7, 41: 0.5}[k]
    add(k, {"setting": "void", "props": [{"type": "chips", "x": 0.5, "y": 0.75, "scale": 1.8, "at": S(k)}],
            "text": [T(w.upper(), S(k), "title", xs, 0.2 + (k - 39) * 0.05)], "effects": ["shake"], "sfx": [F("crinkle", S(k), 0.8)]})
add(42, {"setting": "void", "props": [{"type": "clock", "x": 0.3, "y": 0.72, "scale": 1.2, "spin": 40}],
         "text": [T("10 MIN LATER", S(42), "title", 0.66, 0.4)], "sfx": [F("rewind", S(42), 0.3)]})
add(43, kitchen(props=[bag(0.56, 0.72, 0.9)], characters=[you(x=0.62, action="shake", mood="scared", facing=-1)], camera=cam(1.3, 1.4)))
add(44, {"setting": "void", "characters": [you(**CLOSE, mood="sad")], "text": [T("*sweating*", S(44), "speech", 0.75, 0.3)], "camera": cam(1.05, 1.12)})
# --- Plan 2: towel burrito
add(45, {"setting": "void", "text": [T("PLAN 2", S(45), "big", 0.5, 0.42)], "sfx": [F("pop", S(45), 0.3)]})
add(46, kitchen(props=[bag(0.56, 0.72, 0.9)], characters=[you(x=0.62, mood="happy", facing=-1)], camera=cam(1.1, 1.16),
                 text=[T("towel burrito", wt(46, "burrito"), "label", 0.5, 0.22)], sfx=[F("swoosh", wt(46, "towel"), 0.3)]))
add(47, {"setting": "void", "props": [{"type": "chips", "x": 0.5, "y": 0.75, "scale": 1.8, "at": S(47)}], "effects": ["shake"],
         "sfx": [F("crinkle", S(47), 0.8)], "text": [T("NOPE.", S(47), "title", 0.8, 0.3, color="#ff4d4d")]})
add(48, {"setting": "void", "characters": [you(**CLOSE, mood="sad")],
         "text": [T("a crinkly burrito", wt(48, "crinkly"), "speech", 0.5, 0.18)], "sfx": [F("crinkle", wt(48, "crinkly"), 0.5)]})
# --- Plan 3: fridge
FRIDGE_LIGHT = {"type": "lightbulb", "x": 0.81, "y": 0.6, "scale": 0.01, "glow": True}
add(49, {"setting": "void", "text": [T("PLAN 3", S(49), "big", 0.5, 0.42)], "sfx": [F("pop", S(49), 0.3)]})
add(50, kitchen(props=[dict(FRIDGE_LIGHT, at=wt(50, "fridge"))], characters=[you(x=0.66, mood="thinking")], camera=cam(1.0, 1.06, panX=0.05),
                 text=[T("hmmmm", wt(50, "hum"), "speech", 0.82, 0.22)], sfx=[F("door", wt(50, "fridge"), 0.5)]))
add(51, kitchen(props=[dict(FRIDGE_LIGHT, scale=0.01)], characters=[you(x=0.7, mood="shocked")], camera=cam(1.3, 1.4, panX=0.12), effects=["flash"],
                 sfx=[F("sting", wt(51, "spotlight"), 0.35)]))
add(52, {"setting": "void", "characters": [you(**CLOSE, mood="scared")], "props": [dict(FRIDGE_LIGHT, x=0.8, y=0.4)], "text": [T("guilty", S(52), "label", 0.25, 0.3)]})
add(53, {"setting": "void", "characters": [you(**CLOSE, mood="sad")], "props": [dict(FRIDGE_LIGHT, x=0.8, y=0.4)], "text": [T("very guilty", S(53), "label", 0.25, 0.3)]})
add(54, kitchen(props=[bag(0.56, 0.72, 0.9), dict(FRIDGE_LIGHT)], characters=[you(x=0.62, action="reach", mood="angry", facing=-1)], camera=cam(1.2, 1.3),
                 sfx=[F("heartbeat", S(54), 0.5)]))
add(55, {"setting": "void", "characters": [you(**CLOSE, mood="scared")], "camera": cam(1.0, 1.04), "sfx": [F("heartbeat", S(55), 0.5)]})
add(56, {"setting": "void", "text": [T("1", S(56), "big", 0.5, 0.45)], "sfx": [F("tick", S(56), 0.6)]})
add(57, {"setting": "void", "text": [T("2", S(57), "big", 0.5, 0.45)], "sfx": [F("tick", S(57), 0.6)]})
add(58, {"setting": "void", "text": [T("3", S(58), "big", 0.5, 0.45, color="#ff4d4d")], "sfx": [F("tick", S(58), 0.6)]})
add(59, {"setting": "void", "props": [{"type": "chips-open", "x": 0.5, "y": 0.75, "scale": 2.0, "at": S(59)}],
         "text": [T("RIIIP!", S(59), "big", 0.5, 0.25, color="#ff4d4d")], "effects": ["flash", "shake"], "sfx": [F("rip", S(59), 0.9), F("boom", S(59), 0.4)]})
# --- Chaos
add(60, {"setting": "street", "time": "night", "props": [{"type": "lamp", "x": 0.7, "y": 0.6, "at": wt(60, "light"), "glow": True}],
         "camera": cam(1.0, 1.06), "sfx": [F("click", wt(60, "light"), 0.5)]})
add(61, {"setting": "street", "time": "night", "props": [{"type": "car", "x": 0.5, "y": 0.86, "scale": 1.3}],
         "text": [T("WEE-OOO WEE-OOO", S(61), "title", 0.5, 0.2, color="#ff4d4d")], "effects": ["red", "shake"], "sfx": [F("caralarm", S(61), 0.45)]})
add(62, {"setting": "livingroom", "time": "night", "props": [{"type": "dog", "x": 0.5, "y": 0.78, "scale": 1.4}], "camera": cam(1.1, 1.2),
         "text": [T("!!", S(62), "title", 0.62, 0.38)], "sfx": [F("bark", S(62) + 0.3, 0.6)]})
add(63, {"setting": "livingroom", "time": "night", "props": [{"type": "cat", "x": 0.4, "y": 0.78, "scale": 1.3}], "effects": ["shake"],
         "text": [T("THUD", wt(63, "falls"), "title", 0.55, 0.3)], "sfx": [F("thud", wt(63, "falls"), 0.7)]})
add(64, kitchen(props=[bag(0.53, 0.68, 0.7, open_=True)], characters=[you(x=0.45, mood="scared", action="shake")], camera=cam(1.0, 1.08),
                 text=[T("CAUGHT!", wt(64, "criminal"), "title", 0.5, 0.18, color="#ff4d4d")], sfx=[F("heartbeat", S(64), 0.5)]))
# --- Twist
add(65, kitchen(props=[bag(0.53, 0.68, 0.7, open_=True)], characters=[you(x=0.45, mood="shocked")], camera=cam(1.2, 1.25), effects=["dim"],
                 text=[T("click", wt(65, "click"), "speech", 0.75, 0.25)], sfx=[F("click", wt(65, "click"), 0.7)]))
add(66, {"setting": "kitchen", "time": "day", "props": [bag(0.53, 0.68, 0.7, open_=True)], "characters": [you(x=0.45, mood="shocked", action="shake")],
         "effects": ["flash"], "sfx": [F("sting", S(66), 0.45)], "camera": cam(1.0, 1.05)})
LIT = {"setting": "kitchen", "time": "day"}
add(67, dict(LIT, characters=[{"id": "mom", "x": 0.78, "mood": "angry", "facing": -1}, you(x=0.3, mood="scared")], camera=cam(1.0, 1.05),
             sfx=[F("boom", S(67), 0.35)]))
add(68, dict(LIT, characters=[{"id": "mom", "x": 0.72, "mood": "angry", "facing": -1}, {"id": "dad", "x": 0.86, "mood": "angry", "facing": -1}, you(x=0.3, mood="scared")],
             camera=cam(1.05, 1.08), sfx=[F("pop", S(68), 0.3)]))
FAM = [{"id": "mom", "x": 0.555, "facing": -1}, {"id": "dad", "x": 0.69, "facing": -1}, {"id": "sister", "x": 0.82, "facing": -1}]
def fam(mood="angry", **extra):
    out = []
    for c in FAM:
        d = dict(c, mood=mood); d.update(extra.get(c["id"], {})); out.append(d)
    return out
add(69, dict(LIT, characters=fam() + [you(x=0.28, mood="scared")], camera=cam(1.08, 1.1), sfx=[F("pop", S(69), 0.3)]))
add(70, dict(LIT, characters=fam("neutral") + [you(x=0.28, mood="scared", action="shake")], camera=cam(1.0, 1.04), sfx=[F("heartbeat", S(70), 0.5)]))
add(71, {"setting": "void", "characters": [you(**CLOSE, mood="scared")], "camera": cam(1.0, 1.08), "sfx": [F("heartbeat", S(71), 0.6)]})
add(72, {"setting": "void", "characters": [you(**CLOSE, mood="thinking")], "props": [{"type": "question", "x": 0.75, "y": 0.45, "at": S(72) + 0.6}], "sfx": [F("pop", S(72) + 0.6, 0.3)]})
HELD = {"jar": {"type": "jar", "x": 0.487, "y": 0.73, "scale": 0.7}, "salsa": {"type": "salsa", "x": 0.622, "y": 0.73, "scale": 0.7}, "ice": {"type": "icecream", "x": 0.752, "y": 0.73, "scale": 0.6}}
add(73, dict(LIT, characters=[{"id": "mom", "x": 0.5, "y": 0.98, "scale": 1.8, "facing": -1, "mood": "shocked"}], props=[{"type": "jar", "x": 0.28, "y": 0.8, "scale": 1.5, "at": wt(73, "cookie")}],
             text=[T("COOKIES", wt(73, "cookie"), "title", 0.76, 0.3)], sfx=[F("ding", wt(73, "cookie"), 0.35)]))
add(74, dict(LIT, characters=[{"id": "dad", "x": 0.5, "y": 0.98, "scale": 1.8, "facing": -1, "mood": "shocked"}], props=[{"type": "salsa", "x": 0.28, "y": 0.8, "scale": 1.6, "at": wt(74, "salsa")}],
             text=[T("SALSA", wt(74, "salsa"), "title", 0.76, 0.3)], sfx=[F("ding", wt(74, "salsa"), 0.35)]))
add(75, dict(LIT, characters=[{"id": "sister", "x": 0.5, "y": 0.98, "scale": 1.8, "facing": -1, "mood": "shocked"}], props=[{"type": "icecream", "x": 0.26, "y": 0.8, "scale": 1.4, "at": wt(75, "ice")}],
             text=[T("ICE CREAM", wt(75, "ice"), "title", 0.76, 0.3)], sfx=[F("ding", wt(75, "ice"), 0.35)]))
add(76, dict(LIT, characters=fam("scared") + [you(x=0.28, mood="shocked")], props=list(HELD.values()), camera=cam(1.0, 1.05)))
add(77, {"setting": "void", "text": [T("THEY WERE SNEAKING TOO", wt(77, "sneaking"), "title", 0.5, 0.42)], "effects": ["flash"], "sfx": [F("sting", wt(77, "sneaking"), 0.45)]})
add(78, dict(LIT, characters=[{"id": "dad", "x": 0.5, "y": 0.98, "scale": 1.8, "facing": -1, "mood": "thinking"}], text=[T("*ahem*", S(78) + 0.6, "speech", 0.75, 0.25)], camera=cam(1.0, 1.06)))
add(79, dict(LIT, characters=[{"id": "dad", "x": 0.5, "y": 0.98, "scale": 1.8, "facing": -1, "mood": "neutral"}], text=[T("So...", S(79), "speech", 0.75, 0.25)], camera=cam(1.06, 1.1)))
add(80, dict(LIT, characters=fam("happy") + [you(x=0.28, mood="shocked")], props=list(HELD.values()) + [bag(0.36, 0.68, 0.5, open_=True)],
             text=[T("Share those?", S(80) + 0.3, "speech", 0.78, 0.18)], camera=cam(1.0, 1.05)))
# --- Ending
FLOOR = [you(x=0.3, mood="happy"), {"id": "mom", "x": 0.45, "mood": "happy"}, {"id": "dad", "x": 0.6, "mood": "happy", "facing": -1}, {"id": "sister", "x": 0.75, "mood": "happy", "facing": -1}]
add(81, kitchen(characters=FLOOR, props=[{"type": "lamp", "x": 0.12, "y": 0.78, "glow": True}], text=[T("5 MIN LATER", S(81), "label", 0.5, 0.15)],
                 camera=cam(1.0, 1.05), sfx=[F("whoosh", S(81), 0.3)]))
add(82, {"setting": "void", "props": [{"type": "chips-open", "x": 0.5, "y": 0.78, "scale": 2.2}], "camera": cam(1.0, 1.15), "sfx": [F("riser", S(82), 0.3)]})
add(83, {"setting": "void", "text": [T("90% AIR", S(83) + 0.5, "big", 0.5, 0.42)], "sfx": [F("swoosh", S(83), 0.3)]})
add(84, {"setting": "void", "text": [T("4 CHIPS", wt(84, "four"), "big", 0.5, 0.42, color="#ffcf4a")], "sfx": [F("pop", wt(84, "four"), 0.35)]})
add(85, {"setting": "void", "characters": [you(**CLOSE, mood="sad")], "text": [T("FOUR.", S(85), "title", 0.8, 0.35)], "sfx": [F("sting", S(85), 0.3)]})
add(86, kitchen(characters=FLOOR, camera=cam(1.2, 1.3, panX=-0.06), sfx=[F("pop", S(86), 0.3)]))
add(87, kitchen(characters=[you(x=0.3, mood="happy"), {"id": "mom", "x": 0.45, "mood": "shocked", "facing": -1}, {"id": "dad", "x": 0.6, "mood": "shocked", "facing": -1}, {"id": "sister", "x": 0.75, "mood": "shocked", "facing": -1}],
                 camera=cam(1.1, 1.15), sfx=[F("heartbeat", S(87), 0.4)]))
add(88, {"setting": "void", "characters": [you(**CLOSE, mood="happy")], "camera": cam(1.0, 1.1)})
add(89, {"setting": "void", "text": [T("CRUNCH", S(89), "big", 0.5, 0.42, color="#ffcf4a")], "effects": ["flash", "shake"], "sfx": [F("crunch", S(89), 1.0), F("boom", S(89), 0.5)]})
add(90, {"setting": "void", "characters": [you(**CLOSE, mood="shocked")], "effects": ["shake"], "text": [T("LOUDEST", wt(90, "loudest"), "title", 0.8, 0.3, color="#ff4d4d")]})
add(91, {"setting": "livingroom", "time": "night", "props": [{"type": "dog", "x": 0.5, "y": 0.78, "scale": 1.4}], "text": [T("WOOF!", S(91), "title", 0.62, 0.35)],
         "effects": ["shake"], "sfx": [F("bark", S(91), 0.7)]})
add(92, {"setting": "street", "time": "night", "props": [{"type": "car", "x": 0.5, "y": 0.86, "scale": 1.3}], "effects": ["red"], "sfx": [F("caralarm", wt(92, "alarm"), 0.4)]})
add(93, {"setting": "void", "props": [{"type": "chips-open", "x": 0.5, "y": 0.78, "scale": 1.8}], "camera": cam(1.0, 1.06)})
add(94, kitchen(characters=fam("happy") + [you(x=0.28, mood="sad")], camera=cam(1.0, 1.05)))
add(95, {"setting": "void", "characters": [you(x=0.32, y=0.98, scale=1.8, mood="thinking")],
         "text": [T("TOMORROW:", S(95) + 0.2, "label", 0.72, 0.3), T("CRACKERS.", wt(95, "crackers"), "title", 0.72, 0.45)], "sfx": [F("ding", wt(95, "crackers"), 0.35)]})
add(0, {"setting": "void", "text": [T("THE END?", W[-1]["end"] + 0.4, "title", 0.5, 0.45)], "sfx": [F("crinkle", W[-1]["end"] + 1.0, 0.5)]},
    start=W[-1]["end"] + 0.3, note="End card")
plan = {"title": "Trying to Open a Chip Bag Quietly at 3 AM", "duration": round(W[-1]["end"] + 3.0, 2), "audio": "", "captions": True,
        "music": {"src": "sfx/ambient.mp3", "volume": 0.07}, "scenes": sorted(scenes, key=lambda s: s["start"])}
json.dump(plan, open(D + "/plan.json", "w"), indent=1)
print(len(scenes), "scenes")
