"""Compare generated app directories, e.g. python tests/soak/summer-view.py out/summer-base/app app."""
import json
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
INIT = """
let seed=143;
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
window.handlers={};
window.deskIO={on:(n,f)=>handlers[n]=f,send(){}};
window.queue=[];
window.requestAnimationFrame=f=>queue.push(f);
"""
TRACE = """() => {
    const w=__w;
    w.screens([{id:1,x0:0,y0:0,x1:1536,y1:824,top:0,fl:824,cm:50,primary:true,
      b:{x:0,y:0,width:1536,height:824}}]);
    w.reset('none');
    w.Se.call('summer');
    const {mk,S,data}=w.PM;
    const plants=[.37,.63].map(f=>mk({kind:'cabbage',sc:0,f,t:1}));
    return Array.from({length:100},(_,i)=>{
        const seconds=i*.05*3;
        Object.assign(plants[0],{b:.26+seconds/S.bsec,w:.44+seconds/S.wsec});
        Object.assign(plants[1],{b:1,w:.18+seconds/S.wsec});
        return plants.map(data);
    });
}"""


def sample(browser, folder, scene):
    page = browser.new_page(viewport={"width": 1536, "height": 824})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.add_init_script(INIT)
    trace = None
    if scene in ("dry", "wet"):
        page.goto((folder / "world-sim.html").as_uri())
        trace = page.evaluate(TRACE)
    if scene == "snail":
        page.add_init_script("""
            window.clock=0;
            window.realNow=performance.now.bind(performance);
            performance.now=()=>clock;
            window.pet={onCursor:f=>handlers.cursor=f,onState:f=>handlers.state=f,
              onPlace(){},onGoto(){},hover(){},menu(){},cross(){}};
        """)
    page.goto((folder / ("snail.html" if scene == "snail" else "world-view.html")).as_uri())
    result = page.evaluate(HERE.joinpath("summer-view.js").read_text(encoding="utf-8"), [scene, trace])
    page.close()
    assert not errors, errors
    return result


with sync_playwright() as pw:
    chrome = pw.chromium.launch()
    print(chrome.version, flush=True)
    for path in sys.argv[1:] or [HERE.parents[1] / "app"]:
        for scene in ("dry", "wet", "autumn", "snail", "ceremony", "ignition"):
            print(path, scene, json.dumps(sample(chrome, Path(path).resolve(), scene)), flush=True)
    chrome.close()
