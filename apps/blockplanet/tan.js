'use strict';
/* Ms Tan's class at Alexis (Joshua): part 2 of each lesson. She explains one small grammar point on the whiteboard, then eight Primary 2 questions follow:
 * five to fill in and three to edit ([word] = the word with the mistake). Our own sentences. title | what she says; board lines (*word* = in colour); questions: sentence|right|wrong|wrong|wrong */
(function (J) {
  const TEXT = `# A or an|Look at the sound at the start of the next word. If it is a vowel sound, we use an. For all other sounds, we use a.
- *an* before a vowel sound: *an* apple, *an* egg, *an* umbrella
- *a* before other sounds: *a* boy, *a* dog, *a* uniform
? I have ___ orange in my bag.|an|a|are|some
? She saw ___ elephant at the zoo.|an|a|two|many
? He has ___ new bicycle.|a|an|are|any
? We waited for ___ hour.|an|a|two|many
? There is ___ ant on the table.|an|a|some|two
! Mum gave me [a] ice cream.|an|the two|some an|are
! It is [an] big house.|a|are|two|any
! I saw [a] owl in the tree.|an|two|many|are
# One and more than one|When there is more than one, we usually add s. After s, x, c h or s h, we add e s. A few words change in their own way.
- one cat, two cat*s* · one box, two box*es* · one bus, two bus*es*
- one baby, two bab*ies* · one child, two *children* · one foot, two *feet*
? There are three ___ on the shelf.|books|book|bookes|bookies
? I ate two ___ for breakfast.|sandwiches|sandwichs|sandwich|sandwichies
? The ___ are playing in the park.|children|childs|child|childrens
? Please wash the ___.|dishes|dishs|dish|dishies
? She has two baby ___.|brothers|brother|brotheres|brotherses
! The cat has four [foots].|feet|foot|feets|footes
! We saw many [butterflys].|butterflies|butterfly|butterflyes|butterflis
! Two [man] are carrying the sofa.|men|mans|mens|manes
# Am, is and are|I goes with am. One person or one thing goes with is. You, and more than one, go with are.
- I *am* · he, she, it, Tom *is*
- you, we, they, the boys *are*
? I ___ eight years old.|am|is|are|be
? The boys ___ hungry.|are|is|am|be
? My sister ___ a nurse.|is|are|am|be
? You ___ my best friend.|are|is|am|be
? The soup ___ too hot.|is|are|am|be
! My shoes [is] wet.|are|am|be|was
! Dad and I [am] at the market.|are|is|be|was
! The dog [are] under the bed.|is|am|be|were
# Was and were|We talk about the past. One person or thing goes with was. You, and more than one, go with were.
- I, he, she, it *was* · Yesterday it *was* sunny.
- you, we, they *were* · Last night we *were* tired.
? It ___ very hot yesterday.|was|were|is|are
? They ___ at the beach last Sunday.|were|was|are|is
? I ___ sick last week.|was|were|am|are
? You ___ late this morning.|were|was|is|are
? The birds ___ in the tree just now.|were|was|is|be
! We [was] in the library yesterday.|were|is|are|am
! My cup [were] full a minute ago.|was|are|am|be
! Last year, she [is] in Primary One.|was|were|are|be
# She runs, they run|When one person or one thing does something every day, the action word gets an s. I, you, we and they do not need the s.
- He run*s*. · She wash*es*. · The baby cr*ies*.
- I run. · You run. · They run.
? Ali ___ to school every day.|walks|walk|walking|walkes
? The girls ___ together after lunch.|play|plays|playing|playes
? My mother ___ delicious noodles.|cooks|cook|cooking|cookes
? He ___ his teeth twice a day.|brushes|brush|brushs|brushing
? We ___ our grandparents every Sunday.|visit|visits|visiting|visites
! The sun [rise] in the east.|rises|rising|risen|rose up
! My friends [likes] football.|like|liking|likeing|to like
! Sara [go] to bed at nine every night.|goes|gos|going|gone
# Yesterday|For things that are over, we use the past tense. Many words end in e d. Some words change, and we have to remember them.
- play → play*ed* · walk → walk*ed* · stop → stop*ped*
- go → *went* · eat → *ate* · see → *saw* · buy → *bought*
? Yesterday, I ___ to the zoo.|went|go|goed|goes
? We ___ a film last night.|watched|watch|watches|watching
? She ___ a red dress last week.|bought|buy|buyed|buys
? The boy ___ all the cookies just now.|ate|eat|eated|eats
? The bus ___ at the traffic light.|stopped|stoped|stopping|stop
! I [see] a rainbow yesterday.|saw|seed|seen|seeing
! Last night, Dad [tell] me a story.|told|telled|tells|telling
! They [runned] home in the rain.|ran|run|runs|running
# Has and have|One person or one thing goes with has. I, you, and more than one, go with have.
- he, she, it, Mei *has* · She *has* a kite.
- I, you, we, they *have* · I *have* a kite.
? My brother ___ a toy train.|has|have|having|haves
? I ___ two pencils.|have|has|having|haves
? The rabbit ___ long ears.|has|have|having|haves
? They ___ a big garden.|have|has|having|haves
? You ___ a lovely smile.|have|has|having|haves
! The children [has] new shoes.|have|having|haves|is
! Our school [have] a large field.|has|having|haves|are
! We [has] a test tomorrow.|have|having|haves|is
# He or him|Use I, he, she, we and they for the person who does it. Use me, him, her, us and them for the person who gets it.
- *He* kicks the ball. · The ball hits *him*.
- *I* → *me* · *she* → *her* · *we* → *us* · *they* → *them*
? Tom is kind. ___ helps everybody.|He|Him|His|Them
? Please give ___ the book. I want to read it.|me|I|my|we
? I saw Mary and waved to ___.|her|she|hers|he
? My parents are here. ___ are talking to my teacher.|They|Them|Their|Us
? We are lost. Can you help ___?|us|we|our|they
! [Him] is my uncle.|He|His|Us|Them
! Mum called Ben and [I].|me|my|we|he
! The boys are thirsty. Give [they] some water.|them|their|he|we
# Where is it?|Little words tell us where something is. Think of the picture: is it in, on, under, between or behind?
- *in* the box · *on* the table · *under* the chair
- *between* two trees · *behind* the door · *in front of* the bus
? The milk is ___ the fridge.|in|on|under|between
? The picture hangs ___ the wall.|on|in|under|between
? My shoes are ___ the bed, on the floor.|under|in|between|at
? B comes ___ A and C.|between|under|on|in
? The moon is ___ the sky.|in|on|under|between
! The cat is sleeping [in] the roof.|on|between|at|of
! The boy hid [on] the curtain, so nobody saw him.|behind|at|of|between
! Put the plates [under] the table. We are eating soon.|on|in|between|behind
# And, but, so, because|And adds something. But shows a surprise. Because gives the reason. So tells what happens then.
- I was tired, *but* I finished. · I slept, *because* I was tired.
- It rained, *so* we stayed at home. · I like tea *and* milk.
? I like apples ___ pears.|and|but|so|because
? He is small, ___ he is very strong.|but|and so|because|or
? She cried ___ she fell down.|because|so|but|or
? It was dark, ___ we switched on the light.|so|because|but|or
? Do you want rice ___ noodles?|or|but|so|because
! I wore a coat [but] it was cold.|because|so|or|and so
! He was hungry, [because] he ate a sandwich.|so|but|or|if
! I ran fast, [so] I missed the bus.|but|because|or|if
# Big, bigger, biggest|To compare two, we add e r and say than. For the top one of three or more, we add e s t and say the.
- tall → tall*er* than → the tall*est*
- big → big*ger* · happy → happ*ier* · good → *better* → the *best*
? An elephant is ___ than a horse.|bigger|big|biggest|more big
? This is the ___ building in the city.|tallest|taller|tall|most tall
? My bag is ___ than yours.|heavier|heavy|heaviest|heavyer
? A snail is ___ than a cat.|slower|slow|slowest|more slower
? Today is the ___ day of the year.|hottest|hotter|hot|hotest
! This cake is [good] than that one.|better|best|gooder|more good
! Ravi is the [faster] boy in our class.|fastest|fast|more fast|most faster
! My pencil is [longest] than yours.|longer|long|more longer|most long
# It is happening now|When something is happening right now, use am, is or are, and add i n g to the action word.
- I *am* read*ing*. · She *is* sleep*ing*. · They *are* danc*ing*.
- run → run*ning* · write → writ*ing*
? Look! The baby ___.|is smiling|smile|are smiling|smiled
? Be quiet! We ___ to the teacher.|are listening|is listening|listens|listening
? I ___ my homework now.|am doing|is doing|do|are doing
? The dogs ___ in the garden now.|are running|is running|runs|are runing
? Listen! Somebody ___ the piano.|is playing|are playing|play|playing
! The boys are [swim] now.|swimming|swiming|swam|swims
! Mum is [writeing] a letter.|writing|writting|wrote|writes
! They [is] waiting for the bus.|are|am|be|was`;
  const L = []; TEXT.split('\n').forEach(l => { const s = l.slice(2), t = L[L.length - 1]; if (l[0] === '#') { const [a, b] = s.split('|'); L.push({ t: a, say: b, b: [], q: [] }); } else if (l[0] === '-') t.b.push(s); else t.q.push([l[0] === '!', ...s.split('|')]); });
  J.Tan = { L, HI: 'Good morning, Joshua! First five new words, then a little grammar.', BOARD: 'Now look at the whiteboard, please.', END: 'Excellent work, Joshua! The whole lesson is done. Here is your ten dollars!', NO: ['Not quite. Look at the board again.', 'Try once more.'], YES: ['Well done!', 'That is right!', 'Good thinking!'], lines: () => [J.Tan.HI, J.Tan.BOARD, J.Tan.END, ...J.Tan.NO, ...J.Tan.YES, ...L.map(l => l.say)] };
})(window.JM);
