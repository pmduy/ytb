# Sinh storyboard.json cho Short "Pig War" (Short Bản Đồ + ảnh tư liệu). Chạy: python3 videos/short-pigwar/make_storyboard.py
import json, os
USC="#1f5fbf"; GBC="#d32f2f"; CAN="#e8b923"
US_FLAG=dict(flag=["#b22234","#ffffff","#b22234","#ffffff","#b22234"]); UK_FLAG=dict(flag=["#012169","#c8102e"],cross=True)
NW=[[-127,45],[-118,51.5]]; SJ=[[-123.55,48.25],[-122.45,49.0]]; SJI=[[-123.3,48.38],[-122.85,48.72]]
ENG=[-123.15,48.585]; AMC=[-123.02,48.46]; GRF=[-123.0,48.48]; VIC=[-123.37,48.43]
PD="Public domain · Wikimedia Commons"
def M(b,view,**k): d={"basemap":b,"view":view}; d.update(k); return d
HL=lambda: [dict(names=["United States of America"],color=USC),dict(names=["Canada"],color=CAN)]
pin=lambda l,p,**k: dict(label=l,lon=p[0],lat=p[1],**k)
lab=lambda t,lon,lat,**k: dict(text=t,lon=lon,lat=lat,**k)
def C(b,x,**k): d=dict(b); d["x"]=x; d.setdefault("y",60); d.setdefault("scale",.7); d.setdefault("glow",True); d.update(k); return d
def ov(kind,text,pos="top",**k): d={"kind":kind,"text":text,"pos":pos}; d.update(k); return d
def P(kind,x,y,**k): d={"kind":kind,"x":x,"y":y}; d.update(k); return d
def PH(src,name=None,credit=PD,**k): d={"type":"photo","image":src,"credit":credit}; d.update({"name":name} if name else {}); d.update(k); return d
US=dict(preset="soldier",color="#2e4a7a",hat="cap",hatColor="#2e4a7a"); GB=dict(preset="soldier",color="#c8322b",hat="helmet",hatColor="#1f1f22")
CUT=dict(preset="civilian",color="#8a6a3a",hat="none"); OFF=dict(preset="diplomat",color="#c8322b"); PIP=dict(preset="pip")
S=[]
def sc(cue,type=None,**k):
    d={"id":f"s{len(S)+1:02d}","cue":cue}
    if type: d["type"]=type
    d.update(k); S.append(d)
MAPBG=lambda: M("modern",SJ,highlights=HL())

# Hook + vấn đề
sc("America and Britain almost","toon",map=M("modern",NW,viewTo=SJ,highlights=HL()),props=[P("pig",-10,56,to={"x":110,"y":56},dur=2.6,scale=.8)],
   cast=[C(US,16,mood="angry",pose="fists"),C(GB,84,mood="angry",pose="fists",flip=True)],overlays=[ov("headline","ALMOST WAR\nOVER A PIG",highlight="PIG",size=140)])
sc("Warships","toon",map=MAPBG(),props=[P("ship",120,44,to={"x":62,"y":44},dur=1.4,scale=.9,flip=True)],overlays=[ov("yellow","⚓ warships",pos="top-left"),ov("yellow","💥 cannons",pos="top-left",cue="Cannons"),ov("yellow","🪖 hundreds of soldiers",pos="top-left",cue="Hundreds")])
sc("And the only casualty","toon",map=MAPBG(),props=[P("pig",50,52,text="dead",scale=1.2),P("ring",50,52,scale=1.1,at=0.3)],overlays=[ov("headline","Only casualty:\na PIG",highlight="a PIG",size=120)])
sc("So how did one dead pig","card",map=MAPBG(),text="How did a *pig*\nalmost start\na war?",noCaptions=True)
# Hiệp ước 1846
sc("It starts with a treaty","map",map=M("1880",NW,highlights=[dict(names=["United States of America"],color=USC),dict(names=["Canada"],color=CAN,at=0.4)],labels=[lab("BRITISH",-122.5,50.4,at=0.5,size=70),lab("AMERICAN",-121.5,46.5,at=0.8,size=70)]),overlays=[ov("caption","1846",pos="top-left")])
sc("The line would run through",**PH("assets/boundary-chart.jpg","Admiralty chart, 1859",side="center"))
sc("But there were two channels","map",map=M("modern",SJ,highlights=HL(),labels=[lab("HARO\nSTRAIT",-123.28,48.52,cue="Haro",size=62),lab("ROSARIO\nSTRAIT",-122.72,48.62,cue="Rosario",size=62)]),overlays=[ov("headline","2 channels?!",highlight="2",size=110)])
sc("And between them sit","map",map=M("modern",SJ,viewTo=SJI,highlights=HL(),pins=[pin("San Juan Island",[-123.07,48.53],at=0.4)]),props=[P("ring",50,50,scale=1.0,cue="San Juan")],overlays=[ov("headline","Both claimed it",highlight="Both",cue="Both countries")])
sc("On San Juan Island, Britain's",**PH("assets/belle-vue.jpg","HBC sheep farm",credit="NPS illustration · "+PD,side="center",map=MAPBG()))
sc("A few American settlers","toon",map=MAPBG(),props=[P("house",70,46,scale=1.3)],cast=[C(CUT,30,mood="happy",enter="left")])
# Con lợn
sc("June 15th, 1859","toon",map=MAPBG(),props=[P("pig",110,58,to={"x":68,"y":58},dur=1.6,scale=.75,flip=True,cue="pig")],cast=[C(CUT,26,mood="angry",label="Lyman Cutlar")],overlays=[ov("caption","June 15, 1859",pos="top-left"),ov("yellow","🥔 his potatoes",pos="top-right",cue="potatoes")])
sc("He shoots it","toon",map=MAPBG(),props=[P("pig",68,58,text="dead",scale=.75,flip=True)],cast=[C(CUT,26,mood="shock",prop="rifle")],overlays=[ov("headline","BANG.",highlight="BANG.",size=150)])
sc("The pig belongs to the British company",**PH("assets/pig.jpg","A Berkshire pig, 1847",credit="Wellcome Collection via Wikimedia Commons, CC BY 4.0",color=True,map=MAPBG()))
sc("It demands one hundred dollars","stat",map=MAPBG(),value=100,prefix="$",label="for one pig")
sc("British officials threaten","toon",map=MAPBG(),cast=[C(OFF,72,mood="angry",pose="point",flip=True,label="HBC"),C(CUT,26,mood="sad")],overlays=[ov("headline","ARREST?",highlight="ARREST?",cue="arrest",size=130)])
# Leo thang
sc("The Americans ask the army",**PH("assets/pickett.jpg","Capt. George Pickett"))
sc("In July, Captain George Pickett","map",map=M("modern",SJI,highlights=HL(),pins=[pin("Pickett's camp",GRF,at=0.3)],flags=[dict(lon=GRF[0],lat=GRF[1],**US_FLAG,size=1.8,at=0.6)]),cast=[C(US,20,y=64,scale=.55,walkTo=36,walkDur=1.6,mood="smug")],overlays=[ov("headline","64 soldiers",highlight="64",cue="sixty-four")])
sc("Britain answers with warships","toon",map=M("modern",SJ,highlights=HL()),props=[P("ship",120,42,to={"x":55,"y":42},dur=1.6,scale=.85,flip=True),P("ship",125,52,to={"x":72,"y":52},dur=1.9,scale=.7,flip=True,at=0.4)],overlays=[ov("headline","WARSHIPS",highlight="WARSHIPS",size=130)])
sc("By the end of August","stat",map=MAPBG(),value=461,label="Americans · 14 cannons",props=[P("crowd",50,80,count=60,cols=15,size=40,color=USC)])
sc("five British warships","stat",map=MAPBG(),value=2140,label="British · 5 ships · 167 guns",props=[P("crowd",50,80,count=150,cols=25,size=30,color=GBC)])
sc("The governor of British Columbia",**PH("assets/douglas.jpg","Gov. James Douglas",map=MAPBG()))
sc("But Rear Admiral Robert Baynes",**PH("assets/baynes.png","Adm. Robert Baynes",map=MAPBG()))
sc("He reportedly says","card",map=MAPBG(),text="“…a war over\na squabble\nabout a *pig.*”",noCaptions=True,props=[P("pig",50,74,scale=.6,run=True)])
sc("President Buchanan sends",**PH("assets/scott.jpg","Gen. Winfield Scott",map=MAPBG()))
sc("His deal","toon",map=MAPBG(),cast=[C(US,28,mood="neutral",prop="flag",**{"flag":US_FLAG["flag"]}),C(GB,72,mood="neutral",flip=True)],overlays=[ov("headline","Share the island",highlight="Share",cue="both sides")])
# 12 năm chung đảo
sc("And so, for twelve years","map",map=M("modern",SJI,highlights=HL(),pins=[pin("English Camp",ENG,at=0.5),pin("American Camp",AMC,at=0.9)],flags=[dict(lon=ENG[0],lat=ENG[1],**UK_FLAG,size=1.8,at=0.5),dict(lon=AMC[0],lat=AMC[1],**US_FLAG,size=1.8,at=0.9)]),overlays=[ov("headline","12 YEARS",highlight="12",size=130)])
sc("Royal Marines at English Camp","photo",images=[{"src":"assets/royal-marines-camp.jpg","name":"English Camp, 1866","credit":PD},{"src":"assets/english-camp-1867.jpg","name":"c. 1867","credit":PD}],map=MAPBG())
sc("American soldiers at American Camp",**PH("assets/american-camp-1867.jpg","American Camp",credit="NPS illustration · "+PD,side="center",map=MAPBG()))
# Phán quyết
sc("In 1871, both countries ask",**PH("assets/wilhelm.jpg","Kaiser Wilhelm I",map=MAPBG()))
sc("On October 21st, 1872","map",map=M("modern",SJ,highlights=HL(),routes=[dict(points=[[-123.25,48.25],[-123.22,48.42],[-123.2,48.6],[-123.12,48.74],[-123.0,48.82],[-123.05,49.0]],color="#ffd23a",at=0.5,dur=2.0)],labels=[lab("HARO\nSTRAIT",-123.32,48.62,at=0.8,size=56)]),overlays=[ov("caption","Oct 21, 1872 · Berlin",pos="top-left")])
sc("The islands go to the United States","map",map=M("modern",SJ,highlights=HL(),flags=[dict(lon=-123.05,lat=48.55,**US_FLAG,size=2,at=0.3)]),overlays=[ov("headline","USA",highlight="USA",size=150)])
sc("About a month later",**PH("assets/british-leave-1872.jpg","British leave, 1872",side="center",map=MAPBG()))
# Kết luận + twist + CTA
sc("Not one shot","card",map=MAPBG(),text="*0* shots fired",noCaptions=True)
sc("The only casualty was the pig","toon",map=MAPBG(),props=[P("pig",50,50,text="dead",scale=1.2),P("text",50,30,text="R.I.P.",size=120,color="#ffffff")])
sc("And Captain Pickett",**PH("assets/pickett.jpg","Same Pickett",map=MAPBG()))
sc("Two years later, at Gettysburg",**PH("assets/picketts-charge.jpg","Pickett's Charge, 1863",side="center",map=MAPBG()))
sc("Subscribe for more","toon",map=M("modern",NW,highlights=HL()),props=[P("pig",-10,72,to={"x":110,"y":72},dur=3,scale=.6)],cast=[C(PIP,50,pose="wave",mood="happy",say="Subscribe!",scale=.8)],overlays=[ov("headline","Silliest\nnear-war?",highlight="near-war?",cue="What is",size=120)])
for s in S:
    if s.get("type")=="toon" and not s.get("cast"): s["type"]="map"
    if s.get("type")=="photo" and "map" not in s: s["map"]=MAPBG()

sb={"title":"America and Britain Almost Went to War Over a Pig","style":"short","width":1080,"height":1920,
 "thumbnail":{"style":"short","map":M("modern",SJ,highlights=HL()),"text":"ALMOST WAR\nOVER A PIG","highlight":"PIG","size":150,"textTop":230,
   "cast":[C(US,22,y=97,scale=.85,mood="angry",prop="rifle"),C(GB,78,y=97,scale=.85,mood="angry",prop="rifle",flip=True)],
   "props":[P("pig",50,62,scale=1.4),P("ring",50,62,scale=1.4),P("text",50,45,text="1859",size=110,color="#ffd23a")]},
 "music":[{"cue":"America and Britain","mood":"intrigue","track":"Hidden Agenda"},{"cue":"June 15th","mood":"tension","track":"Impact Prelude"},{"cue":"President Buchanan","mood":"period","track":"Virtutes Instrumenti"},{"cue":"Not one shot","mood":"hopeful","track":"Ascending the Vale"}],
 "scenes":S}
json.dump(sb,open(os.path.join(os.path.dirname(__file__),"storyboard.json"),"w"),indent=1,ensure_ascii=False)
print(len(S),"scenes")
