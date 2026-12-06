import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import AboutOnward from "./AboutOnward.jsx";

gsap.registerPlugin(ScrollTrigger);

const REDUCED =
  typeof window !== "undefined" &&
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const IMG = (album, id, w) =>
  `https://imagedelivery.net/_XdB7bWYK-JWmUTR66I7hQ/${album}/${id}/w=${w},q=85,f=auto,fit=scale-down`;

const HERO_PHOTO = IMG("about", "profile-photo", 1100);

const SEE_FIG = {
  src: IMG("about", "overlooking-mountain", 1000),
  ratio: "3 / 4",
  alt: "Studio 47 sitting on a rock beside a dog, looking out over a snowy valley in Svalbard",
  caption: `The valley kept going past anything I could hold, with Jill's dog Kampi steady on the rock beside me. I don't cry at views. I did at this one.`,
  meta: `78°11'35.2"N, 15°35'20.0"E · Outside Longyearbyen, Svalbard`
};

const BLOCKS = [
  {
    key: "see",
    side: "left",
    index: "01",
    title: "How I see",
    fig: SEE_FIG,
    body: [
      { text: "We remember our own lives more vividly than we give ourselves credit for. I shoot for that version of the memory: punchy, a little nostalgic, closer to how the day felt than how it merely looked. The influences are old photographs and modern art, minimalism with an avant-garde streak. The work is strong on purpose." }
    ]
  },
  {
    key: "build",
    side: "right",
    index: "02",
    title: "Written and Directed",
    fig: {
      src: IMG("about", "profile-photo", 900),
      ratio: "4 / 5",
      alt: "Portrait of Studio 47"
    },
    body: [
      { text: "Part of what you are hiring is this: I photograph and I write software, so one person shaped every piece of it, the photographs and the site that carries them. That is why no two sections here look quite alike; each one is built for whoever came looking for that particular thing. Some of what this industry treats as normal, the hidden prices, the slow replies, the friction that never had to be there, I would rather remove than explain, which is what " },
      { a: true, text: "the pricing page", href: "/pricing" },
      { text: " is for. Tools helped me lay the bricks, but they did not choose the house, and that quote tool worked well enough to become " },
      { a: true, text: "Tali", href: "https://tali.so", target: "_blank", rel: "noopener" },
      { text: ", which other photographers now use. If it leaves you wanting more from work like this, whether or not you ever book me, it did what I hoped." }
    ]
  },
  {
    key: "call",
    side: "left",
    index: "03",
    title: "The call",
    body: [
      { text: "The consultation call matters more than people expect. I read energy for a living, and you should get to read mine, because your photographer is beside you for more of the day than almost anyone you hire. We can talk about the wedding. We don't have to only talk about the wedding." }
    ]
  },
  {
    key: "camera",
    side: "right",
    index: "04",
    title: "The first camera",
    body: [
      { text: "Now the longer story. The first camera was cheap, secondhand, and mine at ten years old. The photos were terrible. I kept taking them anyway, constantly, which turned out to be the whole lesson." }
    ]
  },
  {
    key: "detour",
    side: "left",
    index: "05",
    title: "The detour",
    body: [
      { text: "Art was never the plan in my house, so I became a software engineer. I was good at it, and I learned things I still use every day. But somewhere between the org charts and the quarterly math, I knew I wanted something of my own, built around the thing I actually loved. In 2017 I started shooting weddings on the side, quietly, while doing life." }
    ]
  },
  {
    key: "turn",
    side: "center",
    index: "06",
    title: "The turn",
    fig: {
      src: IMG("about", "heart-surgery", 1200),
      ratio: "4 / 3",
      alt: "Studio 47 and his husband Joel smiling beside a large red heart-shaped pillow covered in handwritten signatures",
      caption: "They give you a pillow to hold against your chest when you cough. Mine came covered in signatures. That's my husband Joel beside me.",
      meta: "May 2024"
    },
    body: [
      { text: "In May of 2024 I went in for heart surgery, and the layoff came while I was still in it. A bad month, a simple decision. I stopped calling photography the side thing. Plenty of people believed I could do it, and I wasn't always one of them, but I went anyway. Since then this work has introduced me to some of the greatest people in my life. I plan to keep meeting them." }
    ]
  }
];

const TRAVELS = [
  {
    loc: "svalbard",
    wide: true,
    name: "Svalbard",
    coords: "Longyearbyen · 78.2382° N, 15.4472° E",
    away: "Away · 01 / 05",
    note: "I came to support a friend and left a changed person. A week above 78 degrees north, on the edge of the inhabited world: the most remote place I have ever stood. Firsts everywhere, snowmobiling, dog sledding, a hand on the door of the Global Seed Vault. What I remember most is the people. Anoop guided us, and there is nothing like being shown the far edge of the world by someone who loves you. All of us quietly let go of our regular lives. No northern lights, which stung, but I would trade almost none of it.",
    cells: [
      { id: "dsc01473", ratio: "3072 / 3840", alt: "The Global Seed Vault after dark. Nowhere I have stood feels more remote.", cap: "The Global Seed Vault after dark. Nowhere I have stood feels more remote." },
      { id: "dsc01387", ratio: "3072 / 3840", alt: "The old coal works, left to the cold.", cap: "The old coal works, left to the cold." },
      { id: "dsc00552", ratio: "3072 / 3840", alt: "Anoop, our guide and my friend's partner, up to one of Longyearbyen's old mine portals.", cap: "Anoop, our guide and my friend's partner, up to one of Longyearbyen's old mine portals." },
      { id: "dsc00387", ratio: "3072 / 3840", alt: "Ancient blue ice, clear enough to read straight down into.", cap: "Ancient blue ice, clear enough to read straight down into." },
      { id: "dsc01180", ratio: "2607 / 3259", alt: "The Seed Vault's light, caught as a reflection. I got to put a hand on its door.", cap: "The Seed Vault's light, caught as a reflection. I got to put a hand on its door." },
      { id: "dsc01207-hdr", ratio: "3840 / 2160", alt: "A frozen waterfall, climbers on it, watched over a hot lunch.", cap: "A frozen waterfall, climbers on it, watched over a hot lunch." },
      { id: "dsc01156", ratio: "3069 / 3836", alt: "Ahyeong of Soul Peak Studio, inside the glacier.", cap: "Ahyeong of Soul Peak Studio, inside the glacier." },
      { id: "dsc00132", ratio: "3840 / 3072", alt: "The people this week brought together, out on the glacier.", cap: "The people this week brought together, out on the glacier." },
      { id: "dsc00163", ratio: "3072 / 3840", alt: "Crossing the ice in a whiteout, trusting the person ahead.", cap: "Crossing the ice in a whiteout, trusting the person ahead." },
      { id: "dsc01078", ratio: "3840 / 2160", alt: "Snow Fox Studio, home base for the retreat.", cap: "Snow Fox Studio, home base for the retreat." },
      { id: "dsc01080", ratio: "3072 / 3840", alt: "The same windows, last light coming off the mountain.", cap: "The same windows, last light coming off the mountain." },
      { id: "dsc01318", ratio: "3840 / 2160", alt: "The long walk back, shown the far edge of the world by someone who loves you.", cap: "The long walk back, shown the far edge of the world by someone who loves you." },
      { id: "dsc09826", ratio: "3840 / 2160", alt: "Jill from Snow Fox, catching a frame. One of the sweetest people I have ever met.", cap: "Jill from Snow Fox, catching a frame. One of the sweetest people I have ever met." },
      { id: "dsc09946", ratio: "3072 / 3840", alt: "Ice, doing what ice does.", cap: "Ice, doing what ice does." }
    ]
  },
  {
    loc: "california",
    name: "California",
    away: "Away · 02 / 05",
    cells: [
      { id: "dsc03362", ratio: "3840 / 2160", alt: "Surf churning around rocky islets in a cove, fog washing the horizon pale" },
      { id: "dsc03439", ratio: "3072 / 3840", alt: "A crescent of sand curving beneath coastal bluffs, surf rolling in under low cloud" },
      { id: "dsc03467", ratio: "3840 / 2160", alt: "A lone car far ahead on a straight highway, hazy ridgelines stacked beyond" },
      { id: "dsc03493", ratio: "3840 / 2160", alt: "A man in a blue jacket leans on a deck railing, facing a wall of redwoods" },
      { id: "dsc03534", ratio: "3072 / 3840", alt: "The peak of a house just visible among trees on a fog swallowed ridge" },
      { id: "dsc03756", ratio: "3840 / 2160", alt: "A midcentury glass house glowing at night above the rocks, red blooms blurred in the foreground" },
      { id: "dsc03831-edit-2-2", ratio: "3840 / 2160", alt: "A lone oak on a grassy hill under a star filled sky, a satellite streaking through" }
    ]
  },
  {
    loc: "europe",
    name: "UK · Vienna · Budapest",
    away: "Away · 03 / 05",
    cells: [
      { id: "img-7523", ratio: "2560 / 3840", alt: "An ornate stone palace towering over a wet Budapest street, cars passing below" },
      { id: "img-9269", ratio: "3072 / 3840", alt: "A red and white narrowboat moored on a canal beneath spring blossoms, walkers on the towpath" },
      { id: "img-9406", ratio: "2979 / 3724", alt: "Three children in pink and blue coats gather at a rail beside a woman" },
      { id: "img-9420", ratio: "3072 / 3840", alt: "A small boy on a balance bike looks up at a passerby beneath bare plane trees, in black and white" },
      { id: "img-9463", ratio: "3072 / 3840", alt: "A tram stop sign hanging over a busy Vienna shopping street in spring sun" },
      { id: "img-9483", ratio: "2802 / 3502", alt: "Two friends share a park bench beneath golden autumn branches, one in bright orange" },
      { id: "img-9539", ratio: "3072 / 3840", alt: "Two figures wave from a balustrade beneath a grand arched colonnade, clouds filling the arch" }
    ]
  },
  {
    loc: "pr",
    name: "Puerto Rico",
    away: "Away · 04 / 05",
    cells: [
      { id: "dscf8107", ratio: "2611 / 3264", alt: "A roadside stand shaded by three bright beach umbrellas, one printed Puerto Rico" },
      { id: "dscf8131", ratio: "3031 / 3789", alt: "A man lifts a toddler onto a seawall to watch the waves roll in" },
      { id: "dscf8135", ratio: "3072 / 3840", alt: "A yellow house catching late sun against a deep blue sky, shadowed wall below" },
      { id: "dscf8185", ratio: "3072 / 3840", alt: "A man in a blue Scoops Ahoy shirt smiles at dusk, lampposts glowing down the promenade" },
      { id: "dscf8202", ratio: "3072 / 3840", alt: "A Welcome Puerto Rico poster above a cluttered vintage cabinet against a coral pink wall" },
      { id: "dscf8203", ratio: "2497 / 3121", alt: "A bartender flashes peace signs beneath a stained glass lamp in a brick walled bar" },
      { id: "dscf8212", ratio: "3072 / 3840", alt: "A rooftop pool at night, its walls painted in bands of mint, purple, and orange" },
      { id: "dscf8224", ratio: "3030 / 3788", alt: "A green mountainside framed through a dark arched window, clouds resting on the ridge" },
      { id: "dscf8227", ratio: "3072 / 3840", alt: "A thin stream threading over dark boulders through dense rainforest" },
      { id: "dscf8229", ratio: "3072 / 3840", alt: "A hiker with a black backpack climbing stone steps into thick jungle" },
      { id: "dscf8240", ratio: "3072 / 3840", alt: "Two swimmers wading beneath a tall waterfall spilling down a mossy rock face" },
      { id: "dscf8241", ratio: "2560 / 3840", alt: "A grocer carries a white bag past bananas and a pineapple, a handwritten Hay Bacalao sign overhead" },
      { id: "dscf8261", ratio: "3072 / 3840", alt: "A weathered hand holding a folded five dollar bill at a bakery case" },
      { id: "dscf8264", ratio: "3840 / 3072", alt: "Nutcrackers and a tinsel tree crowd the top of a deli case beside a wall fan" },
      { id: "dscf8292", ratio: "3072 / 3840", alt: "Shoppers picking through papayas and mangoes under the warm lights of a market hall" },
      { id: "dscf8303", ratio: "3072 / 3840", alt: "Inside a produce market, bananas hanging from a beam and a Puerto Rican flag over the aisle" },
      { id: "dscf8305", ratio: "2370 / 2962", alt: "A scarlet antique cash register buried in the beautiful clutter of a shop counter" },
      { id: "dscf8309", ratio: "3072 / 3840", alt: "Two vendors waiting behind bins of fruit beneath a hand lettered Mavi Friiio sign" },
      { id: "dscf8320", ratio: "2614 / 3267", alt: "A single buoy adrift in sparkling open water beneath scattered clouds" },
      { id: "dscf8324", ratio: "2611 / 3264", alt: "Stars crowding the night sky above boulders faintly lit in red" },
      { id: "dscf8331-2", ratio: "2398 / 2997", alt: "Two small boats at anchor after dark, one masthead light blazing beneath the stars" },
      { id: "dscf8385", ratio: "3072 / 3840", alt: "Two white plastic chairs at a dark table on a quiet tiled porch" },
      { id: "dscf8436-edit", ratio: "3072 / 3840", alt: "A sailboat resting in a glassy bay at dusk, seen past a shaded cafe terrace" },
      { id: "dscf8440", ratio: "3072 / 3840", alt: "A long wooden dock running out to a moored boat, hills hazy across the water" },
      { id: "dscf8451", ratio: "3072 / 3840", alt: "Two heads bobbing in a calm sea, the sun burning a silver path across the water" },
      { id: "dscf8494", ratio: "2873 / 3591", alt: "A model in a beaded owl costume standing among pale river boulders below green hills" }
    ]
  },
  {
    loc: "first-job",
    album: "first-job",
    wide: true,
    name: "An old friend's table",
    coords: "Meal Mate DC · Washington, DC",
    away: "The first job back",
    note: "The first job I took after the surgery: a dinner Meal Mate DC, Jamie Clare's company, put on for a family who had won it. Some work you take because of who's asking.",
    cells: [
      { id: "01", ratio: "2560 / 3840", alt: "A printed menu propped on a white plate, a handwritten DAD card tucked into it" },
      { id: "02", ratio: "3071 / 3840", alt: "A wooden bar cabinet open to stacked glassware, copper mugs shining on top" },
      { id: "03", ratio: "3072 / 3840", alt: "An amber cocktail with a skewered garnish beside a portable burner, crayons waiting in a blue bowl" },
      { id: "04", ratio: "2560 / 3840", alt: "A platter of oysters on ice at the center of the table, crayons scattered within reach" },
      { id: "05", ratio: "2560 / 3840", alt: "A chef sets down a plate of fritters beside a princess crown coloring page" },
      { id: "06", ratio: "2560 / 3840", alt: "A shallow bowl of poached fish and shrimp, a painted porcelain spoon resting alongside" },
      { id: "07", ratio: "3072 / 3840", alt: "Wine glasses meeting over a bubbling hot pot as the table toasts, one guest grinning wide" },
      { id: "08", ratio: "2560 / 3840", alt: "Tattooed hands sorting clams over a bowl in a crowded home kitchen" },
      { id: "09", ratio: "2560 / 3840", alt: "A counter crowded with oils, baking powder, and a glass bowl of soaking clams" },
      { id: "10", ratio: "2560 / 3840", alt: "A glass pitcher of coral punch thick with mint leaves, pink roses leaning overhead" },
      { id: "11", ratio: "3840 / 2560", alt: "A divided hot pot simmering mid table while a boy watches his bowl being filled" },
      { id: "12", ratio: "3072 / 3840", alt: "Punch pouring from a pitcher into a coupe beside a vase of garden roses" }
    ]
  },
  {
    loc: "colorado",
    name: "Colorado",
    away: "Away · 05 / 05",
    cells: [
      { id: "dsc02565-edit", ratio: "3072 / 3840", alt: "Snow falling over a dark river bend hemmed in by foggy pines" },
      { id: "dsc02576", ratio: "3072 / 3840", alt: "A Steller's jay puffed up among snow loaded pine branches" },
      { id: "dsc02609", ratio: "3072 / 3840", alt: "Elk crossing a snowy roadside past a pedestrian sign, seen over a car mirror" },
      { id: "dsc02680-2", ratio: "2719 / 3399", alt: "A lone tree on a bare ridge under an enormous blank gray sky" },
      { id: "dsc02719-2", ratio: "2862 / 3578", alt: "A ranch house tucked beneath snow dusted foothills, a rail fence running past" },
      { id: "dsc02774", ratio: "3840 / 2560", alt: "A truck far ahead on a wet interstate, a snowy mountainside dissolving into fog" },
      { id: "dsc02791", ratio: "3840 / 1922", alt: "A straight highway running between snowy evergreen slopes toward sunlit peaks" },
      { id: "dsc02947", ratio: "3072 / 3840", alt: "Red rock fins in shadow before green hills striped with fresh snow" }
    ]
  }
];

const SEQ = (b) => ({ type: "block", b });
const TRV = (g) => ({ type: "trav", g });

const SEQUENCE = [
  SEQ(BLOCKS[0]),
  TRV(TRAVELS[0]),
  SEQ(BLOCKS[1]),
  TRV(TRAVELS[1]),
  SEQ(BLOCKS[2]),
  TRV(TRAVELS[2]),
  SEQ(BLOCKS[3]),
  TRV(TRAVELS[3]),
  { type: "peek" },
  SEQ(BLOCKS[4]),
  SEQ(BLOCKS[5]),
  TRV(TRAVELS[4]),
  TRV(TRAVELS[5])
];

const EARLY = Array.from({ length: 31 }, (_, i) => {
  const n = String(i + 1).padStart(2, "0");
  const labels = [
    "A can of Coca-Cola in sharp focus on a marble table, a diner blurred behind it",
    "A cut crystal goblet catching light on a dark tabletop, toned sepia with a heavy vignette",
    "A hanging light fixture with angular bulbs glowing against a wall washed in deep orange",
    "Fried shrimp appetizers with greens, sliced tomato, and a dish of sweet chili sauce on a long white plate",
    "Cracked paint veined with green, purple, and yellow ink, shot close enough to turn abstract",
    "An extreme close-up of a brown eye, the surrounding skin washed almost to white",
    "An egg balanced on the crossed tines of two forks, in black and white",
    "Mango sticky rice on an oval plate, the fruit cut in bright cubes beside the rice",
    "Water frozen mid-splash as it leaps out of a dark tumbler, toned sepia",
    "A rectangular mango cheesecake sliced into cubes, a dessert fork resting beside it on a white plate",
    "A single droplet suspended above the rippling surface of a full pot, caught in sepia",
    "A bowl of green curry flecked with red chili, a spoon buried in the broth",
    "A man standing behind boxes at a supplement display, the frame desaturated except one green plant",
    "Five LEGO bricks stacked in black and white, captioned What is life without colours",
    "Stir fried winged beans with shrimp, chili, and fried garlic heaped in a white bowl",
    "A Canon point and shoot camera with its flash popped up, lit blue from behind",
    "A bowl of crispy fried bites topped with cilantro and chili, sweet chili sauce tucked at the rim",
    "A single candle flame burning against the dark, its halo blooming orange",
    "A small bowl of soup rimmed with red chili broth, a long spoon resting inside",
    "A woman in glasses lit only by her laptop screen, in black and white",
    "A woman leaning against a column, long hair backlit, the sun flaring across the frame",
    "A clarinet barrel engraved Stadler, standing upright in a pool of light against black",
    "An omelette folded over banana leaves with fried garlic and herbs, spoon at the plate's edge",
    "A Sony lens cap resting on the keys of a laptop keyboard, in black and white",
    "The silhouette of a toy sports car in profile against a blown out white background",
    "Rows of bruschetta garnished with parsley on a wooden board, guests blurred beyond the table",
    "Long streaks of blue fluorescent light smeared across the dark above a wood floor",
    "A dancer's crossed feet in ribboned pointe shoes, en pointe on bare ground, in black and white",
    "A LEGO figure silhouetted inside a small lit frame against a sunset fading from orange to violet",
    "A woman silhouetted on a lakeside dock at sunset, one arm raised toward the sun",
    "A bowl of shrimp salad with shredded vegetables, peanuts, and lime on a white tablecloth"
  ];
  return {
    id: n,
    alt: `Early photo ${i + 1}: ${labels[i]}`,
    imgAlt: labels[i]
  };
});

function WordSpans({ text, start = 0 }) {
  const parts = text.split(/(\s+)/);
  let k = start;
  const out = [];
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (!p) continue;
    out.push(
      <span key={k} className="ab-word">
        {p}
      </span>
    );
    k++;
  }
  return out;
}

function Body({ segs, onNavigate }) {
  let k = 0;
  return (
    <p className="ab-body">
      {segs.map((seg) => {
        if (seg.a) {
          return (
            <a
              key={k++}
              className="ab-word"
              href={seg.href}
              {...(seg.target ? { target: seg.target, rel: seg.rel } : {})}
              onClick={
                seg.href.startsWith("/")
                  ? (e) => {
                      e.preventDefault();
                      onNavigate(seg.href.slice(1));
                    }
                  : undefined
              }
            >
              {seg.text}
            </a>
          );
        }
        const spans = <WordSpans key={k} text={seg.text} start={k} />;
        k += seg.text.split(/(\s+)/).filter(Boolean).length;
        return spans;
      })}
    </p>
  );
}

function Block({ b, onNavigate }) {
  return (
    <section className="ab-block" data-key={b.key} data-side={b.side}>
      {b.fig && (
        <figure className="ab-photo-fig">
          <div
            className="ab-photo"
            style={{ backgroundImage: `url(${b.fig.src})`, aspectRatio: b.fig.ratio }}
            role="img"
            aria-label={b.fig.alt}
          />
          {b.fig.caption && (
            <figcaption className="ab-photo-cap">
              <p>{b.fig.caption}</p>
              {b.fig.meta && <span className="lab ab-photo-meta">{b.fig.meta}</span>}
            </figcaption>
          )}
        </figure>
      )}
      <div className="ab-copy">
        <span className="lab ab-index">{b.index}</span>
        <h2 className="disp ab-title">{b.title}</h2>
        <Body segs={b.body} onNavigate={onNavigate} />
      </div>
    </section>
  );
}

function Travel({ g }) {
  return (
    <section className="trav" data-loc={g.loc}>
      <div className="trav-pin">
        <div className={`trav-intro${g.wide ? " trav-intro--wide" : ""}`}>
          {g.wide ? (
            <>
              <div className="trav-head">
                <span className="disp trav-name">{g.name}</span>
                {g.coords && <div className="lab trav-coords">{g.coords}</div>}
              </div>
              <div className="trav-meta">
                <span className="lab trav-away">{g.away}</span>
                {g.note && <p className="trav-note">{g.note}</p>}
              </div>
            </>
          ) : (
            <div className="trav-head">
              <span className="lab">{g.away}</span>
              <span className="disp trav-name">{g.name}</span>
            </div>
          )}
        </div>
        <div className="trav-row">
          {g.cells.map((c) => (
            <figure key={c.id} className="trav-cell">
              <div className="trav-frame" data-full={IMG(g.album || "travels-" + g.loc, c.id, 2400)} style={{ aspectRatio: c.ratio }}>
                <img src={IMG(g.album || "travels-" + g.loc, c.id, 1400)} alt={c.alt} loading="lazy" draggable="false" />
              </div>
              {c.cap && <figcaption className="trav-cap">{c.cap}</figcaption>}
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function AboutPage({ onOpenLightbox, onNavigate }) {
  const rootRef = useRef(null);
  const peekBtnRef = useRef(null);
  const peekPanelRef = useRef(null);

  /* ---- MOBILE-ONLY CHANGE (B): hero copy on phones ---- */
  const [isMobile, setIsMobile] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 767px)").matches
  );

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const onChange = (e) => setIsMobile(e.matches);
    if (mq.addEventListener) mq.addEventListener("change", onChange);
    else mq.addListener(onChange);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener("change", onChange);
      else mq.removeListener(onChange);
    };
  }, []);

  const heroCopy = isMobile
    ? {
        kicker: "Ethan W Photography · Washington DC · New York",
        alt: "Portrait of Ethan Wong",
        sigLabel: "By Ethan Wong",
        sigText: "by Ethan Wong"
      }
    : {
        kicker: "Studio 47 Photography · Washington DC · New York",
        alt: "Portrait of Studio 47",
        sigLabel: "By Studio 47",
        sigText: "by Studio 47"
      };

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const html = document.documentElement;
    html.dataset.ab = "";

    const mqMobile = window.matchMedia("(max-width: 767px)");

    const tweens = [];
    const triggers = [];
    const listeners = [];

    const killAll = () => {
      tweens.forEach((t) => t && t.kill());
      triggers.forEach((tr) => tr && tr.kill());
      listeners.forEach(([el, type, fn, opts]) => el.removeEventListener(type, fn, opts));
      teardownNav();
    };

    /* ---- fit the hero word ---- */
    const word = root.querySelector(".ab-hero-word");
    const fitWord = () => {
      if (!word) return;
      const cs = getComputedStyle(word);
      const min = parseFloat(cs.getPropertyValue("--fit-min")) || 96;
      const max = parseFloat(cs.getPropertyValue("--fit-max")) || 390;
      const w = parseFloat(cs.getPropertyValue("--fit-w")) || 21;
      const lh = parseFloat(cs.getPropertyValue("--fit-lh")) || 0.9;
      const reserve = parseFloat(cs.getPropertyValue("--fit-reserve")) || 0;
      let size = Math.min(max, Math.max(min, (w * window.innerWidth) / 100));
      const avail = window.innerHeight - reserve;
      size = Math.min(size, avail * lh);
      word.style.fontSize = `${size}px`;
    };
    fitWord();
    const onResize = () => fitWord();
    window.addEventListener("resize", onResize);
    listeners.push([window, "resize", onResize]);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        fitWord();
        ScrollTrigger.refresh();
      });
    }

    /* ---- hero scroll motion ---- */
    const hero = root.querySelector(".ab-hero");
    const heroPhoto = root.querySelector(".ab-hero-photo");
    if (!REDUCED && hero && word) {
      /* MOBILE-ONLY CHANGE (B): the mobile hero word keeps the CSS
         translate(-50%) anchor (translate(-50%, 0%)); the extra -50%
         vertical centering is a desktop behaviour. */
      gsap.set(word, {
        xPercent: -50,
        ...(mqMobile.matches ? {} : { yPercent: -50 })
      });
      const tw = gsap.fromTo(
        word,
        { y: 0 },
        {
          y: -60,
          ease: "none",
          scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true }
        }
      );
      tweens.push(tw);
      triggers.push(tw.scrollTrigger);
    }
    if (!REDUCED && hero && heroPhoto) {
      gsap.set(heroPhoto, { xPercent: -50 });
      const tp = gsap.fromTo(
        heroPhoto,
        { yPercent: 0 },
        {
          yPercent: 14,
          ease: "none",
          scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true }
        }
      );
      tweens.push(tp);
      triggers.push(tp.scrollTrigger);
    }

    /* ---- blocks: scrub + reveals ---- */
    root.querySelectorAll(".ab-block").forEach((block) => {
      const fig = block.querySelector(".ab-photo-fig");
      const title = block.querySelector(".ab-title");
      const indexEl = block.querySelector(".ab-index");
      const body = block.querySelector(".ab-body");
      const side = block.dataset.side;

      if (!REDUCED && fig) {
        gsap.set(fig, { scale: 1.03 });
        const tf = gsap.fromTo(
          fig,
          { y: 52 },
          {
            y: -52,
            ease: "none",
            scrollTrigger: { trigger: block, start: "top bottom", end: "bottom top", scrub: true }
          }
        );
        tweens.push(tf);
        triggers.push(tf.scrollTrigger);
      }

      if (!REDUCED && title) {
        if (side === "left" || side === "right") {
          const from = side === "left" ? -7.43 : 7.43;
          const to = side === "left" ? -0.43 : 0.43;
          const tt = gsap.fromTo(
            title,
            { xPercent: from },
            {
              xPercent: to,
              ease: "none",
              scrollTrigger: { trigger: block, start: "top bottom", end: "bottom top", scrub: true }
            }
          );
          tweens.push(tt);
          triggers.push(tt.scrollTrigger);
        }
      }

      const revealOpts = {
        duration: 0.7,
        ease: "power2.out",
        scrollTrigger: { trigger: block, start: "top 85%", toggleActions: "play none none reverse" }
      };

      if (indexEl) {
        const ti = gsap.fromTo(
          indexEl,
          { autoAlpha: 0, y: 12 },
          { autoAlpha: 1, y: 0, ...revealOpts }
        );
        if (!REDUCED) {
          tweens.push(ti);
          triggers.push(ti.scrollTrigger);
        }
      }

      if (title) {
        if (side === "center") {
          const tc = gsap.fromTo(
            title,
            { autoAlpha: 0, y: 16 },
            { autoAlpha: 1, y: 0, ...revealOpts }
          );
          if (!REDUCED) {
            tweens.push(tc);
            triggers.push(tc.scrollTrigger);
          }
        } else {
          if (!REDUCED) gsap.set(title, { y: 16 });
          const tl = gsap.fromTo(
            title,
            { autoAlpha: 0 },
            { autoAlpha: 1, ...revealOpts }
          );
          if (!REDUCED) {
            tweens.push(tl);
            triggers.push(tl.scrollTrigger);
          }
        }
      }

      if (fig) {
        const tfade = gsap.fromTo(fig, { autoAlpha: 0 }, { autoAlpha: 1, ...revealOpts });
        if (!REDUCED) {
          tweens.push(tfade);
          triggers.push(tfade.scrollTrigger);
        }
      }

      if (body) {
        const words = body.querySelectorAll(".ab-word");
        const tbody = gsap.fromTo(
          words,
          { autoAlpha: 0, y: 14 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.7,
            ease: "power2.out",
            stagger: 0.015,
            scrollTrigger: { trigger: block, start: "top 85%", toggleActions: "play none none reverse" }
          }
        );
        if (!REDUCED) {
          tweens.push(tbody);
          triggers.push(tbody.scrollTrigger);
        }
      }
    });

    /* ---- travel intros ---- */
    root.querySelectorAll(".trav-intro").forEach((intro) => {
      const tin = gsap.fromTo(
        intro,
        { autoAlpha: 0, y: 20 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.7,
          ease: "power2.out",
          scrollTrigger: { trigger: intro, start: "top 80%", toggleActions: "play none none reverse" }
        }
      );
      if (!REDUCED) {
        tweens.push(tin);
        triggers.push(tin.scrollTrigger);
      }
    });

    /* ---- image fade-in ---- */
    root.querySelectorAll("img").forEach((img) => {
      if (REDUCED) return;
      gsap.set(img, { autoAlpha: 0 });
      const reveal = () => {
        if (img._revealed) return;
        img._revealed = true;
        gsap.to(img, { autoAlpha: 1, duration: 0.6, ease: "power1.out" });
      };
      if (img.complete && img.naturalWidth) {
        reveal();
      } else {
        img.addEventListener("load", reveal, { once: true });
        listeners.push([img, "load", reveal, { once: true }]);
      }
    });

    /* ---- gallery row drag + click to open ---- */
    const openLightbox = (el) => {
      const full = el.dataset.full;
      if (!full) return;
      const img = el.querySelector("img");
      onOpenLightbox([{ full, alt: img ? img.alt : "" }], 0);
    };

    root.querySelectorAll(".trav-frame").forEach((frame) => {
      const row = frame.closest(".trav-row");
      const onClick = (e) => {
        if (row && row.dataset.suppress) return;
        openLightbox(frame);
      };
      frame.addEventListener("click", onClick);
      listeners.push([frame, "click", onClick]);
    });

    root.querySelectorAll(".ab-early-cell").forEach((cell) => {
      const onClick = () => openLightbox(cell);
      cell.addEventListener("click", onClick);
      listeners.push([cell, "click", onClick]);
    });

    /* MOBILE-ONLY CHANGE (A): on phones the travel rows are driven by
       the prev/next buttons below instead of drag / horizontal scroll,
       so swiping can never hijack vertical page scroll. The pointer drag
       (desktop/tablet behaviour) is skipped entirely on mobile. */
    root.querySelectorAll(".trav-row").forEach((row) => {
      if (mqMobile.matches) return;
      const down = (e) => {
        if (e.button !== 0) return;
        const startX = e.clientX;
        const startLeft = row.scrollLeft;
        let dragging = false;
        let moved = false;
        const move = (ev) => {
          const dx = ev.clientX - startX;
          if (!dragging && Math.abs(dx) > 5) {
            dragging = true;
            moved = true;
          }
          if (dragging) row.scrollLeft = startLeft - dx;
        };
        const up = () => {
          window.removeEventListener("pointermove", move);
          window.removeEventListener("pointerup", up);
          if (moved) {
            row.dataset.suppress = "1";
            setTimeout(() => delete row.dataset.suppress, 60);
          }
        };
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
        listeners.push([window, "pointermove", move]);
        listeners.push([window, "pointerup", up]);
      };
      row.addEventListener("pointerdown", down);
      listeners.push([row, "pointerdown", down]);
    });

    /* ---- MOBILE-ONLY CHANGE (A): travel band buttons ---- */
    const navCleanups = [];
    const teardownNav = () => {
      navCleanups.forEach((fn) => fn());
      navCleanups.length = 0;
    };

    const setupTravelNav = () => {
      teardownNav();
      if (!mqMobile.matches) return;
      root.querySelectorAll(".trav-row").forEach((row) => {
        const cells = Array.from(row.querySelectorAll(".trav-cell"));
        if (cells.length <= 2) return;

        const prev = document.createElement("button");
        prev.type = "button";
        prev.className = "trav-btn trav-btn--prev";
        prev.setAttribute("aria-label", "Previous photo");
        prev.textContent = "←";

        const next = document.createElement("button");
        next.type = "button";
        next.className = "trav-btn trav-btn--next";
        next.setAttribute("aria-label", "Next photo");
        next.textContent = "→";

        const nav = document.createElement("div");
        nav.className = "trav-nav";
        nav.append(prev, next);

        const host = row.closest(".trav-pin") || row.parentElement;
        host.insertBefore(nav, row);

        const step = () => {
          const cell = cells[0];
          const gap = parseFloat(getComputedStyle(row).gap) || 12;
          return Math.round(cell.getBoundingClientRect().width + gap);
        };

        const updateArrows = () => {
          prev.disabled = row.scrollLeft <= 1;
          next.disabled = row.scrollLeft + row.clientWidth >= row.scrollWidth - 1;
        };

        const go = (dir) => {
          row.scrollBy({
            left: dir * step(),
            behavior: REDUCED ? "auto" : "smooth"
          });
        };
        const onPrev = () => go(-1);
        const onNext = () => go(1);
        const onRowScroll = () => updateArrows();

        prev.addEventListener("click", onPrev);
        next.addEventListener("click", onNext);
        row.addEventListener("scroll", onRowScroll, { passive: true });

        const imgLoads = [];
        cells.forEach((cell) => {
          const img = cell.querySelector("img");
          if (!img) return;
          img.addEventListener("load", updateArrows, { once: true });
          imgLoads.push(img);
        });

        updateArrows();

        navCleanups.push(() => {
          prev.removeEventListener("click", onPrev);
          next.removeEventListener("click", onNext);
          row.removeEventListener("scroll", onRowScroll);
          imgLoads.forEach((img) => img.removeEventListener("load", updateArrows));
          nav.remove();
        });
      });
    };

    setupTravelNav();

    const onMqMobile = (e) => {
      if (e.matches) setupTravelNav();
      else teardownNav();
    };
    if (mqMobile.addListener) mqMobile.addListener(onMqMobile);
    else mqMobile.addEventListener("change", onMqMobile);
    listeners.push([mqMobile, "change", onMqMobile]);

    /* ---- peek toggle ---- */
    const peekBtn = peekBtnRef.current;
    const peekPanel = peekPanelRef.current;
    if (peekBtn && peekPanel) {
      const togglePeek = () => {
        const open = peekBtn.classList.toggle("is-open");
        peekPanel.classList.toggle("is-open", open);
        peekBtn.setAttribute("aria-expanded", String(open));
        if (open) {
          peekPanel.style.maxHeight = `${peekPanel.scrollHeight}px`;
        } else {
          peekPanel.style.maxHeight = `${peekPanel.scrollHeight}px`;
          requestAnimationFrame(() => {
            peekPanel.style.maxHeight = "0px";
          });
        }
      };
      peekBtn.addEventListener("click", togglePeek);
      listeners.push([peekBtn, "click", togglePeek]);
    }

    /* ---- header behaviour (scoped to this page) ---- */
    const header = document.querySelector(".site-nav");
    if (header) {
      gsap.set(header, { y: 0, autoAlpha: 1 });
      if (!REDUCED) {
        const th = gsap.to(header, {
          y: -72,
          autoAlpha: 0,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "top -166",
            scrub: true
          }
        });
        tweens.push(th);
        triggers.push(th.scrollTrigger);
      }
    }

    ScrollTrigger.refresh();

    return () => {
      killAll();
      if (header) gsap.set(header, { clearProps: "all" });
      delete html.dataset.ab;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="ab-page" ref={rootRef}>
      <main>
        <section className="ab-hero">
          <div className="lab ab-hero-kicker">{heroCopy.kicker}</div>
          <h1 className="disp ab-hero-word" data-fit>
            About
          </h1>
          <img
            className="ab-hero-photo"
            src={HERO_PHOTO}
            alt={heroCopy.alt}
            fetchPriority="high"
            decoding="async"
          />
          <div className="ab-hero-foot">
            <div className="ab-hero-sig" aria-label={heroCopy.sigLabel}>
              {heroCopy.sigText}
            </div>
            <p className="ab-preface">Long before any of these photographs, I was just a kid learning to look.</p>
          </div>
        </section>

        <div className="ab-flow">
          {SEQUENCE.map((item) => {
            if (item.type === "block") {
              return <Block key={item.b.key} b={item.b} onNavigate={onNavigate} />;
            }
            if (item.type === "trav") {
              return <Travel key={item.g.loc} g={item.g} />;
            }
            return <PeekSection key="peek" peekBtnRef={peekBtnRef} peekPanelRef={peekPanelRef} />;
          })}
        <AboutOnward onNavigate={onNavigate} />
        </div>
      </main>
    </div>
  );
}

function PeekSection({ peekBtnRef, peekPanelRef }) {
  return (
    <section className="ab-peekwrap">
            <button
              className="ab-peek"
              type="button"
              data-peek=""
              ref={peekBtnRef}
              aria-expanded="false"
              aria-controls="early-work"
            >
              <span className="ab-peek-label">Peek at the early stuff</span>
              <span className="ab-peek-face" aria-hidden="true">🫣</span>
            </button>
            <div className="ab-earlywork" id="early-work" data-peek-panel="" ref={peekPanelRef}>
              <p className="ab-early-cap lab">Everyone starts somewhere. Mine was food, LEGO, and anything that would hold still.</p>
              <div className="ab-early-grid">
                {EARLY.map((c) => (
                  <button
                    key={c.id}
                    className="ab-early-cell"
                    type="button"
                    data-full={IMG("childhood", c.id, 1800)}
                    aria-label={c.alt}
                  >
                    <img
                      src={IMG("childhood", c.id, 520)}
                      loading="lazy"
                      decoding="async"
                      alt={c.imgAlt}
                      draggable="false"
                    />
                  </button>
                ))}
              </div>
            </div>
          </section>
  );
}
