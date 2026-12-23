/*
 * Einkaufsliste-Karte für Home Assistant
 * Zeigt eine Bring!-Liste (Integration „einkaufsliste“) als hübsche Kacheln an –
 * mit Reitern für Geschäfte.
 * https://github.com/domiundergroun/Einkaufsliste
 */
const CARD_VERSION = "2.2.0";

const ACCENTS = {
  bring: ["#ee524f", "#d63d3a"],
  smaragd: ["#1fae7a", "#13895e"],
  ozean: ["#2f80ed", "#1c5fc0"],
  violett: ["#8b5cf6", "#6d3fe0"],
  orange: ["#f2994a", "#e07b22"],
  graphit: ["#4b5563", "#2f3742"],
  theme: ["var(--primary-color)", "var(--primary-color)"],
};

function foldKey(s) {
  return String(s ?? "")
    .toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .replace(/[éèê]/g, "e").replace(/[áàâ]/g, "a").replace(/[ç]/g, "c")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

// Emoji → Stichwörter (deutsch). Zusammengesetzte Wörter werden über die Endung erkannt
// (z. B. „Vollkornbrot“ → brot, „Bergkäse“ → käse).
const EMOJI_CATALOG = [
  ["🥛", "milch,haferdrink,sojadrink,mandeldrink,reisdrink,pflanzendrink,barista,vollmilch,frischmilch,h-milch,hafermilch,sojamilch,mandelmilch,reismilch,buttermilch,sahne,schlagsahne,kaffeesahne,kondensmilch,kaffeeweißer,milchdrink"],
  ["🧀", "käse,gouda,emmentaler,edamer,parmesan,mozzarella,feta,camembert,brie,frischkäse,hüttenkäse,bergkäse,cheddar,raclette,halloumi,mascarpone,ricotta,schafskäse,reibekäse,tilsiter,butterkäse,scheibenkäse,grana padano,gorgonzola,leerdammer,appenzeller,hirtenkäse,streichkäse,ziegenkäse,pecorino"],
  ["🧈", "butter,margarine,kräuterbutter,süßrahmbutter,ghee,butterschmalz,schmalz"],
  ["🥚", "ei,eier,wachteleier,bio-eier"],
  ["🥣", "joghurt,naturjoghurt,quark,magerquark,skyr,müsli,cornflakes,haferflocken,porridge,granola,kefir,ayran,frühstücksflocken,cerealien,schmand,saure sahne,crème fraîche,creme fraiche,dickmilch,naturjogurt,jogurt,jogurt natur"],
  ["🍮", "pudding,grießpudding,dessert,götterspeise,mousse,tiramisu,panna cotta,milchschnitte"],
  ["🍞", "brot,toast,toastbrot,vollkornbrot,mischbrot,sauerteigbrot,knäckebrot,sandwich,sandwichtoast,weißbrot,roggenbrot,graubrot,dinkelbrot,pumpernickel,zwieback"],
  ["🥖", "baguette,brötchen,semmel,semmeln,ciabatta,laugenstange,aufbackbrötchen,schrippe,weckle,baguettebrötchen,kaiserbrötchen"],
  ["🥐", "croissant,croissants,hörnchen,gebäck,plunder,teilchen,franzbrötchen,schnecke,brioche"],
  ["🥨", "brezel,brezeln,breze,laugenbrezel,salzstangen,salzbrezeln,mini laugis,laugis,laugi,laugenzopf,laugenzöpfe,laugengebäck,mini laugenstangen,laugenstangen"],
  ["🥯", "bagel,bagels"],
  ["🫓", "fladenbrot,pita,naan,wraps,tortilla,tortillas,lavash,yufka"],
  ["🧇", "waffel,waffeln"],
  ["🥞", "pfannkuchen,pancakes,crêpes,crepes,eierkuchen"],
  ["🍰", "kuchen,torte,käsekuchen,obstkuchen,marmorkuchen,tortenboden"],
  ["🧁", "muffin,muffins,cupcakes,muffinförmchen"],
  ["🍪", "keks,kekse,cookies,plätzchen,butterkekse,löffelbiskuit,löffelbiskuits,leibniz,oreo,lebkuchen,spekulatius,printen"],
  ["🍫", "schokolade,schoko,kakao,kakaopulver,schokoriegel,kuvertüre,schokotropfen,pralinen,überraschungsei,nougat,milka,ritter sport"],
  ["🍬", "bonbons,gummibärchen,süßigkeiten,fruchtgummi,lakritz,kaugummi,marshmallows,weingummi,haribo"],
  ["🍭", "lutscher,lolli"],
  ["🧂", "salz,meersalz,jodsalz,pfeffer,gewürze,gewürz,paprikapulver,curry,currypulver,zimt,muskat,oregano,brühwürfel,kümmel,chiliflocken,gewürzmischung,kurkuma,cayennepfeffer,vanille,nelken,lorbeer"],
  ["🍚", "reis,basmati,basmatireis,jasminreis,risottoreis,milchreis,langkornreis,wildreis,sushireis,parboiled"],
  ["🍝", "nudeln,pasta,spaghetti,penne,fusilli,farfalle,tagliatelle,lasagne,lasagneplatten,makkaroni,tortellini,ravioli,gnocchi,spätzle,bandnudeln,eiernudeln,suppennudeln,rigatoni,linguine,maccheroni"],
  ["🍜", "ramen,instantnudeln,mie-nudeln,glasnudeln,reisnudeln,suppe,brühe,gemüsebrühe,hühnerbrühe,rinderbrühe,fond,eintopf,tütensuppe"],
  ["🌾", "mehl,weizenmehl,dinkelmehl,roggenmehl,vollkornmehl,grieß,couscous,bulgur,quinoa,hirse,polenta,hefe,trockenhefe,backpulver,natron,paniermehl,semmelbrösel,speisestärke,stärke,gelatine,haferkleie,leinsamen,chiasamen"],
  ["🍬", "zucker,puderzucker,vanillezucker,rohrzucker,brauner zucker,gelierzucker,süßstoff,xylit,würfelzucker"],
  ["🍯", "honig,marmelade,konfitüre,nutella,aufstrich,nussnougatcreme,sirup,ahornsirup,agavendicksaft,gelee,apfelmus,zuckerrübensirup"],
  ["🥜", "erdnüsse,erdnuss,nüsse,walnüsse,haselnüsse,cashews,cashewkerne,erdnussbutter,pistazien,studentenfutter,macadamia,pekannüsse,paranüsse,nussmischung"],
  ["🌰", "maronen,kastanien,mandeln,gemahlene mandeln,mandelblättchen"],
  ["🍎", "apfel,äpfel,boskop,elstar,pink lady,braeburn,gala,obst,frisches obst,obstkorb,obst gemischt,obstmix,gemischtes obst,saisonobst"],
  ["🍏", "grüner apfel,granny smith"],
  ["🍐", "birne,birnen"],
  ["🍊", "orange,orangen,mandarine,mandarinen,clementine,clementinen,grapefruit,blutorangen"],
  ["🍋", "zitrone,zitronen,limette,limetten,zitronensaft,limettensaft"],
  ["🍌", "banane,bananen"],
  ["🍉", "wassermelone,melone"],
  ["🍈", "honigmelone,cantaloupe,galiamelone"],
  ["🍇", "trauben,weintrauben,rosinen"],
  ["🍓", "erdbeere,erdbeeren"],
  ["🫐", "heidelbeeren,blaubeeren,beeren,himbeeren,brombeeren,johannisbeeren,cranberrys,cranberries,stachelbeeren,beerenmischung"],
  ["🍒", "kirsche,kirschen,sauerkirschen"],
  ["🍑", "pfirsich,pfirsiche,nektarine,nektarinen,aprikose,aprikosen,pflaumen,zwetschgen,mirabellen"],
  ["🥭", "mango,mangos,papaya,maracuja,passionsfrucht"],
  ["🍍", "ananas"],
  ["🥥", "kokosnuss,kokos,kokosmilch,kokosraspeln,kokosöl"],
  ["🥝", "kiwi,kiwis"],
  ["🍅", "tomate,tomaten,cherrytomaten,cocktailtomaten,rispentomaten,passierte tomaten,tomatenmark,dosentomaten,stückige tomaten,getrocknete tomaten,tomatensoße,tomatensauce"],
  ["🍆", "aubergine,auberginen"],
  ["🥑", "avocado,avocados,guacamole"],
  ["🫛", "erbsen,zuckerschoten,edamame,erbsen und möhren"],
  ["🥦", "brokkoli,broccoli,blumenkohl,romanesco,rosenkohl,kohlrabi"],
  ["🥬", "salat,eisbergsalat,kopfsalat,rucola,spinat,blattspinat,mangold,chinakohl,kohl,weißkohl,rotkohl,wirsing,grünkohl,feldsalat,lauch,porree,römersalat,pak choi,sauerkraut,lollo rosso,radicchio,endivie"],
  ["🥒", "gurke,gurken,salatgurke,zucchini,essiggurken,gewürzgurken,cornichons,minigurken"],
  ["🌶️", "chili,chilis,peperoni,jalapeños,jalapenos,peperoncini,sambal,sriracha,tabasco"],
  ["🫑", "paprika,paprikaschoten,spitzpaprika"],
  ["🌽", "mais,maiskolben,zuckermais"],
  ["🥕", "karotte,karotten,möhre,möhren,rüebli,pastinaken,petersilienwurzel,rote bete,rote beete,radieschen,rettich,sellerie,knollensellerie,staudensellerie,fenchel,spargel"],
  ["🫒", "oliven,olivenöl,öl,rapsöl,sonnenblumenöl,speiseöl,bratöl,sesamöl,leinöl,kapern"],
  ["🧄", "knoblauch,knoblauchzehen,knofi"],
  ["🧅", "zwiebel,zwiebeln,rote zwiebeln,schalotten,frühlingszwiebeln,lauchzwiebeln,röstzwiebeln,gemüsezwiebel"],
  ["🥔", "kartoffel,kartoffeln,festkochende kartoffeln,mehligkochende kartoffeln,pommes,pommes frites,kroketten,kartoffelpüree,rösti,kartoffelpuffer,bratkartoffeln,kartoffelsalat,gnocchi,knödelteig,kloßteig,kartoffelknödelteig,knödel,klöße,kartoffelknödel,semmelknödel"],
  ["🍠", "süßkartoffel,süßkartoffeln"],
  ["🫚", "ingwer,kurkumawurzel"],
  ["🍄", "pilze,champignons,pfifferlinge,steinpilze,austernpilze,shiitake,kräuterseitlinge"],
  ["🫘", "bohnen,grüne bohnen,kidneybohnen,weiße bohnen,linsen,rote linsen,kichererbsen,baked beans,sojabohnen,tofu,tempeh"],
  ["🌿", "kräuter,petersilie,basilikum,schnittlauch,dill,koriander,minze,rosmarin,thymian,salbei,kresse,pesto,kräuter der provence,bärlauch"],
  ["🥗", "salatmischung,salatbox,krautsalat,nudelsalat,salatdressing,dressing"],
  ["🍕", "pizza,tiefkühlpizza,pizzateig,flammkuchen,flammkuchenteig,baguette pizza"],
  ["🌮", "tacos,taco,taco shells,nachos,burritos,enchiladas"],
  ["🍔", "burger,burgerbrötchen,burger patties,patties,hamburger,cheeseburger"],
  ["🌭", "wurst,würstchen,wiener,wienerle,frankfurter,bratwurst,bockwurst,currywurst,salami,aufschnitt,leberwurst,mortadella,chorizo,mettwurst,lyoner,fleischwurst,teewurst,leberkäse,hot dog,weißwurst,cabanossi,landjäger"],
  ["🥓", "speck,schinken,bacon,kochschinken,schinkenwürfel,parmaschinken,serranoschinken,katenschinken,lachsschinken,bacon streifen,putenschinken"],
  ["🥩", "fleisch,steak,steaks,rindfleisch,schweinefleisch,hackfleisch,hack,gulasch,schnitzel,braten,lamm,lammfleisch,kotelett,rinderhack,gemischtes hack,rinderfilet,filet,rouladen,geschnetzeltes,schweinebauch,spareribs,ribs,minutensteaks,kalbfleisch,wild,frikadellen,cevapcici,hackbällchen,mett"],
  ["🍗", "hähnchen,hühnchen,huhn,hähnchenbrust,hühnerbrust,chicken,chicken wings,chicken nuggets,nuggets,pute,putenbrust,putenfleisch,putenschnitzel,hähnchenschenkel,hähnchenkeulen,ente,entenbrust,geflügel,hühnerfrikassee,gans"],
  ["🐟", "fisch,lachs,lachsfilet,räucherlachs,thunfisch,forelle,kabeljau,seelachs,hering,matjes,makrele,fischstäbchen,sardinen,dorade,pangasius,zander,rotbarsch,scholle,fischfilet,rollmops,backfisch"],
  ["🦐", "garnelen,shrimps,krabben,scampi,gambas,meeresfrüchte,muscheln,miesmuscheln,hummer"],
  ["🦑", "tintenfisch,calamari,oktopus,tintenfischringe"],
  ["🍣", "sushi,nori,noriblätter,wasabi"],
  ["🥟", "maultaschen,dumplings,teigtaschen,piroggen,pelmeni,gyoza,frühlingsrollen,samosas,empanadas"],
  ["🧆", "falafel,hummus,humus,tahini"],
  ["🥙", "döner,gyros,kebab,dürüm,gyrosfleisch"],
  ["🥧", "quiche,blätterteig,mürbeteig,pizzateig,strudelteig,yufkateig,filoteig,pastete,tarte"],
  ["🍳", "pfanne,bratfett,rührei,spiegelei"],
  ["🥫", "dose,dosen,konserve,konserven,ketchup,senf,mayonnaise,mayo,remoulade,soße,sauce,bbq sauce,grillsoße,currysoße,hollandaise,bratensoße,soßenbinder,ravioli dose,eintopf dose,dosenmais,dosenbohnen,kidneybohnen dose,tomatenketchup,aioli,tzatziki,salsa"],
  ["🍶", "essig,balsamico,weißweinessig,apfelessig,sojasauce,sojasoße,worcestersauce,fischsauce,teriyaki,hoisin,austernsauce"],
  ["☕", "kaffee,kaffeebohnen,espresso,kaffeepads,kaffeekapseln,kapseln,cappuccino,instantkaffee,filterkaffee,kaffeepulver,latte macchiato,cold brew,kaffeefilter,filtertüten"],
  ["🍵", "tee,jasmintee,earl grey,ostfriesentee,hagebuttentee,salbeitee,brennnesseltee,yogi tee,grüner tee,schwarzer tee,früchtetee,kräutertee,pfefferminztee,kamillentee,rooibos,matcha,chai,teebeutel,fencheltee,ingwertee,mate"],
  ["🧋", "eistee,eiskaffee,bubble tea,ice tea"],
  ["🧃", "saft,orangensaft,o-saft,apfelsaft,multivitaminsaft,traubensaft,smoothie,smoothies,apfelschorle,schorle,saftschorle,direktsaft,nektar,kirschsaft,maracujasaft,ananassaft,tomatensaft,karottensaft,capri-sun,capri sun"],
  ["🥤", "cola,cola zero,coca-cola,coca cola,pepsi,limo,limonade,fanta,sprite,spezi,mezzo mix,energydrink,energy drink,red bull,monster,club mate,mate tee,fassbrause,bionade,tonic,tonic water,ginger ale,bitter lemon,eistee pulver,sirupwasser,sodastream"],
  ["💧", "wasser,mineralwasser,sprudel,sprudelwasser,stilles wasser,medium,heilwasser,wasserkisten,kisten wasser"],
  ["🍺", "bier,pils,pilsner,weizen,weizenbier,weißbier,radler,alster,alkoholfreies bier,helles,export,kölsch,alt,altbier,craft beer,ipa,dunkles,bockbier,cider"],
  ["🍷", "wein,rotwein,weißwein,rosé,rose,roséwein,glühwein,sangria,merlot,riesling,dornfelder,grauburgunder,chardonnay,lambrusco"],
  ["🍾", "sekt,prosecco,champagner,crémant,cremant,secco,hugo,aperol,spritz"],
  ["🥃", "whisky,whiskey,schnaps,rum,wodka,vodka,gin,likör,korn,ouzo,tequila,jägermeister,amaretto,eierlikör,obstler,cognac,weinbrand,baileys,limoncello,mezcal,grappa"],
  ["🧊", "eiswürfel,crushed ice,crushed eis,eis würfel"],
  ["🍨", "eis,erdbeereis,schokoladeneis,schokoeis,zitroneneis,mangoeis,joghurteis,nusseis,stracciatellaeis,himbeereis,kirscheis,bananeneis,kokoseis,karamelleis,eiscreme,speiseeis,vanilleeis,schokoeis,stieleis,eis am stiel,sorbet,frozen yoghurt,magnum,cornetto,eiskonfekt"],
  ["🍿", "popcorn,chips,kartoffelchips,tortillachips,snacks,flips,erdnussflips,cracker,salzcracker,knabberzeug,pringles,crunchips,reiswaffeln,brezeln snack"],
  ["🥤", "trinkhalme,strohhalme,becher,pappbecher"],
  ["🧻", "klopapier,toilettenpapier,küchenrolle,küchenpapier,küchentücher,servietten,feuchtes toilettenpapier,zewa,papiertücher"],
  ["🤧", "taschentücher,tempo,kosmetiktücher"],
  ["🧼", "seife,handseife,flüssigseife,seifenspender,nachfüllseife,kernseife,desinfektionsmittel,handdesinfektion"],
  ["🧴", "shampoo,duschgel,duschbad,spülung,haarspülung,conditioner,bodylotion,lotion,creme,gesichtscreme,sonnencreme,sonnenmilch,handcreme,deo,deodorant,deospray,haarspray,haargel,haarschaum,gesichtswasser,abschminktücher,abschminkpads,wattepads,wattestäbchen,nivea,babyöl,lippenpflege,labello,trockenshampoo,haaröl,bodyspray,parfum,parfüm,rasiergel,aftershave"],
  ["🪥", "zahnbürste,zahnbürsten,zahnpasta,zahncreme,zahnseide,mundspülung,mundwasser,interdentalbürsten,aufsteckbürsten,zahnbürstenköpfe"],
  ["🪒", "rasierer,rasierklingen,einwegrasierer,rasierschaum,rasierhobel,klingen"],
  ["💄", "make-up,makeup,lippenstift,mascara,nagellack,nagellackentferner,puder,concealer,foundation,kajal,eyeliner,lidschatten"],
  ["🩲", "unterwäsche,unterhosen,slips"],
  ["🧦", "socken,strumpfhose,strumpfhosen"],
  ["🧽", "schwamm,schwämme,spülmittel,spüli,spülschwamm,putzmittel,allzweckreiniger,reiniger,glasreiniger,badreiniger,wc-reiniger,klostein,wc-steine,scheuermilch,essigreiniger,entkalker,backofenreiniger,fettlöser,putzlappen,putztücher,mikrofasertücher,stahlwolle,bodenreiniger,kalkreiniger,abflussreiniger,rohrreiniger,feuchttücher reinigung,schmierseife,spültücher,spüllappen"],
  ["🧺", "waschmittel,weichspüler,waschpulver,colorwaschmittel,vollwaschmittel,feinwaschmittel,wollwaschmittel,flüssigwaschmittel,waschmittelpods,fleckentferner,gallseife,hygienespüler,wäscheklammern,farbfangtücher,entkalker waschmaschine,wäschenetz,trocknertücher"],
  ["🍽️", "spülmaschinentabs,geschirrspültabs,geschirrspülmittel,klarspüler,spülmaschinensalz,regeneriersalz,maschinenpfleger,tabs,pappteller,einweggeschirr,plastikbesteck"],
  ["🗑️", "müllbeutel,müllsäcke,mülltüten,gelbe säcke,biobeutel,biomüllbeutel,müllbeutel 35l,müllbeutel 60l"],
  ["🧤", "handschuhe,gummihandschuhe,einweghandschuhe,haushaltshandschuhe,gartenhandschuhe"],
  ["🔋", "batterien,batterie,akkus,aa batterien,aaa batterien,knopfzellen,ladekabel,powerbank"],
  ["💡", "glühbirne,glühbirnen,leuchtmittel,led lampe,led-lampe,led birne"],
  ["🕯️", "kerzen,kerze,teelichter,teelicht,duftkerze,grablicht,stumpenkerzen"],
  ["🔥", "grillkohle,briketts,anzünder,grillanzünder,streichhölzer,feuerzeug,kaminholz,brennholz"],
  ["🪣", "eimer,putzeimer"],
  ["🧹", "besen,kehrblech,wischmopp,mopp,wischbezug,staubsaugerbeutel,staubwedel,swiffer"],
  ["📦", "frischhaltefolie,alufolie,backpapier,gefrierbeutel,gefrierdosen,zipbeutel,brotdose,butterbrotpapier,frühstücksbeutel,klebeband,paketband,kartons,vorratsdosen,muffinförmchen papier"],
  ["💊", "medikamente,tabletten,ibuprofen,paracetamol,aspirin,vitamine,vitamin d,magnesium,nasenspray,hustensaft,halstabletten,lutschtabletten,kopfschmerztabletten,nahrungsergänzung,zink,elektrolyte,thermometer"],
  ["🩹", "pflaster,verband,mullbinden,wundsalbe,desinfektionsspray,blasenpflaster"],
  ["👶", "windeln,feuchttücher,babybrei,babynahrung,gläschen,quetschies,schnuller,babyshampoo,wundschutzcreme,schwimmwindeln,pre-milch,folgemilch,babymilch"],
  ["🍼", "fläschchen,babyflasche,sauger"],
  ["🐱", "katzenfutter,katzenstreu,katzensnacks,nassfutter katze,trockenfutter katze,katzenmilch,kratzbaum"],
  ["🐶", "hundefutter,hundesnacks,kauknochen,leckerli,hundekotbeutel,trockenfutter hund,nassfutter hund"],
  ["🐦", "vogelfutter,meisenknödel,vogelsand"],
  ["🐠", "fischfutter"],
  ["🐹", "nagerfutter,heu,einstreu,kaninchenfutter"],
  ["💐", "blumen,blumenstrauß,strauß,tulpen,rosen,schnittblumen"],
  ["🌱", "blumenerde,erde,pflanzen,saatgut,samen,dünger,kräutertopf,pflanzerde"],
  ["🎁", "geschenk,geschenke,geschenkpapier,geschenkband,geburtstagskarte,karte,glückwunschkarte"],
  ["✉️", "briefmarken,briefumschläge,umschläge,briefpapier"],
  ["✏️", "stifte,kugelschreiber,bleistifte,radiergummi,textmarker,schreibblock,collegeblock,hefte,notizblock,druckerpapier,druckerpatronen,toner,ordner,klebestift"],
  ["🧯", "rauchmelder,feuerlöscher"],
  ["🔩", "schrauben,dübel,nägel,werkzeug,kabelbinder,sekundenkleber,kleber,wd-40,silikon"],
  ["🧷", "sicherheitsnadeln,nähzeug,knöpfe,nähgarn"],
  ["🧩", "spielzeug,puzzle,spiel,spiele,bastelsachen"],
  ["🎈", "luftballons,partydeko,deko,servietten party,konfetti,girlande"],
  ["🚬", "zigaretten,tabak,blättchen,filter"],
  ["🧃", "trinkpäckchen"],
  ["🥜", "erdnüsse"],
  ["🍙", "reisbällchen,onigiri"],
  ["🍡", "mochi"],
  ["🥠", "glückskekse"],
  ["🫕", "fondue,fonduekäse"],
  ["🥘", "paella,fertiggericht,fertiggerichte,tiefkühlgericht,auflauf,chili con carne,curry fertig"],
  ["🍛", "currypaste,kokos curry,dal"],
  ["🥮", "mondkuchen"],
  ["🍩", "donut,donuts,berliner,krapfen,pfannkuchen gebäck"],
  ["🎂", "geburtstagskuchen,kerzen geburtstag,tortenkerzen"],
  ["🍦", "softeis,waffeleis,eishörnchen,eiswaffeln"],
  ["🥡", "takeaway,essen zum mitnehmen,asianudeln box"],
];

const EMOJI_INDEX = (() => {
  const map = new Map();
  for (const [emoji, words] of EMOJI_CATALOG) {
    for (const w of words.split(",")) {
      const k = foldKey(w);
      if (k && !map.has(k)) map.set(k, emoji);
    }
  }
  return map;
})();

// Bereich im Geschäft je Katalog-Eintrag (gleiche Reihenfolge wie EMOJI_CATALOG) + Sonderfälle
const ENTRY_CATEGORY = ["kuehlregal", "kuehlregal", "kuehlregal", "kuehlregal", "kuehlregal", "kuehlregal", "brot", "brot", "brot", "brot", "brot", "brot", "suesswaren", "brot", "brot", "brot", "suesswaren", "suesswaren", "suesswaren", "suesswaren", "gewuerze", "naehrmittel", "naehrmittel", "naehrmittel", "naehrmittel", "naehrmittel", "fruehstueck", "suesswaren", "naehrmittel", "obst_gemuese", "obst_gemuese", "obst_gemuese", "obst_gemuese", "obst_gemuese", "obst_gemuese", "obst_gemuese", "obst_gemuese", "obst_gemuese", "obst_gemuese", "obst_gemuese", "obst_gemuese", "obst_gemuese", "obst_gemuese", "obst_gemuese", "obst_gemuese", "obst_gemuese", "obst_gemuese", "obst_gemuese", "obst_gemuese", "obst_gemuese", "obst_gemuese", "obst_gemuese", "obst_gemuese", "obst_gemuese", "obst_gemuese", "obst_gemuese", "obst_gemuese", "gewuerze", "obst_gemuese", "obst_gemuese", "obst_gemuese", "obst_gemuese", "obst_gemuese", "obst_gemuese", "naehrmittel", "obst_gemuese", "obst_gemuese", "tiefkuehl", "naehrmittel", "frischetheke", "frischetheke", "frischetheke", "frischetheke", "frischetheke", "frischetheke", "frischetheke", "frischetheke", "kuehlregal", "kuehlregal", "kuehlregal", "frischetheke", "kuehlregal", "sonstiges", "gewuerze", "gewuerze", "fruehstueck", "fruehstueck", "getraenke", "getraenke", "getraenke", "getraenke", "getraenke", "getraenke", "getraenke", "getraenke", "tiefkuehl", "tiefkuehl", "suesswaren", "drogerie", "drogerie", "drogerie", "drogerie", "drogerie", "drogerie", "drogerie", "drogerie", "drogerie", "drogerie", "drogerie", "drogerie", "drogerie", "drogerie", "drogerie", "drogerie", "drogerie", "drogerie", "drogerie", "drogerie", "drogerie", "drogerie", "drogerie", "drogerie", "drogerie", "drogerie", "drogerie", "drogerie", "drogerie", "drogerie", "drogerie", "sonstiges", "drogerie", "drogerie", "drogerie", "drogerie", "drogerie", "drogerie", "drogerie", "drogerie", "drogerie", "sonstiges", "getraenke", "suesswaren", "naehrmittel", "suesswaren", "suesswaren", "kuehlregal", "naehrmittel", "gewuerze", "suesswaren", "brot", "brot", "tiefkuehl", "sonstiges"];
const CATEGORY_OVERRIDES = {"muesli": "fruehstueck", "cornflakes": "fruehstueck", "haferflocken": "fruehstueck", "porridge": "fruehstueck", "granola": "fruehstueck", "fruehstuecksflocken": "fruehstueck", "cerealien": "fruehstueck", "kakao": "fruehstueck", "kakaopulver": "fruehstueck", "nutella": "fruehstueck", "salzstangen": "suesswaren", "salzbrezeln": "suesswaren", "eiswaffeln": "suesswaren", "eishoernchen": "suesswaren", "rosinen": "naehrmittel", "kokosmilch": "naehrmittel", "kokosraspeln": "naehrmittel", "passierte tomaten": "naehrmittel", "tomatenmark": "naehrmittel", "dosentomaten": "naehrmittel", "stueckige tomaten": "naehrmittel", "getrocknete tomaten": "naehrmittel", "tomatensosse": "naehrmittel", "tomatensauce": "naehrmittel", "essiggurken": "naehrmittel", "gewuerzgurken": "naehrmittel", "cornichons": "naehrmittel", "kartoffelpueree": "naehrmittel", "thunfisch": "naehrmittel", "sardinen": "naehrmittel", "nori": "naehrmittel", "noriblaetter": "naehrmittel", "wasabi": "naehrmittel", "tahini": "naehrmittel", "dose": "naehrmittel", "dosen": "naehrmittel", "konserve": "naehrmittel", "konserven": "naehrmittel", "ravioli dose": "naehrmittel", "eintopf dose": "naehrmittel", "dosenmais": "naehrmittel", "dosenbohnen": "naehrmittel", "kidneybohnen dose": "naehrmittel", "oliven": "naehrmittel", "kapern": "naehrmittel", "h milch": "naehrmittel", "kokosoel": "gewuerze", "sambal": "gewuerze", "sriracha": "gewuerze", "tabasco": "gewuerze", "pesto": "gewuerze", "kraeuter der provence": "gewuerze", "salatdressing": "gewuerze", "dressing": "gewuerze", "zitronensaft": "gewuerze", "limettensaft": "gewuerze", "tofu": "kuehlregal", "tempeh": "kuehlregal", "pizzateig": "kuehlregal", "flammkuchenteig": "kuehlregal", "tzatziki": "kuehlregal", "raeucherlachs": "kuehlregal", "kartoffelsalat": "kuehlregal", "milchreis": "kuehlregal", "aufbackbroetchen": "kuehlregal", "guacamole": "kuehlregal", "fischstaebchen": "tiefkuehl", "pommes": "tiefkuehl", "pommes frites": "tiefkuehl", "kroketten": "tiefkuehl", "roesti": "tiefkuehl", "chicken nuggets": "tiefkuehl", "nuggets": "tiefkuehl", "tiefkuehlgericht": "tiefkuehl", "tiefkuehlpizza": "tiefkuehl", "backfisch": "tiefkuehl", "kartoffelpuffer": "tiefkuehl", "burgerbroetchen": "brot", "toast": "brot", "toastbrot": "brot", "sandwichtoast": "brot", "gruene bohnen": "obst_gemuese", "knoedelteig": "kuehlregal", "klossteig": "kuehlregal", "kartoffelknoedelteig": "kuehlregal", "knoedel": "kuehlregal", "kloesse": "kuehlregal", "kartoffelknoedel": "kuehlregal", "semmelknoedel": "kuehlregal", "knoedel teig": "kuehlregal", "kloss teig": "kuehlregal"};
const CATEGORY_INDEX = (() => {
  const map = new Map();
  EMOJI_CATALOG.forEach(([, words], i) => {
    for (const w of words.split(",")) {
      const k = foldKey(w);
      if (k && !map.has(k)) map.set(k, ENTRY_CATEGORY[i]);
    }
  });
  for (const [k, c] of Object.entries(CATEGORY_OVERRIDES)) map.set(k, c);
  return map;
})();
const categoryCache = new Map();

/** Bereich eines Artikels erraten – gleiche Logik wie bei den Bildern. */
function categoryFor(name) {
  const k = foldKey(name);
  if (categoryCache.has(k)) return categoryCache.get(k);
  let result = CATEGORY_INDEX.get(k) || null;
  if (!result) {
    const words = k.split(" ").filter(Boolean);
    for (const w of words) {
      if (CATEGORY_INDEX.has(w)) { result = CATEGORY_INDEX.get(w); break; }
    }
    if (!result) {
      let best = "";
      for (const key of CATEGORY_INDEX.keys()) {
        if (key.length < 4 || key.length <= best.length) continue;
        if (k.endsWith(key) || words.some((w) => w.endsWith(key))) best = key;
      }
      if (!best) {
        for (const key of CATEGORY_INDEX.keys()) {
          if (key.length >= 5 && key.length > best.length && k.includes(key)) best = key;
        }
      }
      if (best) result = CATEGORY_INDEX.get(best);
      else if (/tee$/.test(words[words.length - 1] || "")) result = "fruehstueck";
    }
  }
  result = result || "sonstiges";
  categoryCache.set(k, result);
  return result;
}

const DEFAULT_CATEGORIES = [
  { id: "obst_gemuese", name: "Obst & Gemüse", emoji: "🥦" }, { id: "brot", name: "Brot & Backwaren", emoji: "🥖" },
  { id: "frischetheke", name: "Frischetheke", emoji: "🥩" }, { id: "kuehlregal", name: "Kühlregal", emoji: "🥛" },
  { id: "naehrmittel", name: "Nährmittel & Konserven", emoji: "🥫" }, { id: "gewuerze", name: "Gewürze, Öl & Soßen", emoji: "🧂" },
  { id: "fruehstueck", name: "Kaffee, Tee & Frühstück", emoji: "☕" }, { id: "suesswaren", name: "Süßwaren & Snacks", emoji: "🍫" },
  { id: "getraenke", name: "Getränke", emoji: "🥤" }, { id: "drogerie", name: "Drogerie & Haushalt", emoji: "🧴" },
  { id: "tiefkuehl", name: "Tiefkühltruhe", emoji: "🧊" }, { id: "sonstiges", name: "Sonstiges", emoji: "🛒" },
];
/** Foto im Browser verkleinern (max. 1280 px, JPEG), damit es schnell gespeichert ist. */
async function resizeImage(file, max = 1280, quality = 0.82) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise((ok, fail) => { img.onload = ok; img.onerror = fail; img.src = url; });
    const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", quality);
  } finally {
    URL.revokeObjectURL(url);
  }
}

const PHOTO_PLACEHOLDER = `<svg class="ph-art" viewBox="0 0 160 120" aria-hidden="true">
  <defs><linearGradient id="phsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE3FF"/><stop offset="1" stop-color="#EAF6FF"/></linearGradient>
  <linearGradient id="phhill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7BD389"/><stop offset="1" stop-color="#3FA65A"/></linearGradient>
  <linearGradient id="phhill2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A8E6A1"/><stop offset="1" stop-color="#6CC67A"/></linearGradient></defs>
  <g transform="rotate(-6 70 64)"><rect x="18" y="20" width="104" height="80" rx="10" fill="#fff" stroke="#E3E8EE" stroke-width="2"/>
  <rect x="26" y="28" width="88" height="56" rx="6" fill="url(#phsky)"/><circle cx="96" cy="42" r="8" fill="#FFD54A"/>
  <path d="M26 72l22-20 16 14 14-12 36 30v6a6 6 0 0 1-6 6H32a6 6 0 0 1-6-6z" fill="url(#phhill)"/>
  <path d="M26 78l18-12 20 10 20-8 30 14v2a6 6 0 0 1-6 6H32a6 6 0 0 1-6-6z" fill="url(#phhill2)"/></g>
  <g transform="translate(98 70)"><circle cx="20" cy="20" r="21" fill="var(--acc, #ee524f)"/><rect x="9" y="13" width="22" height="16" rx="4" fill="#fff"/>
  <rect x="15" y="10" width="10" height="5" rx="2" fill="#fff"/><circle cx="20" cy="21" r="5" fill="var(--acc, #ee524f)"/><circle cx="20" cy="21" r="2.6" fill="#fff"/></g>
</svg>`;

const emojiCache = new Map();

function emojiFor(name) {
  const k = foldKey(name);
  if (emojiCache.has(k)) return emojiCache.get(k);
  let result = EMOJI_INDEX.get(k) || null;
  if (!result) {
    const words = k.split(" ").filter(Boolean);
    // 1) ein Wort passt genau („Bio Eier“ → eier)
    for (const w of words) {
      if (EMOJI_INDEX.has(w)) { result = EMOJI_INDEX.get(w); break; }
    }
    // 2) zusammengesetzte Wörter über die Endung („Vollkornbrot“ → brot), längster Treffer gewinnt
    if (!result) {
      let best = "";
      for (const key of EMOJI_INDEX.keys()) {
        if (key.length < 4 || key.length <= best.length) continue;
        if (k.endsWith(key) || words.some((w) => w.endsWith(key))) best = key;
      }
      // 3) irgendwo enthalten („Tomatenmark klein“ …)
      if (!best) {
        for (const key of EMOJI_INDEX.keys()) {
          if (key.length >= 5 && key.length > best.length && k.includes(key)) best = key;
        }
      }
      if (best) result = EMOJI_INDEX.get(best);
      else if (/tee$/.test(words[words.length - 1] || "")) result = "🍵";
    }
  }
  emojiCache.set(k, result);
  return result;
}

const failedImages = new Set();
const failedLogos = new Set();

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const slugify = (name) => foldKey(name).replace(/ /g, "_");

function hueFor(name) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return h;
}

function fallbackIcon(name) {
  const emoji = emojiFor(name);
  if (emoji) return `<span class="emoji">${emoji}</span>`;
  const letter = esc((name.trim()[0] || "?").toUpperCase());
  return `<span class="letter" style="--h:${hueFor(name)}">${letter}</span>`;
}

/**
 * Eigene Bilder für Artikel, zu denen Bring! kein Bild liefert (im Bilder-Modus).
 * Schlüssel sind foldKey-Namen; Bilder als SVG im Stil der Bring-Grafiken.
 */
const CUSTOM_SVG = {
  wasser: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="b" x1="0" x2="1"><stop offset="0" stop-color="#5EC4F2"/><stop offset=".55" stop-color="#9BDDF8"/><stop offset="1" stop-color="#4FB2E6"/></linearGradient></defs><rect x="27" y="3" width="10" height="6" rx="1.6" fill="#1D7FC4"/><rect x="26" y="8.5" width="12" height="2.6" rx="1" fill="#155F95"/><path d="M27.5 11h9v3.5c0 2 5.5 4.5 5.5 9.5v31c0 3-2.2 5-5 5H27c-2.8 0-5-2-5-5V24c0-5 5.5-7.5 5.5-9.5z" fill="url(#b)"/><path d="M22 31h20v13H22z" fill="#1D7FC4"/><path d="M22 36.5c3.3-2.4 6.7 2.4 10 0s6.7 2.4 10 0V44H22z" fill="#0F5E99"/><path d="M32 33.2c-1.6 2.2-2.4 3.6-2.4 4.6a2.4 2.4 0 0 0 4.8 0c0-1-.8-2.4-2.4-4.6z" fill="#fff"/><path d="M25.5 20c-.8 1.3-1.2 2.7-1.2 4v24" stroke="#fff" stroke-opacity=".7" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M22 51h20" stroke="#4FB2E6" stroke-width="1.2" opacity=".6"/></svg>`,
  milch: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M20 20 26 8h20l-6 12z" fill="#E3EEF7"/><path d="M26 8h20l-6 12H20z" fill="#2F7BD3" opacity=".0"/><path d="M40 20l6-12 2 14v34l-8 4z" fill="#C9D8E6"/><path d="M20 20h20v40H22a2 2 0 0 1-2-2z" fill="#F7FAFC"/><path d="M40 20l8 2v34l-8 4z" fill="#DCE7F1"/><path d="M28.5 4.5h9v4h-9z" fill="#E3EEF7"/><path d="M28.5 4.5h9l-1 4h-7z" fill="#C9D8E6"/><path d="M20 20h20v11c-3.3 2.4-6.7-2.4-10 0s-6.7-2.4-10 0z" fill="#2F7BD3"/><path d="M40 20l8 2v11c-2.7 1.6-5.3-1.6-8 0z" fill="#2466B3"/><path d="M20 20l6-12h20l-6 12z" fill="#3B8BE0"/><circle cx="30" cy="44" r="6.5" fill="#fff" stroke="#2F7BD3" stroke-width="1.6"/><path d="M30 39.5c-1.8 2.5-2.7 4-2.7 5.1a2.7 2.7 0 0 0 5.4 0c0-1.1-.9-2.6-2.7-5.1z" fill="#2F7BD3"/><path d="M23.5 36v19" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/></svg>`,
  eier: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><ellipse cx="32" cy="57" rx="22" ry="3.2" fill="#000" opacity=".08"/><path d="M22 10c-8 0-13 13.5-13 23.5C9 43 14.6 50 22 50s13-7 13-16.5C35 23.5 30 10 22 10z" fill="#D9A06A"/><path d="M22 10c-8 0-13 13.5-13 23.5 0 6 2.2 11 6 13.8C11.5 33 17 15 22 10z" fill="#C58A54"/><path d="M15.5 22c-1.6 3-2.4 6-2.6 9" stroke="#F0C79C" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M42 12c-8.5 0-14 14.5-14 25 0 10 6 17 14 17s14-7 14-17c0-10.5-5.5-25-14-25z" fill="#FBF6EC"/><path d="M42 12c-8.5 0-14 14.5-14 25 0 6.5 2.4 11.8 6.4 14.8C30.6 37 36.5 17 42 12z" fill="#EFE6D3"/><path d="M35 25c-1.8 3.2-2.7 6.6-2.9 10" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none"/><circle cx="47" cy="40" r=".9" fill="#E3D6BC"/><circle cx="44.5" cy="45.5" r=".7" fill="#E3D6BC"/><circle cx="49.5" cy="33" r=".6" fill="#E3D6BC"/></svg>`,
  knoblauch: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M32 4c-1.4 4.5-1.6 9-1.1 13.5h2.2C33.6 13 33.4 8.5 32 4z" fill="#C9B48A"/><path d="M32 15C25 20 9 24 9 39c0 11 10 19 23 19s23-8 23-19c0-15-16-19-23-24z" fill="#F6EFE0"/><path d="M32 15c-4 5.5-12 10-12 24 0 10 5 17.5 12 19C19 58 9 50 9 39c0-15 16-19 23-24z" fill="#EADFC7"/><path d="M32 15c4 5.5 12 10 12 24 0 10-5 17.5-12 19 13 0 23-8 23-19 0-15-16-19-23-24z" fill="#FCF8F0"/><path d="M32 17c-1.6 7-2.2 14-1.2 22 .7 6 1.2 12 1.2 19" stroke="#D8C7A3" stroke-width="1.4" fill="none"/><path d="M21 25c-3.6 6.5-4.2 16-1.2 25M43 25c3.6 6.5 4.2 16 1.2 25" stroke="#D8C7A3" stroke-width="1.2" fill="none"/><path d="M9.6 43c3.4 8 12 13 22.4 13s19-5 22.4-13c-4 4.5-12 8-22.4 8s-18.4-3.5-22.4-8z" fill="#C690C6" opacity=".6"/><path d="M26.5 57.5c1.8 1.4 3.8 1.9 5.5 1.9s3.7-.5 5.5-1.9" stroke="#B59A6A" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M28.5 59l-1.2 2.6M32 59.5v3M35.5 59l1.2 2.6" stroke="#B59A6A" stroke-width="1.2" stroke-linecap="round"/><path d="M15.5 30c-2 3.6-2.8 7.6-2.2 11.4" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".95" fill="none"/></svg>`,
  wurst: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><radialGradient id="c" cx=".42" cy=".4" r=".65"><stop offset="0" stop-color="#FFC9BB"/><stop offset="1" stop-color="#EC9A86"/></radialGradient><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D08A55"/><stop offset="1" stop-color="#8F4B26"/></linearGradient></defs><ellipse cx="32" cy="58" rx="25" ry="3" fill="#000" opacity=".1"/><path d="M8 40C8 22 22 11 37 12c11 .7 18 7 19.5 14" stroke="#FFFFFF" stroke-width="17" stroke-linecap="round" fill="none"/><path d="M8 40C8 22 22 11 37 12c11 .7 18 7 19.5 14" stroke="url(#w)" stroke-width="13" stroke-linecap="round" fill="none"/><path d="M10.5 33C13 22 23 15.5 34 15.6" stroke="#F2C08F" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".9"/><path d="M14 24.5l3 3.5M21 18l2 4.2M29.5 14.5l.8 4.5M38.5 14l-.4 4.6M46.5 16.5l-1.6 4.3" stroke="#7A3A1C" stroke-width="1.4" stroke-linecap="round" opacity=".55"/><path d="M57.2 27.5c2.2 1 3.4 2.6 3.6 4.6" stroke="#6E4A2C" stroke-width="2.2" stroke-linecap="round" fill="none"/><circle cx="35" cy="45" r="13.5" fill="#fff"/><circle cx="35" cy="45" r="12" fill="#B8502F"/><circle cx="35" cy="44.6" r="10.6" fill="url(#c)"/><circle cx="31" cy="41" r="1.7" fill="#fff"/><circle cx="38.5" cy="48.5" r="1.5" fill="#fff"/><circle cx="40" cy="40.5" r="1.1" fill="#fff"/><circle cx="31.5" cy="48.6" r="1" fill="#fff"/><circle cx="35.6" cy="44.4" r="1.2" fill="#fff" opacity=".9"/><circle cx="36" cy="40" r=".7" fill="#D9725C"/><circle cx="52.5" cy="49" r="9" fill="#fff"/><circle cx="52.5" cy="49" r="7.8" fill="#B8502F"/><circle cx="52.5" cy="48.7" r="6.8" fill="url(#c)"/><circle cx="50.5" cy="47" r="1.2" fill="#fff"/><circle cx="54.5" cy="51" r="1" fill="#fff"/><circle cx="55" cy="46" r=".7" fill="#fff"/></svg>`,
  tomatenmark: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="t" x1="0" x2="1"><stop offset="0" stop-color="#E9E3D6"/><stop offset=".45" stop-color="#FFFDF8"/><stop offset="1" stop-color="#DDD5C4"/></linearGradient><linearGradient id="s" x1="0" x2="1"><stop offset="0" stop-color="#AEB6BF"/><stop offset=".5" stop-color="#F1F4F7"/><stop offset="1" stop-color="#9FA8B2"/></linearGradient><radialGradient id="r" cx=".38" cy=".35" r=".7"><stop offset="0" stop-color="#FF6A55"/><stop offset="1" stop-color="#D5211F"/></radialGradient></defs><ellipse cx="32" cy="60" rx="15" ry="2.4" fill="#000" opacity=".1"/><path d="M16 3.5h32l-3 7H19z" fill="url(#s)"/><path d="M17 6h30M18 8.4h28" stroke="#86909B" stroke-width=".9" opacity=".7"/><path d="M19 10.5h26c0 8 5 13 5 26v9.5c0 3-2.4 5.5-5.5 5.5h-25C16.4 51.5 14 49 14 46V36.5c0-13 5-18 5-26z" fill="url(#t)"/><path d="M19 10.5h26c0 2.6.5 4.8 1.3 6.8H17.7c.8-2 1.3-4.2 1.3-6.8z" fill="#2E9B47"/><path d="M14.2 44h35.6V46c0 3-2.4 5.5-5.5 5.5h-25C16.6 51.5 14.2 49 14.2 46z" fill="#2E9B47"/><circle cx="32" cy="31" r="9.5" fill="url(#r)"/><path d="M32 21.8c-1.5-1.6-3.8-1.8-5.2-.8 1.6.3 3 1.1 3.8 2.2-1.5.1-3.2.9-4 2.2 1.7-.6 3.6-.5 5.3.3 1.5-1 3.5-1.3 5.2-.8-.8-1.5-2.6-2.4-4.3-2 .7-1.4 1.9-2.4 3.5-2.9-1.5-.8-3.3 0-4.3 1.8z" fill="#3FA34D"/><circle cx="28.8" cy="28.3" r="2" fill="#fff" opacity=".65"/><rect x="21" y="40.5" width="22" height="2" rx="1" fill="#D5211F"/><path d="M19.8 19.5c-1.2 6-3.6 10-3.8 18" stroke="#fff" stroke-width="2.2" stroke-linecap="round" fill="none" opacity=".9"/><path d="M26.5 51.5h11v3H26.5z" fill="#E6E9ED"/><rect x="25" y="54" width="14" height="7" rx="1.8" fill="#D5211F"/><path d="M26.8 56.2h10.4M26.8 58.6h10.4" stroke="#A9171A" stroke-width="1"/></svg>`,
  moehren: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="m" x1="0" x2="1"><stop offset="0" stop-color="#F7922A"/><stop offset=".5" stop-color="#FFB14A"/><stop offset="1" stop-color="#EB7A16"/></linearGradient><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7CCB5A"/><stop offset="1" stop-color="#3E9B3A"/></linearGradient></defs><ellipse cx="32" cy="59" rx="22" ry="2.8" fill="#000" opacity=".08"/><g transform="rotate(-18 24 32)"><path d="M20 10c-2-4-6-6-9-5 2 1 4 3 5 6-3-1-6 0-8 2 3 0 6 1 8 3l4-1z" fill="url(#g)"/><path d="M22 10c.4-4.5 3-8 6-8.5-1 2-1.4 4.4-1 7 2-2.3 5-3 7.6-2.2-2.6 1-4.6 3-5.6 5.4z" fill="url(#g)"/><path d="M16.5 15.5c2-3.4 9.6-4.2 12.5-1.2 2.4 2.5 1.4 10-1.2 20-2.2 8.4-4.8 18-6.8 22.5-.8 1.8-2.2 1.8-2.7-.2-1.3-5-2.8-14.8-3.4-23.2-.6-8-.4-15.4 1.6-17.9z" fill="url(#m)"/><path d="M18.5 23h4.5M19 30.5h3.8M19.8 38h3M20.6 45h2.2" stroke="#D96A0F" stroke-width="1.3" stroke-linecap="round"/><path d="M18.8 18.5c-.8 6-.6 14 .4 22" stroke="#FFD08A" stroke-width="1.8" stroke-linecap="round" fill="none" opacity=".9"/></g><g transform="rotate(16 42 34)"><path d="M40 12c-1.6-4-5-6.5-8.5-6 2.2 1.2 4 3.3 4.8 6.2-2.8-1.4-6-.8-8.2 1 3.2-.3 6.3.6 8.6 2.6l3.6-1.4z" fill="url(#g)"/><path d="M42 11.6c.8-4.4 3.8-7.6 6.9-7.8-1.2 1.9-1.8 4.2-1.6 6.8 2.2-2 5.2-2.4 7.8-1.4-2.7.8-4.9 2.6-6.1 4.9z" fill="url(#g)"/><path d="M36.6 17c2.2-3.2 9.8-3.5 12.5-.3 2.2 2.7.8 10.1-2.2 19.8-2.6 8.3-5.6 17.6-7.8 22-.9 1.7-2.3 1.6-2.7-.4-1-5.1-2-15-2.2-23.4-.2-8 .3-15.4 2.4-17.7z" fill="url(#m)"/><path d="M38.4 24.5h4.6M38.6 32h3.9M39.2 39.5h3.1M39.8 46.5h2.3" stroke="#D96A0F" stroke-width="1.3" stroke-linecap="round"/><path d="M38.8 20c-.6 6-.2 14 .9 22" stroke="#FFD08A" stroke-width="1.8" stroke-linecap="round" fill="none" opacity=".9"/></g></svg>`,
  klopapier: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="a" x1="0" x2="1"><stop offset="0" stop-color="#DCE3EA"/><stop offset=".5" stop-color="#FFFFFF"/><stop offset="1" stop-color="#D3DBE3"/></linearGradient></defs><ellipse cx="32" cy="58" rx="24" ry="3" fill="#000" opacity=".09"/><path d="M38 40h14v15.5c0 1.4-1 2.5-2.4 2.5H38z" fill="#F4F7FA"/><path d="M40 44.5h10M40 49h10M40 53.5h10" stroke="#CBD4DD" stroke-width="1" stroke-dasharray="1.6 1.6"/><path d="M10 22v22c0 6.6 9.8 12 22 12s22-5.4 22-12V22z" fill="url(#a)"/><ellipse cx="32" cy="22" rx="22" ry="11" fill="#FFFFFF"/><ellipse cx="32" cy="22" rx="22" ry="11" fill="none" stroke="#DCE3EA" stroke-width="1.2"/><ellipse cx="32" cy="22" rx="16" ry="7.6" fill="none" stroke="#EEF2F6" stroke-width="1"/><ellipse cx="32" cy="22" rx="8" ry="4" fill="#C9A77E"/><ellipse cx="32" cy="22.8" rx="6" ry="2.8" fill="#8E6B45"/><path d="M14 28c.6 6 1 12 .6 18" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".9"/><path d="M38 40h14" stroke="#DCE3EA" stroke-width="1.2"/></svg>`,
  kuechenrolle: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="a" x1="0" x2="1"><stop offset="0" stop-color="#D6DEE6"/><stop offset=".45" stop-color="#FFFFFF"/><stop offset="1" stop-color="#CBD5DE"/></linearGradient></defs><ellipse cx="32" cy="59" rx="18" ry="2.8" fill="#000" opacity=".09"/><path d="M17 10v44c0 3 6.7 5 15 5s15-2 15-5V10z" fill="url(#a)"/><g fill="#7FB6E6" opacity=".85"><circle cx="24" cy="18" r="1.6"/><circle cx="32" cy="21" r="1.6"/><circle cx="40" cy="18" r="1.6"/><circle cx="24" cy="30" r="1.6"/><circle cx="32" cy="33" r="1.6"/><circle cx="40" cy="30" r="1.6"/><circle cx="24" cy="42" r="1.6"/><circle cx="32" cy="45" r="1.6"/><circle cx="40" cy="42" r="1.6"/><circle cx="28" cy="51.5" r="1.4"/><circle cx="36" cy="51.5" r="1.4"/></g><path d="M17.3 25.5c5 1.6 24.4 1.6 29.4 0M17.3 37.5c5 1.6 24.4 1.6 29.4 0" stroke="#C3CDD7" stroke-width="1" stroke-dasharray="1.4 1.4" fill="none"/><ellipse cx="32" cy="10" rx="15" ry="5" fill="#FFFFFF" stroke="#D6DEE6" stroke-width="1.1"/><ellipse cx="32" cy="10" rx="6" ry="2.1" fill="#C9A77E"/><ellipse cx="32" cy="10.4" rx="4.4" ry="1.4" fill="#8E6B45"/><path d="M20 16v36" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".9"/><path d="M47 22l7 2.5v26L47 48z" fill="#F4F7FA" stroke="#D6DEE6" stroke-width="1"/></svg>`,
  bier: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="b" x1="0" x2="1"><stop offset="0" stop-color="#F2A516"/><stop offset=".5" stop-color="#FFC93C"/><stop offset="1" stop-color="#E08F0B"/></linearGradient></defs><ellipse cx="30" cy="59" rx="20" ry="2.8" fill="#000" opacity=".09"/><path d="M42 24h5.5c4.5 0 7.5 3.5 7.5 8v6c0 4.5-3 8-7.5 8H42v-5.5h5c1.6 0 2.5-1 2.5-2.5v-6c0-1.5-.9-2.5-2.5-2.5h-5z" fill="#E9EEF2" stroke="#C9D2DA" stroke-width="1"/><path d="M12 16h31v38c0 2.5-2 4.5-4.5 4.5h-22C14 58.5 12 56.5 12 54z" fill="#E9EEF2" opacity=".55" stroke="#C9D2DA" stroke-width="1"/><path d="M14.5 22h26v31c0 1.7-1.3 3-3 3h-20c-1.7 0-3-1.3-3-3z" fill="url(#b)"/><g fill="#FFE59A"><circle cx="21" cy="44" r="1.3"/><circle cx="27" cy="36" r="1"/><circle cx="33" cy="48" r="1.4"/><circle cx="35" cy="30" r=".9"/><circle cx="23" cy="30" r=".8"/></g><path d="M18 26v26" stroke="#FFE7A8" stroke-width="2.4" stroke-linecap="round" opacity=".9"/><path d="M10 20c-1.5-4 1.5-8 5.5-7.5 1-4 6-5.5 9-3 2.5-3 8-3 10 .5 4-1.5 8.5 1.5 8 5.5 2.6 1.4 2.8 5 .3 6.5-2 1.2-4 .2-4.8-1.2-1.6 2-5 2-6.4.3-1.8 1.7-5 1.7-6.6-.3-1.6 2-5 2-6.6.2-2.1 1.6-5.4 1.4-7.4-1z" fill="#FFFFFF" stroke="#E3E8EC" stroke-width="1"/><circle cx="20" cy="15" r="1.4" fill="#EEF2F5"/><circle cx="31" cy="12" r="1.2" fill="#EEF2F5"/></svg>`,
  brot: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D99A4E"/><stop offset=".6" stop-color="#B8742F"/><stop offset="1" stop-color="#8E5420"/></linearGradient></defs><ellipse cx="32" cy="56" rx="27" ry="3.4" fill="#000" opacity=".1"/><path d="M5 40c0-14 12-24 27-24s27 10 27 24c0 8-6 13-13 13H18C11 53 5 48 5 40z" fill="url(#b)"/><path d="M5 40c0 8 6 13 13 13h28c7 0 13-5 13-13 0 4-5.5 8.5-13 8.5H18C10.5 48.5 5 44 5 40z" fill="#7A451A" opacity=".55"/><path d="M16 26.5c3.5 2.5 6 5.5 7.2 9.5M27 21.5c3.5 2.6 6 6 7.2 10M38.5 20.5c3.4 2.6 5.8 6 7 10" stroke="#F3CD8E" stroke-width="3.2" stroke-linecap="round" fill="none"/><path d="M16 26.5c3.5 2.5 6 5.5 7.2 9.5M27 21.5c3.5 2.6 6 6 7.2 10M38.5 20.5c3.4 2.6 5.8 6 7 10" stroke="#8E5420" stroke-width="1" stroke-linecap="round" fill="none" transform="translate(1.2 1)" opacity=".5"/><path d="M11 33c2-6 7-10.6 13-12.6" stroke="#F0C27C" stroke-width="2.2" stroke-linecap="round" fill="none" opacity=".9"/><g fill="#F6E1B8" opacity=".9"><circle cx="20" cy="42" r=".8"/><circle cx="30" cy="40" r=".7"/><circle cx="42" cy="43" r=".8"/><circle cx="48" cy="37" r=".7"/></g></svg>`,
  kaese: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE27A"/><stop offset="1" stop-color="#FFC93A"/></linearGradient><linearGradient id="f" x1="0" x2="1"><stop offset="0" stop-color="#F7B92A"/><stop offset="1" stop-color="#E9A215"/></linearGradient></defs><ellipse cx="32" cy="56" rx="27" ry="3.2" fill="#000" opacity=".09"/><path d="M6 32 44 14l14 18z" fill="url(#t)"/><path d="M6 32h52v19c0 1.7-1.3 3-3 3H9c-1.7 0-3-1.3-3-3z" fill="url(#f)"/><path d="M44 14l14 18H44z" fill="#FFD75C" opacity=".6"/><g fill="#E39A10"><ellipse cx="17" cy="42" rx="4" ry="3.4"/><ellipse cx="33" cy="46" rx="3" ry="2.6"/><ellipse cx="46" cy="40" rx="4.6" ry="3.8"/><ellipse cx="25" cy="50.5" rx="1.8" ry="1.5"/><ellipse cx="53.5" cy="49" rx="2" ry="1.7"/></g><g fill="#C98208"><path d="M13 42a4 3.4 0 0 1 8-.6 4 3 0 0 0-8 .6z"/><path d="M41.4 40a4.6 3.8 0 0 1 9.2-.6 4.6 3.4 0 0 0-9.2.6z"/></g><g fill="#F7C548"><ellipse cx="24" cy="27" rx="3" ry="1.4"/><ellipse cx="38" cy="22.5" rx="2.4" ry="1.1"/><ellipse cx="44" cy="28.5" rx="2.8" ry="1.3"/></g><path d="M9 34.5h46" stroke="#FFE9A8" stroke-width="1.6" stroke-linecap="round" opacity=".9"/></svg>`,
  tomaten: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><radialGradient id="r" cx=".35" cy=".32" r=".75"><stop offset="0" stop-color="#FF7A60"/><stop offset=".55" stop-color="#E9372C"/><stop offset="1" stop-color="#B51E1A"/></radialGradient></defs><ellipse cx="32" cy="58" rx="26" ry="3" fill="#000" opacity=".1"/><ellipse cx="22" cy="38" rx="15.5" ry="14" fill="url(#r)"/><path d="M22 25.5c-2-1.6-5.4-2-7.4-.6 2.3.4 4.3 1.6 5.2 3-2.2 0-4.4 1.2-5.4 3.2 2.4-1 5.2-1 7.6.2 2.2-1.6 5-2 7.4-1.2-1-2-3.6-3.4-6-3 1-1.8 2.8-3.2 5-3.8-2.2-1-4.8 0-6.4 2.2z" fill="#3E9B3A"/><path d="M22 25.5v-4" stroke="#2F7D2C" stroke-width="2" stroke-linecap="round"/><ellipse cx="15.5" cy="33" rx="3.6" ry="2.4" fill="#fff" opacity=".55" transform="rotate(-30 15.5 33)"/><ellipse cx="43.5" cy="42" rx="14" ry="12.6" fill="url(#r)"/><path d="M43.5 30.6c-1.8-1.5-4.9-1.8-6.7-.5 2.1.4 3.9 1.4 4.7 2.7-2 0-4 1.1-4.9 2.9 2.2-.9 4.7-.9 6.9.2 2-1.4 4.5-1.8 6.7-1.1-.9-1.8-3.3-3.1-5.4-2.7.9-1.6 2.5-2.9 4.5-3.4-2-.9-4.3 0-5.8 1.9z" fill="#3E9B3A"/><path d="M43.5 30.6v-3.6" stroke="#2F7D2C" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="37.6" cy="37.6" rx="3.2" ry="2.1" fill="#fff" opacity=".55" transform="rotate(-30 37.6 37.6)"/></svg>`,
  bratwurst: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D98F4E"/><stop offset=".5" stop-color="#B9672C"/><stop offset="1" stop-color="#874419"/></linearGradient></defs><ellipse cx="32" cy="57" rx="26" ry="3" fill="#000" opacity=".1"/><g transform="rotate(-14 32 26)"><rect x="5" y="18" width="54" height="13" rx="6.5" fill="url(#w)"/><path d="M11 21.5h40" stroke="#F2C08C" stroke-width="2.2" stroke-linecap="round" opacity=".9"/><path d="M16 18.5l6 12M26 18.5l6 12M36 18.5l6 12M46 18.5l6 12" stroke="#4A2410" stroke-width="2" stroke-linecap="round" opacity=".75"/></g><g transform="rotate(8 32 44)"><rect x="6" y="37" width="52" height="13" rx="6.5" fill="url(#w)"/><path d="M12 40.5h38" stroke="#F2C08C" stroke-width="2.2" stroke-linecap="round" opacity=".9"/><path d="M17 37.5l6 12M27 37.5l6 12M37 37.5l6 12M47 37.5l6 12" stroke="#4A2410" stroke-width="2" stroke-linecap="round" opacity=".75"/></g><path d="M44 50c2.5-1.5 5.5-1.6 8 0" stroke="#F5C32E" stroke-width="3" stroke-linecap="round" fill="none" opacity=".0"/></svg>`,
  frischkaese: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="c" x1="0" x2="1"><stop offset="0" stop-color="#D9E6F2"/><stop offset=".5" stop-color="#FFFFFF"/><stop offset="1" stop-color="#CBDBEA"/></linearGradient></defs><ellipse cx="32" cy="58" rx="24" ry="3" fill="#000" opacity=".09"/><path d="M10 30l3 22c.4 3 8.4 5.5 19 5.5S50.6 55 51 52l3-22z" fill="url(#c)"/><path d="M11.6 41.5c4 3 37 3 41 0l-1 7c-3.6 2.8-35.4 2.8-39 0z" fill="#2F7BD3"/><path d="M28 45.5c1.4-1.7 3.4-2.2 5.4-1.2 1.2-1.4 3.4-1.6 4.6-.4" stroke="#fff" stroke-width="1.4" stroke-linecap="round" fill="none"/><ellipse cx="32" cy="30" rx="22" ry="7" fill="#EAF2FA" stroke="#B7CBE0" stroke-width="1.2"/><ellipse cx="32" cy="30" rx="19" ry="5.4" fill="#FFFDF8"/><path d="M20 29c3-3 7-1 9-3.4 2.2-2.6 6.2-2.4 8 .2 2-1.4 5.6-.6 6.6 2" stroke="#EDE6D6" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M26 31.5c3 1 8 1.2 12 0" stroke="#EDE6D6" stroke-width="1.6" stroke-linecap="round" fill="none"/><path d="M15 33l2.2 16" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".9"/><path d="M42 26.5c4-3.4 9-8.6 13-15" stroke="#B9C2CC" stroke-width="3" stroke-linecap="round"/><path d="M38.5 29.5c1.4-.6 2.6-1.6 3.6-3" stroke="#7E8892" stroke-width="3.4" stroke-linecap="round"/><path d="M41 27c3.6-3 8-7.6 11.5-13.5" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".8"/></svg>`,
  nudeln: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="p" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#FFDF85"/><stop offset=".5" stop-color="#F7C657"/><stop offset="1" stop-color="#E3A93A"/></linearGradient></defs><ellipse cx="32" cy="57.5" rx="26" ry="3" fill="#000" opacity=".09"/><g transform="rotate(-24 22 22)"><path d="M6 17l30-4 2 10-30 4z" fill="url(#p)" stroke="#D9A23A" stroke-width=".8"/><ellipse cx="7" cy="22" rx="2" ry="5.2" transform="rotate(-8 7 22)" fill="#C98F24"/><ellipse cx="7" cy="22" rx="1" ry="3.2" transform="rotate(-8 7 22)" fill="#8E6214"/><path d="M11 16.8l2 9.4M16 16.2l2 9.4M21 15.5l2 9.4M26 14.8l2 9.4M31 14.2l2 9.4" stroke="#E0A83C" stroke-width=".9"/><path d="M8 18.5l28-3.8" stroke="#FFF0BE" stroke-width="1.4" stroke-linecap="round"/></g><g transform="rotate(14 42 22)"><path d="M28 18l30 2-1 10-30-2z" fill="url(#p)" stroke="#D9A23A" stroke-width=".8"/><ellipse cx="57.5" cy="25" rx="2" ry="5.2" transform="rotate(4 57.5 25)" fill="#C98F24"/><ellipse cx="57.5" cy="25" rx="1" ry="3.2" transform="rotate(4 57.5 25)" fill="#8E6214"/><path d="M33 18.4l-.8 10M38 18.7l-.8 10M43 19l-.8 10M48 19.4l-.8 10M53 19.7l-.8 10" stroke="#E0A83C" stroke-width=".9"/><path d="M29 19.6l28 1.8" stroke="#FFF0BE" stroke-width="1.4" stroke-linecap="round"/></g><path d="M10 34c6-2 12 3 17 8 1.5-2.5 3.5-3.6 5-3.6s3.5 1.1 5 3.6c5-5 11-10 17-8-3 6-3 12 0 18-6 2-12-3-17-8-1.5 2.5-3.5 3.6-5 3.6s-3.5-1.1-5-3.6c-5 5-11 10-17 8 3-6 3-12 0-18z" fill="url(#p)" stroke="#D9A23A" stroke-width="1"/><path d="M15 37c1.5 4 1.5 8 0 12M49 37c-1.5 4-1.5 8 0 12M20 38.5c1.2 3.4 1.2 6.6 0 10M44 38.5c-1.2 3.4-1.2 6.6 0 10" stroke="#E0A83C" stroke-width="1" fill="none"/><rect x="28" y="38.6" width="8" height="11" rx="3.6" fill="#EDB548" stroke="#D9A23A" stroke-width="1"/><path d="M29.5 41.5h5M29.5 44h5M29.5 46.5h5" stroke="#D9A23A" stroke-width=".8"/><path d="M12.5 36.5c2.5-.6 5 .4 7.4 2" stroke="#FFF0BE" stroke-width="1.4" stroke-linecap="round" fill="none"/></svg>`,
  salat: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><radialGradient id="g" cx=".5" cy=".7" r=".8"><stop offset="0" stop-color="#D7F08C"/><stop offset=".6" stop-color="#8CCB4A"/><stop offset="1" stop-color="#4E9B2F"/></radialGradient><radialGradient id="h" cx=".5" cy=".6" r=".7"><stop offset="0" stop-color="#F0FAC0"/><stop offset="1" stop-color="#A9D95E"/></radialGradient></defs><ellipse cx="32" cy="57" rx="25" ry="3.2" fill="#000" opacity=".1"/><path d="M6 36c-2-9 4-18 11-18 1-6 7-10 13-9 4-4 11-4 15 0 6-1 11 3 12 9 6 2 9 9 6 16-1 9-11 19-31 19S7 45 6 36z" fill="url(#g)"/><path d="M6 36c-1.5-6 1-12 5-15M58 30c2 4 2 8 .5 12" stroke="#3E8A25" stroke-width="1.2" fill="none" opacity=".6"/><path d="M14 38c-1-8 5-15 12-16 3-4 9-5 13-2 6-1 11 3 12 9 1 7-4 15-19 16-11 1-17-2-18-7z" fill="url(#h)"/><path d="M32 52c0-10-2-18-6-24M32 52c1-9 4-16 9-21M32 52c-4-6-9-10-15-12M32 52c4-6 10-9 16-10" stroke="#7DBE45" stroke-width="1.4" stroke-linecap="round" fill="none"/><path d="M20 24c2-3 5-4.6 8.5-4.8M38 16.5c3 0 6 1.4 8 4" stroke="#EAF8B8" stroke-width="2" stroke-linecap="round" fill="none" opacity=".9"/><path d="M9 34c1-3 2.6-5.6 5-7.5" stroke="#C6E880" stroke-width="2" stroke-linecap="round" fill="none"/></svg>`,
  pizza: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><radialGradient id="k" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#FFE08A"/><stop offset=".85" stop-color="#F7BE4C"/><stop offset="1" stop-color="#E39A36"/></radialGradient></defs><ellipse cx="32" cy="58.5" rx="27" ry="3" fill="#000" opacity=".1"/><ellipse cx="32" cy="35" rx="28" ry="22" fill="#D4893A"/><ellipse cx="32" cy="34" rx="28" ry="21.5" fill="#F2B85C"/><ellipse cx="32" cy="33.6" rx="24" ry="18" fill="#D93A26"/><ellipse cx="32" cy="33.2" rx="22.5" ry="16.6" fill="url(#k)"/><path d="M32 33.2 32 16.6M32 33.2 54.5 33.2M32 33.2 16 45M32 33.2 16 21.5M32 33.2 48 45" stroke="#E3A240" stroke-width="1.2" opacity=".9"/><g fill="#C9301F"><circle cx="23" cy="26" r="3.6"/><circle cx="40" cy="24" r="3.4"/><circle cx="22.5" cy="40" r="3.4"/><circle cx="42" cy="39" r="3.6"/><circle cx="32" cy="45" r="3"/><circle cx="48" cy="31" r="2.8"/></g><g fill="#EC5A43"><circle cx="22.2" cy="25.2" r="1.3"/><circle cx="39.2" cy="23.2" r="1.2"/><circle cx="21.7" cy="39.2" r="1.2"/><circle cx="41.2" cy="38.2" r="1.3"/><circle cx="31.3" cy="44.3" r="1"/></g><g fill="#3E9B3A"><path d="M30 21c2-2.6 5.6-2.6 6.4-.6-2 2.5-5.4 2.6-6.4.6z"/><path d="M14 33c1-3.2 4.4-4.4 6-3-1 3-4.4 4.4-6 3z"/><path d="M37 32c1.8-2.6 5.3-3 6.4-1.2-1.8 2.6-5.3 3-6.4 1.2z"/><path d="M27 37c2.6-.6 4.6 1 4.8 3-2.6.6-4.6-1-4.8-3z"/></g><g fill="#FFF6DC"><ellipse cx="29" cy="29" rx="2.6" ry="1.8"/><ellipse cx="45" cy="29" rx="2.2" ry="1.6"/><ellipse cx="35" cy="40" rx="2.4" ry="1.7"/><ellipse cx="18" cy="35" rx="1.8" ry="1.3"/></g><path d="M9 28c3-6 9-10 16-11.6" stroke="#FFD58A" stroke-width="2" stroke-linecap="round" fill="none" opacity=".9"/></svg>`,
  mozzarella: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><radialGradient id="m" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".7" stop-color="#F6F3EA"/><stop offset="1" stop-color="#DCD5C3"/></radialGradient></defs><ellipse cx="32" cy="57.5" rx="26" ry="3" fill="#000" opacity=".1"/><circle cx="26" cy="34" r="20" fill="url(#m)"/><path d="M26 14c-3 2-4.5 4.5-4.5 7.5" stroke="#E7E1D2" stroke-width="2" stroke-linecap="round" fill="none"/><ellipse cx="19" cy="25" rx="5" ry="3" fill="#fff" transform="rotate(-35 19 25)"/><path d="M8 42c4 8 12 12 21 11" stroke="#E2DBC9" stroke-width="1.6" stroke-linecap="round" fill="none"/><ellipse cx="47.5" cy="47" rx="12" ry="7" fill="#E8E2D3"/><ellipse cx="47.5" cy="45.5" rx="12" ry="7" fill="#FFFDF7"/><ellipse cx="47.5" cy="45.5" rx="9.5" ry="5.2" fill="none" stroke="#EFEADF" stroke-width="1.2"/><path d="M44 38c-2-5 1-10 6-11 2 4 0 9-6 11z" fill="#3E9B3A"/><path d="M44 38c1.5-3.4 3.5-6.6 6-11" stroke="#2F7D2C" stroke-width="1" fill="none"/><path d="M50 40c3-4 8-5 11-2-2.6 3.4-7.6 4.4-11 2z" fill="#4FAE46"/><path d="M50 40c3.4-.8 7.2-1.6 11-2" stroke="#2F7D2C" stroke-width="1" fill="none"/></svg>`,
  laugis: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B96B2C"/><stop offset=".55" stop-color="#8A4214"/><stop offset="1" stop-color="#5E2A0B"/></linearGradient><linearGradient id="z" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BE712F"/><stop offset="1" stop-color="#743510"/></linearGradient></defs><ellipse cx="32" cy="57.5" rx="26" ry="3" fill="#000" opacity=".1"/><g transform="rotate(-24 28 24)"><rect x="6" y="19.2" width="44" height="9.6" rx="4.8" fill="url(#l)" stroke="#5A2709" stroke-width=".8"/><path d="M11 23.4c5-2 10 1 15-1s10 1 15-1" stroke="#F0CE98" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M10 21h34" stroke="#D08A48" stroke-width="1.2" stroke-linecap="round" opacity=".7"/></g><g transform="rotate(-8 36 19)"><rect x="14" y="14.2" width="44" height="9.6" rx="4.8" fill="url(#l)" stroke="#5A2709" stroke-width=".8"/><path d="M19 18.4c5-2 10 1 15-1s10 1 15-1" stroke="#F0CE98" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M18 16h34" stroke="#D08A48" stroke-width="1.2" stroke-linecap="round" opacity=".7"/></g><ellipse cx="12.0" cy="42" rx="7.4" ry="5.2" transform="rotate(-32 12.0 42)" fill="url(#z)" stroke="#5A2709" stroke-width=".8"/><path d="M7.5 40.5 q 4 -3.8 8.2 -1.6" stroke="#E7AE6C" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".9"/><ellipse cx="19.6" cy="47" rx="7.4" ry="5.2" transform="rotate(32 19.6 47)" fill="url(#z)" stroke="#5A2709" stroke-width=".8"/><path d="M15.1 48.2 q 4 3.6 8.2 1.4" stroke="#E7AE6C" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".9"/><ellipse cx="27.2" cy="42" rx="7.4" ry="5.2" transform="rotate(-32 27.2 42)" fill="url(#z)" stroke="#5A2709" stroke-width=".8"/><path d="M22.7 40.5 q 4 -3.8 8.2 -1.6" stroke="#E7AE6C" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".9"/><ellipse cx="34.8" cy="47" rx="7.4" ry="5.2" transform="rotate(32 34.8 47)" fill="url(#z)" stroke="#5A2709" stroke-width=".8"/><path d="M30.3 48.2 q 4 3.6 8.2 1.4" stroke="#E7AE6C" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".9"/><ellipse cx="42.4" cy="42" rx="7.4" ry="5.2" transform="rotate(-32 42.4 42)" fill="url(#z)" stroke="#5A2709" stroke-width=".8"/><path d="M37.9 40.5 q 4 -3.8 8.2 -1.6" stroke="#E7AE6C" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".9"/><ellipse cx="50.0" cy="47" rx="7.4" ry="5.2" transform="rotate(32 50.0 47)" fill="url(#z)" stroke="#5A2709" stroke-width=".8"/><path d="M45.5 48.2 q 4 3.6 8.2 1.4" stroke="#E7AE6C" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".9"/><rect x="14" y="24" width="2.1" height="1.7" rx=".4" fill="#fff" transform="rotate(-30 15 25)"/><rect x="22" y="19" width="2.1" height="1.7" rx=".4" fill="#fff" transform="rotate(7 23 20)"/><rect x="31" y="15" width="2.1" height="1.7" rx=".4" fill="#fff" transform="rotate(-16 32 16)"/><rect x="40" y="13" width="2.1" height="1.7" rx=".4" fill="#fff" transform="rotate(21 41 14)"/><rect x="49" y="12" width="2.1" height="1.7" rx=".4" fill="#fff" transform="rotate(-2 50 13)"/><rect x="27" y="26" width="2.1" height="1.7" rx=".4" fill="#fff" transform="rotate(-25 28 27)"/><rect x="44" y="21" width="2.1" height="1.7" rx=".4" fill="#fff" transform="rotate(12 45 22)"/><rect x="36" y="20" width="2.1" height="1.7" rx=".4" fill="#fff" transform="rotate(-11 37 21)"/><rect x="16" y="40" width="2.1" height="1.7" rx=".4" fill="#fff" transform="rotate(26 17 41)"/><rect x="25" y="36.5" width="2.1" height="1.7" rx=".4" fill="#fff" transform="rotate(3 26 37.5)"/><rect x="33" y="43" width="2.1" height="1.7" rx=".4" fill="#fff" transform="rotate(-20 34 44)"/><rect x="40" y="38" width="2.1" height="1.7" rx=".4" fill="#fff" transform="rotate(17 41 39)"/><rect x="48" y="42" width="2.1" height="1.7" rx=".4" fill="#fff" transform="rotate(-6 49 43)"/><rect x="55" y="39" width="2.1" height="1.7" rx=".4" fill="#fff" transform="rotate(-29 56 40)"/><rect x="21" y="46.5" width="2.1" height="1.7" rx=".4" fill="#fff" transform="rotate(8 22 47.5)"/><rect x="44" y="47.5" width="2.1" height="1.7" rx=".4" fill="#fff" transform="rotate(-15 45 48.5)"/></svg>`,
  knoedelteig: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><radialGradient id="k" cx=".38" cy=".3" r=".75"><stop offset="0" stop-color="#FFF4D6"/><stop offset=".6" stop-color="#EBD39C"/><stop offset="1" stop-color="#CDAE6C"/></radialGradient><linearGradient id="pk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7D24A"/><stop offset="1" stop-color="#E3A91A"/></linearGradient><radialGradient id="pl" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#DDE4EC"/></radialGradient></defs><ellipse cx="32" cy="58.5" rx="28" ry="3" fill="#000" opacity=".1"/><g transform="rotate(-8 22 20)"><rect x="5" y="6" width="34" height="24" rx="4" fill="url(#pk)" stroke="#C98F14" stroke-width="1"/><rect x="5" y="6" width="34" height="5" rx="2.5" fill="#C9301F"/><rect x="9" y="14" width="26" height="11" rx="2" fill="#FFF8E6"/><text x="22" y="22.3" font-family="Arial, sans-serif" font-size="6" font-weight="800" fill="#B5281A" text-anchor="middle">KNÖDEL</text></g><ellipse cx="34" cy="48" rx="28" ry="9" fill="#C9D2DC"/><ellipse cx="34" cy="46.6" rx="28" ry="8.6" fill="url(#pl)"/><ellipse cx="34" cy="46.6" rx="20" ry="5.6" fill="none" stroke="#E4EAF0" stroke-width="1.2"/><circle cx="25" cy="38" r="10.5" fill="url(#k)"/><circle cx="44" cy="37" r="11" fill="url(#k)"/><g fill="#B59253" opacity=".55"><circle cx="21.5" cy="41" r=".8"/><circle cx="28" cy="42.5" r=".7"/><circle cx="29.5" cy="35" r=".6"/><circle cx="40" cy="41" r=".8"/><circle cx="48" cy="42" r=".7"/><circle cx="49.5" cy="33.5" r=".6"/></g><g fill="#3E9B3A"><circle cx="23" cy="31" r="1"/><circle cx="26.5" cy="29.6" r=".8"/><circle cx="28.5" cy="32" r=".9"/><circle cx="42" cy="29.4" r="1"/><circle cx="45.5" cy="28.4" r=".8"/><circle cx="47.6" cy="30.8" r=".9"/><circle cx="44" cy="31.6" r=".7"/></g><ellipse cx="20.6" cy="34" rx="3.2" ry="2" fill="#fff" opacity=".8" transform="rotate(-30 20.6 34)"/><ellipse cx="39.4" cy="32.6" rx="3.4" ry="2.1" fill="#fff" opacity=".8" transform="rotate(-30 39.4 32.6)"/></svg>`,
  naturjoghurt: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="c" x1="0" x2="1"><stop offset="0" stop-color="#E6EEF6"/><stop offset=".45" stop-color="#FFFFFF"/><stop offset="1" stop-color="#D8E3EE"/></linearGradient><linearGradient id="s" x1="0" x2="1"><stop offset="0" stop-color="#B7C0C9"/><stop offset=".5" stop-color="#F2F5F8"/><stop offset="1" stop-color="#A9B3BD"/></linearGradient></defs><ellipse cx="30" cy="58.5" rx="22" ry="3" fill="#000" opacity=".1"/><path d="M11 22h38l-4.2 31c-.3 2.4-2.4 4-4.8 4H20c-2.4 0-4.5-1.6-4.8-4z" fill="url(#c)"/><path d="M13.4 36h33.2l-1.6 12H15z" fill="#2E7CC4"/><path d="M13.4 36h33.2l-.3 2.2H13.7z" fill="#5FB0E8"/><text x="30" y="45.6" font-family="Arial, sans-serif" font-size="6.4" font-weight="700" fill="#fff" text-anchor="middle">NATUR</text><path d="M18 26l2 26" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".9"/><ellipse cx="30" cy="22" rx="20" ry="5" fill="#EEF2F6" stroke="#C9D3DD" stroke-width="1"/><ellipse cx="30" cy="22" rx="17" ry="3.6" fill="#FFFFFF"/><path d="M19 21.6c3-2.4 6-.4 8.5-2 2.6-1.6 5.6-.8 7 .8 2-1 5-.6 6.4 1.2" stroke="#EDF1F5" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M38 19.5c3-4 7-9.5 13-16" stroke="url(#s)" stroke-width="3" stroke-linecap="round"/><ellipse cx="36.6" cy="20.8" rx="4" ry="2.4" fill="#C9D1D9" transform="rotate(-40 36.6 20.8)"/><ellipse cx="36.6" cy="20.6" rx="2.6" ry="1.4" fill="#fff" transform="rotate(-40 36.6 20.6)"/><path d="M51 3.6l3 2.8-2.4 2.4" fill="none"/></svg>`,
  obst: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><radialGradient id="a" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#FF7B6B"/><stop offset=".6" stop-color="#E5322D"/><stop offset="1" stop-color="#A91D1A"/></radialGradient><radialGradient id="p" cx=".35" cy=".35" r=".75"><stop offset="0" stop-color="#E2F08A"/><stop offset=".7" stop-color="#A9CD3B"/><stop offset="1" stop-color="#7DA324"/></radialGradient><linearGradient id="bn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE36A"/><stop offset="1" stop-color="#F2BF1E"/></linearGradient><radialGradient id="g" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#B48CE0"/><stop offset="1" stop-color="#6A3FA8"/></radialGradient><radialGradient id="o" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#FFC266"/><stop offset=".7" stop-color="#F7931E"/><stop offset="1" stop-color="#D9740B"/></radialGradient></defs><ellipse cx="32" cy="58.5" rx="28" ry="3" fill="#000" opacity=".1"/><g><circle cx="42" cy="20" r="4.2" fill="url(#g)"/><circle cx="49" cy="20.5" r="4.2" fill="url(#g)"/><circle cx="45.5" cy="26.5" r="4.2" fill="url(#g)"/><circle cx="52.5" cy="26.5" r="4.2" fill="url(#g)"/><circle cx="49" cy="32.5" r="4.2" fill="url(#g)"/><circle cx="41.5" cy="27" r="4" fill="url(#g)"/><path d="M45 16c0-3 1.5-6 4-7.5" stroke="#6E4A2C" stroke-width="1.8" stroke-linecap="round" fill="none"/><path d="M47 10.5c3-1.6 6.5-.8 8 1.6-3 1.4-6.4.6-8-1.6z" fill="#4FAE46"/><g fill="#fff" opacity=".6"><circle cx="40.6" cy="18.6" r="1"/><circle cx="47.6" cy="19.1" r="1"/><circle cx="44.1" cy="25.1" r="1"/></g></g><path d="M8 30c6 7 18 10 30 6 3-1 4.8 1.4 3 3.6C33 48 15 46 6.4 35.6 4.6 33.4 6.2 28 8 30z" fill="url(#bn)" stroke="#D9A21A" stroke-width=".8"/><path d="M9 32c7 6 18 8 28 4.6" stroke="#FFF2B0" stroke-width="1.8" stroke-linecap="round" fill="none"/><path d="M5.5 33.5l-2-1.6M41.5 37.5l2.4-.6" stroke="#6E4A2C" stroke-width="2.2" stroke-linecap="round"/><circle cx="20" cy="45" r="11.5" fill="url(#a)"/><path d="M20 34c.4-2.6 1.6-4.4 3.4-5.4" stroke="#6E4A2C" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M22 31c2.6-2.6 6.4-2.6 8-.4-2.6 2.4-6.2 2.6-8 .4z" fill="#4FAE46"/><ellipse cx="15.6" cy="40" rx="3" ry="1.9" fill="#fff" opacity=".6" transform="rotate(-35 15.6 40)"/><path d="M33 52c-4.6 0-7-3.4-6.4-7.6.4-3 2.6-4.4 4.2-6.2 1.4-1.6 1.6-4 4.2-4s2.8 2.4 4.2 4c1.6 1.8 3.8 3.2 4.2 6.2.6 4.2-1.8 7.6-6.4 7.6z" fill="url(#p)"/><path d="M35 34.4c0-2 .8-3.6 2.2-4.6" stroke="#6E4A2C" stroke-width="1.8" stroke-linecap="round" fill="none"/><ellipse cx="31" cy="42" rx="1.8" ry="3" fill="#fff" opacity=".55" transform="rotate(20 31 42)"/><circle cx="48" cy="46" r="9.5" fill="url(#o)"/><g fill="#E58A16" opacity=".5"><circle cx="45" cy="44" r=".7"/><circle cx="50" cy="48.5" r=".7"/><circle cx="51.5" cy="43.5" r=".6"/><circle cx="46.5" cy="50" r=".6"/></g><circle cx="48" cy="37" r="1.2" fill="#6E8F2A"/><ellipse cx="44.6" cy="42.2" rx="2.4" ry="1.6" fill="#fff" opacity=".55" transform="rotate(-35 44.6 42.2)"/></svg>`,
  aepfel: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><radialGradient id="a" cx="0.35" cy="0.3" r=".75"><stop offset="0" stop-color="#FFB36B"/><stop offset="0.65" stop-color="#E5322D"/><stop offset="1" stop-color="#A91D1A"/></radialGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><path d="M32 18c-5-4-13-4-17 1-5 6-4 18 1 26 4 7 9 11 16 9 7 2 12-2 16-9 5-8 6-20 1-26-4-5-12-5-17-1z" fill="url(#a)"/><path d="M32 18Q34.0 13.0 34 8" stroke="#6E4A2C" stroke-width="2.4" stroke-linecap="round" fill="none"/><path transform="translate(34 11) rotate(-20) scale(1.2)" d="M0 0c3-3.6 8-3.8 10-1-3 3.2-7.8 3.6-10 1z" fill="#4FAE46"/><ellipse cx="21" cy="28" rx="4" ry="2.6" fill="#fff" opacity="0.6" transform="rotate(-35 21 28)"/></svg>`,
  bananen: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE46B"/><stop offset="1" stop-color="#F2BF1E"/></linearGradient><linearGradient id="b2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFEE8A"/><stop offset="1" stop-color="#F7C92E"/></linearGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><path d="M10 22c2 16 14 28 32 28 6 0 10-2 12-5 1-2-1-3-3-2-4 2-9 2-14 1C23 41 15 32 14 20c0-2-4-2-4 2z" fill="url(#b)" stroke="#D9A21A" stroke-width="1"/><path d="M16 22c2 12 10 21 23 23" stroke="#FFF2A8" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M14 30c4 9 12 16 24 18 6 1 11 0 15-2" stroke="#E6B21C" stroke-width="1.2" fill="none"/><path d="M8 22c-1-3 0-6 2-7l4 4-2 4z" fill="#6E4A2C"/><path d="M52 44l4 1-1 3-4-1z" fill="#5A3A1E"/><path d="M18 18c2 14 12 23 26 25 5 1 9 0 12-2 1-1 0-3-2-2-4 2-8 2-12 1-11-2-18-10-20-22z" fill="url(#b2)" stroke="#D9A21A" stroke-width="1"/></svg>`,
  zitronen: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><radialGradient id="z" cx="0.35" cy="0.3" r=".75"><stop offset="0" stop-color="#FFF27A"/><stop offset="0.65" stop-color="#F7D21E"/><stop offset="1" stop-color="#E0B010"/></radialGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><ellipse cx="26" cy="38" rx="17" ry="13" fill="url(#z)" transform="rotate(-20 26 38)"/><path d="M9 43l-3 2M43 31l3-2" stroke="#E0B81A" stroke-width="3" stroke-linecap="round"/><ellipse cx="20" cy="33" rx="4" ry="2.2" fill="#fff" opacity="0.6" transform="rotate(-35 20 33)"/><circle cx="45" cy="42" r="11" fill="#F7D73B"/><circle cx="45" cy="42" r="9.6" fill="#FFF3B0"/><g stroke="#F2D23A" stroke-width="1.2"><path d="M45 42l9.00 0.00"/><path d="M45 42l6.36 6.36"/><path d="M45 42l-0.00 9.00"/><path d="M45 42l-6.36 6.36"/><path d="M45 42l-9.00 -0.00"/><path d="M45 42l-6.36 -6.36"/><path d="M45 42l0.00 -9.00"/><path d="M45 42l6.36 -6.36"/></g><circle cx="45" cy="42" r="1.6" fill="#FFF8D6"/><path transform="translate(30 22) rotate(-40) scale(1.3)" d="M0 0c3-3.6 8-3.8 10-1-3 3.2-7.8 3.6-10 1z" fill="#4FAE46"/></svg>`,
  kartoffeln: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><radialGradient id="k" cx="0.35" cy="0.3" r=".75"><stop offset="0" stop-color="#EBC98E"/><stop offset="0.65" stop-color="#C99A57"/><stop offset="1" stop-color="#A0723A"/></radialGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><ellipse cx="24" cy="40" rx="15" ry="11" fill="url(#k)" transform="rotate(-15 24 40)"/><ellipse cx="43" cy="44" rx="13" ry="10" fill="url(#k)" transform="rotate(10 43 44)"/><ellipse cx="34" cy="28" rx="12" ry="9" fill="url(#k)"/><g fill="#9A6A33" opacity=".7"><circle cx="20" cy="38" r="1"/><circle cx="28" cy="44" r=".9"/><circle cx="16" cy="44" r=".8"/><circle cx="46" cy="42" r="1"/><circle cx="40" cy="48" r=".8"/><circle cx="31" cy="26" r=".9"/><circle cx="38" cy="30" r=".8"/></g><ellipse cx="30" cy="24" rx="3.4" ry="2" fill="#fff" opacity="0.6" transform="rotate(-35 30 24)"/><ellipse cx="18" cy="35" rx="3" ry="1.8" fill="#fff" opacity="0.6" transform="rotate(-35 18 35)"/></svg>`,
  zwiebeln: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><radialGradient id="zw" cx="0.35" cy="0.3" r=".75"><stop offset="0" stop-color="#F0A86A"/><stop offset="0.65" stop-color="#C9672E"/><stop offset="1" stop-color="#8E3F18"/></radialGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><path d="M32 14c-2 6-12 10-15 20-3 11 5 20 15 20s18-9 15-20c-3-10-13-14-15-20z" fill="url(#zw)"/><path d="M32 14c-1 8-6 12-7 22-1 8 3 14 7 18M32 14c1 8 6 12 7 22 1 8-3 14-7 18" stroke="#A8552A" stroke-width="1" fill="none" opacity=".6"/><path d="M30 14c0-4 1-7 2-9 1 2 2 5 2 9z" fill="#C98E4A"/><path d="M28 54c2 2 6 2 8 0" stroke="#E8D5B0" stroke-width="2" stroke-linecap="round"/><ellipse cx="23" cy="30" rx="3" ry="5" fill="#fff" opacity="0.45" transform="rotate(20 23 30)"/></svg>`,
  gurke: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5DBA4A"/><stop offset="1" stop-color="#2E7D32"/></linearGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><g transform="rotate(-35 32 32)"><rect x="6" y="24" width="52" height="16" rx="8" fill="url(#g)"/><path d="M12 28h40" stroke="#B6E07A" stroke-width="2" stroke-linecap="round" opacity=".8"/><g fill="#2E7A2A"><circle cx="12" cy="33" r=".9"/><circle cx="18" cy="35" r=".9"/><circle cx="24" cy="33" r=".9"/><circle cx="30" cy="35" r=".9"/><circle cx="36" cy="33" r=".9"/><circle cx="42" cy="35" r=".9"/><circle cx="48" cy="33" r=".9"/><circle cx="54" cy="35" r=".9"/></g><path d="M58 32l3-1" stroke="#6E8F2A" stroke-width="2.4" stroke-linecap="round"/></g></svg>`,
  paprika: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><radialGradient id="p" cx="0.35" cy="0.3" r=".75"><stop offset="0" stop-color="#A6E07A"/><stop offset="0.65" stop-color="#3FA34D"/><stop offset="1" stop-color="#226B2A"/></radialGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><path d="M20 20c-6 2-9 10-8 20 1 9 6 15 12 15 3 0 5-2 8-2s5 2 8 2c6 0 11-6 12-15 1-10-2-18-8-20-4-1-7 1-12 1s-8-2-12-1z" fill="url(#p)"/><path d="M32 21v32" stroke="#1E5E24" stroke-width="1.2" opacity=".5"/><path d="M32 22c-2-4-1-8 1-11" stroke="#6E8F2A" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M25 20c3-3 11-3 14 0-3 2-11 2-14 0z" fill="#4FAE46"/><ellipse cx="19" cy="32" rx="3" ry="6" fill="#fff" opacity="0.55" transform="rotate(10 19 32)"/></svg>`,
  erdbeeren: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><radialGradient id="e" cx="0.35" cy="0.3" r=".75"><stop offset="0" stop-color="#FF5A5F"/><stop offset="0.65" stop-color="#D9182A"/><stop offset="1" stop-color="#A10F1C"/></radialGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><path d="M14 26c4-4 14-4 18 0 2 10-3 22-9 26-6-4-11-16-9-26z" fill="url(#e)"/><path d="M34 22c5-5 16-5 20 0 2 12-4 25-10 29-7-4-12-17-10-29z" fill="url(#e)"/><g fill="#FFE27A"><ellipse cx="18" cy="31" rx=".7" ry="1"/><ellipse cx="23" cy="30" rx=".7" ry="1"/><ellipse cx="28" cy="32" rx=".7" ry="1"/><ellipse cx="20" cy="37" rx=".7" ry="1"/><ellipse cx="26" cy="38" rx=".7" ry="1"/><ellipse cx="23" cy="44" rx=".7" ry="1"/><ellipse cx="38" cy="28" rx=".7" ry="1"/><ellipse cx="44" cy="27" rx=".7" ry="1"/><ellipse cx="50" cy="29" rx=".7" ry="1"/><ellipse cx="40" cy="34" rx=".7" ry="1"/><ellipse cx="47" cy="35" rx=".7" ry="1"/><ellipse cx="43" cy="41" rx=".7" ry="1"/><ellipse cx="46" cy="46" rx=".7" ry="1"/></g><path d="M14 26c2-3 6-2 9-4 3 2 7 1 9 4-4 1-14 1-18 0z" fill="#3E9B3A"/><path d="M34 22c3-3 7-2 10-5 3 3 8 2 10 5-5 1-15 1-20 0z" fill="#3E9B3A"/><path d="M44 17v-5" stroke="#2F7D2C" stroke-width="2" stroke-linecap="round"/><ellipse cx="38" cy="30" rx="2" ry="3.4" fill="#fff" opacity="0.5" transform="rotate(20 38 30)"/></svg>`,
  brokkoli: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="st" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B6DD7A"/><stop offset="1" stop-color="#6DA63A"/></linearGradient><radialGradient id="br" cx="0.35" cy="0.3" r=".75"><stop offset="0" stop-color="#7CCB5A"/><stop offset="0.65" stop-color="#3E9B3A"/><stop offset="1" stop-color="#2B7A2A"/></radialGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><path d="M27 38h10l3 16c.3 2-1 3.5-3 3.5h-10c-2 0-3.3-1.5-3-3.5z" fill="url(#st)"/><g fill="url(#br)"><circle cx="20" cy="28" r="9"/><circle cx="32" cy="22" r="10"/><circle cx="44" cy="28" r="9"/><circle cx="26" cy="34" r="8"/><circle cx="38" cy="34" r="8"/></g><g fill="#2E7D32" opacity=".55"><circle cx="17" cy="26" r="1.6"/><circle cx="22" cy="31" r="1.6"/><circle cx="30" cy="19" r="1.6"/><circle cx="35" cy="24" r="1.6"/><circle cx="41" cy="26" r="1.6"/><circle cx="46" cy="31" r="1.6"/><circle cx="27" cy="36" r="1.6"/><circle cx="37" cy="37" r="1.6"/><circle cx="32" cy="29" r="1.6"/></g><ellipse cx="27" cy="17" rx="3" ry="1.8" fill="#fff" opacity="0.4" transform="rotate(-20 27 17)"/></svg>`,
  champignons: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="cs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FAF3E6"/><stop offset="1" stop-color="#E3D4BA"/></linearGradient><radialGradient id="cc" cx="0.35" cy="0.3" r=".75"><stop offset="0" stop-color="#F7EEDF"/><stop offset="0.65" stop-color="#D9C4A3"/><stop offset="1" stop-color="#B89C76"/></radialGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><path d="M20 36h10l2 16c.2 2-1.2 3.5-3 3.5h-8c-1.8 0-3.2-1.5-3-3.5z" fill="url(#cs)"/><path d="M6 37c0-11 8-18 19-18s19 7 19 18c0 2-2 3-4 3H10c-2 0-4-1-4-3z" fill="url(#cc)"/><path d="M38 40h8l1.6 13c.2 1.6-1 3-2.6 3h-6c-1.6 0-2.8-1.4-2.6-3z" fill="url(#cs)"/><path d="M28 41c0-9 6-15 14-15s14 6 14 15c0 1.6-1.4 2.6-3 2.6H31c-1.6 0-3-1-3-2.6z" fill="url(#cc)"/><ellipse cx="16" cy="27" rx="4" ry="2" fill="#fff" opacity="0.7" transform="rotate(-20 16 27)"/><ellipse cx="38" cy="31" rx="3" ry="1.6" fill="#fff" opacity="0.7" transform="rotate(-20 38 31)"/></svg>`,
  butter: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="bu1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE27A"/><stop offset="1" stop-color="#F2C23E"/></linearGradient><linearGradient id="bu2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2C23E"/><stop offset="1" stop-color="#D9A52A"/></linearGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><path d="M8 32l24-10 24 10-24 10z" fill="#FFE58A"/><path d="M8 32v12l24 10V42z" fill="url(#bu1)"/><path d="M56 32v12L32 54V42z" fill="url(#bu2)"/><path d="M8 32l24-10 24 10" fill="none" stroke="#E8C455" stroke-width="1"/><path d="M14 30l18-7.5 18 7.5-18 7.5z" fill="#2E7CC4"/><path d="M22 30l10-4.2 10 4.2-10 4.2z" fill="#fff" opacity=".9"/><path d="M27 30l5-2.1 5 2.1-5 2.1z" fill="#F7C64A"/><path d="M10 35l20 8.4" stroke="#fff" stroke-width="1.6" opacity=".5"/></svg>`,
  sahne: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="ct" x1="0" x2="1"><stop offset="0" stop-color="#F4F8FC"/><stop offset=".5" stop-color="#FFFFFF"/><stop offset="1" stop-color="#F4F8FC"/></linearGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><path d="M18 16l6-8h16l6 8z" fill="#C9D7E6"/><rect x="36" y="4" width="5" height="5" rx="1" fill="#F2F2F2"/><path d="M18 16h28v38c0 2-1.5 3.5-3.5 3.5h-21C19.5 57.5 18 56 18 54z" fill="url(#ct)"/><path d="M18 16h28" stroke="#000" stroke-width="1" opacity=".15"/><path d="M18 22h28v12H18z" fill="#2E7CC4"/><path d="M24 28c3-4 6 0 8-3s5 1 8-2" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/><rect x="20" y="40" width="24" height="10" rx="2" fill="#fff" opacity=".92"/><text x="32" y="47.4" font-family="Arial, sans-serif" font-size="6" font-weight="800" fill="#2E7CC4" text-anchor="middle">SAHNE</text><path d="M21 19v34" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".45"/></svg>`,
  haehnchen: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><radialGradient id="h" cx="0.35" cy="0.3" r=".75"><stop offset="0" stop-color="#F2B160"/><stop offset="0.65" stop-color="#D07A2A"/><stop offset="1" stop-color="#A4521A"/></radialGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><path d="M20 44c-9-3-12-14-7-22 5-9 18-11 26-4 6 5 6 14 2 19l-6 5z" fill="url(#h)"/><path d="M35 42l9 8" stroke="#F3E3C8" stroke-width="5" stroke-linecap="round"/><circle cx="47" cy="49" r="3.4" fill="#F7EDDC"/><circle cx="49" cy="53" r="3.4" fill="#F7EDDC"/><path d="M35 42l9 8" stroke="#E8D2AE" stroke-width="1.6" stroke-linecap="round" opacity=".6"/><ellipse cx="19" cy="26" rx="4" ry="2.6" fill="#fff" opacity="0.45" transform="rotate(-40 19 26)"/><g fill="#9C4E1C" opacity=".45"><circle cx="24" cy="33" r="1"/><circle cx="30" cy="27" r=".9"/><circle cx="28" cy="38" r=".8"/></g></svg>`,
  hackfleisch: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A4756"/><stop offset="1" stop-color="#1F2A36"/></linearGradient><radialGradient id="m" cx="0.45" cy="0.35" r=".75"><stop offset="0" stop-color="#E8665E"/><stop offset="0.65" stop-color="#C23B33"/><stop offset="1" stop-color="#94241E"/></radialGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><path d="M6 34h52l-4 18c-.5 2.4-2.6 4-5 4H15c-2.4 0-4.5-1.6-5-4z" fill="url(#t)"/><ellipse cx="32" cy="34" rx="26" ry="7" fill="#1F2A36"/><path d="M12 33c2-8 10-12 20-12s18 4 20 12c-5 3-35 3-40 0z" fill="url(#m)"/><g stroke="#F2A6A0" stroke-width="1.4" stroke-linecap="round" fill="none" opacity=".9"><path d="M17 30c2-1 3 1 5 0"/><path d="M25 25c2-1 3 1 5 0"/><path d="M33 28c2-1 3 1 5 0"/><path d="M41 25c2-1 3 1 5 0"/><path d="M27 31c2-1 3 1 5 0"/><path d="M39 31c2-1 3 1 5 0"/></g><path d="M8 38h48" stroke="#fff" stroke-width=".8" opacity=".25"/><rect x="22" y="44" width="20" height="7" rx="2" fill="#C9301F"/><text x="32.0" y="49.3" font-family="Arial, sans-serif" font-size="5" font-weight="800" fill="#fff" text-anchor="middle">HACK</text></svg>`,
  lachs: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF9A6B"/><stop offset="1" stop-color="#F06A3E"/></linearGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><path d="M6 40c6-12 20-18 36-16 8 1 14 5 16 10 1 3-1 6-4 7-14 5-30 7-44 4-3-1-5-3-4-5z" fill="url(#l)"/><g stroke="#FFD7C2" stroke-width="1.8" stroke-linecap="round" fill="none" opacity=".9"><path d="M16 34c3 3 3 7 1 10"/><path d="M24 30c3 3 4 8 2 12"/><path d="M32 28c3 4 4 9 2 13"/><path d="M40 28c3 4 4 8 2 12"/><path d="M48 30c2 3 3 6 1 9"/></g><path d="M8 42c14 3 30 1 44-4" stroke="#9AA6B2" stroke-width="2" stroke-linecap="round" fill="none"/><ellipse cx="28" cy="30" rx="5" ry="1.6" fill="#fff" opacity="0.5" transform="rotate(-12 28 30)"/><path transform="translate(44 18) rotate(-30) scale(1.1)" d="M0 0c3-3.6 8-3.8 10-1-3 3.2-7.8 3.6-10 1z" fill="#3E9B3A"/><circle cx="50" cy="20" r="3.4" fill="#F7E04A"/><circle cx="50" cy="20" r="2.4" fill="#FFF3A6"/></svg>`,
  reis: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7F7F2"/><stop offset="1" stop-color="#E3E1D6"/></linearGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><path d="M14 12h36l-1 6 3 34c.3 3-2 5.5-5 5.5H17c-3 0-5.3-2.5-5-5.5l3-34z" fill="url(#bg)"/><path d="M14 12h36l-1 6H15z" fill="#000" opacity=".15"/><path d="M16 9h32v4H16z" fill="#E3E1D6"/><path d="M18 9l2 4M24 9l2 4M30 9l2 4M36 9l2 4M42 9l2 4" stroke="#fff" stroke-width=".8" opacity=".35"/><rect x="17" y="27" width="30" height="15" rx="3" fill="#C9301F"/><text x="32" y="37" font-family="Arial, sans-serif" font-size="7" font-weight="800" fill="#fff" text-anchor="middle">REIS</text><g fill="#fff" stroke="#D8D4C4" stroke-width=".5"><ellipse cx="22" cy="48" rx="2.2" ry="1" transform="rotate(20 22 48)"/><ellipse cx="28" cy="50" rx="2.2" ry="1" transform="rotate(-15 28 50)"/><ellipse cx="35" cy="47" rx="2.2" ry="1" transform="rotate(30 35 47)"/><ellipse cx="41" cy="50" rx="2.2" ry="1" transform="rotate(-10 41 50)"/><ellipse cx="25" cy="20" rx="2.2" ry="1" transform="rotate(10 25 20)"/><ellipse cx="38" cy="21" rx="2.2" ry="1" transform="rotate(-25 38 21)"/><ellipse cx="31" cy="23" rx="2.2" ry="1" transform="rotate(40 31 23)"/></g><path d="M18 20l-2 30" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".45"/></svg>`,
  mehl: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBF8EE"/><stop offset="1" stop-color="#E8E0C8"/></linearGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><path d="M14 12h36l-1 6 3 34c.3 3-2 5.5-5 5.5H17c-3 0-5.3-2.5-5-5.5l3-34z" fill="url(#bg)"/><path d="M14 12h36l-1 6H15z" fill="#000" opacity=".15"/><path d="M16 9h32v4H16z" fill="#E8E0C8"/><path d="M18 9l2 4M24 9l2 4M30 9l2 4M36 9l2 4M42 9l2 4" stroke="#fff" stroke-width=".8" opacity=".35"/><rect x="17" y="27" width="30" height="15" rx="3" fill="#3E7BC4"/><text x="32" y="37" font-family="Arial, sans-serif" font-size="7" font-weight="800" fill="#fff" text-anchor="middle">MEHL</text><path d="M24 47c2-3 4-3 6 0s4 3 6 0 4-3 6 0" stroke="#D9A73A" stroke-width="1.6" fill="none"/><path d="M28 19c2 2 6 2 8 0" stroke="#D9A73A" stroke-width="1.4" fill="none"/><path d="M18 20l-2 30" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".45"/></svg>`,
  zucker: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><g><path d="M8 34l14-6 14 6-14 6z" fill="#fff"/><path d="M8 34v14l14 6V40z" fill="#E9EEF3"/><path d="M36 34v14l-14 6V40z" fill="#D5DEE7"/></g><g><path d="M28 24l14-6 14 6-14 6z" fill="#fff"/><path d="M28 24v14l14 6V30z" fill="#EEF2F6"/><path d="M56 24v14l-14 6V30z" fill="#D9E1EA"/></g><g><path d="M30 44l12-5 12 5-12 5z" fill="#fff"/><path d="M30 44v11l12 5V49z" fill="#E9EEF3"/><path d="M54 44v11l-12 5V49z" fill="#D5DEE7"/></g><g fill="#C7D2DD" opacity=".8"><circle cx="15" cy="42" r=".6"/><circle cx="19" cy="45" r=".5"/><circle cx="33" cy="30" r=".6"/><circle cx="37" cy="34" r=".5"/><circle cx="47" cy="34" r=".6"/><circle cx="35" cy="51" r=".5"/></g></svg>`,
  kaffee: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="cu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9483F"/><stop offset="1" stop-color="#B5281F"/></linearGradient><radialGradient id="cf" cx="0.4" cy="0.4" r=".75"><stop offset="0" stop-color="#C98A52"/><stop offset="0.65" stop-color="#8E4F22"/><stop offset="1" stop-color="#6A3814"/></radialGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><path d="M12 26h32v16c0 9-7 15-16 15s-16-6-16-15z" fill="url(#cu)"/><path d="M44 30h4c4 0 6 3 6 6s-2 6-6 6h-4v-4h4c1.4 0 2-1 2-2s-.6-2-2-2h-4z" fill="#C9301F"/><ellipse cx="28" cy="26" rx="16" ry="4" fill="#7A3E1C"/><ellipse cx="28" cy="26" rx="13" ry="2.8" fill="url(#cf)"/><path d="M22 18c-2-3 2-5 0-8M29 18c-2-3 2-5 0-8M36 18c-2-3 2-5 0-8" stroke="#B8C2CC" stroke-width="2" stroke-linecap="round" fill="none" opacity=".8"/><path d="M16 30v10c0 5 3 9 7 11" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".45"/></svg>`,
  tee: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="tc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5CC48E"/><stop offset="1" stop-color="#2E9B6A"/></linearGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><path d="M12 28h34v12c0 9-7.6 16-17 16S12 49 12 40z" fill="url(#tc)"/><path d="M46 31h3c4 0 6.4 3 6.4 6s-2.4 6-6.4 6h-3v-3.6h3c1.6 0 2.6-1 2.6-2.4s-1-2.4-2.6-2.4h-3z" fill="#2E9B6A"/><ellipse cx="29" cy="28" rx="17" ry="4" fill="#1F7A52"/><ellipse cx="29" cy="28" rx="14" ry="2.8" fill="#C98A3A"/><path d="M36 28c2-6 4-12 4-18" stroke="#E9EEF2" stroke-width="1" fill="none"/><rect x="36" y="10" width="9" height="10" rx="1.5" fill="#F7E8C8" stroke="#D9C49A" stroke-width=".8"/><rect x="37.6" y="12" width="5.8" height="3" rx=".8" fill="#2E9B6A"/><path d="M16 32v8c0 5 3 9 7 11" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".45"/></svg>`,
  honig: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="hd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C9301F"/><stop offset="1" stop-color="#9E1F17"/></linearGradient><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC83A"/><stop offset="1" stop-color="#E8900E"/></linearGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><rect x="16" y="10" width="32" height="8" rx="3" fill="url(#hd)"/><path d="M18 18h28v4c3 2 4 5 4 9v19c0 4-3 7-7 7H21c-4 0-7-3-7-7V31c0-4 1-7 4-9z" fill="url(#hg)"/><path d="M14 30h36v4c-2 2-4 0-6 2s-3 4-5 2-3 0-5 2-3 1-5-1-4 0-6-2-3-1-5-1-4 0-4-3z" fill="#F7B21E" opacity=".0"/><rect x="20" y="32" width="24" height="12" rx="2" fill="#FFF6DC"/><text x="32.0" y="40.16" font-family="Arial, sans-serif" font-size="6" font-weight="800" fill="#C47A0E" text-anchor="middle">HONIG</text><path d="M19 24v26" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".5"/><path d="M16 10c2 3 4 3 6 0s4-3 6 0 4 3 6 0 4-3 6 0 4 3 6 0" stroke="#fff" stroke-width="1" fill="none" opacity=".4"/></svg>`,
  muesli: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="mb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5FB0E8"/><stop offset="1" stop-color="#2E7CC4"/></linearGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><path d="M6 32h52c0 13-11 24-26 24S6 45 6 32z" fill="url(#mb)"/><ellipse cx="32" cy="32" rx="26" ry="6" fill="#E9EEF3"/><ellipse cx="32" cy="31" rx="23" ry="4.4" fill="#FFFFFF"/><g fill="#D9A55A"><ellipse cx="18" cy="30" rx="2.4" ry="1.4" transform="rotate(20 18 30)"/><ellipse cx="24" cy="28" rx="2.4" ry="1.4" transform="rotate(-15 24 28)"/><ellipse cx="31" cy="30" rx="2.4" ry="1.4" transform="rotate(30 31 30)"/><ellipse cx="38" cy="28" rx="2.4" ry="1.4" transform="rotate(-20 38 28)"/><ellipse cx="44" cy="30" rx="2.4" ry="1.4" transform="rotate(15 44 30)"/><ellipse cx="27" cy="32" rx="2.4" ry="1.4" transform="rotate(0 27 32)"/><ellipse cx="35" cy="32" rx="2.4" ry="1.4" transform="rotate(40 35 32)"/></g><g fill="#C9301F"><circle cx="21" cy="27.6" r="1.8"/><circle cx="41" cy="27.4" r="1.8"/></g><g fill="#5A3FA0"><circle cx="30" cy="27.2" r="1.6"/><circle cx="36" cy="30.6" r="1.5"/></g><path d="M12 38c3 8 10 13 20 14" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".5"/></svg>`,
  toast: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="to" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF2D2"/><stop offset="1" stop-color="#F2DCA6"/></linearGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><path d="M10 22c0-8 8-12 22-12s22 4 22 12c0 4-3 6-5 7v24c0 2-1.6 3.5-3.5 3.5h-27c-2 0-3.5-1.5-3.5-3.5V29c-2-1-5-3-5-7z" fill="#C98A3E"/><path d="M13 22c0-6 7-9 19-9s19 3 19 9c0 3-2.4 4.6-4 5.4v24.6H17V27.4c-1.6-.8-4-2.4-4-5.4z" fill="url(#to)"/><g fill="#E8C98A" opacity=".8"><circle cx="24" cy="30" r=".9"/><circle cx="36" cy="26" r=".8"/><circle cx="30" cy="38" r=".9"/><circle cx="40" cy="42" r=".8"/><circle cx="22" cy="46" r=".7"/></g></svg>`,
  broetchen: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><radialGradient id="bb" cx="0.4" cy="0.3" r=".75"><stop offset="0" stop-color="#E8A85A"/><stop offset="0.65" stop-color="#C47A2E"/><stop offset="1" stop-color="#9C5A1E"/></radialGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><ellipse cx="22" cy="42" rx="16" ry="11" fill="url(#bb)"/><ellipse cx="42" cy="38" rx="17" ry="12" fill="url(#bb)"/><path d="M34 32c5-3 12-3 16 1" stroke="#F3D49A" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M14 38c4-3 11-3 15 0" stroke="#F3D49A" stroke-width="3" stroke-linecap="round" fill="none"/><g fill="#FFFFFF" opacity=".75"><ellipse cx="36" cy="29" rx=".9" ry=".5"/><ellipse cx="42" cy="28" rx=".9" ry=".5"/><ellipse cx="48" cy="30" rx=".9" ry=".5"/><ellipse cx="16" cy="36" rx=".9" ry=".5"/><ellipse cx="22" cy="35" rx=".9" ry=".5"/><ellipse cx="27" cy="37" rx=".9" ry=".5"/></g><ellipse cx="36" cy="34" rx="3" ry="1.6" fill="#fff" opacity="0.35" transform="rotate(-20 36 34)"/></svg>`,
  oel: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="bt" x1="0" x2="1"><stop offset="0" stop-color="#E8C33A"/><stop offset=".5" stop-color="#FFE27A"/><stop offset="1" stop-color="#D9A51E"/></linearGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><rect x="27" y="4" width="10" height="5" rx="1.5" fill="#3E7A2E"/><path d="M27.5 9h9v6c0 3 7.5 6 7.5 13v24c0 3-2.5 5.5-5.5 5.5h-13C22.5 57.5 20 55 20 52V28c0-7 7.5-10 7.5-13z" fill="url(#bt)"/><rect x="21" y="32" width="22" height="14" rx="2" fill="#3E9B3A"/><text x="32" y="41.3" font-family="Arial, sans-serif" font-size="6" font-weight="800" fill="#fff" text-anchor="middle">ÖL</text><path d="M24 26v26" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".5"/><path d="M28 50c2-2 6-2 8 0" stroke="#FFF2A8" stroke-width="1.4" fill="none" opacity=".7"/></svg>`,
  ketchup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="kc" x1="0" x2="1"><stop offset="0" stop-color="#B5201C"/><stop offset=".5" stop-color="#E8392F"/><stop offset="1" stop-color="#A81A17"/></linearGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><rect x="25" y="4" width="14" height="6" rx="2" fill="#F2F2F2"/><rect x="23" y="9" width="18" height="4" rx="1.5" fill="#E6E6E6"/><path d="M23 13h18c4 4 7 9 7 17v20c0 4-3 7-7 7H23c-4 0-7-3-7-7V30c0-8 3-13 7-17z" fill="url(#kc)"/><circle cx="32" cy="23" r="4.2" fill="#FF5A4A" stroke="#fff" stroke-width="1"/><path transform="translate(31 19.6) rotate(-70) scale(0.55)" d="M0 0c3-3.6 8-3.8 10-1-3 3.2-7.8 3.6-10 1z" fill="#3FA34D"/><rect x="18" y="31" width="28" height="12" rx="2" fill="#FFF8E6"/><text x="32" y="38.8" font-family="Arial, sans-serif" font-size="4.6" font-weight="800" fill="#B5281A" text-anchor="middle">KETCHUP</text><path d="M21 18c-1.6 4-2 8-2 12v18" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".45"/></svg>`,
  schokolade: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="sw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8E6BD0"/><stop offset="1" stop-color="#5A3FA0"/></linearGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><g transform="rotate(-12 32 34)"><rect x="10" y="14" width="44" height="40" rx="3" fill="url(#sw)"/><rect x="10" y="14" width="44" height="40" rx="3" fill="none" stroke="#8A5A3A" stroke-width=".8"/><path d="M10 34h22l4 20H14c-2.2 0-4-1.8-4-4z" fill="#5E3A22"/><g fill="#7A4A2A" stroke="#4A2A16" stroke-width=".6"><rect x="13" y="37" width="7" height="6" rx="1"/><rect x="22" y="37" width="7" height="6" rx="1"/><rect x="13" y="45" width="7" height="6" rx="1"/><rect x="22" y="45" width="8" height="6" rx="1"/></g><path d="M32 34l4 20" stroke="#E8E0D6" stroke-width="1.2"/><rect x="30" y="19" width="21" height="10" rx="2" fill="#FFFFFF" opacity=".92"/><text x="40.5" y="25.8" font-family="Arial, sans-serif" font-size="4.4" font-weight="800" fill="#6A3FA8" text-anchor="middle">SCHOKO</text></g></svg>`,
  chips: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="ch" x1="0" x2="1"><stop offset="0" stop-color="#C9201C"/><stop offset=".5" stop-color="#F0453A"/><stop offset="1" stop-color="#B51A17"/></linearGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><path d="M14 10c6 2 30 2 36 0l-2 6c3 10 3 26 0 36l2 6c-6-2-30-2-36 0l2-6c-3-10-3-26 0-36z" fill="url(#ch)"/><path d="M14 10c6 2 30 2 36 0M14 58c6-2 30-2 36 0" stroke="#A81A17" stroke-width="1.4" fill="none"/><g><ellipse cx="32" cy="34" rx="12" ry="9" fill="#F7C64A" transform="rotate(-20 32 34)"/><ellipse cx="32" cy="34" rx="12" ry="9" fill="none" stroke="#E0A52A" stroke-width="1" transform="rotate(-20 32 34)"/><path d="M24 32c4-2 10-3 16 0" stroke="#FFE08A" stroke-width="1.6" stroke-linecap="round" fill="none"/><g fill="#D98A1E" opacity=".6"><circle cx="28" cy="36" r=".8"/><circle cx="35" cy="31" r=".7"/><circle cx="37" cy="37" r=".8"/></g></g><rect x="20" y="16" width="24" height="7" rx="2" fill="#FFE27A"/><text x="32" y="21.4" font-family="Arial, sans-serif" font-size="5.2" font-weight="800" fill="#B5201C" text-anchor="middle">CHIPS</text><path d="M18 20c-1.6 10-1.6 22 0 30" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".4"/></svg>`,
  cola: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="co" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5A2A16"/><stop offset="1" stop-color="#2A1208"/></linearGradient><linearGradient id="cn" x1="0" x2="1"><stop offset="0" stop-color="#B5201C"/><stop offset=".5" stop-color="#E8392F"/><stop offset="1" stop-color="#A81A17"/></linearGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><path d="M14 14h22l-3 40c-.2 2-1.8 3.5-3.8 3.5h-8.4c-2 0-3.6-1.5-3.8-3.5z" fill="#E9F2F8" opacity=".6" stroke="#C9D6E2" stroke-width="1"/><path d="M15.6 22h18.8l-2.4 31c-.1 1.4-1.3 2.5-2.7 2.5h-8.6c-1.4 0-2.6-1.1-2.7-2.5z" fill="url(#co)"/><g fill="#fff" opacity=".6"><circle cx="21" cy="40" r="1"/><circle cx="27" cy="34" r=".8"/><circle cx="24" cy="48" r="1"/><circle cx="29" cy="44" r=".7"/></g><rect x="19" y="14" width="5" height="10" rx="1" fill="#fff" opacity=".85"/><rect x="21" y="21" width="7" height="6" rx="1" fill="#DDEFFA" opacity=".85" transform="rotate(12 24 24)"/><path d="M28 6l-4 14" stroke="#E8392F" stroke-width="2.4" stroke-linecap="round"/><g transform="translate(36 22)"><rect x="0" y="4" width="18" height="30" rx="4" fill="url(#cn)"/><rect x="2" y="0" width="14" height="5" rx="2" fill="#C9D1D9"/><path d="M3 15c4 3 8-3 12 0" stroke="#fff" stroke-width="2" fill="none"/><path d="M3 22c4 3 8-3 12 0" stroke="#fff" stroke-width="1" fill="none" opacity=".7"/><path d="M3 8v22" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".4"/></g></svg>`,
  orangensaft: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="ct" x1="0" x2="1"><stop offset="0" stop-color="#FFA62B"/><stop offset=".5" stop-color="#FFC25C"/><stop offset="1" stop-color="#FFA62B"/></linearGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><path d="M18 16l6-8h16l6 8z" fill="#E07E12"/><rect x="36" y="4" width="5" height="5" rx="1" fill="#F2F2F2"/><path d="M18 16h28v38c0 2-1.5 3.5-3.5 3.5h-21C19.5 57.5 18 56 18 54z" fill="url(#ct)"/><path d="M18 16h28" stroke="#000" stroke-width="1" opacity=".15"/><circle cx="32" cy="29" r="8" fill="#F7931E"/><circle cx="32" cy="29" r="6.6" fill="#FFC266"/><g stroke="#F7A93E" stroke-width="1"><path d="M32 29l6.00 0.00"/><path d="M32 29l4.24 4.24"/><path d="M32 29l-0.00 6.00"/><path d="M32 29l-4.24 4.24"/><path d="M32 29l-6.00 -0.00"/><path d="M32 29l-4.24 -4.24"/><path d="M32 29l0.00 -6.00"/><path d="M32 29l4.24 -4.24"/></g><path transform="translate(36 20) rotate(-30) scale(0.9)" d="M0 0c3-3.6 8-3.8 10-1-3 3.2-7.8 3.6-10 1z" fill="#4FAE46"/><rect x="20" y="40" width="24" height="10" rx="2" fill="#fff" opacity=".92"/><text x="32" y="47.4" font-family="Arial, sans-serif" font-size="6" font-weight="800" fill="#E07E12" text-anchor="middle">O-SAFT</text><path d="M21 19v34" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".45"/></svg>`,
  wein: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="wb" x1="0" x2="1"><stop offset="0" stop-color="#3A0E14"/><stop offset=".5" stop-color="#6A1A26"/><stop offset="1" stop-color="#2A0A0E"/></linearGradient><linearGradient id="ww" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B5283A"/><stop offset="1" stop-color="#7A1424"/></linearGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><path d="M14 4h8v10c0 3 5 6 5 12v28c0 2-1.6 3.5-3.5 3.5h-11C10.6 57.5 9 56 9 54V26c0-6 5-9 5-12z" fill="url(#wb)"/><rect x="13.6" y="3" width="8.8" height="7" rx="1" fill="#8E1F2A"/><rect x="10" y="32" width="16" height="12" rx="1.5" fill="#F7EFE2"/><text x="18" y="40" font-family="Georgia, serif" font-size="5" font-weight="700" fill="#8E1F2A" text-anchor="middle">VIN</text><path d="M12 22v30" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".35"/><path d="M34 22h22c0 10-4 16-11 16s-11-6-11-16z" fill="#F2F6FA" opacity=".7" stroke="#C9D6E2" stroke-width="1"/><path d="M34.6 28h20.8c-.6 6-4 9.6-10.4 9.6S35.2 34 34.6 28z" fill="url(#ww)"/><path d="M45 38v14" stroke="#C9D6E2" stroke-width="2"/><ellipse cx="45" cy="54" rx="7" ry="2" fill="#DDE6EE"/><path d="M37 25c0 4 1 7 3 9" stroke="#fff" stroke-width="1.4" stroke-linecap="round" fill="none" opacity=".8"/></svg>`,
  eis: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2C272"/><stop offset="1" stop-color="#D99A44"/></linearGradient><radialGradient id="e1" cx="0.35" cy="0.3" r=".75"><stop offset="0" stop-color="#FFE9F0"/><stop offset="1" stop-color="#F7A3BE"/></radialGradient><radialGradient id="e2" cx="0.35" cy="0.3" r=".75"><stop offset="0" stop-color="#F2E4C8"/><stop offset="1" stop-color="#C98A52"/></radialGradient><radialGradient id="e3" cx="0.35" cy="0.3" r=".75"><stop offset="0" stop-color="#FFFDF2"/><stop offset="1" stop-color="#F2E5B8"/></radialGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><path d="M22 32l10 26 10-26z" fill="url(#cone)"/><path d="M24 36l14 4M23 40l11 12M26 34l12 14M34 34l-8 14M40 34l-12 16" stroke="#C98A3E" stroke-width="1" opacity=".7"/><circle cx="25" cy="27" r="9" fill="url(#e1)"/><circle cx="39" cy="27" r="9" fill="url(#e2)"/><circle cx="32" cy="17" r="9" fill="url(#e3)"/><path d="M28 12c2-1 4-1 6 0" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".6"/><circle cx="32" cy="8" r="3" fill="#D9182A"/><path d="M32 5c1-2 3-3 5-3" stroke="#3E7A2E" stroke-width="1.2" fill="none"/><ellipse cx="21" cy="23" rx="2.4" ry="1.4" fill="#fff" opacity="0.5" transform="rotate(-30 21 23)"/></svg>`,
  spuelmittel: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="sp" x1="0" x2="1"><stop offset="0" stop-color="#6CC67A"/><stop offset=".5" stop-color="#9BE08F"/><stop offset="1" stop-color="#3E9B3A"/></linearGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><rect x="24" y="4" width="8" height="5" rx="1.5" fill="#E8F7E8"/><path d="M26 9h4v4h-4z" fill="#C9E8C9"/><path d="M20 13h16c3 0 5 2.4 5 5.4V52c0 3-2.4 5.5-5.4 5.5H20.4C17.4 57.5 15 55 15 52V18.4c0-3 2-5.4 5-5.4z" fill="url(#sp)"/><rect x="18" y="30" width="20" height="13" rx="2" fill="#fff" opacity=".92"/><path transform="translate(23 38) rotate(-30) scale(0.9)" d="M0 0c3-3.6 8-3.8 10-1-3 3.2-7.8 3.6-10 1z" fill="#3E9B3A"/><circle cx="32" cy="36" r="3" fill="#F7D21E"/><path d="M19 17v34" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".45"/><g fill="#fff" stroke="#BFE3FF" stroke-width="1"><circle cx="49" cy="20" r="6" fill-opacity=".7"/><circle cx="52" cy="32" r="4" fill-opacity=".7"/><circle cx="46" cy="42" r="3" fill-opacity=".7"/></g><path d="M46 17c1-1.4 3-1.8 4.4-1" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/></svg>`,
  waschmittel: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="wm" x1="0" x2="1"><stop offset="0" stop-color="#2E7CC4"/><stop offset=".5" stop-color="#5FB0E8"/><stop offset="1" stop-color="#1F5FAF"/></linearGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><path d="M12 18h40v34c0 3-2.5 5.5-5.5 5.5h-29c-3 0-5.5-2.5-5.5-5.5z" fill="url(#wm)"/><path d="M12 18l4-8h32l4 8z" fill="#1F5FAF"/><rect x="26" y="10" width="12" height="4" rx="2" fill="#E9EEF3"/><circle cx="32" cy="37" r="11" fill="#fff"/><circle cx="32" cy="37" r="8.4" fill="#F7931E"/><circle cx="32" cy="37" r="5.6" fill="#FFD23F"/><path d="M15 22v30" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".4"/><g fill="#fff"><circle cx="46" cy="24" r="2.2" opacity=".8"/><circle cx="49" cy="29" r="1.4" opacity=".7"/></g></svg>`,
  zahnpasta: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="zp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#DDE6EE"/></linearGradient><linearGradient id="zb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5FB0E8"/><stop offset="1" stop-color="#2E7CC4"/></linearGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><g transform="rotate(-25 32 32)"><path d="M10 26h34l4 3v6l-4 3H10z" fill="url(#zp)"/><path d="M10 26h34" stroke="#fff" stroke-width="1" opacity=".6"/><rect x="48" y="28" width="6" height="8" rx="1.5" fill="#2E7CC4"/><path d="M6 25h4v14H6z" fill="#D9E1EA"/><path d="M14 30h24" stroke="#C9301F" stroke-width="3" stroke-linecap="round"/><path d="M14 34h18" stroke="#2E7CC4" stroke-width="2" stroke-linecap="round"/></g><g transform="rotate(30 38 44)"><rect x="12" y="44" width="40" height="5" rx="2.5" fill="url(#zb)"/><rect x="40" y="38" width="12" height="7" rx="1.5" fill="#fff" stroke="#C9D6E2" stroke-width=".8"/><g stroke="#5FB0E8" stroke-width="1.4"><path d="M42.0 38v6"/><path d="M44.2 38v6"/><path d="M46.4 38v6"/><path d="M48.6 38v6"/><path d="M50.8 38v6"/></g><path d="M42 36c2-2 6-2 8 0" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M42 36c2-2 6-2 8 0" stroke="#E8392F" stroke-width="1.4" stroke-linecap="round" opacity=".8"/></g></svg>`,
  duschgel: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="dg" x1="0" x2="1"><stop offset="0" stop-color="#3FC1C1"/><stop offset=".5" stop-color="#7EDBD6"/><stop offset="1" stop-color="#1F9A9A"/></linearGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><path d="M22 4h12l2 6H20z" fill="#1F8A8A"/><rect x="19" y="9" width="18" height="5" rx="2" fill="#2EA6A6"/><path d="M20 14h16c4 0 7 3 7 7v31c0 3-2.5 5.5-5.5 5.5h-19C15.5 57.5 13 55 13 52V21c0-4 3-7 7-7z" fill="url(#dg)"/><rect x="16" y="28" width="24" height="16" rx="3" fill="#fff" opacity=".9"/><text x="28" y="38.4" font-family="Arial, sans-serif" font-size="5" font-weight="800" fill="#1F8A8A" text-anchor="middle">DUSCHE</text><path d="M17 18v32" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".45"/><g fill="#fff" stroke="#BFEDEA" stroke-width="1"><circle cx="49" cy="22" r="5" fill-opacity=".7"/><circle cx="52" cy="33" r="3.4" fill-opacity=".7"/><circle cx="47" cy="42" r="2.4" fill-opacity=".7"/></g></svg>`,
  muellbeutel: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="mu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A5868"/><stop offset="1" stop-color="#232D38"/></linearGradient></defs><ellipse cx="32" cy="58.5" rx="24" ry="3" fill="#000" opacity=".1"/><path d="M14 26c0-6 4-10 8-11 2-4 6-6 10-6s8 2 10 6c4 1 8 5 8 11l2 22c.4 5-3.6 9-8.6 9H20.6c-5 0-9-4-8.6-9z" fill="url(#mu)"/><path d="M26 11c2-4 10-4 12 0l-2 4c-2-2-6-2-8 0z" fill="#1F2A36"/><path d="M27 8c1-3 4-4 5-2 1-2 4-1 5 2" stroke="#1F2A36" stroke-width="2.4" stroke-linecap="round" fill="none"/><path d="M20 28c-1 6-1 14 0 22M30 22c-1 10-1 20 0 32M42 24c1 9 1 18 0 28" stroke="#5A6878" stroke-width="1.2" fill="none" opacity=".6"/><path d="M18 26c4-3 8-4 12-3" stroke="#8E9BAA" stroke-width="2" stroke-linecap="round" fill="none" opacity=".7"/></svg>`,
};
const CUSTOM_IMAGE_KEYS = {
  apfel: "aepfel", aepfel: "aepfel", "rote aepfel": "aepfel", "gruene aepfel": "aepfel", boskop: "aepfel", elstar: "aepfel", "pink lady": "aepfel", braeburn: "aepfel", gala: "aepfel", jonagold: "aepfel", "bio aepfel": "aepfel",
  banane: "bananen", bananen: "bananen", "bio bananen": "bananen",
  zitrone: "zitronen", zitronen: "zitronen", limette: "zitronen", limetten: "zitronen", "bio zitronen": "zitronen",
  kartoffel: "kartoffeln", kartoffeln: "kartoffeln", "festkochende kartoffeln": "kartoffeln", "mehligkochende kartoffeln": "kartoffeln", fruehkartoffeln: "kartoffeln", drillinge: "kartoffeln", speisekartoffeln: "kartoffeln",
  zwiebel: "zwiebeln", zwiebeln: "zwiebeln", "rote zwiebeln": "zwiebeln", gemuesezwiebel: "zwiebeln", gemuesezwiebeln: "zwiebeln", schalotten: "zwiebeln",
  gurke: "gurke", gurken: "gurke", salatgurke: "gurke", minigurken: "gurke", snackgurken: "gurke",
  paprika: "paprika", paprikaschoten: "paprika", spitzpaprika: "paprika", "paprika rot": "paprika", "paprika gruen": "paprika", "paprika gelb": "paprika", "paprika mix": "paprika",
  erdbeere: "erdbeeren", erdbeeren: "erdbeeren",
  brokkoli: "brokkoli", broccoli: "brokkoli",
  champignons: "champignons", champignon: "champignons", pilze: "champignons", "braune champignons": "champignons",
  butter: "butter", suessrahmbutter: "butter", kraeuterbutter: "butter", salzbutter: "butter", markenbutter: "butter", "irische butter": "butter",
  sahne: "sahne", schlagsahne: "sahne", kochsahne: "sahne", kaffeesahne: "sahne", spruehsahne: "sahne",
  haehnchen: "haehnchen", haehnchenbrust: "haehnchen", haehnchenschenkel: "haehnchen", haehnchenkeulen: "haehnchen", haehnchenfilet: "haehnchen", huhn: "haehnchen", huehnchen: "haehnchen", "chicken wings": "haehnchen",
  hackfleisch: "hackfleisch", hack: "hackfleisch", rinderhack: "hackfleisch", "gemischtes hack": "hackfleisch", "hackfleisch gemischt": "hackfleisch", rinderhackfleisch: "hackfleisch", schweinehack: "hackfleisch",
  lachs: "lachs", lachsfilet: "lachs", raeucherlachs: "lachs", fisch: "lachs", fischfilet: "lachs", seelachs: "lachs", kabeljau: "lachs",
  reis: "reis", basmatireis: "reis", basmati: "reis", jasminreis: "reis", langkornreis: "reis", risottoreis: "reis",
  mehl: "mehl", weizenmehl: "mehl", dinkelmehl: "mehl", "mehl 405": "mehl", roggenmehl: "mehl", vollkornmehl: "mehl",
  zucker: "zucker", wuerfelzucker: "zucker", rohrzucker: "zucker", "brauner zucker": "zucker", puderzucker: "zucker",
  kaffee: "kaffee", kaffeebohnen: "kaffee", kaffeepulver: "kaffee", espresso: "kaffee", filterkaffee: "kaffee", kaffeepads: "kaffee", kaffeekapseln: "kaffee", cappuccino: "kaffee",
  tee: "tee", "schwarzer tee": "tee", "gruener tee": "tee", kraeutertee: "tee", fruechtetee: "tee", pfefferminztee: "tee", kamillentee: "tee", teebeutel: "tee",
  honig: "honig", bluetenhonig: "honig", waldhonig: "honig", akazienhonig: "honig",
  muesli: "muesli", cornflakes: "muesli", haferflocken: "muesli", granola: "muesli", knuspermuesli: "muesli", schokomuesli: "muesli",
  toast: "toast", toastbrot: "toast", sandwichtoast: "toast", vollkorntoast: "toast", buttertoast: "toast",
  broetchen: "broetchen", semmel: "broetchen", semmeln: "broetchen", aufbackbroetchen: "broetchen", kaiserbroetchen: "broetchen", schrippen: "broetchen", weckle: "broetchen", vollkornbroetchen: "broetchen",
  oel: "oel", olivenoel: "oel", rapsoel: "oel", sonnenblumenoel: "oel", speiseoel: "oel", bratoel: "oel",
  ketchup: "ketchup", tomatenketchup: "ketchup", "curry ketchup": "ketchup", curryketchup: "ketchup",
  schokolade: "schokolade", schoko: "schokolade", vollmilchschokolade: "schokolade", zartbitterschokolade: "schokolade", "tafel schokolade": "schokolade", milka: "schokolade", "ritter sport": "schokolade",
  chips: "chips", kartoffelchips: "chips", paprikachips: "chips", crunchips: "chips", pringles: "chips", tortillachips: "chips",
  cola: "cola", "cola zero": "cola", "coca cola": "cola", pepsi: "cola", limo: "cola", limonade: "cola", fanta: "cola", sprite: "cola", spezi: "cola", "mezzo mix": "cola",
  orangensaft: "orangensaft", "o saft": "orangensaft", saft: "orangensaft", apfelsaft: "orangensaft", multivitaminsaft: "orangensaft", direktsaft: "orangensaft", traubensaft: "orangensaft",
  wein: "wein", rotwein: "wein", weisswein: "wein", rose: "wein", rosewein: "wein",
  eis: "eis", eiscreme: "eis", speiseeis: "eis", vanilleeis: "eis", schokoeis: "eis", erdbeereis: "eis",
  spuelmittel: "spuelmittel", spueli: "spuelmittel", geschirrspuelmittel: "spuelmittel", pril: "spuelmittel",
  waschmittel: "waschmittel", waschpulver: "waschmittel", fluessigwaschmittel: "waschmittel", colorwaschmittel: "waschmittel", vollwaschmittel: "waschmittel", feinwaschmittel: "waschmittel", weichspueler: "waschmittel",
  zahnpasta: "zahnpasta", zahncreme: "zahnpasta", zahnbuerste: "zahnpasta", zahnbuersten: "zahnpasta", zahnseide: "zahnpasta",
  duschgel: "duschgel", duschbad: "duschgel", shampoo: "duschgel", spuelung: "duschgel", haarshampoo: "duschgel",
  muellbeutel: "muellbeutel", muellsaecke: "muellbeutel", muelltueten: "muellbeutel", "gelbe saecke": "muellbeutel", biomuellbeutel: "muellbeutel",
  knoedelteig: "knoedelteig", "knoedel teig": "knoedelteig", klossteig: "knoedelteig", "kloss teig": "knoedelteig", kartoffelknoedelteig: "knoedelteig", kartoffelteig: "knoedelteig", knoedel: "knoedelteig", kloesse: "knoedelteig", kartoffelknoedel: "knoedelteig", semmelknoedel: "knoedelteig", "knoedelteig halb und halb": "knoedelteig", "kloesse halb und halb": "knoedelteig",
  naturjoghurt: "naturjoghurt", naturjogurt: "naturjoghurt", "joghurt natur": "naturjoghurt", "jogurt natur": "naturjoghurt", joghurt: "naturjoghurt", jogurt: "naturjoghurt", "griechischer joghurt": "naturjoghurt", "bio naturjoghurt": "naturjoghurt", "naturjoghurt 3 5": "naturjoghurt", "naturjoghurt mild": "naturjoghurt", vollmilchjoghurt: "naturjoghurt",
  obst: "obst", "frisches obst": "obst", obstkorb: "obst", "obst gemischt": "obst", obstmix: "obst", "gemischtes obst": "obst", saisonobst: "obst", "bio obst": "obst",
  "mini laugis": "laugis", minilaugis: "laugis", laugis: "laugis", laugi: "laugis", "mini laugi": "laugis", "mini laugenstangen": "laugis", "mini laugenstange": "laugis", laugenstangen: "laugis", laugenstange: "laugis", laugenzopf: "laugis", laugenzoepfe: "laugis", "mini laugenzoepfe": "laugis", "mini laugenzopf": "laugis", laugengebaeck: "laugis", "mini laugengebaeck": "laugis", laugensticks: "laugis", brezelstangen: "laugis", "mini brezelstangen": "laugis",
  klopapier: "klopapier", toilettenpapier: "klopapier", "wc papier": "klopapier", klorolle: "klopapier", klorollen: "klopapier", toilettenrollen: "klopapier",
  kuechenrolle: "kuechenrolle", kuechenrollen: "kuechenrolle", kuechenpapier: "kuechenrolle", kuechentuecher: "kuechenrolle", haushaltsrolle: "kuechenrolle", zewa: "kuechenrolle", papiertuecher: "kuechenrolle",
  bier: "bier", pils: "bier", pilsner: "bier", weizen: "bier", weizenbier: "bier", weissbier: "bier", helles: "bier", radler: "bier", export: "bier", "alkoholfreies bier": "bier", bierkasten: "bier", "kasten bier": "bier", "kiste bier": "bier",
  brot: "brot", vollkornbrot: "brot", mischbrot: "brot", weissbrot: "brot", brotlaib: "brot", sauerteigbrot: "brot", roggenbrot: "brot", dinkelbrot: "brot", graubrot: "brot", bauernbrot: "brot", krustenbrot: "brot", landbrot: "brot",
  kaese: "kaese", gouda: "kaese", emmentaler: "kaese", edamer: "kaese", bergkaese: "kaese", scheibenkaese: "kaese", "kaese am stueck": "kaese", reibekaese: "kaese", "geriebener kaese": "kaese", butterkaese: "kaese", tilsiter: "kaese", leerdammer: "kaese", cheddar: "kaese", appenzeller: "kaese", "kaese gerieben": "kaese", kaesescheiben: "kaese",
  tomate: "tomaten", tomaten: "tomaten", cherrytomaten: "tomaten", rispentomaten: "tomaten", cocktailtomaten: "tomaten", strauchtomaten: "tomaten", romatomaten: "tomaten", "bio tomaten": "tomaten",
  bratwurst: "bratwurst", bratwuerste: "bratwurst", bratwuerstchen: "bratwurst", rostbratwurst: "bratwurst", rostbratwuerste: "bratwurst", nuernberger: "bratwurst", thueringer: "bratwurst", grillwurst: "bratwurst", grillwuerstchen: "bratwurst", rostbratwuerstchen: "bratwurst",
  frischkaese: "frischkaese", philadelphia: "frischkaese", kraeuterfrischkaese: "frischkaese", doppelrahmfrischkaese: "frischkaese", "frischkaese natur": "frischkaese", brunch: "frischkaese",
  nudeln: "nudeln", pasta: "nudeln", spaghetti: "nudeln", penne: "nudeln", fusilli: "nudeln", farfalle: "nudeln", tagliatelle: "nudeln", makkaroni: "nudeln", maccheroni: "nudeln", spirelli: "nudeln", bandnudeln: "nudeln", rigatoni: "nudeln", linguine: "nudeln", vollkornnudeln: "nudeln", eiernudeln: "nudeln",
  salat: "salat", kopfsalat: "salat", eisbergsalat: "salat", blattsalat: "salat", roemersalat: "salat", salatkopf: "salat", "lollo rosso": "salat", "lollo bionda": "salat", "bunter salat": "salat", salatherzen: "salat",
  pizza: "pizza", tiefkuehlpizza: "pizza", "pizza salami": "pizza", "pizza margherita": "pizza", "pizza funghi": "pizza", "pizza tonno": "pizza", steinofenpizza: "pizza", ofenpizza: "pizza",
  mozzarella: "mozzarella", "mozzarella kugel": "mozzarella", bueffelmozzarella: "mozzarella", "mini mozzarella": "mozzarella", "mozzarella perlen": "mozzarella", mozarella: "mozzarella",
  wurst: "wurst", wuerstchen: "wurst", wiener: "wurst", wienerle: "wurst", "wiener wuerstchen": "wurst", fleischwurst: "wurst",
  lyoner: "wurst", wurstaufschnitt: "wurst", aufschnitt: "wurst", "wurst aufschnitt": "wurst", fleischkaese: "wurst",
  tomatenmark: "tomatenmark", "tomatenmark tube": "tomatenmark", "tomatenmark dreifach konzentriert": "tomatenmark",
  "tomatenmark 3 fach": "tomatenmark", tomatenpueree: "tomatenmark", tomatenkonzentrat: "tomatenmark",
  moehre: "moehren", moehren: "moehren", karotte: "moehren", karotten: "moehren", mohrrueben: "moehren", mohrruebe: "moehren",
  rueebli: "moehren", "bio moehren": "moehren", "bio karotten": "moehren", bundmoehren: "moehren", "moehren bund": "moehren",
  wasser: "wasser", mineralwasser: "wasser", sprudel: "wasser", sprudelwasser: "wasser", "stilles wasser": "wasser",
  "wasser still": "wasser", "wasser medium": "wasser", "wasser spritzig": "wasser", tafelwasser: "wasser", trinkwasser: "wasser",
  milch: "milch", vollmilch: "milch", frischmilch: "milch", "h milch": "milch", "fettarme milch": "milch", "laktosefreie milch": "milch",
  "bio milch": "milch", weidemilch: "milch",
  eier: "eier", ei: "eier", "bio eier": "eier", bioeier: "eier", freilandeier: "eier", "freiland eier": "eier",
  "eier m": "eier", "eier l": "eier", "braune eier": "eier", "weisse eier": "eier", "eier 10er": "eier", "eier 6er": "eier",
  knoblauch: "knoblauch", knoblauchzehen: "knoblauch", knoblauchzehe: "knoblauch", knofi: "knoblauch", "frischer knoblauch": "knoblauch",
};
function customImage(name) {
  const key = CUSTOM_IMAGE_KEYS[foldKey(name)];
  return key ? "data:image/svg+xml;charset=utf-8," + encodeURIComponent(CUSTOM_SVG[key]) : "";
}

function iconHtml(name, useImages) {
  const custom = customImage(name); // eigene Bilder immer (Emoji- und Bilder-Modus)
  if (custom) return `<img loading="lazy" alt="" class="custom-img" src="${custom}">`;
  const slug = slugify(name);
  if (useImages && slug && !failedImages.has(slug)) {
    return `<img loading="lazy" alt="" data-slug="${slug}" src="https://web.getbring.com/assets/images/items/${slug}.png">`;
  }
  return fallbackIcon(name);
}

function storeLogo(store, cls = "slogo") {
  if (!store) return `<span class="${cls} semoji">🛒</span>`;
  if (store.domain) {
    return `<img class="${cls}" alt="" data-letter="${esc((store.name || "?").trim()[0].toUpperCase())}" data-hue="${hueFor(store.name || "")}" data-cls="${cls}"
      src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(store.domain)}&sz=128">`;
  }
  return `<span class="${cls} semoji">${esc(store.emoji || "🏪")}</span>`;
}

const ICONS = {
  cart: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M17 18a2 2 0 0 1 2 2 2 2 0 0 1-2 2 2 2 0 0 1-2-2c0-1.11.89-2 2-2M1 2h3.27l.94 2H20a1 1 0 0 1 1 1c0 .17-.05.34-.12.5l-3.58 6.47c-.34.61-1 1.03-1.75 1.03H8.1l-.9 1.63-.03.12a.25.25 0 0 0 .25.25H19v2H7a2 2 0 0 1-2-2c0-.35.09-.68.24-.96l1.36-2.45L3 4H1V2m6 16a2 2 0 0 1 2 2 2 2 0 0 1-2 2 2 2 0 0 1-2-2c0-1.11.89-2 2-2Z"/></svg>`,
  refresh: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M17.65 6.35A7.958 7.958 0 0 0 12 4a8 8 0 0 0-8 8 8 8 0 0 0 8 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18a6 6 0 0 1-6-6 6 6 0 0 1 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35Z"/></svg>`,
  plus: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2Z"/></svg>`,
  check: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17Z"/></svg>`,
  chevron: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M7.41 8.58 12 13.17l4.59-4.59L18 10l-6 6-6-6 1.41-1.42Z"/></svg>`,
  gear: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 15.5A3.5 3.5 0 0 1 8.5 12 3.5 3.5 0 0 1 12 8.5a3.5 3.5 0 0 1 3.5 3.5 3.5 3.5 0 0 1-3.5 3.5m7.43-2.53c.04-.32.07-.64.07-.97 0-.33-.03-.66-.07-1l2.11-1.63c.19-.15.24-.42.12-.64l-2-3.46c-.12-.22-.39-.31-.61-.22l-2.49 1c-.52-.39-1.06-.73-1.69-.98l-.37-2.65A.506.506 0 0 0 14 2h-4c-.25 0-.46.18-.5.42l-.37 2.65c-.63.25-1.17.59-1.69.98l-2.49-1c-.22-.09-.49 0-.61.22l-2 3.46c-.13.22-.07.49.12.64L4.57 11c-.04.34-.07.67-.07 1 0 .33.03.65.07.97l-2.11 1.66c-.19.15-.25.42-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1.01c.52.4 1.06.74 1.69.99l.37 2.65c.04.24.25.42.5.42h4c.25 0 .46-.18.5-.42l.37-2.65c.63-.26 1.17-.59 1.69-.99l2.49 1.01c.22.08.49 0 .61-.22l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.66Z"/></svg>`,
  close: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41Z"/></svg>`,
  camera: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M4 4h3l2-2h6l2 2h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2m8 3a5 5 0 0 0-5 5 5 5 0 0 0 5 5 5 5 0 0 0 5-5 5 5 0 0 0-5-5m0 2a3 3 0 0 1 3 3 3 3 0 0 1-3 3 3 3 0 0 1-3-3 3 3 0 0 1 3-3Z"/></svg>`,
  note: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6m2 16H8v-2h8v2m0-4H8v-2h8v2m-3-5V3.5L18.5 9H13Z"/></svg>`,
  party: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="var(--acc)" opacity=".12"/><path d="M20 33l8 8 16-17" fill="none" stroke="var(--acc)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

const STYLE = `
:host { --acc: ${ACCENTS.bring[0]}; --acc2: ${ACCENTS.bring[1]}; }
ha-card { position: relative; overflow: hidden; border-radius: var(--ha-card-border-radius, 20px); }
.wrap { padding: 18px 18px 16px; }
header { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; }
.badge { width: 44px; height: 44px; border-radius: 14px; display: grid; place-items: center; color: #fff;
  background: linear-gradient(135deg, var(--acc), var(--acc2)); box-shadow: 0 6px 16px -6px var(--acc); flex: none; }
.badge svg { width: 24px; height: 24px; }
.titles { flex: 1; min-width: 0; }
.title { font-size: 1.25rem; font-weight: 700; letter-spacing: -0.01em; color: var(--primary-text-color);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.titles .sub { font-size: 0.85rem; color: var(--secondary-text-color); margin-top: 1px; }
.titles .sub b { color: var(--acc); font-weight: 600; }
.icon-btn { border: 0; background: transparent; color: var(--secondary-text-color); width: 38px; height: 38px;
  border-radius: 12px; display: grid; place-items: center; cursor: pointer; transition: background .2s, color .2s; }
.icon-btn:hover { background: var(--secondary-background-color); color: var(--primary-text-color); }
.icon-btn svg { width: 22px; height: 22px; }
.icon-btn.spin svg { animation: spin .8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

form.add { display: flex; gap: 8px; align-items: center; background: var(--secondary-background-color);
  border-radius: 16px; padding: 5px 5px 5px 14px; border: 1.5px solid transparent; transition: border-color .2s, box-shadow .2s; }
form.add:focus-within { border-color: var(--acc); box-shadow: 0 0 0 4px color-mix(in srgb, var(--acc) 15%, transparent); }
form.add input { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; font: inherit; font-size: 0.98rem;
  color: var(--primary-text-color); padding: 8px 0; }
form.add input::placeholder { color: var(--secondary-text-color); opacity: .8; }
.add-btn { border: 0; width: 38px; height: 38px; border-radius: 12px; color: #fff; cursor: pointer; display: grid; place-items: center;
  background: linear-gradient(135deg, var(--acc), var(--acc2)); transition: transform .15s, opacity .2s; flex: none; }
.add-btn:active { transform: scale(.92); }
.add-btn svg { width: 22px; height: 22px; }
.suggest { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.suggest:empty { display: none; }
.chip { border: 0; cursor: pointer; font: inherit; font-size: .82rem; padding: 5px 11px; border-radius: 999px;
  background: color-mix(in srgb, var(--acc) 12%, transparent); color: var(--acc); font-weight: 600; }
.chip:hover { background: color-mix(in srgb, var(--acc) 20%, transparent); }

.items { margin-top: 14px; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(var(--tile, 92px), 1fr)); gap: 10px; }
.tile { position: relative; border: 0; cursor: pointer; font: inherit; color: #fff; text-align: center;
  aspect-ratio: 1 / 1; border-radius: 18px; padding: 8px 6px; display: flex; flex-direction: column; align-items: center;
  justify-content: center; gap: 3px; background: linear-gradient(150deg, var(--acc), var(--acc2));
  box-shadow: 0 6px 14px -8px var(--acc); transition: transform .18s ease, box-shadow .18s ease, opacity .3s;
  -webkit-tap-highlight-color: transparent; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
.tile.new, .row.new { animation: pop .28s ease both; }
.tile:hover { transform: translateY(-2px); box-shadow: 0 10px 20px -10px var(--acc); }
.tile:active { transform: scale(.95); }
@keyframes pop { from { transform: scale(.85); opacity: 0; } to { transform: none; opacity: 1; } }
.ico { width: 46px; height: 46px; display: grid; place-items: center; flex: none; }
.ico img { width: 46px; height: 46px; object-fit: contain; filter: drop-shadow(0 2px 3px rgba(0,0,0,.18)); }
.emoji { font-size: 30px; line-height: 1; filter: drop-shadow(0 2px 3px rgba(0,0,0,.15)); }
.letter { width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; font-weight: 700; font-size: 1.1rem;
  background: rgba(255,255,255,.22); color: #fff; }
.name { font-size: .84rem; font-weight: 600; line-height: 1.15; max-width: 100%; overflow: hidden; text-overflow: ellipsis;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow-wrap: anywhere; hyphens: auto; }
.spec { font-size: .72rem; opacity: .85; max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.tile.done { pointer-events: none; animation: done .45s ease forwards; }
.tile .tick { position: absolute; inset: 0; display: grid; place-items: center; border-radius: inherit;
  background: rgba(0,0,0,.25); opacity: 0; transition: opacity .15s; }
.tile .tick svg { width: 40px; height: 40px; color: #fff; }
.tile.done .tick { opacity: 1; }
@keyframes done { 0% { transform: scale(1); } 40% { transform: scale(1.06); } 100% { transform: scale(.6); opacity: 0; } }

.list { display: flex; flex-direction: column; gap: 6px; }
.row { display: flex; align-items: center; gap: 12px; border: 0; cursor: pointer; font: inherit; text-align: left; width: 100%;
  padding: 8px 12px 8px 8px; border-radius: 14px; background: var(--secondary-background-color); color: var(--primary-text-color);
  transition: transform .15s, opacity .3s; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
.row:active { transform: scale(.98); }
.row .ico { width: 40px; height: 40px; border-radius: 12px; background: linear-gradient(150deg, var(--acc), var(--acc2)); }
.row .ico img { width: 32px; height: 32px; }
.row .emoji { font-size: 22px; }
.row .letter { width: 40px; height: 40px; font-size: 1rem; background: transparent; }
.row .txt { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.row .name { font-size: .95rem; -webkit-line-clamp: 1; }
.row .spec { color: var(--secondary-text-color); opacity: 1; font-size: .8rem; }
.row .circle { width: 24px; height: 24px; border-radius: 50%; border: 2px solid var(--divider-color); flex: none; display: grid;
  place-items: center; color: transparent; transition: all .2s; }
.row .circle svg { width: 16px; height: 16px; }
.row.done { animation: rowdone .45s ease forwards; pointer-events: none; }
.row.done .circle { background: var(--acc); border-color: var(--acc); color: #fff; }
@keyframes rowdone { 60% { opacity: 1; } 100% { opacity: 0; transform: translateX(30px); } }

.empty { text-align: center; padding: 18px 8px 8px; color: var(--secondary-text-color); }
.empty svg { width: 64px; height: 64px; }
.empty .big { font-size: 1.05rem; font-weight: 700; color: var(--primary-text-color); margin-top: 6px; }
.error { margin-top: 12px; padding: 10px 12px; border-radius: 12px; font-size: .85rem;
  background: color-mix(in srgb, var(--error-color, #db4437) 12%, transparent); color: var(--error-color, #db4437); }

.recent-wrap { margin-top: 16px; border-top: 1px solid var(--divider-color); padding-top: 10px; }
.recent-toggle { display: flex; align-items: center; gap: 8px; width: 100%; border: 0; background: transparent; cursor: pointer;
  font: inherit; color: var(--secondary-text-color); font-size: .85rem; font-weight: 600; padding: 4px 2px; letter-spacing: .02em; text-transform: uppercase; }
.recent-toggle .cnt { background: var(--secondary-background-color); border-radius: 999px; padding: 1px 8px; font-size: .75rem; }
.recent-toggle svg { width: 20px; height: 20px; margin-left: auto; transition: transform .25s; }
.recent-wrap.open .recent-toggle svg { transform: rotate(180deg); }
.recent { display: none; margin-top: 10px; }
.recent-wrap.open .recent { display: grid; }
.recent .tile { background: var(--secondary-background-color); color: var(--primary-text-color); box-shadow: none; --tile: 76px; }
.recent .tile .ico { width: 34px; height: 34px; }
.recent .tile .ico img { width: 34px; height: 34px; filter: grayscale(.35); opacity: .85; }
.recent .tile .emoji { font-size: 22px; }
.recent .tile .letter { width: 30px; height: 30px; background: hsl(var(--h) 55% 55% / .9); font-size: .9rem; }
.recent .tile .name { font-size: .76rem; font-weight: 500; }
.recent .tile .spec { display: none; }
.recent.grid { grid-template-columns: repeat(auto-fill, minmax(76px, 1fr)); gap: 8px; }
.recent .tile:hover { box-shadow: inset 0 0 0 2px var(--acc); }
.recent .tile.readd { animation: done .4s ease forwards; }

.sheet { position: absolute; inset: 0; display: flex; align-items: flex-end; justify-content: center; z-index: 5;
  background: rgba(0,0,0,.35); backdrop-filter: blur(3px); -webkit-backdrop-filter: blur(3px); animation: fade .2s ease; }
.sheet[hidden] { display: none; }
@keyframes fade { from { opacity: 0; } }
.panel { width: 100%; background: var(--ha-card-background, var(--card-background-color, #fff)); border-radius: 20px 20px 0 0;
  padding: 18px; box-shadow: 0 -10px 30px rgba(0,0,0,.2); animation: up .25s ease; }
@keyframes up { from { transform: translateY(40px); opacity: 0; } }
.panel h3 { margin: 0 0 12px; font-size: 1.05rem; color: var(--primary-text-color); }
.panel label { display: block; font-size: .78rem; color: var(--secondary-text-color); margin: 8px 0 4px; font-weight: 600; }
.panel input { width: 100%; box-sizing: border-box; border: 1.5px solid var(--divider-color); border-radius: 12px; padding: 10px 12px;
  font: inherit; background: var(--secondary-background-color); color: var(--primary-text-color); outline: 0; }
.panel input:focus { border-color: var(--acc); }
.actions { display: flex; gap: 8px; margin-top: 16px; }
.actions button { border: 0; border-radius: 12px; padding: 10px 14px; font: inherit; font-weight: 600; cursor: pointer; }
.btn-del { background: color-mix(in srgb, var(--error-color, #db4437) 14%, transparent); color: var(--error-color, #db4437); }
.btn-cancel { margin-left: auto; background: var(--secondary-background-color); color: var(--primary-text-color); }
.btn-save { background: linear-gradient(135deg, var(--acc), var(--acc2)); color: #fff; }

.tabs { display: flex; gap: 8px; overflow-x: auto; margin: 14px -18px 0; padding: 2px 18px 4px; scrollbar-width: none; }
.tabs::-webkit-scrollbar { display: none; }
.tabs[hidden] { display: none; }
.tab { flex: none; display: inline-flex; align-items: center; gap: 7px; border: 0; cursor: pointer; font: inherit;
  font-size: .88rem; font-weight: 600; padding: 7px 12px 7px 8px; border-radius: 999px; white-space: nowrap;
  background: var(--secondary-background-color); color: var(--primary-text-color); transition: background .2s, color .2s, box-shadow .2s; }
.tab .n { font-size: .74rem; padding: 1px 7px; border-radius: 999px; background: color-mix(in srgb, var(--primary-text-color) 10%, transparent); }
.tab.active { background: linear-gradient(135deg, var(--acc), var(--acc2)); color: #fff; box-shadow: 0 6px 14px -8px var(--acc); }
.tab.active .n { background: rgba(255,255,255,.25); }
.tab.icon-tab { position: relative; padding: 5px; width: 46px; height: 40px; justify-content: center; border-radius: 14px; overflow: visible; }
.tab.icon-tab .slogo { width: 28px; height: 28px; border-radius: 8px; font-size: 18px; }
.tab.icon-tab .n { position: absolute; top: -5px; right: -5px; min-width: 18px; height: 18px; box-sizing: border-box; padding: 0 5px;
  display: grid; place-items: center; font-size: .68rem; line-height: 1; background: var(--acc); color: #fff;
  border: 2px solid var(--ha-card-background, var(--card-background-color, #fff)); }
.tab.icon-tab.active { background: color-mix(in srgb, var(--acc) 14%, transparent); box-shadow: inset 0 0 0 2px var(--acc); }
.tab.icon-tab.active .n { background: var(--acc2); }
.tabs { padding-top: 7px; }
.tab.cart-tab .cart-ico { width: 28px; height: 28px; display: grid; place-items: center; color: var(--acc); }
.tab.cart-tab .cart-ico svg { width: 24px; height: 24px; }
.tab.cart-tab.active { background: linear-gradient(135deg, var(--acc), var(--acc2)); box-shadow: 0 6px 14px -8px var(--acc); }
.tab.cart-tab.active .cart-ico { color: #fff; }
.tab.cart-tab.active .n { background: #fff; color: var(--acc); }
.tab.name-tab { position: relative; height: 40px; padding: 0 14px; border-radius: 14px; gap: 6px; overflow: visible;
  background: linear-gradient(135deg, hsl(var(--h) 75% 55% / .16), hsl(calc(var(--h) + 25) 75% 55% / .10));
  box-shadow: inset 0 0 0 1px hsl(var(--h) 60% 50% / .25); color: color-mix(in srgb, hsl(var(--h) 65% 42%) 60%, var(--primary-text-color)); }
.tab.name-tab .nt-name { font-weight: 800; font-size: .86rem; letter-spacing: .01em; }
.tab.name-tab .nt-emoji { font-size: 18px; line-height: 1; }
.tab.name-tab .n { position: absolute; top: -5px; right: -5px; min-width: 18px; height: 18px; box-sizing: border-box; padding: 0 5px;
  display: grid; place-items: center; font-size: .68rem; line-height: 1; background: var(--acc); color: #fff;
  border: 2px solid var(--ha-card-background, var(--card-background-color, #fff)); }
.tab.name-tab.active { background: linear-gradient(135deg, hsl(var(--h) 70% 50%), hsl(calc(var(--h) + 25) 70% 45%)); color: #fff;
  box-shadow: 0 6px 14px -8px hsl(var(--h) 70% 45%); }
.tab.name-tab.active .n { background: #fff; color: hsl(var(--h) 60% 40%); }
.slogo { width: 22px; height: 22px; border-radius: 7px; background: #fff; object-fit: contain; flex: none;
  box-shadow: 0 0 0 1px rgba(0,0,0,.06); display: inline-grid; place-items: center; font-size: 15px; line-height: 1; }
.slogo.semoji { background: transparent; box-shadow: none; }
.slogo.sletter { background: hsl(var(--h) 60% 45%); color: #fff; font-weight: 700; font-size: 12px; box-shadow: none; }
.section { font-size: .78rem; font-weight: 700; letter-spacing: .03em; text-transform: uppercase; color: var(--secondary-text-color);
  margin: 4px 2px 8px; display: flex; align-items: center; gap: 8px; }
.section + .grid, .section + .list { margin-bottom: 14px; }
.section .slogo { width: 18px; height: 18px; border-radius: 5px; font-size: 13px; }
.hint { margin-top: 10px; font-size: .8rem; color: var(--secondary-text-color); text-align: center; }
.tile .badge-store { position: absolute; top: 6px; right: 6px; width: 20px; height: 20px; border-radius: 6px; background: #fff;
  display: grid; place-items: center; overflow: hidden; box-shadow: 0 2px 6px rgba(0,0,0,.2); font-size: 13px; }
.tile .badge-store img, .tile .badge-store .slogo { width: 16px; height: 16px; box-shadow: none; border-radius: 4px; }
.row .badge-store { width: 22px; height: 22px; display: grid; place-items: center; flex: none; }
.row .badge-store .slogo { width: 20px; height: 20px; }
.store-pick { display: flex; flex-wrap: wrap; gap: 6px; }
.store-pick button { display: inline-flex; align-items: center; gap: 6px; border: 1.5px solid var(--divider-color); cursor: pointer;
  font: inherit; font-size: .84rem; padding: 5px 10px 5px 6px; border-radius: 999px; background: transparent; color: var(--primary-text-color); }
.store-pick button.sel { border-color: var(--acc); background: color-mix(in srgb, var(--acc) 12%, transparent); color: var(--acc); font-weight: 600; }
.store-pick .slogo { width: 20px; height: 20px; }
.store-empty { font-size: .8rem; color: var(--secondary-text-color); }
/* Abgehakt: grau, durchgestrichen, am Ende – antippen macht es rückgängig */
.tile.checked { background: var(--secondary-background-color); color: var(--secondary-text-color); box-shadow: none; }
.tile.checked:hover { box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--acc) 45%, transparent); transform: none; }
.tile.checked .ico { filter: grayscale(1); opacity: .45; }
.tile.checked .name, .tile.checked .spec { text-decoration: line-through; text-decoration-thickness: 2px; opacity: .75; }
.tile.checked .badge-store { filter: grayscale(1); opacity: .6; }
.tile.checked .tick { opacity: 1; background: transparent; inset: auto; top: 6px; left: 6px; width: 20px; height: 20px;
  border-radius: 50%; background: color-mix(in srgb, var(--secondary-text-color) 55%, transparent); }
.tile.checked .tick svg { width: 14px; height: 14px; }
.tile.checking { animation: none; transform: scale(.94); filter: grayscale(1); opacity: .6; transition: all .25s ease; }
.tile.checking .tick { opacity: 1; }
.tile.unchecking, .row.unchecking { opacity: .3; transform: scale(.96); transition: all .18s ease; }
.row.checked { background: transparent; box-shadow: inset 0 0 0 1px var(--divider-color); color: var(--secondary-text-color); }
.row.checked .ico { filter: grayscale(1); opacity: .45; }
.row.checked .name, .row.checked .spec { text-decoration: line-through; text-decoration-thickness: 2px; }
.row.checked .circle { background: var(--secondary-text-color); border-color: var(--secondary-text-color); color: #fff; opacity: .6; }
.row.checking .circle { background: var(--acc); border-color: var(--acc); color: #fff; }
.row.checking { opacity: .6; transition: opacity .25s; }
.empty.small { padding: 4px 8px 14px; }
.empty.small svg { width: 44px; height: 44px; }
/* Einstellungen */
.settings { position: fixed; inset: 0; z-index: 20; display: flex; align-items: center; justify-content: center; padding: 16px;
  background: rgba(0,0,0,.45); backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px); animation: fade .2s ease; }
.settings[hidden] { display: none; }
.sp { width: 100%; max-width: 560px; max-height: calc(100vh - 32px); display: flex; flex-direction: column; overflow: hidden;
  background: var(--ha-card-background, var(--card-background-color, #fff)); border-radius: 24px; box-shadow: 0 20px 60px rgba(0,0,0,.35);
  animation: up .25s ease; color: var(--primary-text-color); }
.sp-head { display: flex; align-items: center; padding: 14px 12px 10px 20px; border-bottom: 1px solid var(--divider-color); }
.sp-title { display: flex; align-items: center; gap: 10px; font-size: 1.15rem; font-weight: 700; flex: 1; }
.sp-title svg { width: 24px; height: 24px; color: var(--acc); }
.sp-body { overflow-y: auto; padding: 6px 20px 16px; }
.sp-body section { padding: 14px 0; border-bottom: 1px solid var(--divider-color); }
.sp-body section:last-child { border-bottom: 0; }
.sp-body h4 { margin: 0 0 6px; font-size: 1rem; display: flex; align-items: center; gap: 8px; }
.pill { margin-left: auto; font-size: .75rem; font-weight: 600; padding: 2px 9px; border-radius: 999px;
  background: color-mix(in srgb, var(--acc) 14%, transparent); color: var(--acc); }
.sp-hint { margin: 0 0 10px; font-size: .82rem; color: var(--secondary-text-color); }
.sp-label { display: block; font-size: .78rem; color: var(--secondary-text-color); margin: 10px 0 4px; font-weight: 600; }
.sp-input { width: 100%; box-sizing: border-box; border: 1.5px solid var(--divider-color); border-radius: 12px; padding: 10px 12px;
  font: inherit; background: var(--secondary-background-color); color: var(--primary-text-color); outline: 0; }
.sp-input:focus { border-color: var(--acc); }
.sp-num { max-width: 140px; }
.sc-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; margin-top: 10px; }
.sc { position: relative; display: flex; align-items: center; gap: 8px; border: 1.5px solid var(--divider-color); background: transparent;
  border-radius: 14px; padding: 8px 10px; cursor: pointer; font: inherit; font-size: .85rem; color: var(--primary-text-color); text-align: left;
  transition: border-color .15s, background .15s; }
.sc[hidden] { display: none; }
.sc span:not(.slogo) { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sc .slogo { width: 24px; height: 24px; }
.sc i { width: 18px; height: 18px; border-radius: 50%; border: 1.5px solid var(--divider-color); display: grid; place-items: center;
  color: transparent; flex: none; }
.sc i svg { width: 13px; height: 13px; }
.sc.on { border-color: var(--acc); background: color-mix(in srgb, var(--acc) 10%, transparent); font-weight: 600; }
.sc.on i { background: var(--acc); border-color: var(--acc); color: #fff; }
.sp-btn { margin-top: 12px; border: 0; border-radius: 12px; padding: 10px 14px; font: inherit; font-weight: 600; cursor: pointer;
  background: color-mix(in srgb, var(--acc) 14%, transparent); color: var(--acc); }
.sp-btn:disabled { opacity: .6; cursor: default; }
.lists { display: flex; flex-direction: column; gap: 6px; margin-top: 4px; }
.li { display: flex; align-items: center; gap: 10px; border: 1.5px solid var(--divider-color); background: transparent; border-radius: 12px;
  padding: 10px 12px; font: inherit; color: var(--primary-text-color); cursor: pointer; text-align: left; }
.li-dot { width: 18px; height: 18px; border-radius: 50%; border: 2px solid var(--divider-color); box-sizing: border-box; flex: none; }
.li.on { border-color: var(--acc); background: color-mix(in srgb, var(--acc) 10%, transparent); font-weight: 600; }
.li.on .li-dot { border: 5px solid var(--acc); }
.sp-foot { display: flex; align-items: center; gap: 8px; padding: 12px 20px; border-top: 1px solid var(--divider-color); }
.sp-foot .btn-cancel { margin-left: auto; }
.sp-foot button { border: 0; border-radius: 12px; padding: 10px 16px; font: inherit; font-weight: 600; cursor: pointer; }
.sp-foot button:disabled { opacity: .6; }
.sp-msg { font-size: .82rem; color: var(--secondary-text-color); }
.sp-loading { padding: 30px 0; text-align: center; color: var(--secondary-text-color); }
/* Geschäft-Auswahl beim Hinzufügen */
.picker { position: fixed; inset: 0; z-index: 20; display: flex; align-items: center; justify-content: center; padding: 16px;
  background: rgba(0,0,0,.45); backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px); animation: fade .2s ease; }
.picker[hidden] { display: none; }
.pk { width: 100%; max-width: 420px; max-height: calc(100vh - 32px); overflow-y: auto; box-sizing: border-box; padding: 20px;
  background: var(--ha-card-background, var(--card-background-color, #fff)); border-radius: 24px; box-shadow: 0 20px 60px rgba(0,0,0,.35);
  animation: up .25s ease; color: var(--primary-text-color); text-align: center; }
.pk-q { font-size: .85rem; font-weight: 600; color: var(--secondary-text-color); text-transform: uppercase; letter-spacing: .04em; }
.pk-item { display: flex; align-items: center; justify-content: center; gap: 10px; margin: 8px 0 18px; font-size: 1.3rem; font-weight: 700; }
.pk-ico .emoji { font-size: 30px; }
.pk-ico .letter { width: 34px; height: 34px; background: hsl(var(--h) 55% 55%); }
.pk-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap: 10px; }
.pk-opt { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 14px 8px; border-radius: 18px; cursor: pointer;
  border: 1.5px solid var(--divider-color); background: var(--secondary-background-color); font: inherit; color: var(--primary-text-color);
  transition: transform .15s, border-color .15s, box-shadow .15s; }
.pk-opt:hover { border-color: var(--acc); box-shadow: 0 6px 16px -10px var(--acc); }
.pk-opt:active { transform: scale(.95); }
.pk-logo { width: 44px; height: 44px; display: grid; place-items: center; }
.pk-logo .slogo { width: 44px; height: 44px; border-radius: 12px; font-size: 28px; }
.pk-logo .slogo.sletter { font-size: 20px; }
.pk-logo .cart-ico { width: 44px; height: 44px; border-radius: 12px; display: grid; place-items: center; color: #fff;
  background: linear-gradient(135deg, var(--acc), var(--acc2)); }
.pk-logo .cart-ico svg { width: 26px; height: 26px; }
.pk-name { font-size: .88rem; font-weight: 600; line-height: 1.2; overflow-wrap: anywhere; }
.pk-cancel { margin-top: 16px; border: 0; background: transparent; color: var(--secondary-text-color); font: inherit; font-weight: 600;
  cursor: pointer; padding: 8px 16px; border-radius: 12px; }
.pk-cancel:hover { background: var(--secondary-background-color); }
/* Einklappbare Bereiche in den Einstellungen */
.acc-sub.kb-state, .kb-state { color: #2a9d2a !important; display: inline-flex; align-items: center; gap: 7px; color: #2a9d2a; font-weight: 700; }
.lamp { display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: #2EB82E; flex: none;
  box-shadow: 0 0 0 3px rgba(46,184,46,.22), 0 0 8px rgba(46,184,46,.8); animation: kb-glow 2.4s ease-in-out infinite; }
@keyframes kb-glow { 50% { box-shadow: 0 0 0 5px rgba(46,184,46,.12), 0 0 12px rgba(46,184,46,.9); } }
@media (prefers-reduced-motion: reduce) { .lamp { animation: none; } }
.acc { border-bottom: 1px solid var(--divider-color); }
.acc:last-child { border-bottom: 0; }
.acc > summary { color: var(--primary-text-color); list-style: none; display: flex; align-items: center; gap: 10px; padding: 14px 2px; cursor: pointer; user-select: none; }
.acc > summary::-webkit-details-marker { display: none; }
.acc-ico { width: 30px; height: 30px; border-radius: 9px; display: grid; place-items: center; font-size: 18px; flex: none;
  background: color-mix(in srgb, var(--acc) 12%, transparent); }
.acc-ico .slogo { width: 22px; height: 22px; }
.acc-t { font-weight: 700; font-size: 1rem; }
.acc-sub { margin-left: auto; font-size: .8rem; color: var(--secondary-text-color); max-width: 45%; overflow: hidden;
  text-overflow: ellipsis; white-space: nowrap; }
.acc > summary .pill { margin-left: auto; }
.acc-chev { width: 22px; height: 22px; color: var(--secondary-text-color); flex: none; transition: transform .25s; }
.acc-chev svg { width: 22px; height: 22px; }
.acc[open] > summary .acc-chev { transform: rotate(180deg); }
.acc-body { padding: 0 2px 16px; animation: fade .2s ease; }
.acc.sub { border: 1.5px solid var(--divider-color); border-radius: 16px; padding: 0 12px; }
.acc.sub[open] { border-color: color-mix(in srgb, var(--acc) 45%, var(--divider-color)); }
.acc.sub > summary { padding: 10px 0; }
.acc-body h5 { margin: 16px 0 2px; font-size: .9rem; }
.acc-body h5:first-child { margin-top: 2px; }
.act-badge { font-size: .7rem; font-weight: 700; padding: 2px 8px; border-radius: 999px; background: var(--acc); color: #fff; margin-left: 4px; }
.act-badge[hidden] { display: none; }
.acc.sub + .acc.sub { margin-top: 8px; }
.li { flex-wrap: wrap; }
.li-id { width: 100%; padding-left: 28px; margin-top: -4px; font-size: .72rem; color: var(--secondary-text-color); font-weight: 400; }
.sp-btn + .sp-btn { margin-left: 6px; }
.sp-btn.ghost { background: transparent; color: var(--secondary-text-color); box-shadow: inset 0 0 0 1.5px var(--divider-color); }
.sp-row { display: flex; gap: 8px; align-items: center; }
.sp-row .sp-btn { margin-top: 0; flex: none; }
.sy-list { display: flex; flex-direction: column; gap: 6px; }
.sy { display: flex; align-items: center; gap: 10px; border: 1.5px solid var(--divider-color); background: transparent; border-radius: 12px;
  padding: 10px 12px; font: inherit; color: var(--primary-text-color); cursor: pointer; text-align: left; }
.sy i { width: 20px; height: 20px; border-radius: 6px; border: 2px solid var(--divider-color); display: grid; place-items: center;
  color: transparent; flex: none; box-sizing: border-box; }
.sy i svg { width: 14px; height: 14px; }
.sy.on { border-color: var(--acc); background: color-mix(in srgb, var(--acc) 10%, transparent); }
.sy.on i { background: var(--acc); border-color: var(--acc); color: #fff; }
.sy-t { display: flex; flex-direction: column; min-width: 0; }
.sy-t small { font-size: .72rem; color: var(--secondary-text-color); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sync-tag { display: table; margin-top: 4px; font-size: .74rem; padding: 1px 8px; border-radius: 999px; vertical-align: 1px;
  background: color-mix(in srgb, var(--acc) 12%, transparent); color: var(--acc); font-weight: 600; max-width: 100%; box-sizing: border-box;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sync-tag.err { background: color-mix(in srgb, var(--error-color, #db4437) 14%, transparent); color: var(--error-color, #db4437); }

/* Listen: Hauptliste + Synchronisierung */
.sw-row { display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 16px; margin-bottom: 10px;
  background: var(--secondary-background-color); }
.sw-ico { font-size: 22px; }
.sw-t { flex: 1; display: flex; flex-direction: column; min-width: 0; }
.sw-t small { font-size: .78rem; color: var(--secondary-text-color); }
.switch { width: 50px; height: 30px; border-radius: 999px; border: 0; padding: 3px; cursor: pointer; flex: none;
  background: color-mix(in srgb, var(--secondary-text-color) 35%, transparent); transition: background .2s; }
.switch span { display: block; width: 24px; height: 24px; border-radius: 50%; background: #fff; box-shadow: 0 1px 4px rgba(0,0,0,.25);
  transition: transform .2s; }
.switch.on { background: var(--acc); }
.switch.on span { transform: translateX(20px); }
.legend { font-size: .76rem; }
.sync-off .only-sync { display: none; }
.lr { display: flex; align-items: center; gap: 8px; border: 1.5px solid var(--divider-color); border-radius: 12px; padding: 4px 6px 4px 4px;
  transition: border-color .15s, background .15s; }
.lr + .lr { margin-top: 6px; }
.lr-main { flex: 1; min-width: 0; display: flex; align-items: center; gap: 10px; border: 0; background: transparent; cursor: pointer;
  font: inherit; color: var(--primary-text-color); text-align: left; padding: 6px 6px; }
.lr-t { display: flex; flex-direction: column; min-width: 0; }
.lr-t b { font-weight: 600; }
.lr-t small { font-size: .72rem; color: var(--secondary-text-color); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lr-badge { display: none; font-size: .7rem; font-weight: 700; padding: 2px 8px; border-radius: 999px; background: var(--acc); color: #fff; flex: none; }
.lr.main { border-color: var(--acc); background: color-mix(in srgb, var(--acc) 10%, transparent); }
.lr.main .li-dot { border: 5px solid var(--acc); }
.lr.main .lr-badge { display: inline-block; }
.lr-sync { display: inline-flex; align-items: center; gap: 5px; border: 1.5px solid var(--divider-color); background: transparent; cursor: pointer;
  border-radius: 10px; padding: 5px 8px; font: inherit; font-size: .85rem; color: var(--secondary-text-color); flex: none; }
.lr-sync i { width: 16px; height: 16px; border-radius: 5px; border: 2px solid var(--divider-color); display: grid; place-items: center;
  color: transparent; box-sizing: border-box; }
.lr-sync i svg { width: 12px; height: 12px; }
.lr.synced { border-color: color-mix(in srgb, var(--acc) 55%, var(--divider-color)); }
.lr.synced .lr-sync { border-color: var(--acc); color: var(--acc); background: color-mix(in srgb, var(--acc) 10%, transparent); }
.lr.synced .lr-sync i { background: var(--acc); border-color: var(--acc); color: #fff; }
.sync-off .lr-sync, .lr.main .lr-sync { display: none; }
.grp-badges { display: inline-flex; gap: 4px; }
.sync-badge { font-size: .7rem; font-weight: 700; padding: 2px 8px; border-radius: 999px;
  background: color-mix(in srgb, var(--acc) 14%, transparent); color: var(--acc); }
.btn-row { display: flex; flex-wrap: wrap; gap: 6px; }
.btn-row .sp-btn { margin-left: 0; }
/* Bereiche in der Liste */
.cat-head { margin: 14px 2px 8px; gap: 8px; text-transform: none; letter-spacing: 0; font-size: .92rem; color: var(--primary-text-color); }
.items > .cat-head:first-child { margin-top: 2px; }
.cat-ico { font-size: 18px; line-height: 1; }
.cat-n { font-size: .72rem; font-weight: 700; padding: 1px 8px; border-radius: 999px;
  background: color-mix(in srgb, var(--acc) 12%, transparent); color: var(--acc); }
.done-head { color: var(--secondary-text-color); }
.done-head .cat-n { background: var(--secondary-background-color); color: var(--secondary-text-color); }
/* Bearbeiten als Dialog (passt auch bei kurzen Karten) */
.sheet { position: fixed; inset: 0; z-index: 20; align-items: center; padding: 16px; }
.sheet .panel { max-width: 480px; border-radius: 24px; max-height: calc(100vh - 32px); overflow-y: auto; box-sizing: border-box; }
.cat-pick button { font-size: .8rem; }
/* Einstellungen: Bereiche */
.sw-row.mini { padding: 8px 12px; margin-bottom: 8px; }
.cr-list { display: flex; flex-direction: column; gap: 4px; }
.cr { display: flex; align-items: center; gap: 8px; padding: 6px 6px 6px 10px; border-radius: 12px;
  border: 1.5px solid var(--divider-color); background: var(--ha-card-background, var(--card-background-color, #fff)); }
.cr.off { opacity: .5; }
.cr.off .cr-name { text-decoration: line-through; }
.cr-n { width: 18px; font-size: .75rem; color: var(--secondary-text-color); text-align: right; flex: none; }
.cr-ico { font-size: 18px; flex: none; }
.cr-name { flex: 1; min-width: 0; font-size: .88rem; font-weight: 600; line-height: 1.2; overflow-wrap: anywhere; }
.cr-btn { width: 30px; height: 32px; border-radius: 10px; border: 0; cursor: pointer; font: inherit; font-size: .85rem; flex: none;
  background: var(--secondary-background-color); color: var(--primary-text-color); }
.cr-btn:disabled { opacity: .25; cursor: default; }
.cr-btn.eye { background: transparent; font-size: 1rem; }
/* Bearbeiten: Zahnrad, Foto, Notiz */
.ed-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px; }
.ed-head h3 { margin: 0; }
#ed-gear.on { color: var(--acc); background: color-mix(in srgb, var(--acc) 12%, transparent); }
.ed-tools { display: flex; gap: 8px; margin-top: 14px; flex-wrap: wrap; }
.tool-btn { display: inline-flex; align-items: center; gap: 8px; border: 1.5px solid var(--divider-color); background: transparent;
  border-radius: 12px; padding: 9px 12px; font: inherit; font-size: .9rem; font-weight: 600; color: var(--primary-text-color); cursor: pointer; }
.tool-btn[hidden] { display: none; }
.tool-btn svg { width: 20px; height: 20px; color: var(--acc); }
.tool-btn.on { border-color: var(--acc); background: color-mix(in srgb, var(--acc) 10%, transparent); }
.i-dot { width: 20px; height: 20px; border-radius: 50%; display: grid; place-items: center; background: #2f80ed; color: #fff;
  font-weight: 800; font-size: .8rem; font-family: Georgia, serif; }
.ed-photo { position: relative; margin-top: 12px; border-radius: 16px; overflow: hidden; background: var(--secondary-background-color);
  min-height: 80px; }
.ed-photo[hidden] { display: none; }
.ed-photo img { display: block; width: 100%; max-height: 260px; object-fit: cover; cursor: zoom-in; }
.ed-photo.loading::after { content: "Foto wird geladen …"; position: absolute; inset: 0; display: grid; place-items: center;
  color: var(--secondary-text-color); font-size: .85rem; }
.ed-photo.zoom { position: fixed; inset: 0; z-index: 30; border-radius: 0; background: rgba(0,0,0,.92); margin: 0;
  display: grid; place-items: center; }
.ed-photo.zoom img { max-height: 100vh; height: 100%; object-fit: contain; cursor: zoom-out; }
.ph-del { position: absolute; top: 8px; right: 8px; width: 32px; height: 32px; border-radius: 50%; border: 0; cursor: pointer;
  background: rgba(0,0,0,.55); color: #fff; font-size: 15px; }
.ed-note[hidden] { display: none; }
.ed-note textarea { width: 100%; box-sizing: border-box; border: 1.5px solid var(--divider-color); border-radius: 12px; padding: 10px 12px;
  font: inherit; background: var(--secondary-background-color); color: var(--primary-text-color); outline: 0; resize: vertical; }
.ed-note textarea:focus { border-color: var(--acc); }
.ed-info { font-size: .74rem; color: var(--secondary-text-color); margin: 10px 2px 0; }
.ed-settings { margin-top: 14px; padding: 12px; border-radius: 16px; background: var(--secondary-background-color); }
.ed-settings[hidden] { display: none; }
.ed-set-title { display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: .9rem; color: var(--primary-text-color); }
.ed-set-title svg { width: 18px; height: 18px; color: var(--acc); }
.ed-settings label { margin-top: 12px; }
.ed-acc { margin-top: 12px; border-radius: 12px; background: var(--ha-card-background, var(--card-background-color, #fff)); padding: 0 10px; }
.ed-acc > summary { list-style: none; display: flex; align-items: center; gap: 8px; padding: 10px 0; cursor: pointer;
  font-size: .82rem; font-weight: 600; color: var(--secondary-text-color); }
.ed-acc > summary::-webkit-details-marker { display: none; }
.ed-cat-cur { margin-left: auto; color: var(--primary-text-color); font-weight: 600; }
.ed-acc[open] > summary .acc-chev { transform: rotate(180deg); }
.ed-acc .cat-pick { padding-bottom: 10px; }
/* kleine Symbole auf den Kacheln: Kamera oben links (blau), i oben rechts (gelb) – ohne Hintergrund */
.mb-cam, .mb-info { position: absolute; top: 6px; line-height: 1; pointer-events: none; z-index: 1; }
.mb-cam { left: 8px; color: #1E78FF; filter: drop-shadow(0 0 1px #fff) drop-shadow(0 0 1px #fff) drop-shadow(0 1px 2px rgba(0,0,0,.35)); }
.mb-cam svg { width: 20px; height: 20px; display: block; }
.mb-info { right: 9px; color: #FFD21F; font: 900 19px/1 Georgia, "Times New Roman", serif;
  text-shadow: 0 0 2px rgba(0,0,0,.55), 0 1px 2px rgba(0,0,0,.45); }
.tile.checked .mb-cam { left: 30px; }
.tile.has-store .mb-info { right: 32px; }
.tile.checked .mb-cam, .tile.checked .mb-info { opacity: .65; }
.mini-badges { display: inline-flex; align-items: center; gap: 6px; margin-right: 4px; }
.row .mb-cam, .row .mb-info { position: static; }
.row .mb-cam svg { width: 18px; height: 18px; }
.recent .mb-cam, .recent .mb-info { display: none; }
/* Geschäft-Knopf im Bearbeiten-Fenster */
#ed-store-btn .st-logo { display: inline-flex; }
#ed-store-btn .slogo { width: 20px; height: 20px; font-size: 15px; }
#ed-store-btn .st-chev { display: inline-flex; color: var(--secondary-text-color); transition: transform .2s; }
#ed-store-btn .st-chev svg { width: 18px; height: 18px; color: inherit; }
#ed-store-btn.open .st-chev { transform: rotate(180deg); }
.ed-store-pick { margin-top: 10px; padding: 12px; border-radius: 16px; background: var(--secondary-background-color); animation: fade .2s ease; }
.ed-store-pick[hidden] { display: none; }
.ed-sp-title { font-size: .78rem; font-weight: 700; color: var(--secondary-text-color); margin-bottom: 8px; }
/* Foto-Platzhalter */
.ph-empty { display: none; flex-direction: column; align-items: center; gap: 6px; padding: 18px 12px; }
.ed-photo.loading .ph-empty { display: flex; }
.ed-photo.loading img { display: none; }
.ed-photo.loading::after { content: none; }
.ph-art { width: 150px; height: auto; }
.ph-text { font-size: .85rem; color: var(--secondary-text-color); text-align: center; }
/* Unterfenster (Geschäft / Artikel-Einstellungen) */
.subdlg { position: fixed; inset: 0; z-index: 26; display: flex; align-items: center; justify-content: center; padding: 16px;
  background: rgba(0,0,0,.4); animation: fade .15s ease; }
.subdlg[hidden] { display: none; }
.sd { width: 100%; max-width: 420px; max-height: calc(100vh - 32px); overflow-y: auto; box-sizing: border-box; padding: 16px 18px 18px;
  background: var(--ha-card-background, var(--card-background-color, #fff)); border-radius: 24px; box-shadow: 0 20px 60px rgba(0,0,0,.35);
  animation: up .2s ease; color: var(--primary-text-color); }
.sd-head { display: flex; align-items: center; justify-content: space-between; }
.sd-title { display: inline-flex; align-items: center; gap: 8px; font-size: 1.1rem; font-weight: 700; }
.sd-title svg { width: 22px; height: 22px; color: var(--acc); }
.sd-q { margin: 4px 0 14px; font-size: .92rem; color: var(--secondary-text-color); }
.sd-q b { color: var(--primary-text-color); }
.store-grid .pk-opt.sel { border-color: var(--acc); background: color-mix(in srgb, var(--acc) 12%, transparent); }
.store-grid .pk-opt.sel .pk-name { color: var(--acc); }
.sd .ed-acc { background: var(--secondary-background-color); margin-top: 0; }
.sd-done { display: block; width: 100%; margin-top: 16px; border: 0; border-radius: 12px; padding: 12px; font: inherit; font-weight: 700;
  cursor: pointer; color: #fff; background: linear-gradient(135deg, var(--acc), var(--acc2)); }
#ed-store-btn.on { border-color: var(--acc); background: color-mix(in srgb, var(--acc) 10%, transparent); }
`;

class EinkaufslisteCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._items = [];
    this._loaded = false;
    this._pending = new Map(); // uid -> {status, ts}
    this._assignOverride = new Map(); // key -> {store, ts}
    this._localChecked = new Map(); // uid -> ts (abgehakt, bevor HA es bestätigt)
    this._catOverride = new Map(); // key -> {cat, ts}
    this._noteLocal = new Map(); // key -> {note, ts}
    this._photoLocal = new Map(); // key -> {has, ts}
    this._recentOpen = false;
    this._tab = "";
    this._unsub = null;
    this._seen = new Set();
    this._sig = "";
  }

  static getStubConfig(hass) {
    const ent = Object.keys(hass.states).find(
      (e) => e.startsWith("todo.") && hass.states[e].attributes.einkaufsliste
    );
    return { entity: ent || "", layout: "grid", accent: "bring", show_recent: true, show_tabs: true };
  }

  static getConfigForm() {
    return {
      schema: [
        { name: "entity", required: true, selector: { entity: { domain: "todo", integration: "einkaufsliste" } } },
        { name: "title", selector: { text: {} } },
        {
          type: "grid",
          name: "",
          schema: [
            {
              name: "layout",
              selector: { select: { mode: "dropdown", options: [
                { value: "grid", label: "Kacheln" }, { value: "list", label: "Liste" } ] } },
            },
            {
              name: "accent",
              selector: { select: { mode: "dropdown", options: [
                { value: "bring", label: "Bring-Rot" }, { value: "smaragd", label: "Smaragd" },
                { value: "ozean", label: "Ozean" }, { value: "violett", label: "Violett" },
                { value: "orange", label: "Orange" }, { value: "graphit", label: "Graphit" },
                { value: "theme", label: "Theme-Farbe" } ] } },
            },
            {
              name: "sort",
              selector: { select: { mode: "dropdown", options: [
                { value: "bring", label: "Wie in Bring" }, { value: "alpha", label: "Alphabetisch" } ] } },
            },
            { name: "recent_limit", selector: { number: { min: 0, max: 60, mode: "box" } } },
          ],
        },
        { name: "show_tabs", selector: { boolean: {} } },
        { name: "group_by_category", selector: { boolean: {} } },
        { name: "show_recent", selector: { boolean: {} } },
        { name: "show_icons", selector: { boolean: {} } },
      ],
      computeLabel: (s) =>
        ({
          entity: "Einkaufsliste",
          title: "Titel (optional)",
          layout: "Darstellung",
          accent: "Farbe",
          sort: "Sortierung",
          recent_limit: "Anzahl „Zuletzt gekauft“",
          show_tabs: "Reiter für Geschäfte anzeigen",
          group_by_category: "Nach Bereichen im Geschäft sortieren",
          show_recent: "„Zuletzt gekauft“ anzeigen",
          show_icons: "Bring-Bilder statt Emojis verwenden",
        })[s.name],
    };
  }

  setConfig(config) {
    if (!config || !config.entity) throw new Error("Bitte eine Einkaufsliste (todo-Entität) auswählen.");
    const old = this._config;
    this._config = {
      layout: "grid", accent: "bring", sort: "bring", show_recent: true, show_icons: false, show_tabs: true,
      group_by_category: true,
      recent_limit: 24, ...config,
    };
    if (old && old.entity !== this._config.entity) this._unsubscribe();
    this._build();
    this._subscribe();
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (first) this._subscribe();
    this._renderHeader();
    this._renderSub();
    this._renderItems();
  }

  connectedCallback() {
    // „Zuletzt gekauft“ ist beim Öffnen des Dashboards immer eingeklappt
    this._recentOpen = false;
    this._els?.recentWrap?.classList.remove("open");
    this._subscribe();
    clearInterval(this._dayTimer);
    this._dayTimer = setInterval(() => { this._sig = ""; this._renderItems(); }, 60000);
  }
  disconnectedCallback() { this._unsubscribe(); clearInterval(this._dayTimer); }

  getCardSize() { return 3 + Math.ceil(this._open().length / 4); }
  getGridOptions() { return { columns: 12, min_columns: 4, rows: "auto" }; }

  // ------------------------------------------------------------------ data
  async _subscribe() {
    if (!this._hass || !this._config || this._unsub || this._subscribing || !this.isConnected) return;
    this._subscribing = true;
    try {
      this._unsub = await this._hass.connection.subscribeMessage(
        (msg) => {
          this._items = msg.items || [];
          this._loaded = true;
          this._error = null;
          const now = Date.now();
          for (const [uid, p] of this._pending) {
            const it = this._items.find((i) => i.uid === uid);
            if (!it || it.status === p.status || now - p.ts > 8000) this._pending.delete(uid);
          }
          this._renderItems();
        },
        { type: "todo/item/subscribe", entity_id: this._config.entity }
      );
    } catch (e) {
      this._error = e && e.message ? e.message : "Liste konnte nicht geladen werden.";
      this._renderItems();
    }
    this._subscribing = false;
  }

  _unsubscribe() {
    if (this._unsub) {
      try { this._unsub(); } catch (_) {}
      this._unsub = null;
    }
  }

  get _attrs() {
    return this._hass?.states?.[this._config.entity]?.attributes || {};
  }

  get _stores() {
    return Array.isArray(this._attrs.stores) ? this._attrs.stores : [];
  }

  _storeById(id) {
    return id ? this._stores.find((s) => s.id === id) || null : null;
  }

  get _catSettings() {
    const cs = this._attrs.category_settings || {};
    const catalog = Array.isArray(cs.catalog) && cs.catalog.length ? cs.catalog : DEFAULT_CATEGORIES;
    return { catalog, order: cs.order || catalog.map((c) => c.id), stores: cs.stores || {} };
  }

  _catInfo(id) {
    return this._catSettings.catalog.find((c) => c.id === id) || { id, name: id, emoji: "🛒" };
  }

  /** Bereich eines Artikels: gespeicherte Korrektur, sonst automatisch erkannt. */
  _catOf(item) {
    const key = item.summary.trim().toLowerCase();
    const o = this._catOverride.get(key);
    const server = (this._attrs.categories || {})[key] || null;
    if (o) {
      if ((o.cat || null) === server || Date.now() - o.ts > 10000) this._catOverride.delete(key);
      else return o.cat || categoryFor(item.summary);
    }
    return server || categoryFor(item.summary);
  }

  _noteOf(item) {
    const key = item.summary.trim().toLowerCase();
    const server = (this._attrs.notes || {})[key] || "";
    const o = this._noteLocal.get(key);
    if (o) {
      if (o.note === server || Date.now() - o.ts > 15000) this._noteLocal.delete(key);
      else return o.note;
    }
    return server;
  }

  _hasPhoto(item) {
    const key = item.summary.trim().toLowerCase();
    const server = (this._attrs.photos || []).includes(key);
    const o = this._photoLocal.get(key);
    if (o) {
      if (o.has === server || Date.now() - o.ts > 30000) this._photoLocal.delete(key);
      else return o.has;
    }
    return server;
  }

  /** Reihenfolge und ausgeblendete Bereiche für den aktuellen Reiter. */
  _catLayout(storeId) {
    const cs = this._catSettings;
    const st = storeId ? cs.stores[storeId] : null;
    const order = (st && st.order && st.order.length ? st.order : cs.order).slice();
    for (const c of cs.catalog) if (!order.includes(c.id)) order.push(c.id);
    return { order, hidden: new Set((st && st.hidden) || []) };
  }

  _storeIdOf(item) {
    const key = item.summary.trim().toLowerCase();
    const now = Date.now();
    const o = this._assignOverride.get(key);
    const server = (this._attrs.assignments || {})[key] || null;
    if (o) {
      if ((o.store || null) === server || now - o.ts > 10000) this._assignOverride.delete(key);
      else return this._storeById(o.store) ? o.store : null;
    }
    return this._storeById(server) ? server : null;
  }

  _status(item) {
    const p = this._pending.get(item.uid);
    return p ? p.status : item.status;
  }

  _sorted(list) {
    if (this._config.sort === "alpha") return [...list].sort((a, b) => a.summary.localeCompare(b.summary, "de"));
    return list;
  }

  _open() { return this._sorted(this._items.filter((i) => this._status(i) === "needs_action")); }

  /** Heute abgehakte Artikel: bleiben durchgestrichen am Ende der Liste bis 0 Uhr. */
  _checkedTs(item) {
    if (this._status(item) !== "completed") return null;
    const server = this._attrs.checked || {};
    let ts = null;
    if (Object.prototype.hasOwnProperty.call(server, item.uid)) {
      ts = Number(server[item.uid]) * 1000;
      this._localChecked.delete(item.uid);
    } else if (this._localChecked.has(item.uid)) {
      ts = this._localChecked.get(item.uid);
      if (Date.now() - ts > 60000) { this._localChecked.delete(item.uid); ts = null; }
    }
    if (ts === null) return null;
    const midnight = new Date(); midnight.setHours(0, 0, 0, 0);
    return ts >= midnight.getTime() ? ts : null;
  }

  _checked() {
    return this._items
      .map((i) => [i, this._checkedTs(i)])
      .filter(([, ts]) => ts !== null)
      .sort((a, b) => a[1] - b[1])
      .map(([i]) => i);
  }

  _recent() { return this._items.filter((i) => this._status(i) === "completed" && this._checkedTs(i) === null); }

  async _call(service, data, domain = "todo") {
    try {
      await this._hass.callService(domain, service, { entity_id: this._config.entity, ...data });
    } catch (e) {
      this._error = e && e.message ? e.message : "Aktion fehlgeschlagen.";
      this._pending.clear();
      this._assignOverride.clear();
      this._renderItems();
    }
  }

  _assign(name, storeId) {
    const key = name.trim().toLowerCase();
    this._assignOverride.set(key, { store: storeId || null, ts: Date.now() });
    this._call("set_store", { item: name, store: storeId || "" }, "einkaufsliste");
  }

  _setStatus(uid, status) {
    this._pending.set(uid, { status, ts: Date.now() });
    this._call("update_item", { item: uid, status });
  }

  /** Wieder auf die Liste setzen – im Geschäfts-Reiter direkt diesem Geschäft zuordnen. */
  /**
   * Geschäft für einen neuen Artikel festlegen. Es gibt keine automatische Vorauswahl:
   * Sind auf der Startseite Geschäfts-Reiter eingeblendet, fragt ein Fenster nach dem Geschäft,
   * sonst landet der Artikel unter „Überall“.
   */
  _withStore(name, done, onCancel) {
    const tabs = this._visibleTabs || [];
    if (!tabs.length) { this._assignIfNeeded(name, ""); done(); return; }
    this._pickerDone = (sid) => { this._assignIfNeeded(name, sid); done(); };
    this._pickerCancel = onCancel || null;
    const p = this._els.picker;
    p.querySelector(".pk-item").innerHTML = `<span class="pk-ico">${fallbackIcon(name)}</span><span>${esc(name)}</span>`;
    p.querySelector(".pk-grid").innerHTML = [
      `<button type="button" class="pk-opt" data-store=""><span class="pk-logo"><span class="cart-ico">${ICONS.cart}</span></span><span class="pk-name">Überall</span></button>`,
      ...tabs.map((st) => `<button type="button" class="pk-opt" data-store="${esc(st.id)}" style="--h:${hueFor(st.name)}">
        <span class="pk-logo">${storeLogo(st)}</span><span class="pk-name">${esc(st.name)}</span></button>`),
    ].join("");
    p.hidden = false;
  }

  _closePicker(picked) {
    this._els.picker.hidden = true;
    const done = this._pickerDone, cancel = this._pickerCancel;
    this._pickerDone = this._pickerCancel = null;
    if (picked !== undefined) done && done(picked);
    else if (cancel) cancel();
  }

  _assignIfNeeded(name, storeId) {
    const key = name.trim().toLowerCase();
    const o = this._assignOverride.get(key);
    const current = o ? o.store || "" : (this._attrs.assignments || {})[key] || "";
    if ((storeId || "") !== current) this._assign(name, storeId || "");
  }

  _readd(uid, onCancel) {
    const item = this._items.find((i) => i.uid === uid);
    if (!item) return;
    this._withStore(item.summary, () => { this._setStatus(uid, "needs_action"); this._renderItems(); }, onCancel);
  }

  _add(text) {
    let name = text.trim();
    if (!name) return;
    let spec = "";
    const idx = name.indexOf(",");
    if (idx > 0) { spec = name.slice(idx + 1).trim(); name = name.slice(0, idx).trim(); }
    this._withStore(name, () => this._addNow(name, spec), () => { this._els.input.value = text; });
  }

  _addNow(name, spec) {
    const existing = this._items.find((i) => i.summary.toLowerCase() === name.toLowerCase());
    if (existing) {
      this._pending.set(existing.uid, { status: "needs_action", ts: Date.now() });
      const data = { item: existing.uid, status: "needs_action" };
      if (spec) data.description = spec;
      this._call("update_item", data);
      this._renderItems();
      return;
    }
    const data = { item: name };
    if (spec) data.description = spec;
    this._call("add_item", data);
  }

  // ------------------------------------------------------------------ render
  _build() {
    const [a1, a2] = ACCENTS[this._config.accent] || ACCENTS.bring;
    this._recentOpen = false;
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <ha-card lang="de" style="--acc:${a1};--acc2:${a2}">
        <div class="wrap">
          <header>
            <div class="badge">${ICONS.cart}</div>
            <div class="titles"><div class="title"></div><div class="sub"></div></div>
            <button class="icon-btn" id="refresh" title="Aktualisieren">${ICONS.refresh}</button>
            <button class="icon-btn" id="settings" title="Einstellungen">${ICONS.gear}</button>
          </header>
          <form class="add" autocomplete="off">
            <input id="input" enterkeyhint="done" placeholder="Was brauchst du? (z. B. Milch, 2 Liter)">
            <button class="add-btn" type="submit" title="Hinzufügen">${ICONS.plus}</button>
          </form>
          <div class="suggest"></div>
          <div class="tabs" hidden></div>
          <div class="items"></div>
          <div class="recent-wrap ${this._recentOpen ? "open" : ""}" hidden>
            <button class="recent-toggle" type="button">Zuletzt gekauft <span class="cnt"></span>${ICONS.chevron}</button>
            <div class="recent grid"></div>
          </div>
          <div class="err-slot"></div>
        </div>
        <div class="sheet" hidden>
          <div class="panel">
            <div class="ed-head"><h3>Artikel bearbeiten</h3>
              <button class="icon-btn" id="ed-gear" type="button" title="Artikel-Einstellungen">${ICONS.gear}</button></div>
            <label>Name</label><input id="ed-name">
            <label>Beschreibung (Menge, Marke …)</label><input id="ed-spec" placeholder="z. B. 2 Liter, Bio">
            <div class="ed-tools">
              <button type="button" class="tool-btn" id="ed-store-btn"><span class="st-logo"></span><span class="st-name">Geschäft</span></button>
              <button type="button" class="tool-btn" id="ed-photo-btn">${ICONS.camera}<span>Foto</span></button>
              <button type="button" class="tool-btn" id="ed-note-btn"><span class="i-dot">i</span><span>Notiz</span></button>
              <input type="file" accept="image/*" id="ed-file" hidden>
            </div>
            <div class="ed-photo" hidden>
              <div class="ph-empty">${PHOTO_PLACEHOLDER}<span class="ph-text">Foto wird geladen …</span></div>
              <img id="ed-img" alt="Foto">
              <button type="button" class="ph-del" title="Foto entfernen">✕</button>
            </div>
            <div class="ed-note" hidden>
              <label>Notiz</label>
              <textarea id="ed-note" rows="3" placeholder="z. B. die rote Packung, nicht die Light-Version"></textarea>
            </div>
            <div class="actions">
              <button class="btn-del" type="button">Löschen</button>
              <button class="btn-cancel" type="button">Abbrechen</button>
              <button class="btn-save" type="button">Speichern</button>
            </div>
          </div>
        </div>
        <div class="subdlg" id="dlg-store" hidden>
          <div class="sd">
            <div class="sd-head"><span class="sd-title">🏬 Geschäft</span>
              <button class="icon-btn sd-close" type="button" title="Schließen">${ICONS.close}</button></div>
            <div class="sd-q">Wo kaufst du <b class="sd-item"></b>?</div>
            <div class="pk-grid store-grid"></div>
          </div>
        </div>
        <div class="subdlg" id="dlg-set" hidden>
          <div class="sd">
            <div class="sd-head"><span class="sd-title">${ICONS.gear}<span>Artikel-Einstellungen</span></span>
              <button class="icon-btn sd-close" type="button" title="Schließen">${ICONS.close}</button></div>
            <div class="sd-q"><b class="sd-item"></b></div>
            <details class="ed-acc">
              <summary><span>Bereich im Geschäft</span><span class="ed-cat-cur"></span><span class="acc-chev">${ICONS.chevron}</span></summary>
              <div class="store-pick cat-pick"></div>
            </details>
            <button type="button" class="sd-done">Fertig</button>
          </div>
        </div>
        <div class="picker" hidden>
          <div class="pk">
            <div class="pk-q">Wo kaufst du das?</div>
            <div class="pk-item"></div>
            <div class="pk-grid"></div>
            <button type="button" class="pk-cancel">Abbrechen</button>
          </div>
        </div>
        <div class="settings" hidden>
          <div class="sp">
            <div class="sp-head"><div class="sp-title">${ICONS.gear}<span>Einstellungen</span></div>
              <button class="icon-btn" id="sp-close" title="Schließen">${ICONS.close}</button></div>
            <div class="sp-body"></div>
            <div class="sp-foot">
              <span class="sp-msg"></span>
              <button class="btn-cancel" type="button" id="sp-cancel">Abbrechen</button>
              <button class="btn-save" type="button" id="sp-save">Speichern</button>
            </div>
          </div>
        </div>
      </ha-card>`;
    const $ = (s) => this.shadowRoot.querySelector(s);
    this._els = {
      title: $(".title"), sub: $(".sub"), items: $(".items"), recentWrap: $(".recent-wrap"), recent: $(".recent"),
      cnt: $(".cnt"), input: $("#input"), suggest: $(".suggest"), err: $(".err-slot"), sheet: $(".sheet"),
      edName: $("#ed-name"), edSpec: $("#ed-spec"), catPick: $(".cat-pick"), refresh: $("#refresh"), tabs: $(".tabs"), pick: $(".store-grid"),
    };

    $("form.add").addEventListener("submit", (ev) => {
      ev.preventDefault();
      this._add(this._els.input.value);
      this._els.input.value = "";
      this._renderSuggest();
    });
    this._els.input.addEventListener("input", () => this._renderSuggest());
    this._els.suggest.addEventListener("click", (ev) => {
      const chip = ev.target.closest(".chip");
      if (!chip) return;
      this._readd(chip.dataset.uid);
      this._els.input.value = "";
      this._renderSuggest();
      this._renderItems();
    });
    this._els.refresh.addEventListener("click", async () => {
      this._els.refresh.classList.add("spin");
      try {
        await this._hass.callService("homeassistant", "update_entity", { entity_id: this._config.entity });
      } catch (_) {}
      setTimeout(() => this._els.refresh.classList.remove("spin"), 600);
    });
    $(".recent-toggle").addEventListener("click", () => {
      this._recentOpen = !this._recentOpen;
      this._els.recentWrap.classList.toggle("open", this._recentOpen);
    });
    this._els.tabs.addEventListener("click", (ev) => {
      const tab = ev.target.closest(".tab");
      if (!tab) return;
      this._tab = tab.dataset.tab || "";
      this._renderItems();
    });

    // Antippen = erledigt / wieder hinzufügen, langes Drücken = bearbeiten
    const onTap = (ev) => {
      const el = ev.target.closest("[data-uid]");
      if (!el) return;
      if (this._longPressed) { this._longPressed = false; return; }
      const uid = el.dataset.uid;
      if (el.closest(".recent")) {
        el.classList.add("readd");
        setTimeout(() => this._readd(uid, () => { this._sig = ""; this._renderItems(); }), 300);
      } else if (el.classList.contains("checked")) {
        // Rückgängig: wieder auf die Liste
        this._localChecked.delete(uid);
        el.classList.add("unchecking");
        setTimeout(() => { this._setStatus(uid, "needs_action"); this._renderItems(); }, 180);
      } else {
        this._localChecked.set(uid, Date.now());
        el.classList.add("checking");
        setTimeout(() => { this._setStatus(uid, "completed"); this._renderItems(); }, 260);
      }
    };
    const startPress = (ev) => {
      const el = ev.target.closest("[data-uid]");
      if (!el) return;
      clearTimeout(this._pressTimer);
      this._pressTimer = setTimeout(() => { this._markLongPress(); this._openEditor(el.dataset.uid); }, 550);
    };
    const endPress = () => clearTimeout(this._pressTimer);
    const logoFailed = (img) => {
      const tab = img.closest(".icon-tab[data-domain]");
      if (tab) {
        failedLogos.add(tab.dataset.domain);
        const n = tab.querySelector(".n")?.textContent || "";
        const emoji = tab.dataset.emoji;
        tab.classList.replace("icon-tab", "name-tab");
        tab.style.setProperty("--h", hueFor(tab.dataset.name));
        tab.innerHTML = (emoji && emoji !== "🛒" && emoji !== "🏪" ? `<span class="nt-emoji">${esc(emoji)}</span>` : "") +
          `<span class="nt-name">${esc(tab.dataset.name)}</span><span class="n">${esc(n)}</span>`;
        return true;
      }
      return false;
    };
    // Google liefert für unbekannte Seiten einen winzigen Platzhalter (Weltkugel) – dann lieber den Namen zeigen
    this._els.tabs.addEventListener("load", (ev) => {
      const img = ev.target;
      if (img.tagName === "IMG" && img.naturalWidth > 0 && img.naturalWidth < 32) logoFailed(img);
    }, true);
    const onImgError = (ev) => {
      const img = ev.target;
      if (img.tagName !== "IMG") return;
      if (logoFailed(img)) return;
      if (img.dataset.cls) {
        img.outerHTML = `<span class="${img.dataset.cls} sletter" style="--h:${img.dataset.hue}">${esc(img.dataset.letter)}</span>`;
        return;
      }
      failedImages.add(img.dataset.slug);
      const name = img.closest("[data-name]")?.dataset.name || "";
      img.outerHTML = fallbackIcon(name);
    };
    for (const container of [this._els.items, this._els.recent]) {
      container.addEventListener("click", onTap);
      container.addEventListener("pointerdown", startPress);
      container.addEventListener("pointerup", endPress);
      container.addEventListener("pointerleave", endPress);
      container.addEventListener("pointercancel", endPress);
      container.addEventListener("contextmenu", (ev) => {
        const el = ev.target.closest("[data-uid]");
        if (!el) return;
        ev.preventDefault();
        clearTimeout(this._pressTimer);
        this._markLongPress();
        if (this._els.sheet.hidden) this._openEditor(el.dataset.uid);
      });
    }
    for (const container of [this._els.items, this._els.recent, this._els.tabs, this._els.pick]) {
      container.addEventListener("error", onImgError, true);
    }

    // Editor
    const sheet = this._els.sheet;
    sheet.addEventListener("click", (ev) => { if (ev.target === sheet) this._closeEditor(); });
    $(".btn-cancel").addEventListener("click", () => this._closeEditor());
    $(".btn-del").addEventListener("click", () => {
      const uid = this._editUid;
      this._items = this._items.filter((i) => i.uid !== uid);
      this._call("remove_item", { item: [uid] });
      this._closeEditor();
      this._renderItems();
    });
    $(".btn-save").addEventListener("click", () => this._saveEditor());
    this._els.catPick.addEventListener("click", (ev) => {
      const b = ev.target.closest("button[data-cat]");
      if (!b) return;
      this._editCat = b.dataset.cat;
      for (const x of this._els.catPick.querySelectorAll("button")) x.classList.toggle("sel", x === b);
      this._updateEdCat();
    });
    this._els.pick.addEventListener("click", (ev) => {
      const b = ev.target.closest("button[data-store]");
      if (!b) return;
      this._editStore = b.dataset.store || "";
      for (const x of this._els.pick.querySelectorAll("button")) x.classList.toggle("sel", x === b);
      this._updateEdStore();
      this._els.dlgStore.hidden = true;
    });
    for (const inp of [this._els.edName, this._els.edSpec]) {
      inp.addEventListener("keydown", (ev) => { if (ev.key === "Enter") this._saveEditor(); if (ev.key === "Escape") this._closeEditor(); });
    }

    // Foto & Notiz im Bearbeiten-Fenster
    Object.assign(this._els, {
      edPhoto: $(".ed-photo"), edImg: $("#ed-img"), edFile: $("#ed-file"),
      edNoteWrap: $(".ed-note"), edNote: $("#ed-note"), edPhotoBtn: $("#ed-photo-btn"), edNoteBtn: $("#ed-note-btn"),
      edCatCur: $(".ed-cat-cur"), edAcc: $(".ed-acc"), edStoreBtn: $("#ed-store-btn"), dlgStore: $("#dlg-store"), dlgSet: $("#dlg-set"),
      phText: $(".ph-text"),
    });
    // Eigene Fenster für Geschäft und Artikel-Einstellungen
    const itemName = () => this._els.edName.value.trim() || "diesen Artikel";
    this._els.edStoreBtn.addEventListener("click", () => {
      this._els.dlgStore.querySelector(".sd-item").textContent = itemName();
      this._els.dlgStore.hidden = false;
    });
    $("#ed-gear").addEventListener("click", () => {
      this._els.dlgSet.querySelector(".sd-item").textContent = itemName();
      this._els.edAcc.open = false;
      this._els.dlgSet.hidden = false;
    });
    for (const dlg of [this._els.dlgStore, this._els.dlgSet]) {
      dlg.addEventListener("click", (ev) => {
        if (ev.target === dlg || ev.target.closest(".sd-close") || ev.target.closest(".sd-done")) dlg.hidden = true;
      });
      dlg.addEventListener("error", (ev) => {
        const img = ev.target;
        if (img.tagName === "IMG" && img.dataset.cls) {
          img.outerHTML = `<span class="${img.dataset.cls} sletter" style="--h:${img.dataset.hue}">${esc(img.dataset.letter)}</span>`;
        }
      }, true);
    }
    this._els.edPhotoBtn.addEventListener("click", () => this._els.edFile.click());
    this._els.edFile.addEventListener("change", async () => {
      const file = this._els.edFile.files && this._els.edFile.files[0];
      this._els.edFile.value = "";
      if (!file) return;
      this._els.edPhotoBtn.querySelector("span").textContent = "Wird geladen …";
      try {
        this._edPhoto = await resizeImage(file);
        this._edPhotoChange = "set";
        this._showEdPhoto(this._edPhoto);
      } catch (_) {
        this._edPhotoMsg("Foto konnte nicht geladen werden.");
      }
      this._updateEdTools();
    });
    $(".ph-del").addEventListener("click", () => {
      this._edPhoto = null;
      this._edPhotoChange = this._edHadPhoto ? "delete" : null;
      this._els.edPhoto.hidden = true;
      this._updateEdTools();
    });
    this._els.edImg.addEventListener("click", () => this._els.edPhoto.classList.toggle("zoom"));
    this._els.edNoteBtn.addEventListener("click", () => {
      this._els.edNoteWrap.hidden = false;
      this._els.edNote.focus();
      this._updateEdTools();
    });

    // Geschäft-Auswahl beim Hinzufügen
    this._els.picker = $(".picker");
    this._els.picker.addEventListener("click", (ev) => {
      const opt = ev.target.closest(".pk-opt");
      if (opt) return this._closePicker(opt.dataset.store || "");
      if (ev.target === this._els.picker || ev.target.closest(".pk-cancel")) this._closePicker();
    });
    this._els.picker.addEventListener("error", (ev) => {
      const img = ev.target;
      if (img.tagName === "IMG" && img.dataset.cls) {
        img.outerHTML = `<span class="${img.dataset.cls} sletter" style="--h:${img.dataset.hue}">${esc(img.dataset.letter)}</span>`;
      }
    }, true);

    // Einstellungen
    this._els.settings = $(".settings");
    this._els.spBody = $(".sp-body");
    this._els.spMsg = $(".sp-msg");
    this._els.spSave = $("#sp-save");
    $("#settings").addEventListener("click", () => this._openSettings());
    $("#sp-close").addEventListener("click", () => this._closeSettings());
    $("#sp-cancel").addEventListener("click", () => this._closeSettings());
    this._els.settings.addEventListener("click", (ev) => { if (ev.target === this._els.settings) this._closeSettings(); });
    this._els.spSave.addEventListener("click", () => this._saveSettings());
    this._els.spBody.addEventListener("click", (ev) => {
      const chip = ev.target.closest(".sc[data-store]");
      if (chip) {
        const id = chip.dataset.store;
        if (this._set.stores.has(id)) this._set.stores.delete(id); else this._set.stores.add(id);
        chip.classList.toggle("on", this._set.stores.has(id));
        this._els.spBody.querySelector(".sel-count").textContent = this._set.stores.size;
        return;
      }
      const cact = ev.target.closest("[data-cact]");
      if (cact) {
        if (!cact.disabled) this._catAction(cact.dataset.cact, cact.dataset.scope || "", cact.dataset.cat);
        return;
      }
      const act = ev.target.closest("[data-act]");
      if (act) {
        const id = act.dataset.id;
        if (act.dataset.act === "main") {
          this._set.main = id;
        } else if (this._set.sync.has(id)) this._set.sync.delete(id);
        else this._set.sync.add(id);
        this._markSelection();
        return;
      }
      if (ev.target.closest("#sync-switch")) {
        this._set.sync_enabled = !this._set.sync_enabled;
        this._markSelection();
        return;
      }
      if (ev.target.closest("#sp-login")) this._settingsLogin();
      if (ev.target.closest("#alexa-login")) this._navigate("/config/integrations/dashboard/add?domain=alexa_devices");
      if (ev.target.closest("#sp-reload")) this._reloadSettingsLists();
      if (ev.target.closest("#ha-create")) this._createHaList();
    });
    this._els.spBody.addEventListener("input", (ev) => {
      if (ev.target.id === "sp-search") this._filterStores(ev.target.value);
    });
    this._els.spBody.addEventListener("keydown", (ev) => {
      if (ev.target.id === "ha-new" && ev.key === "Enter") this._createHaList();
    });
    this._els.spBody.addEventListener("error", (ev) => {
      const img = ev.target;
      if (img.tagName === "IMG" && img.dataset.cls) {
        img.outerHTML = `<span class="${img.dataset.cls} sletter" style="--h:${img.dataset.hue}">${esc(img.dataset.letter)}</span>`;
      }
    }, true);

    this._sig = "";
    this._seen = new Set();
    this._renderHeader();
    this._renderItems();
  }

  // ------------------------------------------------------------- Einstellungen
  async _openSettings() {
    this._els.settings.hidden = false;
    this._els.spBody.innerHTML = `<div class="sp-loading">Einstellungen werden geladen …</div>`;
    this._els.spMsg.textContent = "";
    this._els.spSave.disabled = true;
    try {
      const r = await this._hass.callWS({ type: "einkaufsliste/settings/get", entity_id: this._config.entity });
      this._set = {
        catalog: r.catalog, stores: new Set(r.stores), custom_stores: r.custom_stores || "",
        email: r.email || "", has_password: !!r.has_password, lists: r.lists || [], lists_error: r.lists_error,
        scan_interval: r.scan_interval,
        main: (r.source || "bring") === "bring" ? `bring:${r.list_uuid || ""}` : r.target_entity || "",
        alexa_configured: !!r.alexa_configured, alexa_lists: r.alexa_lists || [], ha_lists: r.ha_lists || [],
        sync: new Set(r.sync_targets || []),
        sync_enabled: r.sync_enabled !== false,
        cat_catalog: r.category_catalog || DEFAULT_CATEGORIES,
        cat_order: (r.category_order && r.category_order.length ? r.category_order : DEFAULT_CATEGORIES.map((c) => c.id)).slice(),
        store_cats: JSON.parse(JSON.stringify(r.store_categories || {})),
      };
      this._set.kochbuch = await this._loadKochbuchLink();
      this._renderSettings();
      this._els.spSave.disabled = false;
    } catch (e) {
      const admin = e && (e.code === "unauthorized" || /unauthor/i.test(e.message || ""));
      this._els.spBody.innerHTML = `<div class="error">${admin
        ? "Nur Administratoren können die Einstellungen ändern."
        : esc(e?.message || "Einstellungen konnten nicht geladen werden. Ist die Integration auf Version 2.0.0 aktualisiert und Home Assistant neu gestartet?")}</div>`;
    }
  }

  _closeSettings() { this._els.settings.hidden = true; }

  /** Verbindung zum Kochbuch (Integration „kochbuch“) – null, wenn nicht installiert. */
  async _loadKochbuchLink() {
    try { return await this._hass.callWS({ type: "kochbuch/link" }); } catch (e) { return null; }
  }

  /** Bereich „Kochbuch“ mit grünem Lämpchen – nur sichtbar, wenn das Kochbuch auf diese Liste zeigt. */
  _kochbuchHtml() {
    const k = this._set && this._set.kochbuch;
    if (!k || !k.connected || k.entity_id !== this._config.entity) return "";
    return `
      <details class="acc kb-acc">
        <summary><span class="acc-ico">🍳</span><span class="acc-t">Kochbuch</span>
          <span class="acc-sub kb-state"><span class="lamp"></span>Verbunden</span><span class="acc-chev">${ICONS.chevron}</span></summary>
        <div class="acc-body">
          <p class="sp-hint">Das Kochbuch schickt Zutaten aus Rezepten direkt auf diese Liste – über „Zur Einkaufsliste hinzufügen“ im Rezept, mit der Menge als Beschreibung.</p>
          <p class="sp-hint">Ändern oder trennen lässt sich das im Kochbuch unter Einstellungen › Einkaufsliste.</p>
        </div>
      </details>`;
  }

  _renderSettings() {
    const st = this._set;
    const chips = st.catalog.map((c) => `<button type="button" class="sc ${st.stores.has(c.id) ? "on" : ""}" data-store="${esc(c.id)}"
        data-search="${esc(foldKey(c.name))}">${storeLogo(c)}<span>${esc(c.name)}</span><i>${ICONS.check}</i></button>`).join("");
    const listName = st.lists.find((l) => l.uuid === st.list_uuid)?.name || "";
    const bring = { name: "Bring!", domain: "getbring.com", emoji: "🛒" };
    this._els.spBody.innerHTML = `
      <details class="acc">
        <summary><span class="acc-ico">🏬</span><span class="acc-t">Deine Geschäfte</span>
          <span class="pill"><span class="sel-count">${st.stores.size}</span> gewählt</span><span class="acc-chev">${ICONS.chevron}</span></summary>
        <div class="acc-body">
          <p class="sp-hint">Diese Geschäfte kannst du Artikeln zuordnen (lange auf einen Artikel drücken).</p>
          <input id="sp-search" class="sp-input" placeholder="Geschäft suchen …">
          <div class="sc-grid">${chips}</div>
          <label class="sp-label">Weitere Geschäfte (mit Komma getrennt)</label>
          <input id="sp-custom" class="sp-input" placeholder="z. B. Hofladen Meier, Bioladen" value="${esc(st.custom_stores)}">
        </div>
      </details>
      ${this._catAccHtml()}
      <details class="acc">
        <summary><span class="acc-ico">📝</span><span class="acc-t">Listen</span>
          <span class="acc-sub list-sum">${esc(this._listsSummary())}</span><span class="acc-chev">${ICONS.chevron}</span></summary>
        <div class="acc-body lists-wrap ${st.sync_enabled ? "sync-on" : "sync-off"}">
          <div class="sw-row">
            <span class="sw-ico">🔄</span>
            <span class="sw-t"><b>Synchronisieren</b><small class="sw-hint">${this._syncHint()}</small></span>
            <button type="button" class="switch ${st.sync_enabled ? "on" : ""}" id="sync-switch" role="switch"
              aria-checked="${st.sync_enabled}" title="Synchronisieren ein/aus"><span></span></button>
          </div>
          <p class="sp-hint legend">● Kreis antippen = <b>Hauptliste</b> (wird in der Karte angezeigt)<span class="only-sync"><br>
            🔄 = wird mit der Hauptliste <b>synchronisiert</b> (in beide Richtungen)</span></p>
          <details class="acc sub" data-src="bring">
            <summary><span class="acc-ico">${storeLogo(bring)}</span><span class="acc-t">Bring!</span>
              <span class="grp-badges" data-group="bring"></span><span class="acc-sub">${esc(st.email)}</span><span class="acc-chev">${ICONS.chevron}</span></summary>
            <div class="acc-body">
              <h5>🔑 Anmeldung</h5>
              <label class="sp-label">E-Mail</label>
              <input id="sp-email" class="sp-input" type="email" autocomplete="username" value="${esc(st.email)}">
              <label class="sp-label">Passwort</label>
              <input id="sp-pass" class="sp-input" type="password" autocomplete="new-password"
                placeholder="${st.has_password ? "•••••••• (unverändert lassen)" : "Bring!-Passwort"}">
              <button type="button" class="sp-btn" id="sp-login">Anmelden &amp; Listen laden</button>
              <h5>📋 Bring-Listen</h5>
              <div class="lists" id="bring-lists">${this._bringRowsHtml()}</div>
              <h5>⏱️ Aktualisierung</h5>
              <label class="sp-label">Bring alle … Sekunden abfragen</label>
              <input id="sp-interval" class="sp-input sp-num" type="number" min="15" max="3600" step="5" value="${esc(st.scan_interval)}">
            </div>
          </details>
          <details class="acc sub" data-src="alexa">
            <summary><span class="acc-ico">${storeLogo({ name: "Alexa", domain: "alexa.amazon.com", emoji: "🔵" })}</span>
              <span class="acc-t">Alexa</span><span class="grp-badges" data-group="alexa"></span><span class="acc-chev">${ICONS.chevron}</span></summary>
            <div class="acc-body" id="alexa-body">${this._alexaHtml()}</div>
          </details>
          <details class="acc sub" data-src="ha">
            <summary><span class="acc-ico">${storeLogo({ name: "Home Assistant", domain: "home-assistant.io", emoji: "🏠" })}</span>
              <span class="acc-t">Home Assistant</span><span class="grp-badges" data-group="ha"></span><span class="acc-chev">${ICONS.chevron}</span></summary>
            <div class="acc-body" id="ha-body">${this._haHtml()}</div>
          </details>
        </div>
      </details>${this._kochbuchHtml()}`;
    this._markSelection();
  }

  // ---- Bereiche: Reihenfolge global und je Geschäft ---------------------------
  _catStores() {
    const st = this._set;
    const list = [...this._stores];
    for (const c of st.catalog) {
      if (st.stores.has(c.id) && !list.some((x) => x.id === c.id)) list.push(c);
    }
    return list;
  }

  _catCfg(scope) {
    const st = this._set;
    if (!scope) return { own: true, order: st.cat_order, hidden: [] };
    const cfg = st.store_cats[scope] || {};
    const own = !!(cfg.order && cfg.order.length);
    return { own, order: own ? cfg.order : st.cat_order, hidden: cfg.hidden || [] };
  }

  _catSummary(scope) {
    const c = this._catCfg(scope);
    const parts = [c.own && scope ? "eigene Reihenfolge" : scope ? "Standard" : ""];
    if (c.hidden.length) parts.push(`${c.hidden.length} ausgeblendet`);
    return parts.filter(Boolean).join(" · ");
  }

  _catRowsHtml(scope) {
    const st = this._set;
    const c = this._catCfg(scope);
    const info = (id) => st.cat_catalog.find((x) => x.id === id) || { id, name: id, emoji: "🛒" };
    const order = c.order.concat(st.cat_catalog.map((x) => x.id).filter((id) => !c.order.includes(id)));
    const canMove = !scope || c.own;
    const own = scope ? `<div class="sw-row mini"><span class="sw-t"><b>Eigene Reihenfolge</b>
        <small>${c.own ? "Nur für dieses Geschäft" : "Aus: wie „Alle Geschäfte“"}</small></span>
        <button type="button" class="switch ${c.own ? "on" : ""}" data-cact="own" data-scope="${esc(scope)}"><span></span></button></div>` : "";
    const rows = order.map((id, i) => {
      const x = info(id);
      const off = c.hidden.includes(id);
      return `<div class="cr ${off ? "off" : ""}">
        <span class="cr-n">${i + 1}</span><span class="cr-ico">${esc(x.emoji)}</span><span class="cr-name">${esc(x.name)}</span>
        ${scope ? `<button type="button" class="cr-btn eye" data-cact="hide" data-scope="${esc(scope)}" data-cat="${esc(id)}"
          title="${off ? "Einblenden" : "In diesem Geschäft ausblenden"}">${off ? "🚫" : "👁️"}</button>` : ""}
        <button type="button" class="cr-btn" data-cact="up" data-scope="${esc(scope)}" data-cat="${esc(id)}" ${canMove && i > 0 ? "" : "disabled"}>▲</button>
        <button type="button" class="cr-btn" data-cact="down" data-scope="${esc(scope)}" data-cat="${esc(id)}" ${canMove && i < order.length - 1 ? "" : "disabled"}>▼</button>
      </div>`;
    }).join("");
    return own + `<div class="cr-list">${rows}</div>`;
  }

  _catAccHtml() {
    const stores = this._catStores();
    const storeSubs = stores.map((s) => `<details class="acc sub" data-cscope="${esc(s.id)}">
        <summary><span class="acc-ico">${storeLogo(s)}</span><span class="acc-t">${esc(s.name)}</span>
          <span class="acc-sub cat-sum">${esc(this._catSummary(s.id))}</span><span class="acc-chev">${ICONS.chevron}</span></summary>
        <div class="acc-body cat-rows">${this._catRowsHtml(s.id)}</div></details>`).join("");
    return `<details class="acc">
        <summary><span class="acc-ico">🗂️</span><span class="acc-t">Bereiche</span>
          <span class="acc-sub">Reihenfolge im Geschäft</span><span class="acc-chev">${ICONS.chevron}</span></summary>
        <div class="acc-body">
          <p class="sp-hint">Die Liste wird nach diesen Bereichen sortiert – in der Reihenfolge, in der du durch den Laden gehst.
            Angezeigt werden nur Bereiche mit offenen Artikeln. Einen falsch einsortierten Artikel änderst du durch langes Drücken.</p>
          <details class="acc sub" data-cscope="">
            <summary><span class="acc-ico">🛒</span><span class="acc-t">Alle Geschäfte</span>
              <span class="acc-sub">Standard</span><span class="acc-chev">${ICONS.chevron}</span></summary>
            <div class="acc-body cat-rows">${this._catRowsHtml("")}</div></details>
          ${stores.length ? `<p class="sp-hint" style="margin:12px 0 6px">Abweichend für einzelne Geschäfte (z. B. Bereiche ausblenden, die es dort nicht gibt):</p>${storeSubs}`
            : `<p class="sp-hint" style="margin-top:12px">Wähle oben unter „Deine Geschäfte“ Geschäfte aus, um sie hier einzeln einzustellen.</p>`}
        </div></details>`;
  }

  _catAction(act, scope, cat) {
    const st = this._set;
    if (act === "own") {
      const cfg = st.store_cats[scope] || (st.store_cats[scope] = { hidden: [] });
      cfg.order = cfg.order && cfg.order.length ? null : st.cat_order.slice();
    } else if (act === "hide") {
      const cfg = st.store_cats[scope] || (st.store_cats[scope] = { hidden: [] });
      cfg.hidden = cfg.hidden || [];
      cfg.hidden = cfg.hidden.includes(cat) ? cfg.hidden.filter((c) => c !== cat) : cfg.hidden.concat(cat);
    } else {
      const c = this._catCfg(scope);
      const order = c.order.concat(st.cat_catalog.map((x) => x.id).filter((id) => !c.order.includes(id)));
      const i = order.indexOf(cat);
      const j = act === "up" ? i - 1 : i + 1;
      if (i < 0 || j < 0 || j >= order.length) return;
      [order[i], order[j]] = [order[j], order[i]];
      if (scope) st.store_cats[scope].order = order;
      else st.cat_order = order;
    }
    // Nur den betroffenen Bereich neu zeichnen (aufgeklappte Abschnitte bleiben offen)
    const det = this._els.spBody.querySelector(`details[data-cscope="${CSS.escape(scope)}"]`);
    if (det) {
      det.querySelector(".cat-rows").innerHTML = this._catRowsHtml(scope);
      const sum = det.querySelector(".cat-sum");
      if (sum) sum.textContent = this._catSummary(scope);
    }
    if (!scope) {
      for (const d of this._els.spBody.querySelectorAll("details[data-cscope]")) {
        const sc = d.dataset.cscope;
        if (sc && !this._catCfg(sc).own) d.querySelector(".cat-rows").innerHTML = this._catRowsHtml(sc);
      }
    }
  }

  // ---- Listen: Hauptliste + Synchronisierung -------------------------------
  /** Alle wählbaren Listen: [{id, name, group}] – Bring-Listen haben die id „bring:<uuid>“. */
  _allLists() {
    const st = this._set;
    return [
      ...st.lists.map((l) => ({ id: `bring:${l.uuid}`, name: l.name, group: "bring" })),
      ...st.alexa_lists.map((l) => ({ id: l.entity_id, name: l.name, group: "alexa" })),
      ...st.ha_lists.map((l) => ({ id: l.entity_id, name: l.name, group: "ha" })),
    ];
  }

  _groupOf(id) {
    if (!id) return null;
    if (id.startsWith("bring:")) return "bring";
    return this._set.alexa_lists.some((l) => l.entity_id === id) ? "alexa" : "ha";
  }

  _listName(id) {
    const hit = this._allLists().find((l) => l.id === id);
    const g = { bring: "Bring!", alexa: "Alexa", ha: "Home Assistant" }[this._groupOf(id)] || "";
    return hit ? `${g} · ${hit.name}` : g || id;
  }

  _activeSync() {
    const st = this._set;
    const known = new Set(this._allLists().map((l) => l.id));
    return [...st.sync].filter((id) => id !== st.main && (known.has(id) || id.startsWith("bring:")));
  }

  _listsSummary() {
    const st = this._set;
    const n = st.sync_enabled ? this._activeSync().length : 0;
    return this._listName(st.main) + (n ? ` · 🔄 ${n}` : "");
  }

  _syncHint() {
    const st = this._set;
    if (!st.sync_enabled) return "Aus – nur die Hauptliste ist aktiv.";
    const n = this._activeSync().length;
    return n ? `An – ${n} ${n === 1 ? "Liste wird" : "Listen werden"} mit der Hauptliste abgeglichen.`
      : "An – kreuze unten die Listen mit 🔄 an.";
  }

  _rowHtml(id, name, sub) {
    return `<div class="lr" data-id="${esc(id)}">
      <button type="button" class="lr-main" data-act="main" data-id="${esc(id)}" title="Als Hauptliste verwenden">
        <span class="li-dot"></span><span class="lr-t"><b>${esc(name)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</span></button>
      <span class="lr-badge">Hauptliste</span>
      <button type="button" class="lr-sync" data-act="sync" data-id="${esc(id)}" title="Mit der Hauptliste synchronisieren">
        <i>${ICONS.check}</i><span>🔄</span></button>
    </div>`;
  }

  _bringRowsHtml() {
    const st = this._set;
    if (st.lists_error) return `<div class="error">${esc(st.lists_error)}</div>`;
    if (!st.lists.length) {
      return `<div class="sp-hint">${st.email ? "Keine Listen gefunden." : "Melde dich an, um deine Bring!-Listen zu sehen."}</div>`;
    }
    return st.lists.map((l) => this._rowHtml(`bring:${l.uuid}`, l.name, "")).join("");
  }

  _alexaHtml() {
    const st = this._set;
    const login = `<div class="btn-row"><button type="button" class="sp-btn" id="alexa-login">${st.alexa_configured ? "Weiteres Amazon-Konto anmelden" : "Bei Alexa anmelden"}</button>
      <button type="button" class="sp-btn ghost" id="sp-reload">Listen neu laden</button></div>`;
    if (st.alexa_lists.length) {
      return `<h5>📋 Alexa-Listen</h5><div class="lists">${st.alexa_lists.map((l) => this._rowHtml(l.entity_id, l.name, l.entity_id)).join("")}</div>
        <p class="sp-hint" style="margin-top:12px">Anmeldung &amp; Konten verwaltest du in der Integration „Alexa Devices“.</p>${login}`;
    }
    return `<p class="sp-hint">${st.alexa_configured
      ? "Alexa ist angemeldet, aber es wurden keine Alexa-Listen gefunden. Die Einkaufs- und To-do-Listen gibt es ab Home Assistant 2026.7 – bitte Home Assistant aktualisieren."
      : "Die Anmeldung bei Amazon läuft sicher über die offizielle Home-Assistant-Integration „Alexa Devices“. Danach erscheinen hier deine Alexa-Einkaufs- und To-do-Listen (ab Home Assistant 2026.7)."}</p>${login}`;
  }

  _haHtml() {
    const st = this._set;
    const lists = st.ha_lists.length
      ? `<div class="lists">${st.ha_lists.map((l) => this._rowHtml(l.entity_id, l.name, l.entity_id)).join("")}</div>`
      : `<p class="sp-hint">Noch keine Listen in Home Assistant.</p>`;
    return `<h5>📋 Listen</h5>${lists}
      <h5>➕ Neue Liste anlegen</h5>
      <div class="sp-row"><input id="ha-new" class="sp-input" placeholder="z. B. Einkauf Familie">
        <button type="button" class="sp-btn" id="ha-create">Anlegen</button></div>`;
  }

  /** Markierungen (Hauptliste, Sync-Häkchen, Badges, Zusammenfassung) aktualisieren. */
  _markSelection() {
    const body = this._els.spBody;
    const st = this._set;
    st.sync.delete(st.main);
    const wrap = body.querySelector(".lists-wrap");
    if (wrap) {
      wrap.classList.toggle("sync-on", st.sync_enabled);
      wrap.classList.toggle("sync-off", !st.sync_enabled);
    }
    const sw = body.querySelector("#sync-switch");
    if (sw) { sw.classList.toggle("on", st.sync_enabled); sw.setAttribute("aria-checked", String(st.sync_enabled)); }
    for (const row of body.querySelectorAll(".lr")) {
      const id = row.dataset.id;
      row.classList.toggle("main", id === st.main);
      row.classList.toggle("synced", st.sync_enabled && st.sync.has(id) && id !== st.main);
    }
    const mainGroup = this._groupOf(st.main);
    for (const b of body.querySelectorAll(".grp-badges")) {
      const g = b.dataset.group;
      const n = st.sync_enabled ? this._activeSync().filter((id) => this._groupOf(id) === g).length : 0;
      b.innerHTML = (g === mainGroup ? `<span class="act-badge">Hauptliste</span>` : "") +
        (n ? `<span class="sync-badge">🔄 ${n}</span>` : "");
    }
    const sum = body.querySelector(".list-sum");
    if (sum) sum.textContent = this._listsSummary();
    const hint = body.querySelector(".sw-hint");
    if (hint) hint.textContent = this._syncHint();
  }

  _navigate(path) {
    this._closeSettings();
    history.pushState(null, "", path);
    window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
  }

  async _reloadSettingsLists() {
    try {
      const r = await this._hass.callWS({ type: "einkaufsliste/settings/get", entity_id: this._config.entity });
      Object.assign(this._set, { alexa_configured: !!r.alexa_configured, alexa_lists: r.alexa_lists || [], ha_lists: r.ha_lists || [] });
      this._els.spBody.querySelector("#alexa-body").innerHTML = this._alexaHtml();
      this._els.spBody.querySelector("#ha-body").innerHTML = this._haHtml();
      this._markSelection();
    } catch (_) {}
  }

  async _createHaList() {
    const input = this._els.spBody.querySelector("#ha-new");
    const btn = this._els.spBody.querySelector("#ha-create");
    const name = input.value.trim();
    if (!name) { input.focus(); return; }
    btn.disabled = true; btn.textContent = "Wird angelegt …";
    try {
      const r = await this._hass.callWS({ type: "einkaufsliste/settings/create_list", entity_id: this._config.entity, name });
      this._set.ha_lists = r.ha_lists || this._set.ha_lists;
      // Neue Liste: bei aktiver Synchronisierung als Partner, sonst als Hauptliste
      if (this._set.sync_enabled) this._set.sync.add(r.entity_id);
      else this._set.main = r.entity_id;
      this._els.spBody.querySelector("#ha-body").innerHTML = this._haHtml();
      this._markSelection();
    } catch (e) {
      this._els.spMsg.textContent = e?.message || "Liste konnte nicht angelegt werden.";
      btn.disabled = false; btn.textContent = "Anlegen";
    }
  }

  _filterStores(q) {
    const k = foldKey(q);
    for (const el of this._els.spBody.querySelectorAll(".sc")) el.hidden = k && !el.dataset.search.includes(k);
  }

  async _settingsLogin() {
    const email = this._els.spBody.querySelector("#sp-email").value.trim();
    const password = this._els.spBody.querySelector("#sp-pass").value;
    const box = this._els.spBody.querySelector("#bring-lists");
    const btn = this._els.spBody.querySelector("#sp-login");
    btn.disabled = true; btn.textContent = "Anmeldung läuft …";
    try {
      const msg = { type: "einkaufsliste/settings/lists", entity_id: this._config.entity, email };
      if (password) msg.password = password;
      const r = await this._hass.callWS(msg);
      this._set.lists = r.lists || [];
      this._set.lists_error = null;
      this._set.email = email;
      this._set.has_password = this._set.has_password || !!password;
      const ids = this._set.lists.map((l) => `bring:${l.uuid}`);
      if (this._set.main.startsWith("bring:") && !ids.includes(this._set.main)) this._set.main = ids[0] || this._set.main;
    } catch (e) {
      this._set.lists = [];
      this._set.lists_error = e?.message || "Anmeldung fehlgeschlagen.";
    }
    box.innerHTML = this._bringRowsHtml();
    this._markSelection();
    btn.disabled = false; btn.textContent = "Anmelden & Listen laden";
  }

  async _saveSettings() {
    const body = this._els.spBody;
    const msg = {
      type: "einkaufsliste/settings/save",
      entity_id: this._config.entity,
      stores: [...this._set.stores],
      custom_stores: body.querySelector("#sp-custom").value,
      email: body.querySelector("#sp-email").value.trim(),
      scan_interval: Number(body.querySelector("#sp-interval").value) || 60,
    };
    const pw = body.querySelector("#sp-pass").value;
    if (pw) msg.password = pw;
    const main = this._set.main;
    if (!main || main === "bring:") { this._els.spMsg.textContent = "Bitte eine Hauptliste auswählen."; return; }
    if (main.startsWith("bring:")) { msg.source = "bring"; msg.list_uuid = main.slice(6); }
    else { msg.source = "entity"; msg.target_entity = main; }
    msg.sync_enabled = this._set.sync_enabled;
    msg.category_order = this._set.cat_order;
    msg.store_categories = Object.fromEntries(Object.entries(this._set.store_cats).map(([sid, c]) => [
      sid, { order: c.order && c.order.length ? c.order : null, hidden: c.hidden || [] },
    ]));
    msg.sync_targets = this._activeSync();
    if (!msg.email) delete msg.email;
    this._els.spSave.disabled = true;
    this._els.spMsg.textContent = "Wird gespeichert …";
    try {
      await this._hass.callWS(msg);
      this._els.spMsg.textContent = "";
      this._closeSettings();
      // Integration lädt neu → Liste neu abonnieren
      this._unsubscribe();
      this._loaded = false;
      this._sig = "";
      this._renderItems();
      this._resubscribe(0);
    } catch (e) {
      this._els.spMsg.textContent = e?.message || "Speichern fehlgeschlagen.";
    }
    this._els.spSave.disabled = false;
  }

  _resubscribe(attempt) {
    setTimeout(async () => {
      this._unsubscribe();
      await this._subscribe();
      if (!this._unsub && attempt < 10) this._resubscribe(attempt + 1);
    }, 2500);
  }

  _markLongPress() {
    this._longPressed = true;
    clearTimeout(this._lpReset);
    this._lpReset = setTimeout(() => { this._longPressed = false; }, 900);
  }

  _openEditor(uid) {
    const item = this._items.find((i) => i.uid === uid);
    if (!item) return;
    this._editUid = uid;
    this._editStore = this._storeIdOf(item) || "";
    this._editStoreOrig = this._editStore;
    this._els.edName.value = item.summary;
    this._els.edSpec.value = item.description || "";
    const stores = this._stores;
    this._els.pick.innerHTML = [
      `<button type="button" class="pk-opt ${this._editStore ? "" : "sel"}" data-store=""><span class="pk-logo"><span class="cart-ico">${ICONS.cart}</span></span><span class="pk-name">Überall</span></button>`,
      ...stores.map((st) => `<button type="button" class="pk-opt ${this._editStore === st.id ? "sel" : ""}" data-store="${esc(st.id)}">
        <span class="pk-logo">${storeLogo(st)}</span><span class="pk-name">${esc(st.name)}</span></button>`),
    ].join("");
    this._editCat = this._catOf(item);
    this._editCatOrig = this._editCat;
    this._els.catPick.innerHTML = this._catSettings.catalog.map((c) => `<button type="button" data-cat="${esc(c.id)}"
      class="${this._editCat === c.id ? "sel" : ""}"><span class="slogo semoji">${esc(c.emoji)}</span>${esc(c.name)}</button>`).join("");
    this._updateEdCat();
    this._updateEdStore();
    this._els.dlgStore.hidden = true;
    this._els.dlgSet.hidden = true;
    this._els.edStoreBtn.hidden = !stores.length;
    this._els.edAcc.open = false; // Bereich startet eingeklappt
    // Notiz
    this._edNoteOrig = this._noteOf(item);
    this._els.edNote.value = this._edNoteOrig;
    this._els.edNoteWrap.hidden = !this._edNoteOrig;
    // Foto
    this._edPhoto = null;
    this._edPhotoChange = null;
    this._edHadPhoto = this._hasPhoto(item);
    this._els.edPhoto.hidden = true;
    this._els.edPhoto.classList.remove("zoom");
    if (this._edHadPhoto) {
      this._showEdPhoto(null);
      const uid = item.uid;
      this._hass.callWS({ type: "einkaufsliste/item/photo/get", entity_id: this._config.entity, item: item.summary })
        .then((r) => {
          if (this._editUid !== uid || this._edPhotoChange) return;
          if (r && r.data) { this._edPhoto = r.data; this._showEdPhoto(r.data); }
          else { this._els.phText.textContent = "Foto nicht mehr vorhanden – tippe auf „Foto“"; }
          this._updateEdTools();
        })
        .catch(() => { this._els.phText.textContent = "Foto konnte nicht geladen werden"; });
    }
    this._updateEdTools();
    this._els.sheet.hidden = false;
  }

  _showEdPhoto(src) {
    this._els.edPhoto.hidden = false;
    if (!src) this._els.phText.textContent = "Foto wird geladen …";
    this._els.edPhoto.classList.toggle("loading", !src);
    if (src) this._els.edImg.src = src;
    else this._els.edImg.removeAttribute("src");
  }

  _edPhotoMsg(text) {
    this._els.edPhotoBtn.querySelector("span").textContent = text;
  }

  _updateEdTools() {
    const hasPhoto = !this._els.edPhoto.hidden;
    this._els.edPhotoBtn.querySelector("span").textContent = "Foto";
    this._els.edPhotoBtn.classList.toggle("on", hasPhoto);
    const noteOpen = !this._els.edNoteWrap.hidden;
    this._els.edNoteBtn.hidden = noteOpen;
  }

  _updateEdStore() {
    const store = this._storeById(this._editStore);
    this._els.edStoreBtn.querySelector(".st-logo").innerHTML = store ? storeLogo(store) : `<span class="slogo semoji">🛒</span>`;
    this._els.edStoreBtn.querySelector(".st-name").textContent = "Geschäft";
    this._els.edStoreBtn.title = store ? `Geschäft: ${store.name}` : "Geschäft: Überall";
    this._els.edStoreBtn.classList.toggle("on", !!store);
  }

  _updateEdCat() {
    const info = this._catInfo(this._editCat);
    this._els.edCatCur.textContent = `${info.emoji} ${info.name}`;
  }

  _closeEditor() {
    this._els.sheet.hidden = true;
    this._els.dlgStore.hidden = true;
    this._els.dlgSet.hidden = true;
    this._editUid = null;
  }

  async _saveEditor() {
    const item = this._items.find((i) => i.uid === this._editUid);
    if (!item) return this._closeEditor();
    const name = this._els.edName.value.trim();
    const spec = this._els.edSpec.value.trim();
    if (!name) return;
    const data = { item: item.uid, description: spec };
    const renamed = name !== item.summary;
    if (renamed) data.rename = name;
    const storeChanged = this._editStore !== this._editStoreOrig;
    const note = this._els.edNote.value.trim();
    const noteChanged = note !== this._edNoteOrig;
    const photoChange = this._edPhotoChange;
    const photo = this._edPhoto;
    const key = name.trim().toLowerCase();
    item.summary = name;
    item.description = spec;
    if (noteChanged) this._noteLocal.set(key, { note, ts: Date.now() });
    if (photoChange) this._photoLocal.set(key, { has: photoChange === "set", ts: Date.now() });
    this._closeEditor();
    this._renderItems();

    await this._call("update_item", data); // erst umbenennen, dann Notiz/Foto unter dem neuen Namen
    if (storeChanged) this._assign(name, this._editStore);
    if (this._editCat !== this._editCatOrig) {
      // Entspricht die Wahl der automatischen Erkennung, wird die Korrektur wieder entfernt
      const cat = this._editCat === categoryFor(name) ? "" : this._editCat;
      this._catOverride.set(key, { cat: cat || null, ts: Date.now() });
      this._call("set_category", { item: name, category: cat }, "einkaufsliste");
    }
    try {
      if (noteChanged) {
        await this._hass.callWS({ type: "einkaufsliste/item/note", entity_id: this._config.entity, item: name, note });
      }
      if (photoChange === "set" && photo) {
        await this._hass.callWS({ type: "einkaufsliste/item/photo/set", entity_id: this._config.entity, item: name, data: photo });
      } else if (photoChange === "delete") {
        await this._hass.callWS({ type: "einkaufsliste/item/photo/delete", entity_id: this._config.entity, item: name });
      }
    } catch (e) {
      this._noteLocal.delete(key);
      this._photoLocal.delete(key);
      this._error = e?.message || "Foto/Notiz konnte nicht gespeichert werden.";
      this._sig = "";
      this._renderItems();
    }
  }

  _renderHeader() {
    if (!this._els || !this._hass) return;
    const name = this._config.title || this._attrs.list_name || this._attrs.friendly_name || "Einkaufsliste";
    if (this._els.title.textContent !== name) this._els.title.textContent = name;
  }

  _renderSub() {
    if (!this._els) return;
    const n = this._open().length;
    const d = this._checked().length;
    const done = d ? ` · ${d} erledigt` : "";
    const sync = Array.isArray(this._attrs.sync) ? this._attrs.sync : [];
    const syncHtml = sync.length
      ? ` <span class="sync-tag ${this._attrs.sync_error ? "err" : ""}" title="${esc(this._attrs.sync_error
          ? "Synchronisierung: " + this._attrs.sync_error
          : "Synchron mit " + sync.map((x) => x.name).join(", "))}">🔄 ${esc(sync.map((x) => x.name).join(", "))}</span>`
      : "";
    this._els.sub.innerHTML = (!this._loaded
      ? "Wird geladen …"
      : n === 0 ? `Alles erledigt${d ? " 🎉" : ""}` : `<b>${n}</b> Artikel auf der Liste${done}`) + syncHtml;
  }

  _isNew(item, scope) {
    const key = scope + ":" + item.uid;
    if (this._seen.has(key)) return "";
    this._seen.add(key);
    return this._firstPaint ? "" : " new";
  }

  _tile(item, scope, badgeStore = null, checked = false) {
    const icons = this._config.show_icons === true;
    const spec = item.description ? `<span class="spec">${esc(item.description)}</span>` : "";
    const badge = badgeStore ? `<span class="badge-store">${storeLogo(badgeStore)}</span>` : "";
    const hasPhoto = scope !== "r" && this._hasPhoto(item);
    const note = scope === "r" ? "" : this._noteOf(item);
    const cam = hasPhoto ? `<span class="mb-cam" title="Foto hinterlegt">${ICONS.camera}</span>` : "";
    const info = note ? `<span class="mb-info" title="${esc(note)}">i</span>` : "";
    const mini = cam || info ? `<span class="mini-badges">${cam}${info}</span>` : "";
    if (this._config.layout === "list" && scope !== "r") {
      return `<button class="row${checked ? " checked" : ""}${this._isNew(item, scope + (checked ? "x" : ""))}" data-uid="${esc(item.uid)}" data-name="${esc(item.summary)}">
        <span class="ico">${iconHtml(item.summary, icons)}</span>
        <span class="txt"><span class="name">${esc(item.summary)}</span>${spec}</span>
        ${mini}${badge}<span class="circle">${ICONS.check}</span></button>`;
    }
    return `<button class="tile${checked ? " checked" : ""}${badgeStore ? " has-store" : ""}${this._isNew(item, scope + (checked ? "x" : ""))}" data-uid="${esc(item.uid)}" data-name="${esc(item.summary)}" title="${esc(item.summary)}">
      ${badge}${cam}${info}<span class="ico">${iconHtml(item.summary, icons)}</span>
      <span class="name">${esc(item.summary)}</span>${spec}
      <span class="tick">${ICONS.check}</span></button>`;
  }

  _block(items, scope, badgeStore = null, checked = []) {
    const cls = this._config.layout === "list" ? "list" : "grid";
    return `<div class="${cls}">${items.map((i) => this._tile(i, scope, badgeStore)).join("")}${
      checked.map((i) => this._tile(i, scope, badgeStore, true)).join("")}</div>`;
  }

  _renderItems() {
    if (!this._els || !this._config) return;
    this._renderSub();
    const open = this._open();
    const els = this._els;
    const useTabs = this._config.show_tabs !== false;

    // Artikel nach Geschäft gruppieren
    const general = [];
    const byStore = new Map();
    for (const item of open) {
      const sid = useTabs ? this._storeIdOf(item) : null;
      if (!sid) general.push(item);
      else {
        if (!byStore.has(sid)) byStore.set(sid, []);
        byStore.get(sid).push(item);
      }
    }
    const checked = this._checked();
    const generalDone = [];
    const byStoreDone = new Map();
    for (const item of checked) {
      const sid = useTabs ? this._storeIdOf(item) : null;
      if (!sid) generalDone.push(item);
      else {
        if (!byStoreDone.has(sid)) byStoreDone.set(sid, []);
        byStoreDone.get(sid).push(item);
      }
    }
    const storeTabs = this._stores.filter((s) => byStore.has(s.id) || byStoreDone.has(s.id));
    if (this._tab && !storeTabs.some((s) => s.id === this._tab)) this._tab = "";
    this._visibleTabs = useTabs ? storeTabs : [];

    const sig = JSON.stringify([
      this._loaded, this._error, this._tab, this._config.layout,
      open.map((i) => [i.uid, i.summary, i.description, useTabs ? this._storeIdOf(i) : null]),
      checked.map((i) => [i.uid, i.summary, i.description, useTabs ? this._storeIdOf(i) : null]),
      this._recent().map((i) => [i.uid, i.summary]),
      storeTabs.map((s) => s.id),
      this._config.group_by_category !== false
        ? [open.concat(checked).map((i) => this._catOf(i)), this._attrs.category_settings || null]
        : null,
      open.concat(checked).map((i) => [this._hasPhoto(i), this._noteOf(i)]),
    ]);
    if (sig === this._sig) return;
    this._sig = sig;
    this._firstPaint = this._seen.size === 0;

    // Reiter
    els.tabs.hidden = storeTabs.length === 0;
    if (storeTabs.length) {
      const tabCls = (id) => (this._tab === id ? "active" : "");
      const nameTab = (st, n) => {
        const emoji = st.emoji && st.emoji !== "🏪" && st.emoji !== "🛒" ? `<span class="nt-emoji">${esc(st.emoji)}</span>` : "";
        return `<button class="tab name-tab ${tabCls(st.id)}" data-tab="${esc(st.id)}" style="--h:${hueFor(st.name)}"
          title="${esc(st.name)}">${emoji}<span class="nt-name">${esc(st.name)}</span><span class="n">${n}</span></button>`;
      };
      els.tabs.innerHTML = [
        `<button class="tab icon-tab cart-tab ${tabCls("")}" data-tab="" title="Allgemein" aria-label="Allgemein">
          <span class="cart-ico">${ICONS.cart}</span><span class="n">${general.length}</span></button>`,
        ...storeTabs.map((st) => {
          const n = (byStore.get(st.id) || []).length;
          if (!st.domain || failedLogos.has(st.domain)) return nameTab(st, n);
          return `<button class="tab icon-tab ${tabCls(st.id)}" data-tab="${esc(st.id)}" data-domain="${esc(st.domain)}"
            data-name="${esc(st.name)}" data-emoji="${esc(st.emoji || "")}" title="${esc(st.name)}" aria-label="${esc(st.name)}">
            ${storeLogo(st)}<span class="n">${n}</span></button>`;
        }),
      ].join("");
    }

    // Inhalt
    if (!this._loaded && !this._error) {
      els.items.innerHTML = `<div class="empty">Liste wird geladen …</div>`;
    } else if (open.length === 0 && checked.length === 0) {
      els.items.innerHTML = `<div class="empty">${ICONS.party}<div class="big">Alles eingekauft!</div>
        <div>Füge oben etwas hinzu oder tippe unten auf einen Artikel.</div></div>`;
    } else if (this._config.group_by_category !== false) {
      // Nach Bereichen im Geschäft sortiert
      const store = this._tab ? this._storeById(this._tab) : null;
      const layout = this._catLayout(this._tab);
      let items = general, done = generalDone;
      const own = new Set();
      if (store) {
        const mine = byStore.get(this._tab) || [];
        const mineDone = byStoreDone.get(this._tab) || [];
        mine.concat(mineDone).forEach((i) => own.add(i.uid));
        // Allgemeine Artikel aus Bereichen, die es in diesem Geschäft nicht gibt, ausblenden
        const visible = (i) => !layout.hidden.has(this._catOf(i));
        items = mine.concat(general.filter(visible));
        done = mineDone.concat(generalDone.filter(visible));
      }
      const badge = (i) => (store && own.has(i.uid) ? store : null);
      const cls = this._config.layout === "list" ? "list" : "grid";
      let html = "";
      for (const cid of layout.order) {
        const group = items.filter((i) => this._catOf(i) === cid);
        if (!group.length) continue;
        const info = this._catInfo(cid);
        html += `<div class="section cat-head"><span class="cat-ico">${esc(info.emoji)}</span>${esc(info.name)}<span class="cat-n">${group.length}</span></div>
          <div class="${cls}">${group.map((i) => this._tile(i, "c", badge(i))).join("")}</div>`;
      }
      if (!items.length) {
        html += `<div class="empty small">${ICONS.party}<div class="big">Alles erledigt!</div></div>`;
      }
      if (done.length) {
        html += `<div class="section cat-head done-head"><span class="cat-ico">✔️</span>Erledigt<span class="cat-n">${done.length}</span></div>
          <div class="${cls}">${done.map((i) => this._tile(i, "c", badge(i), true)).join("")}</div>`;
      }
      if (!store) {
        const others = open.length - general.length;
        if (others) html += `<div class="hint">+ ${others} Artikel in den Geschäfts-Reitern</div>`;
      }
      els.items.innerHTML = html;
    } else if (this._tab) {
      const store = this._storeById(this._tab);
      const own = byStore.get(this._tab) || [];
      const ownDone = byStoreDone.get(this._tab) || [];
      let html = `<div class="section">${storeLogo(store)}Nur bei ${esc(store.name)}</div>${this._block(own, "s", store, ownDone)}`;
      if (general.length || generalDone.length) {
        html += `<div class="section"><span class="slogo semoji">🛒</span>Überall erhältlich</div>${this._block(general, "g", null, generalDone)}`;
      }
      els.items.innerHTML = html;
    } else {
      const others = open.length - general.length;
      let html = general.length || generalDone.length
        ? (general.length ? "" : `<div class="empty small">${ICONS.party}<div class="big">Alles erledigt!</div></div>`) +
          this._block(general, "g", null, generalDone)
        : `<div class="empty"><div class="big">Nichts Allgemeines</div><div>Alle Artikel gehören zu einem Geschäft.</div></div>`;
      if (others) html += `<div class="hint">+ ${others} Artikel in den Geschäfts-Reitern</div>`;
      els.items.innerHTML = html;
    }

    const recent = this._recent().slice(0, Number(this._config.recent_limit ?? 24));
    const showRecent = this._config.show_recent !== false && recent.length > 0;
    els.recentWrap.hidden = !showRecent;
    if (showRecent) {
      els.cnt.textContent = recent.length;
      els.recent.innerHTML = recent.map((i) => this._tile(i, "r")).join("");
    }

    els.err.innerHTML = this._error ? `<div class="error">${esc(this._error)}</div>` : "";
    this._renderSuggest();
  }

  _renderSuggest() {
    if (!this._els) return;
    const q = this._els.input.value.split(",")[0].trim().toLowerCase();
    if (!q) { this._els.suggest.innerHTML = ""; return; }
    const hits = this._recent().filter((i) => i.summary.toLowerCase().includes(q)).slice(0, 6);
    this._els.suggest.innerHTML = hits
      .map((i) => `<button class="chip" type="button" data-uid="${esc(i.uid)}">+ ${esc(i.summary)}</button>`)
      .join("");
  }
}

if (!customElements.get("einkaufsliste-card")) {
  customElements.define("einkaufsliste-card", EinkaufslisteCard);
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: "einkaufsliste-card",
    name: "Einkaufsliste",
    description: "Deine Einkaufsliste (Bring!, Alexa oder Home Assistant) als hübsche Kacheln – mit Reitern für deine Geschäfte.",
    preview: true,
    documentationURL: "https://github.com/domiundergroun/Einkaufsliste",
  });
  console.info(`%c EINKAUFSLISTE-CARD %c v${CARD_VERSION} `,
    "background:#ee524f;color:#fff;font-weight:700;border-radius:4px 0 0 4px;padding:2px 4px",
    "background:#333;color:#fff;border-radius:0 4px 4px 0;padding:2px 4px");
}
