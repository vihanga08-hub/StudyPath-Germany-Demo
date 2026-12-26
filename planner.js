import {estimateAl} from './al-grades.js';
export const daadCost='https://www.daad.de/en/studying-in-germany/living-in-germany/finances/';
const fallback={low:900,high:1200,kind:'Germany-wide planning range',note:'DAAD general estimate, not a city-specific survey.',url:daadCost};
const localCosts={
 Rosenheim:{low:900,high:1150,kind:'University estimate',note:'TH Rosenheim international office living-cost breakdown (2025).',url:'https://www.th-rosenheim.de/fileadmin/abteilungen_und_einrichtungen/international_office/Dokumente/Incoming/2025_TH-Rosenheim_Breakdown_Living_Costs.pdf'},
 Regensburg:{low:1000,high:1200,kind:'University estimate',note:'OTH Regensburg guidance for international students.',url:'https://www.oth-regensburg.de/en/study/international-office/studying-in-regensburg/international-students/before-arrival/financing'},
 Konstanz:{low:1000,high:1200,kind:'University estimate',note:'HTWG guidance for incoming degree-seeking students.',url:'https://www.htwg-konstanz.de/en/information-for/international-degree-seeking-students'},
 Ingolstadt:{low:1000,high:1200,kind:'Planning scenario',note:'KU suggests at least €1,000/month; €1,200 is a DAAD general upper planning assumption, not a local maximum.',url:'https://www.ku.de/en/study-at-the-ku/information-for-foreign-nationals/information-related-to-your-studies/financing-your-studies/scholarships'},
 Hamburg:{low:900,high:1200,kind:'Germany-wide range + local guidance',note:'HAW Hamburg suggests about €992/month; range uses national DAAD guidance.',url:'https://www.haw-hamburg.de/en/international/international-students/funding-and-scholarships/finances/'},
 'Kamp-Lintfort':{low:900,high:1200,kind:'University general estimate',note:'Rhine-Waal publishes this approximate monthly student budget; not a city-specific survey.',url:'https://www.hochschule-rhein-waal.de/studieren/rund-ums-studium/kosten-und-finanzierung/lebenshaltungskosten'},
 Ulm:{low:1000,high:1200,kind:'Planning scenario',note:'THU exchange factsheet suggests at least €1,000/month; upper limit is a national DAAD planning assumption.',url:'https://www.thu.de/en/org/aaa/Downloads/AAA_THU%20Fact%20Sheet.pdf'},
 Freising:{...fallback,note:'DAAD general budget. HSWT provides accommodation guidance for exchange students; actual rents vary.',url:'https://www.hswt.de/en/international/ways-to-the-hswt/exchange-students'},
 Amberg:{...fallback,note:'DAAD general budget for planning. OTH-AW FAQ quotes an approximate €800 total; use the broader range and check rent/insurance.',url:'https://www.oth-aw.de/en/international/international-profile/faq/'},
 'Weiden in der Oberpfalz':{...fallback,note:'DAAD general budget for planning. OTH-AW FAQ quotes an approximate €800 total; check actual costs.',url:'https://www.oth-aw.de/en/international/international-profile/faq/'},
 Erlangen:{...fallback,note:'FAU guidance lists survey averages and rent estimates; the range uses the DAAD national planning figure.',url:'https://www.fau.eu/studying/organizing-your-studies-and-where-to-go-for-advice/funding-your-studies/costs-of-studying/'},
 Schweinfurt:{...fallback,note:'THWS accommodation guidance quotes €250–350 for a room. Total budget range uses DAAD national guidance.',url:'https://international.thws.de/en/thws-international/ways-to-thws/formalities-and-finances/accommodation/'}
};
export const cityCost=city=>localCosts[city]||fallback;
export const levels=['','A1','A2','B1','B1+','B2','C1','C2'];
const knownEnglish={rosenheim:'B2',hswt:'B2',ingolstadt:'B2',coburg:'B2','coburg-digital':'B2','fau-ai':'B1+','thi-ave':'B2','hsbi-work':'B2','oth-aw-dtm':'B2','htwg-eeit':'B2'};
const knownIELTS={rosenheim:6,'hsbi-work':5.5,'ku-data':5.5};
const knownGerman={rosenheim:'A2',hswt:'A1',regensburg:'A2','oth-aw-dtm':'A2','oth-aw-mechatronics':'B2','ku-data':'A2','htwg-applied-cs':'C1','htwg-mechanical':'C1'};
export function annualCost(p){
 const c=cityCost(p.city),fixed=2*(Number.isFinite(p.semesterContribution)?p.semesterContribution:150),known=Number.isFinite(p.fee)&&p.fee>=0;
 return {low:c.low*12+fixed+(known?p.fee*2:0),high:c.high*12+fixed+(known?p.fee*2:0),known,city:c};
}
export function screenProgramme(p,profile){
 const issues=[],checks=[],met=[];
 if(p.dateStatus==='No longer offered')return {kind:'Archived',issues:['Programme no longer offered'],checks:[],met:[],cost:annualCost(p)};
 const a=estimateAl(profile.grades||[]);
 if(a.status==='fail')issues.push('A/L: at least one of the three selected main subjects is a failing grade');
 else if(a.status==='incomplete')checks.push('Enter all three main A/L grades');
 else met.push('Three selected main A/L subjects are passes; HZB recognition is separate');
 const selected=profile.subjects||[];
 const tech=['Combined Mathematics','ICT','Physics','Engineering Technology','Science for Technology'];
 if(['AI & Data','Computer Science','Software Engineering','Information Systems','Engineering'].includes(p.field)&&selected.some(x=>tech.includes(x)))checks.push('Selected maths, computing or science subjects may be relevant to the curriculum; verify subject-specific entrance recognition. No grade cut-off or eligibility is inferred.');
 if(profile.hzb==='prep')checks.push('Preparatory study pathway indicated; confirm direct-entry eligibility before applying');
 else if(profile.hzb==='assessed')checks.push('Confirm the assessed HZB covers this particular degree/subject');
 else checks.push('HZB / VPD assessment is not established');
 if(profile.preference==='english'&&p.language!=='English'){if(p.language==='German'||p.language==='German / English')issues.push('Teaching language does not match English-only preference');else checks.push('Confirm whether this degree offers a full English track');}
 else if(profile.preference==='english')met.push('English-taught in catalogue');
 const ielts=profile.ielts===''||profile.ielts==null?null:Number(profile.ielts);
 const eng=knownEnglish[p.id],it=knownIELTS[p.id],g=knownGerman[p.id];
 if(it&&Number.isFinite(ielts)){
  if(ielts>=it)met.push('IELTS meets the listed '+it.toFixed(1)+' example threshold; confirm accepted certificate');
  else if(eng&&profile.english&&levels.indexOf(profile.english)>=levels.indexOf(eng))checks.push('IELTS below the listed '+it.toFixed(1)+' threshold; confirm if another accepted English certificate satisfies '+eng);
  else issues.push('IELTS below listed '+it.toFixed(1)+' threshold; alternative accepted evidence may exist');
 }else if(eng&&profile.english){
  if(levels.indexOf(profile.english)>=levels.indexOf(eng))met.push('Declared English CEFR meets '+eng+'; verify certificate');
  else issues.push('Declared English CEFR below '+eng+' target');
 }else if(eng||it)checks.push('Enter accepted English proof; listed requirement: '+p.english);
 else checks.push('English proof: '+p.english);
 if(g&&profile.german){
  if(levels.indexOf(profile.german)>=levels.indexOf(g))met.push('Declared German meets listed '+g+' target');
  else if(p.id==='ku-data')checks.push('German A2 target is after first year; make a study plan');
  else issues.push('German below listed '+g+' target; confirm timing or exemptions');
 }else if(g)checks.push('German: '+p.german);
 else if(p.german.toLowerCase().includes('not required')||p.german.toLowerCase().includes('no german required'))met.push('No German requirement listed');
 else checks.push('German: '+p.german);
 if(/test|selection|restricted|aptitude|portfolio|company|examination/i.test(p.nc))checks.push('Programme-specific admission: '+p.nc);
 if(p.dateStatus!=='Confirmed 2027')checks.push('Reconfirm 2027 deadline ('+p.dateStatus+')');
 const cost=annualCost(p),budget=profile.budget===''||profile.budget==null?null:Number(profile.budget);
 if(Number.isFinite(budget)&&budget>=0){
  if(budget<cost.low)issues.push('Annual budget is below even the lower core-cost estimate'+(!cost.known?' (tuition not included)':''));
  else if(!cost.known)checks.push('Fees unknown; budget test is incomplete');
  else if(budget>=cost.high)met.push('Budget covers modelled core-cost range, before one-time/travel costs');
  else checks.push('Budget covers only part of the modelled range; actual costs may be higher');
 }else checks.push('Enter annual budget to check estimated core costs');
 return {kind:issues.length?'Review mismatch':'No listed mismatch · verify',issues,checks,met,cost};
}
export function costTotals(x){
 const moneyFields=['rent','food','insurance','transport','otherMonthly','contribution','flight','applications','setup','deposit'];
 if(moneyFields.some(k=>!Number.isFinite(x[k])||x[k]<0)||x.tuition!==null&&(!Number.isFinite(x.tuition)||x.tuition<0)||!Number.isInteger(x.months)||x.months<1||x.months>120||!Number.isInteger(x.semesters)||x.semesters<0||x.semesters>24) return null;
 const monthly=x.rent+x.food+x.insurance+x.transport+x.otherMonthly, living=monthly*x.months,tuition=(x.tuition??0)*x.semesters,contribution=x.contribution*x.semesters,oneTime=x.flight+x.applications+x.setup,spent=living+tuition+contribution+oneTime;
 return {monthly,living,tuition,contribution,oneTime,spent,cash:spent+x.deposit,deposit:x.deposit,unknownTuition:x.tuition===null&&x.semesters>0};
}
export const roadmapSteps=[
 {id:'al-results',phase:'Academic preparation',period:'Before applications',title:'Collect official A/L and O/L certificates',desc:'Keep the official certificates, subject results and Common General Test evidence; arrange translations or certifications when required.',url:'https://www.uni-assist.de/en/tools/info-country-by-country/details-country/country/lk/'},
 {id:'recognition',phase:'Academic preparation',period:'Before shortlisting',title:'Check HZB and recognition route',desc:'Use the university, uni-assist and Anabin to establish whether direct or preparatory study is required.',url:'https://anabin.kmk.org/'},
 {id:'language',phase:'Academic preparation',period:'Before language deadline',title:'Prepare English and German proof',desc:'Check accepted certificates, minimum grades and whether proof is due at application, enrolment or later.',page:'finder'},
 {id:'shortlist',phase:'University research',period:'Early 2027 planning',title:'Build a university shortlist',desc:'Compare courses, application windows, costs, teaching language and special selection conditions.',page:'finder'},
 {id:'cost',phase:'University research',period:'Before applying',title:'Plan study and living expenses',desc:'Estimate tuition, rent, health insurance, travel and deposits; arrange a sustainable funding plan.',page:'budget'},
 {id:'assessment',phase:'Applications',period:'Before each deadline',title:'Request VPD or certificate assessment if required',desc:'Check the chosen programme’s route; submit early. uni-assist recommends applying ideally at least eight weeks before its deadline.',url:'https://www.uni-assist.de/en/how-to-apply/plan-your-application/standard-procedure'},
 {id:'docs',phase:'Applications',period:'Before each deadline',title:'Prepare required documents and tests',desc:'Check the programme-specific CV, motivation letter, certificates, TestAS/SAT, portfolio or other proof.',page:'documents'},
 {id:'submit',phase:'Applications',period:'Official application window',title:'Submit through the official portal',desc:'Check every upload and deadline. Save confirmation and track the actual application status.',page:'applications'},
 {id:'offer',phase:'After application',period:'After university decision',title:'Review admission offer and conditions',desc:'Read conditions, acceptance and enrolment instructions; confirm exact study start and any outstanding evidence.',page:'applications'},
 {id:'visa',phase:'After admission',period:'Follow current mission instructions',title:'Prepare visa and financial evidence',desc:'Use German Embassy Colombo’s current student-visa instructions. Do not treat cost estimates as official financial proof.',url:'https://colombo.diplo.de/lk-en'},
 {id:'housing',phase:'After admission',period:'Before travel',title:'Arrange housing, health insurance and travel',desc:'Confirm accommodation and policy coverage; plan arrival only around confirmed admission and travel permission.',page:'map'},
 {id:'enrol',phase:'Arrival & enrolment',period:'University-specific date',title:'Complete university enrolment',desc:'Submit the remaining documents and fees according to your admission letter. Check orientation, registration and campus requirements.',page:'documents'}
];
