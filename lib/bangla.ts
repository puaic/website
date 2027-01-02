export type Locale = "en" | "bn";
export const normalizeCopy = (value: string) => value.replace(/&amp;/g, "&").replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim().toLowerCase();
const pairs = `
Applied|আবেদন করা হয়েছে
Application submitted on this browser; not approval.|এই ব্রাউজার থেকে আবেদন জমা হয়েছে; অনুমোদন নয়।
Application period|আবেদনের সময়সীমা
Time passed|সময় পেরিয়েছে
Applications close on|আবেদনের শেষ সময়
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
You have already submitted an application.|আপনি ইতিমধ্যে আবেদন জমা দিয়েছেন।
This Student ID has an existing application for this campaign. There is no need to submit again.|এই ক্যাম্পেইনে আপনার Student ID দিয়ে আগেই আবেদন করা হয়েছে। পুনরায় জমা দেওয়ার প্রয়োজন নেই।
If you entered your Student ID incorrectly, you can correct it below.|Student ID ভুল হলে নিচে সংশোধন করতে পারবেন।
Application submitted successfully!|আবেদন সফলভাবে জমা হয়েছে!
Thank you for applying to PUAIC. We’re excited to have you take this first step.|PUAIC-তে আবেদন করার জন্য ধন্যবাদ। এই প্রথম পদক্ষেপে আপনাকে স্বাগত।
What happens next?|এরপর কী হবে?
Your application has been received and is awaiting committee review.|আপনার আবেদন গৃহীত হয়েছে এবং কমিটির পর্যালোচনার অপেক্ষায় আছে।
Open interactive map|ইন্টারঅ্যাক্টিভ ম্যাপ খুলুন
Back to static map|স্থির ম্যাপে ফিরে যান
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
Skip to content|মূল বিষয়ে যান
Home|হোম
About|পরিচিতি
People|পরিষদ
Events|আয়োজন
Projects|প্রজেক্ট
Gallery|গ্যালারি
Contact|যোগাযোগ
Join|যোগ দিন
Membership|সদস্যপদ
Membership Benefits|সদস্য হওয়ার সুবিধা
Verify Membership|সদস্যপদ যাচাই
Presidency|প্রেসিডেন্সি
University|ইউনিভার্সিটি
AI Club|এআই ক্লাব
Presidency University|প্রেসিডেন্সি ইউনিভার্সিটি
Presidency University AI Club|প্রেসিডেন্সি ইউনিভার্সিটি এআই ক্লাব
We bring students together to explore AI through research, practical experiments, technical workshops and collaborative projects.|গবেষণা, হাতে-কলমে পরীক্ষা, কর্মশালা ও যৌথ প্রজেক্টের মাধ্যমে এআই শেখার জন্য আমরা শিক্ষার্থীদের একত্র করি।
Explore Events|আয়োজন দেখুন
Discover Our Projects|আমাদের প্রজেক্ট দেখুন
Learning AI together|একসঙ্গে এআই শিখি
Club at a glance|এক নজরে ক্লাব
Committee members|কমিটির সদস্য
Advisory Panel & Executive Members|উপদেষ্টা প্যানেল ও নির্বাহী সদস্য
Club membership roster|ক্লাবের সদস্য তালিকা
Workshops, competitions & activities|কর্মশালা, প্রতিযোগিতা ও কার্যক্রম
Registered members|নিবন্ধিত সদস্য
Events held|আয়োজিত ইভেন্ট
Club-reported totals, including historical activities and members.|ক্লাবের হিসাব অনুযায়ী পূর্ববর্তী কার্যক্রম ও সদস্যসহ মোট সংখ্যা।
PUAIC is the official AI student organization of the Department of Computer Science & Engineering at Presidency University. We bring research questions into workshops, competitions and collaborative projects.|PUAIC প্রেসিডেন্সি ইউনিভার্সিটির কম্পিউটার সায়েন্স অ্যান্ড ইঞ্জিনিয়ারিং বিভাগের আনুষ্ঠানিক এআই ক্লাব। কর্মশালা, প্রতিযোগিতা ও যৌথ প্রজেক্টের মাধ্যমে আমরা নতুন ধারণা বাস্তবে পরীক্ষা করি।
About the club|ক্লাব সম্পর্কে
Our mission|আমাদের লক্ষ্য
Help students turn AI concepts into working experiments through research and practical training.|গবেষণা ও হাতে-কলমে প্রশিক্ষণের মাধ্যমে শিক্ষার্থীদের এআইয়ের ধারণাকে বাস্তব কাজে রূপ দিতে সাহায্য করা।
Our vision|আমাদের স্বপ্ন
A community where students can use artificial intelligence to solve problems they see around them.|এমন একটি শিক্ষার্থী সমাজ, যারা কৃত্রিম বুদ্ধিমত্তা দিয়ে আশপাশের সমস্যা সমাধান করতে পারে।
Explore the field|এআইয়ের বিভিন্ন ক্ষেত্র জানুন
Machine learning|মেশিন লার্নিং
Deep learning|ডিপ লার্নিং
Computer vision|কম্পিউটার ভিশন
Natural language processing|প্রাকৃতিক ভাষা প্রক্রিয়াকরণ
Data science|ডেটা সায়েন্স
Generative AI|জেনারেটিভ এআই
Robotics|রোবটিক্স
Example data|উদাহরণের ডেটা
Train a model|মডেল শেখান
Make a prediction|ফল অনুমান করুন
Input|ইনপুট
Network layers|নেটওয়ার্কের স্তর
Result|ফলাফল
Camera image|ক্যামেরার ছবি
Find patterns|বৈশিষ্ট্য খুঁজুন
Recognize objects|বস্তু চিনুন
Text|লেখা
Understand context|প্রসঙ্গ বুঝুন
Useful response|প্রয়োজনীয় উত্তর
Raw data|কাঁচা ডেটা
Clean and explore|পরিষ্কার ও বিশ্লেষণ
Make a decision|সিদ্ধান্ত নিন
Your prompt|আপনার নির্দেশনা
Generate content|কনটেন্ট তৈরি
Review the result|ফল যাচাই
Sensors|সেন্সর
Decision|সিদ্ধান্ত
Movement|চলাচল
How can a model learn from examples?|উদাহরণ থেকে একটি মডেল কীভাবে শেখে?
Machine learning teaches a computer to spot patterns in examples and make predictions on new data. For instance, a model can learn from past passenger records to predict an outcome.|মেশিন লার্নিংয়ে কম্পিউটার উদাহরণের মধ্যে মিল খুঁজে নতুন ডেটার ফল অনুমান করতে শেখে। যেমন, পুরোনো যাত্রীদের তথ্য থেকে সম্ভাব্য ফল অনুমান করা যায়।
What happens inside a neural network?|নিউরাল নেটওয়ার্কের ভেতরে কী ঘটে?
Deep learning uses layers of simple calculations to learn from complex information such as pictures, speech and text. We explore how these layers work together.|ডিপ লার্নিংয়ে কয়েকটি স্তরের গণনার মাধ্যমে ছবি, কথা ও লেখার মতো জটিল তথ্য থেকে শেখা হয়। আমরা দেখি, স্তরগুলো কীভাবে একসঙ্গে কাজ করে।
How does a computer read an image?|কম্পিউটার কীভাবে একটি ছবি বোঝে?
Computer vision helps a computer recognize objects in photos or videos. Try changing the lighting or camera angle and see how recognition changes.|কম্পিউটার ভিশন ছবি বা ভিডিও থেকে বস্তু চিনতে সাহায্য করে। আলো বা ক্যামেরার কোণ বদলে দেখুন, ফল কীভাবে বদলায়।
How can a model use context?|মডেল কীভাবে কথার প্রসঙ্গ বোঝে?
Natural language processing helps computers work with human language, such as understanding a question or identifying the topic of a message in Bangla or English.|প্রাকৃতিক ভাষা প্রক্রিয়াকরণ কম্পিউটারকে মানুষের ভাষা বুঝতে সাহায্য করে। যেমন, বাংলা বা ইংরেজি প্রশ্নের অর্থ বা বার্তার বিষয় চিনতে পারা।
What can a dataset hide?|ডেটার আড়ালে কী লুকিয়ে থাকতে পারে?
Data science means collecting, cleaning and exploring data to answer a real question. Charts and careful checks help us understand what the numbers actually say.|ডেটা সায়েন্সে বাস্তব প্রশ্নের উত্তর খুঁজতে তথ্য সংগ্রহ, পরিষ্কার ও বিশ্লেষণ করা হয়। চার্ট ও যাচাই থেকে সংখ্যাগুলোর আসল অর্থ বোঝা যায়।
How do models create new material?|মডেল কীভাবে নতুন কিছু তৈরি করে?
Generative AI can create text, images or code from instructions. We can try different prompts and check whether the results are useful and accurate.|জেনারেটিভ এআই নির্দেশনা থেকে লেখা, ছবি বা কোড তৈরি করতে পারে। বিভিন্ন নির্দেশনা দিয়ে আমরা দেখি ফল কতটা কাজে লাগে এবং কতটা সঠিক।
How can a machine respond to its surroundings?|যন্ত্র কীভাবে পরিবেশ অনুযায়ী কাজ করে?
Robotics connects software, sensors and machines. Explore how a robot observes its surroundings and uses that information to decide what to do next.|রোবটিক্স সফটওয়্যার, সেন্সর ও যন্ত্রকে একত্র করে। একটি রোবট চারপাশ থেকে তথ্য নিয়ে কীভাবে পরবর্তী কাজ ঠিক করে, তা শেখা যায়।
From the event archive|আগের আয়োজনগুলো
Featured events|বিশেষ আয়োজন
All events|সব আয়োজন
Workshop|কর্মশালা
Hackathon|হ্যাকাথন
Announcement|ঘোষণা
Archived notice|পুরোনো নোটিশ
Archived|আর্কাইভভুক্ত
Past|শেষ হয়েছে
Upcoming|আসন্ন
Ongoing|চলছে
Registration closed|নিবন্ধন বন্ধ
Registration open|নিবন্ধন চলছে
Completed|সম্পন্ন
Cancelled|বাতিল
Event archive|আয়োজনের আর্কাইভ
Machine Learning Bootcamp 2026 — From Zero to Prediction|মেশিন লার্নিং বুটক্যাম্প ২০২৬ — শুরু থেকে পূর্বানুমান
Computer Lab, Presidency University, Gulshan 2, Dhaka|কম্পিউটার ল্যাব, প্রেসিডেন্সি ইউনিভার্সিটি, গুলশান ২, ঢাকা
Titanic: Machine Learning from Disaster|টাইটানিক: মেশিন লার্নিং চ্যালেঞ্জ
AI workshop|এআই কর্মশালা
AI Horizons: Join the Future of Innovation|এআই হরাইজনস: ভবিষ্যতের উদ্ভাবনে যোগ দিন
Predicting survival on the Titanic|টাইটানিকের যাত্রীদের বেঁচে থাকার পূর্বানুমান
Could age or ticket class help predict which passengers survived? Explore the classification problem behind our 2024 hackathon.|বয়স বা টিকিটের শ্রেণি দেখে কি অনুমান করা যায় কোন যাত্রী বেঁচে গিয়েছিলেন? আমাদের ২০২৪ সালের হ্যাকাথনের এই শ্রেণিবিন্যাস সমস্যা দেখুন।
Classification|শ্রেণিবিন্যাস
All projects|সব প্রজেক্ট
Read more|আরও পড়ুন
View challenge|চ্যালেঞ্জ দেখুন
Activity gallery|কার্যক্রমের গ্যালারি
event|আয়োজন
CSE and EEE Combined Training Program|সিএসই ও ইইই যৌথ প্রশিক্ষণ কর্মসূচি
Meet our people|আমাদের পরিচয়
Full directory|সম্পূর্ণ পরিষদ
Advisor|উপদেষ্টা
Moderator|মডারেটর
Co-Moderator|সহ-মডারেটর
President|সভাপতি
Vice President|সহ-সভাপতি
Dean, School of Engineering|ডিন, স্কুল অব ইঞ্জিনিয়ারিং
Chairman, Department of Computer Science & Engineering|চেয়ারম্যান, কম্পিউটার সায়েন্স অ্যান্ড ইঞ্জিনিয়ারিং বিভাগ
Assistant Professor & Coordinator|সহকারী অধ্যাপক ও সমন্বয়ক
Department of Computer Science & Engineering|কম্পিউটার সায়েন্স অ্যান্ড ইঞ্জিনিয়ারিং বিভাগ
Department of Computer Science & Engineering,|কম্পিউটার সায়েন্স অ্যান্ড ইঞ্জিনিয়ারিং বিভাগ,
Dept. of CSE|সিএসই বিভাগ
Lecturer|প্রভাষক
Batch 241|ব্যাচ ২৪১
View profile|প্রোফাইল দেখুন
Bring your next question.|আপনার পরবর্তী ধারণা নিয়ে আসুন
Join a workshop, suggest a research question or find collaborators for a project at Presidency University.|কর্মশালায় যোগ দিন, গবেষণার প্রশ্ন প্রস্তাব করুন অথবা প্রেসিডেন্সি ইউনিভার্সিটিতে প্রজেক্টের জন্য সহকর্মী খুঁজুন।
Membership information|সদস্যপদের তথ্য
A student community for AI learning, research and practical projects.|এআই শেখা, গবেষণা ও হাতে-কলমে প্রজেক্টের জন্য শিক্ষার্থীদের একটি সংগঠন।
House-11/A, Road 92, Gulshan–2, Dhaka–1212, Bangladesh|বাড়ি ১১/এ, রোড ৯২, গুলশান–২, ঢাকা–১২১২, বাংলাদেশ
Club|ক্লাব
Explore|ঘুরে দেখুন
Connect|সংযুক্ত থাকুন
Developer|ডেভেলপার
Back to top ↑|উপরে যান ↑
About PUAIC|PUAIC সম্পর্কে
We are Presidency University’s AI Club, a student community where you can learn artificial intelligence, meet teammates, build projects and put your ideas into practice.|আমরা প্রেসিডেন্সি ইউনিভার্সিটির এআই ক্লাব। এখানে আপনি কৃত্রিম বুদ্ধিমত্তা শিখতে, সহকর্মী খুঁজতে, প্রজেক্ট তৈরি করতে এবং নিজের ধারণা বাস্তবে রূপ দিতে পারবেন।
Explore our events|আমাদের আয়োজন দেখুন
Join the club|ক্লাবে যোগ দিন
Why we exist|আমরা কেন আছি
Artificial intelligence can feel difficult when you first start. We want to make it easier to learn by giving students a place to ask questions, try things and work with others.|শুরুর দিকে কৃত্রিম বুদ্ধিমত্তা কঠিন মনে হতে পারে। আমরা এমন একটি জায়গা তৈরি করতে চাই, যেখানে শিক্ষার্থীরা প্রশ্ন করে, চেষ্টা করে ও একসঙ্গে কাজ করে সহজে শিখতে পারে।
Where we want to go|আমরা কোথায় যেতে চাই
We hope to build a welcoming community at Presidency University where students use AI responsibly, develop practical skills and create projects that are useful beyond the classroom.|প্রেসিডেন্সি ইউনিভার্সিটিতে আমরা একটি বন্ধুত্বপূর্ণ সমাজ গড়ে তুলতে চাই, যেখানে শিক্ষার্থীরা দায়িত্বশীলভাবে এআই ব্যবহার করবে, বাস্তব দক্ষতা অর্জন করবে এবং ক্লাসের বাইরেও কাজে লাগে এমন প্রজেক্ট তৈরি করবে।
What we do|আমরা কী করি
Learn AI by doing|হাতে-কলমে এআই শিখি
Work through practical examples, ask questions and get comfortable with the tools. You do not need to know everything before getting started.|বাস্তব উদাহরণ দিয়ে কাজ করুন, প্রশ্ন করুন ও বিভিন্ন টুল ব্যবহার করতে শিখুন। শুরু করার আগে সবকিছু জানা জরুরি নয়।
Build something together|একসঙ্গে কিছু তৈরি করি
Turn an idea into a small project. Try different approaches, learn from mistakes and share your results with other students.|একটি ধারণাকে ছোট প্রজেক্টে রূপ দিন। বিভিন্ন পদ্ধতি চেষ্টা করুন, ভুল থেকে শিখুন এবং অন্যদের সঙ্গে ফল ভাগ করে নিন।
Take on real challenges|বাস্তব চ্যালেঞ্জ গ্রহণ করি
Explore workshops, competitions and hackathons. Work with teammates to solve problems and learn from the experience, whatever the result.|কর্মশালা, প্রতিযোগিতা ও হ্যাকাথনে অংশ নিন। দলের সঙ্গে সমস্যা সমাধান করুন, ফল যা-ই হোক অভিজ্ঞতা থেকে শিখুন।
Find your place in the club|ক্লাবে নিজের জায়গা খুঁজে নিন
Meet people who share your interests. Contribute ideas, support events or help a new student learn. There is room for both beginners and experienced builders.|একই আগ্রহের মানুষের সঙ্গে পরিচিত হোন। ধারণা দিন, আয়োজন পরিচালনায় সাহায্য করুন বা নতুন কাউকে শিখতে সহায়তা করুন। নতুন ও অভিজ্ঞ সবার জন্যই জায়গা আছে।
See events and workshops|আয়োজন ও কর্মশালা দেখুন
Explore student projects|শিক্ষার্থীদের প্রজেক্ট দেখুন
See our gallery|আমাদের গ্যালারি দেখুন
Read all club objectives|ক্লাবের সব উদ্দেশ্য পড়ুন
AI education|এআই শিক্ষা
Help students understand AI from the basics, then explore new tools together.|শিক্ষার্থীদের এআইয়ের মৌলিক বিষয় বুঝতে সাহায্য করা, এরপর একসঙ্গে নতুন টুল শেখা।
Practical training|হাতে-কলমে প্রশিক্ষণ
Practice with real datasets, write code, train a model and learn from what goes wrong.|বাস্তব ডেটা দিয়ে অনুশীলন, কোড লেখা, মডেল ট্রেন করা ও ভুল থেকে শেখা।
Research and innovation|গবেষণা ও উদ্ভাবন
Start with a question, try a solution and share what you discover with other students.|প্রশ্ন থেকে শুরু করে সমাধান চেষ্টা করা এবং যা শিখি তা অন্যদের সঙ্গে ভাগ করা।
Academic and professional collaboration|শিক্ষা ও পেশাগত সহযোগিতা
Learn from teachers, graduates and people working in technology.|শিক্ষক, প্রাক্তন শিক্ষার্থী ও প্রযুক্তি পেশাজীবীদের কাছ থেকে শেখা।
Technical excellence|প্রযুক্তিগত দক্ষতা
Team up for competitions, try new challenges and improve through practice.|প্রতিযোগিতার জন্য দল তৈরি করা, নতুন চ্যালেঞ্জ চেষ্টা করা ও অনুশীলনের মাধ্যমে দক্ষ হওয়া।
Interdisciplinary applications|বিভিন্ন বিষয়ের প্রয়োগ
Work with students from other departments to find problems that AI can help solve.|অন্য বিভাগের শিক্ষার্থীদের সঙ্গে মিলে এমন সমস্যা খোঁজা, যা এআই দিয়ে সমাধান করা যায়।
Leadership and communication|নেতৃত্ব ও যোগাযোগ
Help organize a session, lead a small team and learn to explain your work clearly.|সেশন আয়োজন করা, ছোট দলের নেতৃত্ব দেওয়া ও নিজের কাজ পরিষ্কারভাবে বোঝাতে শেখা।
Responsible AI|দায়িত্বশীল এআই
Use data carefully, protect privacy and think about who might be affected by an AI system.|সতর্কভাবে তথ্য ব্যবহার করা, গোপনীয়তা রক্ষা করা এবং এআইয়ের প্রভাব নিয়ে ভাবা।
Industry and community engagement|প্রযুক্তি খাত ও সমাজের সঙ্গে সংযোগ
Explore how AI is used outside the classroom and learn from real needs.|ক্লাসের বাইরে এআই কীভাবে ব্যবহৃত হয় এবং বাস্তব প্রয়োজন কী, তা শেখা।
Growth and mentorship|দক্ষতা বৃদ্ধি ও পরামর্শ
Welcome beginners, share resources and pass useful knowledge to the next group.|নতুনদের স্বাগত জানানো, শেখার উপকরণ ভাগ করা এবং পরবর্তী দলের কাছে প্রয়োজনীয় জ্ঞান পৌঁছে দেওয়া।
How the club works|ক্লাব কীভাবে পরিচালিত হয়
Everyone has a part to play. Here is how the university, faculty and student members work together.|সবারই ভূমিকা আছে। বিশ্ববিদ্যালয়, শিক্ষক ও শিক্ষার্থী সদস্যরা এভাবেই একসঙ্গে কাজ করেন।
University Authority|বিশ্ববিদ্যালয় কর্তৃপক্ষ
The university oversees club activities and approves decisions that need institutional permission.|বিশ্ববিদ্যালয় ক্লাবের কার্যক্রম তদারক করে এবং প্রাতিষ্ঠানিক অনুমোদন প্রয়োজন এমন সিদ্ধান্ত অনুমোদন করে।
Advisory Panel|উপদেষ্টা পরিষদ
Faculty advisers guide our work, suggest learning opportunities and help students grow.|শিক্ষক উপদেষ্টারা আমাদের কাজের দিকনির্দেশনা দেন, শেখার সুযোগ দেখান ও শিক্ষার্থীদের দক্ষতা বৃদ্ধিতে সহায়তা করেন।
Executive Panel|নির্বাহী পরিষদ
Student leaders plan workshops, events and projects, coordinate the team and hand over responsibilities at the end of the term.|শিক্ষার্থী নেতারা কর্মশালা, আয়োজন ও প্রজেক্ট পরিকল্পনা করেন, দলের কাজ সমন্বয় করেন এবং মেয়াদ শেষে দায়িত্ব হস্তান্তর করেন।
Volunteer Members|স্বেচ্ছাসেবক সদস্য
Volunteers help prepare events, welcome participants and keep club activities running smoothly.|স্বেচ্ছাসেবকেরা আয়োজন প্রস্তুত করেন, অংশগ্রহণকারীদের স্বাগত জানান ও কার্যক্রম সুষ্ঠুভাবে পরিচালনায় সহায়তা করেন।
General Members|সাধারণ সদস্য
General members join activities, learn with others and contribute ideas or projects.|সাধারণ সদস্যরা কার্যক্রমে অংশ নেন, অন্যদের সঙ্গে শেখেন এবং ধারণা বা প্রজেক্ট দিয়ে অবদান রাখেন।
Meet the people behind PUAIC|PUAIC-এর দায়িত্বশীলদের পরিচয় জানুন
Meet the faculty advisers and student leaders guiding Presidency University AI Club in 2026–2027.|২০২৬–২০২৭ মেয়াদে প্রেসিডেন্সি ইউনিভার্সিটি এআই ক্লাবের শিক্ষক উপদেষ্টা ও শিক্ষার্থী নেতাদের পরিচয় জানুন।
Executive Leadership|নির্বাহী নেতৃত্ব
Executive Office|নির্বাহী দপ্তর
General Secretary|সাধারণ সম্পাদক
Joint Secretary|যুগ্ম সম্পাদক
Treasurer|কোষাধ্যক্ষ
Panel Members|পরিষদ সদস্য
Panel Member|পরিষদ সদস্য
Previous committees|পূর্ববর্তী কমিটি
Executive Panel ·|নির্বাহী পরিষদ ·
Back to People|পরিষদে ফিরে যান
Share profile|প্রোফাইল শেয়ার করুন
Copy link|লিংক কপি করুন
Copied!|কপি হয়েছে!
Download QR|কিউআর ডাউনলোড করুন
Previous member|আগের সদস্য
Next member|পরের সদস্য
More from|আরও পরিচিতি
Return to section|বিভাগে ফিরে যান
No upcoming events announced. Explore our past workshops, announcements and hackathons.|এখন কোনো আসন্ন আয়োজন ঘোষণা করা হয়নি। আগের কর্মশালা, ঘোষণা ও হ্যাকাথন দেখুন।
Search events|আয়োজন খুঁজুন
Category|ধরন
Status|অবস্থা
No matching events.|মিল আছে এমন আয়োজন পাওয়া যায়নি।
Clear filters|ফিল্টার সরান
All|সব
Event overview|আয়োজনের পরিচিতি
Students from across Presidency University explored a prediction problem using historical passenger data. Could a model estimate who survived the sinking of the Titanic?|প্রেসিডেন্সি ইউনিভার্সিটির শিক্ষার্থীরা পুরোনো যাত্রীর তথ্য দিয়ে একটি পূর্বানুমান সমস্যা সমাধানের চেষ্টা করেন। মডেল কি অনুমান করতে পারে টাইটানিক ডুবির ঘটনায় কে বেঁচে গিয়েছিলেন?
Copy event link|আয়োজনের লিংক কপি করুন
Share|শেয়ার করুন
Date|তারিখ
Venue|স্থান
Deadline|শেষ সময়
Deadline:|শেষ সময়:
Capacity|আসনসংখ্যা
More than 50 participants came together for a workshop on artificial intelligence, recorded as the first in the club archive.|কৃত্রিম বুদ্ধিমত্তা বিষয়ক কর্মশালায় ৫০ জনের বেশি অংশগ্রহণকারী একত্র হন। ক্লাবের আর্কাইভে এটিই প্রথম কর্মশালা হিসেবে উল্লেখ আছে।
A closer look at the practical challenges students explore through code, data and experiments.|কোড, ডেটা ও পরীক্ষার মাধ্যমে শিক্ষার্থীরা যেসব বাস্তব চ্যালেঞ্জ নিয়ে কাজ করে, সেগুলো কাছ থেকে দেখুন।
Explore our workshops and competitions through the club archive.|ক্লাবের আর্কাইভ থেকে আমাদের কর্মশালা ও প্রতিযোগিতার ছবি দেখুন।
Learn alongside other students, practice presenting your ideas and contribute to workshops and collaborative projects.|অন্য শিক্ষার্থীদের সঙ্গে শিখুন, নিজের ধারণা তুলে ধরার অনুশীলন করুন এবং কর্মশালা ও যৌথ প্রজেক্টে অবদান রাখুন।
Make AI part of your university experience|বিশ্ববিদ্যালয়ের জীবনে এআইকে যুক্ত করুন
Join students who are curious about AI, from beginners to experienced builders. Learn by doing, meet teammates and take your ideas beyond the classroom.|এআই নিয়ে আগ্রহী শিক্ষার্থীদের সঙ্গে যোগ দিন। নতুন বা অভিজ্ঞ যাই হোন, হাতে-কলমে শিখুন, দল গড়ুন এবং ধারণাকে ক্লাসের বাইরে কাজে লাগান।
Build practical AI skills|বাস্তব এআই দক্ষতা গড়ে তুলুন
Learn through workshops, coding practice and hands-on experiments.|কর্মশালা, কোডিং অনুশীলন ও হাতে-কলমে পরীক্ষা থেকে শিখুন।
Create projects together|একসঙ্গে প্রজেক্ট তৈরি করুন
Find collaborators, share ideas and build a portfolio of your own work.|সহকর্মী খুঁজুন, ধারণা ভাগ করুন আর নিজের কাজের পোর্টফোলিও তৈরি করুন।
Challenge yourself|নিজেকে চ্যালেঞ্জ করুন
Explore competitions and hackathons with other students.|অন্য শিক্ষার্থীদের সঙ্গে প্রতিযোগিতা ও হ্যাকাথনে অংশ নেওয়ার সুযোগ খুঁজুন।
Grow your network and leadership|পরিচিতি ও নেতৃত্বের দক্ষতা বাড়ান
Learn from peers and faculty, and help organize club activities.|সহপাঠী ও শিক্ষকদের কাছ থেকে শিখুন এবং ক্লাবের কার্যক্রম আয়োজনে সাহায্য করুন।
Application status|আবেদনের অবস্থা
Applications open|আবেদন চলছে
Membership recruitment|সদস্য সংগ্রহ
Application deadline|আবেদনের শেষ সময়
Applications close in|আবেদনের বাকি সময়
Applications closed|আবেদন বন্ধ
The application form appears here when a new intake opens. Organizers can also add an approved member directly.|নতুন সদস্য নেওয়া শুরু হলে আবেদন ফর্ম এখানে দেখা যাবে। আয়োজকেরা অনুমোদিত সদস্যকেও সরাসরি যোগ করতে পারেন।
Event registration is separate. Check each event for its own eligibility and registration window.|আয়োজনের নিবন্ধন আলাদা। প্রতিটি আয়োজনের যোগ্যতা ও নিবন্ধনের সময় দেখে নিন।
Apply for membership|সদস্যপদের জন্য আবেদন
Explore available events|চলমান ও আগের আয়োজন দেখুন
Eligibility|যোগ্যতা
Be an active student at Presidency University.|প্রেসিডেন্সি ইউনিভার্সিটির বর্তমান শিক্ষার্থী হতে হবে।
Accept the Constitution and club policies.|গঠনতন্ত্র ও ক্লাবের নীতিমালা মেনে নিতে হবে।
Maintain respectful conduct.|সম্মানজনক আচরণ বজায় রাখতে হবে।
Participate actively in club activities.|ক্লাবের কার্যক্রমে সক্রিয়ভাবে অংশ নিতে হবে।
Membership categories|সদস্যপদের ধরন
Executive Panel Members|নির্বাহী পরিষদের সদস্য
Alumni Members|প্রাক্তন শিক্ষার্থী সদস্য
Honorary Members|সম্মানসূচক সদস্য
Member rights|সদস্যের অধিকার
Participate in activities, attend general meetings, express constructive opinions and receive information about club programs.|কার্যক্রমে অংশ নেওয়া, সাধারণ সভায় উপস্থিত থাকা, গঠনমূলক মতামত দেওয়া এবং ক্লাবের কর্মসূচির তথ্য পাওয়া।
Responsibilities|দায়িত্ব
Follow the Constitution, maintain discipline, support club initiatives and uphold the club’s reputation. Treat others with respect, include different perspectives and act with integrity and professionalism.|গঠনতন্ত্র মেনে চলুন, শৃঙ্খলা বজায় রাখুন, ক্লাবের উদ্যোগে সহযোগিতা করুন ও সুনাম রক্ষা করুন। অন্যদের সম্মান করুন, ভিন্ন মতকে জায়গা দিন এবং সততা ও পেশাদারিত্ব বজায় রাখুন।
Frequently asked questions|সাধারণ প্রশ্নের উত্তর
Can I register for a workshop while membership is closed?|সদস্যপদের আবেদন বন্ধ থাকলে কি কর্মশালায় নিবন্ধন করতে পারব?
Yes, if registration is open and you meet the event’s eligibility requirements.|হ্যাঁ, নিবন্ধন খোলা থাকলে এবং আয়োজনের যোগ্যতা পূরণ করলে পারবেন।
How can I ask about the next intake?|পরের সদস্য সংগ্রহ সম্পর্কে কীভাবে জানব?
Email|Email
for membership inquiries.|ঠিকানায় সদস্যপদ সম্পর্কে জানতে যোগাযোগ করুন।
No application deadline has been announced.|আবেদনের শেষ সময় এখনও ঘোষণা করা হয়নি।
How can I help organize activities?|আয়োজনে কীভাবে সহায়তা করতে পারি?
Volunteer Members support activity coordination. Ask the club about opportunities to help.|স্বেচ্ছাসেবক সদস্যরা আয়োজন সমন্বয়ে সহায়তা করেন। কীভাবে সাহায্য করা যায়, ক্লাবের সঙ্গে যোগাযোগ করুন।
Check a PUAIC membership card or confirm active membership using a Student ID.|PUAIC-এর সদস্য কার্ড যাচাই করুন অথবা Student ID দিয়ে সক্রিয় সদস্যপদ নিশ্চিত করুন।
Check by Student ID|Student ID দিয়ে যাচাই
No sign-in is needed. For active members who have consented to public verification, this shows their name and club designation. Email and contact details are never shown.|লগইন করার প্রয়োজন নেই। যে সক্রিয় সদস্যরা জনসমক্ষে যাচাইয়ের সম্মতি দিয়েছেন, তাঁদের নাম ও ক্লাবের পদ এখানে দেখা যাবে। ইমেইল ও যোগাযোগের তথ্য কখনো দেখানো হয় না।
Student ID|Student ID
Check a membership card|সদস্য কার্ড যাচাই করুন
Enter the Membership ID printed on a card, or open its QR link. Use the Student ID form to check a member’s name and club designation.|কার্ডে লেখা Membership ID দিন বা কিউআর লিংক খুলুন। Student ID ফর্ম ব্যবহার করে সদস্যের নাম ও ক্লাবের পদ যাচাই করুন।
Membership ID or QR token|Membership ID or QR token
New to the club?|ক্লাবে নতুন?
See how to apply|আবেদনের পদ্ধতি দেখুন
. An organizer reviews applications and issues Membership IDs after approval.|। আয়োজক আবেদন যাচাই করেন এবং অনুমোদনের পর Membership ID দেন।
Checking.|যাচাই হচ্ছে।
Too many checks. Try later.|অনেকবার যাচাই করা হয়েছে। পরে চেষ্টা করুন।
Verification unavailable. Try again later.|যাচাই এখন সম্ভব হচ্ছে না। পরে চেষ্টা করুন।
Active PUAIC membership verified.|PUAIC-এর সক্রিয় সদস্যপদ যাচাই হয়েছে।
No active public membership could be verified.|সক্রিয় ও জনসমক্ষে যাচাইযোগ্য সদস্যপদ পাওয়া যায়নি।
No public membership could be verified.|জনসমক্ষে যাচাইযোগ্য সদস্যপদ পাওয়া যায়নি।
Active|সক্রিয়
Inactive|নিষ্ক্রিয়
Contact us|যোগাযোগ করুন
Get in touch with the club about events, research, academic partnerships or sponsorship.|আয়োজন, গবেষণা, শিক্ষাগত সহযোগিতা অথবা স্পনসরশিপ সম্পর্কে ক্লাবের সঙ্গে যোগাযোগ করুন।
Start a conversation|কথা বলুন
Choose a subject to email the club.|ক্লাবে ইমেইল করতে একটি বিষয় বেছে নিন।
General inquiries|সাধারণ জিজ্ঞাসা
Academic collaboration|শিক্ষাগত সহযোগিতা
Research collaboration|গবেষণায় সহযোগিতা
Sponsorship|স্পনসরশিপ
Send a message|বার্তা পাঠান
Full name|পুরো নাম
Phone / WhatsApp|Phone / WhatsApp
Subject|বিষয়
Message|বার্তা
Submit|জমা দিন
message|বার্তা
application|আবেদন
I consent to PUAIC storing these details privately to review and respond to my|আমার তথ্য গোপনে সংরক্ষণ করে আমার
. For correction or deletion, contact the club.|পর্যালোচনা ও উত্তর দেওয়ার জন্য PUAIC-কে সম্মতি দিচ্ছি। তথ্য সংশোধন বা মুছে ফেলতে ক্লাবের সঙ্গে যোগাযোগ করুন।
If approved, I consent to public verification of my name, club designation and active status by Student ID, and name, masked ID, department, term, role and status by membership card. My phone stays private.|অনুমোদিত হলে Student ID দিয়ে আমার নাম, ক্লাবের পদ ও সক্রিয় অবস্থা যাচাই এবং সদস্য কার্ড দিয়ে নাম, আংশিক গোপন আইডি, বিভাগ, মেয়াদ, পদ ও অবস্থা যাচাইয়ের সম্মতি দিচ্ছি। আমার ফোন নম্বর গোপন থাকবে।
After approval, check your membership using your Student ID on the|অনুমোদনের পরে আপনার Student ID দিয়ে
membership verification page|সদস্যপদ যাচাইয়ের পেজে যাচাই করুন
. No automatic email is sent.|। স্বয়ংক্রিয় ইমেইল পাঠানো হয় না।
Unable to confirm submission.|জমা হয়েছে কি না নিশ্চিত করা যায়নি।
Unable to confirm submission. Please contact the club.|জমা হয়েছে কি না নিশ্চিত করা যায়নি। ক্লাবের সঙ্গে যোগাযোগ করুন।
Website credits|ওয়েবসাইটের কৃতিত্ব
Presidency University AI Club, Dhaka, Bangladesh.|প্রেসিডেন্সি ইউনিভার্সিটি এআই ক্লাব, ঢাকা, বাংলাদেশ।
Original website|মূল ওয়েবসাইট
Design and development by Fardin Hasan Mayen.|মূল নকশা ও উন্নয়ন: Fardin Hasan Mayen।
RMS Titanic photograph · Wikimedia Commons|আরএমএস টাইটানিকের ছবি · উইকিমিডিয়া কমন্স
Scheduled maintenance|নির্ধারিত রক্ষণাবেক্ষণ
Please check back soon.|কিছুক্ষণ পরে আবার দেখুন।
Live updates are unavailable. Only permanent club information is shown.|লাইভ তথ্য এখন পাওয়া যাচ্ছে না। শুধু ক্লাবের স্থায়ী তথ্য দেখানো হচ্ছে।
Profile unavailable|প্রোফাইল পাওয়া যাচ্ছে না
This profile may have moved or may no longer be public.|এই প্রোফাইলের ঠিকানা বদলে থাকতে পারে অথবা এখন আর সবার জন্য উন্মুক্ত নয়।
Loading PUAIC…|PUAIC লোড হচ্ছে…
Biography|সংক্ষিপ্ত পরিচয়
Technical skills|প্রযুক্তিগত দক্ষতা
Selected publications|নির্বাচিত প্রকাশনা
Featured projects|বিশেষ প্রজেক্ট
Club contributions|ক্লাবে অবদান
Other appointments|অন্যান্য দায়িত্ব
Academic background|শিক্ষাগত পরিচয়
Research interests|গবেষণার আগ্রহ
Teaching interests|পাঠদানের আগ্রহ
Experience|অভিজ্ঞতা
Achievements|অর্জন
Leadership|নেতৃত্ব
Event details|আয়োজনের বিস্তারিত
Original notice (PDF)|মূল নোটিশ (PDF)
Speakers|বক্তারা
Schedule · Dhaka|সময়সূচি · ঢাকা
Questions|প্রশ্ন
Join waitlist|অপেক্ষার তালিকায় যোগ দিন
View event details|আয়োজনের বিস্তারিত দেখুন
Add to calendar|ক্যালেন্ডারে যোগ করুন
Live availability is temporarily unavailable.|আসনের হালনাগাদ তথ্য সাময়িকভাবে পাওয়া যাচ্ছে না।
View events|আয়োজন দেখুন
Explore past events ↗|আগের আয়োজন দেখুন ↗
Event spotlight|বিশেষ আয়োজন
Fee ·|ফি ·
Eligibility ·|যোগ্যতা ·
remaining|বাকি
booked|নিবন্ধিত
% capacity filled|% আসন পূর্ণ
Unlimited|সীমাহীন
Limited|সীমিত
Registration closes within|নিবন্ধন শেষ হবে
hours|ঘণ্টার মধ্যে
Return to event|আয়োজনে ফিরে যান
Save your reference|রেফারেন্স নম্বর সংরক্ষণ করুন
. Your request is pending review. Attendance is confirmed only after approval.|। আপনার আবেদন যাচাইয়ের অপেক্ষায় আছে। অনুমোদনের পরই অংশগ্রহণ নিশ্চিত হবে।
How we use your details|আপনার তথ্য কীভাবে ব্যবহার করি
Authorized PUAIC organizers use your answers to review eligibility, manage attendance and contact you about this event. For a correction or deletion request, email|অনুমোদিত PUAIC আয়োজকেরা আপনার উত্তর ব্যবহার করে যোগ্যতা যাচাই, উপস্থিতি ব্যবস্থাপনা ও এই আয়োজন সম্পর্কে যোগাযোগ করেন। তথ্য সংশোধন বা মুছে ফেলতে ইমেইল করুন
. This form does not apply for club membership.|। এই ফর্ম ক্লাবের সদস্যপদের আবেদন নয়।
Choose an option|একটি বিকল্প বেছে নিন
fields completed · * Required|ঘর পূরণ হয়েছে · * আবশ্যক
of|এর মধ্যে
Check answers|উত্তর যাচাই করুন
Register|নিবন্ধন করুন
Register now|এখন নিবন্ধন করুন
Registration|নিবন্ধন
Apply now|এখন আবেদন করুন
No event photos published yet.|এখনও কোনো আয়োজনের ছবি প্রকাশ করা হয়নি।
Browse activities|কার্যক্রম দেখুন
Membership information|সদস্যপদের তথ্য
Club updates|ক্লাবের খবর
Paper|গবেষণাপত্র
Demo|ডেমো
Previous|আগেরটি
Next|পরেরটি
Close|বন্ধ করুন
Open menu|মেনু খুলুন
Close menu|মেনু বন্ধ করুন
Required|আবশ্যক
Optional|ঐচ্ছিক
First name|নামের প্রথম অংশ
Last name|নামের শেষ অংশ
Name|নাম
Phone|ফোন
Department|বিভাগ
Year|বর্ষ
General Member|সাধারণ সদস্য
Verified member|যাচাইকৃত সদস্য
Registration successful|নিবন্ধন সফল হয়েছে
Registration pending|নিবন্ধন যাচাইয়ের অপেক্ষায়
Presidency University AI Club (PUAIC) presents Machine Learning Bootcamp 2026, a hands-on workshop designed for students interested in exploring artificial intelligence and machine learning. What you will learn: • Introduction to Artificial Intelligence and Machine Learning • Python for Data Science • Data preprocessing with Pandas and NumPy • Exploratory Data Analysis and Visualization • Building your first Machine Learning model • Model evaluation and prediction • Introduction to Kaggle competitions Requirements: • Basic programming knowledge • Personal laptop (recommended) • Google account for Google Colab Benefits: • Hands-on practical experience • Digital certificate of participation • Access to learning resources • Networking opportunities with AI enthusiasts Registration Fee: Free Eligibility: All students of Presidency University Organized by Presidency University AI Club (PUAIC). This is a test event for website functionality verification.|প্রেসিডেন্সি ইউনিভার্সিটি এআই ক্লাবের মেশিন লার্নিং বুটক্যাম্প ২০২৬ হলো এআই ও মেশিন লার্নিংয়ে আগ্রহী শিক্ষার্থীদের জন্য হাতে-কলমে কর্মশালা। যা শিখবেন: এআই ও মেশিন লার্নিংয়ের পরিচয়, ডেটা সায়েন্সের জন্য Python, Pandas ও NumPy দিয়ে ডেটা প্রস্তুতকরণ, ডেটা বিশ্লেষণ ও ভিজ্যুয়ালাইজেশন, প্রথম মেশিন লার্নিং মডেল তৈরি, মডেল মূল্যায়ন ও পূর্বানুমান, Kaggle প্রতিযোগিতার পরিচয়। প্রাথমিক প্রোগ্রামিং জ্ঞান ও Google Colab-এর জন্য Google অ্যাকাউন্ট প্রয়োজন; ব্যক্তিগত ল্যাপটপ থাকলে ভালো। সুবিধা: বাস্তব অনুশীলন, অংশগ্রহণের ডিজিটাল সনদ, শেখার উপকরণ ও এআইয়ে আগ্রহীদের সঙ্গে পরিচয়। নিবন্ধন বিনামূল্যে; প্রেসিডেন্সি ইউনিভার্সিটির সব শিক্ষার্থী যোগ্য। আয়োজক: PUAIC। এটি ওয়েবসাইটের কার্যকারিতা যাচাইয়ের পরীক্ষামূলক আয়োজন।
All categories|সব ধরন
Title or topic|শিরোনাম বা বিষয়
Event registration|আয়োজনের নিবন্ধন
Registration preview|নিবন্ধনের প্রিভিউ
Preview state|প্রিভিউয়ের অবস্থা
Beginner|শিক্ষানবিশ
Intermediate|মধ্যম স্তর
Advanced|অভিজ্ঞ
Experience level|অভিজ্ঞতার স্তর
I agree|আমি সম্মত
Proceed|এগিয়ে যান
Submit registration|নিবন্ধন জমা দিন
Confirm registration|নিবন্ধন নিশ্চিত করুন
Sending|পাঠানো হচ্ছে
Sending…|পাঠানো হচ্ছে…
Application received|আবেদন গ্রহণ করা হয়েছে
Message received|বার্তা গ্রহণ করা হয়েছে
Your application has been received.|আপনার আবেদন গ্রহণ করা হয়েছে।
No application deadline has been announced.|আবেদনের শেষ সময় এখনও ঘোষণা করা হয়নি।
Development only · Fictional workshop|শুধু পরীক্ষা · কাল্পনিক কর্মশালা
Try registration preview|নিবন্ধনের প্রিভিউ দেখুন
Form progress|ফর্ম পূরণের অগ্রগতি
Activity photos|আয়োজনের ছবি
Primary|প্রধান মেনু
PUAIC home|PUAIC হোম
Open|খুলুন
Fully booked|সব আসন পূর্ণ
Free|বিনামূল্যে
Dhaka|ঢাকা
Male|পুরুষ
Female|নারী
Other|অন্যান্য
Registration has not started. Check the opening time on the event page.|নিবন্ধন এখনও শুরু হয়নি। আয়োজনের পেজে শুরুর সময় দেখুন।
The registration deadline has passed.|নিবন্ধনের সময় শেষ হয়েছে।
This event was cancelled. Registration is unavailable.|আয়োজনটি বাতিল হয়েছে। নিবন্ধন সম্ভব নয়।
All places have been filled.|সব আসন পূর্ণ হয়েছে।
This email or student ID already has a registration for this event.|এই ইমেইল বা Student ID দিয়ে এই আয়োজনে আগেই নিবন্ধন করা হয়েছে।
The server could not save your response. Try again later.|আপনার উত্তর সংরক্ষণ করা যায়নি। পরে আবার চেষ্টা করুন।
Opening soon|শিগগিরই নিবন্ধন শুরু হবে
Duplicate|আগেই নিবন্ধিত
Service unavailable|সেবা এখন পাওয়া যাচ্ছে না
Waitlist entry received · no seat reserved|অপেক্ষার তালিকায় আবেদন গৃহীত · আসন সংরক্ষিত হয়নি
Registration received|নিবন্ধনের আবেদন গৃহীত
Registration preview|নিবন্ধনের প্রিভিউ
Development preview only. Use fictional values. Nothing is sent or saved.|শুধু পরীক্ষামূলক প্রিভিউ। কাল্পনিক তথ্য ব্যবহার করুন। কোনো তথ্য পাঠানো বা সংরক্ষণ করা হয় না।
Form|ফর্ম
Confirm|নিশ্চিত করুন
Submitting…|জমা দেওয়া হচ্ছে…
Sending…|পাঠানো হচ্ছে…
Preview validated|প্রিভিউ সঠিকভাবে যাচাই হয়েছে
Check answers|উত্তর যাচাই করুন
Consent|সম্মতি
Select your department|বিভাগ নির্বাচন করুন
Choose a category|ধরন বেছে নিন
Club role|ক্লাবের পদ
Member|সদস্য
Member ID|Membership ID
Congratulations!|অভিনন্দন!
Learn. Build. Belong.|শিখো। তৈরি করো। যুক্ত হও।
Find your next step at PUAIC.|পিইউএআইসিতে নিজের পরবর্তী পদক্ষেপ খুঁজে নাও।
Hands-on Python and machine learning workshops.|হাতে-কলমে পাইথন ও মেশিন লার্নিং ওয়ার্কশপ।
Build something real|বাস্তব কিছু তৈরি করো
Train models and solve practical problems.|মডেল প্রশিক্ষণ ও বাস্তব সমস্যার সমাধান।
See student projects|ছাত্রদের প্রকল্প দেখো
Find your team|নিজের দল খুঁজে নাও
Meet peers, share ideas and organize events.|সহপাঠীদের সঙ্গে পরিচয়, ধারণা বিনিময় ও আয়োজন।
Registration deadline|নিবন্ধনের শেষ সময়
Registration closes in|নিবন্ধনের বাকি সময়
`;
const curated = Object.fromEntries(pairs.trim().split("\n").map(line=>{const i=line.indexOf("|");return [normalizeCopy(line.slice(0,i)),line.slice(i+1)];})) as Record<string,string>;
export function translateCopy(value:string, extra:Record<string,string> = {}):string {
  const key = normalizeCopy(value);
  if (["student id","membership id","membership id or qr token","qr","email","phone","phone / whatsapp","whatsapp","github","linkedin","puaic"].includes(key)) return value;
  if (value.trimEnd().endsWith(" *")) return translateCopy(value.trimEnd().slice(0,-2),extra) + " *";
  const direct = (Object.hasOwn(extra,key) ? extra[key] : undefined) ?? (Object.hasOwn(curated,key) ? curated[key] : undefined);
  if (direct) return (value.match(/^\s*/)?.[0] ?? "") + direct + (value.match(/\s*$/)?.[0] ?? "");
  if (value.includes(" · ")) return value.split(" · ").map(part => translateCopy(part,extra)).join(" · ");
  if (/\b\d{1,2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4}/.test(value)) {
    const months: Record<string,string> = {Jan:"জানুয়ারি",Feb:"ফেব্রুয়ারি",Mar:"মার্চ",Apr:"এপ্রিল",May:"মে",Jun:"জুন",Jul:"জুলাই",Aug:"আগস্ট",Sep:"সেপ্টেম্বর",Oct:"অক্টোবর",Nov:"নভেম্বর",Dec:"ডিসেম্বর"};
    return value.replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g,m=>months[m]).replace(/Dhaka/g,"ঢাকা").replace(/\d/g,d=>"০১২৩৪৫৬৭৮৯"[Number(d)]);
  }
  return value;
}
