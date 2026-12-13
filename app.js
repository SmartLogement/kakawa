// Kakawa Family app: family tree, notices and meetings for one family, on Supabase.
"use strict";
(() => {
const CFG = window.FAMILY_CONFIG || {};
const sb = supabase.createClient(CFG.url, CFG.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
const $ = (id) => document.getElementById(id);
const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
             set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const APP = location.origin + location.pathname;
const NOW_YEAR = new Date().getFullYear();

/* ---------- words (English and Yoruba) ---------- */
const T = {
en: {
appName: "Kakawa Family", tagline: "Woduba · Kakawa Street, Lagos Island", langBtn: "Yorùbá", loading: "Loading…",
welcomeH: "Welcome to the family app", welcomeNote: "This app is private to the Kakawa family. Enter the family code you were given. A family admin then checks and approves you.",
familyCode: "Family code", cont: "Continue", movingH: "Already joined on another phone?", movingNote: "On the old phone, open Me and tap Get my phone code. Enter that code here.",
phoneCode: "Phone code", badCode: "That family code is not right. Check it with the person who gave it to you.", errCode: "Enter the family code.",
badPhoneCode: "That phone code doesn't work. Get a new one and enter it within 15 minutes.",
regH: "Your details", regNote: "Fill in what you know. You can change it later.", editH: "Change my details", editNote: "Your changes show in the family tree straight away.",
takePhoto: "Take a passport photo", changePhoto: "Change photo", photoNote: "Face the camera in good light, like a passport photo.",
fullName: "Full name", otherNames: "Other names", otherNamesPh: "Oriki, pet name or maiden name", optional: "optional", sex: "Male or female", male: "Male", female: "Female",
birthYear: "Year of birth", fatherName: "Father's full name", motherName: "Mother's full name", parentsNote: "An admin links your parents to the family tree.",
linkedAs: "In the tree: {n}", branch: "Family branch or house", town: "Town or city you live in", phone: "Phone number", sharePhone: "Show my phone number to approved family members",
yourChildren: "Your children", kidsNote: "Add each of your children. For children under 18, only their name is shown to the family; their year of birth is seen only by you, their other parent and the admins.",
addChild: "Add a child", childName: "Child's full name", under18: "Under 18", passed: "Has passed away", otherParent: "Other parent's full name", otherParentTree: "Other parent in the tree",
notListed: "Not listed, type the name below", removeChild: "Remove", consent: "I agree that the family admins keep these details, and my photo, to run this family app and family tree. Only approved family members can see them. I can ask for my details to be changed or removed at any time.",
sendDetails: "Send my details", saveChanges: "Save changes", cancel: "Cancel", errName: "Add your full name.", errSex: "Choose male or female.", errYear: "Check the year of birth.",
errConsent: "Please tick the box to agree.", errKid: "Add a name for each child, or remove the empty one.", saved: "Saved.",
waitH: "Thank you", waitNote: "A family admin will check your details and approve you. Then you'll see the family tree, notices and meetings.", recheck: "Check again", editDetails: "Change my details",
stillWaiting: "Not approved yet. We'll let you know.",
navHome: "Home", navTree: "Tree", navMembers: "Members", navAbout: "Heritage", navMe: "Me",
pendingBanner: "{n} relative(s) waiting for your approval.", review: "Review", meetingsH: "Meetings", noMeetings: "No meetings planned yet.", noticesH: "Notices", noNotices: "No notices yet.",
postNotice: "Post a notice", planMeeting: "Plan a meeting", title: "Title", details: "Details", category: "Kind of notice", general: "General", urgent: "Urgent", celebration: "Celebration", remembrance: "Remembrance",
post: "Post and notify everyone", posted: "Posted. Everyone with notifications on gets an alert.", date: "Date", time: "Time (Lagos)", place: "Place", notes: "Notes",
meetingSaved: "Meeting saved. Everyone with notifications on gets an alert.", lagosTime: "Lagos time", going: "Coming", maybe: "Maybe", notGoing: "Can't come",
coming: "{y} coming · {m} maybe", cancelled: "Cancelled", cancelMeeting: "Cancel meeting", cancelQ: "Cancel this meeting and tell everyone?", del: "Delete", delQ: "Delete this for everyone?",
pastMeetings: "Past meetings", errTitle: "Add a title.", errDate: "Choose the date and time.",
addSpouse: "Add a husband or wife", mySpouse: "My husband or wife", spouseNote: "For {n}. Pick them if they're already in the family tree, or type their name.",
spouseInTree: "Already in the family tree", spouseName: "Or type their full name", notInTreeShort: "if not in the tree", errSpouse: "Pick a person or type a name.",
removeSpouse: "Remove", removeSpouseQ: "Remove {n} as husband or wife?",
spouse: "Husband or wife", siblings: "Brothers and sisters", tapHint: "Tap any name to see their family. Tap the person in the middle for their details.",
wholeList: "See the whole family as a list", jumpTo: "Go to an elder", goMe: "Go to me", nKids: "{n} children", oneKid: "1 child", unknown: "Not recorded", notLinked: "Not linked yet",
treeH: "Family tree", findPerson: "Find a person", noMatch: "No one by that name yet.", startFrom: "Start from", upTo: "Up to {n}", noTree: "The family tree is empty. Admins can add the founding ancestors under Me.",
withP: "With {n}", withUnknown: "Other parent not recorded", memory: "In memory", minor: "Under 18", born: "Born {y}", children: "Children", father: "Father", mother: "Mother",
notInTree: "{n} (not linked yet)", showFromHere: "Show the family from here", suggest: "Suggest a correction", suggestNote: "Only the family admins see this. Use it for mistakes, or if you have a question about someone's parents.",
send: "Send", sent: "Sent to the admins privately.", call: "Call", whatsapp: "WhatsApp", lives: "Lives in {t}", close: "Close", people: "{n} people", members: "{n} members using the app",
membersH: "Family members", search: "Search by name or town", allBranches: "All branches",
heritageH: "Our heritage", storyH: "Our story", storyEmpty: "The family's story, in the elders' own words, will appear here. An admin can add it.", editStory: "Write the family story",
streetH: "Kakawa Street", privacyH: "Your privacy", privacyText: "Only family members approved by an admin can see what's in this app. Children under 18 show only by name, and the details of who a child's parents are come from what family members say, not from any test. Questions about parentage go privately to the admins. You can change your details at any time, or leave and have them removed, under Me.",
meH: "Me", pushH: "Phone notifications", pushOn: "Turn on notifications", pushIsOn: "Notifications are on for this phone.", pushBlocked: "Notifications are blocked for this site. Allow them in your phone's settings.",
pushIos: "On iPhone, notifications work only from the home screen. Tap Get my phone code first. Then tap Share, then Add to Home Screen. Open Kakawa Family from your home screen, enter the code, and turn on notifications.",
pushNo: "This browser can't show notifications.", pushBanner: "Get a notification on this phone for family notices and meetings.", pushDone: "Notifications are on.", later: "Not now",
language: "Language", moveH: "Use the app on another phone or the home screen", moveNote: "Get a phone code here, then enter it there.", getCode: "Get my phone code",
codeShowNote: "On the other phone, open Kakawa Family and enter this code under Already joined on another phone. It works once, for 15 minutes.", done: "Done",
leaveH: "Leave the app", leaveNote: "This removes your account, photo and phone number. If you have children in the tree, your name stays so they remain linked, and the admins are told.", leave: "Leave and remove my details",
leaveQ: "Remove your account and details? This can't be undone.", left: "Your details were removed.",
adminH: "Family admin", waitingH: "Waiting to join", noneWaiting: "No one is waiting.", approve: "Approve", decline: "Decline", declineQ: "Decline this request? Their details are deleted.",
sameAs: "Already in the tree as", approveAs: "Approve as this person", typedParents: "Father: {f} · Mother: {m}", notGiven: "not given", approved: "Approved.",
flagsH: "Questions and corrections", noFlags: "Nothing to check.", resolve: "Mark as dealt with", about: "About {n}", from: "From {n}",
inviteH: "Invite relatives", inviteNote: "Send this link to relatives. Anyone with it can ask to join, and you approve each one.", copyInvite: "Copy the invitation", share: "Share",
copied: "Copied. Paste it in a message.", invite: "Join the Kakawa family app for family notices, meetings and our family tree: {l} Family code: {c}", newCode: "Make a new code",
newCodeQ: "Make a new family code? The old code and link stop working.", addPerson: "Add someone to the tree", addPersonNote: "For ancestors and relatives who don't use the app.",
editPerson: "Edit", makeAdmin: "Make admin", removeAdmin: "Remove admin", isAdmin: "Admin", removePerson: "Remove from the tree", removePersonQ: "Remove this person from the tree?",
none: "Not set", addAsFather: "Add {n} to the tree as father", addAsMother: "Add {n} to the tree as mother", meetingPlace: "Usual meeting place", save: "Save",
failed: "That didn't save. Check your connection and try again.", signedOut: "Signed out.", admin: "Admin"
},
yo: {
appName: "Ìdílé Kakawa", tagline: "Woduba · Òpópónà Kakawa, Erékùṣù Èkó", langBtn: "English", loading: "Ó ń bọ̀…",
welcomeH: "Ẹ káàbọ̀ sí áàpù ìdílé", welcomeNote: "Áàpù yìí jẹ́ ti ìdílé Kakawa nìkan. Tẹ kóòdù ìdílé tí wọ́n fún yín. Alákòóso ìdílé yóò ṣàyẹ̀wò, yóò sì fọwọ́ sí i.",
familyCode: "Kóòdù ìdílé", cont: "Tẹ̀síwájú", movingH: "Ṣé ẹ ti dára pọ̀ lórí fóònù míì?", movingNote: "Lórí fóònù àtijọ́, ṣí Èmi kí ẹ sì tẹ Gba kóòdù fóònù mi. Tẹ kóòdù náà síbí.",
phoneCode: "Kóòdù fóònù", badCode: "Kóòdù ìdílé yìí kò tọ̀nà. Ẹ bá ẹni tó fún yín ṣàyẹ̀wò rẹ̀.", errCode: "Tẹ kóòdù ìdílé.",
badPhoneCode: "Kóòdù fóònù yìí kò ṣiṣẹ́. Ẹ gba tuntun kí ẹ sì tẹ̀ ẹ́ láàrin ìṣẹ́jú mẹ́ẹ̀ẹ́dógún.",
regH: "Àlàyé yín", regNote: "Ẹ kọ ohun tí ẹ mọ̀. Ẹ lè yí i padà lẹ́yìn náà.", editH: "Yí àlàyé mi padà", editNote: "Àwọn àyípadà yín yóò hàn nínú igi ìdílé lẹ́sẹ̀kẹsẹ̀.",
takePhoto: "Ya fọ́tò pásípọ̀ọ̀tù", changePhoto: "Yí fọ́tò padà", photoNote: "Kọjú sí kámẹ́rà níbi tí ìmọ́lẹ̀ ti dára.",
fullName: "Orúkọ kíkún", otherNames: "Orúkọ míì", otherNamesPh: "Oríkì, orúkọ àbísọ tàbí orúkọ ìdílé", optional: "kò pọn dandan", sex: "Ọkùnrin tàbí obìnrin", male: "Ọkùnrin", female: "Obìnrin",
birthYear: "Ọdún ìbí", fatherName: "Orúkọ kíkún bàbá", motherName: "Orúkọ kíkún ìyá", parentsNote: "Alákòóso yóò so àwọn òbí yín mọ́ igi ìdílé.",
linkedAs: "Nínú igi ìdílé: {n}", branch: "Ẹ̀ka ìdílé tàbí ilé", town: "Ìlú tí ẹ ń gbé", phone: "Nọ́mbà fóònù", sharePhone: "Jẹ́ kí àwọn ọmọ ìdílé tí a fọwọ́ sí rí nọ́mbà fóònù mi",
yourChildren: "Àwọn ọmọ yín", kidsNote: "Ẹ fi ọmọ yín kọ̀ọ̀kan kún un. Fún àwọn ọmọ tí kò tíì pé ọdún méjìdínlógún, orúkọ wọn nìkan ni ìdílé yóò rí.",
addChild: "Fi ọmọ kún un", childName: "Orúkọ kíkún ọmọ", under18: "Kò tíì pé ọdún 18", passed: "Ó ti di olóògbé", otherParent: "Orúkọ kíkún òbí kejì", otherParentTree: "Òbí kejì nínú igi ìdílé",
notListed: "Kò sí níbẹ̀, ẹ kọ orúkọ sísàlẹ̀", removeChild: "Yọ ọ́ kúrò", consent: "Mo gbà pé kí àwọn alákòóso ìdílé tọ́jú àlàyé yìí àti fọ́tò mi fún áàpù ìdílé àti igi ìdílé. Àwọn ọmọ ìdílé tí a fọwọ́ sí nìkan ló lè rí i. Mo lè ní kí wọ́n yí i padà tàbí pa á rẹ́ nígbàkigbà.",
sendDetails: "Fi àlàyé mi ránṣẹ́", saveChanges: "Fi àyípadà pamọ́", cancel: "Fagi lé e", errName: "Kọ orúkọ kíkún yín.", errSex: "Yan ọkùnrin tàbí obìnrin.", errYear: "Ṣàyẹ̀wò ọdún ìbí.",
errConsent: "Ẹ jọ̀ọ́ fi àmì sí àpótí ìfọwọ́sí.", errKid: "Kọ orúkọ ọmọ kọ̀ọ̀kan, tàbí yọ èyí tó ṣófo kúrò.", saved: "A ti fi pamọ́.",
waitH: "Ẹ ṣé", waitNote: "Alákòóso ìdílé yóò ṣàyẹ̀wò àlàyé yín, yóò sì fọwọ́ sí i. Lẹ́yìn náà ẹ ó rí igi ìdílé, ìkéde àti ìpàdé.", recheck: "Tún ṣàyẹ̀wò", editDetails: "Yí àlàyé mi padà",
stillWaiting: "A kò tíì fọwọ́ sí i. A ó jẹ́ kí ẹ mọ̀.",
navHome: "Ilé", navTree: "Igi ìdílé", navMembers: "Ọmọ ìdílé", navAbout: "Ìtàn", navMe: "Èmi",
pendingBanner: "Ẹbí {n} ń dúró de ìfọwọ́sí yín.", review: "Wò ó", meetingsH: "Ìpàdé", noMeetings: "Kò sí ìpàdé kankan síbẹ̀.", noticesH: "Ìkéde", noNotices: "Kò sí ìkéde kankan síbẹ̀.",
postNotice: "Fi ìkéde síta", planMeeting: "Ṣètò ìpàdé", title: "Àkọlé", details: "Àlàyé", category: "Irú ìkéde", general: "Gbogbogbò", urgent: "Kíákíá", celebration: "Ayẹyẹ", remembrance: "Ìrántí",
post: "Fi síta kí o sì sọ fún gbogbo ènìyàn", posted: "A ti fi síta.", date: "Ọjọ́", time: "Àkókò (Èkó)", place: "Ibi", notes: "Àkíyèsí",
meetingSaved: "A ti fi ìpàdé pamọ́.", lagosTime: "àkókò Èkó", going: "Mo ń bọ̀", maybe: "Bóyá", notGoing: "N kò lè wá",
coming: "{y} ń bọ̀ · {m} bóyá", cancelled: "A ti fagi lé e", cancelMeeting: "Fagi lé ìpàdé", cancelQ: "Fagi lé ìpàdé yìí kí o sì sọ fún gbogbo ènìyàn?", del: "Pa á rẹ́", delQ: "Pa èyí rẹ́ fún gbogbo ènìyàn?",
pastMeetings: "Ìpàdé tó ti kọjá", errTitle: "Kọ àkọlé.", errDate: "Yan ọjọ́ àti àkókò.",
addSpouse: "Fi ọkọ tàbí aya kún un", mySpouse: "Ọkọ tàbí aya mi", spouseNote: "Fún {n}. Yan wọn tí wọ́n bá ti wà nínú igi ìdílé, tàbí kọ orúkọ wọn.",
spouseInTree: "Ó ti wà nínú igi ìdílé", spouseName: "Tàbí kọ orúkọ kíkún wọn", notInTreeShort: "tí kò bá sí nínú igi ìdílé", errSpouse: "Yan ẹnìkan tàbí kọ orúkọ.",
removeSpouse: "Yọ ọ́ kúrò", removeSpouseQ: "Yọ {n} kúrò gẹ́gẹ́ bí ọkọ tàbí aya?",
spouse: "Ọkọ tàbí aya", siblings: "Àwọn ẹ̀gbọ́n àti àbúrò", tapHint: "Tẹ orúkọ èyíkéyìí láti rí ìdílé rẹ̀. Tẹ ẹni tó wà láàrin láti rí àlàyé rẹ̀.",
wholeList: "Wo gbogbo ìdílé bí àkójọ", jumpTo: "Lọ sọ́dọ̀ àgbà kan", goMe: "Lọ sọ́dọ̀ mi", nKids: "Ọmọ {n}", oneKid: "Ọmọ 1", unknown: "A kò kọ ọ́ sílẹ̀", notLinked: "A kò tíì so ó pọ̀",
treeH: "Igi ìdílé", findPerson: "Wá ẹnìkan", noMatch: "Kò sí ẹni tó ń jẹ́ bẹ́ẹ̀ síbẹ̀.", startFrom: "Bẹ̀rẹ̀ láti", upTo: "Lọ sókè sí {n}", noTree: "Igi ìdílé ṣófo. Àwọn alákòóso lè fi àwọn baba ńlá kún un lábẹ́ Èmi.",
withP: "Pẹ̀lú {n}", withUnknown: "A kò kọ òbí kejì sílẹ̀", memory: "Ní ìrántí", minor: "Kò tíì pé 18", born: "A bí i ní {y}", children: "Àwọn ọmọ", father: "Bàbá", mother: "Ìyá",
notInTree: "{n} (a kò tíì so ó pọ̀)", showFromHere: "Fi ìdílé hàn láti ibí", suggest: "Dá àtúnṣe lábàá", suggestNote: "Àwọn alákòóso ìdílé nìkan ló máa rí èyí.",
send: "Fi ránṣẹ́", sent: "A ti fi ránṣẹ́ sí àwọn alákòóso ní ìkọ̀kọ̀.", call: "Pè é", whatsapp: "WhatsApp", lives: "Ó ń gbé ní {t}", close: "Padé", people: "Ènìyàn {n}", members: "Ọmọ ìdílé {n} ń lo áàpù",
membersH: "Àwọn ọmọ ìdílé", search: "Wá pẹ̀lú orúkọ tàbí ìlú", allBranches: "Gbogbo ẹ̀ka",
heritageH: "Ìtàn wa", storyH: "Ìtàn ìdílé wa", storyEmpty: "Ìtàn ìdílé, ní ọ̀rọ̀ àwọn àgbààgbà, yóò hàn síbí. Alákòóso lè kọ ọ́.", editStory: "Kọ ìtàn ìdílé",
streetH: "Òpópónà Kakawa", privacyH: "Àṣírí yín", privacyText: "Àwọn ọmọ ìdílé tí alákòóso fọwọ́ sí nìkan ló lè rí ohun tó wà nínú áàpù yìí. Orúkọ nìkan ni a fi ń hàn fún àwọn ọmọ tí kò tíì pé ọdún 18. Ìbéèrè nípa òbí ọmọ máa ń lọ sọ́dọ̀ àwọn alákòóso ní ìkọ̀kọ̀. Ẹ lè yí àlàyé yín padà tàbí kí ẹ kúrò lábẹ́ Èmi.",
meH: "Èmi", pushH: "Ìfitónilétí lórí fóònù", pushOn: "Tan ìfitónilétí", pushIsOn: "Ìfitónilétí ti tàn lórí fóònù yìí.", pushBlocked: "A ti dí ìfitónilétí. Ẹ gbà á láyè nínú ètò fóònù yín.",
pushIos: "Lórí iPhone, ìfitónilétí ń ṣiṣẹ́ láti ojú ìbẹ̀rẹ̀ nìkan. Kọ́kọ́ tẹ Gba kóòdù fóònù mi. Lẹ́yìn náà tẹ Share, lẹ́yìn náà Add to Home Screen. Ṣí Ìdílé Kakawa láti ojú ìbẹ̀rẹ̀, tẹ kóòdù náà, kí ẹ sì tan ìfitónilétí.",
pushNo: "Aṣàwákiri yìí kò lè fi ìfitónilétí hàn.", pushBanner: "Gba ìfitónilétí lórí fóònù yìí fún ìkéde àti ìpàdé ìdílé.", pushDone: "Ìfitónilétí ti tàn.", later: "Kì í ṣe báyìí",
language: "Èdè", moveH: "Lo áàpù lórí fóònù míì", moveNote: "Gba kóòdù fóònù níbí, kí ẹ sì tẹ̀ ẹ́ níbẹ̀.", getCode: "Gba kóòdù fóònù mi",
codeShowNote: "Lórí fóònù kejì, ṣí Ìdílé Kakawa kí ẹ sì tẹ kóòdù yìí. Ó ń ṣiṣẹ́ lẹ́ẹ̀kan, fún ìṣẹ́jú mẹ́ẹ̀ẹ́dógún.", done: "Ó ti parí",
leaveH: "Kúrò nínú áàpù", leaveNote: "Èyí yóò pa àkọọ́lẹ̀ yín, fọ́tò àti nọ́mbà fóònù yín rẹ́.", leave: "Kúrò kí ẹ sì pa àlàyé mi rẹ́",
leaveQ: "Pa àkọọ́lẹ̀ àti àlàyé yín rẹ́? Kò ní ṣeé dá padà.", left: "A ti pa àlàyé yín rẹ́.",
adminH: "Alákòóso ìdílé", waitingH: "Ń dúró láti dára pọ̀", noneWaiting: "Kò sí ẹni tó ń dúró.", approve: "Fọwọ́ sí i", decline: "Kọ̀ ọ́", declineQ: "Kọ ìbéèrè yìí? A ó pa àlàyé wọn rẹ́.",
sameAs: "Ó ti wà nínú igi ìdílé gẹ́gẹ́ bí", approveAs: "Fọwọ́ sí i gẹ́gẹ́ bí ẹni yìí", typedParents: "Bàbá: {f} · Ìyá: {m}", notGiven: "a kò sọ", approved: "A ti fọwọ́ sí i.",
flagsH: "Ìbéèrè àti àtúnṣe", noFlags: "Kò sí nǹkan láti ṣàyẹ̀wò.", resolve: "A ti bójú tó o", about: "Nípa {n}", from: "Láti ọ̀dọ̀ {n}",
inviteH: "Pe àwọn ẹbí", inviteNote: "Fi ìjápọ̀ yìí ránṣẹ́ sí àwọn ẹbí. Ẹ ó fọwọ́ sí ẹnìkọ̀ọ̀kan.", copyInvite: "Ṣe àdàkọ ìpè", share: "Pín in",
copied: "A ti ṣe àdàkọ rẹ̀.", invite: "Dára pọ̀ mọ́ áàpù ìdílé Kakawa fún ìkéde, ìpàdé àti igi ìdílé wa: {l} Kóòdù ìdílé: {c}", newCode: "Ṣe kóòdù tuntun",
newCodeQ: "Ṣe kóòdù ìdílé tuntun? Kóòdù àtijọ́ kò ní ṣiṣẹ́ mọ́.", addPerson: "Fi ẹnìkan kún igi ìdílé", addPersonNote: "Fún àwọn baba ńlá àti ẹbí tí kò lo áàpù.",
editPerson: "Ṣàtúnṣe", makeAdmin: "Sọ ọ́ di alákòóso", removeAdmin: "Yọ ọ́ kúrò lára alákòóso", isAdmin: "Alákòóso", removePerson: "Yọ ọ́ kúrò nínú igi ìdílé", removePersonQ: "Yọ ẹni yìí kúrò nínú igi ìdílé?",
none: "A kò yàn án", addAsFather: "Fi {n} kún igi ìdílé gẹ́gẹ́ bí bàbá", addAsMother: "Fi {n} kún igi ìdílé gẹ́gẹ́ bí ìyá", meetingPlace: "Ibi ìpàdé tí a máa ń lò", save: "Fi pamọ́",
failed: "Kò fi pamọ́. Ṣàyẹ̀wò ìsopọ̀ yín kí ẹ sì tún gbìyànjú.", signedOut: "Ẹ ti jáde.", admin: "Alákòóso"
}};
let lang = ls.get("kf.lang", "en");
const t = (k, v) => { let s = (T[lang] && T[lang][k]) || T.en[k] || k; if (v) for (const x in v) s = s.split("{" + x + "}").join(v[x]); return s; };
function texts() {
  document.documentElement.lang = lang === "yo" ? "yo" : "en";
  document.querySelectorAll("[data-t]").forEach((e) => { e.textContent = t(e.dataset.t); });
  document.querySelectorAll("[data-ph]").forEach((e) => { e.placeholder = t(e.dataset.ph); });
  $("langBtn").textContent = t("langBtn");
}
$("langBtn").onclick = () => { lang = lang === "en" ? "yo" : "en"; ls.set("kf.lang", lang); texts(); if (F && F.approved) render(); };

/* ---------- small helpers ---------- */
function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  if (attrs) for (const k in attrs) { const v = attrs[k]; if (v == null || v === false) continue;
    if (k === "class") e.className = v; else if (k === "text") e.textContent = v; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? "" : v); }
  for (const c of kids.flat(Infinity)) { if (c == null || c === false) continue; e.append(c.nodeType ? c : String(c)); }
  return e;
}
const put = (el, ...k) => el.replaceChildren(...k.flat(Infinity).filter((x) => x != null && x !== false));
let toastTimer = null;
function toast(msg) { const el = $("toast"); el.textContent = msg; el.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, 5000); }
const det = (e) => { const x = e && (e.message || e.msg || e.error_description || e.code); return x ? " (" + String(x).slice(0, 140) + ")" : ""; };
const ok = (r) => { if (r && r.error) { console.error(r.error); toast(t("failed") + det(r.error)); return false; } return true; };
const initials = (n) => String(n || "?").trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
const sortName = (a, b) => a.full_name.localeCompare(b.full_name);
function show(id) { ["sLoading", "sJoin", "sReg", "sWait", "sApp"].forEach((s) => { $(s).hidden = s !== id; }); $("nav").hidden = id !== "sApp"; window.scrollTo(0, 0); }
function notify(kind, id) { try { sb.functions.invoke("notify", { body: { kind, id } }).then((r) => { if (r && r.error) console.warn("notify", r.error); }, () => {}); } catch (e) {} }
const lagos = (iso, opts) => new Date(iso).toLocaleString(lang === "yo" ? "yo-NG" : "en-GB", { timeZone: "Africa/Lagos", ...opts });
const whenTxt = (iso) => lagos(iso, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + ", " + lagos(iso, { hour: "numeric", minute: "2-digit" });
const ago = (iso) => lagos(iso, { day: "numeric", month: "short", year: "numeric" });
function waNumber(p) { let d = String(p || "").replace(/\D/g, ""); if (d.length === 11 && d[0] === "0") d = "234" + d.slice(1); return d.length >= 10 ? d : null; }
function openSheet(...kids) { const b = $("sheetBody"); put(b, h("button", { class: "linkbtn x", type: "button", onclick: closeSheet, text: t("close") }), ...kids); $("sheet").hidden = false; const f = b.querySelector("h2"); if (f) { f.tabIndex = -1; f.focus(); } }
function closeSheet() { $("sheet").hidden = true; put($("sheetBody"), ); }
$("sheet").addEventListener("click", (e) => { if (e.target === $("sheet")) closeSheet(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("sheet").hidden) closeSheet(); });

/* ---------- state ---------- */
let unions = null; // null until the husband-and-wife update is in the database
let uid = null, F = null, people = new Map(), notices = [], meetings = [], rsvps = [], chan = null, treeRoot = ls.get("kf.root", null), vapid = null;
const photoUrl = new Map();
const kidsOf = (id) => [...people.values()].filter((p) => p.father_id === id || p.mother_id === id).sort((a, b) => (a.birth_year || 9999) - (b.birth_year || 9999) || sortName(a, b));
const isAdmin = () => F && F.approved && F.role === "admin";
const myPerson = () => people.get(F && F.person_id);
function avatar(p, size) {
  const url = p && p.photo_path && photoUrl.get(p.photo_path);
  const a = h("div", { class: "avatar" + (size ? " " + size : ""), "aria-hidden": "true" });
  if (url) a.style.backgroundImage = `url("${url}")`; else a.textContent = initials(p && p.full_name);
  return a;
}
function nameLine(p) {
  const bits = [];
  if (p.birth_year) bits.push(t("born", { y: p.birth_year }));
  if (p.minor) bits.push(t("minor"));
  if (!p.living) bits.push(t("memory"));
  if (p.branch) bits.push(p.branch);
  return bits.join(" · ");
}
async function loadUnions() {
  if (!F || !F.approved) { unions = null; return; }
  try { const r = await sb.rpc("get_unions"); unions = r.error ? null : (r.data || []); } catch (e) { unions = null; }
}
function unionsOf(id) {
  return (unions || []).filter((u) => u.a === id || u.b === id).map((u) => {
    const oid = u.a === id ? u.b : u.a, op = oid && people.get(oid);
    return { id: u.id, p: op || null, name: op ? op.full_name : (u.a === id ? u.b_name : null) };
  }).filter((x) => x.name);
}
async function signPhotos() {
  const paths = [...new Set([...people.values()].map((p) => p.photo_path).filter((x) => x && !photoUrl.has(x)))];
  for (let i = 0; i < paths.length; i += 100) {
    const r = await sb.storage.from("photos").createSignedUrls(paths.slice(i, i + 100), 60 * 60 * 6);
    if (!r.error) for (const x of r.data) if (x.signedUrl) photoUrl.set(x.path, x.signedUrl);
  }
}

/* ---------- joining ---------- */
const JOIN_KEY = "kf.join";
const qp = new URLSearchParams(location.search);
if (qp.get("join")) { ls.set(JOIN_KEY, qp.get("join").toUpperCase().slice(0, 12)); history.replaceState(null, "", location.pathname + location.hash); }
async function ensureSession() {
  const s = (await sb.auth.getSession()).data.session;
  if (s) { uid = s.user.id; return true; }
  const r = await sb.auth.signInAnonymously();
  if (r.error) { console.error(r.error); return r.error; }
  uid = r.data.user.id; return true;
}
function showJoin() { $("jCode").value = ls.get(JOIN_KEY, "") || ""; show("sJoin"); texts(); }
$("joinForm").addEventListener("submit", async (e) => {
  e.preventDefault(); const c = $("jCode").value.trim().toUpperCase(), m = $("joinMsg"); m.className = "msg err";
  if (!c) { m.textContent = t("errCode"); $("jCode").focus(); return; }
  m.className = "msg"; m.textContent = t("loading");
  const s = await ensureSession(); if (s !== true) { m.className = "msg err"; m.textContent = t("failed") + det(s); return; }
  const r = await sb.rpc("join_family", { code: c });
  if (r.error) { m.className = "msg err"; m.textContent = /not right/.test(r.error.message || "") ? t("badCode") : t("failed") + det(r.error); return; }
  ls.set(JOIN_KEY, ""); m.textContent = ""; await load();
});
$("phoneForm").addEventListener("submit", async (e) => {
  e.preventDefault(); const c = $("pCode").value.toUpperCase().replace(/O/g, "0").replace(/[IL]/g, "1").replace(/\D/g, ""), m = $("pMsg"); m.className = "msg err";
  if (c.length !== 8) { m.textContent = t("badPhoneCode"); return; }
  m.className = "msg"; m.textContent = t("loading");
  const s = await ensureSession(); if (s !== true) { m.className = "msg err"; m.textContent = t("failed") + det(s); return; }
  const r = await sb.rpc("claim_phone_code", { phone_code: c });
  if (r.error) { m.className = "msg err"; m.textContent = /does not work/.test(r.error.message || "") ? t("badPhoneCode") : t("failed") + det(r.error); return; }
  m.textContent = ""; $("pCode").value = ""; await load();
});

/* ---------- loading ---------- */
async function load() {
  show("sLoading"); texts();
  const s = (await sb.auth.getSession()).data.session;
  if (!s) { showJoin(); return; }
  uid = s.user.id;
  const r = await sb.rpc("get_family");
  if (r.error) { console.error(r.error); showJoin(); $("joinMsg").className = "msg err"; $("joinMsg").textContent = t("failed") + det(r.error); return; }
  F = r.data;
  if (!F.joined) { showJoin(); return; }
  people = new Map((F.people || []).map((p) => [p.id, p]));
  await Promise.all([signPhotos(), loadUnions()]);
  if (!F.consented || !F.person_id) { openReg(false); return; }
  if (!F.approved) { show("sWait"); texts(); renderPush($("waitPush")); return; }
  await loadContent();
  startLive();
  show("sApp"); route();
  initPush();
}
async function loadContent() {
  const [n, m, v] = await Promise.all([
    sb.from("notices").select("*").order("posted_at", { ascending: false }).limit(100),
    sb.from("meetings").select("*").order("starts_at", { ascending: false }).limit(60),
    sb.from("rsvps").select("*"),
  ]);
  if (ok(n)) notices = n.data; if (ok(m)) meetings = m.data; if (ok(v)) rsvps = v.data;
}
let liveTimer = null;
function startLive() {
  if (chan) return;
  const again = () => { clearTimeout(liveTimer); liveTimer = setTimeout(async () => { await loadContent(); render(); }, 400); };
  chan = sb.channel("family")
    .on("postgres_changes", { event: "*", schema: "public", table: "notices" }, again)
    .on("postgres_changes", { event: "*", schema: "public", table: "meetings" }, again)
    .subscribe();
}
async function reloadFamily() {
  const r = await sb.rpc("get_family"); if (!ok(r)) return;
  F = r.data; people = new Map((F.people || []).map((p) => [p.id, p])); await Promise.all([signPhotos(), loadUnions()]); render();
}
$("recheck").onclick = async () => { await load(); if (F && F.joined && !F.approved) toast(t("stillWaiting")); };
$("waitEdit").onclick = () => openReg(true);

/* ---------- registration and editing my details ---------- */
let regPhoto = null, regSex = null, regEdit = false, kidRemoved = [];
async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const S = 600, side = Math.min(img.naturalWidth, img.naturalHeight), w = Math.round(side * 0.8);
    // A passport shape (4:5), centred, from the middle of the picture.
    const sx = (img.naturalWidth - w) / 2, sy = Math.max(0, (img.naturalHeight - side) / 2);
    const c = document.createElement("canvas"); c.width = Math.round(S * 0.8); c.height = S;
    c.getContext("2d").drawImage(img, sx, sy, w, side, 0, 0, c.width, c.height);
    return await new Promise((res) => c.toBlob(res, "image/jpeg", 0.85));
  } finally { URL.revokeObjectURL(url); }
}
$("regFile").addEventListener("change", async (e) => {
  const f = e.target.files && e.target.files[0]; if (!f) return;
  try { regPhoto = await shrink(f); const u = URL.createObjectURL(regPhoto); const a = $("regPhoto"); a.textContent = ""; a.style.backgroundImage = `url("${u}")`; }
  catch (x) { console.error(x); toast(t("failed")); }
});
$("rSex").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; regSex = b.dataset.v; setSeg($("rSex"), regSex); });
function setSeg(g, v) { g.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === v))); }
function kidRow(k) {
  const id = k && k.id ? k.id : "";
  let sex = k && k.sex || null;
  const seg = h("div", { class: "seg", role: "group" },
    h("button", { type: "button", "data-v": "m", text: t("male") }), h("button", { type: "button", "data-v": "f", text: t("female") }));
  setSeg(seg, sex); seg.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; sex = b.dataset.v; setSeg(seg, sex); });
  const me = myPerson();
  const otherId = me ? (me.sex === "m" ? k && k.mother_id : k && k.father_id) : null;
  const otherName = me ? (me.sex === "m" ? k && k.mother_name : k && k.father_name) : "";
  const n = h("input", { maxlength: 120, value: k ? k.full_name : "" });
  const y = h("input", { inputmode: "numeric", maxlength: 4, value: k && k.birth_year ? k.birth_year : "", placeholder: "2010" });
  const u18 = h("input", { type: "checkbox" }); u18.checked = !!(k && k.minor && !k.birth_year);
  const dead = h("input", { type: "checkbox" }); dead.checked = !!(k && k.living === false);
  const on = h("input", { maxlength: 120, value: otherName || "" });
  let sel = null;
  if (F && F.approved) {
    const want = me && me.sex === "m" ? "f" : "m";
    sel = h("select", null, h("option", { value: "", text: t("notListed") }),
      [...people.values()].filter((p) => p.sex === want && p.id !== (me && me.id) && p.status === "approved").sort(sortName)
        .map((p) => h("option", { value: p.id, text: p.full_name + (p.birth_year ? " (" + p.birth_year + ")" : "") })));
    if (otherId) sel.value = otherId;
  }
  const row = h("div", { class: "kid", "data-id": id },
    h("button", { type: "button", class: "linkbtn danger rm", text: t("removeChild"), onclick: () => { if (id) kidRemoved.push(id); row.remove(); } }),
    h("label", { text: t("childName") }), n,
    h("label", { text: t("sex") }), seg,
    h("div", { class: "two" }, h("div", null, h("label", null, h("span", { class: "lb", text: t("birthYear") }), " ", h("span", { class: "opt", text: t("optional") })), y),
      h("div", null, h("label", { class: "check", style: "margin-top:40px" }, u18, h("span", { text: t("under18") })))),
    sel ? [h("label", { text: t("otherParentTree") }), sel] : null,
    h("label", null, h("span", { class: "lb", text: t("otherParent") }), " ", h("span", { class: "opt", text: t("optional") })), on,
    h("label", { class: "check" }, dead, h("span", { text: t("passed") })));
  row._get = () => ({ id, full_name: n.value.trim(), sex: sex || "", birth_year: y.value.trim(), under18: u18.checked, living: !dead.checked,
    other_parent_id: sel ? sel.value : "", other_parent_name: on.value.trim() });
  return row;
}
$("addKidRow").onclick = () => { const r = kidRow(null); $("kidRows").append(r); r.querySelector("input").focus(); };
function openReg(edit) {
  regEdit = !!edit; regPhoto = null; kidRemoved = [];
  const me = myPerson() || null;
  $("regH").textContent = t(edit ? "editH" : "regH"); $("regNote").textContent = t(edit ? "editNote" : "regNote");
  $("rName").value = me ? me.full_name : ""; $("rOther").value = me && me.other_names || "";
  regSex = me && me.sex || null; setSeg($("rSex"), regSex);
  $("rYear").value = me && me.birth_year || ""; $("rBranch").value = me && me.branch || "";
  $("rTown").value = F.town || ""; $("rPhone").value = F.phone || ""; $("rShare").checked = !!F.share_phone;
  const fa = me && me.father_id && people.get(me.father_id), mo = me && me.mother_id && people.get(me.mother_id);
  $("rFather").value = me && me.father_name || ""; $("rMother").value = me && me.mother_name || "";
  $("rFather").disabled = !!fa; $("rMother").disabled = !!mo;
  if (fa) $("rFather").value = t("linkedAs", { n: fa.full_name }); if (mo) $("rMother").value = t("linkedAs", { n: mo.full_name });
  const a = $("regPhoto"); a.style.backgroundImage = ""; a.textContent = "";
  if (me && me.photo_path && photoUrl.get(me.photo_path)) a.style.backgroundImage = `url("${photoUrl.get(me.photo_path)}")`; else a.textContent = initials(me && me.full_name || "?");
  put($("branchList"), ...[...new Set([...people.values()].map((p) => p.branch).filter(Boolean))].sort().map((b) => h("option", { value: b })));
  put($("kidRows"), ...(me ? kidsOf(me.id).filter((k) => k.mine) : []).map(kidRow));
  $("consentBox").hidden = !!F.consented; $("rConsent").checked = false;
  $("regSave").textContent = t(F.consented ? "saveChanges" : "sendDetails");
  $("regCancel").hidden = !F.consented; $("regMsg").textContent = "";
  show("sReg"); texts();
  $("regH").textContent = t(edit ? "editH" : "regH"); $("regNote").textContent = t(edit ? "editNote" : "regNote"); $("regSave").textContent = t(F.consented ? "saveChanges" : "sendDetails");
}
$("regCancel").onclick = () => { if (F.approved) { show("sApp"); route(); } else { show("sWait"); texts(); } };
$("regForm").addEventListener("submit", async (e) => {
  e.preventDefault(); const m = $("regMsg"); m.className = "msg err";
  const name = $("rName").value.trim(), yr = $("rYear").value.trim();
  if (name.length < 2) { m.textContent = t("errName"); $("rName").focus(); return; }
  if (!regSex) { m.textContent = t("errSex"); return; }
  if (yr && !(/^\d{4}$/.test(yr) && +yr >= 1900 && +yr <= NOW_YEAR)) { m.textContent = t("errYear"); $("rYear").focus(); return; }
  const kids = [...$("kidRows").children].map((r) => r._get());
  for (const k of kids) { if (k.full_name.length < 2) { m.textContent = t("errKid"); return; }
    if (k.birth_year && !(/^\d{4}$/.test(k.birth_year) && +k.birth_year >= 1900 && +k.birth_year <= NOW_YEAR)) { m.textContent = t("errYear"); return; } }
  if (!F.consented && !$("rConsent").checked) { m.textContent = t("errConsent"); $("rConsent").focus(); return; }
  $("regSave").disabled = true; m.className = "msg"; m.textContent = t("loading");
  try {
    const first = !F.person_id;
    let photo_path = "";
    const me = myPerson();
    if (regPhoto) {
      const path = uid + "/" + Date.now() + ".jpg";
      const up = await sb.storage.from("photos").upload(path, regPhoto, { contentType: "image/jpeg", upsert: false });
      if (up.error) { m.className = "msg err"; m.textContent = t("failed") + det(up.error); return; }
      photo_path = path;
    }
    const r = await sb.rpc("save_me", { p: { full_name: name, other_names: $("rOther").value, sex: regSex, birth_year: yr, branch: $("rBranch").value,
      town: $("rTown").value, phone: $("rPhone").value, share_phone: $("rShare").checked, photo_path,
      father_name: $("rFather").disabled ? "" : $("rFather").value, mother_name: $("rMother").disabled ? "" : $("rMother").value, consent: $("rConsent").checked } });
    if (r.error) { m.className = "msg err"; m.textContent = t("failed") + det(r.error); return; }
    if (photo_path && me && me.photo_path && me.photo_path.startsWith(uid + "/")) sb.storage.from("photos").remove([me.photo_path]).then(() => {}, () => {});
    for (const id of kidRemoved) { const x = await sb.rpc("remove_child", { child: id }); if (x.error) toast(det(x.error).replace(/^ \(|\)$/g, "")); }
    for (const k of kids) { const x = await sb.rpc("save_child", { p: k }); if (x.error) { m.className = "msg err"; m.textContent = t("failed") + det(x.error); return; } }
    if (first && !F.approved) notify("joined");
    m.textContent = ""; toast(t("saved"));
    await load();
  } finally { $("regSave").disabled = false; }
});

/* ---------- views ---------- */
const VIEWS = { home: "vHome", tree: "vTree", members: "vMembers", about: "vAbout", me: "vMe" };
function route() {
  if (!F || !F.approved) return;
  const k = (location.hash || "#home").slice(1); const v = VIEWS[k] || "vHome";
  Object.values(VIEWS).forEach((x) => { $(x).hidden = x !== v; });
  document.querySelectorAll("#nav a").forEach((a) => { if (a.dataset.v === v) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  render();
}
window.addEventListener("hashchange", () => { closeSheet(); route(); window.scrollTo(0, 0); });
function render() {
  if (!F || !F.approved || $("sApp").hidden) return;
  const pend = isAdmin() ? (F.pending || []).filter((x) => x.person_id).length + (F.flags || []).length : 0;
  $("dotMe").hidden = !pend; $("dotMe").textContent = pend;
  const v = Object.values(VIEWS).find((x) => !$(x).hidden) || "vHome";
  ({ vHome: renderHome, vTree: renderTree, vMembers: renderMembers, vAbout: renderAbout, vMe: renderMe })[v]();
  texts();
}

/* Home: meetings and notices */
function rsvpBox(mt) {
  const mine = rsvps.find((r) => r.meeting_id === mt.id && r.user_id === uid);
  const y = rsvps.filter((r) => r.meeting_id === mt.id && r.answer === "yes").length, mb = rsvps.filter((r) => r.meeting_id === mt.id && r.answer === "maybe").length;
  const set = async (ans) => {
    const r = mine && mine.answer === ans ? await sb.from("rsvps").delete().eq("meeting_id", mt.id).eq("user_id", uid)
      : await sb.from("rsvps").upsert({ meeting_id: mt.id, user_id: uid, answer: ans }, { onConflict: "meeting_id,user_id" });
    if (!ok(r)) return; const v = await sb.from("rsvps").select("*"); if (ok(v)) rsvps = v.data; render();
  };
  return [h("div", { class: "rsvp", role: "group" },
    ["yes", "maybe", "no"].map((a) => h("button", { type: "button", "aria-pressed": String(!!mine && mine.answer === a), onclick: () => set(a), text: t(a === "yes" ? "going" : a === "maybe" ? "maybe" : "notGoing") }))),
    h("p", { class: "sub", style: "margin-top:8px", text: t("coming", { y, m: mb }) })];
}
function meetingCard(mt, past) {
  return h("article", { class: "card meet" },
    mt.cancelled ? h("span", { class: "tag urgent", text: t("cancelled") }) : null,
    h("h3", { text: mt.title }),
    h("p", { class: "when", text: whenTxt(mt.starts_at) }), h("p", { class: "sub", text: t("lagosTime") }),
    mt.place ? h("p", { style: "margin-top:6px", text: "📍 " + mt.place }) : null,
    mt.notes ? h("p", { style: "margin-top:8px", text: mt.notes }) : null,
    !past && !mt.cancelled ? rsvpBox(mt) : null,
    isAdmin() ? h("div", { class: "foot" },
      !past && !mt.cancelled ? h("button", { class: "linkbtn danger", type: "button", text: t("cancelMeeting"), onclick: async () => {
        if (!confirm(t("cancelQ"))) return; const r = await sb.from("meetings").update({ cancelled: true }).eq("id", mt.id); if (!ok(r)) return; notify("meeting", mt.id); await loadContent(); render(); } }) : h("span"),
      h("button", { class: "linkbtn danger", type: "button", text: t("del"), onclick: async () => { if (!confirm(t("delQ"))) return; const r = await sb.from("meetings").delete().eq("id", mt.id); if (!ok(r)) return; await loadContent(); render(); } })) : null);
}
function noticeCard(n) {
  return h("article", { class: "card" },
    n.category !== "general" ? h("span", { class: "tag " + n.category, text: t(n.category) }) : null,
    h("h3", { text: n.title }), n.body ? h("p", { text: n.body }) : null,
    h("div", { class: "foot" }, h("span", { class: "sub", text: ago(n.posted_at) }),
      isAdmin() ? h("button", { class: "linkbtn danger", type: "button", text: t("del"), onclick: async () => { if (!confirm(t("delQ"))) return; const r = await sb.from("notices").delete().eq("id", n.id); if (!ok(r)) return; await loadContent(); render(); } }) : null));
}
function renderHome() {
  const v = $("vHome"); const now = Date.now() - 3 * 3600e3;
  const up = meetings.filter((m) => Date.parse(m.starts_at) >= now).sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at));
  const past = meetings.filter((m) => Date.parse(m.starts_at) < now);
  const waiting = isAdmin() ? (F.pending || []).filter((x) => x.person_id).length : 0;
  put(v, 
    pushBannerEl(),
    waiting ? h("div", { class: "banner" }, h("p", { text: t("pendingBanner", { n: waiting }) }), h("a", { class: "btn small", href: "#me", text: t("review") })) : null,
    isAdmin() ? h("div", { class: "two", style: "margin-bottom:8px" },
      h("button", { class: "btn small", type: "button", onclick: noticeForm, text: t("postNotice") }),
      h("button", { class: "btn small gold", type: "button", onclick: meetingForm, text: t("planMeeting") })) : null,
    h("h2", { text: t("meetingsH") }),
    up.length ? h("div", { class: "cards" }, up.map((m) => meetingCard(m, false))) : h("p", { class: "empty", text: t("noMeetings") }),
    h("h2", { style: "margin-top:24px", text: t("noticesH") }),
    notices.length ? h("div", { class: "cards" }, notices.map(noticeCard)) : h("p", { class: "empty", text: t("noNotices") }),
    past.length ? h("details", { class: "more", style: "margin-top:16px" }, h("summary", { text: t("pastMeetings") }), h("div", { class: "cards" }, past.map((m) => meetingCard(m, true)))) : null);
}
function noticeForm() {
  const ti = h("input", { maxlength: 120 }), bo = h("textarea", { maxlength: 4000 }), msg = h("p", { class: "msg err", role: "status" });
  const cat = h("select", null, ["general", "urgent", "celebration", "remembrance"].map((c) => h("option", { value: c, text: t(c) })));
  openSheet(h("h2", { text: t("postNotice") }),
    h("form", { onsubmit: async (e) => { e.preventDefault(); if (ti.value.trim().length < 2) { msg.textContent = t("errTitle"); ti.focus(); return; }
      const r = await sb.from("notices").insert({ title: ti.value.trim(), body: bo.value.trim() || null, category: cat.value, posted_by: uid }).select().single();
      if (r.error) { msg.textContent = t("failed") + det(r.error); return; }
      notify("notice", r.data.id); closeSheet(); toast(t("posted")); await loadContent(); render(); } },
      h("label", { text: t("title") }), ti, h("label", { text: t("details") }), bo, h("label", { text: t("category") }), cat,
      h("button", { class: "btn wide", type: "submit", text: t("post") }), msg));
}
function meetingForm() {
  const ti = h("input", { maxlength: 120, value: lang === "yo" ? "Ìpàdé ìdílé" : "Family meeting" }), d = h("input", { type: "date" }), tm = h("input", { type: "time", value: "16:00" });
  const pl = h("input", { maxlength: 200, value: F.settings && F.settings.meeting_place || "" }), no = h("textarea", { maxlength: 4000 }), msg = h("p", { class: "msg err", role: "status" });
  openSheet(h("h2", { text: t("planMeeting") }),
    h("form", { onsubmit: async (e) => { e.preventDefault(); if (ti.value.trim().length < 2) { msg.textContent = t("errTitle"); return; }
      if (!d.value || !tm.value) { msg.textContent = t("errDate"); return; }
      const starts = new Date(d.value + "T" + tm.value + ":00+01:00").toISOString();
      const r = await sb.from("meetings").insert({ title: ti.value.trim(), starts_at: starts, place: pl.value.trim() || null, notes: no.value.trim() || null, posted_by: uid }).select().single();
      if (r.error) { msg.textContent = t("failed") + det(r.error); return; }
      notify("meeting", r.data.id); closeSheet(); toast(t("meetingSaved")); await loadContent(); render(); } },
      h("label", { text: t("title") }), ti, h("div", { class: "two" }, h("div", null, h("label", { text: t("date") }), d), h("div", null, h("label", { text: t("time") }), tm)),
      h("label", { text: t("place") }), pl, h("label", null, h("span", { class: "lb", text: t("notes") }), " ", h("span", { class: "opt", text: t("optional") })), no,
      h("button", { class: "btn wide gold", type: "submit", text: t("post") }), msg));
}

/* Tree */
function descCount(id, seen = new Set()) { if (seen.has(id)) return 0; seen.add(id); let n = 0; for (const k of kidsOf(id)) n += 1 + descCount(k.id, seen); return n; }
function roots() {
  return [...people.values()].filter((p) => p.status === "approved" && !(p.father_id && people.has(p.father_id)) && !(p.mother_id && people.has(p.mother_id)))
    .map((p) => ({ p, n: descCount(p.id) })).sort((a, b) => b.n - a.n || sortName(a.p, b.p));
}
function nodeBtn(p) {
  return h("button", { class: "node" + (p.living ? "" : " memory"), type: "button", onclick: (e) => { e.preventDefault(); openPerson(p.id); } },
    avatar(p), h("span", null, h("b", { text: p.full_name }), h("span", { class: "sub", style: "display:block", text: nameLine(p) })));
}
function branchEl(p, depth, seen) {
  if (seen.has(p.id)) return h("li", null, nodeBtn(p));
  seen.add(p.id);
  const kids = kidsOf(p.id);
  if (!kids.length) return h("li", null, nodeBtn(p));
  // Group the children by their other parent, so half-siblings read clearly.
  const groups = new Map();
  for (const k of kids) {
    const oid = k.father_id === p.id ? k.mother_id : k.father_id, oname = k.father_id === p.id ? k.mother_name : k.father_name;
    const key = oid || (oname ? "n:" + oname.toLowerCase() : "?");
    if (!groups.has(key)) groups.set(key, { label: oid && people.get(oid) ? people.get(oid).full_name : oname || null, oid, kids: [] });
    groups.get(key).kids.push(k);
  }
  const inner = [];
  for (const g of groups.values()) {
    if (groups.size > 1 || g.label) inner.push(h("li", { class: "withp" }, g.oid ? h("button", { class: "linkbtn", type: "button", style: "min-height:32px;padding:0", onclick: () => openPerson(g.oid), text: t("withP", { n: g.label }) }) : (g.label ? t("withP", { n: g.label }) : t("withUnknown"))));
    for (const k of g.kids) inner.push(branchEl(k, depth + 1, seen));
  }
  const d = h("details", depth < 2 ? { open: true } : null, h("summary", null, h("span", { class: "tog", "aria-hidden": "true", text: "›" }), nodeBtn(p)), h("ul", null, inner));
  return h("li", null, d);
}
function spousesOf(p) {
  // A husband or wife is the other parent of this person's children, as family members recorded them.
  const m = new Map();
  for (const u of unionsOf(p.id)) {
    const key = u.p ? u.p.id : "n:" + u.name.trim().toLowerCase();
    if (!m.has(key)) m.set(key, { p: u.p, name: u.name, kids: [], union: u.id });
  }
  for (const k of kidsOf(p.id)) {
    const oid = k.father_id === p.id ? k.mother_id : k.father_id, oname = k.father_id === p.id ? k.mother_name : k.father_name;
    const op = oid && people.get(oid);
    const key = op ? op.id : (oname ? "n:" + oname.trim().toLowerCase() : "?");
    if (!m.has(key)) m.set(key, { p: op || null, name: op ? op.full_name : (oname || null), kids: [] });
    m.get(key).kids.push(k);
  }
  return [...m.values()].sort((x, y) => (x.name ? 0 : 1) - (y.name ? 0 : 1));
}
function siblingsOf(p) {
  return [...people.values()].filter((x) => x.id !== p.id && ((p.father_id && x.father_id === p.father_id) || (p.mother_id && x.mother_id === p.mother_id)))
    .sort((a, b) => (a.birth_year || 9999) - (b.birth_year || 9999) || sortName(a, b));
}
function focusOn(id) { treeRoot = id; ls.set("kf.root", id); renderTree(); texts(); const v = $("vTree"); if (v.scrollIntoView) v.scrollIntoView({ block: "start" }); }
function ocBox(p, o) {
  o = o || {};
  if (!p) return h("div", { class: "ocb ghost" + (o.small ? " small" : "") }, h("span", { class: "ocn", text: o.name ? o.name : t("unknown") }), o.name ? h("span", { class: "sub", text: t("notLinked") }) : null);
  const n = kidsOf(p.id).length;
  const bits = [p.birth_year, p.minor && !p.birth_year ? t("minor") : null, p.living ? null : t("memory"), !o.small && n ? (n === 1 ? t("oneKid") : t("nKids", { n })) : null].filter(Boolean).join(" · ");
  return h("button", { type: "button", class: "ocb" + (o.focus ? " focus" : "") + (o.small ? " small" : "") + (p.living ? "" : " memory"),
      onclick: () => (o.focus ? openPerson(p.id) : focusOn(p.id)) },
    avatar(p), h("span", { class: "ocn", text: p.full_name }), bits ? h("span", { class: "sub", text: bits }) : null);
}
function parentCol(p, typed, role) {
  const gps = p ? [p.father_id, p.mother_id].map((id) => people.get(id)).filter(Boolean) : [];
  return h("div", { class: "occol" },
    gps.length ? [h("div", { class: "ocgp" }, gps.map((g) => ocBox(g, { small: true }))), h("div", { class: "ocv short" })] : null,
    h("div", { class: "ocrole", text: t(role) }), ocBox(p, { name: typed }));
}
function renderTree() {
  const v = $("vTree");
  if (!people.size) { put(v, h("h2", { text: t("treeH") }), h("p", { class: "empty", text: t("noTree") })); return; }
  if (!treeRoot || !people.has(treeRoot)) { const rs = roots(); treeRoot = F.person_id && people.has(F.person_id) ? F.person_id : rs.length ? rs[0].p.id : [...people.keys()][0]; }
  const f = people.get(treeRoot);
  const q = h("input", { type: "search", placeholder: t("findPerson"), "aria-label": t("findPerson"), autocomplete: "off" });
  const res = h("ul", { class: "people" });
  q.addEventListener("input", () => {
    const s = q.value.trim().toLowerCase(); if (!s) { put(res); return; }
    const hits = [...people.values()].filter((p) => (p.full_name + " " + (p.other_names || "")).toLowerCase().includes(s)).sort(sortName).slice(0, 20);
    put(res, hits.length ? hits.map((p) => h("li", null, h("button", { class: "prow", type: "button", onclick: () => focusOn(p.id) }, avatar(p), h("span", null, h("b", { text: p.full_name }), h("span", { class: "sub", text: nameLine(p) })))))
      : h("li", { class: "sub", style: "padding:10px 0", text: t("noMatch") }));
  });
  const fa = people.get(f.father_id), mo = people.get(f.mother_id);
  const hasParents = fa || mo || f.father_name || f.mother_name;
  const sp = spousesOf(f), named = sp.filter((x) => x.name);
  const chart = h("div", { class: "oc" },
    hasParents ? [h("div", { class: "ocrow" }, parentCol(fa, f.father_name, "father"), h("span", { class: "ocring", "aria-hidden": "true" }), parentCol(mo, f.mother_name, "mother")), h("div", { class: "ocv" })] : null,
    h("div", { class: "ocrow" }, h("div", { class: "occol" }, named.length ? h("div", { class: "ocrole", text: " " }) : null, ocBox(f, { focus: true })),
      named.map((x) => [h("span", { class: "ocring", "aria-hidden": "true" }), h("div", { class: "occol" }, h("div", { class: "ocrole", text: t("spouse") }), ocBox(x.p, { name: x.name }))])),
    sp.some((x) => x.kids.length) ? [h("div", { class: "ocv" }), h("div", { class: "ocgroups" }, sp.filter((x) => x.kids.length).map((x, i, kg) => h("div", { class: "ocgroup" },
      kg.length > 1 ? [h("div", { class: "ocrole", text: x.name ? t("withP", { n: x.name }) : t("withUnknown") }), h("div", { class: "ocv short" })] : null,
      h("div", { class: "ockids" }, x.kids.map((k) => h("div", { class: "occ" }, ocBox(k)))))))] : null);
  const wrap = h("div", { class: "ocwrap" }, chart);
  const sibs = siblingsOf(f);
  const rs = roots();
  const jump = h("select", { "aria-label": t("jumpTo"), onchange: () => { if (jump.value) focusOn(jump.value); } }, h("option", { value: "", text: t("jumpTo") + "…" }),
    rs.map(({ p, n }) => h("option", { value: p.id, text: p.full_name + (n ? " · " + t("people", { n: n + 1 }) : "") })));
  const me = myPerson();
  put(v, h("h2", { text: t("treeH") }), q, res, wrap,
    h("p", { class: "note", style: "text-align:center", text: t("tapHint") }),
    sibs.length ? [h("h3", { text: t("siblings") }), h("div", { class: "occhips" }, sibs.map((x) => ocBox(x, { small: true })))] : null,
    h("div", { class: "two", style: "margin-top:16px" }, jump, me && me.id !== f.id ? h("button", { class: "btn small ghost", type: "button", text: t("goMe"), onclick: () => focusOn(me.id) }) : h("span")),
    h("details", { class: "more", style: "margin-top:16px" }, h("summary", { text: t("wholeList") }),
      h("div", { class: "tree" }, rs.map((r) => h("ul", null, branchEl(r.p, 0, new Set()))))));
  const center = () => { const b = wrap.querySelector(".ocb.focus"); if (b && wrap.clientWidth) wrap.scrollLeft = Math.max(0, b.offsetLeft + b.offsetWidth / 2 - wrap.clientWidth / 2); };
  (window.requestAnimationFrame || setTimeout)(center);
}

/* One person */
function personLink(id, typed) {
  const p = id && people.get(id);
  if (p) return h("button", { class: "linkbtn", type: "button", style: "padding:0;min-height:36px", onclick: () => openPerson(p.id), text: p.full_name });
  if (typed) return h("span", { text: t("notInTree", { n: typed }) });
  return h("span", { class: "sub", text: t("notGiven") });
}
function openPerson(id) {
  const p = people.get(id); if (!p) return;
  const kids = kidsOf(p.id); const wa = waNumber(p.phone);
  const flagBox = h("div", { hidden: true });
  const note = h("textarea", { maxlength: 1000 }), fmsg = h("p", { class: "msg", role: "status" });
  flagBox.append(h("p", { class: "note", text: t("suggestNote") }), note, h("button", { class: "btn wide", type: "button", text: t("send"), onclick: async () => {
    if (note.value.trim().length < 2) return; const r = await sb.rpc("raise_flag", { person: p.id, note: note.value.trim() }); if (!ok(r)) return; closeSheet(); toast(t("sent")); reloadFamily(); } }), fmsg);
  const adminIds = new Set(F.admins || []);
  openSheet(
    h("div", { style: "display:flex;gap:16px;align-items:center;margin-top:8px" }, avatar(p, "xl"),
      h("div", null, h("h2", { text: p.full_name }), p.other_names ? h("p", { class: "sub", style: "margin:0", text: p.other_names }) : null,
        h("p", { class: "sub", style: "margin:4px 0 0", text: nameLine(p) }), adminIds.has(p.id) ? h("span", { class: "tag", text: t("isAdmin") }) : null)),
    p.town ? h("p", { text: t("lives", { t: p.town }) }) : null,
    p.phone ? h("div", { class: "two", style: "margin:10px 0" }, h("a", { class: "btn small ghost", href: "tel:" + p.phone.replace(/[^\d+]/g, ""), text: "📞 " + t("call") }),
      wa ? h("a", { class: "btn small ghost", href: "https://wa.me/" + wa, target: "_blank", rel: "noopener", text: t("whatsapp") }) : h("span")) : null,
    h("div", { class: "panel" },
      h("p", { style: "margin:0" }, h("b", { text: t("father") + ": " }), personLink(p.father_id, p.father_name)),
      h("p", { style: "margin:4px 0 0" }, h("b", { text: t("mother") + ": " }), personLink(p.mother_id, p.mother_name)),
      spouseLines(p),
      kids.length ? [h("p", { style: "margin:10px 0 0" }, h("b", { text: t("children") + " (" + kids.length + ")" })), h("ul", { style: "margin:4px 0 0;padding-left:20px" }, kids.map((k) => h("li", null, personLink(k.id))))] : null),
    h("button", { class: "btn wide", type: "button", text: t("showFromHere"), onclick: () => { treeRoot = p.id; ls.set("kf.root", treeRoot); closeSheet(); if (location.hash !== "#tree") location.hash = "#tree"; else renderTree(); } }),
    canSpouse(p) ? h("button", { class: "btn wide ghost", type: "button", text: t("addSpouse"), onclick: () => spouseForm(p) }) : null,
    h("button", { class: "btn wide ghost", type: "button", text: t("suggest"), onclick: () => { flagBox.hidden = false; note.focus(); } }), flagBox,
    isAdmin() ? h("button", { class: "btn wide ghost", type: "button", text: t("editPerson"), onclick: () => personForm(p) }) : null);
}

/* Husbands and wives */
const canSpouse = (p) => unions !== null && p && (p.id === F.person_id || isAdmin());
function spouseLines(p) {
  const list = unionsOf(p.id), recorded = new Set(list.map((u) => (u.p ? u.p.id : "n:" + u.name.toLowerCase())));
  const fromKids = spousesOf(p).filter((x) => x.name && !recorded.has(x.p ? x.p.id : "n:" + x.name.trim().toLowerCase()));
  if (!list.length && !fromKids.length) return null;
  return h("p", { style: "margin:4px 0 0" }, h("b", { text: t("spouse") + ": " }),
    list.map((u, i) => [i ? ", " : "", u.p ? personLink(u.p.id) : h("span", { text: t("notInTree", { n: u.name }) }),
      canSpouse(p) ? h("button", { class: "linkbtn danger", type: "button", style: "min-height:32px;padding:0 6px", "aria-label": t("removeSpouse") + " " + u.name, text: "×", onclick: async () => {
        if (!confirm(t("removeSpouseQ", { n: u.name }))) return; const r = await sb.rpc("remove_spouse", { union_id: u.id }); if (!ok(r)) return; await reloadFamily(); openPerson(p.id); } }) : null]),
    fromKids.map((x, i) => [list.length || i ? ", " : "", x.p ? personLink(x.p.id) : h("span", { text: x.name })]));
}
function spouseForm(p) {
  const already = new Set(unionsOf(p.id).map((u) => u.p && u.p.id).filter(Boolean));
  const want = p.sex === "m" ? "f" : p.sex === "f" ? "m" : null;
  const cands = [...people.values()].filter((x) => x.id !== p.id && x.status === "approved" && !already.has(x.id))
    .sort((a, b) => (want ? (a.sex === want ? 0 : 1) - (b.sex === want ? 0 : 1) : 0) || sortName(a, b));
  const sel = h("select", null, h("option", { value: "", text: t("notListed") }), cands.map((x) => h("option", { value: x.id, text: x.full_name + (x.birth_year ? " (" + x.birth_year + ")" : "") })));
  const nm = h("input", { maxlength: 120 }), msg = h("p", { class: "msg err", role: "status" });
  openSheet(h("h2", { text: t("addSpouse") }), h("p", { class: "note", text: t("spouseNote", { n: p.full_name }) }),
    h("form", { onsubmit: async (e) => { e.preventDefault();
      if (!sel.value && nm.value.trim().length < 2) { msg.textContent = t("errSpouse"); nm.focus(); return; }
      const r = await sb.rpc("save_spouse", { person: p.id, other_id: sel.value || null, other_name: sel.value ? null : nm.value.trim() });
      if (r.error) { msg.textContent = t("failed") + det(r.error); return; }
      toast(t("saved")); await reloadFamily(); openPerson(p.id); } },
      h("label", { text: t("spouseInTree") }), sel,
      h("label", null, h("span", { class: "lb", text: t("spouseName") }), " ", h("span", { class: "opt", text: t("notInTreeShort") })), nm,
      h("button", { class: "btn wide", type: "submit", text: t("save") }), msg));
}

/* Admin: add or edit a person in the tree */
function personForm(p) {
  const edit = !!p; p = p || {};
  const fields = {};
  const inp = (k, attrs) => (fields[k] = h("input", { maxlength: 120, ...attrs, value: p[k] == null ? "" : p[k] }));
  let sex = p.sex || null; const seg = h("div", { class: "seg", role: "group" }, h("button", { type: "button", "data-v": "m", text: t("male") }), h("button", { type: "button", "data-v": "f", text: t("female") }));
  setSeg(seg, sex); seg.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { sex = b.dataset.v; setSeg(seg, sex); } });
  const pick = (want, cur) => { const s = h("select", null, h("option", { value: "", text: t("none") }),
    [...people.values()].filter((x) => x.sex === want && x.id !== p.id).sort(sortName).map((x) => h("option", { value: x.id, text: x.full_name + (x.birth_year ? " (" + x.birth_year + ")" : "") }))); s.value = cur || ""; return s; };
  const fs = pick("m", p.father_id), ms = pick("f", p.mother_id);
  const dead = h("input", { type: "checkbox" }); dead.checked = p.living === false;
  const u18 = h("input", { type: "checkbox" }); u18.checked = !!(p.minor && !p.birth_year);
  const msg = h("p", { class: "msg err", role: "status" });
  const quick = (typed, s, which) => typed && !s.value ? h("button", { class: "btn small ghost", type: "button", style: "margin-top:8px", text: t(which === "f" ? "addAsFather" : "addAsMother", { n: typed }), onclick: async () => {
    const r = await sb.rpc("admin_add_person", { p: { full_name: typed, sex: which === "f" ? "m" : "f" } }); if (!ok(r)) return;
    const r2 = await sb.rpc("admin_edit_person", { pid: p.id, p: which === "f" ? { father_id: r.data } : { mother_id: r.data } }); if (!ok(r2)) return;
    await reloadFamily(); personForm(people.get(p.id)); } }) : null;
  const hasAcct = edit && p.has_account, isAdm = (F.admins || []).includes(p.id);
  openSheet(h("h2", { text: edit ? p.full_name : t("addPerson") }), edit ? null : h("p", { class: "note", text: t("addPersonNote") }),
    h("form", { onsubmit: async (e) => { e.preventDefault();
      const body = { full_name: fields.full_name.value.trim(), other_names: fields.other_names.value, sex: sex || "", birth_year: fields.birth_year.value.trim(),
        living: !dead.checked, branch: fields.branch.value, father_id: fs.value, mother_id: ms.value };
      if (body.full_name.length < 2) { msg.textContent = t("errName"); return; }
      if (body.birth_year && !/^\d{4}$/.test(body.birth_year)) { msg.textContent = t("errYear"); return; }
      const r = edit ? await sb.rpc("admin_edit_person", { pid: p.id, p: body }) : await sb.rpc("admin_add_person", { p: { ...body, under18: u18.checked } });
      if (r.error) { msg.textContent = t("failed") + det(r.error); return; }
      closeSheet(); toast(t("saved")); await reloadFamily(); } },
      h("label", { text: t("fullName") }), inp("full_name"),
      h("label", { text: t("otherNames") }), inp("other_names", { maxlength: 200 }),
      h("label", { text: t("sex") }), seg,
      h("label", { text: t("birthYear") }), inp("birth_year", { inputmode: "numeric", maxlength: 4 }),
      edit ? null : h("label", { class: "check" }, u18, h("span", { text: t("under18") })),
      h("label", { text: t("branch") }), inp("branch", { maxlength: 80 }),
      h("label", { text: t("father") }), fs, quick(p.father_name, fs, "f"),
      h("label", { text: t("mother") }), ms, quick(p.mother_name, ms, "m"),
      h("label", { class: "check" }, dead, h("span", { text: t("passed") })),
      h("button", { class: "btn wide", type: "submit", text: t("save") }), msg),
    hasAcct ? h("button", { class: "btn wide ghost", type: "button", text: t(isAdm ? "removeAdmin" : "makeAdmin"), onclick: async () => {
      const r = await sb.rpc("admin_set_role", { member_person: p.id, make_admin: !isAdm }); if (!ok(r)) return; closeSheet(); toast(t("saved")); await reloadFamily(); } }) : null,
    edit && !hasAcct ? h("button", { class: "btn wide danger", type: "button", text: t("removePerson"), onclick: async () => {
      if (!confirm(t("removePersonQ"))) return; const r = await sb.rpc("admin_remove_person", { pid: p.id }); if (!ok(r)) return; closeSheet(); await reloadFamily(); } }) : null);
}

/* Members directory */
function renderMembers() {
  const v = $("vMembers");
  const all = [...people.values()].filter((p) => p.has_account && p.status === "approved").sort(sortName);
  const branches = [...new Set(all.map((p) => p.branch).filter(Boolean))].sort();
  const q = h("input", { type: "search", placeholder: t("search"), "aria-label": t("search"), autocomplete: "off" });
  const br = h("select", { "aria-label": t("branch") }, h("option", { value: "", text: t("allBranches") }), branches.map((b) => h("option", { value: b, text: b })));
  const list = h("ul", { class: "people" });
  const draw = () => {
    const s = q.value.trim().toLowerCase();
    const rows = all.filter((p) => (!br.value || p.branch === br.value) && (!s || (p.full_name + " " + (p.other_names || "") + " " + (p.town || "")).toLowerCase().includes(s)));
    put(list, ...rows.map((p) => { const wa = waNumber(p.phone);
      return h("li", null, h("div", { class: "prow" },
        h("button", { type: "button", style: "display:flex;gap:12px;align-items:center;background:none;border:0;padding:0;text-align:left;cursor:pointer;flex:1;color:inherit", onclick: () => openPerson(p.id) },
          avatar(p), h("span", null, h("b", { text: p.full_name }), h("span", { class: "sub", text: [p.town, p.branch].filter(Boolean).join(" · ") }))),
        p.phone ? h("span", { class: "acts" }, h("a", { class: "iconbtn", href: "tel:" + p.phone.replace(/[^\d+]/g, ""), "aria-label": t("call") + " " + p.full_name, text: "📞" }),
          wa ? h("a", { class: "iconbtn", href: "https://wa.me/" + wa, target: "_blank", rel: "noopener", "aria-label": t("whatsapp") + " " + p.full_name, text: "💬" }) : null) : null)); }));
    if (!rows.length) put(list, h("li", { class: "sub", style: "padding:12px 0", text: t("noMatch") }));
  };
  q.addEventListener("input", draw); br.addEventListener("change", draw); draw();
  put(v, h("h2", { text: t("membersH") }), h("p", { class: "note", text: t("members", { n: all.length }) + " · " + t("people", { n: people.size }) }),
    h("div", { class: "two" }, q, br), list);
}

/* Heritage */
const SOURCES = [
  ["Water House (Lagos), Wikipedia", "https://en.wikipedia.org/wiki/Water_House"],
  ["Candido Da Rocha, Wikipedia", "https://en.wikipedia.org/wiki/Candido_Da_Rocha"],
  ["10 historic streets in Lagos, Discover Lagos", "https://www.discoverlagos.ng/post/10-historic-streets-in-lagos-every-resident-should-know"],
  ["History of Lagos, Wikipedia", "https://en.wikipedia.org/wiki/History_of_Lagos"],
];
function renderAbout() {
  const v = $("vAbout"); const s = F.settings || {};
  const story = s.story ? h("div", { class: "card" }, s.story.split(/\n{2,}/).map((para) => h("p", { style: "margin:0 0 12px", text: para }))) : h("p", { class: "empty", text: t("storyEmpty") });
  put(v, 
    h("div", { class: "hero" }, h("h2", { text: s.family_name || t("appName") }), h("p", { text: t("tagline") })),
    h("h3", { text: t("storyH") }), story,
    isAdmin() ? h("button", { class: "btn small ghost", type: "button", style: "margin-top:10px", text: t("editStory"), onclick: storyForm }) : null,
    h("h3", { text: t("streetH") }),
    h("div", { class: "card" },
      h("p", { style: "margin:0 0 10px", text: "Kakawa Street is one of the old streets of Lagos Island." }),
      h("p", { style: "margin:0 0 10px", text: "It is home to the Water House, a Brazilian-style house from the 1800s built for João Esan da Rocha. He was taken as a slave as a boy, and his son Candido da Rocha was born in Bahia, Brazil. The house was known for the well in its backyard, and Candido ran a public water supply in Lagos in the 1920s." }),
      h("p", { style: "margin:0 0 10px", text: "Discover Lagos describes Kakawa Street as home to some of Nigeria's earliest banks." }),
      h("p", { class: "sub", style: "margin:0", text: "The Kakawa (Woduba) family's own history, including its link to the street, isn't in published sources yet. The family story above is the place for the elders to record it." })),
    h("ul", { class: "src" }, SOURCES.map(([n, u]) => h("li", null, h("a", { href: u, target: "_blank", rel: "noopener", text: n })))),
    h("h3", { text: t("privacyH") }), h("p", { text: t("privacyText") }));
}
function storyForm() {
  const ta = h("textarea", { maxlength: 20000, style: "min-height:260px" }); ta.value = (F.settings && F.settings.story) || "";
  openSheet(h("h2", { text: t("editStory") }), ta, h("button", { class: "btn wide", type: "button", text: t("save"), onclick: async () => {
    const r = await sb.rpc("admin_settings", { p: { story: ta.value } }); if (!ok(r)) return; closeSheet(); toast(t("saved")); await reloadFamily(); } }));
}

/* Me (and admin tools) */
function renderMe() {
  const v = $("vMe"); const me = myPerson();
  const box = h("div");
  renderPush(box);
  const parts = [
    me ? h("div", { class: "panel", style: "display:flex;gap:14px;align-items:center" }, avatar(me, "lg"),
      h("div", null, h("b", { text: me.full_name }), h("span", { class: "sub", style: "display:block", text: nameLine(me) }), isAdmin() ? h("span", { class: "tag", text: t("admin") }) : null)) : null,
    h("button", { class: "btn wide", type: "button", text: t("editDetails") + " · " + t("yourChildren"), onclick: () => openReg(true) }),
    me && canSpouse(me) ? h("button", { class: "btn wide ghost", type: "button", text: t("mySpouse"), onclick: () => openPerson(me.id) }) : null,
    isAdmin() ? adminPanel() : null,
    h("h3", { text: t("pushH") }), box,
    h("h3", { text: t("language") }), h("div", { class: "seg" }, ["en", "yo"].map((l) => h("button", { type: "button", "aria-pressed": String(lang === l), text: l === "en" ? "English" : "Yorùbá", onclick: () => { lang = l; ls.set("kf.lang", l); texts(); render(); } }))),
    h("h3", { text: t("moveH") }), h("p", { class: "note", text: t("moveNote") }), h("button", { class: "btn ghost", type: "button", text: t("getCode"), onclick: phoneCode }),
    h("details", { class: "more", style: "margin-top:24px" }, h("summary", { text: t("leaveH") }), h("p", { class: "note", text: t("leaveNote") }),
      h("button", { class: "btn danger", type: "button", text: t("leave"), onclick: leave })),
  ];
  put(v, h("h2", { text: t("meH") }), ...parts);
}
async function phoneCode() {
  const r = await sb.rpc("make_phone_code"); if (!ok(r)) return; const c = String(r.data || "");
  openSheet(h("h2", { text: t("phoneCode") }), h("p", { class: "code", text: c.slice(0, 4) + " " + c.slice(4) }), h("p", { text: t("codeShowNote") }),
    h("button", { class: "btn wide", type: "button", text: t("done"), onclick: closeSheet }));
}
async function leave() {
  if (!confirm(t("leaveQ"))) return;
  const me = myPerson();
  if (me && me.photo_path && me.photo_path.startsWith(uid + "/")) await sb.storage.from("photos").remove([me.photo_path]);
  const r = await sb.rpc("delete_me"); if (!ok(r)) return;
  try { const reg = await navigator.serviceWorker.ready; const s = await reg.pushManager.getSubscription(); if (s) await s.unsubscribe(); } catch (e) {}
  await sb.auth.signOut(); F = null; if (chan) { sb.removeChannel(chan); chan = null; }
  toast(t("left")); showJoin();
}
function adminPanel() {
  const pend = (F.pending || []).filter((x) => x.person_id), flags = F.flags || [];
  const code = F.settings && F.settings.join_code, link = APP + "?join=" + encodeURIComponent(code || "");
  const inviteTxt = t("invite", { l: link, c: code });
  const others = [...people.values()].filter((p) => p.status === "approved" && !p.has_account).sort(sortName);
  return h("div", { class: "panel", style: "margin-top:16px" },
    h("h3", null, t("adminH")),
    h("h3", null, t("waitingH"), pend.length ? h("span", { class: "badge", text: pend.length }) : null),
    pend.length ? pend.map((x) => {
      const p = people.get(x.person_id) || { full_name: "?" }; const kids = kidsOf(p.id);
      const same = h("select", null, h("option", { value: "", text: "—" }), others.map((o) => h("option", { value: o.id, text: o.full_name + (o.birth_year ? " (" + o.birth_year + ")" : "") })));
      const approve = async (sameAs) => { const r = await sb.rpc("admin_approve", { member: x.user_id, same_as: sameAs || null }); if (!ok(r)) return; notify("approved", x.user_id); toast(t("approved")); await reloadFamily(); };
      return h("div", { class: "card", style: "margin:10px 0" },
        h("div", { style: "display:flex;gap:12px;align-items:center" }, avatar(p, "lg"), h("div", null, h("b", { text: p.full_name }), h("span", { class: "sub", style: "display:block", text: nameLine(p) }))),
        h("p", { class: "sub", style: "margin-top:8px", text: t("typedParents", { f: p.father_name || (p.father_id && people.get(p.father_id) ? people.get(p.father_id).full_name : t("notGiven")), m: p.mother_name || (p.mother_id && people.get(p.mother_id) ? people.get(p.mother_id).full_name : t("notGiven")) }) }),
        x.town ? h("p", { class: "sub", text: t("lives", { t: x.town }) }) : null, x.phone ? h("p", { class: "sub", text: "📞 " + x.phone }) : null,
        kids.length ? h("p", { class: "sub", text: t("children") + ": " + kids.map((k) => k.full_name).join(", ") }) : null,
        h("button", { class: "btn wide", type: "button", text: t("approve"), onclick: () => approve(null) }),
        others.length ? h("details", { class: "more" }, h("summary", { text: t("sameAs") + "…" }), same, h("button", { class: "btn wide ghost", type: "button", text: t("approveAs"), onclick: () => { if (same.value) approve(same.value); } })) : null,
        h("button", { class: "linkbtn danger", type: "button", text: t("decline"), onclick: async () => { if (!confirm(t("declineQ"))) return; const r = await sb.rpc("admin_decline", { member: x.user_id }); if (!ok(r)) return; await reloadFamily(); } }));
    }) : h("p", { class: "sub", text: t("noneWaiting") }),
    h("h3", null, t("flagsH"), flags.length ? h("span", { class: "badge", text: flags.length }) : null),
    flags.length ? flags.map((f) => { const p = people.get(f.person_id), by = people.get(f.by);
      return h("div", { class: "card", style: "margin:10px 0" },
        p ? h("p", { style: "margin:0 0 6px" }, h("b", { text: t("about", { n: "" }) }), personLink(p.id)) : null,
        h("p", { text: f.note }), h("p", { class: "sub", style: "margin-top:6px", text: (by ? t("from", { n: by.full_name }) + " · " : "") + ago(f.raised_at) }),
        h("button", { class: "btn small ghost", type: "button", style: "margin-top:8px", text: t("resolve"), onclick: async () => { const r = await sb.rpc("admin_resolve_flag", { fid: f.id }); if (!ok(r)) return; await reloadFamily(); } })); })
      : h("p", { class: "sub", text: t("noFlags") }),
    h("button", { class: "btn wide gold", type: "button", text: t("addPerson"), onclick: () => personForm(null) }),
    h("h3", { text: t("inviteH") }), h("p", { class: "note", text: t("inviteNote") }),
    h("p", { class: "code", text: code || "" }), h("p", { class: "sub", style: "overflow-wrap:anywhere", text: link }),
    h("div", { class: "two" },
      h("button", { class: "btn small", type: "button", text: t("copyInvite"), onclick: async () => { try { await navigator.clipboard.writeText(inviteTxt); toast(t("copied")); } catch (e) { prompt(t("copyInvite"), inviteTxt); } } }),
      navigator.share ? h("button", { class: "btn small ghost", type: "button", text: t("share"), onclick: () => navigator.share({ title: t("appName"), text: inviteTxt }).catch(() => {}) }) : h("span")),
    h("button", { class: "linkbtn", type: "button", text: t("newCode"), onclick: async () => { if (!confirm(t("newCodeQ"))) return; const r = await sb.rpc("admin_settings", { p: { new_code: true } }); if (!ok(r)) return; await reloadFamily(); } }),
    meetingPlaceBox());
}
function meetingPlaceBox() {
  const i = h("input", { maxlength: 200, value: F.settings && F.settings.meeting_place || "" });
  return h("div", null, h("label", { text: t("meetingPlace") }), i, h("button", { class: "btn small ghost", type: "button", style: "margin-top:8px", text: t("save"), onclick: async () => {
    const r = await sb.rpc("admin_settings", { p: { meeting_place: i.value } }); if (!ok(r)) return; toast(t("saved")); await reloadFamily(); } }));
}

/* ---------- phone notifications ---------- */
const pushCapable = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const standalone = () => navigator.standalone === true || (window.matchMedia && matchMedia("(display-mode: standalone)").matches);
let pushState = "hidden";
async function checkPush() {
  if (!vapid) { try { const r = await sb.functions.invoke("notify", { method: "GET" }); vapid = r && r.data && r.data.vapid || null; } catch (e) { vapid = null; } }
  if (!vapid) pushState = "hidden";
  else if (!pushCapable()) pushState = isIOS() && !standalone() ? "ios" : "no";
  else if (Notification.permission === "denied") pushState = "blocked";
  else { let s = null; try { const reg = await navigator.serviceWorker.ready; s = await reg.pushManager.getSubscription(); } catch (e) {} pushState = s && Notification.permission === "granted" ? "on" : "off"; }
}
async function initPush() {
  if ("serviceWorker" in navigator) { try { await navigator.serviceWorker.register("sw.js"); } catch (e) { console.warn(e); } }
  await checkPush(); render();
}
function pushBannerEl() {
  if (!(pushState === "off" || pushState === "ios") || ls.get("kf.pushLater", 0) > Date.now() - 7 * 864e5) return null;
  return h("div", { class: "banner" }, h("p", { text: pushState === "ios" ? t("pushIos") : t("pushBanner") }),
    h("div", { class: "two" }, pushState === "off" ? h("button", { class: "btn small", type: "button", text: t("pushOn"), onclick: enablePush }) : h("button", { class: "btn small", type: "button", text: t("getCode"), onclick: phoneCode }),
      h("button", { class: "btn small ghost", type: "button", text: t("later"), onclick: () => { ls.set("kf.pushLater", Date.now()); render(); } })));
}
async function renderPush(box) {
  if (box.id === "waitPush" && pushState === "hidden") { if ("serviceWorker" in navigator) { try { await navigator.serviceWorker.register("sw.js"); } catch (e) {} } await checkPush(); }
  const st = pushState; if (st === "hidden") { put(box, ); return; }
  put(box, h("p", { class: "note", text: st === "on" ? t("pushIsOn") : st === "blocked" ? t("pushBlocked") : st === "ios" ? t("pushIos") : st === "no" ? t("pushNo") : t("pushBanner") }),
    st === "off" ? h("button", { class: "btn", type: "button", text: t("pushOn"), onclick: async () => { await enablePush(); renderPush(box); } }) : null,
    st === "ios" ? h("button", { class: "btn ghost", type: "button", text: t("getCode"), onclick: phoneCode }) : null);
}
function b64ToBytes(s) { const p = "=".repeat((4 - s.length % 4) % 4); const b = atob((s + p).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(b, (c) => c.charCodeAt(0)); }
async function enablePush() {
  try {
    const perm = await Notification.requestPermission(); if (perm !== "granted") { await checkPush(); render(); return; }
    const reg = await navigator.serviceWorker.ready; let s = await reg.pushManager.getSubscription();
    if (!s) s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(vapid) });
    const j = s.toJSON(); const r = await sb.rpc("save_push", { ep: j.endpoint, key_p256dh: j.keys.p256dh, key_auth: j.keys.auth });
    if (!ok(r)) return; toast(t("pushDone"));
  } catch (e) { console.error(e); toast(t("failed")); }
  await checkPush(); render();
}

/* ---------- start ---------- */
texts();
load().catch((e) => { console.error(e); showJoin(); });
})();
