interface Chair {
    name: string;
    role: string;
    email: string;
    emailConfirmed: boolean;
}

interface Committee {
    id: string;
    code: string;
    type: 'General Assembly' | 'Crisis';
    title: string;
    committeeName: string;
    description: string;
    image: string;
    chairs: Chair[];
    guide: string;
    letter: string;
}

const COMMITTEES: Committee[] = [
    {
        id: 'sochum',
        code: 'sochum',
        type: 'General Assembly',
        committeeName: 'SOCHUM',
        title: 'Protecting Indigenous Land Defenders and Environmental Refugees',
        description: `Across the world, Indigenous communities face growing challenges to their ancestral lands, livelihoods, and cultural preservation as a result of environmental degradation, resource extraction, and displacement. Meanwhile, individuals advocating for Indigenous land rights and environmental protection face threats to their safety and freedom. Delegates must address the protection of Indigenous land defenders, the rights of displaced populations, international accountability, and the role of the United Nations in safeguarding vulnerable communities.`,
        image: '/committees/sochumBg.webp',
        chairs: [
            { name: 'Chloe Coleman', role: 'Head Chair', email: 'ccoleman27@nobles.edu', emailConfirmed: true },
            { name: 'Eli Wember', role: 'Co-Chair', email: 'ewember29@nobles.edu', emailConfirmed: true }
        ],
        guide: 'sochum',
        letter: `Esteemed Delegates,

My name is Chloe Coleman, and along with my Co-Chair Eli Wember, I am super excited to be your Head Chair and to welcome you all to SOCHUM’s General Assembly committee on protecting Indigenous Land Defenders and environmental refugees. This is my fourth year chairing an NGMUN General Assembly committee! Outside of competing in and judging Model UN, I love to do parliamentary debate, write for on-campus publications, and paint. I’m also a leader for four affinity groups on campus. Beyond academics, I am one of the captains of Nobles’ co-ed varsity wrestling team!

Given the pressing issue of climate change and increasing global concern about land and climate refugees, the topic we will investigate during the committee is only growing in importance. What I love about Model UN is that the dialogue we engage in during committee is directly connected to the world around us today. In preparing for the committee, you will all be better-informed global citizens equipped with the tools to advocate for a better tomorrow. I expect you all to come prepared to present creative and feasible solutions while respectfully engaging with differing perspectives and ideas during both moderated and unmoderated caucuses. Furthermore, you all are expected to conduct additional research to gain a more individualized and in-depth understanding beyond the information provided in the background guide. I hope that you all come to the committee ready to challenge yourselves and learn.

Henceforth, Eli and I will provide feedback on position papers that present the aforementioned additional research. Please send your position papers to ccoleman27@nobles.edu by April 18, 2027, if you would like us to make suggestions. The earlier you send it, the better. Final position papers should also be sent to the same email by the night of April 25th. Please feel free to reach out with any questions. We’re looking forward to seeing your hard work!

Sincerely,
Chloe Coleman & Eli Wember
ccoleman27@nobles.edu`
    },
    {
        id: 'ecofin',
        code: 'ecofin',
        type: 'General Assembly',
        committeeName: 'ECOFIN',
        title: 'Deep Sea Mining and the Future of the Ocean',
        description: `As demand for critical minerals increases, deep-sea mining has emerged as a potential source of valuable resources for the global economy, while raising concerns about marine biodiversity, environmental sustainability, and international maritime law. With countries divided over the economic opportunities and ecological risks of deep-sea extraction, delegates must consider how the international community should regulate ocean resources, balance economic development with environmental protection, and determine the future of deep-sea mining.`,
        image: '/committees/ecofinBg.jpg',
        chairs: [
            { name: 'Sanaaya Hora', role: 'Head Chair', email: 'shora28@nobles.edu', emailConfirmed: true },
            { name: 'Teddy Dlugosch', role: 'Co-Chair', email: 'tdlugosch29@nobles.edu', emailConfirmed: true }
        ],
        guide: 'ecofin',
        letter: `Esteemed Delegates,

Welcome to the NGMUN IX Deep Sea Mining General Assembly committee! My name is Sanaaya, and I will be your Head Chair. Along with my Co-Chair, Teddy, we are super excited for this committee!

I am a junior at Nobles, where I love writing for our science publication, coding F1-themed games, and playing tennis with my friends. I started Model UN a little less than two years ago, at the end of my freshman year. Since then, I’ve been in chaotic crisis committees, complex regional bodies, and high-stakes dual-delegate committees. Our general expectations for this committee are simple: build creative solutions, understand the complexities of the topic, and have fun. You and your fellow delegates will work to create a comprehensive resolution that will address the conflict at hand. We hope delegates will be engaged in committee and will lean into the various possibilities for debate. Good solutions are versatile, adaptable, and uniquely yours. We can’t wait to see the creative solutions you will bring to our committee!

Regarding position papers, Teddy and I are open to providing feedback. Please send your position papers to shora28@nobles.edu by April 18, 2027, if you would like us to make suggestions. The earlier you send it, the better. Final position papers should also be sent to the same email by the night of April 25th. Please feel free to reach out with any questions.

Sincerely,
Sanaaya Hora & Teddy Dlugosch
shora28@nobles.edu`
    },
    {
        id: 'disec',
        code: 'disec',
        type: 'General Assembly',
        committeeName: 'DISEC',
        title: 'The Sudan Crisis',
        description: `Since the outbreak of conflict in April 2023 between the Sudanese Armed Forces and the Rapid Support Forces, Sudan has faced prolonged political instability, widespread displacement, and a deepening humanitarian crisis. The conflict has also raised concerns about regional security, foreign involvement, arms transfers, and violations of international humanitarian law. Delegates must consider how the international community can address the conflict, protect civilian populations, support diplomatic efforts toward peace, and establish measures to promote long-term stability in Sudan and the surrounding region.`,
        image: '/committees/disecBg.webp',
        chairs: [
            { name: 'Bella Bessa Mackenzie-Grieve', role: 'Head Chair', email: 'bbessa28@nobles.edu', emailConfirmed: true },
            { name: 'Luana Keefe', role: 'Co-Chair', email: 'lkeefe29@nobles.edu', emailConfirmed: true }
        ],
        guide: 'disec',
        letter: `Esteemed Delegates,

Welcome to The Sudan Crisis Committee of NGMUN IX! My name is Bella Bessa, and alongside my Co-Chair Luana Keefe, I am thrilled to be the Head Chair of your committee this year. I am currently a junior at Noble and Greenough School, and I came to Nobles as a freshman. Outside of Model UN, I am an active member of the Mock Trial Club, International Affairs Club, Nobles’ Latinx affinity space, and I also write for various publications at Nobles. I love to read and write, and in my free time I like to listen to music, hang out with my friends and family, and bake.

I have participated in Model UN at Nobles since my freshman year, and I have been lucky enough to attend several conferences, covering a broad range of topics. I became interested in Model UN because it allowed me to combine my love of public speaking with my interest in international relations and diplomacy. At NGMUN, I look forward to a well-paced committee with passionate moderated and unmoderated caucuses to address the issue at hand efficiently and effectively. I encourage all delegates to use diplomacy and decorum with all countries regardless of their stances. Luana and I cannot wait to see your innovative and detailed resolutions and ideas.

Luana and I strongly encourage all delegates to do independent research and write position papers on their country’s stance. This background guide serves as a general framework of the issue at hand, but delegates should conduct their own research to learn more about their country’s history and perspective. The key points and bibliography are great places to begin your own exploration. Luana and I are open to providing feedback. Please send your position papers to bbessa28@nobles.edu by April 18, 2027, if you would like us to make suggestions. The earlier you send it, the better. Final position papers should also be sent to the same email by the night of April 25th. Please feel free to reach out with any questions.

Sincerely,
Bella Bessa & Luana Keefe
bbessa28@nobles.edu`
    },
    {
        id: 'arendelle-succession-crisis',
        code: 'frozen',
        type: 'Crisis',
        committeeName: 'Frozen',
        title: 'Arendelle Succession Crisis',
        description: `Anna and Elsa have inherited a kingdom still recovering from crisis, but neither is prepared to navigate the political, economic, and diplomatic challenges of ruling Arendelle. With tensions rising both within the kingdom and beyond its borders, the sisters call upon trusted advisors, foreign dignitaries, and influential figures to help determine Arendelle's future. Delegates must navigate questions of succession, governance, diplomacy, and public trust before the kingdom falls into further instability.`,
        image: '/committees/arendelleBg.jpg',
        chairs: [
            { name: 'Lucy Wildeman', role: 'Head Chair', email: 'lwildeman28@nobles.edu', emailConfirmed: true },
            { name: 'Cole Ogden', role: 'Co-Chair', email: 'cogden27@nobles.edu', emailConfirmed: true }
        ],
        guide: 'frozen',
        letter: `Esteemed Delegates,

Welcome to NGMUN IX! My name is Lucy Wildeman, and I’m so excited to be your Head Chair for this year’s conference along with my Co-Chair, Cole Ogden! I love Model UN, and I hope by attending this conference, you’ll love it too, if you don’t already. Crisis is unique in that you can take on a character, build relationships in a fictional world, and experience some made-up magic for a day.

I’ve been in Model UN for three years now, and I truly love every conference I attend. I love meeting new people in committee, finding creative solutions to complex problems, and finding ways to compromise on conflicting views. I hope that by attending this committee, you’ll do the same. From ice sculptures and magical trolls to castles, I look forward to delegates tackling the challenges that arise and committing themselves to common ground.

As with every Model UN conference, preparation is key. When considering the crisis at hand and the committee's demands, ensure that you are knowledgeable and well-versed in Arendelle through both research and position papers. Cole and I are open to providing feedback. Please send your position papers to lwildeman28@nobles.edu by April 18th, 2027, if you would like us to make suggestions. The earlier you send it, the better. Final position papers should also be sent to the same email by the night of April 25th. Please feel free to reach out with any questions.

Sincerely,
Lucy Wildeman & Cole Ogden
lwildeman28@nobles.edu`
    },
    {
        id: 'house-of-odysseus',
        code: 'odysseus',
        type: 'Crisis',
        committeeName: 'Odysseus',
        title: 'House of Odysseus and Suitors',
        description: `After twenty years away fighting in the Trojan War and struggling to find his way home, Odysseus has yet to return to Ithaca. In his absence, his palace has been overrun by suitors competing for Penelope's hand and, more importantly, control of the throne. With Ithaca's political future hanging in the balance, competing factions must navigate questions of legitimacy, loyalty, power, and succession. Will the kingdom remain under the House of Odysseus, or will the suitors succeed in seizing control?`,
        image: '/committees/odysseusBg.jpg',
        chairs: [
            { name: 'Sanjit Govindarajan', role: 'Head Chair', email: 'sgovindarajan28@nobles.edu', emailConfirmed: true },
            { name: 'Madi Grossman', role: 'Co-Chair', email: 'mgrossman29@nobles.edu', emailConfirmed: true }
        ],
        guide: 'odysseus',
        letter: `Esteemed Delegates,

Welcome to the House of Odysseus Committee for NGMUN IX! My name is Sanjit Govindarajan, and along with my Co-Chair, Madi Grossman, I am thrilled to be your Head Chair for this session. I am a junior at Nobles and particularly enjoy history, math, and chemistry. I have been attending the school since 7th grade and have absolutely loved my time here—I’m sure you will have a similar experience, even if you are only here for a fraction of the time!

I have been part of the Model UN program at Nobles since 7th grade and have participated in both single and multi-day crisis, specialized, and GA committees in my Model UN career. I am also a member of the Varsity Squash and Tennis teams for Nobles, have been practicing karate since I was around four years old, and thoroughly enjoy leading the Model UN, Mock Trial, Philosophy, and Bullish Dawgs (Economics and Investing) clubs at Nobles!

Generally, I am a firm proponent of the idea that Model UN is only as fun as the effort you put into it. For the House of Odysseus Committee, the expectation is that you come prepared with knowledge of your character and the broader topic at hand; that said, Model UN can be an extremely fun experience, so make the most of it! Regarding position papers, Madi and I are open to providing feedback. Please send your position papers to sgovindarajan28@nobles.edu by April 18, 2027, if you would like us to make suggestions. The earlier you send it, the better. Final position papers should also be sent to the same email by the night of April 25th. Please feel free to reach out with any questions.

Sincerely,
Sanjit Govindarajan & Madi Grossman
sgovindarajan28@nobles.edu`
    },
    {
        id: 'ministry-of-magic',
        code: 'magic',
        type: 'Crisis',
        committeeName: 'Ministry of Magic',
        title: 'Harry Potter and The Ministry of Magic',
        description: `The Ministry of Magic is facing an unprecedented political crisis. Following a series of events that have shaken the wizarding world, public trust in magical leadership is deteriorating, factions within the Ministry are fighting for influence, and threats to the stability of the magical community are growing. With the future of the Ministry uncertain, influential witches, wizards, and political figures must come together to determine how the wizarding world will be governed. Delegates must navigate political corruption, magical law, public safety, and the balance between secrecy and transparency.`,
        image: '/committees/ministryBg.jpg',
        chairs: [
            { name: 'Lauren Peloquin', role: 'Head Chair', email: 'lpeloquin27@nobles.edu', emailConfirmed: true },
            { name: 'James Fair', role: 'Co-Chair', email: 'jfair27@nobles.edu', emailConfirmed: true }
        ],
        guide: 'harrypotter',
        letter: `Dear Delegates,

Welcome to the Harry Potter Crisis Committee at NGMUN IX!! My name is Lauren Peloquin, and I’m super excited to be your Head Chair for this committee, along with my amazing Co-Chair, James Fair! I’m a senior and the president of the Model UN and Debate Club at Nobles, and this is my sixth year doing Model UN. After attending my first crisis committee in 7th grade, crisis has held a special place in my heart. Unlike General Assembly committees, crisis committees allow you to take on a character, research unique and sometimes fictional events (like the world of Harry Potter!), and, of course, implement creative solutions in a fast-paced environment. Whether you’re a veteran crisis delegate or this is your first time participating in Model UN, I can promise you that this committee will certainly be a fun and rewarding experience!

Aside from Model UN, I am an avid reader and movie watcher, and I love discussing anything related to science fiction or fantasy books. At Nobles, I’m also involved in the Mock Trial Club, cross country, and student government. On the weekends, you can either find me in a bookstore or on my town’s hiking trails!

James and I are so excited to see how this crisis will play out in committee. While set in a fictional world, the Harry Potter realm raises important philosophical questions that apply to our world today, in which many governments are undergoing restructuring following regime changes and political coups. The ultimate question this committee will determine is the fate of the wizarding world itself. With Voldemort defeated in the Battle of Hogwarts, the Ministry of Magic is in shambles, and it appears a new generation of leadership is needed for the wizarding world to be restored to its original glory. This committee will have ample opportunity to change the timeline of the Harry Potter series, particularly the events that follow in The Cursed Child, beginning chronologically at the end of the Battle of Hogwarts in Deathly Hallows.

Please remember that while this topic is both fictional and fun, it is still essential to research in Model UN. Part of what makes Model UN so fun is when delegates come to the committee prepared to debate key issues and ready to develop detailed and creative solutions to complex problems. Writing position papers is crucial for your research and understanding both the context of the issue and your character's role in it. That being said, it is important that your position paper reflects your character's position and shows your understanding of the event and how your character wants to take action. Please send your position papers to me at lpeloquin27@nobles.edu by April 18th, 2027, at the latest, if you would like me to give feedback on your rough drafts. Final drafts should be shared with me by April 25th. At any point, if you have questions leading up to the conference, please feel free to reach out. There are no bad questions!

Sincerely,
Lauren Peloquin & James Fair
lpeloquin27@nobles.edu`
    }
];

export default COMMITTEES;
export type { Committee, Chair };
