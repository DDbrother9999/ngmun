interface Chair {
    name: string;
    role: string;
    email: string;
    emailConfirmed: boolean;
}

interface Committee {
    id: string;
    type: 'General Assembly' | 'Crisis';
    title: string;
    committeeName: string;
    description: string;
    image: string;
    chairs: Chair[];
    backgroundGuideUrl: string;
    letter: string;
}

const COMMITTEES: Committee[] = [
    {
        id: 'sochum',
        type: 'General Assembly',
        committeeName: 'SOCHUM',
        title: 'Protecting Indigenous Land Defenders and Environmental Refugees',
        description: `Across the world, Indigenous communities face growing challenges to their ancestral lands, livelihoods, and cultural preservation as a result of environmental degradation, resource extraction, and displacement. Meanwhile, individuals advocating for Indigenous land rights and environmental protection face threats to their safety and freedom. Delegates must address the protection of Indigenous land defenders, the rights of displaced populations, international accountability, and the role of the United Nations in safeguarding vulnerable communities.`,
        image: 'committees/sochumBg.webp',
        chairs: [
            { name: 'Chloe Coleman', role: 'Head Chair', email: 'ccoleman27@nobles.edu', emailConfirmed: true },
            { name: 'Eli Wember', role: 'Co-Chair', email: 'ewember29@nobles.edu', emailConfirmed: true }
        ],
        backgroundGuideUrl: '',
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
        type: 'General Assembly',
        committeeName: 'ECOFIN',
        title: 'Deep Sea Mining and the Future of the Ocean',
        description: `As demand for critical minerals increases, deep-sea mining has emerged as a potential source of valuable resources for the global economy, while raising concerns about marine biodiversity, environmental sustainability, and international maritime law. With countries divided over the economic opportunities and ecological risks of deep-sea extraction, delegates must consider how the international community should regulate ocean resources, balance economic development with environmental protection, and determine the future of deep-sea mining.`,
        image: 'committees/ecofinBg.jpg',
        chairs: [
            { name: 'Sanaaya Hora', role: 'Head Chair', email: 'shora28@nobles.edu', emailConfirmed: true },
            { name: 'Teddy Dlugosch', role: 'Co-Chair', email: 'tdlugosch29@nobles.edu', emailConfirmed: true }
        ],
        backgroundGuideUrl: '',
        letter: ''
    },
    {
        id: 'disec',
        type: 'General Assembly',
        committeeName: 'DISEC',
        title: 'The Sudan Crisis',
        description: `Since the outbreak of conflict in April 2023 between the Sudanese Armed Forces and the Rapid Support Forces, Sudan has faced prolonged political instability, widespread displacement, and a deepening humanitarian crisis. The conflict has also raised concerns about regional security, foreign involvement, arms transfers, and violations of international humanitarian law. Delegates must consider how the international community can address the conflict, protect civilian populations, support diplomatic efforts toward peace, and establish measures to promote long-term stability in Sudan and the surrounding region.`,
        image: 'committees/disecBg.webp',
        chairs: [
            { name: 'Bella Bessa Mackenzie-Grieve', role: 'Head Chair', email: 'bbessa28@nobles.edu', emailConfirmed: true },
            { name: 'Luana Keefe', role: 'Co-Chair', email: 'lkeefe29@nobles.edu', emailConfirmed: true }
        ],
        backgroundGuideUrl: '',
        letter: ''
    },
    {
        id: 'arendelle-succession-crisis',
        type: 'Crisis',
        committeeName: 'Frozen',
        title: 'Arendelle Succession Crisis',
        description: `Anna and Elsa have inherited a kingdom still recovering from crisis, but neither is prepared to navigate the political, economic, and diplomatic challenges of ruling Arendelle. With tensions rising both within the kingdom and beyond its borders, the sisters call upon trusted advisors, foreign dignitaries, and influential figures to help determine Arendelle's future. Delegates must navigate questions of succession, governance, diplomacy, and public trust before the kingdom falls into further instability.`,
        image: 'committees/arendelleBg.jpg',
        chairs: [
            { name: 'Lucy Wildeman', role: 'Head Chair', email: 'lwildeman28@nobles.edu', emailConfirmed: true },
            { name: 'Cole Ogden', role: 'Co-Chair', email: 'cogden27@nobles.edu', emailConfirmed: true }
        ],
        backgroundGuideUrl: '',
        letter: ''
    },
    {
        id: 'house-of-odysseus',
        type: 'Crisis',
        committeeName: 'Odysseus',
        title: 'House of Odysseus and Suitors',
        description: `After twenty years away fighting in the Trojan War and struggling to find his way home, Odysseus has yet to return to Ithaca. In his absence, his palace has been overrun by suitors competing for Penelope's hand and, more importantly, control of the throne. With Ithaca's political future hanging in the balance, competing factions must navigate questions of legitimacy, loyalty, power, and succession. Will the kingdom remain under the House of Odysseus, or will the suitors succeed in seizing control?`,
        image: 'committees/odysseusBg.jpg',
        chairs: [
            { name: 'Sanjit Govindarajan', role: 'Head Chair', email: 'sgovindarajan28@nobles.edu', emailConfirmed: true },
            { name: 'Madi Grossman', role: 'Co-Chair', email: 'mgrossman29@nobles.edu', emailConfirmed: true }
        ],
        backgroundGuideUrl: '',
        letter: ''
    },
    {
        id: 'ministry-of-magic',
        type: 'Crisis',
        committeeName: 'Ministry of Magic',
        title: 'Harry Potter and The Ministry of Magic',
        description: `The Ministry of Magic is facing an unprecedented political crisis. Following a series of events that have shaken the wizarding world, public trust in magical leadership is deteriorating, factions within the Ministry are fighting for influence, and threats to the stability of the magical community are growing. With the future of the Ministry uncertain, influential witches, wizards, and political figures must come together to determine how the wizarding world will be governed. Delegates must navigate political corruption, magical law, public safety, and the balance between secrecy and transparency.`,
        image: 'committees/ministryBg.jpg',
        chairs: [
            { name: 'Lauren Peloquin', role: 'Head Chair', email: 'lpeloquin27@nobles.edu', emailConfirmed: true },
            { name: 'James Fair', role: 'Co-Chair', email: 'jfair27@nobles.edu', emailConfirmed: true }
        ],
        backgroundGuideUrl: '',
        letter: ''
    }
];

export default COMMITTEES;
export type { Committee, Chair };
