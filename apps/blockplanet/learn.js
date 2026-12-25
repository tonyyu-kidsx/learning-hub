'use strict';
/* New words with real science, for the things found in the game. word|item|meaning|science|clue (the clue never says the word). Written for this app, Primary 2 to 4 English. */
(function (J) {
  const rows = `
emerald|emerald|A green gemstone.|Emeralds are crystals of a mineral called beryl. Tiny amounts of a metal called chromium make them green.|It is a green gemstone that people find in rock.
diamond|diamond|A very hard, clear gemstone.|Diamonds are made of carbon. They form deep inside the Earth, where it is very hot and the pressure is huge. A diamond can scratch almost everything else.|It is a very hard gemstone made of carbon.
coal|coal|A black rock that burns.|Coal comes from plants that died millions of years ago. Mud covered them, and pressure and heat slowly turned them into rock.|It is a black rock that burns. It was made from very old plants.
iron|iron_ingot|A strong, grey metal.|People get iron by heating rock called iron ore. Iron can rust when it meets water and air. A magnet can pull it.|It is a strong grey metal. A magnet can pull it, and it can rust.
gold|gold_ingot|A shiny, yellow metal.|Gold is soft for a metal and never rusts. That is why very old gold coins still shine.|It is a shiny yellow metal that never rusts.
lapis|lapis|A deep blue stone.|Its full name is lapis lazuli. Long ago, artists crushed it into powder to make bright blue paint.|It is a deep blue stone. Artists once made blue paint from it.
flint|flint|A hard stone with sharp edges.|When flint hits steel, it can make a hot spark. People in the Stone Age made tools from it.|It is a sharp stone that helps to make a spark.
stone|stone|The hard material that makes mountains.|Rocks are made of minerals. Wind, rain and ice slowly break big rocks into small pieces. This is called weathering.|Mountains are made of this hard, grey material.
gravel|gravel|Many small, loose stones.|Rivers roll stones along and knock off their sharp corners. That makes the small, round stones we call gravel.|It is a pile of many small, loose stones.
sand|sand|Very tiny pieces of rock.|Most sand is a mineral called quartz. Waves, wind and rivers break rock down until only tiny grains are left.|You see this at the beach. It is made of tiny grains of rock.
glass|glass|A hard material you can see through.|Glass is made from very hot, melted sand. Light passes through it, so we say it is transparent.|You can see through it. It is made from melted sand.
obsidian|obsidian|Black, shiny glass from a volcano.|When lava cools very fast, crystals have no time to grow. It turns into smooth, dark glass.|It is black and shiny. It forms when lava cools very fast.
lava|lava_bucket|Hot, melted rock.|Rock melted under the ground is called magma. When it comes out of a volcano, we call it lava. It can be hotter than one thousand degrees Celsius.|It is melted rock that comes out of a volcano.
clay|clay_ball|Soft, sticky earth that you can shape.|Clay is made of extremely tiny grains, so it holds water well. Heat makes it hard forever. That is how we make pots and bricks.|It is soft and sticky earth. People shape it into pots.
brick|brick|A hard block used for building.|A brick is clay that was baked in a very hot oven. The heat changes it, and it can never turn back into soft clay.|People bake clay to make this. Then they build walls with it.
soil|dirt|The earth that plants grow in.|Soil is a mix of tiny rock pieces, dead plants, air and water. Earthworms help it by digging small tunnels.|Plants grow in this. Earthworms live in it.
wood|oak_log|The hard material from trees.|A tree grows a new ring of wood each year. Count the rings on a stump to find out how old the tree was.|It comes from trees. You can count the rings inside it.
charcoal|charcoal|A black fuel made from wood.|When wood gets very hot with almost no air, it does not burn away. It turns into charcoal, which is mostly carbon.|It is black, and it is made by heating wood with very little air.
leaf|oak_leaves|The flat, green part of a plant.|Leaves make food for the plant from sunlight, water and air. This is called photosynthesis. It also gives us oxygen.|This green part of a plant makes food from sunlight.
sapling|oak_sapling|A very young tree.|An oak tree starts as a small nut called an acorn. A big oak can live for hundreds of years.|It is a very young tree. Plant it and wait.
dandelion|dandelion|A yellow wild flower.|A dandelion turns into a white, fluffy ball. Each fluffy piece carries a seed, and the wind blows it far away.|It is a yellow flower. Later, the wind blows its fluffy seeds away.
poppy|poppy|A bright red wild flower.|Bees visit poppies to collect pollen. When they fly to the next flower, they help new seeds to grow. This is called pollination.|It is a bright red wild flower.
mushroom|brown_mushroom|A living thing that is not a plant.|A mushroom is a fungus. It has no green leaves, so it cannot make its own food. It feeds on dead plants. Never eat a wild one!|It looks like a small umbrella. It is not a plant or an animal.
cactus|cactus|A desert plant with sharp spines.|The thick stem of a cactus stores water. Its spines are really leaves that changed. They lose very little water.|This plant lives in the desert. It stores water and has sharp spines.
pumpkin|pumpkin|A big, round, orange fruit.|Scientists call a pumpkin a fruit, because it grows from a flower and has seeds inside.|It is big, round and orange, with many seeds inside.
wheat|wheat|A plant that gives us flour.|Wheat is a kind of grass. We grind its seeds into flour, and flour becomes bread and noodles.|Farmers grow this. We make flour and bread from it.
seed|seeds|The small thing a plant grows from.|A seed has a baby plant and some food inside. It needs water, air and the right warmth to wake up.|A new plant grows from this small thing.
sugar|sugar|A sweet food.|Sugar cane is a tall grass. Its leaves make sugar from sunlight and store it in the stem. Too much sugar is bad for your teeth.|It tastes sweet. It comes from a tall plant called cane.
paper|paper|Thin sheets to write on.|Paper is made of plant fibres, which are like tiny threads. We press them flat and dry them. Used paper can be recycled.|You write and draw on it. It is made from plant fibres.
bone|bone|A hard part inside your body.|Your bones hold you up and protect soft parts like your brain. An adult has about two hundred and six bones. Babies have more.|It is hard and white, and it is inside your body.
leather|leather|Strong material made from animal skin.|Fresh skin would go bad. People treat it so it stays strong and bends easily. Then they make shoes and belts.|Shoes and belts are often made of this strong material.
feather|feather|The light, soft covering of a bird.|Only birds have feathers today. Feathers keep them warm and dry, and help many of them to fly.|It is very light. Birds have many of them.
string|string|A long, thin cord.|Real spiders make silk. For its weight, spider silk can be stronger than steel.|It is long and thin. You can tie things with it.
wool|white_wool|The soft hair of a sheep.|Wool holds air between its hairs. Air does not carry heat well, so wool keeps us warm.|It is soft and warm. It comes from sheep.
egg|egg|An oval thing that a bird lays.|A real eggshell has thousands of tiny holes. They let air in so that a chick can breathe.|A bird lays this. It has a thin shell.
milk|milk_bucket|A white drink from cows.|Milk has calcium, which helps your bones and teeth grow strong. Animals that feed milk to their babies are called mammals.|It is a white drink that is good for your bones.
snow|snowball|Soft, white, frozen water from the sky.|Snow is made of tiny ice crystals. Most snow crystals have six sides, and they grow inside cold clouds.|It is white and cold, and it falls from the clouds.
ice|ice|Water that is frozen solid.|Water freezes at zero degrees Celsius. Ice is lighter than the same amount of water, so it floats.|It is frozen water. It floats.
water|water_bucket|The clear liquid we drink.|Water moves from the sea to the clouds and back as rain. This is called the water cycle.|All living things need this clear liquid.
torch|torch|A stick that burns to give light.|Fire needs three things: heat, fuel and oxygen. Take one away, and the fire goes out.|Carry this into a dark cave to give light.
furnace|furnace|A very hot oven for melting things.|Heating ore to get metal out is called smelting. Iron melts at about one thousand five hundred degrees Celsius.|It is a very hot oven that melts metal.
arrow|arrow|A thin stick with a sharp point.|A stretched bow stores energy. When you let go, that energy moves into the arrow and it flies.|You shoot this from a bow.
shield|shield|Something you hold to protect yourself.|A shield spreads a hard hit over a large area. That makes the hit weaker in each place.|Hold this in front of you to stay safe.
fertiliser|bone_meal|Something that feeds plants and soil.|Bone meal is ground bones. It has phosphorus, which helps roots and flowers to grow. Rotten plants can feed soil too.|Put this white powder on plants to help them grow.
fish|fish|An animal that lives in water.|Fish breathe with gills. Gills take oxygen out of the water. Their fins help them to steer.|It lives in water and breathes with gills.
apple|apple|A round fruit that grows on a tree.|About a quarter of an apple is air. That is why apples float in water!|It is a round fruit. It floats in water.
bread|bread|Baked food made from flour.|Yeast is a tiny living thing. It makes gas bubbles in the dough, so real bread becomes soft and full of holes.|We bake this food from flour.
book|book|Pages of writing held together.|About six hundred years ago, printing machines in Europe made books much cheaper, and many more people learned to read.|It has many pages, and you read it.
sandstone|sandstone|Rock made from sand.|Layers of sand press together for a very long time and turn into rock. Rock made from layers is called sedimentary rock.|It is a yellow rock made from many layers of sand.
bucket|bucket|An open container with a handle.|A liquid has no shape of its own. It takes the shape of its container.|You carry water in this.`.trim().split('\n').map(r => { const [word, key, mean, sci, clue] = r.split('|'); return { word, key, mean, sci, clue, id: J.K[key], say: `${word}. ${mean} ${sci}`, ask: `${clue} Which one is it?` }; });
  J.LEARN = rows.filter(r => r.id); J.LEARN.missing = rows.filter(r => !r.id).map(r => r.key); J.learnOf = {}; J.LEARN.forEach(r => { J.learnOf[r.id] = r; });
  J.LISTEN = ['Yes, well done!', 'Not that one. Listen again.', 'Great listening! You got all three.'];
})(window.JM);
