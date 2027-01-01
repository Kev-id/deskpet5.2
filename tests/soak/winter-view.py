"""Count canvas work for a stable slope with moving flakes and an airborne ball."""
import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
SCENE = """() => {
    const scene=mkWinter(),{Snow,Win}=scene, W=1920,H=1080;
    Snow.init(W,H);
    Snow.conf({thick:5});
    Snow.lay(1);
    for(let i=0;i<420;i++)Win.mark(80+i*4,'foot',1,i%2);
    for(let i=0;i<1500;i++)Snow.flakes.push({
        x:i*23%1900,y:940+i%90,y0:930,z:(i%50)/50,r:1.5,p:1.6
    });
    const state={
        w0:JSON.stringify([0,0,W,H,'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg"/>']),
        w1:Snow.packH(),w2:Snow.packF(),w3:'',w4:'',w5:'',w6:Win.pack(),w7:'',w8:'',
        w9:'["",0,null]',wm:Win.packMarks?.()||''
    };
    const proto=CanvasRenderingContext2D.prototype;
    let uploads=0,flakes=0;
    const put=proto.putImageData,draw=proto.drawImage;
    proto.putImageData=function(img,...args){
        if(img.height===20)uploads++;
        return put.call(this,img,...args);
    };
    proto.drawImage=function(img,...args){
        if(img.width===64&&img.height===64&&args.length===4)flakes++;
        return draw.call(this,img,...args);
    };
    const update=d=>{Object.assign(state,d);WV.apply(d,state);WV.draw()};
    WV.fit({x:0,y:0},1);
    update({...state});
    function measure(){
        const pixels=['wa','wu','wc'].reduce((n,id)=>{
            const el=document.getElementById(id);
            return n+el.width*el.height;
        },0);
        const result={uploads,flakes,pixels};
        uploads=flakes=0;
        return result;
    }
    const first=measure();
    function move(ball){
        for(let i=0;i<25;i++){
            for(const p of Snow.flakes)p.x+=.1;
            if(ball)ball.x+=1;
            update({w2:Snow.packF(),w3:Snow.packB()});
        }
        return measure();
    }
    const ground=move(null);
    const air=move(Snow.shell(200,120,0,0,0,6000));
    return {first,ground,air};
}"""

with sync_playwright() as p:
    browser = p.chromium.launch()
    for folder in sys.argv[1:] or ["app"]:
        page = browser.new_page(viewport={"width": 1920, "height": 1080})
        page.add_init_script("window.deskIO={on(){},send(){}}")
        page.goto((ROOT / folder / "world-view.html").as_uri())
        print(folder, json.dumps(page.evaluate(SCENE)))
        page.close()
    browser.close()
