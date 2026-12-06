# Sinh storyboard.json cho Short "Semmelweis" — phong cách Kể Chuyện 3D. Chạy: python3 videos/short-semmelweis/make_storyboard.py
import json, os
SEM=dict(preset="civilian",color="#2a2d33",hat="none",glow=False)            # Semmelweis (chưa lộ tên tới cuối)
BOSS=dict(preset="diplomat",color="#3d2a2a",glow=False)                     # cấp trên
DOC=dict(preset="civilian",color="#4a4f57",hat="none",glow=False)           # bác sĩ khác
MOM=dict(preset="civilian",color="#d98aa0",hat="none",glow=False)           # sản phụ
MID=dict(preset="civilian",color="#6b8fbf",hat="none",glow=False)           # nữ hộ sinh
FRI=dict(preset="civilian",color="#6b5236",hat="none",glow=False)           # người bạn
def C(b,x,**k): d=dict(b); d["x"]=x; d.update(k); d["scale"]=round(d.get("scale",1.15)*1.4,2); d["y"]=min(104,d.get("y",76)+22); return d
def SET(kind,**k): d={"kind":kind}; d.update(k); return d
def P(kind,x,y,**k): d={"kind":kind,"x":x,"y":y}; d.update(k); return d
def ov(kind,text,pos="top",**k): d={"kind":kind,"text":text,"pos":pos}; d.update(k); return d
S=[]
def sc(cue,type,**k): d={"id":f"s{len(S)+1:02d}","cue":cue,"type":type}; d.update(k); S.append(d)

sc("He makes every doctor","toon",set=SET("ward",cam="whip"),cast=[C(SEM,40,mood="smug",pose="point",scale=1.35,y=80)],props=[P("basin",78,66,scale=1.3)])
sc("before touching","toon",set=SET("ward",cam="left"),cast=[C(DOC,36,mood="sad",pose="up"),C(SEM,78,mood="smug",flip=True,scale=1.0)],props=[P("basin",36,58,scale=1.1)])
sc("You see","toon",set=SET("street",cam="push",banner="VIENNA 1847"),cast=[C(SEM,50,mood="neutral",scale=0.9,y=80)])
sc("Mothers giving birth","toon",set=SET("ward",tone="night",cam="push"),cast=[C(MOM,32,mood="sad"),C(DOC,72,mood="neutral",flip=True,scale=1.0)])
sc("In April","stat",set=SET("ward",tone="night",cam="still"),value=18.3,suffix="%",label="died · April 1847",noCaptions=True)
sc("In the midwives' ward","toon",set=SET("ward",cam="right",banner="MIDWIVES"),cast=[C(MID,34,mood="happy"),C(MOM,70,mood="happy",flip=True,scale=1.0)])
sc("Then his friend","toon",set=SET("room",tone="night",cam="push"),cast=[C(FRI,46,mood="shock",prop="pointer",scale=1.3)])
sc("and dies of the same fever","toon",set=SET("room",tone="night",cam="pull"),cast=[C(FRI,50,mood="dead",ghost=True,out=1.6,exit="vanish",scale=1.2)])
sc("So he guesses","toon",set=SET("room",cam="push"),cast=[C(SEM,44,mood="smug",pose="point",scale=1.3)],props=[P("text",78,40,text="?!",size=200,color="#ffd23a")])
sc("carrying something deadly","toon",set=SET("room",cam="whip"),cast=[C(SEM,50,mood="shock",pose="up",scale=1.45,y=86)],overlays=[ov("headline","on their HANDS",highlight="HANDS",size=110)])
sc("His bosses scoff","toon",set=SET("hall",cam="whip",color="#2b3f6b"),cast=[C(BOSS,30,mood="smug",scale=1.2),C(SEM,74,mood="neutral",flip=True,scale=1.0)])
sc("Wash? Every time?","toon",set=SET("hall",cam="push",color="#2b3f6b"),cast=[C(BOSS,34,mood="angry",pose="fists",scale=1.3,say="Wash? Every time?!")])
sc("Are you saying","toon",set=SET("hall",cam="push",color="#2b3f6b"),cast=[C(BOSS,30,mood="angry",pose="point",scale=1.2,say="We're killing them?!"),C(SEM,74,mood="sad",flip=True,scale=1.0)])
sc("He forces it anyway","toon",set=SET("ward",cam="whip"),cast=[C(SEM,30,mood="angry",pose="point",scale=1.2)],props=[P("basin",70,64,scale=1.5,text="CHLORINE")])
sc("Chlorine at the door","toon",set=SET("ward",cam="right"),props=[P("basin",50,62,scale=1.2)],cast=[C(DOC,10,mood="sad",walkTo=40,walkDur=1.4,scale=0.9),C(DOC,-5,mood="neutral",walkTo=72,walkDur=1.8,scale=0.85,at=0.3,color="#5a5f67")])
sc("Within months","stat",set=SET("ward",cam="still"),value=2,suffix="%",label="deaths, within months",noCaptions=True)
sc("Next year","stat",set=SET("ward",tone="sunset",cam="still"),value=1,suffix="%",label="the next year",noCaptions=True)
sc("They still don't believe him","toon",set=SET("hall",cam="pull",color="#2b3f6b"),cast=[C(BOSS,32,mood="smug",scale=1.2,say="Nonsense."),C(BOSS,68,mood="smug",flip=True,scale=1.1,color="#2a2a3a")])
sc("His contract isn't renewed","toon",set=SET("street",tone="sunset",cam="pull"),cast=[C(SEM,50,mood="sad",prop="suitcase",scale=1.0,out=1.4,exit="right")])
sc("He dies in 1865","card",set=SET("hill",tone="night",cam="still"),text="1865\n*mostly ignored*",noCaptions=True)
sc("Only later does germ theory","card",set=SET("room",cam="push"),text="Germ theory:\nhe was *right.*",noCaptions=True)
sc("And that's why every doctor","toon",set=SET("ward",cam="push"),cast=[C(dict(preset="civilian",color="#f2f2ee",hat="none",glow=False),40,mood="happy",pose="up",scale=1.2)],props=[P("basin",72,64,scale=1.3)])
sc("His name was","photo",set=SET("hall",cam="still",color="#2b3f6b"),image="assets/semmelweis.jpg",name="Ignaz Semmelweis",credit="József Borsos, 1861 · Public domain · Wikimedia Commons")

sb={"title":"Why Doctors Refused to Wash Their Hands","style":"short","width":1080,"height":1920,"captions":"word",
 "thumbnail":{"style":"short","set":{"kind":"hall","cam":"still","color":"#2b3f6b"},"text":"DOCTORS\nLAUGHED\nAT HIM","highlight":"LAUGHED","size":170,"textTop":200,
   "cast":[C(BOSS,24,y=99,scale=1.35,mood="smug",pose="shrug"),C(SEM,76,y=99,scale=1.35,mood="angry",flip=True)],"props":[P("basin",52,62,scale=1.4,text="WASH?")]},
 "music":[{"cue":"He makes every doctor","mood":"intrigue","track":"Hidden Agenda"},{"cue":"He forces it anyway","mood":"tension","track":"Impact Prelude"},{"cue":"Only later","mood":"hopeful","track":"Ascending the Vale"}],
 "scenes":S}
json.dump(sb,open(os.path.join(os.path.dirname(__file__),"storyboard.json"),"w"),indent=1,ensure_ascii=False)
print(len(S),"scenes")
