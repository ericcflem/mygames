#!/usr/bin/env python3
"""Build 7-word compound/phrase chains from a curated pair list.

Pairs are hand-picked common compounds and two-word phrases. The generator
does not invent new links. It only walks the graph, keeps at most one
successor per (word, first letter), and writes chains that do not reuse a word.
"""

from __future__ import annotations

import json
import random
from collections import defaultdict
from pathlib import Path

from wordfreq import zipf_frequency as zipf

MIN_ZIPF = 3.15
WORD_LEN = range(3, 11)
CHAIN_LEN = 7
SEED = 13

# Each line is "left right" meaning left+right is a compound or common phrase.
RAW = """
acid rain
action figure
air bag
air force
air mail
air port
alarm clock
all star
alley cat
alley way
alpha male
ambulance chaser
anchor man
animal cracker
animal farm
animal kingdom
ankle sock
ant hill
apple pie
apple sauce
arm chair
arm pit
army ant
art gallery
assembly line
atom bomb
baby boom
baby sitter
back bone
back door
back fire
back pack
back seat
back stage
back yard
bad apple
baked potato
baking soda
ball game
ball park
ball point
ball room
balloon animal
banana split
band aid
bank account
bank teller
bar code
bar stool
barn owl
barn yard
base ball
basket ball
bath mat
bath robe
bath room
bath tub
beach ball
beach house
bean bag
bean pole
bear hug
beauty queen
bed bug
bed pan
bed room
bed spread
bed time
bee hive
bee line
bell hop
best man
best seller
big bang
big shot
bike lane
bike path
bird bath
bird cage
bird house
birth day
birth mark
birth place
birthday cake
birthday party
black belt
black bird
black hole
black list
black mail
black market
black sheep
blank check
blanket statement
blind date
blind spot
block party
blood bank
blood hound
blood pressure
blood stream
blue berry
blue cheese
blue jay
blue print
board game
board walk
boat house
body guard
body shop
bomb shell
bone meal
book case
book club
book end
book keeper
book mark
book shelf
book store
book worm
boot camp
bottle cap
bottle neck
bottom line
bowling alley
bowling ball
box car
box office
boy friend
brain storm
brain wash
bread box
bread crumb
break down
break fast
breath mint
brick wall
bright side
broad band
broad cast
broom stick
brown sugar
bubble bath
bubble gum
bucket list
bug spray
bull dog
bull fight
bumper car
bunk bed
bus boy
bus stop
business card
butter fly
butter knife
button hole
cabin fever
cable car
cake walk
camp fire
camp ground
can opener
candle light
candle stick
candy bar
candy cane
cannon ball
car pool
car port
car seat
car wash
card board
card game
card table
cargo pants
carrot cake
case study
cash cow
cash flow
cash register
cat fish
cat nap
cat walk
catch phrase
cave man
ceiling fan
cell phone
center piece
chain letter
chain reaction
chain saw
chair lift
chair man
chalk board
charm bracelet
chat room
cheat sheet
check book
check list
check mate
check point
cheek bone
cheer leader
cheese burger
cheese cake
cheese cloth
cherry pie
chess board
chest nut
chicken coop
chicken feed
chicken pox
chicken soup
chicken wing
child care
chili pepper
chimney sweep
china doll
chip shot
chocolate bar
chocolate cake
chocolate chip
chocolate milk
chop stick
chorus line
church bell
cider mill
cigar box
cinnamon roll
city hall
civil war
clam chowder
class mate
class room
clay court
clean slate
climate change
clip art
clip board
clock tower
clock work
clothes line
clothes pin
cloud nine
clown fish
club house
club sandwich
coal mine
coast guard
coast line
coat hanger
coat rack
coat tail
cob web
cock pit
cocktail party
coffee bean
coffee break
coffee cake
coffee house
coffee pot
coffee shop
coffee table
cold cream
cold front
cold shoulder
cold turkey
cold war
collar bone
color wheel
comic book
comic strip
common sense
compact disc
computer chip
concert hall
contact lens
control panel
control tower
convenience store
conveyor belt
cook book
cookie jar
cookie sheet
copy cat
copy machine
coral reef
cork screw
corn bread
corn cob
corn dog
corn field
corn meal
corner kick
corner stone
cotton ball
cotton candy
couch potato
cough drop
count down
counter top
country club
country music
county fair
court house
court room
court yard
cover letter
cover story
cowboy boot
cowboy hat
crab apple
crab cake
cracker barrel
cracker jack
crash course
crawl space
cream cheese
cream puff
credit card
credit union
crew cut
crime scene
crime wave
crop circle
crop top
cross bow
cross fire
cross road
cross walk
cross word
crow bar
cruise ship
cry baby
crystal ball
cue ball
cue card
culture shock
cup cake
curtain call
curtain rod
curve ball
cutting board
dairy farm
dance floor
dance hall
dark horse
dash board
data base
date book
day break
day dream
day light
dead end
dead line
deck chair
deep freeze
desk top
dessert tray
dial tone
dinner party
dinner plate
dirt bike
dish pan
dish towel
dish washer
dog house
dog wood
doll house
door bell
door knob
door man
door mat
door step
door way
double play
down pour
down town
draft horse
drain pipe
dream land
dress code
dress shirt
drive way
drop kick
drug store
drum stick
duck pond
dump truck
dust pan
ear drum
ear mark
ear phone
ear ring
earth quake
earth worm
easter egg
easy chair
egg nog
egg plant
egg roll
egg shell
elbow room
end zone
engine room
escape hatch
even keel
eye ball
eye brow
eye lash
eye lid
eye shadow
eye sore
eye tooth
face book
face lift
fair way
fairy tale
fall out
fan club
fan fare
farm house
farm land
farm yard
fast ball
fast food
fat cat
father land
fence post
ferry boat
field goal
field mouse
fig leaf
fight club
file cabinet
film star
finger nail
finger print
finger tip
fire alarm
fire arm
fire cracker
fire engine
fire escape
fire fighter
fire fly
fire house
fire man
fire place
fire truck
fire wood
fire work
first aid
first class
fish bowl
fish cake
fish hook
fish net
fish tank
flag pole
flag ship
flash back
flash card
flash light
flat tire
flood light
floor board
flower bed
flower pot
fly ball
fly paper
fly swatter
fog horn
folk song
food chain
food court
foot ball
foot hill
foot note
foot path
foot print
foot rest
foot step
fore cast
fore head
forest fire
fork lift
foul ball
fox hole
frame work
free throw
free way
french fry
fresh water
front door
front line
front porch
frost bite
fruit cake
fruit fly
frying pan
full moon
fun house
funny bone
funny paper
game bird
game plan
game show
garage sale
garbage can
garden party
gas station
gate house
gear box
ghost town
gift card
gift wrap
ginger bread
girl friend
glass house
goal post
goal tender
goat cheese
gold fish
gold mine
gold rush
golf ball
golf cart
golf club
goose bump
grand stand
grape fruit
grape vine
grass hopper
grass land
grave yard
gravy boat
gravy train
green bean
green house
green light
grill pan
ground hog
ground work
guard dog
guard rail
guest house
guide dog
guitar pick
gum ball
gun fire
gun powder
hair brush
hair cut
hair dryer
hair net
hair pin
hair spray
half time
ham bone
ham sandwich
hand bag
hand ball
hand book
hand cuff
hand gun
hand rail
hand shake
hand stand
hang man
happy hour
hard drive
hard hat
hat box
hat rack
hay bale
hay stack
head ache
head band
head board
head light
head line
head master
head phone
head rest
head stone
head waiter
health club
heart beat
heart burn
heart land
heat wave
hedge hog
help desk
high chair
high school
high way
hill side
hill top
hip hop
hobby horse
home base
home land
home plate
home run
home sick
home town
home work
honey bee
honey comb
honey moon
hood ornament
hook shot
horn pipe
horse back
horse fly
horse race
horse shoe
hot cake
hot dog
hot plate
hot sauce
hot spot
hot tub
hour glass
house boat
house coat
house fly
house guest
house hold
house keeper
house party
house plant
house warming
house wife
hula hoop
ice berg
ice box
ice cap
ice cream
ice cube
ice pick
ice rink
ice skate
ink well
ironing board
jack hammer
jack knife
jack pot
jam session
jaw bone
jelly bean
jelly fish
jigsaw puzzle
joy ride
joy stick
juice box
jump rope
jump shot
junk food
junk mail
junk yard
jury box
keep sake
key board
key hole
key ring
key stone
kick off
kidney bean
king pin
kitchen sink
kite string
knee cap
knife edge
knock out
labor union
ladder rung
lady bug
lake house
lamp post
lamp shade
land lady
land lord
land mark
land mine
land scape
lap dog
lap top
lard ass
laser beam
last name
laundry room
lawn chair
lawn mower
law suit
lead pipe
leaf blower
leap frog
leap year
lemon drop
lemon pie
letter box
letter head
life boat
life guard
life jacket
life line
life raft
life time
light bulb
light house
light year
lime light
line drive
line up
lion tamer
lip stick
litter box
little league
live wire
living room
lobster pot
lock smith
log cabin
log jam
look out
loop hole
loud speaker
love bird
love seat
low land
lunch box
lunch room
machine gun
magazine rack
mail bag
mail box
mail man
main land
main stream
major league
make up
man hole
man hunt
map quest
marble cake
marching band
market place
mashed potato
masking tape
master piece
match box
match point
meal time
meat ball
meat loaf
media circus
melon ball
memory lane
merry go
message board
metal work
middle class
middle school
milk man
milk shake
mill stone
mind reader
mint julep
mixer tap
mobile home
model train
mole hill
money bag
monkey bar
monkey wrench
moon beam
moon light
mop bucket
motor boat
motor cycle
mountain bike
mountain lion
mouse pad
mouse trap
mouth wash
movie star
movie theater
mud pie
mud slide
mule deer
muscle car
music box
music hall
mustard seed
nail file
nail polish
name tag
navy bean
navy seal
neck lace
neck tie
needle point
nest egg
news flash
news paper
news stand
night club
night gown
night light
night mare
night owl
night stand
noise maker
nose bleed
nose dive
note book
note pad
number two
nurse maid
nut case
nut house
nut shell
oak tree
oat meal
ocean liner
odd ball
office space
oil field
oil well
olive oil
onion ring
open house
opera house
orange juice
ore boat
organ pipe
out field
out house
out law
out line
out look
out side
oven mitt
owl pellet
ox cart
oyster bed
oyster cracker
pack mule
pack rat
paddle boat
paddle wheel
page boy
pain killer
paint brush
paint job
palm tree
pan cake
pan handle
paper boy
paper clip
paper cut
paper trail
paper work
parking lot
parking meter
party animal
party line
party pooper
pass port
pass word
pasta salad
pastry chef
patch work
path way
paving stone
pawn shop
pay check
pay day
pay phone
pay roll
pea coat
pea pod
peace pipe
peach pie
peanut butter
pearl onion
pen pal
pen knife
pencil case
pepper mill
pepper mint
pepper shaker
pet shop
phone book
phone booth
phone call
photo album
piano bench
pickle jar
picture frame
pie chart
pie crust
piece work
pig pen
pig sty
pig tail
pile driver
pin ball
pin cushion
pin point
pin wheel
pine cone
pine needle
pine tar
pipe dream
pipe line
pit bull
pit stop
pizza pie
place mat
plane crash
plant food
plastic wrap
plate glass
play ground
play house
play mate
play off
play pen
play thing
plow horse
pocket book
pocket knife
poison ivy
pole vault
police car
police dog
police man
pony tail
pool hall
pool table
pop corn
pop gun
pop star
pop tart
porch swing
pork barrel
pork chop
post card
post man
post office
pot hole
pot luck
pot pie
pot roast
potato chip
potato salad
pound cake
power line
power plant
power trip
press box
press conference
pressure cooker
price tag
prime rib
print shop
prize fight
prize money
proof reader
psych ward
public house
puff pastry
pull toy
pulse rate
pump house
punch bowl
punch line
puppy dog
push cart
puzzle box
quarter back
queen bee
quest ion
quick sand
race car
race horse
race track
radio show
radio star
raft wood
rail road
rain bow
rain coat
rain drop
rain fall
rain forest
rain storm
raised bed
rally car
ranch house
range rover
rat hole
rat pack
rattle snake
raw deal
real estate
rear view
red carpet
red coat
red neck
red tape
red wood
reef knot
rest room
rest stop
rib cage
rice cake
rice pudding
ridge pole
ring leader
ring tone
river bank
river bed
river boat
road block
road house
road kill
road map
road rage
road side
roast beef
rock band
rock star
roll call
roller coaster
roller skate
roof top
room mate
root beer
root canal
rope ladder
rose bud
rose garden
rough house
round house
row boat
row house
rubber band
rubber stamp
rug rat
rum cake
run way
rush hour
saddle bag
safe house
safety pin
sail boat
sail fish
salad bar
salad bowl
sales man
salt mine
salt shaker
sand bag
sand bar
sand box
sand castle
sand paper
sand storm
sauce pan
sausage roll
scare crow
school bus
school house
school yard
science fair
score board
score card
scotch tape
scout master
scrap book
scrap heap
screen door
screen play
screw driver
sea food
sea gull
sea horse
sea shell
sea shore
sea side
sea weed
search party
seat belt
second hand
seed pod
self help
service dog
sewing machine
shadow box
shame face
sheet cake
sheet music
shelf life
shell fish
ship wreck
ship yard
shirt tail
shoe box
shoe horn
shoe lace
shoe string
shop keeper
shopping cart
short cake
short cut
shot gun
shot put
shoulder blade
show case
show girl
show room
shower cap
shrimp boat
side bar
side kick
side line
side show
side walk
side ways
sign post
silk worm
silver ware
sink hole
skate board
ski lift
ski pole
skin care
sky light
sky line
sky scraper
slap shot
slave labor
sleep over
sleep walk
sleigh bell
slice pie
slip knot
sloop sail
slow poke
slush fund
smoke house
smoke screen
snack bar
snack food
snake bite
snow ball
snow bank
snow bound
snow drift
snow fall
snow flake
snow man
snow mobile
snow pea
snow plow
snow shoe
snow storm
soap box
soap dish
soap opera
soccer ball
soda pop
sofa bed
soft ball
soft drink
solar panel
solar system
song bird
soul food
soul mate
sound track
soup bone
soup kitchen
space ship
space station
spam filter
spark plug
speed bump
speed limit
spice rack
spider web
spike heel
spin doctor
spine board
splash down
split pea
sponge cake
spool thread
spoon bill
sport coat
sports car
spot light
spring board
spring time
spy glass
square dance
stable boy
stage coach
stage hand
stair case
stair well
stamp pad
star fish
star light
star ship
state fair
station wagon
steam boat
steam engine
steam ship
steel mill
steel wool
step child
step ladder
step stool
stick figure
stock car
stock market
stone wall
stop light
stop sign
stop watch
store front
storm cloud
storm drain
storm window
story book
story line
stove pipe
straw hat
straw man
street car
street light
stretch mark
string bean
string cheese
strip mall
stroke play
stunt man
sugar cane
sugar coat
sugar cube
summer camp
summer school
summer time
sun beam
sun burn
sun dial
sun down
sun dress
sun flower
sun glasses
sun light
sun rise
sun roof
sun set
sun shine
super hero
super market
super star
surf board
swamp land
swan dive
sweat band
sweat pants
sweat shirt
sweet heart
sweet pea
sweet potato
swim suit
swimming pool
swiss cheese
sword fish
table cloth
table tennis
table top
tail gate
tail light
tail pipe
tail spin
take off
tale bearer
talk show
tank top
tap dance
tap water
tape deck
tape measure
target practice
tax break
taxi cab
tea bag
tea cup
tea house
tea kettle
tea party
tea pot
tea spoon
team mate
tear drop
tear gas
teddy bear
teen ager
tennis ball
tennis court
tennis shoe
tent pole
term paper
test tube
thank you
theater house
theme park
thermometer stand
think tank
third base
thought bubble
thread count
thunder storm
ticket stub
tide pool
tie clip
tie dye
tiger lily
time bomb
time card
time line
time out
time piece
time table
tin can
tin foil
tip toe
tire iron
toast master
toe nail
toilet paper
toll booth
tomato sauce
tone deaf
tongue twister
tool box
tool shed
tooth ache
tooth brush
tooth paste
tooth pick
top coat
top hat
top soil
torch light
toss up
touch down
tour bus
towel rack
town hall
town house
toy box
toy store
track meet
track record
trade mark
trade school
traffic jam
traffic light
trail mix
train station
train wreck
trap door
trash can
trash talk
travel agent
tray table
tree house
tree line
tree top
trench coat
trial run
trick shot
trolley car
trophy case
truck stop
trumpet vine
tube sock
tug boat
tuna fish
tune up
tunnel vision
turkey shoot
turn pike
turn table
turtle neck
twin bed
twist tie
two step
umbrella stand
under dog
under ground
under line
under pass
under shirt
under side
under wear
union jack
unit price
up draft
up keep
up land
up roar
up side
up stairs
up start
up stream
up town
vacuum cleaner
valley girl
van pool
vapor trail
vending machine
video game
video tape
vine yard
violin case
visa card
voice mail
volley ball
vote count
wad ding
wagon train
wagon wheel
waist band
waist line
wait list
waiting room
wake up
walk way
wall flower
wall paper
war cry
war fare
war path
war ship
warm up
washing machine
waste basket
waste land
watch dog
watch man
watch tower
water bed
water bottle
water color
water fall
water fountain
water front
water hole
water lily
water line
water mark
water melon
water park
water proof
water ski
water tower
wave length
wax paper
way side
weather man
weather vane
web site
wedding cake
wedding ring
weed killer
week day
week end
weight lift
well being
wet land
wet suit
whale shark
wheat germ
wheel barrow
wheel chair
wheel house
whip lash
whirl pool
whirl wind
white board
white house
white wash
whole wheat
wicket keeper
wide receiver
wild card
wild cat
wild fire
wild flower
wild goose
will power
wind break
wind chime
wind mill
wind pipe
wind shield
wind storm
window pane
window sill
wine glass
wine press
wing man
wing nut
wing span
winter time
wire tap
wish bone
wish list
witch craft
wolf pack
wood chop
wood chuck
wood land
wood pecker
wood pile
wood shed
wood work
wool coat
word game
word play
work bench
work book
work day
work force
work horse
work load
work out
work place
work shop
world view
worm hole
worry wart
wrap up
wrecking ball
wrist band
wrist watch
wrong way
yard sale
yard stick
year book
yellow jacket
yoga mat
young blood
zebra fish
zip code
zip line
zoo keeper
auto body
auto shop
baby food
baby talk
cast iron
cow bell
cow boy
desk lamp
dragon boat
family room
family tree
fox hunt
frog man
gang plank
garage door
gas tank
gate way
ghost story
glass ware
green thumb
guide book
half moon
home page
honey pot
iron fist
jail bird
jail house
jelly roll
jet lag
jet ski
jet stream
king crab
land slide
law book
lemon tree
lock down
log book
main street
master mind
match book
mind game
mother land
mountain goat
mud bath
oil paint
park way
pass key
pen name
pie pan
pig skin
pin head
pop quiz
power house
rock salt
rose bush
salt water
sand trap
sky dive
soft ware
sound wave
speed boat
steam room
stone age
story time
street lamp
town square
trade wind
tree trunk
trip wire
wave pool
wind fall
yard work
"""

DENY = {
    "ass", "lard", "sex", "nude", "damn", "hell", "crap", "shit", "fuck",
    "kill", "murder", "rape", "slut", "penis", "porn",
    "ion", "merry", "ding", "jerk", "beater",
}

# Extra proper-noun / brand / not-a-phrase cuts.
DENY_PAIRS = {
    ("mixer", "tap"),
    ("dog", "wood"),
    ("horn", "pipe"),
    ("bed", "pan"),
    ("show", "girl"),
    ("cover", "girl"),
    ("face", "book"),
    ("white", "house"),
    ("range", "rover"),
    ("map", "quest"),
    ("union", "jack"),
    ("navy", "seal"),
    ("quest", "ion"),
    ("merry", "go"),
    ("thank", "you"),
    ("wad", "ding"),
    ("lard", "ass"),
    ("young", "blood"),
    ("major", "league"),
    ("little", "league"),
    ("third", "base"),
    ("media", "circus"),
    ("psych", "ward"),
    ("break", "fast"),
    ("raft", "wood"),
    ("cracker", "jack"),
    ("wife", "beater"),
    ("circle", "jerk"),
    ("hand", "job"),
    ("fore", "skin"),
    ("free", "base"),
    ("hit", "man"),
    ("drug", "lord"),
    ("night", "walker"),
    ("death", "wish"),
    ("death", "trap"),
    ("body", "bag"),
    ("shop", "lift"),
    ("light", "water"),
    ("time", "work"),
    ("work", "people"),
    ("house", "keep"),
    ("house", "front"),
    ("fire", "stop"),
    ("book", "rest"),
    ("light", "face"),
    ("house", "dog"),
    ("even", "out"),
    ("put", "down"),
    ("out", "put"),
    ("work", "folk"),
    ("house", "line"),
    ("plan", "book"),
    ("free", "stand"),
    ("light", "fast"),
    ("snow", "plant"),
    ("power", "point"),
    ("house", "room"),
    ("house", "father"),
    ("even", "score"),
    ("house", "organ"),
    ("fire", "well"),
    ("land", "estate"),
    ("duck", "tape"),
    ("head", "cover"),
    ("head", "voice"),
    ("house", "snake"),
    ("doctor", "note"),
    ("slave", "labor"),
    ("car", "court"),
    ("lid", "lock"),
    ("cap", "size"),
    ("water", "jump"),
    ("fire", "room"),
    ("time", "study"),
    ("fish", "meal"),
    ("cloth", "cap"),
    ("head", "gate"),
    ("bike", "cycle"),
    ("bone", "meal"),
    ("fly", "past"),
    ("house", "raising"),
    ("water", "ice"),
    ("sun", "cream"),
    ("red", "neck"),
    ("number", "two"),
    ("water", "gas"),
    ("sea", "king"),
    ("coal", "face"),
    ("nut", "house"),
}


def clean_word(w: str) -> str:
    return w.strip().lower()


def ok_word(w: str) -> bool:
    if w in DENY:
        return False
    if not w.isalpha() or not w.isascii():
        return False
    if len(w) not in WORD_LEN:
        return False
    if zipf(w, "en") < MIN_ZIPF:
        return False
    return True


def load_pair_lines(text: str, seen: set[tuple[str, str]], out: list[tuple[str, str]]) -> None:
    for line in text.splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        parts = line.split()
        if len(parts) != 2:
            continue
        a, b = clean_word(parts[0]), clean_word(parts[1])
        if (a, b) in DENY_PAIRS:
            continue
        if a == b:
            continue
        if not ok_word(a) or not ok_word(b):
            continue
        if (a, b) in seen:
            continue
        seen.add((a, b))
        out.append((a, b))


def load_pairs() -> list[tuple[str, str]]:
    out: list[tuple[str, str]] = []
    seen: set[tuple[str, str]] = set()
    load_pair_lines(RAW, seen, out)
    extra = Path("/workspace/scripts/wordchain_extra.txt")
    if extra.exists():
        load_pair_lines(extra.read_text(), seen, out)
    return out


FORCE = [
    ["wagon", "wheel", "house", "party", "animal", "cracker", "barrel"],
]

SEED_WORDS = {
    w.strip().lower()
    for w in Path("/workspace/attachments/seed_words.txt").read_text().splitlines()
    if w.strip()
}



def forced_ok(chain: list[str], graph: dict[str, dict[str, str]]) -> bool:
    if len(chain) != CHAIN_LEN or len(set(chain)) != len(chain):
        return False
    for a, b in zip(chain, chain[1:]):
        if graph.get(a, {}).get(b[0]) != b:
            return False
    return True


def collapse_unique(pairs: list[tuple[str, str]]) -> dict[str, dict[str, str]]:
    """At most one successor per (word, first letter). Prefer the more common right word."""
    prefer = {(a, b[0], b) for ch in FORCE for a, b in zip(ch, ch[1:])}
    cand: dict[tuple[str, str], list[str]] = defaultdict(list)
    for a, b in pairs:
        cand[(a, b[0])].append(b)
    graph: dict[str, dict[str, str]] = defaultdict(dict)
    for (a, letter), rights in cand.items():
        forced = [w for w in rights if (a, letter, w) in prefer]
        if forced:
            graph[a][letter] = forced[0]
            continue
        rights = sorted(set(rights), key=lambda w: (-zipf(w, "en"), len(w), w))
        graph[a][letter] = rights[0]
    return graph


def find_chains(graph: dict[str, dict[str, str]], length: int, limit: int) -> list[list[str]]:
    rng = random.Random(SEED)
    starts = list(graph)
    rng.shuffle(starts)
    starts.sort(key=lambda w: (0 if w in SEED_WORDS else 1, rng.random()))
    found: list[list[str]] = []
    used_paths = set()
    per_start = 25

    def dfs(path: list[str], quota_end: int) -> None:
        if len(found) >= quota_end or len(found) >= limit:
            return
        if len(path) == length:
            key = tuple(path)
            if key not in used_paths:
                used_paths.add(key)
                found.append(path[:])
            return
        cur = path[-1]
        nxts = list(graph.get(cur, {}).values())
        rng.shuffle(nxts)
        for nxt in nxts:
            if nxt in path:
                continue
            path.append(nxt)
            dfs(path, quota_end)
            path.pop()
            if len(found) >= quota_end or len(found) >= limit:
                return

    for start in starts:
        dfs([start], len(found) + per_start)
        if len(found) >= limit:
            break
    return found


def score(chain: list[str], graph: dict[str, dict[str, str]]) -> float:
    z = sum(zipf(w, "en") for w in chain) / len(chain)
    letters = [w[0] for w in chain]
    variety = len(set(letters)) / len(letters)
    branch = sum(len(graph.get(w, {})) for w in chain[:-1]) / (len(chain) - 1)
    seed = 0.35 if chain[0] in SEED_WORDS else 0.0
    return z + 1.4 * variety + 0.08 * branch + seed


def load_existing() -> list[list[str]]:
    path = Path("/workspace/scripts/wordchain_core.json")
    if not path.exists():
        return []
    data = json.loads(path.read_text())
    out = []
    for p in data:
        words = [str(w).lower() for w in p.get("words", [])]
        if len(words) == CHAIN_LEN and len(set(words)) == CHAIN_LEN:
            out.append(words)
    return out


def diverse(chains: list[list[str]], keep: int, prior: list[list[str]]) -> list[list[str]]:
    """Keep prior chains in order, then add new ones that aren't near-duplicates."""
    picked = [ch[:] for ch in prior]
    prior_paths = {tuple(ch) for ch in picked}
    prior_edges = {e for ch in picked for e in zip(ch, ch[1:])}
    edge_use: dict[tuple[str, str], int] = defaultdict(int)
    ranked = sorted(chains, key=lambda c: -score(c, GRAPH))
    for ch in ranked:
        if tuple(ch) in prior_paths:
            continue
        edges = list(zip(ch, ch[1:]))
        shared = sum(1 for e in edges if e in prior_edges)
        if shared >= 4:
            continue
        penalty = sum(edge_use[e] for e in edges)
        if penalty >= 4:
            continue
        picked.append(ch)
        prior_paths.add(tuple(ch))
        for e in edges:
            edge_use[e] += 1
        if len(picked) >= keep:
            break
    return picked


def main() -> None:
    pairs = load_pairs()
    global GRAPH
    GRAPH = collapse_unique(pairs)
    n_edge = sum(len(v) for v in GRAPH.values())
    both = {w for w in GRAPH if any(w in dests.values() for dests in GRAPH.values())}
    print(f"pairs kept: {len(pairs)}")
    print(f"unique (word, letter) edges: {n_edge}")
    print(f"words that can sit in the middle: {len(both)}")

    raw_chains = find_chains(GRAPH, CHAIN_LEN, limit=12000)
    print(f"raw 7-word paths: {len(raw_chains)}")
    existing = load_existing()
    print(f"existing published: {len(existing)}")
    picked = diverse(raw_chains, keep=160, prior=existing)
    for ch in reversed(FORCE):
        if ch in picked:
            picked.remove(ch)
            picked.insert(0, ch)
        elif forced_ok(ch, GRAPH):
            picked.insert(0, ch)
    print(f"published: {len(picked)} (new {max(0, len(picked) - len(existing))})")

    puzzles = [{"id": i + 1, "words": ch} for i, ch in enumerate(picked)]
    preview = Path("/workspace/scripts/wordchain_preview.json")
    preview.write_text(json.dumps(puzzles, indent=2) + "\n")
    ts = Path("/workspace/src/game/wordchain-data.ts")
    body = json.dumps(puzzles, indent=2)
    ts.write_text(
        "export type ChainPuzzle = { id: number; words: string[] };\n"
        f"export const CHAIN_COUNT = {len(puzzles)};\n"
        f"export const CHAIN_PUZZLES: ChainPuzzle[] = {body};\n"
    )
    print(f"wrote {preview}")
    print(f"wrote {ts}")
    print("\n=== kept first 8 ===")
    for p in puzzles[:8]:
        print(f"{p['id']:3}  " + " → ".join(p["words"]))
    print("\n=== new ===")
    for p in puzzles[len(existing):]:
        print(f"{p['id']:3}  " + " → ".join(p["words"]))


if __name__ == "__main__":
    main()
