import { normalizeCopy } from "./bangla";

// Admin chrome only. User-authored content, identifiers and form values stay unchanged.
const pairs = `
Profile details|প্রোফাইলের তথ্য
Portrait & framing|ছবি ও ফ্রেম
Photo framing|ছবির ফ্রেম নির্ধারণ
Zoom|জুম
Horizontal position|আড়াআড়ি অবস্থান
Vertical position|উপর-নিচ অবস্থান
Reset framing|ফ্রেম রিসেট
Publish former committee?|সাবেক কমিটি প্রকাশ করবেন?
Publish profiles|প্রোফাইল প্রকাশ করুন
Alumni hierarchy|প্রাক্তন সদস্যদের ক্রম
Display order|প্রদর্শনের ক্রম
Within role|একই পদের মধ্যে
Profiles are listed in their public role order. Edit any member to change their former role, photo, batch or display position. Lower positions appear first within each role; publish the saved draft to update the website.|সদস্যরা ওয়েবসাইটের পদক্রমে সাজানো। Edit থেকে পদ, ছবি, ব্যাচ বা ক্রম বদলান। একই পদের ছোট ক্রম আগে থাকবে; draft প্রকাশ করলে ওয়েবসাইট আপডেট হবে।
Former Advisors & Moderators|সাবেক উপদেষ্টা ও মডারেটরগণ
Former Presidents & Vice Presidents|সাবেক সভাপতি ও সহ-সভাপতিগণ
Former Secretaries & Joint Secretaries|সাবেক সম্পাদক ও যুগ্ম সম্পাদকগণ
Alumni|প্রাক্তন সদস্য
Former Advisors|সাবেক উপদেষ্টাগণ
Former Advisor|সাবেক উপদেষ্টা
Former Moderators|সাবেক মডারেটরগণ
Former Moderator|সাবেক মডারেটর
Former Co-Moderators|সাবেক কো-মডারেটরগণ
Former Co-Moderator|সাবেক কো-মডারেটর
Former Presidents|সাবেক সভাপতিগণ
Former President|সাবেক সভাপতি
Former Vice Presidents|সাবেক সহ-সভাপতিগণ
Former Vice President|সাবেক সহ-সভাপতি
Former Secretaries|সাবেক সম্পাদকগণ
Former Secretary|সাবেক সম্পাদক
Former Joint Secretaries|সাবেক যুগ্ম সম্পাদকগণ
Former Joint Secretary|সাবেক যুগ্ম সম্পাদক
Former Treasurers|সাবেক কোষাধ্যক্ষগণ
Former Treasurer|সাবেক কোষাধ্যক্ষ
Former Panel Members|সাবেক প্যানেল সদস্যগণ
Former Panel Member|সাবেক প্যানেল সদস্য
Former Members|সাবেক সদস্যগণ
Former Member|সাবেক সদস্য
Honoring the former leaders and members who helped build our AI Club.|আমাদের এআই ক্লাব গড়ে তুলতে অবদান রাখা সাবেক নেতা ও সদস্যদের সম্মান জানাই।
Honoring our former members|আমাদের প্রাক্তন সদস্যদের সম্মান জানাই
Former committee profiles will appear here as they are added.|সাবেক কমিটির সদস্যদের তথ্য যুক্ত হলে এখানে দেখা যাবে।
Meet our alumni|আমাদের প্রাক্তন সদস্যদের পরিচিতি
Former role|সাবেক পদ
Display order within role|একই পদের প্রদর্শন ক্রম
Add alumni member|প্রাক্তন সদস্য যোগ করুন
Additional role or detail (optional)|অতিরিক্ত পদ বা তথ্য (ঐচ্ছিক)
Manage former members, roles, batches and photos|প্রাক্তন সদস্য, পদ, ব্যাচ ও ছবি পরিচালনা
Lower numbers appear first; role groups always follow the alumni hierarchy.|ছোট সংখ্যা আগে দেখাবে; পদগুলোর ক্রম নির্ধারিত থাকবে।
View Events|ইভেন্ট দেখুন
Recruitment|সদস্য সংগ্রহ
Active campaign|চলমান ক্যাম্পেইন
Registration closes|আবেদন শেষ হবে
Not currently open|বর্তমানে আবেদন বন্ধ
Unpublished changes|অপ্রকাশিত পরিবর্তন
Manage recruitment dates and application forms.|সদস্য সংগ্রহের সময় ও আবেদন ফর্ম পরিচালনা করুন।
No campaigns yet.|এখনও ক্যাম্পেইন নেই।
Live campaign status is unavailable.|লাইভ ক্যাম্পেইনের অবস্থা এখন পাওয়া যাচ্ছে না।
Download approved applications|অনুমোদিত আবেদন ডাউনলোড
Only approved requests · all campaigns|শুধু অনুমোদিত আবেদন · সব ক্যাম্পেইন
Unable to download approved applications.|অনুমোদিত আবেদন ডাউনলোড করা যায়নি।
Membership requests|সদস্যপদের আবেদন
Total applications|মোট আবেদন
Pending review|পর্যালোচনার অপেক্ষায়
Approved|অনুমোদিত
Waitlisted|অপেক্ষমাণ
Rejected|প্রত্যাখ্যাত
Archived|আর্কাইভ করা
New|নতুন
Read|পড়া হয়েছে
View requests|আবেদন দেখুন
All applications|সব আবেদন
All campaigns · includes archived applications|সব ক্যাম্পেইন · আর্কাইভ করা আবেদনসহ
new|নতুন
read|পড়া হয়েছে
Dashboard|ড্যাশবোর্ড
Choose a section to manage your website.|ওয়েবসাইট পরিচালনার জন্য একটি অংশ বেছে নিন।
Manage|পরিচালনা
Create, edit and manage event registrations|ইভেন্ট তৈরি, সম্পাদনা ও নিবন্ধন পরিচালনা
Edit names, positions, order and photos|নাম, পদ, ক্রম ও ছবি সম্পাদনা
Members, cards and recruitment campaigns|সদস্য, কার্ড ও সদস্য সংগ্রহ ক্যাম্পেইন
Add, edit or remove album photos|অ্যালবামের ছবি যোগ, সম্পাদনা বা সরান
Add project information, photos and links|প্রজেক্টের তথ্য, ছবি ও লিংক যোগ করুন
Add project|প্রজেক্ট যোগ করুন
Statistics, community ranking and section order|পরিসংখ্যান, র‍্যাঙ্কিং এবং সেকশনের ক্রম
Edit statistics|পরিসংখ্যান সম্পাদনা
Edit club introduction and photo|ক্লাবের পরিচিতি ও ছবি সম্পাদনা
Community statistics|কমিউনিটির পরিসংখ্যান
Read and manage incoming website messages|ওয়েবসাইটের বার্তা দেখুন ও পরিচালনা করুন
Edit other public pages and contact information|অন্যান্য পেজ এবং যোগাযোগের তথ্য সম্পাদনা
Website settings and advanced tools|ওয়েবসাইটের সেটিংস ও অতিরিক্ত টুল
Page address (advanced)|পেজের ঠিকানা (অতিরিক্ত)
Registration cards settings|রেজিস্ট্রেশন কার্ডের সেটিংস
Show, hide or move homepage sections. Your content is preserved.|হোমপেজের সেকশন দেখান, লুকান বা সরান। তথ্য অক্ষত থাকবে।
Areas|এআই বিষয়সমূহ
Campus location|ক্যাম্পাসের অবস্থান
Get directions|যাওয়ার পথ দেখুন
Contact information|যোগাযোগের তথ্য
Campus address|ক্যাম্পাসের ঠিকানা
Official email|অফিশিয়াল ইমেইল
Connect with us|আমাদের সঙ্গে যুক্ত হন
About community statistics|কমিউনিটির পরিসংখ্যান
Our community at a glance|এক নজরে আমাদের কমিউনিটি
Official establishment|আনুষ্ঠানিক প্রতিষ্ঠা
Community followers|কমিউনিটি ফলোয়ার
Club-reported social community|ক্লাবের দেওয়া সামাজিক যোগাযোগমাধ্যমের হিসাব
Global ranking|আন্তর্জাতিক র‍্যাঙ্কিং
National ranking|জাতীয় র‍্যাঙ্কিং
Global competition name|আন্তর্জাতিক প্রতিযোগিতার নাম
National competition name|জাতীয় প্রতিযোগিতার নাম
Committee and registered member numbers are shared with Homepage statistics. Leave rankings empty until confirmed.|কমিটি ও নিবন্ধিত সদস্যের সংখ্যা হোমপেজের পরিসংখ্যান থেকে নেওয়া হয়। নিশ্চিত না হওয়া পর্যন্ত র‍্যাঙ্কিং খালি রাখুন।
Administration|প্রশাসন
Admin menu|অ্যাডমিন মেনু
Menu|মেনু
Close menu|মেনু বন্ধ করুন
Events|ইভেন্ট
Committee|কমিটি
Membership|সদস্যপদ
Gallery|গ্যালারি
Contact Inbox|যোগাযোগের বার্তা
Website Content|ওয়েবসাইটের কনটেন্ট
Settings|সেটিংস
Public calendar|ইভেন্ট ক্যালেন্ডার
Reauthenticate|পুনরায় যাচাই
Sign out|লগআউট
Private workspace|ব্যক্তিগত কর্মক্ষেত্র
Event administration|ইভেন্ট প্রশাসন
Continue with Google|Google দিয়ে লগইন
Back to PUAIC|PUAIC-তে ফিরুন
Sign in with your authorized university Google account. Access is limited to approved organizers. Admin sessions expire after one hour of inactivity.|অনুমোদিত বিশ্ববিদ্যালয়ের Google account দিয়ে লগইন করুন। এক ঘণ্টা নিষ্ক্রিয় থাকলে Admin session শেষ হবে।
Your admin session expired. Sign in again before saving.|Admin session শেষ হয়েছে। সংরক্ষণের আগে আবার লগইন করুন।
Content preview|কনটেন্টের প্রিভিউ
Event overview|ইভেন্টের সারসংক্ষেপ
Edit event|ইভেন্ট সম্পাদনা
Create an event|ইভেন্ট তৈরি
New event|নতুন ইভেন্ট
Participants|অংশগ্রহণকারী
Check in approved participant|অনুমোদিত অংশগ্রহণকারীর উপস্থিতি নিন
Event calendar|ইভেন্ট ক্যালেন্ডার
No events yet|এখনো কোনো ইভেন্ট নেই
Event and form history|ইভেন্ট ও ফর্মের ইতিহাস
Load revision|সংস্করণ লোড করুন
Post-event photos & recap|ইভেন্টের পরের ছবি ও সারাংশ
Edit recap & photos|সারাংশ ও ছবি সম্পাদনা
Back to editor|এডিটরে ফিরুন
Member records|সদস্যদের তালিকা
Club members|ক্লাবের সদস্য
Add member|সদস্য যোগ করুন
Import, export and QR cards are available while signed in.|লগইন থাকা অবস্থায় সদস্য import, export এবং QR card download করা যাবে।
Club members · Approval creates a member record. Student ID lookup shows only active members who consented. Phone is private. Edit the designation if a member holds a committee role.|অনুমোদন দিলে সদস্যের record তৈরি হবে। সম্মত সক্রিয় সদস্যরাই Student ID দিয়ে যাচাই করা যাবে। Phone ব্যক্তিগত থাকবে। প্রয়োজনে পদ সম্পাদনা করুন।
Edit or renew membership|সদস্যপদ সম্পাদনা বা নবায়ন
New member|নতুন সদস্য
Full name|পূর্ণ নাম
Email (optional legacy)|Email (ঐচ্ছিক)
Department|বিভাগ
Membership term|সদস্যপদের মেয়াদ
Club role|ক্লাবের পদ
Designation|পদ
Member has explicitly consented to public verification of their name, designation and active status by Student ID, and name, masked ID, department, term, role and status by membership card.|সদস্য তাঁর নাম, পদ ও সক্রিয় অবস্থা Student ID দিয়ে এবং কার্ডের সীমিত তথ্য প্রকাশ্যে যাচাইয়ের সম্মতি দিয়েছেন।
To renew, update the term. Reactivate inactive records separately.|নবায়নের জন্য মেয়াদ পরিবর্তন করুন। নিষ্ক্রিয় সদস্য আলাদাভাবে সক্রিয় করুন।
Save member|সদস্য সংরক্ষণ
Cancel|বাতিল
Search by name, email, Student ID or membership ID|নাম, email, Student ID বা Membership ID দিয়ে খুঁজুন
Name, email or ID|নাম, email বা ID
Status|অবস্থা
all|সব
active|সক্রিয়
inactive|নিষ্ক্রিয়
archived|আর্কাইভ
Search|খুঁজুন
Show records|তালিকা দেখুন
Export|ডাউনলোড
Download import-ready CSV|Import-এর উপযোগী CSV ডাউনলোড
No matching records.|কোনো তথ্য পাওয়া যায়নি।
Select|নির্বাচন করুন
Verification enabled|যাচাই চালু
Private|ব্যক্তিগত
Edit / renew|সম্পাদনা / নবায়ন
Download QR card|QR কার্ড ডাউনলোড
Set selected records to|নির্বাচিত সদস্যদের অবস্থা
Apply status|অবস্থা পরিবর্তন
Previous|আগের পৃষ্ঠা
Next|পরের পৃষ্ঠা
Import approved members from CSV|CSV থেকে অনুমোদিত সদস্য যোগ করুন
Use full legacy roster format|পুরোনো পূর্ণাঙ্গ CSV ফরম্যাট ব্যবহার করুন
Google Sheets: File → Download → Comma-separated values (.csv). Format Student ID and phone columns as plain text before exporting to keep leading zeros. Only import people already approved by the committee; extra columns are ignored.|Google Sheets থেকে File → Download → CSV বাছুন। Student ID ও Phone কলাম Text রাখুন, যাতে শুরুর শূন্য হারিয়ে না যায়। শুধু অনুমোদিত সদস্য যোগ করুন।
Student ID, full name and designation are required. Names and phone formatting are cleaned. Duplicate IDs inside the CSV or invalid required fields stop the import. Existing Student IDs are skipped unless you choose to fill missing phones. Conflicting identities are flagged for review.|Student ID, পূর্ণ নাম ও পদ আবশ্যক। CSV-তে duplicate ID বা ভুল আবশ্যক তথ্য থাকলে আগে সংশোধন করুন। আগে থাকা ID বাদ যাবে; চিহ্নিত করলে কেবল খালি Phone পূরণ হবে। অসামঞ্জস্য আলাদাভাবে দেখানো হবে।
Download CSV template|CSV টেমপ্লেট ডাউনলোড
Allow missing phone numbers (optional for approved members). Blank or absent phone cells are saved as missing; invalid numbers still stop import.|Phone না থাকলেও অনুমোদিত সদস্য যোগ করা যাবে। খালি ঘর খালিই থাকবে; ভুল নম্বর গ্রহণ করা হবে না।
Fill previously missing phone numbers when the existing Student ID and name match. Other saved fields stay unchanged.|Student ID ও নাম মিললে শুধু আগের খালি Phone পূরণ করুন। অন্য তথ্য অপরিবর্তিত থাকবে।
I confirm every new member has explicitly consented to public name/designation/status verification by Student ID and membership-card details. Otherwise imported members stay private.|নতুন সদস্যরা প্রকাশ্যে নাম, পদ, সদস্যপদ ও কার্ডের তথ্য যাচাইয়ের সম্মতি দিয়েছেন। সম্মতি না থাকলে তথ্য ব্যক্তিগত থাকবে।
Preview import|Import-এর প্রিভিউ
Confirm import|Import নিশ্চিত করুন
Approve applications on this page|এই পৃষ্ঠার আবেদন অনুমোদন
Approve selected|নির্বাচিত আবেদন অনুমোদন
Working…|কাজ চলছে…
Download ready.|ডাউনলোড প্রস্তুত।
Membership applications|সদস্যপদের আবেদন
Membership campaigns|সদস্য সংগ্রহের ক্যাম্পেইন
New campaign|নতুন ক্যাম্পেইন
Contact inbox|যোগাযোগের বার্তা
No submissions on this page.|এই পৃষ্ঠায় কোনো আবেদন নেই।
Private notes|ব্যক্তিগত নোট
Activity log|কার্যক্রমের লগ
Administrators|অ্যাডমিন
Your owner account is protected.|মালিকের account সুরক্ষিত।
Role|ভূমিকা
Active|সক্রিয়
Event details|ইভেন্টের তথ্য
Title|শিরোনাম
URL slug|URL slug
Category|ক্যাটাগরি
Public venue · never enter a meeting password|প্রকাশ্য স্থান; মিটিংয়ের password লিখবেন না
Event description|ইভেন্টের বিবরণ
Event banner (optional)|ইভেন্ট ব্যানার (ঐচ্ছিক)
Choose or upload a banner now, or edit this event later to replace the default image.|এখন ব্যানার বাছুন বা আপলোড করুন। পরে Edit করেও default ছবি বদলাতে পারবেন।
Use default image|ডিফল্ট ছবি ব্যবহার করুন
Public poster|প্রকাশ্য পোস্টার
No poster|কোনো পোস্টার নেই
Registration form|রেজিস্ট্রেশন ফর্ম
Question|প্রশ্ন
Type|ধরন
Choices, one per line|বিকল্প, প্রতি লাইনে একটি
Help text|সহায়ক লেখা
Required|আবশ্যক
Add question|প্রশ্ন যোগ করুন
Schedule & access|সময়সূচি ও প্রবেশাধিকার
All times are in Dhaka (UTC+6).|সব সময় ঢাকা অনুযায়ী (UTC+6)।
Event starts|ইভেন্ট শুরু
Event ends|ইভেন্ট শেষ
Registration opens|রেজিস্ট্রেশন শুরু
Registration closes|রেজিস্ট্রেশন শেষ
Capacity|আসনসংখ্যা
Visibility|প্রকাশের অবস্থা
Save a private draft|ব্যক্তিগত খসড়া সংরক্ষণ
Published|প্রকাশিত
Completed · close registration|সম্পন্ন · রেজিস্ট্রেশন বন্ধ
Archived · visible, registration closed|আর্কাইভ · দৃশ্যমান, রেজিস্ট্রেশন বন্ধ
Unpublish / remove from website · keep applications|ওয়েবসাইট থেকে সরান · আবেদন অক্ষত থাকবে
Feature on Homepage|হোমপেজে দেখান
Automatic|স্বয়ংক্রিয়
Pin featured event|ইভেন্ট পিন করুন
Hide from spotlight|স্পটলাইট থেকে লুকান
Event status|ইভেন্টের অবস্থা
Fee information|ফি সংক্রান্ত তথ্য
Eligibility|যোগ্যতা
Reset batch|ব্যাচ রিসেট
Search registrations|রেজিস্ট্রেশন খুঁজুন
All statuses|সব অবস্থা
pending|অপেক্ষমাণ
approved|অনুমোদিত
rejected|প্রত্যাখ্যাত
View answers|উত্তর দেখুন
Cancel and release seat|বাতিল করে আসন খালি করুন
Approve|অনুমোদন
Reject|প্রত্যাখ্যান
Page|পৃষ্ঠা
Copy link|লিংক কপি করুন
QR code|QR code
Edit|সম্পাদনা
Remove|সরান
Show|দেখান
Hide|লুকান
No image|ছবি নেই
Current saved image|বর্তমানে সংরক্ষিত ছবি
Edit Contact page introduction|যোগাযোগ পৃষ্ঠার পরিচিতি সম্পাদনা
Member card preview|সদস্য কার্ডের প্রিভিউ
Profile type|প্রোফাইলের ধরন
Student|শিক্ষার্থী
Faculty|শিক্ষক
Homepage order|হোমপেজের ক্রম
Homepage statistics|হোমপেজের পরিসংখ্যান
Show statistics|পরিসংখ্যান দেখান
Use club-reported totals, including historical activities. Save the draft and publish to update the public counters.|পুরোনো কার্যক্রমসহ ক্লাবের হিসাব অনুযায়ী সংখ্যা দিন। খসড়া সংরক্ষণ ও প্রকাশ করলে কাউন্টার আপডেট হবে।
Show + after registered members|নিবন্ধিত সদস্য সংখ্যার পরে + দেখান
Show + after events held|আয়োজিত ইভেন্ট সংখ্যার পরে + দেখান
Move up|উপরে নিন
Move down|নিচে নিন
Manage profiles|প্রোফাইল পরিচালনা
Add person|ব্যক্তি যোগ করুন
Person|ব্যক্তি
Choose a published person|প্রকাশিত ব্যক্তি বাছুন
Group|গ্রুপ
Position|পদ
Display order|প্রদর্শনের ক্রম
Edit name & photo|নাম ও ছবি সম্পাদনা
Remove assignment|নিয়োগ সরান
+ Add appointment|+ নিয়োগ যোগ করুন
Remove photo|ছবি সরান
Image description|ছবির বিবরণ
Album photos|অ্যালবামের ছবি
Cover caption|কভারের ক্যাপশন
Content blocks|কনটেন্ট ব্লক
Block|ব্লক
Caption|ক্যাপশন
Set as cover|কভার হিসেবে দিন
Up|উপরে
Down|নিচে
Duplicate|অনুলিপি
+ Add block|+ ব্লক যোগ করুন
Publication|প্রকাশনা
Save draft|খসড়া সংরক্ষণ
Preview ↗|প্রিভিউ ↗
Publish|প্রকাশ করুন
Publish committee|কমিটি প্রকাশ করুন
Unpublish|প্রকাশ বন্ধ
Confirm|নিশ্চিত করুন
Version history|সংস্করণের ইতিহাস
Restore as draft|খসড়া হিসেবে ফেরান
Choose or drop|বাছুন বা ফাইল এখানে ছাড়ুন
Crop to portrait before upload|আপলোডের আগে পোর্ট্রেট crop করুন
Apply crop|Crop প্রয়োগ
Photo description (optional)|ছবির বিবরণ (ঐচ্ছিক)
Retry failed uploads|ব্যর্থ আপলোড আবার চেষ্টা করুন
Uploads are disabled here. You can still choose saved photos.|এখানে আপলোড বন্ধ। সংরক্ষিত ছবি বাছাই করা যাবে।
Choose saved photos|সংরক্ষিত ছবি বাছুন
Close|বন্ধ করুন
Edit a section, preview the saved draft and publish when ready.|বিভাগ সম্পাদনা করুন, খসড়া প্রিভিউ দেখুন, প্রস্তুত হলে প্রকাশ করুন।
Other pages|অন্যান্য পৃষ্ঠা
Advanced Settings|উন্নত সেটিংস
Homepage|হোমপেজ
Main heading, featured events and section order|মূল শিরোনাম, নির্বাচিত ইভেন্ট ও বিভাগের ক্রম
About|আমাদের সম্পর্কে
Club introduction and page content|ক্লাবের পরিচিতি ও পৃষ্ঠার কনটেন্ট
Projects|প্রজেক্ট
Project descriptions, images and links|প্রজেক্টের বিবরণ, ছবি ও লিংক
Contact Information|যোগাযোগের তথ্য
Public email, phone and address|প্রকাশ্য Email, Phone ও ঠিকানা
Contact page introduction|যোগাযোগ পৃষ্ঠার পরিচিতি
Page introductions|পৃষ্ঠার পরিচিতি
Headings and summaries, including the Contact page|শিরোনাম ও সারাংশ, যোগাযোগ পৃষ্ঠাসহ
Custom pages|কাস্টম পৃষ্ঠা
Additional published pages and drafts|অতিরিক্ত প্রকাশিত পৃষ্ঠা ও খসড়া
Recycle bin|রিসাইকেল বিন
Review and restore removed content|সরানো কনটেন্ট দেখে ফেরান
Manage permissions and account access|অনুমতি ও account access পরিচালনা
Review administrative changes|অ্যাডমিন পরিবর্তন পর্যালোচনা
No photo selected|কোনো ছবি বাছাই হয়নি
Event photos|ইভেন্টের ছবি
More event albums|আরও ইভেন্ট অ্যালবাম
Media library|মিডিয়া লাইব্রেরি
Published and draft references · original assets are retained.|প্রকাশিত ও খসড়ার রেফারেন্স; মূল ছবি অক্ষত থাকবে।
All albums|সব অ্যালবাম
Standalone albums|স্বতন্ত্র অ্যালবাম
Event albums|ইভেন্ট অ্যালবাম
Edit names & photos|নাম ও ছবি সম্পাদনা
Edit page introduction|পৃষ্ঠার পরিচিতি সম্পাদনা
Content store unavailable|কনটেন্ট স্টোর পাওয়া যাচ্ছে না
Content preview unavailable.|কনটেন্ট প্রিভিউ পাওয়া যাচ্ছে না।
Paragraph|অনুচ্ছেদ
Bold|বোল্ড
Italic|ইটালিক
List|তালিকা
Link|লিংক
Description|বিবরণ
Save template|টেমপ্লেট সংরক্ষণ
Restore template|টেমপ্লেট ফেরান
Duplicate form|ফর্ম অনুলিপি
Options, one per line|বিকল্প, প্রতি লাইনে একটি
Field type|ফিল্ডের ধরন
Add field|ফিল্ড যোগ করুন
Homepage Event Spotlight|হোমপেজের ইভেন্ট স্পটলাইট
Seat information|আসনের তথ্য
Empty headline|খালি অবস্থার শিরোনাম
Empty text|খালি অবস্থার লেখা
Priority order|অগ্রাধিকারের ক্রম
Unpin|পিন সরান
Pin an event|ইভেন্ট পিন করুন
Choose an event|ইভেন্ট বাছুন
Restore spotlight defaults|ডিফল্ট স্পটলাইট ফেরান
Event|ইভেন্ট
Simulation|সিমুলেশন
Save event|ইভেন্ট সংরক্ষণ
Saving.|সংরক্ষণ হচ্ছে।
scheduled|নির্ধারিত
paused|সাময়িক স্থগিত
postponed|পেছানো হয়েছে
cancelled|বাতিল
Online · keep meeting credentials private|অনলাইন · মিটিংয়ের গোপন তথ্য প্রকাশ করবেন না
Allow a waitlist when full|আসন পূর্ণ হলে অপেক্ষমাণ তালিকা রাখুন
Team slots · add a required team name question|দলীয় আসন · দলের নাম আবশ্যক প্রশ্ন হিসেবে যোগ করুন
Unlimited capacity · numeric limit ignored|অসীম আসনসংখ্যা
Website settings|ওয়েবসাইটের সেটিংস
Club details and footer|ক্লাবের বিবরণ ও ফুটার
Find uploaded images and where they are used|আপলোড করা ছবি ও কোথায় ব্যবহার হয়েছে দেখুন
Help|সহায়তা
Read the administration guide in Bangla|বাংলায় অ্যাডমিন গাইড পড়ুন
Create - phone missing|নতুন সদস্য · Phone অনুপস্থিত
Create|নতুন সদস্য
Existing ID - skipped|আগে আছে · বাদ দেওয়া হয়েছে
Existing ID - skipped; review identity|আগে আছে · পরিচয় যাচাই করুন
Fill missing phone only|শুধু খালি Phone পূরণ
Confirm these are approved club members? Only new members and explicitly selected missing phones are saved.|এরা অনুমোদিত সদস্য তো? শুধু নতুন সদস্য ও নির্বাচিত খালি Phone সংরক্ষিত হবে।
Choose an approved roster CSV up to 400 KB.|সর্বোচ্চ ৪০০ KB-এর অনুমোদিত সদস্যদের CSV বাছুন।
Choose a CSV up to 48 KB.|সর্বোচ্চ ৪৮ KB-এর CSV বাছুন।
Unable to complete this action.|কাজটি সম্পন্ন করা যায়নি।
Could not confirm the result. Refresh before retrying.|ফল নিশ্চিত করা যায়নি। আবার চেষ্টা করার আগে Refresh করুন।
Published events|প্রকাশিত ইভেন্ট
Reserved seats|সংরক্ষিত আসন
Awaiting review|পর্যালোচনার অপেক্ষায়
Restore or edit|ফেরান বা সম্পাদনা
All content|সব কনটেন্ট
Add photos|ছবি যোগ করুন
Create draft|খসড়া তৈরি
Committees|কমিটি
Event features|ইভেন্টের বিশেষ তথ্য
Body or biography|বিস্তারিত লেখা বা জীবনী
Link text|লিংকের লেখা
Second link|দ্বিতীয় লিংক
Second link text|দ্বিতীয় লিংকের লেখা
Summary|সারাংশ
Image focal point (50% 35%)|ছবির কেন্দ্রবিন্দু
Public email|প্রকাশ্য Email
Visible from · Dhaka|প্রদর্শন শুরু · ঢাকা সময়
Visible until · Dhaka|প্রদর্শন শেষ · ঢাকা সময়
Application questions · one per line|আবেদনের প্রশ্ন · প্রতি লাইনে একটি
More menu · comma separated|অন্যান্য মেনু · কমা দিয়ে আলাদা
Name in Bengali|বাংলায় নাম
Academic program|একাডেমিক প্রোগ্রাম
Batch|ব্যাচ
Completion summary|সম্পন্ন হওয়ার সারাংশ
Highlights|উল্লেখযোগ্য বিষয়
About page photo|About পৃষ্ঠার ছবি
Album cover|অ্যালবামের কভার
Image|ছবি
Show in footer|ফুটারে দেখান
Feature first|আগে দেখান
Subtitle|উপশিরোনাম
Venue|স্থান
Address|ঠিকানা
Achievements|অর্জন
Institution|প্রতিষ্ঠান
Club overview at a glance.|এক নজরে ক্লাবের সারসংক্ষেপ।
Events this month|চলতি মাসের ইভেন্ট
Recorded events held|সম্পন্ন নথিভুক্ত ইভেন্ট
Active verified members|সক্রিয় যাচাইকৃত সদস্য
Current committee|বর্তমান কমিটি
Events by month|মাসভিত্তিক ইভেন্ট
Completed events in the last six months · Dhaka time|গত ছয় মাসের সম্পন্ন ইভেন্ট · ঢাকা সময়
Event data unavailable.|ইভেন্টের তথ্য পাওয়া যাচ্ছে না।
`;
export const adminBangla: Record<string, string> = Object.fromEntries(
  pairs.trim().split("\n").map(line => {
    const i = line.indexOf("|");
    return [normalizeCopy(line.slice(0, i)), line.slice(i + 1)];
  }),
);

// Only render the aggregate server summary; this never modifies uploaded rows.
export function adminRosterSummary(value: string, lang: "en" | "bn") {
  if (lang !== "bn") return value;
  const m = /^(Imported approved roster: )?(\d+) new, (\d+) existing \(skipped, unchanged\), (\d+) existing missing phones to fill, (\d+) conflicting identities \(review manually\), (\d+) new members without phone\.$/.exec(value);
  if (!m) return value;
  return (m[1] ? "অনুমোদিত সদস্য যোগ হয়েছে: " : "") + m[2] + " নতুন, " + m[3] + " আগে থেকেই আছে (অপরিবর্তিত), " + m[4] + " খালি Phone পূরণ, " + m[5] + " পরিচয় অসামঞ্জস্য, " + m[6] + " নতুন সদস্যের Phone অনুপস্থিত।";
}
