/* Word Loom's word list — the vocabulary the loom accepts: common English words of three to
 * six letters. index.html loads this file before game.js, which checks every trace against it. */

const WORDS = `
ace act add aft age ago aid ail aim air ale all amp and ant any ape apt arc are ark arm art ash ask ate awe axe
bad bag ban bar bat bay bed bee beg bet bid big bin bit bob bog boo bow box boy bud bug bun bus but buy
cab cad cam can cap car cat cob cod cog con coo cop cot cow cub cue cup cur cut
dab dad dam day den dew did die dig dim din dip doe dog don dot dry dub due dug duo dye
ear eat ebb eel egg ego elf elk elm end era err eve eye
fad fan far fat fax fed fee few fib fig fin fir fit fix flu fly fog for fox fry fun fur
gab gag gal gap gas gel gem get gig gin got gum gun gut guy gym
had hag ham has hat hay hem hen her hid him hip his hit hob hoe hog hop hot how hub hue hug hum hut
ice icy imp ink inn its ivy jab jag jam jar jaw jet jib jig job jog jot joy jug jut
keg key kid kin kit lab lad lag lam lap law lax lay led leg let lid lie lip lit lob log lot low lug
mad man map mar mat maw may men met mid mix mob mod mop mow mud mug mum
nab nag nap nay net new nil nip nod nor not now nun nut
oak oar oat odd ode off oft oil old one opt orb ore our out owe owl own
pad pal pan par pat paw pay pea peg pen pep per pet pew pie pig pin pit ply pod pop pot pry pub pug pun put
quit rag rail rain ram ran rap rat raw ray red rib rid rig rim rip rob rod rot row rub rue rug rum run rut rye
sad sag sap sat saw say sea see set sew she shy sin sip sir sit six ski sky sly sob sod son sow soy spa spy sub sue sum sun sup
tab tad tag tan tap tar tax tea tee ten the thy tic tie tin tip toe ton too top tot tow toy try tub tug two
urn use van vat vet vex via vow wad wag wan war was wax way web wed wet who why wig win wit woe won woo wry
yak yam yap yaw yea yen yes yet you zag zap zen zig zip zoo
able acid aged also area army aunt away baby back bake bald ball band bank bare barn base bath beak beam bean bear beat been beer bell belt bend bent best bike bill bird bite blot blue boat body boil bold bolt bomb bond bone book boom boot born boss both bowl brew brow bulk bull burn bury bush busy
cafe cage cake calf call calm came camp cane cape card care cart case cash cast cave cell chat chef chin chip chop city clam clan clap claw clay clip club clue coal coat code coil coin cold colt comb come cook cool cope copy cord core cork corn cost cozy
dark dart dash data dawn dead deal dean dear debt deck deed deep deer desk dial dice diet dine dirt dish dive dock does doll dome done door dose dove down drag draw drew drip drop drum dual duck dumb dust duty
each earl earn ease east easy edge edit else emit epic even ever evil exam exit
face fact fade fail fair fall fame farm fast fate fear feat feed feel feet fell felt file fill film find fine fire firm fish fist five flag flat flea fled flee flew flip flow foam foil fold folk food fool foot ford fork form fort foul four fowl free fret frog from fuel full fund fury fuse
gait gala game gang gate gave gaze gear gene gift girl give glad glow glue goal goat goes gold golf gone good gore gown grab gram gray grew grid grim grin grip grit grow gulf gush gust
hair half hall halo hand hang hard hare harm harp haul have hawk haze head heal heap hear heat heel held helm help herb herd here hero hide high hike hill hint hire hold hole home hook hope horn host hour huge hulk hunt hurl hurt husk hymn
icon idea idle idol inch into iris iron item jade jail jazz jeep join joke jump junk jury just
keen keep kept kick kind king kiss kite knee knew knit knob knot know
lace lack lady laid lake lamb lame lamp land lane lark lash last late lava lawn lazy lead leaf leak lean leap left lend lens lent less liar lick life lift like limb lime limp line link lint lion list live load loaf loan lock loft lone long look loom loop lord lore lose loss lost loud love luck lump lung lure lush
made mail main make male mall mane many mark mask mass mast mate math meal mean meat meet meld melt memo menu mere mesh mild mile milk mill mind mine mint miss mist mode mold mole monk mood moon moor more moss most moth move much mule must mute
nail name navy near neat neck need nest news next nice nine node none noon norm nose note noun nova numb
oath obey odds okay omen once only onto open oral oven over
pace pack page paid pail pain pair pale palm pane park part pass past path pave peak pear peat peck peel peer pelt perk pest pier pile pill pine pink pipe plan play plot plow plug plum poem poet pole poll pond pony pool poor pope pore pork port pose post pour pray prey prim prom prop pull pulp pump punk pure push
race rack raft rage raid rail rake ramp rank rant rare rash rate rave read real ream reap reed reef reek reel rein rely rent rest rice rich ride rife rift ring rink ripe rise risk rite road roam roar robe rock rode role roll roof rook room root rope rose rosy rout rove rude ruin rule rung runt rush rust
sack safe sage sail sale salt same sand sane sang sank save says seal seam seat seed seek seem seen seep self sell semi send sent shed shin ship shoe shop shot show shun shut sick side sift sigh sign silk sill silo sing sink site size skew skin skip slab slam slap slat sled slew slid slim slip slit slot slow slug slum snag snap snip snob snow soap soar sock soda sofa soft soil sold sole solo some song soon soot sore sort soul soup sour span spar spat spec sped spin spit spot spun spur stab stag star stay stem step stew stir stop stow stub stud stun such suit sung sunk sure surf swam swan swap sway swig swim swum
tack tail take tale talk tall tame tank tape task taut teak teal team tear tell temp tend tent term test text than that thaw thee them then they thin this thus tide tidy tier tile till tilt time tint tiny tire toad toll tomb tone tool toot tore torn tort toss tour town tram trap tray tree trek trim trio trip trod true tuba tube tuck tuna tune turf turn tusk twin twig type
ugly undo unit unto upon urge used user vain vale vane vary vase vast veil vein vend vent verb very vest veto vial vice view vile vine visa void volt vote
wade wage wail wait wake walk wall wand wane want ward ware warm warn warp wart wary wash wasp wave wavy waxy weak wear weed week weep weft weld well welt went wept were west what when whim whip whom wick wide wife wild will wilt wind wine wing wink wipe wire wise wish wisp with wolf wood wool word wore work worm worn wove wrap wren writ
yank yard yarn yawn year yell yoga yore your zeal zero zest zinc zone zoom
`.trim().split(/\s+/);
