# Sinh storyboard.json cho Short "Alaska" (phong cách Short Bản Đồ). Chạy: python3 videos/short-alaska/make_storyboard.py
import json, os
RED="#d32f2f"; BLUE="#1f5fbf"; GOLD="#e8b923"; GRN="#3d6b45"
AK=[[-172,51],[-128,72]]; NA=[[-172,28],[-62,74]]; EU=[[8,36],[50,64]]; ATL=[[-90,25],[45,66]]; DC=[[-84,33],[-70,45]]; SITKA=[[-142,54],[-128,62]]; YUK=[[-150,56],[-126,68]]
DCP=[-77.04,38.9]; SPB=[30.31,59.94]; SIT=[-135.34,57.05]; SEV=[33.53,44.62]; DAW=[-139.43,64.06]; SKA=[-135.31,59.46]; NOME=[-165.41,64.5]; PRU=[-148.34,70.26]; LON=[-0.13,51.5]
ST=dict(color=GRN,hat="officer",hatColor="#2a2a2a",sash="#ffffff",glow=True)   # Stoeckl (Nga)
SE=dict(preset="diplomat",color="#2a2d33",glow=True)                              # Seward (Mỹ)
TS=dict(preset="king",color=GRN,glow=True)                                       # Sa hoàng
RU=dict(preset="soldier",color=GRN,hat="officer",hatColor="#2a2a2a",glow=True)   # lính Nga
BR=dict(preset="soldier",color="#c8322b",hat="helmet",hatColor="#1f1f22",glow=True) # lính Anh
US=dict(preset="soldier",color="#2e4a7a",hat="cap",hatColor="#2e4a7a",glow=True)  # lính Mỹ
CV=dict(preset="civilian",glow=True); PIP=dict(preset="pip",glow=True)
def C(b,x,**k): d=dict(b); d["x"]=x; d.setdefault("y",60); d.setdefault("scale",.72); d.update(k); return d
def ov(kind,text,pos="top",**k): d={"kind":kind,"text":text,"pos":pos}; d.update(k); return d
def M(b,view,**k): d={"basemap":b,"view":view}; d.update(k); return d
def P(kind,x,y,**k): d={"kind":kind,"x":x,"y":y}; d.update(k); return d
pin=lambda l,p,**k: dict(label=l,lon=p[0],lat=p[1],**k)
lab=lambda t,lon,lat,**k: dict(text=t,lon=lon,lat=lat,**k)
RUS15=dict(names=["Russian Empire"],color=RED); CAN=dict(names=["Canada"],color=GOLD); US80=dict(names=["United States of America"],color=BLUE)
S=[]
def sc(cue,type,**k): d={"id":f"s{len(S)+1:02d}","cue":cue,"type":type}; d.update(k); S.append(d)

# Hook + vấn đề
sc("America bought Alaska","map",map=M("1880",NA,viewTo=AK,highlights=[US80],flags=[dict(lon=-152,lat=60,flag=["#b22234","#ffffff","#b22234","#ffffff","#3c3b6e"],size=1.6,at=1.0)]),cast=[C(SE,72,mood="smug",scale=.65)],
   overlays=[ov("headline","America bought\nAlaska at\n4 A.M.",highlight="4 A.M.",size=130)])
sc("Russia handed over","map",map=M("1815",AK,highlights=[RUS15],labels=[lab("Russian\nAlaska",-155,66,at=0.3,size=90)]),cast=[C(ST,80,y=62,mood="neutral",scale=.55)])
sc("twice the size of Texas","stat",map=M("1815",AK,highlights=[RUS15]),value=586412,label="square miles")
sc("for about two cents","stat",map=M("1815",AK,highlights=[RUS15]),value=2,suffix="¢",label="per acre")
sc("Why would anyone sell","card",map=M("1815",AK,highlights=[RUS15]),text="Why *sell* it?",noCaptions=True)
sc("And why in the middle","card",map=M("1815",AK,highlights=[RUS15]),text="And why\nat *night?*",noCaptions=True)
# Vì sao Nga bán
sc("Rewind to the 1850s","map",map=M("1815",EU,highlights=[RUS15],labels=[lab("Russia",38,56,at=0.3,size=90)]),overlays=[ov("caption","1850s",pos="top-left")])
sc("Russia has just fought","toon",map=M("1815",[[25,40],[42,50]],pins=[pin("Sevastopol",SEV)]),cast=[C(RU,28,mood="angry",prop="rifle"),C(BR,72,mood="angry",prop="rifle",flip=True)],overlays=[ov("caption","Crimean War",pos="top-left",cue="Crimean")])
sc("And right next to","map",map=M("1815",NA,highlights=[RUS15,dict(CAN,at=0.8)],labels=[lab("Russian\nAlaska",-152,64,at=0.3,size=70),lab("British\nCanada",-108,58,cue="British",size=70)]))
sc("The colony is losing","toon",map=M("1815",AK,highlights=[RUS15]),cast=[C(TS,50,mood="sad",pose="shrug")],overlays=[ov("headline","Losing money",cue="losing")])
sc("If another war comes","map",map=M("1815",NA,highlights=[RUS15,CAN],arrows=[dict(**{"from":[-110,58],"to":[-145,62]},color="#c8322b",at=0.4,dur=1.0)]),cast=[C(BR,70,mood="smug",scale=.6,cue="Britain could")])
sc("So Russia decides to sell","toon",map=M("1815",AK,highlights=[RUS15]),cast=[C(TS,30,prop="sign",propText="SALE",mood="happy"),C(SE,72,mood="happy",flip=True,cue="United States")],overlays=[ov("yellow","→ to Britain's rival",cue="rival")])
sc("Then the American Civil War","card",map=M("1880",[[-100,25],[-66,50]],highlights=[US80]),text="Civil War:\n*on hold*",noCaptions=True)
# Đêm 29/3/1867
sc("March 29th","map",map=M("modern",ATL,viewTo=DC,pins=[pin("Washington",DCP,at=0.6)]),overlays=[ov("caption","Mar 29, 1867",pos="top-left")])
sc("The Russian minister","toon",map=M("modern",DC),cast=[C(ST,50,mood="happy",label="Stoeckl",scale=.8)])
sc("gets the Tsar's approval","map",map=M("modern",ATL,pins=[pin("St Petersburg",SPB),pin("Washington",DCP)],arrows=[dict(**{"from":SPB,"to":DCP},color="#ffd23a",at=0.2,dur=1.2,bend=-0.25)]),overlays=[ov("yellow","⚡ telegraph",cue="telegraph")])
sc("That evening he goes","toon",map=M("modern",DC),props=[P("house",68,46,scale=1.4)],cast=[C(ST,28,mood="neutral",label="Stoeckl",enter="left")])
sc("Seward is playing cards","toon",map=M("modern",DC),cast=[C(SE,50,mood="happy",label="Seward",scale=.8)],overlays=[ov("yellow","♠ playing cards",cue="playing")])
sc("And, as his son remembered","card",map=M("modern",DC),text="“Why wait until tomorrow?\nLet us make the treaty\n*tonight.*”",size=92,noCaptions=True)
sc("They work through the night","toon",map=M("modern",DC),props=[P("document",50,40,scale=1.2)],cast=[C(ST,22,mood="neutral",prop="paper",scale=.65),C(SE,78,mood="neutral",flip=True,scale=.65)],overlays=[ov("caption","all night",pos="top-left")])
sc("Russia's minimum price","stat",map=M("1815",AK,highlights=[RUS15]),value=5,prefix="$",suffix="M",label="Russia's minimum")
sc("The final price was","stat",map=M("1815",AK,highlights=[RUS15]),value=7.2,prefix="$",suffix="M",label="in gold")
sc("Two hundred thousand","toon",map=M("1815",AK,highlights=[RUS15]),props=[P("document",62,40,text="COMPANY DEBTS",scale=1.2),P("x",62,40,cue="would not",scale=1.2)],cast=[C(SE,24,mood="smug",scale=.65)],overlays=[ov("yellow","+ $200,000",pos="top-left")])
sc("At four in the morning","card",map=M("modern",DC),text="Signed at\n*4:00 A.M.*",noCaptions=True,props=[P("calendar",50,72,text="MAR",text2="30")])
sc("Ten days later","card",map=M("1880",[[-100,25],[-66,50]],highlights=[US80]),text="Senate:\n*37* – 2",noCaptions=True)
sc("Senator Charles Sumner","toon",map=M("modern",DC),cast=[C(CV,50,label="Sumner",talking=True,mood="happy",scale=.8)],overlays=[ov("yellow","3-hour speech"),ov("headline","“ALASKA”",highlight="ALASKA",cue="the name Alaska")])
sc("But the strangest part","card",map=M("1815",SITKA,highlights=[RUS15]),text="The *strangest* part…",noCaptions=True)
# Bàn giao ở Sitka
sc("October 18th","map",map=M("1815",AK,viewTo=SITKA,highlights=[RUS15],pins=[pin("Sitka",SIT,at=0.6)]),overlays=[ov("caption","Oct 18, 1867",pos="top-left")])
sc("Russian and American soldiers","toon",map=M("1815",SITKA,highlights=[RUS15]),cast=[C(RU,26,mood="sad"),C(US,74,mood="neutral",flip=True)])
sc("The Russian flag comes down","toon",map=M("1815",SITKA,highlights=[RUS15]),props=[P("flag",50,40,flag=["#ffffff","#0039a6","#d52b1e"],scale=1.3)],cast=[C(RU,22,mood="shock",scale=.62)],overlays=[ov("headline","STUCK!",highlight="STUCK!",cue="stuck",size=150)])
sc("Soldiers have to climb","toon",map=M("1815",SITKA,highlights=[RUS15]),props=[P("flag",62,40,flag=["#ffffff","#0039a6","#d52b1e"],scale=1.3)],cast=[C(RU,40,mood="angry",pose="up",y=52,scale=.6)])
sc("Then the House of Representatives","toon",map=M("1880",[[-100,25],[-66,50]],highlights=[US80]),cast=[C(CV,26,mood="angry",prop="sign",propText="PAY?",scale=.65),C(CV,74,mood="angry",prop="sign",propText="NO!",flip=True,color="#5a5d60",scale=.65)],overlays=[ov("caption","months of arguing",pos="top-left")])
sc("It only voted to pay","card",map=M("1880",[[-100,25],[-66,50]],highlights=[US80]),text="House:\n*113* – 43",noCaptions=True)
sc("Russia got its check","toon",map=M("1815",AK,highlights=[RUS15]),props=[P("document",64,40,text="$7,200,000",scale=1.2)],cast=[C(ST,26,mood="happy",pose="up",scale=.65)],overlays=[ov("caption","Aug 1868",pos="top-left")])
# Huyền thoại "Seward's Folly"
sc("You may have heard","toon",map=M("1880",NA,highlights=[US80]),cast=[C(CV,50,mood="smug",prop="sign",propText="FOLLY",scale=.8)],overlays=[ov("headline","“Seward's Folly”",highlight="Folly")])
sc("But most newspapers","toon",map=M("1880",NA,highlights=[US80]),props=[P("document",64,40,text="GOOD DEAL!",scale=1.2)],cast=[C(PIP,26,mood="smug",pose="point",scale=.65)],overlays=[ov("yellow","most papers: in favor",cue="most newspapers")])
# Phần thưởng sau này
sc("Thirty years later","map",map=M("1880",YUK,highlights=[US80,CAN],pins=[pin("Dawson (Yukon)",DAW,at=0.6),pin("Skagway",SKA,cue="landing")],labels=[lab("CANADA",-133,63.5,at=0.4,size=80)]),overlays=[ov("caption","1896",pos="top-left")])
sc("About a hundred thousand","stat",map=M("1880",YUK,highlights=[US80,CAN]),value=100000,label="gold seekers",props=[P("crowd",50,80,count=90,cols=18,size=40,color=GOLD)])
sc("Then gold turns up at Nome","map",map=M("1880",AK,highlights=[US80],pins=[pin("Nome",NOME,at=0.4)]),overlays=[ov("headline","GOLD",highlight="GOLD",cue="Nome",size=150)])
sc("And in 1968","map",map=M("modern",AK,highlights=[dict(names=["United States of America"],color=BLUE)],pins=[pin("Prudhoe Bay",PRU,at=0.4)]),overlays=[ov("caption","1968",pos="top-left"),ov("headline","OIL",highlight="OIL",cue="oil",size=150)])
# Kết luận + CTA
sc("Late in life","toon",map=M("1880",AK,highlights=[US80]),cast=[C(SE,50,mood="neutral",label="Seward",scale=.8)])
sc("The purchase of Alaska","card",map=M("1880",AK,highlights=[US80]),text="“The purchase of Alaska.\nBut it will take\nanother generation\nto *find out.*”",size=88,noCaptions=True)
sc("He was right","map",map=M("modern",NA,highlights=[dict(names=["United States of America"],color=BLUE)]),overlays=[ov("headline","He was\n*right.*".replace("*",""),highlight="right.",size=140)])
sc("Subscribe for more","toon",map=M("modern",AK),cast=[C(PIP,50,pose="wave",mood="happy",say="Subscribe!",scale=.8)],overlays=[ov("headline","Would you have\nsold Alaska?",highlight="sold Alaska?",cue="Would you",size=110)])

sb={"title":"America Bought Alaska at 4 A.M.","style":"short","width":1080,"height":1920,
 "thumbnail":{"style":"short","map":M("1815",AK,highlights=[RUS15]),"text":"AMERICA BOUGHT\nALASKA AT\n4 A.M.","highlight":"4 A.M.","size":150,"textTop":230,
   "cast":[C(ST,28,y=97,scale=.95,mood="smug",prop="paper"),C(SE,74,y=97,scale=.95,mood="shock",pose="up",flip=True)],
   "props":[P("calendar",50,62,text="MAR",text2="30",scale=1.3),P("text",50,49,text="$7.2M",size=150,color="#ffd23a")]},
 "music":[{"cue":"America bought","mood":"intrigue","track":"Hidden Agenda"},{"cue":"March 29th","mood":"intrigue","track":"Tempting Secrets"},{"cue":"October 18th","mood":"epic","track":"Lost Frontier"},{"cue":"Thirty years later","mood":"hopeful","track":"Ascending the Vale"}],
 "scenes":S}
json.dump(sb,open(os.path.join(os.path.dirname(__file__),"storyboard.json"),"w"),indent=1,ensure_ascii=False)
print(len(S),"scenes")
