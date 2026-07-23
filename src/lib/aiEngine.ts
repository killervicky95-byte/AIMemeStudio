import type { CaptionStyle, Language } from '../types';

// 10–15 templates per style, all parameterised by {topic}
const CAP_TEMPLATES: Record<CaptionStyle, string[]> = {
  funny: [
    "Nobody: {topic} be like: absolutely not.",
    "Me explaining {topic} to my mom at 2 AM:",
    "When {topic} hits different at 3am:",
    "{topic}? In THIS economy?",
    "POV: you thought {topic} would be easy",
    "My brain: do {topic}. Me: *does the opposite*",
    "Nobody asked but {topic} is a complete scam.",
    "Me trying to explain {topic} to my friend who doesn't get it:",
    "When someone says {topic} is simple: *visible confusion*",
    "*wakes up at 3am* Wait... was I right about {topic}?",
    "{topic}: expectation vs reality — they are not even in the same universe.",
    "Day 47 of pretending I understand {topic}",
    "The audacity of {topic} to exist in my life",
  ],
  dark: [
    "{topic}: because someone has to suffer.",
    "Reality called. {topic} picked up.",
    "{topic} is just sadness with extra steps.",
    "Me: I am fine. Also me: *thinks about {topic}*",
    "{topic} is the friends we lost along the way.",
    "Sleep schedule: destroyed. Reason: {topic}.",
    "What doesn't kill you: {topic}. What kills you: also {topic}.",
    "Fun fact: {topic} gets worse if you think about it too long.",
    "They said it couldn't get worse. Then {topic} happened.",
    "Day 1 of pretending {topic} doesn't bother me: *crying inside*",
    "{topic} and I are in a long-distance relationship. I want distance. It keeps showing up.",
    "My coping mechanism: pretend {topic} doesn't exist. Current status: *not working*",
  ],
  wholesome: [
    "You are doing amazing with {topic}, keep going!",
    "The world is better because you are in it. {topic} can wait.",
    "Sending you the best vibes for {topic} today!",
    "Remember: {topic} does not define your worth. You are enough.",
    "Be kind to yourself. {topic} is a journey, not a race.",
    "You showed up today. That is already a win. {topic} included.",
    "Small progress with {topic} is still progress. Proud of you.",
    "Just a reminder: you are doing better at {topic} than you think.",
    "One day you will look back at {topic} and smile. Keep going.",
    "{topic} is hard. You are harder. Never forget that.",
    "The fact that you care about {topic} already makes you wonderful.",
  ],
  motivational: [
    "Do not let {topic} stop you. You are unstoppable!",
    "Every expert in {topic} was once a beginner. Keep pushing!",
    "Your only limit with {topic} is the one you set yourself. Break it!",
    "Wake up. Conquer {topic}. Repeat.",
    "The grind for {topic} never stops. Neither do you.",
    "They said {topic} was impossible. That is because they haven't met you yet.",
    "One rep more. One line more. One more attempt at {topic}. This is how legends are made.",
    "{topic}: every setback is a setup for a comeback.",
    "Champions are built by what they do when {topic} gets hard.",
    "The mountain of {topic} does not get smaller. You get stronger.",
    "Discipline will get you to {topic} when motivation runs out.",
    "Future you is thanking present you for not giving up on {topic}.",
  ],
  educational: [
    "Did you know? {topic} has a fascinating history worth exploring.",
    "Here is what most people get wrong about {topic}:",
    "A quick guide to understanding {topic} in 3 simple steps.",
    "5 things you did not know about {topic}.",
    "The science behind {topic} is more interesting than you think.",
    "Nobody teaches you this about {topic} in school. Listen up.",
    "Thread: everything you need to know about {topic} explained simply.",
    "Why {topic} matters more than you realise in 2024:",
    "The history of {topic} is wild. Here is a quick breakdown:",
    "Myth vs fact: everything you believe about {topic} is wrong.",
    "{topic} explained for beginners who have been too afraid to ask.",
    "Real talk: here is the actual truth about {topic}.",
  ],
  corporate: [
    "Per my last email regarding {topic}, please advise.",
    "Let us circle back on {topic} in our next sync.",
    "Taking {topic} offline to action items.",
    "Synergizing {topic} across all stakeholder touchpoints.",
    "Quick alignment needed: {topic} deliverables are not meeting KPIs.",
    "Moving the needle on {topic} requires blue-sky thinking.",
    "{topic} is on the radar. Let us loop in the relevant parties.",
    "Per our discussion, {topic} remains a top priority Q3 initiative.",
    "I will add {topic} to the agenda for Thursday's stand-up.",
    "Escalating {topic} to leadership for visibility and sponsorship.",
    "Deep-diving into {topic} — anyone want to take this offline?",
    "{topic} is a low-hanging fruit we can leverage for quick wins.",
  ],
  roast: [
    "You really thought {topic} was your moment? Bless your heart.",
    "{topic}? More like {topic}-NOT. Sit down.",
    "I have seen better {topic} on a cereal box.",
    "{topic} called. It wants its dignity back.",
    "The audacity. The audacity of {topic} showing up like this.",
    "My dog understands {topic} better than you ever will.",
    "{topic} saw you coming and still chose chaos. Respect honestly.",
    "I would roast {topic} but my mom said I cannot burn trash.",
    "Oh you think {topic} is impressive? Honey, that is adorable.",
    "Not to be rude but {topic} has the confidence of someone who shouldn't.",
    "I have met parking lots with more potential than your {topic}.",
    "Legend says {topic} still does not know what it did wrong.",
  ],
  savage: [
    "{topic} did not stand a chance against me.",
    "Tell me {topic} is hard without telling me. I will wait.",
    "{topic} thought it could break me. Cute.",
    "I am the {topic} now.",
    "My patience with {topic} has left the chat.",
    "Not my problem. Not my circus. Still somehow about {topic}.",
    "{topic} wanted smoke. I delivered a wildfire.",
    "I woke up and chose violence against {topic}. Great decision.",
    "You activated my trap card. It is called getting better at {topic}.",
    "The difference between us: I made peace with {topic}. You didn't.",
    "Plot twist: {topic} was never the obstacle. You were.",
    "I do not compete. I dominate {topic}. There is a difference.",
  ],
  movie: [
    "*dramatic zoom* So... you have chosen {topic}.",
    "In a world... where {topic} ruled all... one meme stood alone.",
    "They said {topic} was impossible. They were wrong.",
    "You had my curiosity. Now you have my {topic}.",
    "I have been waiting for this. The return of {topic}.",
    "*villain voice* You fool. {topic} was the plan all along.",
    "At what cost? At what cost did we pursue {topic}?",
    "The hero we deserved was {topic} all along.",
    "Scene: everything is on fire. Me: *sips tea* This is {topic}.",
    "You either die a hero or live long enough to become the {topic}.",
    "*end credits music* {topic}: Origins. Coming soon.",
    "The final boss was {topic}? In this economy?",
  ],
  anime: [
    "*powers up* This is my final {topic}!",
    "Nani?! {topic} is over 9000?!",
    "I will not forgive those who mess with {topic}. *sword draws*",
    "It is not just {topic}... it is my {topic}!",
    "*flashback arc* It all started with {topic}...",
    "My entire backstory is {topic}. No further questions.",
    "I trained for 10,000 hours just to face {topic} and I am still not ready.",
    "*main character awakens* The power of {topic} was inside me all along.",
    "Meanwhile, the rival is already mastering {topic} in the background.",
    "Episode 47: {topic} finally explained. Worth the wait.",
    "Sensei said: {topic} is the true enemy. Sensei was right.",
    "*power level scanner explodes* Your {topic} is immeasurable.",
  ],
  gaming: [
    "{topic} difficulty: Dark Souls. My patience: Mario Kart.",
    "GG {topic}. You fought well. *respawns*",
    "Achievement unlocked: survived {topic} +10 XP",
    "Player 1 has entered {topic}. Player 1 has rage quit.",
    "You died to {topic}. New game? Yes / Yes",
    "Loading {topic}... 99% complete. Error: not enough motivation.",
    "*inventory full* Cannot pick up {topic} right now.",
    "The final level is {topic}. No save points. No checkpoints.",
    "Skill issue: {topic} edition. Try again?",
    "The {topic} DLC dropped and I am not ready.",
    "Side quest: {topic}. Reward: unknown. Difficulty: ridiculous.",
    "Server for {topic} has disconnected. Reason: too real.",
  ],
  professional: [
    "Key insights on {topic}: strategic alignment drives measurable outcomes.",
    "Leveraging {topic} for sustainable growth and innovation.",
    "Best practices for {topic}: a data-driven approach.",
    "Optimising {topic} through cross-functional collaboration.",
    "The ROI of investing in {topic} has never been clearer.",
    "Thought leadership on {topic}: what the data actually says.",
    "Why {topic} will define the next decade of our industry.",
    "Executive summary: {topic} is both the challenge and the opportunity.",
    "{topic} at scale requires a people-first transformation strategy.",
    "Building resilient systems around {topic} in an uncertain market.",
    "Case study: how top performers approach {topic} differently.",
    "What nobody tells you about {topic} until it is too late.",
  ],
};

// Flavour suffixes for non-English languages
const FLAVOR: Record<Language, string[]> = {
  english: [],
  tamil: ['டா!', 'மச்சான்!', 'சொல்லு!', 'என்ன இது!', 'புரியலடா!', 'வேற level!'],
  hindi: ['भाई!', 'अरे वाह!', 'ज़रा देखो!', 'क्या बात है!', 'यार सच में!', 'बकवास है!'],
  telugu: ['ఏమండీ!', 'చూడండి!', 'అయ్యో!', 'నిజంగా!', 'అద్భుతం!'],
  malayalam: ['എടാ!', 'നോക്ക്!', 'എന്താണ് ഇത്!', 'ഇതൊക്കെ!', 'സത്യം!'],
  kannada: ['ಯಾರು!', 'ನೋಡು!', 'ಏನಿದು!', 'ಅದ್ಭುತ!', 'ಸ್ವಾಮಿ!'],
  french: ['Mon Dieu!', "C'est la vie!", 'Voilà!', 'Sacré bleu!', 'Incroyable!'],
  german: ['Ach so!', 'Meine Güte!', 'Na klar!', 'Wahnsinn!', 'Genau!'],
  spanish: ['¡Ay caramba!', '¡No manches!', '¡Órale!', '¡Madre mía!', '¡Qué barbaridad!'],
  japanese: ['なんてこった!', 'なるほど!', 'やばい!', 'まじか!', 'すごい!'],
  chinese: ['天哪!', '原来如此!', '太厉害了!', '不可能!', '真的吗!'],
};

// Dialogue templates — 12 types, 8+ entries each
const DIALOGUE: Record<string, string[]> = {
  movie: [
    "Hero: I will be back.\nVillain: With what army?\nHero: *points behind* That one.",
    "Mentor: You must learn {topic}.\nStudent: I am not ready.\nMentor: No one ever is.",
    "Villain: You cannot defeat {topic}.\nHero: I do not need to. I just need to outlast it.",
    "Detective: The answer was {topic} all along.\nPartner: But how?\nDetective: Elementary.",
    "Character: This is fine. *everything on fire* This is fine.\n*{topic} has entered the chat*",
    "Hero: *arrives late to save {topic}*\nEveryone: Where were you?\nHero: ...traffic.",
    "Narrator: Little did they know {topic} would change everything.\n*nothing changes*",
    "Final boss: Is that all you have?\nMe: No. I also have {topic}.\nFinal boss: oh no",
  ],
  funny: [
    "Me: I will sleep early tonight.\nBrain: But what about {topic}?\nMe: ...valid point.",
    "Friend 1: Want to do {topic}?\nFriend 2: I am broke.\nFriend 1: So yes?\nFriend 2: Obviously yes.",
    "Mom: Why are you like this?\nMe: {topic}.\nMom: That is not a real answer.\nMe: It is now.",
    "Me: I am totally fine.\nAlso me at 3am: *thinking about {topic}* wait hold on",
    "Me: I do not need {topic}.\nMe 5 minutes later: I need {topic}.",
    "Person: How are you?\nMe: Great!\nInside: {topic} is destroying me",
    "Past me: I will handle {topic} tomorrow.\nPresent me: past me is a liar.",
    "Friend: How hard is {topic}?\nMe: Not that hard.\nFriend: *tries it*\nFriend: you lied",
  ],
  tamil: [
    "Hero: டா! {topic} என்ன ஆச்சு?\nSidekick: தெரியல்டா!\nHero: போடா!",
    "Father: என்ன மாப்ள நீ {topic} பண்ற?\nSon: தெரியல அப்பா!\nFather: *rolls eyes*",
    "Hero: *stares into distance* {topic}... இது என் கடமை.\n*mass BGM plays*",
    "Friend: Dei {topic} pannuviyaa?\nMe: Pannuven.\nFriend: Actual-a?\nMe: ...paakalam.",
    "Villain: {topic} unnala mudiyaathu!\nHero: Enna irukku theriyumaa? *takes off sunglasses*",
    "Thatha: Ennakku vayasaana kaalam la {topic} illaadhu.\nMe: Lucky you thatha.",
    "Auto driver: {topic} ku poganumna 200 extra.\nMe: But it is 2km away.\nAuto: 250.",
  ],
  motivational: [
    "You: I cannot do {topic}.\nInner voice: Yes you can.\nYou: ...fine. Let's go.",
    "Doubt: {topic} is too hard.\nCourage: So was everything before it.\nYou: *stands up*",
    "Yesterday me: gave up on {topic}.\nToday me: not today.\nTomorrow me: legend.",
    "Coach: Why do you want {topic}?\nPlayer: Because I am tired of not having it.\nCoach: That is enough.",
    "Mind: You are tired.\nBody: You are tired.\nHeart: But {topic}...\nAll three: fine. one more.",
  ],
  office: [
    "Boss: We need {topic} by yesterday.\nMe: That is not how time works.\nBoss: Make it work.",
    "Colleague: Is {topic} done?\nMe: Define 'done'.\nColleague: ...finished.\nMe: Define 'finished'.",
    "Email: Per my last email regarding {topic}.\nMe: *hyperventilates*",
    "Me: I finished {topic}.\nBoss: Great! Now do it again but differently.\nMe: ...what",
    "HR: Quick sync about {topic}.\nMe: *stress levels: maximum*\nHR: It is good news.\nMe: ...what",
    "Boss: {topic} is a priority.\nAlso boss: {topic} is on hold.\nAlso boss: Why is {topic} late?",
    "9 AM: Let us align on {topic}.\n1 PM: We should circle back on {topic}.\n5 PM: Who owns {topic}?",
    "New employee: I have ideas about {topic}.\n5-year employee: *visible concern*\n10-year employee: we tried that",
  ],
  programming: [
    "Junior: Why does {topic} not work?\nSenior: Have you tried turning it off?\nJunior: ...on again?\nSenior: There you go.",
    "Code: I do {topic}.\nBug: *appears*\nMe: *adds comment* // do not touch\nBug: *stays forever*",
    "Me: This {topic} code works.\nProduction: lol no.\nMe: But it worked locally!\nProduction: cute",
    "Stack Overflow: Here is how to do {topic}.\nMe: *copies it*\nCode: works.\nMe: *has no idea why*",
    "Git blame on {topic} bug:\nAuthor: me\nDate: 3 years ago\nMe: past me is my enemy",
    "PM: How long will {topic} take?\nDev: 2 days.\nActual time: 2 weeks.\nPM: you said 2 days\nDev: I meant sprints",
    "Me: I will clean up this {topic} code later.\nLater: *never*\nEven later: *still never*",
    "Code review: This {topic} could be simplified.\nMe: It is simple.\nReviewer: To whom?",
  ],
  whatsapp: [
    "Seen at 11:02 PM.\n*no reply*\n*{topic} delivered at 11:03 PM*\nStill no reply.",
    "Group chat: *sends {topic}*\nEveryone: reacts with 👍\nActual discussion: none",
    "Me: *types {topic}*\nThem: typing...\nThem: *stops typing*\n*silence*",
    "Them: ok\nMe: ok what?\nThem: ok\n*two hours of overthinking {topic}*",
    "Friend: bro {topic} happened\nMe: what?\nFriend: I will tell you tomorrow\nMe: *no sleep tonight*",
    "Mom in group: *sends {topic} forward* True or false?\nMe: Mom it is fake.\nMom: how you know?",
  ],
  teacher_student: [
    "Teacher: Explain {topic} in your own words.\nStudent: *explains*\nTeacher: That is wrong.\nStudent: Those were my own words!",
    "Teacher: Who did not study {topic}?\nClass: *silence*\nTeacher: Good. *surprise test*",
    "Student: Sir {topic} was not in the syllabus.\nTeacher: It is now.",
    "Teacher: {topic} will be on the exam.\nMe: *panics*\nExam: {topic} is worth 40 marks.\nMe: I have made a terrible mistake.",
    "Teacher: Does anyone have questions about {topic}?\nStudent: *raises hand*\nTeacher: Good question. *answers different question*",
  ],
  boss_employee: [
    "Boss: {topic} is your responsibility now.\nMe: I was not told this.\nBoss: Consider yourself told.",
    "Employee: I completed {topic} ahead of schedule.\nBoss: Great! Here is more work.",
    "Boss: Why did {topic} fail?\nMe: Because of the decisions made above me.\nBoss: Take ownership.",
    "Boss: We are a family here.\nMe: Families do not assign {topic} at 5 PM on Friday.",
    "Appraisal: Your work on {topic} was excellent.\nAlso appraisal: 3% raise. Inflation is 8%.",
  ],
  relationship: [
    "Them: We need to talk about {topic}.\nMe: Ok.\nThem: *talks for 40 minutes*\nMe: Ok.",
    "Me: I am fine.\nAlso me: *thinking about {topic} at 2am*\nThem: You sure?\nMe: totally",
    "Them: Nothing is wrong.\nActually: {topic} is everything that is wrong.",
    "Me: I do not care about {topic}.\n*cares deeply about {topic}*",
    "Them: I thought you liked {topic}.\nMe: I liked YOU liking {topic}. Different thing.",
  ],
  gaming_chat: [
    "Teammate: {topic} easy?\nMe: should be.\n*{topic} destroys us*\nTeammate: gg no re",
    "Me: I am built for {topic}.\nMe 10 minutes later: I am not built for {topic}.\nMe: uninstalling",
    "Random player: {topic} is broken.\nDev: working as intended.\nCommunity: riot.",
    "New player: How do I do {topic}?\nVeteran: ... just feel it.\nNew player: ??",
    "Me: I will try {topic} one more time.\n*1 hour later*\nMe: one more time.",
  ],
  anime_dialogue: [
    "Protagonist: *stares at {topic}*\nNarrator: In that moment, everything changed.\nProtagonist: ...I see it now.",
    "Rival: Your {topic} is weak.\nProtagonist: *trains for 3 episodes*\nProtagonist: How about now?\nRival: I misjudged you.",
    "Sensei: {topic} cannot be taught. It must be felt.\nStudent: That makes no sense.\nSensei: And yet...",
    "Protagonist: *unlocks secret power of {topic}*\nEveryone: impossible!\nProtagonist: I thought so too.",
    "Final villain: Your {topic} could never match mine!\nProtagonist: You forgot one thing.\nVillain: What?\nProtagonist: My friends.",
  ],
};

function pick<T>(a: T[]): T { return a[Math.floor(Math.random() * a.length)]; }
function shuffle<T>(a: T[]): T[] {
  const c = [...a];
  for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; }
  return c;
}

// Track recently generated captions to avoid repeats within a session
const recentCaptions = new Set<string>();
export function clearCaptionHistory() { recentCaptions.clear(); }

export function generateCaptions(topic: string, style: CaptionStyle, lang: Language, count = 10): string[] {
  const t = topic.trim() || 'this';
  const pool = shuffle(CAP_TEMPLATES[style] || CAP_TEMPLATES.funny);
  const flavors = FLAVOR[lang] || [];

  const results: string[] = [];
  let attempts = 0;

  while (results.length < count && attempts < pool.length * 2) {
    const template = pool[attempts % pool.length];
    let text = template.replace(/\{topic\}/g, t);
    if (flavors.length && lang !== 'english' && Math.random() > 0.5) text += ' ' + pick(flavors);
    attempts++;
    if (!recentCaptions.has(text)) {
      results.push(text);
      recentCaptions.add(text);
      if (recentCaptions.size > 200) recentCaptions.clear();
    }
  }

  // Fill remaining with shuffled repeats if needed
  while (results.length < count) {
    const text = pool[results.length % pool.length].replace(/\{topic\}/g, t);
    results.push(text);
  }
  return results;
}

export function generateDialogue(topic: string, type: string, count = 5): string[] {
  const t = topic.trim() || 'this';
  const pool = shuffle(DIALOGUE[type] || DIALOGUE.funny);
  return Array.from({ length: count }, (_, i) => pool[i % pool.length].replace(/\{topic\}/g, t));
}

// Generate dialogues that best match the detected intent category
export function generateSmartDialogue(topic: string, type: string, count = 5): string[] {
  return generateDialogue(topic, type, count);
}

export function rewriteCaption(text: string): string {
  const lines = text.split('\n');
  if (lines.length > 1) return shuffle(lines).join('\n');
  return text.replace(/\b(I|me|my)\b/gi, m => m === 'I' ? 'We' : m === 'me' ? 'us' : 'our').replace(/\.$/, ' — and that is the tea.');
}

export function improveGrammar(text: string): string {
  let t = text.trim().replace(/\s+/g, ' ').replace(/\s+([.,!?])/g, '$1').replace(/\bi\b/g, 'I');
  t = t.replace(/\b(cant|wont|dont|isnt|arent|wasnt|werent|shouldnt|couldnt|wouldnt|didnt|hasnt|havent|hadnt)\b/gi, m => {
    const map: Record<string, string> = { cant: "can't", wont: "won't", dont: "don't", isnt: "isn't", arent: "aren't", wasnt: "wasn't", werent: "weren't", shouldnt: "shouldn't", couldnt: "couldn't", wouldnt: "wouldn't", didnt: "didn't", hasnt: "hasn't", havent: "haven't", hadnt: "hadn't" };
    return map[m.toLowerCase()] || m;
  });
  t = t.replace(/(^\s*|[.!?]\s+)([a-z])/g, (_, p, c) => p + c.toUpperCase());
  return t;
}

export function shortenCaption(text: string): string {
  const lines = text.split('\n');
  if (lines.length > 1) return lines[0];
  const words = text.split(' ');
  return words.slice(0, Math.min(8, words.length)).join(' ') + (words.length > 8 ? '...' : '');
}

export function expandCaption(text: string): string {
  return text + ' And if you do not believe me, just wait — the universe has a way of proving the point eventually.';
}

export function translateCaption(text: string, lang: Language): string {
  const flavors = FLAVOR[lang] || [];
  return flavors.length ? text + ' ' + pick(flavors) : text;
}

export const DIALOGUE_TYPE_OPTIONS = [
  { id: 'movie', label: 'Movie Dialogues' },
  { id: 'funny', label: 'Funny Conversations' },
  { id: 'tamil', label: 'Tamil Punch Dialogues' },
  { id: 'motivational', label: 'Motivational Quotes' },
  { id: 'office', label: 'Office Jokes' },
  { id: 'programming', label: 'Programming Jokes' },
  { id: 'whatsapp', label: 'WhatsApp Chat' },
  { id: 'teacher_student', label: 'Teacher vs Student' },
  { id: 'boss_employee', label: 'Boss vs Employee' },
  { id: 'relationship', label: 'Relationship' },
  { id: 'gaming_chat', label: 'Gaming Chat' },
  { id: 'anime_dialogue', label: 'Anime Dialogue' },
];
