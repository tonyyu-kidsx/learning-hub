'use strict';
/* What the jobs in the block world are made of, all written for this app: articles to read with seven questions each (six or seven are asked, in turn) (Jacob: Sec 3 to 4, Joshua: P3 to P4),
 * science questions that small visitors ask, English grammar for the riding lessons, and questions about the library stories.
 * A question: [question, right, wrong, wrong, wrong, why]. */
(function (J) {
  const W = J.WORK = {}, cut = s => s.trim().split('\n').map(l => l.split('|'));
  const art = s => s.trim().split(/\n#\s*/).map(b => { const l = b.replace(/^#\s*/, '').trim().split('\n').filter(Boolean); return { t: l[0], p: l.slice(1).filter(x => !x.startsWith('? ')), q: l.filter(x => x.startsWith('? ')).map(x => x.slice(2).split('|')) }; });
  W.read = J.JAC ? art(`
# The Race Nobody Sees
At four in the morning, long before the stadium lights are switched on, a groundskeeper named Farid kneels on the running track with a small brush. He is not cleaning it. He is looking for bubbles in the surface, some no larger than a coin. A bubble can catch the spike of a shoe, and a runner who stumbles at full speed may lose an entire season.
Spectators remember the winner and perhaps the time on the clock. They seldom think of the people who made that time possible. Someone measured the lanes. Someone tested the starting blocks, and someone checked that the wind gauge was working, because a sprint record does not count if the wind behind the runner is stronger than two metres per second.
Farid does not mind being invisible. "If people talk about the track," he says, "it usually means that something has gone wrong." In twenty-two years nobody has asked him for an autograph, yet he keeps a notebook in which he has written down every record set on his lanes.
Last June a young hurdler broke the national record there. While the crowd roared, she walked past the cameras, found Farid beside the storeroom and shook his hand. He wrote the time in his notebook as usual. But that night, for once, he added a second line: "She said thank you."
? Why does Farid look for bubbles on the track?|They could make a runner trip and get hurt|They make the track look dirty|They change the colour of the lanes|They slow down the wind|The article says that a bubble can catch the spike of a shoe and make a runner stumble.
? What does "seldom" mean in the second paragraph?|Not often|Always|Loudly|With pleasure|The spectators remember the winner, but they rarely think of the helpers.
? When does a sprint record not count?|When the wind behind the runner is stronger than two metres per second|When it rains during the race|When the stadium is empty|When the lanes were measured by hand|This is why somebody has to check the wind gauge.
? What does Farid mean by "If people talk about the track, it usually means that something has gone wrong"?|Good work like his is only noticed when it fails|He does not like to talk to people|The track is often in bad condition|People should talk about him more|When everything works, nobody thinks about the track.
? Why did Farid add a second line that night?|Being thanked meant a great deal to him|The time was wrong|He had been told to write more|He wanted to sell the notebook|He normally writes only the record. The thanks was special enough to be written down.
? What does Farid write in his notebook?|Every record set on his lanes|The names of all spectators|How many bubbles he finds|The weather of each day|The third paragraph says that he has written down every record set on his lanes.
? What is the main message of the article?|A great result also depends on people whom nobody notices|Records are only possible at night|Runners should clean their own track|Spectators must learn how to use a wind gauge|The helpers who measure, test and repair make the record possible.
# The Bicycle That Changed Everything
In the 1890s a new kind of bicycle appeared in the streets of Europe and America. Its two wheels were the same size, a chain drove the back one, and its tyres were filled with air. Earlier models, with an enormous front wheel, had been thrilling but dangerous: a rider who hit a stone could be thrown head first over the handlebars. The new design was called the "safety bicycle", and almost anyone could learn to ride it.
The effects reached far beyond sport. A horse was expensive to buy and to feed, whereas a bicycle could be paid for in instalments and stored in a corridor. Workers could live further from the factory. Young people could visit the next village without asking for a carriage.
For women the change was especially striking. Until then, many could not travel alone without a companion, and their long, heavy skirts made movement difficult. Cycling encouraged simpler clothes and gave women a freedom that some newspapers considered shocking. The American campaigner Susan B. Anthony said in 1896 that the bicycle had done more to emancipate women than anything else in the world.
Cyclists also demanded smoother roads, long before cars were common. When motorists arrived, they drove on surfaces that cyclists had fought for. The humble bicycle did not merely carry people. It rearranged their lives.
? What made the earlier bicycles dangerous?|The rider could be thrown over the front|The tyres exploded|They had no wheels at the back|They were too slow for the traffic|A stone could stop the huge front wheel, and the rider flew over the handlebars.
? Why does the writer compare the bicycle with a horse?|To show that a bicycle was cheaper and easier to keep|To show that horses were faster|To explain how wheels were invented|To complain about animals in the city|Horses cost a lot to buy and feed. A bicycle could be paid for in instalments.
? What does "emancipate" mean here?|To set free|To make stronger|To entertain|To criticise|The bicycle gave women the freedom to travel alone.
? According to the last paragraph, how did cyclists help motorists?|They had fought for better roads|They taught them to drive|They sold them their bicycles|They kept the streets empty|Smoother roads were first demanded by cyclists.
? Which sentence gives the main idea of the article?|A simple machine changed how people lived|Old bicycles were beautiful|Cycling is the best sport in the world|Cars are worse than bicycles|The last line says it: the bicycle rearranged people's lives.
? Which three things were new about the safety bicycle?|Two equal wheels, a chain, and tyres filled with air|A bell, a lamp and a basket|A huge front wheel, a saddle and brakes|A motor, a chain and a roof|The first paragraph lists the equal wheels, the chain that drove the back one, and the air in the tyres.
? Why could more people afford a bicycle than a horse?|It could be paid for in parts and needed no food|It was given away by the factories|Horses were not allowed in towns|Newspapers paid for it|A horse was expensive to buy and to feed. A bicycle could be paid for in instalments.
# Why We Remember Our Mistakes
Think of the most embarrassing moment of last year. It probably returns at once, complete with the faces of the people who saw it. Now try to remember an ordinary Tuesday when everything went well. For most of us it has disappeared.
Psychologists call this the negativity bias. The human brain gives more weight to bad events than to good ones of the same size. One explanation lies in our distant past. An ancestor who ignored a beautiful sunset lost nothing, but an ancestor who ignored a rustling in the grass might not have survived. Being alert to danger was useful.
Today the same habit can mislead us. A student who receives nine kind comments and a single harsh one may think about the harsh one all evening. An athlete may replay one poor lap and forget the seven strong ones. The memory is not false, but it is out of proportion.
Fortunately, attention can be trained. Researchers have asked people to write down three things that went well each day, together with a reason. In several studies those who did so reported feeling better some weeks later. The exercise does not pretend that problems do not exist. It simply makes sure that the good events are counted as well. A mistake deserves to be examined, understood and then put in its place, which is beside the successes and not on top of them.
? What is the "negativity bias"?|Our brain gives bad events more weight than good ones|We enjoy making mistakes|We forget everything bad|We are unkind to other people|The second paragraph explains it: bad events count more than good ones of the same size.
? Why does the writer mention a rustling in the grass?|To explain why noticing danger once helped people to survive|To describe a beautiful evening|To give advice for camping|To show that ancestors had poor hearing|Those who noticed a possible danger were more likely to live.
? "The memory is not false, but it is out of proportion." What does this mean?|The bad moment happened, but it seems bigger than it was|The memory was invented|The memory is completely forgotten|The bad moment never mattered to anyone|One poor lap is real, but it is only one of eight.
? What did the people in the studies write down?|Three good things each day, and why they happened|Every mistake they made|Nine kind comments|Their best lap times|Writing the reason as well was a part of the exercise.
? What would the writer probably say to an athlete after one bad race?|Learn from it, and count your good races too|Forget the race at once|Think about it every evening|Stop racing for a while|A mistake should be examined, understood and put beside the successes.
? What does the "ordinary Tuesday" show?|We easily forget days when things go well|Tuesdays are usually bad days|We remember every day in the same way|Good days are always the longest|A normal good day leaves hardly a trace, while an embarrassing moment stays.
? What does "alert" mean in "being alert to danger"?|Watchful and ready to notice it|Afraid of everything|Too tired to see it|Happy to look for it|Somebody who is alert notices quickly that something is wrong.
# The Hawker Who Would Not Hurry
Uncle Seng sells one dish: fish ball noodles. His stall opens at seven, and by half past ten the pot is empty. Customers have begged him to cook more, and a businessman once offered to open six branches under his name. Uncle Seng refused politely and went on stirring.
His day begins at two in the morning, when he chooses yellowtail at the fishery port. He scrapes the flesh from the bones by hand and beats it against the side of a bowl until it becomes springy. A machine would do it in five minutes. "A machine is faster," he admits, "but it cannot feel when the fish is ready."
In 2020 Singapore's hawker culture was added to a list kept by UNESCO, an organisation that protects traditions as well as buildings. The recognition was welcome, yet it did not solve the difficulty that worries many stallholders: the median age of hawkers is around sixty, and few young people want to stand in front of a hot stove from dawn.
Uncle Seng's granddaughter, Hui Min, is an exception. She studied accounting, and for a year she tried to persuade him to raise his prices. Then she spent one night at his side and stopped arguing. Now she beats the fish while he watches. Last week, without looking up from the pot, he said, "Not bad." Hui Min has framed those two words in her memory.
? Why did Uncle Seng refuse the businessman's offer?|He cares more about making the dish well than about growing|He did not like the businessman|He was too old to sign a contract|He wanted more money|He refuses to cook more or to use a machine, because the quality matters to him.
? What can a machine not do, according to Uncle Seng?|Feel when the fish is ready|Beat the fish quickly|Clean the bowl|Cut the noodles|He admits that it is faster, but it cannot feel.
? What difficulty did the UNESCO list not solve?|Few young people want to become hawkers|There are too many tourists|Fish has become rare|The stalls are too small|Hawkers are around sixty on average, and the work is hard.
? Why did Hui Min stop arguing about the prices?|She saw how much work and care went into the food, and respected his way|She lost interest in the stall|Her grandfather became angry|She found out that nobody came|She changed her mind after she had spent a night at his side.
? What does the last sentence suggest?|A small word of praise from him was precious to her|She was disappointed by the short answer|She hung a picture in the stall|She forgot what he said|He seldom praises anyone, so "Not bad" meant a lot.
? What do we learn from the pot being empty by half past ten?|His noodles are very popular|He cooks too slowly|He forgets to buy fish|Most customers come at noon|He opens at seven, and everything is sold in three and a half hours.
? Why is Hui Min called "an exception"?|Few young people want to do this work, but she does|She is the only person who studied accounting|She is the only customer who pays more|She does not like fish ball noodles|Most young people do not want to stand at a hot stove from dawn.
# Breathing Under Pressure
A free diver can swim to great depths on a single breath. What is remarkable is not only the size of the diver's lungs but the behaviour of the body. As soon as cold water touches the face, the heart begins to slow down, and blood is redirected from the arms and legs towards the heart and the brain. Scientists call this the mammalian dive reflex. Seals and dolphins have it, and so do we.
Divers learn something else as well: panic is expensive. A frightened swimmer tenses the muscles, and tense muscles burn oxygen. The calm swimmer uses the same breath for much longer. Before a dive, professionals therefore spend several minutes breathing slowly and relaxing one part of the body after another.
Their method has travelled far from the ocean. Surgeons, musicians and penalty takers use slow breathing before a difficult moment. Breathing out for longer than you breathe in appears to calm the nervous system, and the heartbeat follows.
Free diving also teaches a stricter lesson. Its first rule is never to dive alone, because a diver may lose consciousness without any warning, even close to the surface. The strongest athletes in this sport are precisely the ones who always have somebody watching them. They do not regard this as weakness. In a place where you cannot breathe, trusting another person is part of the skill.
? What happens to the heart when cold water touches the face?|It beats more slowly|It beats faster|It stops|It moves blood to the legs|This is part of the mammalian dive reflex.
? "Panic is expensive." What does the writer mean?|Fear uses up oxygen quickly|Diving equipment costs a lot|Frightened divers must pay a fine|Panic is common among professionals|Tense muscles burn oxygen, so a frightened diver runs out sooner.
? Which way of breathing may calm you before a difficult moment?|Breathing out for longer than you breathe in|Breathing in as fast as you can|Holding your breath for minutes|Breathing only through the mouth|The third paragraph says that the heartbeat follows the slow breath out.
? Why must free divers never dive alone?|They may lose consciousness without warning|They could get lonely|They need help to carry fish|It is too dark to see|A partner can bring them up in time.
? What is the writer's opinion about trusting others?|It is a part of being strong|It is a sign of weakness|It is only for beginners|It is impossible under water|The strongest athletes always have somebody watching them.
? Where does the blood go when the dive reflex begins?|To the heart and the brain|To the arms and legs|To the skin of the face|To the lungs and the stomach|It is redirected from the arms and legs towards the heart and the brain.
? What do divers do shortly before a dive?|They breathe slowly and relax the body part by part|They run to warm up|They hold their breath for as long as they can|They tense all their muscles|They spend several minutes on slow breathing and relaxing.
# The Town That Turned Off the Lights
For one evening a year the lights go out in Millbrook. Shops darken their windows, the football field disappears, and even the church tower becomes a black shape. Visitors who do not know the custom sometimes ring the police.
It began with a power failure. Ten years ago a storm cut the electricity, and annoyed residents stepped outside to complain. Then they looked up. Above the roofs hung something that many of the children had never seen: the Milky Way, spread across the sky like spilt salt.
Artificial light is so common that we hardly regard it as pollution. Yet it confuses migrating birds, which steer partly by the stars, and it draws hatching turtles away from the sea. It affects people too. Bright light late in the evening delays the release of melatonin, the hormone that prepares the body for sleep.
After the storm a teacher named Mrs Alvarez suggested repeating the accident on purpose. Some shopkeepers objected that they would lose customers. She proposed a trial of a single night. So many people came, with blankets and flasks of tea, that the bakery sold out before nine.
The council has since replaced its street lamps with shielded ones that point downwards. They are bright enough to walk by, and they save electricity. But nobody has suggested giving up the dark evening. "You do not need to travel to see something enormous," says Mrs Alvarez. "Sometimes you only need to switch something off."
? How did the custom begin?|A storm caused a power failure|A teacher broke a lamp|The police asked for it|The church tower fell down|The residents came out to complain and then saw the stars.
? Why does the writer compare the Milky Way to spilt salt?|To help us picture many tiny white stars|To say that it looked dirty|To show that people were cooking|To explain what stars are made of|The comparison, a simile, describes how it looked.
? How can bright light late in the evening affect people?|It delays the hormone that prepares them for sleep|It makes them hungry|It improves their eyesight|It makes them travel more|Melatonin is released later, so sleep comes later.
? What happened to the shopkeepers' worry?|It proved wrong, because many customers came|It proved right, because the town was empty|Nobody listened to it|The shops had to close for ever|The bakery sold out before nine.
? What does Mrs Alvarez mean by her last words?|Great things may already be near us, hidden by our own habits|Travelling is too expensive|Electricity should be forbidden|Everyone should buy a telescope|The stars were always there. Only the lamps hid them.
? How can artificial light harm young turtles?|It draws them away from the sea|It makes them grow too fast|It keeps their eggs cold|It hides them from the birds|The article says that light draws hatching turtles away from the sea.
? Why did the council choose shielded lamps?|They light the ground and save electricity|They are brighter than the old ones|They can be seen from space|They were a present from the bakery|They point downwards, are bright enough to walk by, and save electricity.
# A Second Life for Plastic Bottles
The shirt that a football team wears may once have been a row of water bottles. First the bottles are washed, and their caps and labels are removed. Then they are shredded into flakes, melted, and pressed through tiny holes to form long threads. The threads are spun into yarn and woven into cloth. Depending on the size, one shirt needs about a dozen bottles.
The advantages are clear. Making polyester from bottles requires less energy than making it from crude oil, and it keeps some plastic out of rivers. It is no wonder that sports companies like to print the word "recycled" on their labels.
Nevertheless, the story has a second side. Each time such a shirt is washed, it sheds microscopic fibres. Many are too small for a treatment plant to catch, so they travel on to the sea. Moreover, a bottle can become a bottle again several times, whereas a shirt made of mixed materials is hard to recycle and usually ends as waste.
Does that mean that recycled shirts are a trick? Not necessarily. Experts suggest a more useful order of questions. Do I need it? Can I repair the old one, or borrow one? Only when the answer to both is no should we ask what the new one is made of. The greenest shirt, they like to say, is the one that is already hanging in your wardrobe.
? What happens directly after the bottles are shredded?|The flakes are melted|The caps are removed|The cloth is woven|The shirt is washed|The order is: wash, shred, melt, press into threads, spin, weave.
? What does the word "Nevertheless" tell the reader?|A point against the idea is coming|The same idea is repeated|The article is finished|An example is coming|After the advantages, the writer now shows the disadvantages.
? What problem do the washed shirts cause?|Tiny fibres reach the sea|They lose their colour|They use too many caps|They become too small|The fibres are often too small to be caught.
? Why might it be better to turn a bottle into another bottle?|It can be recycled that way several times|Bottles are more beautiful|Shirts are never used|Bottles contain no plastic|A shirt of mixed materials usually ends as waste after one life.
? Which advice would the experts give first?|Ask yourself if you need a new shirt at all|Buy only recycled shirts|Wash your shirts every day|Throw away old shirts|Their first question is "Do I need it?"
? Which is an advantage of making polyester from bottles?|It needs less energy than using crude oil|The shirts never have to be washed|The shirts can be recycled for ever|It needs no machines|The second paragraph compares it with making polyester from crude oil.
? "The greenest shirt is the one that is already hanging in your wardrobe." What does this mean?|Using what you have is better than buying something new|Green clothes are better for nature|You should buy more wardrobes|Recycled shirts are always green|A shirt that you keep wearing needs no new material and no new energy.
# The Violin in the Metro
On a cold morning in January 2007 a man in a baseball cap opened a violin case in a metro station in Washington and began to play. In forty-three minutes more than a thousand people walked past. Seven stopped for at least a minute. He collected a little over thirty-two dollars, and nobody applauded when he finished.
The man was Joshua Bell, one of the finest violinists alive. Three days earlier he had filled a concert hall in Boston, where good seats cost about a hundred dollars. The instrument in his hands had been made by Antonio Stradivari in 1713 and was worth several million.
A newspaper had arranged the experiment to find out whether people would recognise beauty in an unexpected place. Critics argued that it was unfair. Commuters are not free to linger; a clerk who misses the train may lose more than a melody. A concert audience, on the other hand, has already decided to listen.
Both sides have a point. Yet one detail in the recording is hard to forget. Again and again small children turned their heads towards the music and tried to stay, and again and again their parents pulled them on. The children knew nothing about Stradivari or ticket prices. They had simply not yet learnt that there was no time. The experiment may tell us little about violins, but it says something about how we walk through an ordinary morning.
? How did most people react to the music?|They walked past without stopping|They applauded loudly|They asked for an autograph|They complained to the police|More than a thousand passed, and only seven stopped for a minute or more.
? Why does the writer mention the concert hall in Boston?|To show the contrast with the station|To advertise the next concert|To explain how violins are made|To prove that Boston is colder|The same musician was admired there and ignored here.
? What was the critics' argument?|Commuters have no time to stop, so the test was not fair|The violin was not real|The musician played badly|Newspapers should not write about music|They might miss the train and get into trouble.
? What does "linger" mean?|To stay for a while|To sing along|To pay|To hurry|Commuters are not free to linger: they cannot stay.
? What does the writer suggest by describing the children?|Adults may be too busy to notice good things around them|Children are better musicians|Parents dislike violins|Children should not use the metro|They "had not yet learnt that there was no time".
? Why did the newspaper arrange the experiment?|To see if people notice beauty where they do not expect it|To sell tickets for a concert|To test how loud a violin is|To collect money for the station|Its question was whether people would recognise beauty in an unexpected place.
? How were the children different from the adults?|They wanted to stop and listen|They gave more money|They knew who the man was|They were afraid of the music|Again and again they turned their heads and tried to stay, but their parents pulled them on.
# How to Disagree
Two sisters once quarrelled over an orange, so their mother cut it in half. The first sister ate the fruit and threw away the peel. The second grated the peel for a cake and threw away the fruit. Had either of them asked "Why do you want it?", each could have had a whole orange.
Teachers of negotiation love this little story, because it separates two things that we often confuse. A position is what we demand: "I want the orange." An interest is the reason behind it: "I need the peel." Positions clash easily. Interests can frequently be combined.
The principle works at home as well. "I want to stay out until eleven" and "You must be back by nine" are positions. Behind them may stand a teenager who does not want to be the only one to leave, and a parent who worries about the last bus. Once these reasons are spoken aloud, new solutions appear: a lift, a phone call, a later time on Saturdays only.
None of this means giving in. It means being curious for a moment before being right. Good negotiators repeat what the other person has said until that person answers, "Yes, exactly." Only then do they explain their own view. It takes patience, and it can feel unnatural when you are angry. But people who feel understood become far more willing to understand. An argument is not always a battle to be won. Sometimes it is a problem that two people are looking at from different sides.
? What was the mistake in the story of the orange?|Nobody asked why the other one wanted it|The mother bought only one orange|The sisters were too greedy to share|The cake was not good|One needed the fruit and the other needed the peel.
? Which of these is an interest and not a position?|"I am worried that you will miss the last bus."|"You must be back by nine."|"I want to stay out until eleven."|"Give me the orange."|An interest is the reason behind a demand.
? What do good negotiators do first?|They show that they have understood the other person|They explain their own view|They cut everything in half|They get angry|They repeat what was said until the other one answers "Yes, exactly."
? "It means being curious for a moment before being right." What is the writer's advice?|Try to understand before you defend your opinion|Never say what you think|Always give in|Ask questions to win the argument|Understanding comes first. Your own view comes after it.
? What is the best title for this article?|Look for the Reason Behind the Demand|How to Bake an Orange Cake|Why Sisters Always Quarrel|Never Trust a Negotiator|The whole article is about finding the interest behind a position.
? What is a "position" in this article?|What a person demands|The reason behind a demand|A place to sit during a talk|The end of a quarrel|"I want the orange" is a position. "I need the peel" is the interest.
? What often happens when people feel understood?|They become more willing to understand others|They stop talking at once|They demand even more|They forget what they wanted|The last paragraph says that they become far more willing to understand.
# The Lighthouse Keeper's Mathematics
Around 1800 many people believed that a lighthouse on the Bell Rock, off the coast of Scotland, was impossible. The rock, eleven miles from land, lies under water for most of the day. At low tide it rises above the waves for only a few hours. In storms it had destroyed ship after ship.
A young engineer named Robert Stevenson disagreed. When the work finally began in 1807, his men could at first dig only at low tide, and every time the water returned they had to leave the rock. They lived on a ship nearby, and later in a wooden house on tall legs that they built above the waves. In the first season they had only a few weeks' worth of real working hours.
Stevenson could not control the sea, so he controlled everything else. Each granite block was cut on land and shaped to lock into its neighbours like a piece of a puzzle. The blocks were put together in a yard, checked, numbered, and taken apart again before a boat carried them out. Nothing was left to be decided on the rock.
The lamp was lit for the first time in February 1811. The tower is still standing, and it is the oldest sea-washed lighthouse in the world. Engineers admire its shape, but its real secret is less visible. When you are given very little time, the work must be done before the time begins. Any student with an examination, or any rider at a starting line, may recognise the principle.
? Why was the Bell Rock such a difficult place to build on?|It was under water for most of the day|It was too far from Scotland to be seen|It was made of soft sand|It belonged to another country|The men could first work only for a few hours at low tide.
? How were the granite blocks prepared?|They were fitted together on land first, numbered and taken apart|They were cut on the rock during storms|They were glued under water|They were bought from an old tower|So nothing had to be decided on the rock itself.
? "Stevenson could not control the sea, so he controlled everything else." What quality does this show?|Careful planning|Bad temper|Luck|Fear of water|He prepared all the things that he was able to influence.
? What does "sea-washed" mean?|Reached by the waves of the sea|Cleaned every day|Painted blue|Built from sand|The tower stands on a rock that the sea covers.
? How does the last paragraph connect the lighthouse to students and riders?|Success depends on the work done before the big moment|They should all visit Scotland|They need stronger materials|They should always work at night|When time is short, the preparation decides.
? Why did the men first live on a ship nearby?|They had to leave the rock whenever the water returned|The house on the rock was too expensive|They were afraid of the dark|The ship was needed to move the rock|The rock was free of water for only a few hours at low tide.
? Why were the blocks numbered?|So that everyone knew exactly where each one belonged|So that they could be sold later|To count how many had been lost|To show how heavy they were|They had been fitted together on land first, and nothing was to be decided on the rock.`) : art(`
# The Night Bus
Mr Goh drives the last bus of the night. When most people go to bed, he puts on his cap and starts the engine. He likes the empty roads and the quiet.
One night a girl got on alone. She was wearing slippers, and she was crying. "I fell asleep on the other bus," she said. "Now I do not know where I am." Mr Goh gave her a tissue and asked for her address. It was on the other side of the town.
He was not allowed to change the route of the bus. So he called the office on his radio. Ten minutes later a police car was waiting at the next stop, with the girl's mother in the back.
The next week there was a drawing on the driver's seat. It showed a yellow bus under the stars. Below it stood: "Thank you for stopping."
? When does Mr Goh work?|At night|In the morning|After school|At lunch time|He drives the last bus, when most people go to bed.
? Why was the girl crying?|She was lost|She had no slippers|She had lost her drawing|The bus was too full|She fell asleep on another bus and did not know where she was.
? Why did Mr Goh not drive her home himself?|He was not allowed to change the route|He did not know how to drive|He was too tired|He wanted to go home|So he looked for another way to help and called the office.
? Who was in the police car?|The girl's mother|The girl's teacher|Mr Goh's wife|Nobody|Her mother was sitting in the back.
? What kind of person is Mr Goh?|Kind and calm|Rude and loud|Lazy|Afraid of the dark|He gave her a tissue, asked quietly and found help.
? What was the girl wearing on her feet?|Slippers|Boots|Football shoes|Nothing|She was wearing slippers, and she was crying.
? Who do you think made the drawing?|The girl from the bus|A police officer|Mr Goh|The man in the office|It says "Thank you for stopping". The girl wanted to thank him.
# The Clever Crows
Crows are among the cleverest birds in the world. In one city, crows love walnuts, but the shells are too hard for their beaks. So some of them drop the nuts on the road and wait for a car to drive over them. A few crows even wait for the red light before they fetch their food!
Crows can also remember faces. Scientists once wore a scary mask when they caught some crows. They let the birds go again, but the crows did not forget. Years later they still shouted at anyone who wore that mask. Even young crows joined in, because they had learned it from their parents.
Crows use tools too. They bend a stick with their beaks and pull insects out of small holes. Many animals use tools, but only very few can make them.
So be nice to the next crow that you meet. It may remember you!
? Why do the crows drop walnuts on the road?|Cars break the shells for them|They do not like walnuts|They want to stop the cars|They play a game with the drivers|The shells are too hard for their beaks.
? How did young crows learn to shout at the mask?|From their parents|From a book|From the scientists|They were caught too|The parents taught them who was dangerous.
? What do crows use a bent stick for?|To pull insects out of holes|To build a car|To open walnuts|To fight other birds|They make a tool to reach their food.
? What is special about making a tool?|Very few animals can do it|All animals can do it|Only people can do it|It is very loud|Many use tools, but only a few make them.
? Why does the writer tell you to be nice to a crow?|It can remember your face|It can give you walnuts|It is afraid of you|It cannot fly|Crows remember people for years.
? Why did the scientists wear a mask?|They wore it when they caught crows|It was very cold|They wanted to make the crows laugh|They were acting in a play|They wore the scary mask when they caught some crows.
? When do some crows fetch their nuts from the road?|When the light is red and the cars stop|In the middle of the night|When it is raining|When a car is coming fast|They wait for the red light, so it is safe.
# Grandma's Umbrella
Grandma's umbrella was older than Dad. It was green, with a wooden handle in the shape of a duck. Two of its bones were bent, and it had seven patches. "Buy a new one, Grandma," said Lina. But Grandma only shook her head.
One afternoon it rained so hard that the street looked like a river. Lina had forgotten her raincoat, and she waited at the school gate. Then a green spot came slowly around the corner.
On the way home Grandma told her a story. When Dad was small, she had carried him under this umbrella every day, because they had no car. Each patch came from something he had worn: a school shirt, a pirate costume, his first football shorts.
Lina looked up. The rain was drumming on seven little pieces of her father. "Grandma," she said, "when it breaks again, may I give you a piece of my old dress?"
? What did the handle of the umbrella look like?|A duck|A pirate|A football|A flower|It was made of wood and had the shape of a duck.
? What was the "green spot" that Lina saw?|Grandma with the umbrella|A tree|A car|A frog in the river|The umbrella was green, and Grandma was coming to fetch her.
? Where did the patches come from?|Clothes that Dad had worn|A shop|Lina's dress|Old umbrellas|A school shirt, a pirate costume and football shorts.
? Why did Grandma not want a new umbrella?|The old one was full of memories|She had no money|She did not like rain|New umbrellas were too heavy|Every patch reminded her of the time when Dad was small.
? What does Lina's question at the end show?|She now understands why the umbrella is special|She wants to throw it away|She does not like her dress|She is angry with Grandma|She would like to become part of its story too.
? What colour was the umbrella?|Green|Red|Black|Blue|It was green, with a wooden handle. That is why Lina saw a green spot.
? Why did Lina need Grandma that afternoon?|It was raining hard and she had no raincoat|She had lost her school bag|She was too tired to walk|Her shoes were broken|Lina had forgotten her raincoat, and the street looked like a river.
# Why Is the Sea Salty?
If you have ever swallowed sea water, you know that it tastes terrible. But where does all the salt come from?
Most of it comes from rocks on land. Rain is a little bit sour, and when it falls on rocks, it slowly washes tiny bits of minerals out of them. Streams and rivers carry these bits to the sea. This has been happening for millions of years. Some more salt comes from hot springs at the bottom of the ocean.
The sun then makes water rise into the air as vapour, but the salt cannot fly away. It stays behind. So the sea keeps its salt, and the clouds give us fresh rain.
The Dead Sea is one of the saltiest lakes on Earth. Rivers flow into it, but no river flows out. It is so salty that you can lie on the water and read a newspaper. Fish cannot live in it, and that is how it got its name.
? Where does most of the salt in the sea come from?|From rocks on land|From fish|From the clouds|From people who swim|Rain washes it out of the rocks, and rivers carry it to the sea.
? What happens to the salt when the water turns into vapour?|It stays in the sea|It flies away|It becomes a cloud|It turns into sand|Only the water rises. That is why rain is fresh.
? Why does the Dead Sea have so much salt?|No river flows out of it|It has no sun|People put salt in it|It is very cold|Water leaves only as vapour, and the salt stays.
? What can you do on the Dead Sea?|Lie on the water and read|Catch many fish|Drink the water|Skate on it|The salty water holds you up very well.
? How did the Dead Sea get its name?|Fish cannot live in it|Nobody has seen it|It has no water|It is very old|It is too salty for them.
? What carries the tiny bits of minerals to the sea?|Streams and rivers|Fish|The wind|Clouds|Rain washes them out of the rocks, and streams and rivers carry them to the sea.
? Why is rain not salty?|The salt stays in the sea when water rises|Rain is made by rivers|Clouds are full of sugar|The sun turns salt into ice|Only the water rises as vapour. The salt cannot fly away.
# The Slowest Runner
Every year on Sports Day, Ben came last. He was not lazy. His legs were simply short, and his shoes always seemed to stick to the ground.
This year he had to run in the relay. His team was not happy. "We have lost already," whispered Kai. Ben heard it, and his ears turned hot.
So Ben made a plan. He could not become fast in one week. But he had watched many races, and he knew where teams lose time: when one runner gives the stick to the next. Every afternoon he practised only that with his team. Reach back. Do not look. Run first, then take it.
On Sports Day the other teams were faster. But one team dropped the stick, and another one stopped to look for it. Ben's team never stopped at all. They came second, by the length of a shoe.
Nobody said that Ben was fast. But Kai said, "Next year, you are our captain."
? Why did Ben usually come last?|His legs were short|He was lazy|He started too late|He had no shoes|The story says that he was not lazy.
? How did Ben feel when he heard Kai's words?|Hurt|Proud|Sleepy|Excited|His ears turned hot, because he was hurt and ashamed.
? What did Ben notice about relay races?|Teams lose time when they pass the stick|The tallest team wins|The last runner is the slowest|The shoes are too heavy|He had watched many races carefully.
? What did the team practise?|Passing the stick|Jumping|Starting a race|Running up a hill|Reach back, do not look, run first and then take it.
? What does this story teach us?|You can help your team by thinking well|Only fast people can win|It is better not to run|Captains must be tall|Ben was not the fastest, but his plan helped everybody.
? What did Kai whisper?|"We have lost already."|"You are our captain."|"Run faster, Ben!"|"Do not look!"|Ben heard it, and his ears turned hot.
? Why did Ben's team come second?|They never stopped, while other teams made mistakes|The other teams did not come|Ben became the fastest boy|They took a shorter way|One team dropped the stick, and another one stopped to look for it.
# A House on Its Back
A hermit crab has a problem. The front of its body is hard, but its back is soft, and a hungry fish would love to bite it. So the crab looks for an empty shell and moves in.
But the crab grows, and the shell does not. One day the house is too tight. Then the crab has to move out quickly and find a larger one. It checks the new shell carefully with its claws. Is there a hole? Is somebody at home?
Sometimes many hermit crabs meet on a beach. They stand in a line, from the biggest to the smallest. When the biggest crab moves into a new shell, the second one takes its old house, the third one takes the next, and so on. In a few seconds everybody has a better home.
Sadly, some crabs now use bottle caps, because people take the pretty shells away. So when you find a lovely shell on the beach, enjoy it, take a photograph, and leave it there. Somebody may need a house.
? Which part of a hermit crab is soft?|Its back|Its claws|Its front|Its eyes|That is why it needs a shell.
? When does a hermit crab need a new shell?|When it has grown|When it rains|Every day|When it is hungry|The crab grows, but the shell does not.
? Why do the crabs stand in a line?|To change shells one after another|To wait for food|To race each other|To hide from the sun|Each one takes the old house of the bigger one before it.
? Why do some crabs use bottle caps?|There are not enough shells|Caps are prettier|Caps are softer|They like plastic|People take the shells away from the beach.
? What does the writer want you to do?|Leave the shells on the beach|Bring crabs home|Collect bottle caps for the crabs|Paint the shells|A shell can be a home for a crab.
? What does the crab check before it moves in?|If the shell has a hole or somebody inside|If the shell is pink|If the shell is heavy|If other crabs like it|It asks: Is there a hole? Is somebody at home?
? Which crab in the line moves first?|The biggest one|The smallest one|The fastest one|The youngest one|The biggest crab takes the new shell, and then the second one takes its old house.
# The Secret of Bubble Gum
In 1928 a young man called Walter Diemer worked for a company that made chewing gum. He was not a scientist. His job was to count the company's money. But he liked to try out recipes in his free time.
Many people had tried to make gum for blowing bubbles, but it was too sticky. When a bubble popped, it stuck to your face like glue. Walter mixed and mixed for months. One day, by accident, he found a mixture that stretched well and came off the skin easily.
It looked grey, and that was not pretty at all. The only food colour he could find was pink, so he used it. That is why most bubble gum is still pink today.
Walter carried a hundred pieces to a small shop to see what would happen. They were all sold on the same day. Later he taught the sellers how to blow bubbles, so that they could show it to the customers. He never became very rich from his idea. But he said that he had made children happy all over the world.
? What was Walter's real job?|He counted money|He was a scientist|He sold shoes|He was a teacher|He tried out recipes only in his free time.
? What was wrong with the older bubble gum?|It was too sticky|It was too sweet|It was pink|It was too hard to chew|It stuck to your face like glue.
? Why did Walter make the gum pink?|It was the only colour that he had|It was his favourite colour|Children asked for it|Pink gum tastes better|There was no other food colour, so he used pink.
? How do we know that people liked the new gum?|All the pieces were sold in one day|They wrote him letters|He became the king|They painted their houses pink|He took a hundred pieces to a shop, and they were gone at once.
? What made Walter proud?|He had made children happy|He was very rich|He could blow the biggest bubble|He worked at night|He said so himself at the end of the story.
? How did Walter find the right mixture?|By accident, after months of trying|He read it in a book|A customer told him|He bought it from a shop|He mixed for months, and one day he found it by accident.
? Why did he teach the sellers to blow bubbles?|So that they could show it to the customers|So that they would eat more gum|Because they were bored|Because the shop was too quiet|When people saw the bubbles, they wanted to try the gum, too.
# The Bench by the Pond
Old Mr Tan sat on the same bench every morning. He fed nobody, he read nothing, and he never spoke. The children on their way to school thought that he was grumpy.
One day Aisha's bicycle chain came off right beside the bench. She pulled and pulled, but it would not go back. Her hands turned black. Mr Tan stood up, turned the bicycle upside down and moved one pedal slowly. Click! The chain was on again.
"Thank you!" said Aisha. "How did you do that?" Mr Tan smiled. He had repaired bicycles for forty years. Then his shop had closed, and nobody had asked him anything since.
The next Saturday there was a sign on the bench, written in red pen: "Bicycle doctor. Ask Mr Tan." Aisha had painted it. By ten o'clock there were five children, five bicycles, and one very busy man.
He still sits there every morning. But now he brings a toolbox, and he talks a lot.
? What did the children think about Mr Tan at first?|He was grumpy|He was funny|He was a doctor|He was a teacher|He never spoke, so they did not know him.
? How did he repair the chain?|He turned the bicycle upside down and moved a pedal|He bought a new chain|He pulled as hard as he could|He called his friend|Then it clicked back into its place.
? Why was Mr Tan so quiet?|Nobody had asked him anything for a long time|He could not speak|He was angry with Aisha|He was asleep|His shop had closed, and he was lonely.
? What did Aisha do to help him?|She painted a sign|She bought him a shop|She gave him her bicycle|She fed him|The sign told everybody to ask Mr Tan.
? How has Mr Tan changed at the end?|He is busy and talks a lot|He has moved away|He is grumpier|He reads books on the bench|Now the children need him, and he is happy.
? What was Mr Tan's job before?|He repaired bicycles|He was a painter|He was a teacher|He sold birds|He had repaired bicycles for forty years, and then his shop closed.
? What does the story show us?|People may have skills that we do not see at first|Old people should stay at home|Benches are bad for the back|Bicycles always break near ponds|The children thought that he was grumpy, but he could help everybody.`);
  /* small visitors at the Science Centre ask these */
  W.sci = cut(`
Is a car a living thing? It moves!|No, it cannot grow or have babies|Yes, because it moves|Yes, because it makes a noise|Only when it is new|Living things grow, breathe, need food and water, and have young.
What do all living things need?|Air, food and water|Toys and books|Sunlight on their skin|A house|Without air, food and water a living thing dies.
Why do we say a mushroom is not a plant?|It cannot make its own food|It is too soft|It has no colour|It grows at night|Mushrooms are fungi. They take food from dead or living things.
Which animal is an insect?|An ant|A spider|A snail|An earthworm|An insect has six legs and three body parts. A spider has eight legs.
How is a mammal different from a bird?|A mammal has hair and feeds its young with milk|A mammal always lives in water|A mammal lays eggs in a nest|A mammal has feathers|Birds have feathers. Mammals have hair or fur.
Is a whale a fish?|No, it is a mammal|Yes, it swims|Yes, it has scales|No, it is a reptile|A whale breathes with lungs and feeds its baby with milk.
Which material lets the most light through?|Clear glass|Wood|Metal|Thick cardboard|We call it transparent. That is why windows are made of glass.
Why is a raincoat made of plastic and not of cotton?|Plastic is waterproof|Plastic is heavier|Cotton is too shiny|Plastic is magnetic|Cotton soaks up water, but plastic keeps it out.
Which of these can bend without breaking?|A rubber band|A glass cup|A clay plate|A piece of chalk|Rubber is flexible.
What comes out of the egg of a butterfly?|A caterpillar|A small butterfly|A pupa|A tadpole|The order is egg, caterpillar, pupa and adult butterfly.
What does a caterpillar do most of the day?|It eats|It flies|It lays eggs|It sleeps in water|It needs to grow before it becomes a pupa.
Which of these does a magnet pull?|A steel paper clip|A plastic spoon|A wooden ruler|A gold ring|Magnets attract things made of iron or steel.
What happens when two south poles come close?|They push each other away|They stick together|Nothing at all|They become warm|Poles that are the same repel each other.
Which part of a plant takes in water?|The roots|The flower|The fruit|The leaf tip|The roots also hold the plant in the soil.
What does the stem of a plant do?|It carries water to the leaves|It makes the seeds|It takes in water from the soil|It attracts bees|The stem also holds the leaves up to the light.
Where does a plant make its food?|In the leaves|In the roots|In the flowers|In the soil|Leaves use light, water and carbon dioxide from the air.
Why do some seeds have wings?|The wind can carry them away|They want to be birds|They fall faster|They taste better|Then the young plants grow far from the parent and have more room.
What is a baby frog called?|A tadpole|A pupa|A larva fish|A chick|It lives in water and breathes with gills at first.
How can you make a magnet from an iron nail?|Stroke it many times with a magnet in one direction|Heat it in a fire|Paint it red and blue|Put it in water|After many strokes the nail can pick up small pins.
Which group do bread mould and yeast belong to?|Fungi|Plants|Insects|Birds|They are tiny fungi, and yeast helps bread to rise.`);
  /* the riding pupils ask about English */
  W.gram = cut(`
Which is right: "She ___ to school every day"?|walks|walk|walking|are walking|One person: she walks.
Which is right: "They ___ football yesterday"?|played|play|plays|will play|Yesterday tells us that it is over: played.
Which is right: "I have ___ my homework"?|done|did|do|doing|After have we use done.
Which is right: "There ___ two cats on the wall"?|are|is|was|has|Two cats: there are.
Which is right: "This is ___ umbrella"?|an|a|two|some|Umbrella starts with a vowel sound, so we say an.
What is the plural of "child"?|children|childs|childrens|childes|Child is special: one child, two children.
What is the plural of "leaf"?|leaves|leafs|leafes|leave|Many words that end in f change to ves.
Which is right: "Tom is ___ than his brother"?|taller|tallest|more tall|tall|We compare two people: taller than.
Which is right: "This is the ___ cake of all"?|best|good|better|goodest|Good, better, best.
Which is right: "The book is ___ the table"?|on|at|between|into|It lies on top of it: on the table.
Which is right: "We go swimming ___ Sunday"?|on|in|at|by|We say on with days.
Which is right: "The film starts ___ six o'clock"?|at|on|in|of|We say at with a time.
Which is right: "He ran ___ he was late"?|because|but|or|although|Because gives the reason.
Which is right: "It was raining, ___ we stayed at home"?|so|because|but|if|So tells us the result.
Which is right: "Give the ball to ___"?|him|he|his|he's|After to we use him.
Which is right: "Lily and ___ are friends"?|I|me|my|mine|Take Lily away: I am a friend. So we say Lily and I.
Which is right: "The dog wagged ___ tail"?|its|it's|it|their|It's means it is. Its shows that the tail belongs to the dog.
Which is right: "How ___ water do you drink?"|much|many|more|any|We cannot count water, so we use much.
Which is right: "How ___ apples are in the bag?"|many|much|more|any|We can count apples, so we use many.
Which is right: "She sings ___"?|beautifully|beautiful|beauty|more beautiful|How does she sing? The word needs ly.
Which sentence is a question?|Where is my helmet?|Put on your helmet.|My helmet is red.|What a nice helmet!|It asks something and ends with a question mark.
Which is right: "I was reading when the phone ___"?|rang|rings|ring|ringing|Both are in the past: was reading, rang.
Which is right: "If it rains, we ___ stay inside"?|will|did|have|was|It is about the future, so we use will.
Which is right: "Neither of the boys ___ hungry"?|is|are|were|be|Neither means not one and not the other, so we use is.`);
  /* three questions about each library story (tales.js), in the same order */
  const Q = `
Why did Amir's clock run backwards?|One wheel had one tooth too many|A pigeon sat on it|The spring was broken|A thief had turned it
Who had built the clock?|Madam Lin's father|Amir's father|The fruit seller|A ghost
What did Madam Lin give Amir at the end?|A small brass key|A watch|A sandwich|A screwdriver
What was the island really?|A very old turtle|A ship|A cloud|A whale
How did Sofia find out the secret?|She stayed awake and looked through the telescope|Her father told her|She swam to the beach|She read it on a map
Why did Father not put the turtle on the map?|People would come and disturb her|He could not draw a turtle|He had lost his pen|The turtle was too small
What had fallen into the drain?|A puppy|A helmet|A child|A sausage
Why was Wen the right person to help?|She was small enough to fit|She was the strongest|She had a long rope|She knew the puppy's name
What did her uncle say was most important?|To stay calm|To be tall|To be very strong|To run fast
What did Mr Bello do at night while he worked?|He talked to the dough|He sang to a parrot|He counted money|He slept
How did he know what people needed?|He listened to them and watched them|He asked a machine|They wrote him letters|Tara told him
What was the real secret of the bread?|He thought of somebody while he made it|A special flour|A secret helper|A very hot oven
Why did Otto write a letter?|He and the girl were both lonely|He wanted to sell a teapot|He had lost his boot|A whale asked him to
How did the bottle get back up?|A whale carried it|Otto threw it|It floated by itself|A diver took it
What did Otto draw for Maya?|Himself, waving all eight arms|A ship with a spoon|A big question mark|His teapot
What word did Hana see on the leaf?|No|Help|Stop|Tree
Why did she take a list to the officer?|To show who lives in the tree|To sell the leaves|To ask for a new desk|To count the cars
What happened to the road in the end?|It was built around the tree|It was never built|It went through a tunnel|It became a park
What was wrong with Kofi's shoes?|Both were left shoes|They were too big|They had no laces|They were wet
What did Kofi do about his drifting?|He started further to the right|He took off his shoes|He asked for another goalkeeper|He ran faster
How did Kofi feel about the song in the end?|He laughed and waved|He cried|He left the field|He was angry
What were the knight and the ladies arguing about?|Who was the most valuable|Who was the oldest guard|Who could sleep longest|Who broke the cup
Why was the clay cup special?|A mother had glued it together with love|It was made of gold|A king had carved it|It could sing
What did Leela decide about the things in the museum?|All of them are valuable|Only the lion is valuable|None of them is real|They must go home`;
  const q3 = cut(Q); W.tale = i => q3.slice(i * 3, i * 3 + 3);
})(window.JM);
