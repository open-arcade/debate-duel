// Builds bank.json from Wikidata (CC0). Rarity = how few Wikimedia sites cover an answer.
const fs=require("fs");
const is=q=>`?i wdt:P31 wd:${q}.`, sub=q=>`?i wdt:P31/wdt:P279* wd:${q}.`;
const P=[
["Name a river in Europe",is("Q4022")+"?i wdt:P17 ?c; wdt:P625 ?p. ?c wdt:P30 wd:Q46. FILTER(geof:longitude(?p)<60)"],
["Name a country in Africa",is("Q3624078")+"?i wdt:P30 wd:Q15."],
["Name a country in Europe",is("Q3624078")+"?i wdt:P30 wd:Q46."],
["Name a capital city in Asia",is("Q3624078").replace("?i","?c")+"?c wdt:P30 wd:Q48; wdt:P36 ?i."],
["Name a chemical element",is("Q11344")],
["Name a musical instrument","?i wdt:P279+ wd:Q34379."],
["Name a Greek god or goddess",is("Q22989102")],
["Name a language",is("Q34770")],
["Name a breed of dog",is("Q39367")],
["Name a constellation",is("Q8928")],
["Name a moon in our solar system",sub("Q2537")],
["Name a volcano",is("Q8072")],
["Name a US state",is("Q35657")],
["Name a Greek island",is("Q23442")+"?i wdt:P17 wd:Q41."],
["Name a type of cheese",sub("Q10943")],
["Name a type of dance",sub("Q11639")],
["Name a car manufacturer",is("Q786820")]];
(async()=>{const bank={};
for(const[q,where]of P){try{
const query=`SELECT ?i ?l ?n (GROUP_CONCAT(?a;separator="|") AS ?al) WHERE{ {SELECT DISTINCT ?i ?n WHERE{${where} ?i wikibase:sitelinks ?n. FILTER(?n>2)} ORDER BY DESC(?n) LIMIT 1500}
?i rdfs:label ?l. FILTER(LANG(?l)="en") OPTIONAL{?i skos:altLabel ?a. FILTER(LANG(?a)="en")}} GROUP BY ?i ?l ?n`;
const r=await fetch("https://query.wikidata.org/sparql?format=json&query="+encodeURIComponent(query),{headers:{"User-Agent":"DebateDuel/2.0 (party game)"},signal:AbortSignal.timeout(65000)});
if(!r.ok)throw Error(r.status);
const rows=(await r.json()).results.bindings.sort((a,b)=>b.n.value-a.n.value);
// top 12% = 1 star, next 18% = 2, next 25% = 3, next 25% = 4, rest = 5
bank[q]=rows.map((x,k)=>{const f=k/rows.length;return[[x.l.value,...(x.al?.value||"").split("|").filter(a=>a.length>2)],f<.12?1:f<.3?2:f<.55?3:f<.8?4:5]});
console.log(q,rows.length);
}catch(e){console.log("skipped",q,e.message)}
await new Promise(s=>setTimeout(s,1500))}
// Krillion Daily Dive Dataset by KrillionHQ (CC BY 4.0): sampled answers per prompt
try{const r=await fetch("https://raw.githubusercontent.com/StruggleYang/krillion-dataset/main/data/krillion_answers.csv",{signal:AbortSignal.timeout(60000)});
if(!r.ok)throw Error(r.status);
const TIER={"plankton":1,"too clever":2,"schooler":2,"rare":3,"deep cut":4,"one in a krillion":5};
const rows=(await r.text()).match(/(?:"(?:[^"]|"")*"|[^"\r\n])+/g).slice(1);let used=0;
for(const line of rows){const f=[...line.matchAll(/(?:^|,)("(?:[^"]|"")*"|[^,]*)/g)].map(m=>m[1].replace(/^"|"$/g,"").replace(/""/g,'"'));
const q=f[3],n=TIER[(f[5]||"").toLowerCase()],a=f[7];if(q&&n&&a){(bank[q]=bank[q]||[]).push([[a],n]);used++}}
console.log("Krillion dataset",used,"of",rows.length,"rows")}catch(e){console.log("skipped Krillion dataset",e.message)}
fs.writeFileSync("bank.json",JSON.stringify(bank))})();
