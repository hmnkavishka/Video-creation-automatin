"""Build plan.json for "Your Raise Isn't a Raise" from words.json.
   python3 videos/<slug>/make_plan.py videos/<slug>"""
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
def wt(i, word, n=1):
    k = 0
    for x in sents[i]:
        if word.lower() in x["word"].lower():
            k += 1
            if k == n: return x["start"]
    raise KeyError((i, word))
scenes = []
def add(i, sc, start=None, note=None):
    sc["start"] = round(start if start is not None else S(i), 3)
    sc["note"] = note or " ".join(x["word"] for x in sents[i])
    scenes.append(sc)
def T(text, at, style="speech", x=0.5, y=0.2, **k):
    d = {"text": text, "at": round(at, 3), "style": style, "x": x, "y": y}; d.update(k); return d
def F(name, at, volume=0.4): return {"name": name, "at": round(at, 3), "volume": volume}
def cam(a, b, **k):
    d = {"zoomFrom": a, "zoomTo": b}; d.update(k); return d
def you(**k):
    d = {"id": "you", "x": 0.5}; d.update(k); return d
def P(type, x, y, **k):
    d = {"type": type, "x": x, "y": y}; d.update(k); return d
CLOSE = dict(x=0.5, y=0.98, scale=1.8)
CL_L = dict(x=0.28, y=0.98, scale=1.8)
CL_R = dict(x=0.74, y=0.98, scale=1.8)
NIGHT = {"time": "night"}
def room(setting, **k):
    d = {"setting": setting, "time": "night"}; d.update(k); return d
def void(**k):
    d = {"setting": "void"}; d.update(k); return d

# ---------------- charts
def bars_now(i_at, wages, prices, wages_at, prices_at, title, mx, prices_color="cool", note="Source: USAFacts / BLS"):
    return {"type": "bars", "at": i_at, "title": title, "max": mx, "note": note,
            "bars": [{"label": "WAGES", "value": wages, "color": "warm", "at": wages_at},
                     {"label": "PRICES", "value": prices, "color": prices_color, "at": prices_at}]}

NOM = [[2006, 685], [2008, 725], [2010, 763], [2012, 800], [2014, 840], [2016, 880], [2018, 935], [2020, 1026], [2021, 1050], [2022, 1117], [2024, 1200], [2026, 1301]]
REAL = [[2006, 1156], [2008, 1136], [2010, 1185], [2012, 1174], [2014, 1196], [2016, 1236], [2018, 1255], [2020, 1351], [2021, 1310], [2022, 1272], [2024, 1292], [2026, 1301]]
def long_chart(at, nom_at=None, real_at=None, marks=()):
    series = []
    if nom_at is not None: series.append({"label": "", "color": "warm", "points": NOM, "at": nom_at, "drawSec": 1.6})
    if real_at is not None: series.append({"label": "", "color": "cool", "points": REAL, "at": real_at, "drawSec": 1.6})
    return {"type": "line", "at": at, "title": "AVERAGE US WEEKLY WAGE", "note": "Endpoints: USAFacts · path between them approximate",
            "xRange": [2006, 2026], "yRange": [450, 1450], "yTicks": [700, 1000, 1300], "yPrefix": "$",
            "xLabels": [{"x": 2006, "label": "2006"}, {"x": 2011, "label": "2011"}, {"x": 2016, "label": "2016"}, {"x": 2021, "label": "2021"}, {"x": 2026, "label": "2026"}],
            "series": series, "marks": list(marks)}

IDX = [[0, 100], [3, 99.2], [6, 98.6], [9, 98.0], [12, 97.6], [15, 97.0], [17, 96.6], [20, 96.9], [24, 97.4], [28, 97.9], [32, 98.3], [36, 98.6], [40, 98.9], [44, 99.0], [48, 99.1], [52, 99.2], [56, 99.0], [60, 98.8], [64, 98.6]]

def formula(at, lines, title=None, **k):
    d = {"type": "formula", "at": at, "lines": lines}
    if title: d["title"] = title
    d.update(k); return d
def L(text, at, color=None, size=84, font="ui"):
    d = {"text": text, "at": round(at, 3), "size": size, "font": font}
    if color: d["color"] = color
    return d

# ================= HOOK
add(0, room("office", characters=[you(x=0.38, action="jump", mood="happy"), {"id": "boss", "x": 0.66, "mood": "happy", "facing": -1}],
            props=[P("payslip", 0.5, 0.42, label="+3.6%", at=wt(0, "raise"), glow=True)],
            sfx=[F("ding", wt(0, "raise"), 0.4)], camera=cam(1.0, 1.06)))
add(1, void(characters=[you(**CLOSE, mood="shocked", action="shake")],
            text=[T("STILL POORER", wt(1, "poorer"), "title", 0.5, 0.17, color="#ff4d4d")],
            effects=["shake", "red"], sfx=[F("sting", wt(1, "poorer"), 0.45)], camera=cam(1.02, 1.1)))
add(2, void(props=[P("clock", 0.3, 0.68, scale=1.4, spin=30)], characters=[you(x=0.72, mood="thinking", facing=-1)],
            text=[T("60 SECONDS", wt(2, "sixty"), "title", 0.36, 0.2)], sfx=[F("tick", wt(2, "sixty"), 0.5)], camera=cam(1.0, 1.05)))
add(3, room("livingroom", props=[P("lamp", 0.2, 0.66), P("phone", 0.62, 0.5, glow=True, at=wt(3, "check"))],
            characters=[you(x=0.5, mood="thinking")],
            text=[T("your number?", wt(3, "own"), "speech", 0.72, 0.24)], camera=cam(1.0, 1.06, panX=0.02)))
# ================= PROMISE
add(4, room("street", characters=[you(x=0.15, toX=0.38, action="walk", mood="happy"), {"id": "friend", "x": 0.55, "mood": "happy"},
                                    {"id": "sister", "x": 0.7, "mood": "happy", "facing": -1}, {"id": "stranger", "x": 0.86, "mood": "neutral", "facing": -1}],
            props=[P("payslip", 0.55, 0.32, scale=0.6, label="+3%"), P("payslip", 0.7, 0.3, scale=0.6, label="+4%")],
            text=[T("MILLIONS GET A RAISE", wt(4, "millions"), "label", 0.5, 0.16)], sfx=[F("whoosh", S(4), 0.3)], camera=cam(1.0, 1.05)))
add(4, room("bedroom", props=[P("phone", 0.5, 0.5, glow=True, scale=1.1)], characters=[you(x=0.36, mood="thinking")],
            text=[T("Why does this feel\nexactly the same?", wt(4, "Why"), "speech", 0.64, 0.22)], camera=cam(1.05, 1.12)), start=wt(4, "open"))
add(5, void(characters=[you(**CL_L, mood="sad")], text=[T("NOT IN YOUR HEAD", S(5) + 0.2, "label", 0.7, 0.4)], camera=cam(1.0, 1.06)))
add(6, void(props=[P("lightbulb", 0.5, 0.62, scale=1.6, glow=True)], sfx=[F("pop", S(6) + 0.3, 0.35)], camera=cam(1.0, 1.06),
            text=[T("1 NUMBER", wt(6, "number"), "title", 0.5, 0.17)]))
add(7, room("classroom", characters=[{"id": "dad", "x": 0.3, "mood": "happy", "action": "wave"}, you(x=0.72, mood="thinking", facing=-1)],
            text=[T("ECONOMISTS", S(7), "label", 0.3, 0.2)], camera=cam(1.0, 1.05)))
add(7, void(props=[P("payslip", 0.5, 0.7, scale=2.0, label="$$$"), P("x-mark", 0.5, 0.68, at=wt(7, "payslip"), scale=1.2)],
            sfx=[F("error", wt(7, "payslip"), 0.3)], camera=cam(1.0, 1.05)), start=wt(7, "but"))
add(8, void(text=[T("REAL WAGE", wt(8, "real"), "big", 0.5, 0.44, color="#ffcf4a")], effects=["flash"], sfx=[F("chime", wt(8, "real"), 0.4)], camera=cam(1.0, 1.06)))
add(9, void(characters=[you(x=0.18, mood="happy", facing=1)], camera=cam(1.0, 1.04),
            text=[T("3 THINGS", S(9) + 0.2, "title", 0.58, 0.17),
                  T("1. This year", wt(9, "happened"), "label", 0.58, 0.34),
                  T("2. Twenty years", wt(9, "twenty"), "label", 0.58, 0.47),
                  T("3. Your own number", wt(9, "formula"), "label", 0.58, 0.6)],
            sfx=[F("pop", wt(9, "happened"), 0.3), F("pop", wt(9, "twenty"), 0.3), F("pop", wt(9, "formula"), 0.3)]))
add(10, room("livingroom", props=[P("lamp", 0.2, 0.66), P("tv", 0.7, 0.55, glow=True)], characters=[you(x=0.45, mood="happy", action="wave")],
             text=[T("SOURCES IN THE DESCRIPTION", wt(10, "sources"), "label", 0.5, 0.17)], camera=cam(1.0, 1.05)))
# ================= POINT 1
add(11, room("livingroom", props=[P("tv", 0.5, 0.58, glow=True, scale=1.5)], characters=[you(x=0.2, mood="neutral", dim=True)],
             text=[T("THE HEADLINE", wt(11, "headline"), "title", 0.5, 0.17)], sfx=[F("whoosh", S(11), 0.35)], camera=cam(1.0, 1.08)))
BAR1 = bars_now(S(12), 3.6, 3.7, S(12) + 1.2, 99999, "US · SEP 2025 → SEP 2026", 4.6)
add(12, void(chart=BAR1, sfx=[F("pop", wt(12, "3.6"), 0.35)], camera=cam(1.0, 1.04)))
BAR1b = dict(BAR1); BAR1b["bars"] = [dict(BAR1["bars"][0], at=S(12)), dict(BAR1["bars"][1], at=wt(13, "3.7"))]; BAR1b["at"] = S(12)
add(13, void(chart=BAR1b, sfx=[F("pop", wt(13, "3.7"), 0.35)], camera=cam(1.03, 1.07)))
add(14, room("office", characters=[you(x=0.4, mood="happy", action="jump")], props=[P("payslip", 0.62, 0.45, label="+3.6%", glow=True)],
             text=[T("ON PAPER: A RAISE", S(14) + 0.3, "label", 0.5, 0.17)], camera=cam(1.0, 1.06)))
add(15, void(props=[P("money", 0.25, 0.7, scale=1.2), P("money", 0.75, 0.7, scale=1.2)],
             text=[T("$0", wt(15, "$1,300"), "counter", 0.5, 0.42, to=1300), T("per week", wt(15, "$1,300") + 0.4, "speech", 0.5, 0.62)],
             sfx=[F("cash", wt(15, "$1,300"), 0.45)], camera=cam(1.0, 1.05)))
add(16, room("kitchen", props=[P("cart", 0.6, 0.78, scale=1.3), P("arrow-up", 0.82, 0.55, at=wt(16, "faster"))], characters=[you(x=0.3, mood="shocked")],
             text=[T("PRICES RISE FASTER", wt(16, "prices"), "title", 0.5, 0.17, color="#ff4d4d")], camera=cam(1.0, 1.06)))
add(17, room("kitchen", props=[P("cart", 0.62, 0.78, scale=1.0)], characters=[you(x=0.38, mood="sad", action="reach")],
             text=[T("same pay, buys less", wt(17, "buys"), "speech", 0.5, 0.2)], camera=cam(1.08, 1.14, panX=-0.02)))
add(18, void(text=[T("NOMINAL", S(18) + 0.4, "title", 0.28, 0.4), T("vs", wt(18, "and"), "speech", 0.5, 0.41), T("REAL", wt(18, "real"), "title", 0.72, 0.4, color="#7f9fe0")],
             sfx=[F("pop", wt(18, "real"), 0.3)], camera=cam(1.0, 1.05)))
add(19, void(props=[P("payslip", 0.5, 0.74, scale=2.2, label="$1,300", glow=True)], text=[T("NOMINAL = YOUR PAYSLIP", S(19) + 0.2, "label", 0.5, 0.17)], camera=cam(1.0, 1.06)))
add(20, room("kitchen", props=[P("cart", 0.62, 0.78, scale=1.3, glow=True)], characters=[you(x=0.34, mood="thinking", action="reach")],
             text=[T("REAL = WHAT IT CAN BUY", S(20) + 0.2, "label", 0.5, 0.17)], camera=cam(1.0, 1.06, panX=0.02)))
add(21, void(characters=[you(**CL_R, mood="thinking", facing=-1)], text=[T("0.1", wt(21, "0.1"), "big", 0.32, 0.42), T("tiny?", wt(21, "tiny"), "speech", 0.32, 0.66)], camera=cam(1.0, 1.06)))
add(22, void(props=[P("calendar", 0.3, 0.7), P("calendar", 0.5, 0.7, at=S(22) + 0.4), P("calendar", 0.7, 0.7, at=S(22) + 0.8)],
             text=[T("NOT JUST ONE YEAR", S(22) + 0.2, "title", 0.5, 0.2)], sfx=[F("tick", S(22) + 0.4, 0.4)], camera=cam(1.0, 1.05)))
add(23, room("office", props=[P("tv", 0.5, 0.55, glow=True, scale=1.3)], characters=[{"id": "dad", "x": 0.25, "mood": "thinking"}, {"id": "stranger", "x": 0.78, "mood": "thinking", "facing": -1}],
             text=[T("RESEARCHERS", S(23) + 0.2, "label", 0.5, 0.17)], camera=cam(1.0, 1.05)))
add(23, void(props=[P("arrow-down", 0.3, 0.72, scale=1.4), P("calendar", 0.72, 0.72, scale=1.2)],
             text=[T("PAY < PRICES", wt(23, "below"), "title", 0.5, 0.2, color="#ff4d4d"), T("since April 2026", wt(23, "April"), "speech", 0.72, 0.36)],
             sfx=[F("heartbeat", wt(23, "below"), 0.45)], camera=cam(1.0, 1.06)), start=wt(23, "wage"))
add(24, void(props=[P("arrow-down", 0.78, 0.72, scale=1.6, at=wt(24, "fell"))], characters=[you(x=0.22, mood="sad")],
             text=[T("REAL WAGES · Q2 2026", S(24) + 0.3, "label", 0.5, 0.17), T("−0.4%", wt(24, "fell"), "big", 0.52, 0.45, color="#ff4d4d")],
             sfx=[F("sting", wt(24, "fell"), 0.4)], camera=cam(1.0, 1.06)))
add(25, void(props=[P("calendar", 0.5, 0.74, scale=1.4)], text=[T("FIRST DROP SINCE 2022", wt(25, "first"), "title", 0.5, 0.2, color="#ff4d4d")], camera=cam(1.0, 1.06)))
add(26, room("street", characters=[you(x=0.3, toX=0.55, action="walk", mood="happy")], text=[T("recovery…", S(26) + 0.3, "speech", 0.42, 0.22)], camera=cam(1.0, 1.04)))
add(26, room("street", characters=[you(x=0.55, action="fall", mood="shocked")], text=[T("SLIPPING", wt(26, "slipping"), "title", 0.55, 0.2, color="#ff4d4d")],
              sfx=[F("thud", wt(26, "slipping") + 0.3, 0.5)], camera=cam(1.05, 1.1)), start=wt(26, "started"))
# ================= POINT 2
add(27, {"setting": "space", "props": [P("globe", 0.5, 0.7, scale=1.4)], "text": [T("ZOOM OUT", wt(27, "zoom"), "big", 0.5, 0.3)],
         "sfx": [F("whoosh", wt(27, "zoom"), 0.45)], "camera": cam(1.25, 1.0)})
LC = S(28)
add(28, void(chart=long_chart(LC, marks=[{"x": 2006, "y": 685, "label": "$685", "at": wt(28, "$685"), "color": "warm", "dx": 70}]),
             sfx=[F("pop", wt(28, "$685"), 0.35)], camera=cam(1.0, 1.03)))
add(29, void(chart=long_chart(LC, nom_at=S(29), marks=[{"x": 2006, "y": 685, "label": "$685", "at": LC, "color": "warm", "dx": 70},
                                                      {"x": 2026, "y": 1301, "label": "$1,301", "at": wt(29, "$1,301"), "color": "warm", "dx": -60}]),
             camera=cam(1.03, 1.06)))
add(30, void(props=[P("payslip", 0.26, 0.74, scale=1.8, label="$1,301")], text=[T("+90%", wt(30, "90%"), "big", 0.64, 0.4, color="#ffcf4a"), T("on paper", wt(30, "paper"), "speech", 0.64, 0.62)],
             sfx=[F("cash", wt(30, "90%"), 0.45)], camera=cam(1.0, 1.06)))
add(31, void(characters=[you(**CLOSE, mood="happy", action="jump")], text=[T("Sounds great!", S(31), "speech", 0.5, 0.17)], camera=cam(1.0, 1.05)))
add(32, room("kitchen", props=[P("cart", 0.62, 0.78, scale=1.3)], characters=[you(x=0.34, mood="thinking")],
             text=[T("ADJUST FOR PRICES", S(32) + 0.1, "title", 0.5, 0.18)], sfx=[F("riser", S(32), 0.3)], camera=cam(1.0, 1.06)))
M685 = {"x": 2006, "y": 685, "label": "$685", "at": LC, "color": "warm", "dx": 70, "below": True}
M1301 = {"x": 2026, "y": 1301, "label": "$1,301", "at": LC, "color": "#ffffff", "dx": -60}
add(33, void(chart=long_chart(LC, nom_at=LC, real_at=S(33), marks=[M685, M1301, {"x": 2006, "y": 1156, "label": "$1,156", "at": wt(33, "$1,156"), "color": "cool", "dx": 90}]),
             sfx=[F("pop", wt(33, "$1,156"), 0.35)], camera=cam(1.0, 1.04)))
add(34, void(props=[P("x-mark", 0.5, 0.7, scale=1.6, at=wt(34, "90%") + 0.2)], text=[T("90%", S(34) + 0.3, "big", 0.5, 0.42)],
             sfx=[F("error", wt(34, "90%") + 0.2, 0.3)], camera=cam(1.0, 1.05)))
add(35, void(text=[T("12.5%", wt(35, "12.5%"), "big", 0.5, 0.42, color="#7f9fe0"), T("real, over 20 years", wt(35, "12.5%") + 0.5, "speech", 0.5, 0.66)],
             effects=["flash"], sfx=[F("boom", wt(35, "12.5%"), 0.4)], camera=cam(1.0, 1.08)))
add(36, void(props=[P("payslip", 0.3, 0.74, scale=1.9, label="+90%", glow=True)], text=[T("ON PAPER", S(36) + 0.2, "title", 0.68, 0.4)], camera=cam(1.0, 1.05)))
add(37, void(props=[P("cart", 0.3, 0.76, scale=1.5)], text=[T("IN REAL LIFE", wt(37, "real"), "title", 0.68, 0.32, color="#7f9fe0"), T("+12.5%", wt(37, "Twelve") + 0.2, "big", 0.68, 0.52, color="#7f9fe0")],
             camera=cam(1.0, 1.05)))
add(38, void(chart=long_chart(LC - 30, nom_at=LC - 30, real_at=LC - 30,
                              marks=[{"x": 2013, "y": 1000, "label": "INFLATION TOOK THIS", "at": wt(38, "inflation"), "color": "danger", "size": 56}]),
             sfx=[F("sting", wt(38, "inflation"), 0.3)], camera=cam(1.0, 1.05)))
add(39, void(characters=[you(**CLOSE, mood="scared")], text=[T("WORSE", wt(39, "worse"), "title", 0.5, 0.17, color="#ff4d4d")],
             sfx=[F("heartbeat", S(39), 0.5)], camera=cam(1.02, 1.1)))
add(40, void(chart=bars_now(S(40), 4.8, 9.1, wt(40, "4.8"), wt(40, "9.1"), "JUNE 2022 · YEAR ON YEAR", 10.5, prices_color="danger"),
             sfx=[F("pop", wt(40, "4.8"), 0.3), F("sting", wt(40, "9.1"), 0.4)], camera=cam(1.0, 1.04)))
add(41, void(text=[T("4+ POINTS", wt(41, "four"), "big", 0.5, 0.36, color="#ff4d4d"), T("in a single year", wt(41, "single"), "speech", 0.5, 0.6)],
             effects=["shake"], sfx=[F("boom", wt(41, "four"), 0.4)], camera=cam(1.0, 1.06)))
add(42, void(chart={"type": "line", "at": S(42), "title": "REAL WAGES · JAN 2021 = 100", "note": "Statista · shape approximate",
                    "xRange": [0, 64], "yRange": [95.5, 101], "yTicks": [96, 98, 100], "baseline": 100,
                    "xLabels": [{"x": 0, "label": "Jan 2021"}, {"x": 24, "label": "2023"}, {"x": 48, "label": "2025"}, {"x": 64, "label": "May 2026"}],
                    "series": [{"color": "cool", "points": IDX, "at": wt(42, "January"), "drawSec": 2.5}],
                    "marks": [{"x": 64, "y": 98.6, "label": "−1.4%", "at": wt(42, "1.4%"), "color": "danger", "below": True, "dx": -40}]},
             sfx=[F("tick", wt(42, "clock"), 0.4)], camera=cam(1.0, 1.04)))
add(43, room("office", props=[P("calendar", 0.72, 0.42)], characters=[you(x=0.4, mood="sad")],
             text=[T("LESS THAN 5 YEARS AGO", wt(43, "less"), "label", 0.5, 0.17)], camera=cam(1.0, 1.06)))
add(44, room("classroom", characters=[{"id": "dad", "x": 0.35, "mood": "thinking"}], props=[P("question", 0.62, 0.4, at=wt(44, "different"))],
             text=[T("ONE HONEST CAVEAT", S(44) + 0.2, "label", 0.5, 0.17)], camera=cam(1.0, 1.06)))
add(45, void(props=[P("check", 0.32, 0.66, at=wt(45, "caught"), scale=1.3), P("x-mark", 0.68, 0.66, at=wt(45, "haven't"), scale=1.1)],
             text=[T("caught up", wt(45, "caught"), "speech", 0.32, 0.3), T("not yet", wt(45, "haven't"), "speech", 0.68, 0.3)],
             sfx=[F("ding", wt(45, "caught"), 0.3), F("error", wt(45, "haven't"), 0.25)], camera=cam(1.0, 1.05)))
add(46, void(characters=[you(x=0.3, mood="happy", action="wave")], props=[P("globe", 0.7, 0.68, scale=1.1)],
             text=[T("THE BIG PICTURE", wt(46, "big"), "title", 0.5, 0.17)], camera=cam(1.0, 1.04)))
add(46, room("street", characters=[you(x=0.5, mood="scared", action="jump")], props=[P("arrow-down", 0.78, 0.6, scale=1.2)],
             text=[T("a hole pay can't climb out of", wt(46, "hole"), "speech", 0.5, 0.2)], sfx=[F("thud", wt(46, "hole"), 0.4)], camera=cam(1.05, 1.1)),
    start=wt(46, "price"))
# ================= POINT 3
add(47, void(characters=[you(**CLOSE, mood="neutral")], sfx=[F("swoosh", S(47), 0.3)], camera=cam(1.0, 1.03)))
add(48, void(props=[P("globe", 0.5, 0.7, scale=1.4), P("x-mark", 0.5, 0.68, at=wt(48, "averages"), scale=1.3)], text=[T("NATIONAL AVERAGES", S(48), "label", 0.5, 0.17)], camera=cam(1.0, 1.05)))
add(49, void(characters=[you(**CL_R, mood="happy", facing=-1)], text=[T("YOU ≠", wt(49, "not"), "big", 0.3, 0.36), T("AVERAGE", wt(49, "average"), "title", 0.3, 0.56)], camera=cam(1.0, 1.06)))
add(50, room("bedroom", props=[P("lamp", 0.62, 0.66), P("phone", 0.46, 0.45, glow=True)], characters=[you(x=0.3, mood="thinking")],
             text=[T("YOUR NUMBER", wt(50, "your"), "title", 0.58, 0.18)], sfx=[F("whoosh", S(50), 0.3)], camera=cam(1.0, 1.06)))
FT = S(51)
add(51, void(chart=formula(FT, [], title="THE FORMULA"), sfx=[F("chime", S(51), 0.35)], camera=cam(1.0, 1.03)))
add(52, void(chart=formula(FT, [L("REAL RAISE =", wt(52, "Real"), "accent", 120, "display"),
                                 L("(1 + raise) ÷ (1 + inflation)", wt(52, "divided"), size=76),
                                 L("− 1", wt(52, "minus"), size=96)], title="THE FORMULA"),
             sfx=[F("pop", wt(52, "Real"), 0.3), F("pop", wt(52, "divided"), 0.3), F("pop", wt(52, "minus"), 0.3)], camera=cam(1.03, 1.07)))
add(53, room("office", characters=[you(x=0.4, mood="thinking")], props=[P("lightbulb", 0.62, 0.38, glow=True)],
             text=[T("EXAMPLE", S(53) + 0.2, "label", 0.5, 0.17)], camera=cam(1.0, 1.05)))
add(54, void(props=[P("payslip", 0.68, 0.74, scale=1.9, label="+3%", at=wt(54, "3%"), glow=True)],
             text=[T("$50,000", wt(54, "$50,000"), "big", 0.32, 0.42), T("salary", wt(54, "$50,000") + 0.4, "speech", 0.32, 0.64)],
             sfx=[F("cash", wt(54, "$50,000"), 0.35), F("pop", wt(54, "3%"), 0.3)], camera=cam(1.0, 1.05)))
add(55, room("kitchen", props=[P("cart", 0.3, 0.78, scale=1.3), P("arrow-up", 0.5, 0.62)],
             text=[T("INFLATION", S(55) + 0.1, "title", 0.3, 0.2, color="#ff4d4d"), T("3.7%", wt(55, "3.7"), "big", 0.72, 0.4, color="#ff4d4d")], camera=cam(1.0, 1.06)))
CT = S(56)
CALC1 = [L("1.03 ÷ 1.037", wt(56, "1.03"), size=100), L("≈ 0.993", wt(56, "0.993"), "accent", 100)]
add(56, void(chart=formula(CT, CALC1, title="3% RAISE · 3.7% INFLATION"), camera=cam(1.0, 1.04)))
add(57, void(chart=formula(CT, [dict(c, at=CT) for c in CALC1] + [L("− 1 = −0.7%", wt(57, "minus"), "danger", 100)], title="3% RAISE · 3.7% INFLATION"),
             sfx=[F("sting", wt(57, "minus"), 0.4)], camera=cam(1.03, 1.07)))
add(58, void(props=[P("payslip", 0.26, 0.74, scale=1.8, label="$51,500", glow=True)],
             text=[T("$50,000", wt(58, "$51,500"), "counter", 0.64, 0.42, to=51500), T("new salary", wt(58, "salary"), "speech", 0.64, 0.64)],
             sfx=[F("cash", wt(58, "$51,500"), 0.4)], camera=cam(1.0, 1.05)))
add(59, void(props=[P("cart", 0.26, 0.76, scale=1.4)],
             text=[T("$51,500", wt(59, "$49,660"), "counter", 0.64, 0.42, to=49660, color="#ff4d4d"), T("in last year's prices", wt(59, "last"), "speech", 0.64, 0.64)],
             camera=cam(1.0, 1.06)))
# TWIST
add(60, void(characters=[you(**CL_R, mood="shocked", action="shake", facing=-1)],
             text=[T("−$340", wt(60, "$340"), "big", 0.3, 0.38, color="#ff4d4d"), T("after a raise", wt(60, "after"), "speech", 0.3, 0.62)],
             effects=["flash", "shake", "red"], sfx=[F("boom", wt(60, "$340"), 0.5)], camera=cam(1.0, 1.1)))
add(61, room("office", characters=[you(x=0.38, mood="happy")], props=[P("payslip", 0.62, 0.45, label="+5%", glow=True, at=wt(61, "5%"))],
             text=[T("TRY 5%", wt(61, "5%"), "title", 0.5, 0.17)], sfx=[F("pop", wt(61, "5%"), 0.3)], camera=cam(1.0, 1.06)))
CT2 = S(62)
CALC2 = [L("1.05 ÷ 1.037", wt(62, "1.05"), size=100), L("≈ 1.0125", wt(62, "1.0125"), "accent", 100)]
add(62, void(chart=formula(CT2, CALC2, title="5% RAISE · 3.7% INFLATION"), camera=cam(1.0, 1.04)))
add(63, void(chart=formula(CT2, [dict(c, at=CT2) for c in CALC2] + [L("= +1.25% real", wt(63, "real"), "green", 100)], title="5% RAISE · 3.7% INFLATION"),
             sfx=[F("ding", wt(63, "1.25"), 0.4)], camera=cam(1.03, 1.07)))
add(64, room("street", characters=[you(x=0.45, mood="happy", action="jump")], props=[P("arrow-up", 0.72, 0.55, scale=1.2)],
             text=[T("AHEAD!", wt(64, "ahead"), "title", 0.45, 0.18, color="#5cbf6a")], sfx=[F("chime", wt(64, "ahead"), 0.4)], camera=cam(1.0, 1.06)))
add(65, void(chart=formula(S(65), [L("your raise − inflation", wt(65, "raise"), size=96), L("≈ your real raise", wt(65, "close"), "accent", 96)], title="THE SHORTCUT"),
             sfx=[F("pop", wt(65, "shortcut"), 0.3)], camera=cam(1.0, 1.05)))
add(66, void(props=[P("payslip", 0.5, 0.74, scale=1.9, label="+2%"), P("x-mark", 0.5, 0.7, scale=1.3, at=wt(66, "wasn't"))],
             text=[T("NOT A RAISE", wt(66, "wasn't"), "title", 0.5, 0.17, color="#ff4d4d")], sfx=[F("error", wt(66, "wasn't"), 0.3)], camera=cam(1.0, 1.06)))
add(67, void(chart=formula(S(67), [L("BREAK-EVEN RAISE", S(67) + 0.3, size=120, font="display"), L("= the inflation rate", wt(67, "inflation"), "accent", 100)], title="FOR YOUR NEXT PAY TALK"),
             sfx=[F("ding", wt(67, "inflation"), 0.35)], camera=cam(1.0, 1.05)))
add(68, room("office", characters=[{"id": "boss", "x": 0.35, "mood": "happy"}, you(x=0.68, mood="angry", facing=-1)],
             props=[P("payslip", 0.5, 0.42, scale=0.8, label="+2%")],
             text=[T("a pay cut in a nice suit", wt(68, "pay"), "speech", 0.5, 0.17)], camera=cam(1.0, 1.06)))
add(69, room("bedroom", props=[P("phone", 0.5, 0.48, glow=True, scale=1.1), P("lamp", 0.62, 0.66)], characters=[you(x=0.34, mood="thinking")],
             text=[T("search: statistics office + CPI", wt(69, "search"), "label", 0.5, 0.17)], camera=cam(1.0, 1.06)))
add(70, void(text=[T("BLS · ONS · Statistics Bureau · DCS", wt(70, "main"), "label", 0.5, 0.32), T("in the description", wt(70, "description"), "speech", 0.5, 0.5)],
             sfx=[F("pop", wt(70, "main"), 0.3)], camera=cam(1.0, 1.04)))
# ================= WHY IT MATTERS
add(71, room("livingroom", props=[P("lamp", 0.2, 0.66), P("heart", 0.7, 0.38, at=wt(71, "raise"))], characters=[you(x=0.45, mood="sad")], camera=cam(1.0, 1.05)))
add(72, room("office", characters=[{"id": "boss", "x": 0.34, "mood": "happy"}, you(x=0.68, mood="thinking", facing=-1)],
             props=[P("lightbulb", 0.68, 0.3, glow=True, at=wt(72, "knowing"), scale=0.7)],
             text=[T("What's the real offer?", wt(72, "actually"), "speech", 0.5, 0.17)], camera=cam(1.0, 1.06)))
add(73, void(text=[T("3 THINGS CHANGE", wt(73, "three"), "big", 0.5, 0.42, color="#ffcf4a")], sfx=[F("whoosh", S(73), 0.3)], camera=cam(1.0, 1.06)))
add(74, void(characters=[you(x=0.3, mood="happy")], props=[P("check", 0.7, 0.6, at=S(74) + 0.2)],
             text=[T("1. No more mystery", S(74) + 0.2, "label", 0.62, 0.2)], sfx=[F("ding", S(74) + 0.2, 0.3)], camera=cam(1.0, 1.05)))
add(75, void(props=[P("payslip", 0.38, 0.72, scale=1.4, label="+4%"), P("payslip", 0.62, 0.72, scale=1.4, label="+6%"), P("question", 0.5, 0.5, scale=0.8)],
             text=[T("2. Compare offers", S(75) + 0.1, "label", 0.5, 0.2)], camera=cam(1.0, 1.06)))
add(76, room("office", characters=[you(x=0.36, mood="happy", action="wave"), {"id": "boss", "x": 0.68, "mood": "thinking", "facing": -1}],
             text=[T("3. Data, not vibes", wt(76, "data"), "label", 0.5, 0.17)],
             sfx=[F("pop", wt(76, "data"), 0.3)], camera=cam(1.0, 1.06)))
add(77, room("street", characters=[you(x=0.3, mood="thinking")], props=[P("question", 0.72, 0.5)],
             text=[T("A TWIST", wt(77, "twist"), "title", 0.5, 0.17), T("…in a later video", wt(77, "later"), "speech", 0.5, 0.3)], sfx=[F("riser", wt(77, "twist"), 0.3)], camera=cam(1.0, 1.05)))
add(77, room("office", characters=[{"id": "friend", "x": 0.3, "toX": 0.15, "action": "walk", "mood": "happy", "facing": -1}, you(x=0.62, mood="shocked")],
             props=[P("door", 0.1, 0.78, scale=0.9)],
             text=[T("the loyal ones didn't win?", wt(77, "loyal") - 0.6, "speech", 0.5, 0.17)], camera=cam(1.0, 1.06)), start=wt(77, "data"))
# ================= CTA
add(78, void(characters=[you(**CLOSE, mood="happy", action="wave")], sfx=[F("swoosh", S(78), 0.3)], camera=cam(1.0, 1.05)))
add(79, room("bedroom", props=[P("phone", 0.5, 0.48, glow=True, scale=1.1)], characters=[you(x=0.34, mood="happy")],
             text=[T("COMMENT: your raise + country", wt(79, "raise"), "label", 0.5, 0.17)], sfx=[F("pop", wt(79, "comments"), 0.35)], camera=cam(1.0, 1.06)))
add(80, void(chart=formula(S(80), [L("your raise + your country", S(80) + 0.2, size=84), L("→ your real raise ✓", wt(80, "reply"), "green", 90)], title="I'LL DO THE MATH"), camera=cam(1.0, 1.04)))
add(81, room("kitchen", props=[P("cart", 0.66, 0.78, scale=1.3), P("arrow-up", 0.86, 0.5)], characters=[you(x=0.34, mood="shocked")],
             text=[T("Why is everything\nstill so expensive?", wt(81, "Inflation's"), "speech", 0.5, 0.25)], camera=cam(1.0, 1.06)))
add(82, void(props=[P("cart", 0.28, 0.76, scale=1.4), P("arrow-up", 0.42, 0.5, scale=0.8)], text=[T("SATURDAY", S(82), "title", 0.64, 0.32), T("why prices never come back down", wt(82, "prices"), "speech", 0.64, 0.5)],
             sfx=[F("whoosh", S(82), 0.3)], camera=cam(1.0, 1.05)))
add(83, room("livingroom", props=[P("lamp", 0.2, 0.66), P("tv", 0.72, 0.55, glow=True)], characters=[you(x=0.45, mood="happy", action="wave")],
             text=[T("See you there!", S(83), "speech", 0.5, 0.2)], camera=cam(1.0, 1.05)))

plan = {"title": "Your Raise Isn't a Raise: The 2026 Real-Wage Math", "duration": 0, "audio": "", "captions": True,
        "music": {"src": "sfx/ambient.mp3", "volume": 0.08}, "scenes": scenes}
json.dump(plan, open(D + "/plan.json", "w"), indent=1)
print(len(scenes), "scenes")
