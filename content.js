// Every word of guidance in the app. `refs` are ids from search.js and open in the source reader.
export const PRAYERS = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

export const PULL = [
  { do: 'Dead hang, 3 × 10 seconds', how: 'Hands just wider than your shoulders. Hang still, then rest 90 seconds between sets.' },
  { do: 'Dead hang, 3 × 20 seconds', how: 'Grip hard and breathe. Rest 90 seconds between sets.' },
  { do: 'Dead hang, 3 × 30 seconds', how: 'Keep your ribs down and legs still. Rest 90 seconds between sets.' },
  { do: 'Shoulder pulls, 3 × 5', how: 'Hang with straight arms. Pull only your shoulder blades down, pause, and release slowly.' },
  { do: 'Shoulder pulls, 3 × 8', how: 'Straight arms the whole time. Pause for one second at the top.' },
  { do: 'Slow lowers, 3 × 3', how: 'Stand on a chair with your chin over the bar. Lift your feet and take 3 seconds to come down.' },
  { do: 'Slow lowers, 3 × 5', how: 'Same as before, taking 5 seconds to come down. Rest 2 minutes between sets.' },
  { do: 'Chair-assisted pull-ups, 3 × 5', how: 'One foot on a chair. Push with the foot only as much as you need.' },
  { do: 'Chair-assisted pull-ups, 3 × 8', how: 'Use less foot than last time.' },
  { do: 'Try 1 full pull-up, then 3 × 3 slow lowers', how: 'Start from a still hang and get your chin over the bar without kicking.' },
  { do: 'Full pull-ups, 5 × 1', how: 'Rest 2 minutes between each one. Stop if your form breaks.' },
  { do: 'Full pull-ups, 3 × 3', how: 'You started at zero. Keep every rep clean.' },
];

export const SPEAK = [
  { do: 'Explain your day in 60 seconds', record: true },
  { do: 'Ask someone a question you would normally keep to yourself' },
  { do: 'Teach one thing you know in 60 seconds', record: true },
  { do: 'Give salam first to three people, clearly enough to be heard' },
  { do: 'Describe the room without saying "um" or "like"', record: true },
  { do: 'Give one honest opinion in a conversation today' },
  { do: 'Read any paragraph aloud, slowly, pausing at every full stop', record: true },
  { do: 'Call someone instead of texting them' },
  { do: 'Tell a short story: what happened, what changed, what you learned', record: true },
  { do: 'Thank someone and say exactly what for' },
  { do: 'Introduce yourself as if to someone you respect', record: true },
];

export const ORDER = [
  "Iron tomorrow's clothes and lay them out",
  'Trim your nails and tidy your hair',
  'Clean the shoes you wear most',
  'Put your phone to charge outside your bedroom tonight',
  'Take out three pieces of clothing that no longer fit',
  'Make your bed and clear one surface',
  'Shower, use deodorant and wear something clean',
  'Do the task you have been avoiding for 10 minutes',
  'Choose two outfits that fit you well and photograph them',
  'Go to bed on time, with no screen for the last 30 minutes',
];

export const NOW = [
  { do: 'Go outside and walk until the timer ends', kind: 'Walk' },
  { do: 'Make wudu and pray two rak\'ahs', note: 'If it is a time when voluntary prayer is disliked, make dhikr instead.', kind: 'Worship' },
  { do: 'Put your phone in another room and read one page of Qur\'an', kind: 'Worship' },
  { do: 'Hang from the bar, rest, and repeat until the timer ends', kind: 'Body' },
  { do: 'Clean the room you are in', kind: 'Order' },
  { do: 'Go and talk to someone in your home', kind: 'People' },
  { do: 'Call a relative you have not spoken to this month', kind: 'People' },
  { do: 'Wash whatever is in the sink', kind: 'Order' },
  { do: 'Do push-ups in small sets until the timer ends', kind: 'Body' },
  { do: 'Speak out loud about one topic, standing up', kind: 'Speech' },
  { do: 'Write tomorrow\'s plan on paper', kind: 'Order' },
  { do: 'Start the task you are avoiding, just until the timer ends', kind: 'Discipline' },
];

export const TRIGGERS = [
  { name: 'I had nothing to do', fix: 'Decide now what you will do in your next empty hour, and write it in tonight\'s plan.', guard: true },
  { name: 'I was in bed with my phone', fix: 'Charge your phone outside the bedroom tonight. Use an ordinary alarm clock.' },
  { name: 'I saw something while scrolling', fix: 'Delete the app where you saw it. If you need the account, use it on the laptop only.' },
  { name: 'I was stressed or low', fix: 'Next time, open this app and press "I have nothing to do" first. Tell one person you trust how you have been.' },
  { name: 'I was alone late at night', fix: 'Set a bedtime for tonight and be in bed, without your phone, by then.' },
  { name: 'Something else', fix: 'Name the first small thing that led there. Block that one thing today.' },
];

export const GUARD = [
  { id: 'dns', do: 'Block adult sites on your phone', how: 'Open Settings and search for "Private DNS". Choose the hostname option and enter family.cloudflare-dns.com. It works on Wi-Fi and mobile data.' },
  { id: 'laptop', do: 'Block adult sites on your laptop', how: 'In your browser, search settings for "secure DNS", choose a custom provider, and enter https://family.cloudflare-dns.com/dns-query. Do this in every browser you have.' },
  { id: 'cover', do: 'Cover women in black on your laptop', how: 'In Chrome or Edge, open the extensions page, turn on Developer mode, choose "Load unpacked" and pick the extension folder from this project. It checks pictures and videos on every site and can make mistakes.' },
  { id: 'blur', do: 'Blur women on your phone', how: 'Install Firefox, then add <a href="https://addons.mozilla.org/firefox/addon/haramblur/" target="_blank" rel="noreferrer">HaramBlur</a> to it. It only works inside Firefox, so remove other browsers from your home screen and use sites instead of their apps.' },
  { id: 'safe', do: 'Turn on SafeSearch', how: 'Go to google.com/safesearch and choose Filter.' },
  { id: 'charge', do: 'Give your phone a place to sleep that is not your bedroom', how: 'Put the charger there now, so tonight needs no decision.' },
  { id: 'apps', do: 'Delete the app that most often leads you there', how: 'You already know which one.' },
  { id: 'clock', do: 'Set a bedtime alarm', how: 'It tells you when to put the phone down, not when to wake up.' },
];

const GUIDE = {
  repent: {
    title: 'Coming back after a sin', match: /repent|tawba|slipp|sinn|\bsins?\b|forgiv|guilt|relapse/i,
    text: 'Stop, regret it, and intend not to return. If you fall again, repent again. Keep the sin private, and never treat it as proof that you are beyond mercy.',
    refs: ['quran:39:53', 'quran:3:135', 'abudawud:1521', 'tirmidhi:2499', 'bukhari:6069'],
  },
  missed: {
    title: 'Making up a missed prayer', match: /miss\w* .*(pray|salah|salat|namaz|fajr|dhuhr|asr|maghrib|isha)|(pray|salah|salat|namaz|fajr|dhuhr|asr|maghrib|isha).*miss|qada|qaza|overslept/i,
    text: 'In the Hanafi school, with fewer than six missed prayers you make them up in order before the next prayer, unless its time is about to end or you forgot. Make up Witr as well. Avoid sunrise, the sun\'s highest point and sunset.',
    refs: ['bukhari:597'],
  },
  doubt: {
    title: 'Doubts about wudu or prayer', match: /doubt|waswa|whisper|(broke|break|valid|lost).*(wudu|wudhu|ablution|prayer|salah)|(wudu|wudhu|ablution|prayer|salah).*(broke|break|valid|count)/i,
    text: 'Certainty is not removed by doubt. If you know you made wudu and only suspect it broke, you still have wudu. Do not check and do not repeat.',
    refs: ['bukhari:137', 'bukhari:3276', 'bukhari:39'],
  },
  desire: {
    title: 'Guarding yourself from desire', match: /porn|masturbat|lust|gaze|desire|zina|urge|temptation/i,
    text: 'The Qur\'an starts with the eyes, before the act. Cut off what leads there: the empty hour, the bed, the phone.',
    refs: ['quran:24:30', 'bukhari:5066'],
  },
  time: {
    title: 'Using empty time', match: /bore|free time|lazy|laz|disciplin|procrast|consisten|habit|wast/i,
    text: 'Small deeds done regularly are better for you than a perfect day followed by nothing.',
    refs: ['bukhari:6412', 'bukhari:6464', 'muslim:6774'],
  },
  low: {
    title: 'When you feel low, alone or not good enough', match: /lonel|alone|empty|\bsad|depress|worthless|nobody|hopeless|anxi|worr|confiden|insecure|ashamed|hate myself/i,
    text: 'Allah is near and hears you when you call. Say it to Him in your own words, then say it to one person you trust. If the feeling stays for weeks, see a doctor or counsellor as well.',
    refs: ['quran:2:186', 'quran:94:5', 'quran:13:28', 'bukhari:6369'],
  },
  speech: {
    title: 'Speaking well', match: /speak|speech|talk|shy|stutter|stammer|public|voice/i,
    text: 'Musa, peace be upon him, asked Allah to open his chest and loosen his tongue before he had to speak. Make his dua, then speak anyway.',
    refs: ['quran:20:25', 'quran:20:26', 'quran:20:27', 'quran:20:28', 'bukhari:6018'],
  },
  look: {
    title: 'Dressing and looking well', match: /dress|cloth|look good|look better|appearance|beaut|handsome/i,
    text: 'Taking care of how you look is not pride. Pride is rejecting the truth and looking down on people.',
    refs: ['muslim:265', 'quran:7:26'],
  },
};
export const GUIDES = Object.values(GUIDE);

export const WASWASA = {
  urge: {
    title: 'An urge', steps: ['Stand up and leave the room. Leave your phone behind if you can.', 'Say a\'udhu billahi min ash-shaytan ir-rajim.', 'Make wudu.', 'Do the next thing the app gives you for 10 minutes.'],
    note: 'An urge you did not act on is not a sin. Walking away from it is a win, and it goes in your proof.', refs: ['quran:41:36', 'bukhari:5269'],
  },
  doubt: {
    title: 'A doubt', steps: ['About wudu: if you know you made it and only suspect it broke, you still have it.', 'During prayer: go with what seems most likely. If nothing does, take the lower number of rak\'ahs and make sajdah as-sahw at the end.', 'After prayer: it is finished. Do not repeat it.', 'About belief: say a\'udhu billah, stop following the thought, and carry on.'],
    note: 'The doubt may still feel unanswered. Leave it that way and move on. If doubts take up a lot of your day, speak to a scholar and to a therapist who treats OCD.', refs: ['bukhari:137', 'bukhari:3276', 'bukhari:5269'],
  },
  worth: {
    title: '"I\'m worthless"', steps: ['This is a thought, not a verdict.', 'Read what you have actually done, below.', 'Now do one small thing for someone else.'],
    note: 'If you ever think about hurting yourself, do not stay alone with it. Go to someone you trust or call emergency services now.', refs: ['quran:39:53', 'muslim:6774'],
  },
};
