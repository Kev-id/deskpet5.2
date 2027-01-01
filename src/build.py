"""Assemble ../app/ from the modular src/ directory.

Reads:
  src/main/     -> app/main/ (+ app/main.js shim)
  src/panel/    -> app/panel.html, app/panel-preload.js, app/panel/*.js
  src/snail/    -> app/snail.html, app/snail-pet.js, app/snail-preload.js
  src/shared/   -> app/table.js, app/dist.js, app/font.css, app/tray.png
  src/world/ + src/parts/ -> app/world-sim.js, app/world-view.js, app/world-*.html
"""
import os
import re
import shutil
from pathlib import Path

SRC = Path(__file__).resolve().parent
APP = SRC.parent / "app"


def rd(rel: str) -> str:
    return (SRC / rel).read_text(encoding="utf-8")


def wr(rel: str, content: str) -> None:
    target = APP / rel
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(content, encoding="utf-8", newline="\n")


def cp(src_rel: str, dst_rel: str) -> None:
    target = APP / dst_rel
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(SRC / src_rel, target)


def replace_cabbage(source: str) -> str:
    cab = rd("world/cabbage.js")
    a = cab[cab.index("const Cabbage") : cab.index("\n})();", cab.index("const Cabbage"))]
    i = source.index("const Cabbage")
    return source[:i] + a + source[source.index("\n})();", i) :]


def build_world_bundles() -> None:
    part_map = {
        "NATURE": "parts/nature.js",
        "PLANTS": "world/plants.js",
        "ACTS": "parts/acts.js",
        "TAIL": "world/tail.js",
        "CRAWLER": "parts/crawler.js",
        "BEES": "parts/bees.js",
        "RK": "parts/rk.js",
        "SEASON": "parts/season.js",
        "RAIN": "parts/rainw.js",
        "GREEN": "world/green.js",
        "FROG": "parts/frogw.js",
    }

    def sub(m: re.Match) -> str:
        n = m[1]
        if n == "RAIN":
            return rd("parts/rain.js") + rd("parts/splash.js") + rd("parts/rainw.js")
        if n == "WINTER":
            return (
                rd("parts/icecr.js")
                + "\n"
                + rd("parts/wincr.js").replace("/*POOP*/", rd("parts/made/poop.js"))
                + "\n"
                + rd("world/winter.js")
            )
        if n == "CRX":
            return rd("parts/crhop.js") + rd("parts/crash.js") + "CrAsh.fling=(x,d)=>Gn.fling(x,d);\n"
        if n == "FROG":
            return rd("parts/frogw.js") + rd("parts/wx.js")
        return rd(part_map.get(n, f"parts/made/{n.lower()}.js"))

    winter_parts = "".join(rd(f"parts/{n}.js") + "\n" for n in ("snow", "man", "ice", "win", "tacai", "frost", "hivew"))
    winter_bundle = (
        rd("parts/made/snowcore.js")
        + "\nconst mkWinter=()=>{\n"
        + winter_parts
        + """const lb=Snow.layer.back,lf=Snow.layer.front,ws={Snow,Man,Ice,Win,Tc,Fr,Hw,crow:null,hit:null};
Snow.layer.back=g=>{Fr.back(g);Ice.draw(g);Win.back(g);lb&&lb(g)};Snow.layer.front=g=>{lf&&lf(g);Win.front(g);Hw.front(g);Fr.front(g)};
Snow.layer.land=p=>Ice.land(p)||Tc.land(p)||Fr.land(p)||(ws.crow?ws.crow(p):0);Snow.layer.pre=Ice.pre;Snow.layer.post=Ice.post;Man.env=Ice;
Fr.hooks.hit=(x,y,p)=>{if(ws.hit&&ws.hit(x,y))return'砸到乌鸦，它吓一跳';if(Man.m&&Man.bonk(x,y,p.big?2:1))return'砸到雪人，掉了一小块雪';for(const b of Snow.w.balls.list)if(Math.hypot(x-b.x,y-b.y)<b.radius)return b.core?'砸在壳上，壳没事':'砸在雪球上';return 0};
return ws};
"""
    )

    field_parts = "".join(
        rd(f"parts/{n}.js") + "\n"
        for n in ("grass", "hopper", "turf", "wild", "hopw", "maple", "fall", "nib", "bale", "hay", "butt", "fire", "sunrain")
    )
    field_bundle = rd("world/field.js").replace("/*PARTS*/", field_parts)

    world_core = re.sub(
        r"/\*(FLY|BODY|MEET|NATURE|LAY|PECK|POOP|EXIT|PLANTS|ACTS|BLEND|TAIL|CRAWLER|BEES|RK|RAIN|FROG|SEASON|WINTER|GREEN|CRX)\*/",
        sub,
        rd("world/world.js"),
    )

    wr(
        "world-sim.js",
        replace_cabbage(rd("parts/made/before-sim.js"))
        + rd("parts/bee.js")
        + ";\n"
        + winter_bundle
        + rd("parts/hang.js")
        + rd("parts/frog.js")
        + rd("shared/dist.js")
        + rd("parts/sunrain.js")
        + world_core
        + "\n;"
        + rd("world/sim-io.js"),
    )

    wr(
        "world-view.js",
        replace_cabbage(rd("parts/made/before-view.js"))
        + rd("parts/bee.js")
        + ";\n"
        + winter_bundle
        + rd("parts/hang.js")
        + rd("parts/rain.js")
        + rd("parts/vegwet.js")
        + rd("parts/beads.js")
        + rd("parts/snbeads.js")
        + rd("parts/croak.js")
        + rd("world/winview.js")
        + rd("shared/dist.js")
        + field_bundle
        + rd("world/view.js"),
    )


def main() -> None:
    if APP.exists():
        shutil.rmtree(APP)
    APP.mkdir(parents=True, exist_ok=True)

    # 1. Electron main process modules + root shim
    for f in sorted((SRC / "main").glob("*.js")):
        cp(f"main/{f.name}", f"main/{f.name}")
    wr("main.js", "module.exports = require('./main/index.js');\n")

    # 2. Control panel HTML, preload, and modular scripts
    cp("panel/panel.html", "panel.html")
    cp("panel/preload.js", "panel-preload.js")
    for f in sorted((SRC / "panel").glob("*.js")):
        if f.name != "preload.js":
            cp(f"panel/{f.name}", f"panel/{f.name}")

    # 3. Shared modules & static assets
    for name in ("table.js", "dist.js", "font.css", "tray.png"):
        cp(f"shared/{name}", name)

    # 4. Snail pet mode
    for name in ("snail.html", "snail-pet.js", "snail-preload.js"):
        cp(f"snail/{name}", name)

    # 5. World HTML shells, preload, and assembled sim/view bundles
    cp("world/preload.js", "world-preload.js")
    cp("world/world-sim.html", "world-sim.html")
    wr("world-view.html", rd("world/world-view.html").replace("<!--SUN-->", rd("shared/sundefs.svg")))
    build_world_bundles()

    # 6. Electron app manifest
    cp("package.json", "package.json")

    sim_kb = os.path.getsize(APP / "world-sim.js") // 1024
    view_kb = os.path.getsize(APP / "world-view.js") // 1024
    print(f"Built app/ cleanly (world-sim.js: {sim_kb} KB, world-view.js: {view_kb} KB)")


if __name__ == "__main__":
    main()
