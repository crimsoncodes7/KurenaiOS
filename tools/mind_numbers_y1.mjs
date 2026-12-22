/* Kurenai OS — tools/mind_numbers_y1.mjs
   The numbers of Mind's Y1 (Learning and memory), for tools/mind_numbers_check.mjs (invariant 141).
   One entry a lesson, with its concepts' cards, key points and routes, and its checkpoint:
     study   [phrase, where the figure comes from]: a study's own figure, as its paper gives it;
     given   phrases the lesson makes up or supposes: nothing to work out;
     says    phrases made HERE from their inputs;
     rows    a table's rows, whole, made here;
     holds   [what, true or false]: a rounding or a comparison in words, worked out from the inputs;
   A number in the text passes only INSIDE one of these phrases, or in one of these rows, so the same
   number put anywhere else fails. Every phrase and every row must be in the text, word for word. */

const n = (v) => Number(v).toLocaleString("en-GB");
const WORDS = ["none", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen"];
const TENS = { 20: "twenty", 30: "thirty", 40: "forty", 50: "fifty", 60: "sixty", 70: "seventy", 80: "eighty", 90: "ninety" };
const word = (v) => WORDS[v] || TENS[v] || TENS[v - v % 10] + "-" + WORDS[v % 10];
const Word = (v) => word(v).charAt(0).toUpperCase() + word(v).slice(1);
const whole = (v) => { if (Math.abs(v - Math.round(v)) > 1e-9) throw new Error(v + " is not a whole number"); return Math.round(v); };
const pct = (a, b) => Math.round(100 * a / b);
const near = (v, to, within) => Math.abs(v - to) <= within;
/* the chance that a random sleeper beats a random non-sleeper when the groups are g apart: normal
   scores, equal spread, so Phi(g / √2); Phi by Simpson's rule, exact to far more than two places */
const phi = (x) => { const N = 2000, h = x / N, f = (t) => Math.exp(-t * t / 2); let s = f(0) + f(x); for (let i = 1; i < N; i++) s += (i % 2 ? 4 : 2) * f(i * h); return 0.5 + s * h / 3 / Math.sqrt(2 * Math.PI); };
const wins = (g) => Math.round(100 * phi(g / Math.SQRT2));
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

const DREW = "Drew, Võ & Wolfe 2013", LP = "Loftus & Palmer 1974, Table 2", RK = "Roediger & Karpicke 2006", EBB = "Ebbinghaus 1885, as tabled by Murre & Dros 2015";

/* `lab` is KOS.memory, so what Y1.4 says about its own lab is read from the lab */
export default (lab) => ({
  "Y1.1": (() => {
    const read = 40, every = 5, look = 20, find = 40, looks = whole(read / every) - 1, each = whole((look + find) / 60);
    return {
      study: [
        ["24 radiologists", DREW], ["about 48 times the size of a lump", DREW], ["20 of the 24 didn't report it", DREW + ": 83%"], ["12 of those 20 had looked right at it", DREW],
        ["about half of the people counting didn't notice", "Simons & Chabris 1999"], ["about 78% agreed", "Simons & Chabris 2011: 77.5% of the US sample"], ["about 29% did", "Röer & Cowan 2021"]
      ],
      given: ["Fifty-two", "all fifty-two", "Forgotten in ten seconds", "lane four"],
      holds: [["83% of the 24 is 20", pct(20, 24) === 83], ["77.5% rounds to 78%", Math.round(77.5) === 78]],
      rows: [
        ["Read straight through", read + " minutes"], ["A look at your phone after every " + every + " minutes of reading", looks + " looks"],
        ["Each look: " + look + " seconds, plus " + find + " to find your place", each + " minute"], ["The chapter with the looks", read + looks * each + " minutes"]
      ]
    };
  })(),
  "Y1.2": (() => {
    const chunks = ["SUN", "CAT", "EGG", "MAP"], loose = "SU NCA TEG GMA P".split(" "), letters = chunks.join("").length, a = 47, b = 36, tens = a * 30, ones = a * 6;
    const digits = "106614922012", as = (size) => digits.match(new RegExp("\\d{" + size + "}", "g")).join(", ");
    return {
      study: [
        ["From 7 digits to 79", "Ericsson, Chase & Faloon 1980"], ["hold 79 digits", "the same"], ["He began at 7 digits and reached 79", "the same"], ["got to 79 digits", "the same"],
        ["he could still hold only about 7", "Chase & Ericsson 1982: his span for consonants stayed normal"], ["he was back to about 7", "the same"],
        ["In 1956 George Miller wrote of about 7 chunks", "Miller 1956"], ["nearer 4", "Cowan 2001"], ["Seven things, or four?", "both of those"], ["A review of 87 studies", "Melby-Lervåg, Redick & Hulme 2016"]
      ],
      given: ["From 6 to 11", "Fewer than 6", "six finger positions", "Six positions", "the six into one", "Four words he knows", "thousands of familiar groups", "200 common patterns", "hundreds of thousands of letters", "eight labels", "gets as far as the fifth", digits],
      says: [
        "reads out " + word(letters) + " letters", "All " + letters, "As letters: " + letters + " things to hold", "As words you know: " + chunks.length + " things to hold",
        "so there are " + word(chunks.length) + " things to hold", "Count them: both have " + letters, a + " × " + b, "Write " + n(tens) + " down",
        Word(chunks.length) + " things, and he'll have them", Word(letters) + " letters and a door", "I can't hold " + word(letters) + " letters", "just " + word(letters) + " loose things", "that " + word(letters) + " loose things", "less than " + word(letters) + " letters",
        "it is " + word(chunks[0].length) + " shapes", "Each is still " + word(digits.length / 4) + " digits", "one thing, not " + word("4125".length), "Say the digits are 4 1 2 5", "\"4 minutes, 12.5 seconds\"", as(4), as(2), as(3),
        Word(digits.length / 4) + " dates she already knows, so " + word(digits.length / 4) + " things to hold", Word(digits.length / 2) + " things", Word(digits.length / 3) + " tidy groups"
      ],
      holds: [["the two rows of letters are the same letters in the same order", loose.join("") === chunks.join("")], ["4125 is 4:12.5", "4 minutes, 12.5 seconds".replace(/\D/g, "") === "4125"], ["both halves make the sum", tens + ones === a * b]],
      rows: [
        [a + " × 30 = " + n(tens), a + ", and that a × 6 is still to come"], [a + " × 6 = " + ones, n(tens)], [n(tens) + " + " + ones + " = " + n(tens + ones), "Both parts, and any carrying"]
      ]
    };
  })(),
  "Y1.3": {
    study: [
      ["18% of the words they had checked for capitals", "Craik & Tulving 1975, Experiment 1, yes answers"], ["78% of those they had checked for rhyme", "the same"], ["96% of those they had fitted into a sentence", "the same"],
      ["ten experiments", "Craik & Tulving 1975"], ["about 72% of later questions", "Pressley and others 1987, as given by Dunlosky and others 2013"], ["about 37%", "the same"], ["over a hundred words", "Bower and others 1969, Experiment 1: 112 words"]
    ],
    given: ["One fact, three neighbours", "about nine pages", "\"nine pages\"", "20 biology terms", "ten French words", "she misspells six", "ten minutes left", "a plan for ten minutes", "writes each word out ten times", "Three times would have done it"],
    says: [Word(3 * 3) + " loose words", "Remember three headings, and each one hands you three words"],
    holds: [["112 is over a hundred", 112 > 100]]
  },
  "Y1.4": (() => {
    const list = lab.LISTS[0].length, third = whole(list / 3), told = 10, got = 3;
    return {
      study: [
        ["lists of 10 to 40 words", "Murdock 1962: 10, 15, 20, 30 and 40"], ["for 10 or 30 seconds", "Glanzer & Cunitz 1966, Experiment II"], ["Thirty seconds of counting", "the same"], ["After 30 seconds the last words had lost their lead", "the same"],
        ["After 30 seconds of counting aloud", "the same"], ["survives 30 seconds of counting", "the same"], ["count aloud for 30 seconds", "the same"]
      ],
      given: ["fifteen things to buy", "Which of the fifteen", "Ren manages six", "All six are on it", "The first six", "The last six", "The six most interesting", "my six", "the same 20 words", "ten minutes away", "Noodles were eighth", "five key facts"],
      says: [
        "try it: " + list + " words", "your last " + word(third), "One list of " + list + " has one start and one end. Three lists of " + third + " have three of each.",
        "The last " + word(got) + " may be gone", "reads out " + word(told) + " instructions", "the last " + word(got), "the first " + word(told - got)
      ],
      holds: [["every list in the lab is that long", lab.LISTS.every((l) => l.length === list)], ["the lab scores the last five", lab.score(lab.LISTS[0], lab.LISTS[0].slice(-third).join("\n")).thirds.join() === [0, 0, third].join()], ["the eighth of fifteen is the middle", (list + 1) / 2 === 8]]
    };
  })(),
  "Y1.5": (() => {
    /* the share of the work saved, to three places, at each wait */
    const saved = [["20 minutes", 0.582], ["1 hour", 0.442], ["9 hours", 0.358], ["1 day", 0.337], ["2 days", 0.278], ["6 days", 0.254], ["31 days", 0.211]];
    const p = (w) => Math.round(100 * saved.find((x) => x[0] === w)[1]), day = p("1 day"), month = p("31 days"), had = 30, left = 4, lost = had - left, apart = 5 - 1;
    return {
      study: [
        ["spent 70 hours", "Murre & Dros 2015"], ["ran from about 2% to about 89%", "Thalheimer 2010, waits of three days to a week"], ["after three days to a week", "the same"], ["733 people", "Bahrick 1984"], ["up to 50 years later", "the same"], ["first three to six years", "the same"], ["held for up to 30 years", "the same"],
        ["When 16 divers did it again", "Murre 2021"], ["spent ten minutes on something else", "McGeoch & McDonald 1931"]
      ],
      given: ["Three ways to have", "in all three", "three causes of a war", "learns thirty words", "\"Thirty,\"", "Perhaps twenty-nine", "Thirty on Friday", "You will have lost 70% of today's lesson", "You forget 80% of everything in a week", "SCIENCE: you forget 80% of a lesson in a week", "twelve chemistry terms", "Twelve more terms", "Somebody else may lose three", "choose from four", "Jo scores 4 out of 10, then 9 out of 10"],
      says: [
        "I got " + word(left) + ". Out of " + word(had) + "!", word(lost) + " out of " + word(had) + " gone in " + word(apart) + " days",
        "took 100 seconds to learn, and " + (100 - day) + " seconds to learn again a day later, he had saved " + day + " seconds: " + day + "%",
        "savings fell from 100% to " + day + "%: " + (100 - day) + " points", "In the next " + (31 - 1) + " days they fell from " + day + "% to " + month + "%: only " + (day - month) + " points",
        "after 31 days he saved about " + Math.round(4.1) + "%, not " + month + "%", "savings were about " + day + "%", "savings of about " + day + "%", "could recall about " + day + "% of the list", "took about " + day + "% less time", "took him about " + day + "% less time",
        "he could recall " + day + "% of it", "forgotten about " + day + "% of the whole list", "I know " + word(whole(10 * 9 / 10)) + " tenths of it"
      ],
      rows: saved.map(([w]) => [w, p(w) + "%"]).concat([["\"You forget 80% in a week\"", "He measured time saved, not the share he could recall"]]),
      holds: [[EBB + ": less is saved after every longer wait", saved.every((x, i) => !i || x[1] < saved[i - 1][1])]]
    };
  })(),
  "Y1.6": (() => {
    const asked = 50, smashed = 16, hit = 7, no = asked - smashed;
    return {
      study: [
        ["a quarter of people", "Loftus & Pickrell 1995: 25%"], ["35%, though only 14% said themselves", "Murphy and others 2023"], ["Across 25 studies", "Blank & Launay 2014"], ["Added up over 25 studies", "the same"], ["cut the effect to less than half", "the same"],
        ["about three in four picked", "Loftus, Miller & Burns 1978, Experiment 1: 75%"], ["about two in five did", "the same: 41%"]
      ],
      given: ["Three things go into the picture", "all three look the same", "the story of the missed ferry ten times", "Ten tellings are ten chances"],
      says: [
        "Said yes, out of " + asked, no + " of the " + asked + " who heard \"smashed\" still said no", smashed + " of " + asked + " who heard \"smashed\" said they saw glass, and " + hit + " of " + asked + " who heard \"hit\"",
        no + " of the " + asked + " who heard \"smashed\" said there was no glass", "Then all " + asked
      ],
      rows: [["\"smashed into\"", String(smashed)], ["\"hit\"", String(hit)], ["no question about speed", "6"]],
      holds: [[LP + ": the paper's own 34", no === 34], ["75% is three in four, 41% about two in five", 75 / 100 === 3 / 4 && near(0.41, 2 / 5, 0.02)]]
    };
  })(),
  "Y1.7": (() => {
    const cases = 1000, right = 95, named = whole(cases * (100 - right) / 100), trials = 161, early = 91;
    return {
      study: [["about 7,000 people in all", "Steblay, Wells & Douglass 2014"], ["nearly three times as likely", "Ross, Ceci, Dunning & Toglia 1994"], ["the records of " + trials + " of those trials", "Berkowitz, Garrett, Fenn & Loftus 2022"]],
      given: ["six photos", "maybe 40%", "At 40%", "right " + right + " times in 100"],
      says: ["In " + early + " of them, " + pct(early, trials) + "%", "In " + n(cases) + " such cases, " + named + " innocent people are named", "which " + named, "even at " + (100 / 2 + 1) + "%"]
    };
  })(),
  "Y1.8": (() => {
    const all = wins(0.44), fair = wins(0.28), none = wins(0), half = 21 - 9;
    return {
      study: [["271 groups of people from 177 papers", "Berres & Erdfelder 2021"], ["about twice as many people", "Bailes and others 2020, 97, after Ellenbogen and others 2009, 45"], ["Over 91 experiments", "Hu, Cheng, Chiu & Paller 2020"]],
      given: ["the same twenty words", "at nine in the evening", "at nine in the morning", "eight more hours to study in", "at 9 a.m.", "at 9 p.m.", "in 100 pairs", "There's a hundred years of research", "A hundred years says"],
      says: [Word(half) + " hours each", "it's " + word(half) + " hours each", none + " times in 100", "about " + fair + " to " + all + " times in 100", "it would be " + none],
      rows: [
        ["Slept or awake after learning, all studies", "about " + all], ["The same, allowing for missing studies", "about " + fair],
        ["Slept or kept up all night, before learning", "about " + wins(0.621)], ["Slept or kept up all night, after learning", "about " + wins(0.277)]
      ],
      holds: [["9 p.m. to 9 a.m. is as long as 9 a.m. to 9 p.m.", 24 - half === half], ["97 is about twice 45", near(97 / 45, 2, 0.2)], ["1924 is about a hundred years before 2026", near(2026 - 1924, 100, 5)]]
    };
  })(),
  "Y1.9": (() => {
    /* the ship goes on a Saturday; the second statement is on the Monday of the week after */
    const nights = 7 + 2, first = 50, numbers = 10;
    return {
      given: ["twenty past four", "First: 20 minutes after", word(numbers) + " prize numbers", "half an hour after the ship went"],
      says: [
        "Second: " + word(nights) + " days after", Word(nights) + " days later", "slept on it " + word(nights) + " times", "more than " + word(nights) + " nights", "All " + word(numbers) + " of them", "since " + word(numbers) + " is too many", Word(numbers) + " separate numbers",
        "from " + first + "% to 100% sure", "The " + first + "% is the number to keep", "At " + first + "%, with no face seen", "She is 100% certain now", "100% now means less than " + first + "% did then"
      ],
      rows: [["How sure are you?", "\"About " + first + "%.\"", "\"100%.\""]]
    };
  })(),
  "Y1.10": (() => {
    const table = [["5 minutes later", 81, 75], ["2 days later", 54, 68], ["1 week later", 42, 56]], page = 10, wrote = 4, gaps = page - wrote;
    return {
      study: [
        ["120 students read", RK + ", Experiment 1"], ["the study of 120 students", "the same"], ["more than 48,000 students", "Yang and others 2021: 48,478"], ["258 people", "Pashler, Cepeda, Wixted & Rohrer 2005"], ["A review of 122 experiments", "Pan & Rickard 2018"],
        ["recalled half or less", "Rowland 2014: no gain at 50% or less with no feedback"]
      ],
      given: ["After five minutes", "after five minutes", "five minutes from now", "Five minutes later", "He has five minutes", "twenty minutes", "twenty practice questions", "ten minutes of questions", "those ten minutes", "wrote down " + word(wrote) + " ideas out of " + word(page)],
      says: table.map((r) => r[1] + "% against " + r[2] + "%").concat([
        Word(gaps) + " of the " + word(page) + " ideas are missing", "only " + word(wrote) + " of the " + word(page), "Look up those " + word(gaps), "the " + word(gaps) + " gaps", "only " + word(gaps) + " ideas were missing"]),
      rows: table.map((r) => [r[0], r[1] + "%", r[2] + "%"]),
      holds: [["reading twice leads after five minutes only", table.map((r) => r[1] > r[2]).join() === "true,false,false"], ["48,478 is more than 48,000", 48478 > 48000]]
    };
  })(),
  "Y1.11": (() => {
    /* Baddeley & Longman 1978: hours to learn the keyboard at 1 × 1 hour a day and at 2 × 2 hours */
    const slow = 34.9, fast = 49.7, d1 = slow / 1, d2 = fast / 4, about = (v) => "about " + Math.round(v), hours = 1 + 1 + 1;
    return {
      study: [
        ["72 of them were put into four groups", "Baddeley & Longman 1978: four groups of 18"], ["hundreds of experiments", "Cepeda and others 2006: 317"], ["More than 1,350 people", "Cepeda and others 2008"], ["32 odd facts", "the same"],
        ["1 day when the test was a week away, and 3 weeks when it was almost a year away", "the same: 1 day of 7, 21 days of 350"], ["from 1 day to 3 weeks", "the same"], ["90% of them", "Kornell 2009"], ["72% thought", "the same"]
      ],
      given: ["Three small blocks", "three times later in the year", "Ren has three hours", "take three hours", "Three hours on Thursday", "three hours is three hours", "two hours to give to chemistry. The test is in ten days", "ten days of forgetting", "twenty new words six times in a row", "six more rounds", "at nine", "nine o'clock", "ten minutes a day"],
      says: [
        "One hour on each of " + word(hours) + " days", "Same " + word(hours) + " hours", "draws " + word(hours) + " small ones", "saved about " + 5 * Math.round((fast - slow) / 5) + " hours of practice", "about " + word(Math.round(d1 / d2)) + " times as many of them",
        "Half an hour on each of " + word(2 / 0.5) + " days", Word(2 / 0.5) + " half hours is the same two hours", "after " + word(6 - 1) + " rounds in a row"
      ],
      rows: [
        ["Ren's plan", "–", "–", hours + " hours", hours + " hours"], ["Kurenai's plan", "1 hour", "1 hour", "1 hour", hours + " hours"],
        ["1 hour", about(5 * Math.round(slow / 5)), about(d1)], ["2 hours, twice", about(5 * Math.round(fast / 5)), about(d2)]
      ],
      holds: [["four groups of 18 are 72", 4 * 18 === 72], ["21 days are 3 weeks, and 350 almost a year", 21 / 7 === 3 && near(350, 365, 20)]]
    };
  })(),
  "Y1.12": (() => {
    const kinds = 3, each = 4, x1 = 2, y1 = 1, x2 = 8, y2 = 9, run = x2 - x1, rise = y2 - y1, g = gcd(rise, run), line = "the line from (" + x1 + ", " + y1 + ") to (" + x2 + ", " + y2 + ").";
    return {
      study: [
        ["only 18 students", "Rohrer & Taylor 2007, Experiment 2"], ["four solids they had never met", "the same"], ["The four solids", "the same"], ["the four solids", "the same"], ["54 classes of 12- and 13-year-olds", "Rohrer, Dedrick, Hartwig & Cheung 2020"], ["the 54 classes", "the same"], ["over four months", "the same"],
        ["61% for the mixed classes, 38% for the others", "the same"], ["120 students", "Kornell & Bjork 2008, Experiment 1a"], ["12 painters", "the same"], ["78% of the students did better with the mixed ones", "the same"], ["78% of the students said", "the same: a second figure that happens to be equal"],
        ["A review of 59 studies", "Brunmair & Richter 2019"], ["Three close repeats", "Rummer, Schweppe & Schwede 2016"], ["in three experiments they remembered no more", "Taylor and others 2020, Experiments 2 to 4"]
      ],
      given: ["Do ten of the first kind in a row", "covering ten topics", "95% on homework that is all one kind, and 65% when three kinds are mixed", "I got eleven out of twelve", "I got six", "Six out of twelve", "Four strange solids", "Name three desirable difficulties", "three new chord changes", "all three from the first day"],
      says: [word(each) + " questions on length, then " + word(each) + " on gradient, then " + word(each) + " on midpoints", "all " + word(kinds * each) + " right"],
      rows: [
        ["Find the length of " + line, "Pythagoras: √(" + run + "² + " + rise + "²)", String(whole(Math.hypot(run, rise)))], ["Find the gradient of " + line, "Rise over run: " + rise + " ÷ " + run, rise / g + "/" + run / g],
        ["While they practised", "89% right", "60% right"], ["On a test a week later", "20% right", "63% right"]
      ]
    };
  })(),
  "Y1.13": {
    study: [["about 21% of each", "Rhodes & Castel 2008, Experiment 2: 21.23% and 21.13%"], ["they recalled 40% of it, and the others recalled 61%", RK + ", Experiment 2"]],
    given: ["I've seen thousands", "Three ways the feeling goes wrong", "learned thirty words", "be able to recall ten", "all thirty", "her understanding 9 out of 10", "whether the 9 is right", "9 out of 10 on cells, 4 on enzymes and 8 on genes", "a hundred times", "adds ten minutes", "those ten minutes"],
    says: ["All " + word(["cells", "enzymes", "genes"].length) + " count for the same marks", "A " + { 3: "third" }[["cells", "enzymes", "genes"].length] + " of the evening on each topic"],
    holds: [["both print sizes round to 21%", Math.round(21.23) === 21 && Math.round(21.13) === 21], ["her weakest topic is enzymes", Math.min(9, 4, 8) === 4]]
  },
  "Y1.14": (() => {
    const bars = { v: [70, 60], a: [60, 70], b: [68, 58] }, say = ([p, l]) => "pictures " + p + ", listening " + l;
    return {
      study: [
        ["two weeks later", "Rogowsky, Calhoun & Tallal 2015"], ["21 studies", "Clinton-Lisell & Litzinger 2024"], ["about a quarter of the measures", "the same: 26%"], ["18 countries, about 89% of the educators", "Newton & Salvi 2020: 89.1%"], ["39 violinists", "Macnamara & Maitra 2019: three groups of 13"],
        ["about 24% of the differences in skill in games, 23% in music and 20% in sport", "Macnamara, Hambrick & Oswald 2014, as corrected in 2018"], ["eight seconds, and that a goldfish's is nine", "the 2015 report's own claim"], ["ten study methods", "Dunlosky and others 2013"], ["36 papers", "Ponce, Mayer & Méndez 2022"]
      ],
      given: ["Four facts", "Ren's four facts", "Two or three", "All four", "None of the four", "10,000 hours of practice makes you an expert", "10,000 hours: an average", "the 10,000 hours story", "\"10,000 hours makes you an expert\"", "Ten thousand hours", "bar 12", "half an hour", "through three times", "bar 12 three times", "only 65 seconds", "twenty years", "thousands of hours", "A few thousand more hours", "ten fast games", "Four questions for the next poster"],
      rows: [
        ["10,000 hours", "Experts have practised a great deal", "That number makes an expert"],
        ["A", say(bars.v), say(bars.a), bars.v[0] > bars.v[1] && bars.a[0] < bars.a[1] ? "matching works" : "never"], ["B", say(bars.v), say(bars.b), bars.v[0] > bars.v[1] && bars.b[0] > bars.b[1] ? "pictures are better for everyone" : "never"]
      ],
      holds: [["26% is about a quarter", near(0.26, 0.25, 0.02)], ["three groups of 13 are 39", 3 * 13 === 39], ["pictures lead by the same in both groups of result B", bars.v[0] - bars.v[1] === bars.b[0] - bars.b[1]]]
    };
  })(),
  "Y1.15": {
    study: [
      ["about half the words", "Kelly & Risko 2019: 0.49 and 0.51"], ["little more than a third", "the same: 0.36 and 0.35"], ["Sixty-four pupils", "Recht & Leslie 1988"], ["23 studies of younger pupils", "Smith, Snow, Serry & Hammond 2021"], ["held back for 25 seconds", "Ward 2021, Experiment 6"]
    ],
    given: ["in five seconds, anywhere", "the same ten things", "least of the three"],
    holds: [["0.49 and 0.51 are about half", near(0.49, 0.5, 0.02) && near(0.51, 0.5, 0.02)], ["0.36 and 0.35 are a little over a third", [0.36, 0.35].every((v) => v > 1 / 3 && v < 0.4)]]
  },
  "Y1.16": (() => {
    const test = 14, topics = ["Circuits", "Waves", "Forces"], each = 4, hours = topics.length * each, right = 14, of = 20, missed = of - right;
    return {
      given: ["reads it three times", "read each chapter three times", "By day 9 he has met all three topics", right + " out of " + of, right + " is a good score"],
      says: [
        Word(test) + " days, " + word(topics.length) + " topics, " + word(hours) + " hours", "in " + word(test) + " days", "He can spare " + word(hours) + " hours", "his " + word(hours) + " hours", "a full " + word(hours) + " hours", "Tomo has " + word(hours) + " hours", "within " + word(hours) + " hours", "the same " + word(hours) + " hours",
        "Still " + word(hours) + " hours", "One hour on each of " + word(whole(hours / 1)) + " evenings", "Two evenings of " + word(whole(hours / 2)) + " hours", "The same " + word(topics.length) + " evenings", "Study the " + missed + " he missed", "The " + missed + " misses"
      ],
      rows: [["Days 1 to " + (test - topics.length - 1), "Nothing yet", "\"I'd only forget it before the test.\""], ["Day " + test, "The test", "\"Easy.\""]]
        .concat(topics.map((t, i) => ["Day " + (test - topics.length + i), t + ", " + each + " hours", ["\"One topic at a time, so I don't mix them up.\"", "\"Same again.\"", "\"Freshest for the day after!\""][i]])),
      holds: [["twelve evenings fit before the test", hours < test]]
    };
  })()
});
