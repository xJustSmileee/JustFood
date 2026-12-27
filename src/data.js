// Lebensmittel: id|Name|Gruppe|kcal,KH,Eiweiss,Fett,Zucker,Ballaststoffe,ges.Fett,Salz (je 100 g/ml, gerundete Richtwerte)|Portion:g;...
const RAW = `
apfel|Apfel|obst|52,12,0.3,0.2,10,2.4,0,0|Stück:150
banane|Banane|obst|89,20,1.1,0.3,12,2.6,0.1,0|Stück:120
birne|Birne|obst|57,12,0.4,0.1,10,3.1,0,0|Stück:170
orange|Orange|obst|47,9,0.9,0.1,9,2.4,0,0|Stück:150
mandarine|Mandarine|obst|50,10,0.8,0.3,10,1.8,0,0|Stück:70
beeren|Beerenmischung (TK)|obst|45,7,1,0.4,6,5,0,0|Handvoll:80
erdbeere|Erdbeeren|obst|32,5.5,0.7,0.3,5,2,0,0|Schale:200
heidelbeere|Heidelbeeren|obst|57,12,0.7,0.3,10,2.4,0,0|Handvoll:60
traube|Weintrauben|obst|69,16,0.7,0.2,15,0.9,0,0|Handvoll:100
kiwi|Kiwi|obst|61,11,1.1,0.5,9,3,0,0|Stück:75
mango|Mango|obst|60,14,0.8,0.4,13,1.6,0.1,0|halbe Frucht:150
ananas|Ananas|obst|50,12,0.5,0.1,10,1.4,0,0|Scheibe:80
melone|Wassermelone|obst|30,7,0.6,0.2,6,0.4,0,0|Stück:250
avocado|Avocado|obst|160,2,2,15,0.7,6.7,2.1,0|halbe Frucht:80
zitrone|Zitronensaft|obst|22,6.5,0.4,0.2,2.5,0.3,0,0|EL:15
datteln|Datteln, getrocknet|obst|282,68,2.5,0.4,63,8,0,0|Stück:8
tomate|Tomate|gemuese|18,2.7,0.9,0.2,2.6,1.2,0,0.01|Stück:100
passata|Passierte Tomaten|gemuese|32,5,1.4,0.2,4.5,1.5,0,0.3|Glas:200
gurke|Gurke|gemuese|14,2,0.7,0.1,1.7,0.7,0,0|Stück:100
paprika|Paprika, rot|gemuese|31,4.5,1,0.3,4.2,2.1,0,0|Stück:160
karotte|Karotte|gemuese|41,7,0.9,0.2,4.7,2.8,0,0.17|Stück:80
brokkoli|Brokkoli|gemuese|34,4,2.8,0.4,1.7,2.6,0,0.08|Portion:200
blumenkohl|Blumenkohl|gemuese|25,3,1.9,0.3,1.9,2,0.1,0.07|Portion:200
spinat|Spinat|gemuese|23,1.4,2.9,0.4,0.4,2.2,0.1,0.2|Handvoll:40
zucchini|Zucchini|gemuese|17,2.1,1.2,0.3,2,1,0.1,0.02|Stück:200
aubergine|Aubergine|gemuese|25,3,1,0.2,3,3,0,0|Stück:250
zwiebel|Zwiebel|gemuese|40,7.5,1.1,0.1,4.2,1.7,0,0.01|Stück:80
knoblauch|Knoblauch|gemuese|149,31,6.4,0.5,1,2.1,0.1,0.04|Zehe:3
salat|Blattsalat|gemuese|15,1.5,1.4,0.2,0.8,1.3,0,0.07|Portion:60
champignon|Champignons|gemuese|22,2.3,3.1,0.3,2,1,0,0.01|Portion:100
kuerbis|Hokkaido-Kürbis|gemuese|40,7,1.3,0.3,4,2,0.1,0|Portion:200
kohl|Weißkohl|gemuese|25,3.5,1.3,0.1,3.2,2.5,0,0.05|Portion:150
mais|Mais (Dose)|gemuese|86,15,3,1.3,5,2.5,0.2,0.5|kleine Dose:140
erbsen|Erbsen (TK)|gemuese|81,9,5.4,0.4,5,5.5,0.1,0.01|Portion:100
kartoffel|Kartoffeln, gekocht|beilage|77,16,2,0.1,0.8,2,0,0.01|Stück:90
suesskartoffel|Süßkartoffel|beilage|86,17,1.6,0.1,4.2,3,0,0.14|Stück:200
reis|Reis, gekocht|beilage|130,28,2.7,0.3,0.1,0.4,0.1,0|Portion:180
vollkornreis|Vollkornreis, gekocht|beilage|123,24,2.7,1,0.2,1.6,0.3,0|Portion:180
nudeln|Nudeln, gekocht|beilage|158,30,5.8,0.9,0.6,1.8,0.2,0|Portion:220
vollkornnudeln|Vollkornnudeln, gekocht|beilage|149,26,6,1.7,0.8,4,0.3,0|Portion:220
quinoa|Quinoa, gekocht|beilage|120,18.5,4.4,1.9,0.9,2.8,0.2,0.02|Portion:180
couscous|Couscous, gekocht|beilage|112,22,3.8,0.2,0.1,1.4,0,0.01|Portion:180
gnocchi|Gnocchi|beilage|160,33,4,0.8,1,2,0.2,1.1|Portion:200
pommes|Pommes, gebacken|beilage|165,25,2.6,5.5,0.5,3,0.6,0.6|Portion:150
hafer|Haferflocken|brot|370,59,13.5,7,0.7,10,1.3,0.01|Portion:50;EL:10
muesli|Müsli, ungesüßt|brot|360,59,11,7,12,9,1.2,0.05|Portion:60
vollkornbrot|Vollkornbrot|brot|215,38,7,1.5,2,8,0.3,1.1|Scheibe:50
mischbrot|Mischbrot|brot|230,45,7,1.2,2,5,0.2,1.2|Scheibe:45
toast|Toastbrot|brot|260,48,8,3.5,4,3,0.5,1.1|Scheibe:25
broetchen|Brötchen|brot|275,55,9,1.5,2.5,3,0.3,1.3|Stück:55
brezel|Laugenbrezel|brot|290,55,8.5,3.5,2,3,1,2.2|Stück:85
croissant|Croissant|brot|406,43,8,21,9,2.5,12,1|Stück:60
wrap|Weizentortilla|brot|310,52,8,7,2.5,3,1.5,1.2|Stück:62
knaecke|Knäckebrot|brot|335,63,10,1.7,1.5,15,0.3,1.1|Scheibe:12
mehl|Weizenmehl|brot|345,72,10,1,0.7,4,0.2,0|EL:10
milch|Milch 1,5 %|milch|47,4.9,3.4,1.5,4.9,0,1,0.12|Glas:200
vollmilch|Milch 3,5 %|milch|65,4.8,3.4,3.6,4.8,0,2.4,0.12|Glas:200
hafermilch|Haferdrink|milch|45,7,1,1.4,4,0.8,0.2,0.1|Glas:200
sojamilch|Sojadrink, ungesüßt|milch|33,0.5,3.3,1.8,0.3,0.6,0.3,0.08|Glas:200
joghurt|Naturjoghurt 1,5 %|milch|47,4.5,3.8,1.5,4.5,0,1,0.13|Becher:150
griechisch|Joghurt griechischer Art|milch|120,4,5,9.5,4,0,6.5,0.12|Portion:150
skyr|Skyr natur|milch|63,4,11,0.2,4,0,0.1,0.12|Becher:150
sojajoghurt|Sojajoghurt natur|milch|50,2,4,2.3,1.9,1,0.4,0.15|Portion:150
quark|Magerquark|milch|67,4,12,0.2,4,0,0.1,0.1|Portion:250
huettenkaese|Körniger Frischkäse|milch|98,3,12,4,3,0,2.6,0.8|Becher:200
frischkaese|Frischkäse|milch|250,3.5,5.5,24,3.5,0,16,0.7|EL:25
gouda|Gouda|milch|356,0,25,28,0,0,18,1.8|Scheibe:30
mozzarella|Mozzarella|milch|245,1,18,19,1,0,13,0.5|Kugel:125
feta|Feta|milch|265,1,17,21,1,0,15,2.8|Portion:50
parmesan|Parmesan|milch|400,0,33,29,0,0,19,1.6|EL:10
butter|Butter|fett|740,0.7,0.7,82,0.7,0,54,0.02|TL:5;EL:12
sahne|Schlagsahne|milch|300,3.2,2.3,31,3.2,0,20,0.08|EL:15
ei|Ei|eiweiss|143,0.7,12.6,9.5,0.4,0,3.1,0.36|Stück (M):55
haehnchen|Hähnchenbrust|eiweiss|110,0,23,1.5,0,0,0.4,0.15|Portion:150
pute|Putenbrust|eiweiss|107,0,24,1,0,0,0.3,0.15|Portion:150
rind|Rindersteak|eiweiss|150,0,22,6.5,0,0,2.7,0.15|Portion:180
hack|Rinderhack|eiweiss|215,0,19,15,0,0,6.5,0.18|Portion:125
schwein|Schweineschnitzel, natur|eiweiss|115,0,22,2.5,0,0,0.9,0.15|Portion:150
lachs|Lachsfilet|eiweiss|206,0,20,14,0,0,3,0.12|Filet:125
seelachs|Seelachsfilet|eiweiss|75,0,17,0.8,0,0,0.1,0.25|Filet:150
thunfisch|Thunfisch im eigenen Saft|eiweiss|110,0,25,1,0,0,0.3,0.9|Dose:140
garnelen|Garnelen|eiweiss|85,0.5,19,0.8,0,0,0.2,0.8|Portion:120
schinken|Kochschinken|eiweiss|110,1,20,3,1,0,1.1,2.2|Scheibe:20
salami|Salami|eiweiss|375,1,21,32,0.7,0,12,3.9|Scheibe:8
wiener|Wiener Würstchen|eiweiss|280,1,13,25,0.7,0,10,2|Stück:70
tofu|Tofu natur|eiweiss|125,1.5,14,7,0.5,1.5,1.1,0.02|Portion:125
linsen|Linsen, gekocht|eiweiss|116,16,9,0.4,1.8,7.9,0.1,0.01|Portion:180
rotelinsen|Rote Linsen, trocken|eiweiss|340,50,25,1.8,2,11,0.3,0.01|Portion:70
kichererbsen|Kichererbsen (Dose)|eiweiss|125,16,7,2.5,0.5,6,0.3,0.5|Dose:240
kidney|Kidneybohnen (Dose)|eiweiss|105,14,7.5,0.6,1.5,7,0.1,0.5|Dose:250
proteinpulver|Proteinpulver Vanille|eiweiss|380,7,76,5,5,1,2,0.8|Messlöffel:30
hummus|Hummus|fett|270,11,7,21,1,5,2.5,1.1|EL:25
olivenoel|Olivenöl|fett|884,0,0,100,0,0,14,0|TL:4;EL:10
rapsoel|Rapsöl|fett|884,0,0,100,0,0,7,0|TL:4;EL:10
pesto|Basilikumpesto|fett|450,6,5,45,3,2,7,2.5|EL:20
mandeln|Mandeln|fett|600,5,21,52,4.5,12,4,0|Handvoll:25
walnuss|Walnüsse|fett|690,6,15,65,2.6,6.7,6,0|Handvoll:25
cashew|Cashewkerne|fett|570,27,18,44,6,3.3,8,0.03|Handvoll:25
erdnussmus|Erdnussmus|fett|610,12,26,50,6,7,8,0.02|EL:15
leinsamen|Leinsamen|fett|500,2,22,37,1.5,27,3.5,0.08|EL:10
chia|Chiasamen|fett|440,4,19,31,0.5,34,3.3,0.04|EL:10
kerne|Sonnenblumenkerne|fett|590,12,21,51,2.6,8.6,4.5,0.01|EL:10
kokosmilch|Kokosmilch|fett|180,2.5,1.7,18,2.3,0.5,16,0.05|kleine Dose:165
mayo|Mayonnaise|fett|700,2.5,1,77,2,0,6,1.2|EL:15
honig|Honig|suess|305,75,0.3,0,75,0,0,0|TL:8
zucker|Zucker|suess|400,100,0,0,100,0,0,0|TL:5
marmelade|Marmelade|suess|245,60,0.4,0.1,58,1,0,0.02|EL:20
nusscreme|Nuss-Nougat-Creme|suess|535,57,6,31,56,3,10,0.1|EL:20
vollmilchschoko|Vollmilchschokolade|suess|535,57,7,31,56,2,18,0.25|Riegel:17
zartbitter|Zartbitterschokolade 70 %|suess|570,34,9,42,29,11,25,0.02|Stück:10
keks|Butterkekse|suess|435,75,7.5,11,22,2.5,7,1|Stück:5
eis|Vanilleeis|suess|200,23,3.5,11,21,0.5,7,0.15|Kugel:60
gummi|Fruchtgummi|suess|340,78,6,0.2,50,0,0,0.05|Handvoll:30
chips|Kartoffelchips|suess|530,51,6,33,2.5,4,3,1.5|Schale:40
kuchen|Rührkuchen|suess|390,50,5.5,19,28,1.3,8,0.6|Stück:80
wasser|Mineralwasser|getraenk|0,0,0,0,0,0,0,0.01|Glas:250
kaffee|Kaffee, schwarz|getraenk|2,0.3,0.1,0,0,0,0,0|Tasse:200
cappuccino|Cappuccino|getraenk|38,3.6,2.3,1.6,3.6,0,1,0.08|Tasse:180
tee|Tee, ungesüßt|getraenk|1,0.2,0,0,0,0,0,0|Tasse:250
osaft|Orangensaft|getraenk|44,9.5,0.7,0.2,9,0.3,0,0|Glas:200
schorle|Apfelschorle|getraenk|26,6,0.1,0.1,6,0,0,0.02|Glas:300
cola|Cola|getraenk|42,10.6,0,0,10.6,0,0,0|Glas:330
colazero|Cola ohne Zucker|getraenk|0.3,0,0,0,0,0,0,0.02|Glas:330
bier|Pils|getraenk|43,3,0.5,0,0.2,0,0,0|Flasche:330
wein|Wein, trocken|getraenk|80,2,0.1,0,0.7,0,0,0|Glas:150
pizza|Pizza Margherita|gericht|235,29,10,8.5,3,2,4,1.2|ganze Pizza:330
doener|Döner im Brot|gericht|215,20,12,9.5,2.5,2,3.5,1.2|Stück:380
burger|Cheeseburger|gericht|260,26,14,11,5.5,1.5,5,1.3|Stück:150
currywurst|Currywurst|gericht|225,9,10,17,7,0.8,6,2|Portion:220
sushi|Sushi, gemischt|gericht|150,27,5.5,2,4,0.8,0.4,0.9|8 Stück:220
lasagne|Lasagne|gericht|140,12,7.5,7,3,1,3.3,0.8|Portion:350
bolognese|Bolognese-Sauce|gericht|105,5.5,7.5,5.8,3.8,1.2,2.2,0.8|Portion:200
spagbolo|Spaghetti Bolognese|gericht|135,16.5,7,4.2,2.3,1.5,1.5,0.5|Teller:400
carbonara|Spaghetti Carbonara|gericht|210,22,8.5,9.5,1,1.2,4.3,0.8|Teller:350
nudelntomate|Nudeln mit Tomatensauce|gericht|120,21,4,2,3,1.8,0.3,0.5|Teller:400
chili|Chili con Carne|gericht|110,8.5,8.5,4.3,2.5,3,1.6,0.8|Teller:350
gulasch|Rindergulasch|gericht|115,4,13,5.2,2,0.7,1.9,0.8|Portion:300
frikadelle|Frikadelle|gericht|240,8.5,17,15.5,1.5,0.7,5.7,1.4|Stück:100
schnitzel|Schnitzel, paniert|gericht|235,14,18,12,1,0.8,2.3,1|Stück:180
kaesespaetzle|Käsespätzle|gericht|220,23,10,9.5,1.5,1.3,5.2,1|Portion:300
kartoffelpueree|Kartoffelpüree|beilage|85,12.5,2,2.9,1.3,1.4,1.7,0.5|Portion:200
kartoffelsalat|Kartoffelsalat|gericht|135,14,2,7.6,1.8,1.5,0.8,0.8|Portion:200
nudelauflauf|Nudelauflauf|gericht|165,18,7.5,6.8,2.3,1.2,3.3,0.8|Portion:350
huehnersuppe|Hühnersuppe mit Nudeln|gericht|45,4.5,3.8,1.2,0.7,0.5,0.3,0.7|Teller:350
linsensuppe|Linseneintopf|gericht|75,10,4.8,1.5,1.5,3,0.4,0.8|Teller:350
sojasauce|Sojasauce|sonst|70,7,9,0,3,0,0,15|EL:15
senf|Senf|sonst|110,6,6,5.5,4,3.5,0.4,4|TL:8
ketchup|Ketchup|sonst|102,23,1.2,0.1,22,0.7,0,1.8|EL:17
bruehe|Gemüsebrühe|sonst|4,0.6,0.2,0.1,0.3,0,0,0.9|Tasse:250
curry|Currypaste|sonst|130,13,2.5,7,8,4,0.8,6|EL:15
lauch|Lauch|gemuese|29,3.3,2.1,0.3,3.2,2.3,0,0.01|Stange:150
sellerie|Knollensellerie|gemuese|27,2.3,1.6,0.3,1.8,4.2,0.1,0.2|Portion:100
rotebete|Rote Bete, gekocht|gemuese|43,8,1.5,0.1,7.5,2.5,0,0.15|Stück:120
radieschen|Radieschen|gemuese|15,2,1,0.1,2,1.6,0,0.04|Handvoll:60
ingwer|Ingwer|gemuese|50,8,1.2,0.8,1.5,2,0.2,0.03|Stück:10
speck|Speckwürfel|eiweiss|280,0.8,18,23,0.5,0,8.8,3.5|Portion:40
rindgulasch|Rindergulasch, roh|eiweiss|130,0,21,5,0,0,2.1,0.15|Portion:150
weissebohnen|Weiße Bohnen (Dose)|eiweiss|95,12,7,0.5,0.5,6.5,0.1,0.5|Dose:250
schmand|Schmand|milch|240,3.5,2.5,24,3.5,0,16,0.1|EL:25
griess|Weichweizengrieß|brot|345,70,10.5,1,0.7,3.5,0.2,0|EL:12
rundreis|Milchreis, trocken|beilage|350,78,6.8,0.6,0.1,0.8,0.1,0.01|Portion:60
paniermehl|Paniermehl|brot|368,72,11,3,4,4.5,0.6,1.4|EL:10
rosinen|Rosinen|obst|305,70,2.6,0.6,68,5,0.1,0.05|EL:15
apfelmus|Apfelmus, ungesüßt|obst|50,11,0.3,0.2,10,1.8,0,0|Portion:100
tomatenmark|Tomatenmark|gemuese|85,14,4.5,0.5,12,3.5,0.1,0.2|EL:15
kapern|Kapern|sonst|35,3.5,2.3,0.6,0.5,3,0.2,5|EL:10
essig|Essig|sonst|20,0.6,0.1,0,0.6,0,0,0.02|EL:10
backpulver|Backpulver|sonst|100,25,0,0,0,0,0,30|TL:4
`;
const FOODS = (RAW.trim() + '\n' + MEHR).split('\n').map(l => {
  const [id, n, cat, k, por] = l.split('|');
  return { id, n, cat, k: k.split(',').map(Number), por: por.split(';').map(p => { const i = p.lastIndexOf(':'); return [p.slice(0, i), +p.slice(i + 1)] }), liq: cat === 'getraenk' || /milch$/.test(id) && id !== 'kokosmilch' };
});

// Eigene Rezepte. m: f=Frühstück h=Hauptgericht s=Snack, d: vegan/veggie/alles, Mengen für `por` Portionen
const RECIPES = [
 {id:'r1',n:'Beeren-Hafer über Nacht',m:'f',d:'vegan',min:10,por:2,ing:[['hafer',100],['sojamilch',250],['beeren',160],['chia',20],['mandeln',20]],st:['Haferflocken, Chia und Sojadrink in einem Glas verrühren.','Abgedeckt mindestens vier Stunden kalt stellen.','Vor dem Essen umrühren, Beeren und gehackte Mandeln darauf geben.']},
 {id:'r2',n:'Skyr mit Apfel und Walnuss',m:'fs',d:'veggie',min:5,por:1,ing:[['skyr',250],['apfel',120],['walnuss',15],['honig',8]],st:['Apfel in feine Stifte schneiden.','Skyr mit einem Spritzer Wasser glatt rühren.','Apfel, Nüsse und Honig darüber verteilen.']},
 {id:'r3',n:'Spinat-Omelett mit Feta',m:'fh',d:'veggie',min:12,por:1,ing:[['ei',165],['spinat',80],['feta',40],['tomate',80],['olivenoel',5]],st:['Spinat in der Pfanne mit dem Öl zusammenfallen lassen.','Eier verquirlen, darüber gießen und bei kleiner Hitze stocken lassen.','Feta und Tomate auf eine Hälfte geben, zuklappen und servieren.']},
 {id:'r4',n:'Avocadobrot mit Kichererbsen',m:'fh',d:'vegan',min:10,por:2,ing:[['vollkornbrot',200],['avocado',120],['kichererbsen',120],['zitrone',15],['tomate',100]],st:['Brot rösten.','Avocado mit Kichererbsen und Zitronensaft grob zerdrücken, würzen.','Auf das Brot streichen und mit Tomate belegen.']},
 {id:'r5',n:'Bananen-Pfannkuchen',m:'f',d:'veggie',min:15,por:2,ing:[['banane',240],['ei',165],['hafer',80],['heidelbeere',100],['rapsoel',8]],st:['Banane, Eier und Haferflocken fein pürieren. Fünf Minuten quellen lassen.','Kleine Fladen im Öl bei mittlerer Hitze von beiden Seiten backen.','Mit Heidelbeeren anrichten.']},
 {id:'r6',n:'Rotes Linsencurry',m:'h',d:'vegan',min:30,por:4,ing:[['rotelinsen',280],['kokosmilch',330],['passata',400],['spinat',160],['zwiebel',80],['curry',45],['reis',600]],st:['Zwiebel würfeln und mit der Currypaste anschwitzen.','Linsen, passierte Tomaten, Kokosmilch und 400 ml Wasser zugeben. 15 Minuten köcheln.','Spinat unterheben, abschmecken und mit Reis servieren.']},
 {id:'r7',n:'Zitronenhähnchen vom Blech',m:'h',d:'alles',min:40,por:2,ing:[['haehnchen',320],['kartoffel',400],['brokkoli',300],['olivenoel',20],['zitrone',30],['knoblauch',6]],st:['Ofen auf 200 Grad Umluft vorheizen.','Kartoffeln in Spalten mit der Hälfte des Öls 15 Minuten backen.','Hähnchen und Brokkoli mit Zitrone, Knoblauch und restlichem Öl mischen, dazugeben und 18 Minuten garen, bis das Fleisch durch ist.']},
 {id:'r8',n:'Lachs auf Gurken-Quinoa',m:'h',d:'alles',min:25,por:2,ing:[['lachs',250],['quinoa',360],['gurke',250],['joghurt',120],['zitrone',20],['olivenoel',5]],st:['Lachs im Öl auf der Hautseite sechs Minuten braten, wenden, zwei Minuten ziehen lassen.','Gurke würfeln und mit Quinoa und der Hälfte der Zitrone mischen.','Joghurt mit dem Rest Zitrone verrühren und dazu reichen.']},
 {id:'r9',n:'Kürbissuppe mit weißem Schaum',m:'h',d:'vegan',min:35,por:4,ing:[['kuerbis',900],['karotte',200],['zwiebel',80],['kokosmilch',165],['bruehe',800],['kerne',40],['vollkornbrot',200]],st:['Gemüse grob würfeln und in der Brühe 20 Minuten weich kochen.','Fein pürieren. Zwei Drittel der Kokosmilch einrühren.','Restliche Kokosmilch aufschlagen, mit Kernen auf die Suppe geben. Brot dazu.']},
 {id:'r10',n:'Bohnen-Chili mit Mais',m:'h',d:'vegan',min:35,por:4,ing:[['kidney',500],['mais',280],['passata',800],['paprika',320],['zwiebel',160],['olivenoel',15],['reis',500]],st:['Zwiebel und Paprika im Öl anbraten.','Tomaten zugeben, mit Kreuzkümmel, Paprika und Chili würzen, 15 Minuten köcheln.','Bohnen und Mais erhitzen und mit Reis servieren.']},
 {id:'r11',n:'Zucchini-Nudelpfanne mit Garnelen',m:'h',d:'alles',min:20,por:2,ing:[['garnelen',250],['zucchini',400],['nudeln',250],['tomate',200],['knoblauch',9],['olivenoel',15]],st:['Zucchini in lange Streifen hobeln.','Knoblauch und Garnelen im Öl drei Minuten braten.','Tomaten, Zucchini und Nudeln zugeben und kurz durchschwenken.']},
 {id:'r12',n:'Knuspertofu mit Erdnusssoße',m:'h',d:'vegan',min:25,por:2,ing:[['tofu',300],['brokkoli',300],['karotte',160],['erdnussmus',40],['sojasauce',30],['rapsoel',10],['vollkornreis',300]],st:['Tofu würfeln, trocken tupfen und im Öl rundum knusprig braten.','Gemüse fünf Minuten dämpfen.','Erdnussmus mit Sojasauce und heißem Wasser glatt rühren, alles auf dem Reis anrichten.']},
 {id:'r13',n:'Puten-Wrap mit Krautsalat',m:'h',d:'alles',min:15,por:2,ing:[['wrap',124],['pute',240],['kohl',200],['karotte',80],['joghurt',100],['rapsoel',8]],st:['Kohl und Karotte fein raspeln und mit Joghurt, Salz und Pfeffer durchkneten.','Pute in Streifen im Öl durchbraten.','Alles in die erwärmten Fladen rollen.']},
 {id:'r14',n:'Ofen-Süßkartoffel mit Hüttenkäse',m:'h',d:'veggie',min:50,por:2,ing:[['suesskartoffel',600],['huettenkaese',300],['paprika',160],['kerne',20],['salat',80]],st:['Süßkartoffeln einstechen und bei 200 Grad etwa 45 Minuten backen.','Paprika fein würfeln und unter den Hüttenkäse rühren.','Kartoffeln aufbrechen, füllen, Kerne darüber und Salat dazu.']},
 {id:'r15',n:'Auberginen-Hack-Pfanne',m:'h',d:'alles',min:30,por:3,ing:[['hack',375],['aubergine',500],['passata',400],['zwiebel',80],['joghurt',150],['olivenoel',10]],st:['Aubergine würfeln und im Öl kräftig anbraten, herausnehmen.','Hack mit Zwiebel krümelig braten.','Tomaten und Aubergine zugeben, zehn Minuten schmoren und mit Joghurt servieren.']},
 {id:'r16',n:'Thunfisch-Bohnen-Salat',m:'h',d:'alles',min:10,por:2,ing:[['thunfisch',280],['kidney',250],['paprika',160],['zwiebel',40],['salat',100],['olivenoel',15],['zitrone',20]],st:['Bohnen abspülen, Thunfisch abtropfen lassen.','Paprika und Zwiebel fein schneiden.','Alles mit Öl und Zitrone mischen und auf Salat geben.']},
 {id:'r17',n:'Pilz-Gnocchi aus der Pfanne',m:'h',d:'veggie',min:20,por:2,ing:[['gnocchi',400],['champignon',300],['spinat',120],['frischkaese',50],['parmesan',20],['olivenoel',10]],st:['Gnocchi im Öl goldbraun braten.','Pilze zugeben und braten, bis die Flüssigkeit verdampft ist.','Spinat und Frischkäse mit einem Schuss Wasser unterrühren, Parmesan darüber.']},
 {id:'r18',n:'Karotten mit Hummus',m:'s',d:'vegan',min:5,por:1,ing:[['karotte',160],['hummus',50]],st:['Karotten in Stifte schneiden.','Mit Hummus dippen.']},
 {id:'r19',n:'Schoko-Quark mit Banane',m:'s',d:'veggie',min:5,por:1,ing:[['quark',200],['banane',80],['zartbitter',10]],st:['Quark mit etwas Wasser cremig rühren.','Banane in Scheiben unterheben und Schokolade darüber raspeln.']},
 {id:'r20',n:'Dattel-Nuss-Kugeln',m:'s',d:'vegan',min:15,por:6,ing:[['datteln',160],['mandeln',80],['hafer',50],['erdnussmus',30]],st:['Datteln zehn Minuten in heißem Wasser einweichen, abgießen.','Alles fein mixen.','Zwölf Kugeln formen und kalt stellen. Eine Portion sind zwei Stück.']},
 {id:'r21',n:'Tofu-Rührpfanne zum Frühstück',m:'f',d:'vegan',min:12,por:2,ing:[['tofu',300],['tomate',150],['spinat',80],['zwiebel',60],['rapsoel',8],['vollkornbrot',100]],st:['Tofu zerkrümeln und mit Zwiebel im Öl braten.','Mit Kurkuma, Salz und Pfeffer würzen.','Tomate und Spinat kurz mitgaren und mit Brot servieren.']},
 {id:'r22',n:'Haferbrei mit Apfel und Zimt',m:'f',d:'vegan',min:12,por:2,ing:[['hafer',100],['hafermilch',400],['apfel',200],['walnuss',20]],st:['Haferflocken mit dem Haferdrink aufkochen und fünf Minuten sanft köcheln, dabei rühren.','Apfel würfeln und die letzten zwei Minuten mitgaren.','Mit Zimt würzen und gehackte Walnüsse darüberstreuen.']},
 {id:'r23',n:'Rührei mit Radieschenbrot',m:'f',d:'veggie',min:10,por:2,ing:[['ei',220],['butter',10],['mischbrot',180],['radieschen',80]],st:['Eier mit einer Prise Salz verquirlen.','Butter in der Pfanne schmelzen, Eier hineingeben und bei kleiner Hitze langsam zusammenschieben, bis sie gestockt sind.','Auf das Brot geben und mit Radieschenscheiben belegen.']},
 {id:'r24',n:'Heidelbeer-Quark mit Leinsamen',m:'fs',d:'veggie',min:5,por:1,ing:[['quark',250],['heidelbeere',100],['leinsamen',10],['honig',8]],st:['Quark mit einem Schuss Wasser und dem Honig glatt rühren.','Heidelbeeren und geschrotete Leinsamen darauf geben.']},
 {id:'r25',n:'Birchermüsli mit Mandeln',m:'f',d:'veggie',min:10,por:2,ing:[['hafer',100],['joghurt',300],['apfel',150],['rosinen',20],['mandeln',20],['zitrone',10]],st:['Haferflocken und Rosinen mit Joghurt und etwas Wasser verrühren.','Apfel grob reiben, mit Zitronensaft mischen und unterheben.','Mindestens 30 Minuten oder über Nacht kalt stellen, dann mit gehackten Mandeln bestreuen.']},
 {id:'r26',n:'Eier in Tomatensoße',m:'fh',d:'veggie',min:25,por:2,ing:[['passata',400],['paprika',160],['zwiebel',80],['ei',220],['olivenoel',10],['feta',40]],st:['Zwiebel und Paprika klein schneiden und im Öl fünf Minuten braten.','Passierte Tomaten zugeben, mit Kreuzkümmel, Salz und Pfeffer würzen und acht Minuten köcheln.','Vier Mulden in die Soße drücken, je ein Ei hineinschlagen und zugedeckt etwa acht Minuten stocken lassen.','Feta darüberbröseln.']},
 {id:'r27',n:'Grüner Frühstücks-Smoothie',m:'fs',d:'vegan',min:5,por:1,ing:[['banane',120],['spinat',40],['hafermilch',250],['hafer',30],['leinsamen',10]],st:['Spinat waschen.','Alles in den Mixer geben und eine Minute fein pürieren.','Bei Bedarf mit etwas Wasser verdünnen und gleich trinken.']},
 {id:'r28',n:'Erdnussbrot mit Banane',m:'fs',d:'vegan',min:5,por:1,ing:[['vollkornbrot',100],['erdnussmus',30],['banane',100]],st:['Brot nach Wunsch toasten.','Mit Erdnussmus bestreichen und mit Bananenscheiben belegen.']},
 {id:'r29',n:'Toast mit Tomate und Mozzarella',m:'fs',d:'veggie',min:15,por:2,ing:[['toast',100],['mozzarella',125],['tomate',150],['pesto',20]],st:['Ofen auf 200 Grad Oberhitze vorheizen.','Toast dünn mit Pesto bestreichen, mit Tomaten- und Mozzarellascheiben belegen.','Sechs bis acht Minuten überbacken, bis der Käse schmilzt.']},
 {id:'r30',n:'Grießbrei mit Kirschen',m:'fs',d:'veggie',min:15,por:2,ing:[['griess',80],['milch',600],['zucker',15],['kirsche',250]],st:['Milch mit Zucker und einer Prise Salz aufkochen.','Grieß unter Rühren einrieseln lassen und bei kleiner Hitze drei Minuten rühren.','Fünf Minuten quellen lassen und mit entsteinten Kirschen servieren.']},
 {id:'r31',n:'Brötchen mit Schinken und Ei',m:'f',d:'alles',min:15,por:2,ing:[['broetchen',110],['schinken',60],['ei',110],['frischkaese',30],['gurke',80]],st:['Eier in kochendem Wasser neun Minuten hart kochen, abschrecken und schälen.','Brötchen aufschneiden und mit Frischkäse bestreichen.','Mit Schinken, Gurke und Eischeiben belegen.']},
 {id:'r32',n:'Apfelpfannkuchen',m:'f',d:'veggie',min:25,por:2,ing:[['mehl',150],['milch',250],['ei',110],['apfel',200],['zucker',10],['rapsoel',10]],st:['Mehl, Milch, Eier und eine Prise Salz glatt rühren und zehn Minuten ruhen lassen.','Apfel in dünne Scheiben schneiden.','Etwas Öl erhitzen, Teig hineingeben, mit Apfel belegen und von beiden Seiten goldbraun backen.','Mit Zucker und Zimt bestreuen.']},
 {id:'r33',n:'Skyr mit Mango und Cashews',m:'fs',d:'veggie',min:5,por:1,ing:[['skyr',250],['mango',150],['hafer',30],['cashew',10]],st:['Mango würfeln.','Haferflocken und gehackte Cashews in einer trockenen Pfanne kurz rösten.','Skyr in eine Schale geben und alles darauf verteilen.']},
 {id:'r34',n:'Himbeer-Chia-Pudding',m:'fs',d:'vegan',min:10,por:2,ing:[['sojamilch',400],['chia',60],['himbeere',200]],st:['Chiasamen in den Sojadrink rühren, nach zehn Minuten noch einmal umrühren.','Mindestens vier Stunden kalt stellen.','Himbeeren zerdrücken und auf den Pudding geben.']},
 {id:'r35',n:'Körniges Käsebrot mit Radieschen',m:'fs',d:'veggie',min:5,por:1,ing:[['vollkornbrot',100],['huettenkaese',150],['radieschen',60]],st:['Körnigen Frischkäse auf dem Brot verteilen.','Mit Radieschenscheiben belegen, salzen und pfeffern.']},
 {id:'r36',n:'Linseneintopf mit Würstchen',m:'h',d:'alles',min:35,por:4,ing:[['linsen',700],['kartoffel',300],['karotte',200],['sellerie',100],['lauch',100],['wiener',280],['bruehe',800],['essig',15]],st:['Kartoffeln, Karotten, Sellerie und Lauch klein schneiden.','In der Brühe etwa 15 Minuten weich kochen.','Gekochte Linsen und Würstchen zugeben und zehn Minuten bei kleiner Hitze ziehen lassen.','Mit Essig, Salz und Pfeffer abschmecken.']},
 {id:'r37',n:'Frikadellen mit Kartoffelpüree',m:'h',d:'alles',min:45,por:4,ing:[['hack',500],['broetchen',55],['zwiebel',80],['ei',55],['senf',10],['rapsoel',15],['kartoffel',800],['milch',150],['butter',20]],st:['Kartoffeln schälen und in Salzwasser etwa 20 Minuten weich kochen.','Brötchen in Wasser einweichen und ausdrücken, mit Hack, gewürfelter Zwiebel, Ei, Senf, Salz und Pfeffer verkneten.','Acht Frikadellen formen und im Öl von jeder Seite etwa sechs Minuten braten, bis sie innen durch sind.','Kartoffeln mit heißer Milch und Butter zerstampfen und dazu servieren.']},
 {id:'r38',n:'Kartoffelsuppe mit Lauch',m:'h',d:'veggie',min:40,por:4,ing:[['kartoffel',800],['karotte',200],['lauch',150],['sellerie',100],['zwiebel',80],['butter',15],['bruehe',900],['sahne',60]],st:['Zwiebel würfeln und in der Butter glasig dünsten.','Übriges Gemüse klein schneiden, zugeben, Brühe angießen und 25 Minuten kochen.','Die Hälfte pürieren und wieder unterrühren.','Mit Sahne, Muskat, Salz und Pfeffer abschmecken.']},
 {id:'r39',n:'Rindergulasch mit Nudeln',m:'h',d:'alles',min:120,por:4,ing:[['rindgulasch',600],['zwiebel',400],['paprika',160],['tomatenmark',40],['rapsoel',15],['bruehe',500],['nudeln',700]],st:['Fleisch im Öl portionsweise kräftig anbraten und herausnehmen.','Zwiebeln in Streifen im Bratfett bräunen, Tomatenmark und zwei Löffel Paprikapulver kurz mitrösten.','Fleisch und Brühe zugeben und zugedeckt etwa 90 Minuten schmoren.','Paprikastücke die letzten 20 Minuten mitgaren und mit gekochten Nudeln servieren.']},
 {id:'r40',n:'Hühnerfrikassee mit Reis',m:'h',d:'alles',min:40,por:4,ing:[['haehnchen',500],['champignon',200],['erbsen',150],['karotte',150],['butter',25],['mehl',30],['milch',200],['bruehe',400],['zitrone',15],['reis',600]],st:['Hähnchen in der Brühe etwa 15 Minuten sanft garen, herausnehmen und klein schneiden. Brühe aufheben.','Butter schmelzen, Mehl einrühren, nach und nach Milch und Brühe zugeben und glatt rühren.','Karotten und Champignons in Scheiben zugeben und acht Minuten köcheln.','Erbsen und Fleisch drei Minuten erwärmen, mit Zitrone abschmecken und mit gekochtem Reis servieren.']},
 {id:'r41',n:'Käsespätzle mit Röstzwiebeln',m:'h',d:'veggie',min:25,por:3,ing:[['spaetzle',500],['gouda',120],['zwiebel',160],['butter',15],['salat',120],['rapsoel',10],['essig',10]],st:['Zwiebeln in Ringe schneiden und in der Butter langsam goldbraun braten, dann herausnehmen.','Gekochte Spätzle in derselben Pfanne erhitzen.','Geriebenen Käse unterheben, bis er schmilzt, und mit den Zwiebeln bestreuen.','Salat mit Öl und Essig anmachen und dazu essen.']},
 {id:'r42',n:'Klopse in Kapernsoße',m:'h',d:'alles',min:50,por:4,ing:[['hack',500],['ei',55],['paniermehl',40],['zwiebel',80],['bruehe',700],['butter',25],['mehl',30],['sahne',60],['kapern',30],['zitrone',15],['kartoffel',800]],st:['Kartoffeln in Salzwasser kochen.','Hack mit Ei, Paniermehl, fein gewürfelter Zwiebel, Salz und Pfeffer verkneten und zwölf Klopse formen.','Klopse in heißer, nicht sprudelnder Brühe etwa 15 Minuten gar ziehen lassen und herausnehmen.','Butter schmelzen, Mehl einrühren, einen halben Liter Kochbrühe zugeben und fünf Minuten köcheln.','Sahne, Kapern und Zitrone einrühren, Klopse darin erwärmen und mit den Kartoffeln servieren.']},
 {id:'r43',n:'Krautpfanne mit Hackfleisch',m:'h',d:'alles',min:35,por:4,ing:[['hack',400],['kohl',800],['zwiebel',80],['tomatenmark',30],['bruehe',300],['kartoffel',600],['schmand',80],['rapsoel',10]],st:['Kartoffeln in Salzwasser kochen.','Hack mit Zwiebelwürfeln im Öl krümelig braten.','Kohl in Streifen zugeben und fünf Minuten mitbraten, Tomatenmark und Brühe einrühren.','Zugedeckt 15 Minuten schmoren, mit Kümmel würzen und mit Schmand und Kartoffeln servieren.']},
 {id:'r44',n:'Gefüllte Paprika mit Hack',m:'h',d:'alles',min:60,por:4,ing:[['paprika',640],['hack',400],['reis',300],['zwiebel',80],['passata',500],['feta',60]],st:['Ofen auf 180 Grad Umluft vorheizen. Paprika halbieren und entkernen.','Hack mit gekochtem Reis, Zwiebelwürfeln, Salz und Pfeffer mischen und in die Paprika füllen.','Passierte Tomaten in eine Form gießen, würzen und die Paprika hineinsetzen.','Feta darüberbröseln und etwa 40 Minuten backen, bis die Füllung durch ist.']},
 {id:'r45',n:'Schnitzel mit Kartoffel-Gurken-Salat',m:'h',d:'alles',min:45,por:2,ing:[['schwein',300],['mehl',20],['ei',55],['paniermehl',50],['rapsoel',25],['kartoffel',500],['gurke',150],['bruehe',100],['essig',15],['senf',10]],st:['Kartoffeln mit Schale kochen, pellen und in Scheiben schneiden.','Heiße Brühe mit Essig und Senf verrühren, über die Kartoffeln gießen und mit Gurkenscheiben mischen.','Schnitzel flach klopfen, salzen, nacheinander in Mehl, verquirltem Ei und Paniermehl wenden.','Im heißen Öl von jeder Seite drei bis vier Minuten goldbraun braten, bis sie durch sind.']},
 {id:'r46',n:'Kartoffelpuffer mit Apfelmus',m:'h',d:'veggie',min:35,por:3,ing:[['kartoffel',800],['zwiebel',80],['ei',110],['mehl',40],['rapsoel',30],['apfelmus',300]],st:['Rohe Kartoffeln und Zwiebel reiben und in einem Tuch gut ausdrücken.','Mit Ei, Mehl und Salz vermengen.','Kleine flache Puffer im heißen Öl von jeder Seite etwa vier Minuten knusprig braten.','Mit Apfelmus servieren.']},
 {id:'r47',n:'Spargel mit Schinken und Kartoffeln',m:'h',d:'alles',min:40,por:2,ing:[['spargel',1000],['kartoffel',500],['schinken',160],['butter',30],['zitrone',15]],st:['Kartoffeln in Salzwasser kochen.','Spargel schälen, Enden abschneiden und in Wasser mit Salz und etwas Zitrone 12 bis 15 Minuten garen.','Butter schmelzen und mit dem restlichen Zitronensaft verrühren.','Alles mit dem Schinken anrichten und die Butter darübergeben.']},
 {id:'r48',n:'Fisch in Senfsoße',m:'h',d:'alles',min:30,por:2,ing:[['seelachs',300],['kartoffel',500],['senf',25],['milch',200],['butter',15],['mehl',15],['gurke',200],['essig',10]],st:['Kartoffeln in Salzwasser kochen.','Butter schmelzen, Mehl einrühren, Milch nach und nach zugeben und fünf Minuten köcheln. Senf einrühren.','Fisch salzen, in die Soße legen und zugedeckt bei kleiner Hitze etwa acht Minuten garen, bis er zerfällt.','Gurke hobeln, mit Essig und Salz mischen und dazu reichen.']},
 {id:'r49',n:'Flammkuchen mit Speck',m:'h',d:'alles',min:30,por:2,ing:[['mehl',200],['olivenoel',15],['schmand',150],['zwiebel',120],['speck',80]],st:['Ofen auf 230 Grad Ober- und Unterhitze mit Blech vorheizen.','Mehl, Öl, 100 ml Wasser und eine Prise Salz zu einem glatten Teig kneten und sehr dünn ausrollen.','Mit Schmand bestreichen, Zwiebelringe und Speck darauf verteilen, pfeffern.','Auf dem heißen Blech 12 bis 15 Minuten knusprig backen.']},
 {id:'r50',n:'Erbseneintopf mit Gemüse',m:'h',d:'vegan',min:30,por:4,ing:[['erbsen',500],['kartoffel',400],['karotte',200],['lauch',100],['zwiebel',80],['rapsoel',10],['bruehe',800]],st:['Zwiebel im Öl anschwitzen.','Kartoffeln, Karotten und Lauch klein schneiden, zugeben, Brühe angießen und 15 Minuten kochen.','Erbsen fünf Minuten mitgaren.','Ein Drittel pürieren, wieder unterrühren und mit Majoran, Salz und Pfeffer würzen.']},
 {id:'r51',n:'Schupfnudeln mit Sauerkraut',m:'h',d:'alles',min:20,por:3,ing:[['schupfnudeln',500],['sauerkraut',400],['zwiebel',80],['speck',80],['rapsoel',5]],st:['Speck und Zwiebelwürfel im Öl anbraten.','Schupfnudeln zugeben und goldbraun braten.','Abgetropftes Sauerkraut unterheben, fünf Minuten mitbraten und mit Pfeffer würzen.']},
 {id:'r52',n:'Bauernfrühstück',m:'h',d:'alles',min:25,por:2,ing:[['kartoffel',500],['ei',220],['speck',60],['zwiebel',80],['gurke',100],['rapsoel',10]],st:['Gekochte, kalte Kartoffeln in Scheiben schneiden und im Öl knusprig braten.','Speck und Zwiebel zugeben und fünf Minuten mitbraten.','Eier verquirlen, darübergießen und bei kleiner Hitze stocken lassen.','Mit Gurke servieren.']},
 {id:'r53',n:'Tomatensuppe mit weißen Bohnen',m:'h',d:'vegan',min:30,por:3,ing:[['weissebohnen',500],['passata',400],['karotte',150],['sellerie',100],['zwiebel',80],['olivenoel',15],['bruehe',500],['mischbrot',135]],st:['Zwiebel, Karotten und Sellerie fein würfeln und im Öl acht Minuten anschwitzen.','Passierte Tomaten und Brühe zugeben und 12 Minuten köcheln.','Bohnen abspülen, fünf Minuten miterwärmen und mit Rosmarin würzen.','Mit Brot servieren.']},
 {id:'r54',n:'Spaghetti mit Hacksoße',m:'h',d:'alles',min:45,por:4,ing:[['hack',400],['passata',700],['karotte',100],['sellerie',60],['zwiebel',80],['olivenoel',10],['nudeln',880],['parmesan',40]],st:['Zwiebel, Karotte und Sellerie sehr fein würfeln und im Öl anbraten.','Hack zugeben und krümelig braten, bis es Farbe hat.','Passierte Tomaten zugeben, mit Oregano, Salz und Pfeffer würzen und 25 Minuten köcheln.','Mit gekochten Nudeln und geriebenem Parmesan servieren.']},
 {id:'r55',n:'Nudeln mit Linsen-Tomaten-Soße',m:'h',d:'vegan',min:30,por:4,ing:[['rotelinsen',200],['passata',800],['karotte',150],['zwiebel',80],['knoblauch',6],['olivenoel',15],['vollkornnudeln',880]],st:['Zwiebel, Knoblauch und Karotten fein würfeln und im Öl anbraten.','Linsen, passierte Tomaten und 300 ml Wasser zugeben.','15 Minuten köcheln, bis die Linsen weich sind, und mit Oregano, Salz und Pfeffer würzen.','Mit gekochten Nudeln mischen.']},
 {id:'r56',n:'Pesto-Nudeln mit grünen Bohnen',m:'h',d:'veggie',min:20,por:2,ing:[['nudeln',450],['pesto',50],['gruenebohnen',250],['tomate',150]],st:['Bohnen putzen und in Salzwasser etwa zehn Minuten garen.','Tomaten würfeln.','Gekochte Nudeln mit Bohnen, Pesto und einem Schuss Nudelwasser mischen und die Tomaten unterheben.']},
 {id:'r57',n:'Nudelauflauf mit Brokkoli',m:'h',d:'veggie',min:45,por:3,ing:[['nudeln',660],['brokkoli',400],['milch',250],['ei',110],['gouda',100]],st:['Ofen auf 180 Grad Umluft vorheizen. Brokkoli in Röschen drei Minuten vorkochen.','Gekochte Nudeln und Brokkoli in eine Form geben.','Milch und Eier verquirlen, mit Muskat, Salz und Pfeffer würzen und darübergießen.','Mit geriebenem Käse bestreuen und etwa 25 Minuten backen.']},
 {id:'r58',n:'Hähnchen-Gemüse-Pfanne mit Ingwer',m:'h',d:'alles',min:25,por:2,ing:[['haehnchen',300],['paprika',160],['brokkoli',200],['karotte',100],['sojasauce',30],['ingwer',10],['rapsoel',10],['reis',360]],st:['Hähnchen in Streifen schneiden und im heißen Öl etwa sechs Minuten rundum braten, bis es durch ist. Herausnehmen.','Gemüse klein schneiden und mit geriebenem Ingwer fünf Minuten braten.','Fleisch und Sojasauce zugeben und kurz schwenken.','Mit gekochtem Reis servieren.']},
 {id:'r59',n:'Hähnchen-Kokos-Curry',m:'h',d:'alles',min:30,por:3,ing:[['haehnchen',450],['kokosmilch',250],['curry',40],['zucchini',200],['paprika',160],['reis',540]],st:['Currypaste in einem Topf mit zwei Löffeln Kokosmilch anrösten.','Hähnchen in Würfeln zugeben und rundum anbraten.','Restliche Kokosmilch, Zucchini und Paprika zugeben und etwa zwölf Minuten köcheln, bis das Fleisch durch ist.','Mit gekochtem Reis servieren.']},
 {id:'r60',n:'Kichererbsen-Spinat-Curry',m:'h',d:'vegan',min:25,por:3,ing:[['kichererbsen',480],['spinat',300],['kokosmilch',250],['passata',300],['zwiebel',80],['ingwer',10],['curry',30],['reis',540]],st:['Zwiebel und Ingwer fein würfeln und mit der Currypaste anschwitzen.','Kokosmilch, passierte Tomaten und abgespülte Kichererbsen zugeben und zehn Minuten köcheln.','Spinat unterheben, bis er zusammenfällt.','Mit gekochtem Reis servieren.']},
 {id:'r61',n:'Gebratener Reis mit Ei',m:'h',d:'veggie',min:15,por:2,ing:[['reis',450],['ei',165],['erbsen',120],['karotte',100],['lauch',80],['sojasauce',25],['rapsoel',15]],st:['Karotte und Lauch fein schneiden und in der Hälfte des Öls vier Minuten braten.','Kalten, gekochten Reis und Erbsen zugeben und kräftig anbraten.','Zur Seite schieben, Eier im restlichen Öl stocken lassen und untermischen.','Mit Sojasauce würzen.']},
 {id:'r62',n:'Ofengemüse mit Feta',m:'h',d:'veggie',min:40,por:2,ing:[['kartoffel',400],['paprika',160],['zucchini',200],['zwiebel',80],['feta',120],['olivenoel',20]],st:['Ofen auf 200 Grad Umluft vorheizen.','Kartoffeln in kleine Würfel schneiden, mit der Hälfte des Öls mischen und 12 Minuten backen.','Übriges Gemüse in Stücken mit restlichem Öl und Rosmarin zugeben.','Feta darüberbröseln und weitere 18 Minuten backen.']},
 {id:'r63',n:'Bauernsalat mit Feta und Brot',m:'h',d:'veggie',min:12,por:2,ing:[['gurke',300],['tomate',300],['paprika',160],['zwiebel',40],['feta',120],['olivenoel',15],['essig',10],['mischbrot',90]],st:['Gurke, Tomaten und Paprika in grobe Stücke, Zwiebel in feine Ringe schneiden.','Mit Öl, Essig, Oregano, Salz und Pfeffer mischen.','Feta darauf geben und mit Brot servieren.']},
 {id:'r64',n:'Couscous-Salat mit Kichererbsen',m:'h',d:'vegan',min:15,por:2,ing:[['couscous',360],['kichererbsen',240],['gurke',200],['tomate',200],['zitrone',30],['olivenoel',15]],st:['Gekochten Couscous auflockern und abkühlen lassen.','Gurke und Tomaten würfeln, Kichererbsen abspülen.','Alles mit Zitrone, Öl, Salz und Petersilie mischen und kurz ziehen lassen.']},
 {id:'r65',n:'Steak mit Bohnen und Kartoffelspalten',m:'h',d:'alles',min:45,por:2,ing:[['rind',360],['gruenebohnen',300],['kartoffel',500],['rapsoel',15],['butter',10]],st:['Ofen auf 200 Grad Umluft vorheizen. Kartoffelspalten mit zwei Dritteln des Öls mischen und 30 Minuten backen.','Bohnen in Salzwasser zehn Minuten garen und in der Butter schwenken.','Steaks im restlichen heißen Öl je nach Dicke zwei bis vier Minuten pro Seite braten.','Fünf Minuten ruhen lassen, salzen und mit Beilagen servieren.']},
 {id:'r66',n:'Blumenkohl mit Käsesoße und Schinken',m:'h',d:'alles',min:30,por:2,ing:[['blumenkohl',800],['milch',250],['butter',15],['mehl',15],['gouda',90],['schinken',80]],st:['Blumenkohl in Röschen teilen und in Salzwasser etwa zehn Minuten garen.','Butter schmelzen, Mehl einrühren, Milch nach und nach zugeben und fünf Minuten köcheln.','Käse in der Soße schmelzen und mit Muskat würzen.','Soße über den Blumenkohl geben und mit Schinkenstreifen bestreuen.']},
 {id:'r67',n:'Zucchini-Schiffchen mit Hack',m:'h',d:'alles',min:45,por:3,ing:[['zucchini',800],['hack',300],['tomate',200],['zwiebel',80],['mozzarella',125],['olivenoel',5]],st:['Ofen auf 180 Grad Umluft vorheizen. Zucchini längs halbieren, aushöhlen und das Innere würfeln.','Hack und Zwiebel im Öl krümelig braten, Zucchiniwürfel und Tomaten fünf Minuten mitgaren und würzen.','In die Zucchini füllen und mit Mozzarella belegen.','Etwa 20 Minuten backen.']},
 {id:'r68',n:'Lachs auf Rahmspinat aus dem Ofen',m:'h',d:'alles',min:30,por:2,ing:[['lachs',250],['spinat',400],['frischkaese',60],['tomate',150],['knoblauch',6],['zitrone',15]],st:['Ofen auf 180 Grad Umluft vorheizen.','Spinat mit Knoblauch in der Pfanne zusammenfallen lassen, Frischkäse einrühren und würzen.','In eine Form geben, Lachs darauflegen und mit Tomaten und Zitrone belegen.','Etwa 15 Minuten backen, bis der Lachs innen gar ist.']},
 {id:'r69',n:'Süßkartoffelsuppe mit Erdnuss',m:'h',d:'vegan',min:35,por:3,ing:[['suesskartoffel',600],['karotte',200],['zwiebel',80],['ingwer',15],['passata',200],['erdnussmus',60],['bruehe',700]],st:['Süßkartoffeln, Karotten, Zwiebel und Ingwer klein schneiden.','Mit passierten Tomaten und Brühe 20 Minuten weich kochen.','Erdnussmus zugeben, fein pürieren und mit Salz und Chili abschmecken.']},
 {id:'r70',n:'Burger mit Käse, selbst gemacht',m:'h',d:'alles',min:20,por:2,ing:[['hack',250],['broetchen',110],['gouda',40],['tomate',80],['salat',40],['zwiebel',30],['gurke',40],['ketchup',30],['rapsoel',5]],st:['Hack salzen, pfeffern und zu zwei flachen Scheiben formen.','Im Öl von jeder Seite vier bis fünf Minuten durchbraten, zum Schluss den Käse darauf schmelzen lassen.','Brötchen aufschneiden und anrösten.','Mit Ketchup, Salat, Fleisch, Tomate, Gurke und Zwiebel belegen.']},
 {id:'r71',n:'Salat mit Hähnchen und Croûtons',m:'h',d:'alles',min:20,por:2,ing:[['haehnchen',300],['salat',250],['toast',50],['parmesan',30],['joghurt',100],['senf',8],['zitrone',15],['olivenoel',10]],st:['Toast würfeln und in einer trockenen Pfanne rösten, herausnehmen.','Hähnchen im Öl von jeder Seite etwa sechs Minuten braten, bis es durch ist, und in Streifen schneiden.','Joghurt mit Senf, Zitrone, der Hälfte des Parmesans, Salz und Pfeffer verrühren.','Salat mit der Soße mischen und alles darauf anrichten.']},
 {id:'r72',n:'Rote-Bete-Salat mit Linsen',m:'h',d:'veggie',min:10,por:2,ing:[['rotebete',300],['linsen',360],['feta',80],['walnuss',25],['salat',80],['essig',15],['olivenoel',10]],st:['Gekochte Rote Bete würfeln.','Mit gekochten Linsen, Essig, Öl, Salz und Pfeffer mischen.','Auf dem Salat anrichten und mit Feta und Walnüssen bestreuen.']},
 {id:'r73',n:'Apfelspalten mit Erdnussmus',m:'s',d:'vegan',min:5,por:1,ing:[['apfel',150],['erdnussmus',20]],st:['Apfel in Spalten schneiden.','In das Erdnussmus dippen.']},
 {id:'r74',n:'Kräuterquark mit Gurkensticks',m:'s',d:'veggie',min:5,por:1,ing:[['quark',150],['gurke',200]],st:['Quark mit einem Schuss Wasser, gehackten Kräutern, Salz und Pfeffer verrühren.','Gurke in Stifte schneiden und dippen.']},
 {id:'r75',n:'Knusprige Kichererbsen',m:'s',d:'vegan',min:40,por:4,ing:[['kichererbsen',480],['olivenoel',15]],st:['Ofen auf 200 Grad Umluft vorheizen. Kichererbsen abspülen und sehr gut trocken tupfen.','Mit Öl, Paprikapulver und Salz mischen und auf einem Blech verteilen.','Etwa 30 Minuten rösten, zwischendurch einmal wenden.']},
 {id:'r76',n:'Bananen-Hafer-Kekse',m:'s',d:'vegan',min:25,por:6,ing:[['banane',240],['hafer',150],['zartbitter',30]],st:['Ofen auf 180 Grad Ober- und Unterhitze vorheizen.','Bananen zerdrücken und mit Haferflocken und gehackter Schokolade mischen.','Zwölf Kekse auf ein Blech setzen und etwa 15 Minuten backen.']},
 {id:'r77',n:'Bunter Obstsalat',m:'s',d:'vegan',min:10,por:2,ing:[['apfel',150],['orange',150],['kiwi',75],['traube',100],['zitrone',10]],st:['Obst in mundgerechte Stücke schneiden.','Mit Zitronensaft mischen und kurz ziehen lassen.']},
 {id:'r78',n:'Schnelles Himbeer-Joghurt-Eis',m:'s',d:'veggie',min:5,por:3,ing:[['himbeere',250],['griechisch',200],['honig',20]],st:['Gefrorene Himbeeren fünf Minuten antauen lassen.','Mit Joghurt und Honig cremig mixen und sofort servieren.']},
 {id:'r79',n:'Bratapfel mit Walnüssen',m:'s',d:'veggie',min:35,por:2,ing:[['apfel',300],['walnuss',20],['rosinen',20],['honig',10],['butter',5]],st:['Ofen auf 180 Grad Ober- und Unterhitze vorheizen. Kerngehäuse der Äpfel ausstechen.','Gehackte Walnüsse, Rosinen, Honig und Zimt mischen und einfüllen.','Butterflöckchen daraufsetzen und etwa 25 Minuten backen.']},
 {id:'r80',n:'Knäckebrot mit Frischkäse und Gurke',m:'s',d:'veggie',min:5,por:1,ing:[['knaecke',36],['frischkaese',40],['gurke',60]],st:['Knäckebrot mit Frischkäse bestreichen.','Mit Gurkenscheiben belegen und pfeffern.']},
 {id:'r81',n:'Saftige Apfelmuffins',m:'s',d:'veggie',min:40,por:12,ing:[['mehl',200],['apfel',250],['ei',110],['joghurt',150],['zucker',70],['rapsoel',50],['backpulver',8]],st:['Ofen auf 180 Grad Ober- und Unterhitze vorheizen und zwölf Muffinförmchen bereitstellen.','Eier, Zucker, Öl und Joghurt verrühren.','Mehl und Backpulver kurz unterrühren, Apfelwürfel unterheben.','In die Förmchen füllen und etwa 25 Minuten backen.']},
 {id:'r82',n:'Milchreis mit Apfelmus',m:'s',d:'veggie',min:40,por:3,ing:[['rundreis',120],['milch',600],['zucker',15],['apfelmus',150]],st:['Milch mit Zucker und einer Prise Salz aufkochen.','Reis einrühren und bei kleinster Hitze etwa 30 Minuten quellen lassen, dabei öfter umrühren.','Mit Apfelmus und Zimt servieren.']},
 {id:'r83',n:'Edamame mit Zitrone und Salz',m:'s',d:'vegan',min:8,por:2,ing:[['edamame',240],['zitrone',10]],st:['Edamame in Salzwasser etwa fünf Minuten kochen und abgießen.','Mit Zitronensaft und grobem Salz mischen.']},
 {id:'r84',n:'Avocado-Dip mit Gemüsesticks',m:'s',d:'vegan',min:10,por:2,ing:[['avocado',160],['zitrone',15],['tomate',60],['karotte',160],['paprika',160]],st:['Avocado mit Zitronensaft zerdrücken, salzen und pfeffern.','Tomate fein würfeln und unterheben.','Karotten und Paprika in Stifte schneiden und dippen.']},
 {id:'r85',n:'Schinkenröllchen mit Gurke',m:'s',d:'alles',min:5,por:1,ing:[['schinken',80],['frischkaese',40],['gurke',100]],st:['Schinkenscheiben dünn mit Frischkäse bestreichen.','Je einen Gurkenstift darauflegen und aufrollen.']}
];
const ACTS = [['Spazierengehen',3.3],['Zügiges Gehen',4.3],['Wandern',6],['Joggen',8],['Laufen, schnell',10.5],['Radfahren, gemütlich',5],['Radfahren, zügig',8],['Schwimmen',6.5],['Krafttraining',5],['Yoga',2.8],['Pilates',3],['Tanzen',5],['Fußball',7.5],['Tennis',7],['Klettern',6.5],['Rudern',7],['Crosstrainer',5.5],['Seilspringen',11],['Hausputz',3.3],['Gartenarbeit',4]];
const FASTS = [
 {id:'12',n:'12 : 12',h:12,t:'Sanfter Einstieg',x:'Zwölf Stunden Pause, meist über Nacht.'},
 {id:'14',n:'14 : 10',h:14,t:'Spätes Frühstück',x:'Zehn Stunden Zeit für drei Mahlzeiten.'},
 {id:'16',n:'16 : 8',h:16,t:'Zwei Hauptmahlzeiten',x:'Der Klassiker mit acht Stunden Essenszeit.'},
 {id:'18',n:'18 : 6',h:18,t:'Für Geübte',x:'Kurzes Essensfenster am Nachmittag.'},
 {id:'20',n:'20 : 4',h:20,t:'Sehr kurzes Fenster',x:'Nur mit Erfahrung und guter Planung.'},
 {id:'52',n:'5 : 2',h:24,t:'Zwei leichte Tage',x:'An zwei Tagen pro Woche isst du etwa ein Viertel deines Ziels.',light:[1,4]},
 {id:'61',n:'6 : 1',h:24,t:'Ein leichter Tag',x:'An einem Tag pro Woche isst du etwa ein Viertel deines Ziels.',light:[1]}
];
