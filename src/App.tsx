import { createContext, ReactNode, useContext, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  MotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Flame,
  Leaf,
  Menu as MenuIcon,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
  Utensils,
  X,
} from "lucide-react";
import { Category, faqs, menuItems, signatures } from "./data";
import type { MenuItem, MenuOption } from "./data";

const PHONE_1 = "+221 78 210 32 75";
const PHONE_2 = "+221 77 713 40 16";
const PHONE_3 = "+221 77 418 74 41";
const PHONE_1_LINK = "+221782103275";
const PHONE_2_LINK = "+221777134016";
const PHONE_3_LINK = "+221774187441";
const BRAND = "Kishrown Food";
const whatsappContacts = [
  { label: "Ligne 1", display: PHONE_1, whatsapp: "221782103275" },
  { label: "Ligne 2", display: PHONE_2, whatsapp: "221777134016" },
  { label: "Ligne 3", display: PHONE_3, whatsapp: "221774187441" },
];
type ContactRequest = { message: string; subject: string };
const WhatsAppContext = createContext<(message: string, subject?: string) => void>(() => undefined);
const useWhatsApp = () => useContext(WhatsAppContext);
const welcomeMessage = `Bonjour ${BRAND},\n\nJe souhaite passer une commande ou obtenir un renseignement sur votre carte.\n\nPouvez-vous me confirmer les disponibilités, le délai de préparation et les modalités possibles de retrait ou de livraison ?\n\nMerci de me répondre sur cette conversation.`;
const categories: Array<"Tout" | Category> = [
  "Tout",
  "Classiques & accompagnements",
  "Formules alloco",
  "Traditions & sauces",
  "Spécialités & grillades",
  "Douceurs & boissons",
];

type Cart = Record<string, number>;
type CartLine = {
  key: string;
  item: MenuItem;
  option: MenuOption;
  quantity: number;
};

const formatPrice = (price: number) => `${price.toLocaleString("fr-FR")} FCFA`;
const whatsappUrl = (message: string, number: string) =>
  `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
const getDishImage = (item: MenuItem) => {
  if (item.id === "attieke-garba") return "/images/garba.jpg";
  if (item.id === "kedjenou") return "/images/kedjenou.jpg";
  if (item.id === "choukouya") return "/images/feu-maquis.jpg";
  if (item.id === "abolo") return "/images/sauces-foutou.jpg";
  if (["poulet-poisson-braise", "attieke-soupe-pecheur", "marmite-pecheur", "attieke-poisson", "attieke-poisson-apf"].includes(item.id)) return "/images/poisson-braise.jpg";
  if (["igname", "patate", "banane", "klaclo"].some((word) => item.id.includes(word))) return "/images/tubercules-grillades.jpg";
  if (item.id.includes("alloco")) return "/images/alloco.jpg";
  if (item.category === "Traditions & sauces") return "/images/sauces-foutou.jpg";
  if (item.category === "Douceurs & boissons") return "/images/boissons-terroir.jpg";
  return "/images/hero-attieke.jpg";
};

function Logo({ light = false, onClick }: { light?: boolean; onClick?: () => void }) {
  return (
    <a
      href="#accueil"
      onClick={onClick}
      className="group inline-flex items-center"
      aria-label="Kishrown Food, retour à l’accueil"
    >
      <img
        src={light ? "/images/kishrown-logo-orange.svg" : "/images/kishrown-logo-green.svg"}
        alt="Kishrown Food"
        className="h-auto w-[132px] object-contain transition-opacity duration-300 group-hover:opacity-80 sm:w-[158px]"
      />
    </a>
  );
}

function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 64, clipPath: "inset(0 0 18% 0)" }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)" }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

function Header({
  cartCount,
  onCartOpen,
  navOpen,
  setNavOpen,
}: {
  cartCount: number;
  onCartOpen: () => void;
  navOpen: boolean;
  setNavOpen: (open: boolean) => void;
}) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    ["La carte", "#carte"],
    ["Notre cuisine", "#histoire"],
    ["Commandes groupées", "#commandes-groupees"],
    ["Questions", "#infos"],
  ];
  const light = !scrolled && !navOpen;

  return (
    <>
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
          scrolled ? "border-b border-kish-green/10 bg-kish-cream/95 py-3 backdrop-blur-xl" : "bg-transparent py-5"
        }`}
      >
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 md:px-10">
          <Logo light={light} />
          <nav className="hidden items-center gap-7 lg:flex" aria-label="Navigation principale">
            {links.map(([label, href]) => (
              <a
                key={href}
                href={href}
                className={`relative py-2 text-[12px] font-semibold uppercase tracking-[.12em] after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-kish-orange after:transition-all after:duration-300 hover:after:w-full ${
                  light ? "text-kish-cream" : "text-kish-green"
                }`}
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCartOpen}
              className={`relative grid h-11 w-11 place-items-center rounded-full border transition-colors ${
                light
                  ? "border-kish-cream/30 text-kish-cream hover:bg-kish-cream hover:text-kish-green"
                  : "border-kish-green/20 text-kish-green hover:bg-kish-green hover:text-kish-cream"
              }`}
              aria-label={`Ouvrir le panier, ${cartCount} article${cartCount > 1 ? "s" : ""}`}
            >
              <ShoppingBag size={18} />
              <AnimatePresence>
                {cartCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-kish-orange px-1 text-[10px] font-bold text-kish-deep"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
            <a
              href="#carte"
              className="hidden items-center gap-2 rounded-full bg-kish-orange px-5 py-3 text-[12px] font-bold uppercase tracking-[.08em] text-kish-deep transition-transform hover:-translate-y-0.5 sm:flex"
            >
              Commander <ArrowUpRight size={16} />
            </a>
            <button
              type="button"
              onClick={() => setNavOpen(true)}
              className={`grid h-11 w-11 place-items-center rounded-full lg:hidden ${
                light ? "text-kish-cream" : "text-kish-green"
              }`}
              aria-label="Ouvrir le menu"
            >
              <MenuIcon size={25} />
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {navOpen && (
          <motion.div
            className="fixed inset-0 z-50 flex flex-col bg-kish-deep px-6 py-6 text-kish-cream"
            initial={{ clipPath: "circle(0% at 92% 5%)" }}
            animate={{ clipPath: "circle(145% at 92% 5%)" }}
            exit={{ clipPath: "circle(0% at 92% 5%)" }}
            transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="flex items-center justify-between">
              <Logo light onClick={() => setNavOpen(false)} />
              <button
                onClick={() => setNavOpen(false)}
                className="grid h-12 w-12 place-items-center rounded-full border border-kish-cream/20"
                aria-label="Fermer le menu"
              >
                <X />
              </button>
            </div>
            <nav className="my-auto flex flex-col" aria-label="Navigation mobile">
              {[["Accueil", "#accueil"], ...links, ["Commander", "#carte"]].map(
                ([label, href], index) => (
                  <motion.a
                    key={href}
                    href={href}
                    onClick={() => setNavOpen(false)}
                    initial={{ opacity: 0, x: -40 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + index * 0.07 }}
                    className="flex items-center justify-between border-b border-kish-cream/15 py-4 font-display text-[clamp(2.5rem,11vw,4.5rem)] leading-none"
                  >
                    {label} <ArrowUpRight className="text-kish-orange" size={28} />
                  </motion.a>
                ),
              )}
            </nav>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-kish-cream/65">
              <a href={`tel:${PHONE_1_LINK}`}>{PHONE_1}</a>
              <a href={`tel:${PHONE_2_LINK}`}>{PHONE_2}</a>
              <a href={`tel:${PHONE_3_LINK}`}>{PHONE_3}</a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Hero() {
  const openWhatsApp = useWhatsApp();
  const ref = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], [0, 180]);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1, 1.2]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -110]);
  const opacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const sunY = useTransform(scrollYProgress, [0, 1], [0, 260]);

  return (
    <section
      ref={ref}
      id="accueil"
      className="grain relative min-h-[100svh] overflow-hidden bg-kish-green text-kish-cream"
    >
      <motion.div
        style={reduceMotion ? undefined : { y: sunY }}
        className="absolute -right-32 -top-48 h-[38rem] w-[38rem] rounded-full bg-kish-orange md:-right-20 md:top-[-15rem] md:h-[48rem] md:w-[48rem]"
      />
      <div className="absolute left-[8%] top-[24%] h-72 w-72 rounded-full border border-kish-cream/10" />
      <div className="absolute left-[4%] top-[28%] h-72 w-72 rounded-full border border-kish-cream/10" />

      <motion.div
        style={reduceMotion ? undefined : { y: imageY, scale: imageScale }}
        initial={reduceMotion ? false : { clipPath: "inset(100% 0 0 0)", scale: 1.12 }}
        animate={reduceMotion ? undefined : { clipPath: "inset(0% 0 0 0)", scale: 1 }}
        transition={{ duration: 1.35, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="hero-arch absolute bottom-[-7%] right-[-9%] z-[1] h-[59%] w-[78%] overflow-hidden shadow-2xl md:bottom-[3%] md:right-[4%] md:h-[78%] md:w-[43%]"
      >
        <img
          src="/images/hero-attieke.jpg"
          alt="Attiéké, poulet braisé, alloco et crudités Kishrown Food"
          className="h-full w-full object-cover object-center"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-kish-deep/45 via-transparent to-transparent" />
      </motion.div>

      <motion.div
        style={reduceMotion ? undefined : { y: contentY, opacity }}
        className="relative z-10 mx-auto flex min-h-[100svh] max-w-[1500px] flex-col px-5 pb-24 pt-28 md:px-10 md:pb-12 md:pt-36"
      >
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          transition={{ delay: 0.65, duration: 0.7 }}
          className="mb-7 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[.24em] text-kish-cream/75 md:mb-9 md:text-xs"
        >
          <span className="h-2 w-2 rounded-full bg-kish-orange" />
          Kishrown Food · Commandes directes sur WhatsApp
        </motion.div>

        <h1 className="hero-shadow max-w-[980px] text-[clamp(4.2rem,11.8vw,11.2rem)] font-semibold uppercase leading-[.76] tracking-[-.075em]">
          {["Le goût", "qui", "rapproche."].map((line, index) => (
            <span key={line} className="block overflow-hidden pb-[.08em]">
              <motion.span
                className={`block ${index === 1 ? "pl-[12%] font-display font-normal normal-case italic tracking-[-.03em] text-kish-orange" : ""}`}
                initial={reduceMotion ? false : { y: "110%" }}
                animate={reduceMotion ? undefined : { y: 0 }}
                transition={{ duration: 1, delay: 0.25 + index * 0.12, ease: [0.16, 1, 0.3, 1] }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 30 }}
          animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.8 }}
          className="relative z-20 mt-6 max-w-md md:ml-[7%] md:mt-7"
        >
          <p className="text-balance text-base leading-relaxed text-kish-cream/80 md:text-lg">
            Des braises qui crépitent. Un attiéké qui réunit. Et cette sensation d’être exactement où il faut.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="#carte"
              className="group flex items-center gap-5 rounded-full bg-kish-cream px-6 py-4 text-xs font-bold uppercase tracking-[.12em] text-kish-deep transition-colors hover:bg-kish-orange"
            >
              Voir la carte
              <ArrowDown size={17} className="transition-transform group-hover:translate-y-1" />
            </a>
            <button
              type="button"
              onClick={() => openWhatsApp(welcomeMessage, "Les informations du jour")}
              className="flex items-center gap-3 rounded-full border border-kish-cream/30 px-6 py-4 text-xs font-bold uppercase tracking-[.12em] backdrop-blur-md transition-colors hover:bg-kish-cream hover:text-kish-deep"
            >
              <MessageCircle size={17} /> Choisir une ligne
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, rotate: -30, scale: 0.6 }}
          animate={reduceMotion ? undefined : { opacity: 1, rotate: 0, scale: 1 }}
          transition={{ delay: 1.15, duration: 0.8 }}
          className="absolute bottom-[35%] right-[3%] z-20 h-28 w-28 md:bottom-[12%] md:right-[38%] md:h-36 md:w-36"
        >
          <div className="float-slow relative h-full w-full rounded-full bg-kish-orange text-kish-deep shadow-xl">
            <svg viewBox="0 0 120 120" className="spin-slow h-full w-full">
              <defs>
                <path id="heroCircle" d="M60,60 m-42,0 a42,42 0 1,1 84,0 a42,42 0 1,1 -84,0" />
              </defs>
              <text className="fill-current text-[8.5px] font-bold uppercase tracking-[2.2px]">
                <textPath href="#heroCircle">Kishrown Food · Cuisine ivoirienne · Commande WhatsApp · </textPath>
              </text>
            </svg>
            <Flame className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" size={28} />
          </div>
        </motion.div>

        <div className="mt-auto hidden items-end justify-between pt-8 text-[10px] font-medium uppercase tracking-[.2em] text-kish-cream/55 md:flex">
          <span>Abidjan dans l’assiette</span>
          <span className="flex items-center gap-3">Faites défiler <ArrowDown size={14} /></span>
          <span>Le piment ? À votre rythme.</span>
        </div>
      </motion.div>
      <div className="flag-line absolute inset-x-0 bottom-0 z-20 h-1.5" />
    </section>
  );
}

function Ticker() {
  const phrases = ["Attiéké", "Garba", "Foutou", "Kédjénou", "Alloco", "Igname", "Abolo", "Sauce graine", "Gnamakoudji"];
  const content = [...phrases, ...phrases];
  return (
    <div className="overflow-hidden border-b border-kish-deep/10 bg-kish-orange py-4 text-kish-deep" aria-hidden="true">
      <div className="marquee-track">
        {[0, 1].map((group) => (
          <div key={group} className="flex shrink-0 items-center">
            {content.map((phrase, index) => (
              <span key={`${group}-${phrase}-${index}`} className="flex items-center">
                <span className="px-7 font-display text-3xl italic md:px-10 md:text-4xl">{phrase}</span>
                <Sparkles size={17} />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function Manifesto() {
  const values = [
    { number: "01", title: "Le feu", text: "Pour le goût fumé, la peau dorée et les assiettes qui arrivent encore fumantes." },
    { number: "02", title: "Le temps", text: "Pour les sauces qui mijotent, les marinades qui prennent et les repas qui durent." },
    { number: "03", title: "Le partage", text: "Parce qu’un plat se déguste bien. Et qu’à plusieurs, il prend une autre dimension." },
  ];
  return (
    <section className="relative overflow-hidden bg-kish-cream px-5 py-24 md:px-10 md:py-36">
      <div className="orange-grid pointer-events-none absolute inset-y-0 right-0 w-1/3 opacity-60" />
      <div className="relative mx-auto max-w-[1400px]">
        <Reveal>
          <div className="flex items-center gap-4 text-[11px] font-bold uppercase tracking-[.22em] text-kish-orange">
            <span className="h-px w-12 bg-kish-orange" /> Notre manifeste
          </div>
          <h2 className="mt-8 max-w-6xl font-display text-[clamp(3.2rem,7.7vw,7.8rem)] leading-[.92] tracking-[-.045em] text-kish-green">
            Les saveurs d’ici. <span className="italic text-kish-orange">Votre commande, simplement sur WhatsApp.</span>
          </h2>
        </Reveal>
        <div className="mt-20 grid gap-10 md:grid-cols-3 md:gap-8 lg:ml-[18%]">
          {values.map((value, index) => (
            <Reveal key={value.number} delay={index * 0.1}>
              <div className="border-t border-kish-green/25 pt-5">
                <span className="text-xs font-bold text-kish-orange">{value.number}</span>
                <h3 className="mt-10 font-display text-5xl text-kish-green">{value.title}</h3>
                <p className="mt-4 max-w-xs text-sm leading-7 text-kish-green/65">{value.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Signatures({ onAdd }: { onAdd: (id: string) => void }) {
  return (
    <section id="signatures" className="bg-kish-paper px-5 py-24 md:px-10 md:py-32">
      <div className="mx-auto max-w-[1400px]">
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[.22em] text-kish-orange">Les signatures Kishrown</span>
            <h2 className="mt-4 font-display text-6xl leading-none text-kish-green md:text-8xl">Quatre assiettes.<br /><span className="italic">Zéro fausse note.</span></h2>
          </div>
          <p className="max-w-sm text-sm leading-7 text-kish-green/60">Les recettes que l’on commande par réflexe, que l’on fait goûter aux amis et dont on reparle le lendemain.</p>
        </Reveal>

        <div className="mt-16 grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {signatures.map((dish, index) => (
            <Reveal key={dish.id} delay={index * 0.08} className={index % 2 ? "lg:mt-16" : ""}>
              <article className="group">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-kish-green">
                  <img src={dish.image} alt={dish.name} loading="lazy" className="dish-image h-full w-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-kish-deep/75 to-transparent" />
                  <span className="absolute left-4 top-4 rounded-full bg-kish-cream px-3 py-2 text-[9px] font-bold uppercase tracking-[.14em] text-kish-green">{dish.kicker}</span>
                  <button
                    onClick={() => onAdd(dish.id)}
                    className="absolute bottom-4 right-4 grid h-12 w-12 translate-y-2 place-items-center rounded-full bg-kish-orange text-kish-deep opacity-100 transition-all duration-300 hover:rotate-90 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100"
                    aria-label={`Ajouter ${dish.name} au panier`}
                  >
                    <Plus size={21} />
                  </button>
                </div>
                <div className="mt-5 flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-display text-3xl leading-tight text-kish-green">{dish.name}</h3>
                    <p className="mt-3 text-sm leading-6 text-kish-green/60">{dish.description}</p>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-kish-orange">Dès {formatPrice(dish.price)}</span>
                </div>
                <button onClick={() => onAdd(dish.id)} className="mt-5 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.14em] text-kish-green underline decoration-kish-orange/40 underline-offset-4 hover:text-kish-orange md:hidden">Ajouter au panier <Plus size={13} /></button>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const storyScenes = [
  {
    image: "/images/feu-maquis.jpg",
    number: "01",
    kicker: "Le feu",
    title: "Le braisé ne se presse pas.",
    text: "La braise donne le tempo. On retourne, on surveille, on laisse le fumé faire son travail. Le reste peut attendre.",
    input: [0, 0.24, 0.34],
    opacity: [1, 1, 0],
    yOutput: [0, 0, -70],
  },
  {
    image: "/images/kedjenou.jpg",
    number: "02",
    kicker: "Le geste",
    title: "Le kedjenou mijote. Les souvenirs reviennent.",
    text: "Dans le canari, les légumes et le poulet cuisent ensemble. Peu d’artifices, beaucoup de patience, tout le parfum.",
    input: [0.26, 0.37, 0.59, 0.68],
    opacity: [0, 1, 1, 0],
    yOutput: [70, 0, 0, -70],
  },
  {
    image: "/images/table-partage.jpg",
    number: "03",
    kicker: "Le partage",
    title: "On prépare large. Vous partagez où vous voulez.",
    text: "La plus belle assiette est celle qu’on partage avec les siens. La générosité n’est pas une option : c’est le point de départ.",
    input: [0.6, 0.72, 1],
    opacity: [0, 1, 1],
    yOutput: [70, 0, 0],
  },
];

function StoryScene({ scene, progress }: { scene: (typeof storyScenes)[number]; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, scene.input, scene.opacity);
  const y = useTransform(progress, scene.input, scene.yOutput);
  const scale = useTransform(progress, [0, 1], [1.16, 1.02]);
  return (
    <>
      <motion.div className="absolute inset-0" style={{ opacity }}>
        <motion.img src={scene.image} alt="" style={{ scale }} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-kish-deep/45" />
        <div className="absolute inset-0 bg-gradient-to-r from-kish-deep/85 via-kish-deep/25 to-kish-deep/40" />
      </motion.div>
      <motion.div style={{ opacity, y }} className="absolute inset-0 z-10 mx-auto flex max-w-[1500px] items-center px-6 pb-20 pt-28 md:px-12 md:pb-12">
        <div className="max-w-4xl">
          <div className="mb-5 flex items-center gap-4 text-xs font-bold uppercase tracking-[.25em] text-kish-orange">
            <span>{scene.number}</span><span className="h-px w-12 bg-kish-orange" /><span>{scene.kicker}</span>
          </div>
          <h3 className="text-balance font-display text-[clamp(3.4rem,8.2vw,8.5rem)] leading-[.9] tracking-[-.04em] text-kish-cream">{scene.title}</h3>
          <p className="mt-7 max-w-lg text-base leading-7 text-kish-cream/80 md:text-lg">{scene.text}</p>
        </div>
      </motion.div>
    </>
  );
}

function ScrollStory() {
  const ref = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const progressScale = useTransform(scrollYProgress, [0, 1], [0, 1]);
  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const next = value < 0.34 ? 0 : value < 0.68 ? 1 : 2;
    setActive((current) => (current === next ? current : next));
  });

  if (reduceMotion) {
    return (
      <section className="bg-kish-deep px-5 py-20 md:px-10" aria-label="Notre cuisine, du feu au partage">
        <div className="mx-auto grid max-w-[1400px] gap-8">
          {storyScenes.map((scene) => (
            <article key={scene.number} className="overflow-hidden rounded-3xl bg-kish-green text-kish-cream">
              <img src={scene.image} alt="" className="h-72 w-full object-cover" />
              <div className="p-7"><span className="text-xs font-bold text-kish-orange">{scene.number} — {scene.kicker}</span><h3 className="mt-4 font-display text-5xl">{scene.title}</h3><p className="mt-4 leading-7 text-kish-cream/70">{scene.text}</p></div>
            </article>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section ref={ref} className="relative h-[340vh] bg-kish-deep" aria-label="Notre cuisine, du feu au partage">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {storyScenes.map((scene) => <StoryScene key={scene.number} scene={scene} progress={scrollYProgress} />)}
        <div className="absolute bottom-8 right-6 z-20 flex items-center gap-5 md:right-12">
          <div className="relative h-24 w-px bg-kish-cream/25">
            <motion.div style={{ scaleY: progressScale }} className="absolute inset-0 origin-top bg-kish-orange" />
          </div>
          <div className="flex flex-col gap-3">
            {storyScenes.map((scene, index) => (
              <span key={scene.number} className={`text-[10px] font-bold tracking-[.2em] transition-colors ${active === index ? "text-kish-orange" : "text-kish-cream/35"}`}>{scene.number}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function MenuSection({ onAdd }: { onAdd: (id: string, optionIndex: number) => void }) {
  const openWhatsApp = useWhatsApp();
  const [category, setCategory] = useState<(typeof categories)[number]>("Tout");
  const [choices, setChoices] = useState<Record<string, number>>({});
  const [query, setQuery] = useState("");
  const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const needle = normalize(query.trim());
  const filtered = menuItems.filter((item) => {
    const inCategory = category === "Tout" || item.category === category;
    const searchable = normalize(`${item.name} ${item.description} ${item.tags.join(" ")}`);
    return inCategory && (!needle || searchable.includes(needle));
  });
  return (
    <section id="carte" className="bg-kish-cream px-5 py-24 md:px-10 md:py-32">
      <div className="mx-auto max-w-[1400px]">
        <Reveal>
          <div className="grid gap-8 lg:grid-cols-[1fr_.7fr] lg:items-end">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[.22em] text-kish-orange">Kishrown Food · Carte complète des menus</span>
              <h2 className="mt-5 font-display text-[clamp(4.2rem,8vw,8.5rem)] leading-[.86] text-kish-green">Toute l’Ivoire.<br /><span className="italic text-kish-orange">Dans votre assiette.</span></h2>
            </div>
            <div className="max-w-md lg:justify-self-end">
              <p className="text-sm leading-7 text-kish-green/65">La cuisine ivoirienne repose surtout sur le manioc, la banane plantain, l’igname, le riz, le maïs et des sauces riches, souvent relevées au piment et servies avec du poisson, du poulet, du bœuf ou de la viande de brousse.</p>
              <p className="mt-3 text-xs leading-6 text-kish-green/55">Retrouvez tous ces incontournables, de la portion étudiant à la grande formule de partage. Choisissez votre tarif, puis ajoutez le plat au panier.</p>
              <p className="mt-4 border-l-2 border-kish-orange pl-4 text-[11px] leading-5 text-kish-green/60"><strong className="text-kish-green">Le foutou :</strong> une pâte de banane plantain obtenue en pilant du manioc ou de l’igname.</p>
              <div className="mt-5 flex items-center gap-2 text-xs font-semibold text-kish-green"><Leaf size={16} className="text-kish-orange" /> Piment servi à part sur demande</div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="no-scrollbar mt-14 flex gap-2 overflow-x-auto pb-3">
          {categories.map((item) => {
            const count = item === "Tout" ? menuItems.length : menuItems.filter((dish) => dish.category === item).length;
            return (
              <button key={item} onClick={() => setCategory(item)} aria-pressed={category === item} className={`flex shrink-0 items-center gap-3 rounded-full border px-5 py-3 text-xs font-semibold transition-all ${category === item ? "border-kish-green bg-kish-green text-kish-cream" : "border-kish-green/20 text-kish-green hover:border-kish-orange"}`}>
                {item === "Spécialités & grillades" ? "Spécialités, tubercules & grillades" : item}<span className={`text-[9px] ${category === item ? "text-kish-orange" : "text-kish-green/45"}`}>{count}</span>
              </button>
            );
          })}
        </Reveal>

        <div className="mt-5 flex flex-col gap-3 rounded-2xl bg-kish-paper p-3 sm:flex-row sm:items-center">
          <Search size={19} className="ml-3 shrink-0 text-kish-orange" />
          <label htmlFor="menu-search" className="sr-only">Rechercher un plat</label>
          <input id="menu-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher garba, igname, sauce graine, bissap…" className="min-w-0 flex-1 bg-transparent px-1 py-2 text-sm text-kish-green outline-none placeholder:text-kish-green/40" />
          <span className="shrink-0 px-3 text-[10px] font-bold uppercase tracking-[.12em] text-kish-green/45">{filtered.length} résultat{filtered.length > 1 ? "s" : ""}</span>
        </div>

        <motion.div layout className="mt-8 grid border-t border-kish-green/20 md:grid-cols-2 md:gap-x-12">
          <AnimatePresence mode="popLayout" initial={false}>
            {filtered.map((item) => {
              const selectedIndex = choices[item.id] ?? 0;
              const selectedOption = item.options[selectedIndex];
              return (
                <motion.article layout key={item.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.35 }} className="group border-b border-kish-green/20 py-7">
                  <div className="flex items-start gap-4">
                    <div className="h-24 w-20 shrink-0 overflow-hidden rounded-2xl bg-kish-green sm:h-28 sm:w-24">
                      <img src={getDishImage(item)} alt={`${item.name} — présentation Kishrown`} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-[1.65rem] leading-tight text-kish-green">{item.name}</h3>
                            {item.signature && <span className="rounded-full bg-kish-orange/15 px-2 py-1 text-[8px] font-bold uppercase tracking-[.12em] text-kish-orange">Signature</span>}
                          </div>
                          <p className="mt-2 max-w-md text-[12px] leading-5 text-kish-green/60">{item.description}</p>
                        </div>
                        <span className="shrink-0 whitespace-nowrap pt-1 text-xs font-bold text-kish-orange">{selectedOption ? formatPrice(selectedOption.price) : "Tarif à préciser"}</span>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1">{item.tags.map((tag) => <span key={tag} className="text-[9px] font-semibold uppercase tracking-[.1em] text-kish-green/45">{tag}</span>)}</div>
                    </div>
                  </div>
                  {item.note && <p className="mt-4 rounded-xl bg-kish-orange/10 p-3 text-[11px] leading-5 text-kish-green/65">{item.note}</p>}
                  <div className="mt-5 flex items-center gap-2">
                    {item.priceOnRequest ? (
                      <button type="button" onClick={() => openWhatsApp(`Bonjour ${BRAND},\n\nJe consulte votre carte et le plat « ${item.name} » m’intéresse.\n\nPouvez-vous m’indiquer son tarif du jour, le contenu de la portion et les accompagnements disponibles ?\n\nMerci de me préciser également le délai de préparation.`, `Tarif · ${item.name}`)} className="flex flex-1 items-center justify-between rounded-full border border-kish-orange px-5 py-3 text-[10px] font-bold uppercase tracking-[.1em] text-kish-green transition-colors hover:bg-kish-orange">Demander le tarif <ArrowUpRight size={16} /></button>
                    ) : (
                      <>
                        <label className="sr-only" htmlFor={`option-${item.id}`}>Choisir la formule pour {item.name}</label>
                        <select id={`option-${item.id}`} value={selectedIndex} onChange={(event) => setChoices((current) => ({ ...current, [item.id]: Number(event.target.value) }))} className="min-w-0 flex-1 rounded-full border border-kish-green/20 bg-kish-paper px-4 py-3 text-[11px] font-semibold text-kish-green outline-none transition-colors focus:border-kish-orange">
                          {item.options.map((option, optionIndex) => <option key={`${option.label}-${option.price}-${optionIndex}`} value={optionIndex}>{option.label !== "Formule" ? `${option.label} · ` : "Formule · "}{formatPrice(option.price)}</option>)}
                        </select>
                        <button onClick={() => onAdd(item.id, selectedIndex)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-kish-green text-kish-cream transition-all hover:rotate-90 hover:bg-kish-orange hover:text-kish-deep" aria-label={`Ajouter ${item.name}, ${selectedOption.label}, ${formatPrice(selectedOption.price)} au panier`}><Plus size={18} /></button>
                      </>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
        {filtered.length === 0 && <div className="border-b border-kish-green/20 py-16 text-center"><h3 className="font-display text-4xl text-kish-green">Cette envie ne figure pas dans la recherche.</h3><p className="mt-3 text-sm text-kish-green/55">Essayez un autre mot ou revenez à l’ensemble de la carte.</p><button onClick={() => { setQuery(""); setCategory("Tout"); }} className="mt-5 rounded-full bg-kish-green px-5 py-3 text-[10px] font-bold uppercase tracking-[.1em] text-kish-cream">Voir toute la carte</button></div>}
        <div className="mt-7 flex flex-col justify-between gap-3 text-[11px] leading-5 text-kish-green/50 sm:flex-row">
          <span>Prix en francs CFA. Disponibilité et contenu des formules confirmés par l’équipe.</span>
          <span>Une allergie ? Signalez-la dans les notes de commande.</span>
        </div>
      </div>
    </section>
  );
}

function TerroirGallery() {
  const chapters = [
    {
      image: "/images/sauces-foutou.jpg",
      eyebrow: "Pâtes & sauces",
      title: "Piler. Mijoter. Transmettre.",
      text: "Foutou, placali, sauce graine ou gombo séché : la texture appelle la sauce, et la sauce raconte le geste.",
    },
    {
      image: "/images/tubercules-grillades.jpg",
      eyebrow: "Tubercules & grillades",
      title: "L’igname a le sens du partage.",
      text: "Bouillie ou frite, accompagnée de poisson ou de poulet : le tubercule devient tour à tour croustillant, fondant et généreux.",
    },
    {
      image: "/images/boissons-terroir.jpg",
      eyebrow: "Fraîcheur du terroir",
      title: "Le terroir se boit aussi.",
      text: "Bissap floral, gnamakoudji franc, tamarin acidulé ou dégué crémeux : chaque gorgée a sa propre personnalité.",
    },
  ];
  return (
    <section className="bg-kish-deep px-5 py-24 text-kish-cream md:px-10 md:py-32">
      <div className="mx-auto max-w-[1400px]">
        <Reveal className="grid gap-7 lg:grid-cols-[1fr_.6fr] lg:items-end">
          <div><span className="text-[11px] font-bold uppercase tracking-[.22em] text-kish-orange">Les produits prennent la parole</span><h2 className="mt-5 max-w-4xl font-display text-[clamp(3.8rem,7.4vw,7.8rem)] leading-[.9]">Le terroir n’est pas un décor. <span className="italic text-kish-orange">C’est le début de chaque recette.</span></h2></div>
          <p className="max-w-md text-sm leading-7 text-kish-cream/60">Regarder les produits, reconnaître les textures, choisir son assiette : la carte Kishrown se découvre d’abord avec les yeux.</p>
        </Reveal>
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {chapters.map((chapter, index) => (
            <Reveal key={chapter.title} delay={index * 0.1} className={index === 1 ? "md:mt-16" : ""}>
              <article className="group">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem]"><img src={chapter.image} alt={chapter.title} loading="lazy" className="dish-image h-full w-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-kish-deep/70 via-transparent to-transparent" /><span className="absolute bottom-5 left-5 rounded-full border border-kish-cream/30 px-4 py-2 text-[9px] font-bold uppercase tracking-[.15em] backdrop-blur-md">{chapter.eyebrow}</span></div>
                <h3 className="mt-6 font-display text-4xl leading-[.95] text-kish-cream">{chapter.title}</h3><p className="mt-4 text-sm leading-7 text-kish-cream/55">{chapter.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Story() {
  return (
    <section id="histoire" className="relative overflow-hidden bg-kish-orange px-5 py-24 text-kish-deep md:px-10 md:py-32">
      <div className="korhogo-pattern pointer-events-none absolute inset-0 opacity-10" />
      <div className="relative mx-auto grid max-w-[1400px] gap-14 lg:grid-cols-2 lg:items-center">
        <Reveal className="relative">
          <div className="relative aspect-[4/5] max-h-[720px] overflow-hidden rounded-[2rem]">
            <img src="/images/alloco.jpg" alt="Alloco, bananes plantains caramélisées" loading="lazy" className="h-full w-full object-cover" />
          </div>
          <motion.div initial={{ rotate: -12, scale: 0 }} whileInView={{ rotate: -7, scale: 1 }} viewport={{ once: true }} transition={{ type: "spring", delay: 0.3 }} className="absolute -bottom-5 -right-2 max-w-[210px] rounded-2xl bg-kish-cream p-6 shadow-2xl md:-right-8">
            <p className="font-display text-4xl leading-[.9] text-kish-green">L’alloco se partage… si vous voulez.</p>
            <p className="mt-3 text-xs font-semibold text-kish-orange">Enfin… seulement avec les vrais.</p>
          </motion.div>
        </Reveal>
        <Reveal delay={0.12} className="lg:pl-10">
          <span className="text-[11px] font-bold uppercase tracking-[.22em]">L’esprit Kishrown</span>
          <h2 className="mt-6 font-display text-[clamp(4rem,7vw,7.2rem)] leading-[.88] tracking-[-.04em]">Une cuisine avec <span className="italic">de l’accent.</span></h2>
          <p className="mt-8 max-w-lg text-lg leading-8 text-kish-deep/75">Kishrown Food met les saveurs ivoiriennes au cœur de chaque commande. Du manioc à l’igname, de la banane plantain au maïs, chaque produit raconte un terroir, un geste et une envie de partager.</p>
          <p className="mt-5 max-w-lg text-sm leading-7 text-kish-deep/65">Notre ambition : faire voyager les traditions sans les figer. Le garba garde sa franchise, le kédjénou son parfum d’étouffée, les sauces leur temps de mijotage — et chacun choisit son niveau de piment.</p>
          <div className="mt-10 grid grid-cols-2 gap-6 border-t border-kish-deep/20 pt-7">
            <div><Flame size={24} /><h3 className="mt-4 font-bold">Du goût, pas des raccourcis</h3><p className="mt-2 text-xs leading-6 text-kish-deep/60">Mariner, mijoter, griller : chaque geste a sa raison.</p></div>
            <div><Utensils size={24} /><h3 className="mt-4 font-bold">Des assiettes qui invitent</h3><p className="mt-2 text-xs leading-6 text-kish-deep/60">Servir copieusement, laisser chacun piocher, recommencer.</p></div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function GroupOrders() {
  const openWhatsApp = useWhatsApp();
  const [people, setPeople] = useState(12);
  const [date, setDate] = useState("");
  const [occasion, setOccasion] = useState("Repas de famille");
  const [note, setNote] = useState("");
  const message = `Bonjour ${BRAND},\n\nJe souhaite préparer une commande groupée Kishrown Food.\n\nMA DEMANDE\nOccasion : ${occasion}\nNombre de personnes : environ ${people}\nDate souhaitée : ${date || "à convenir"}\nPlats ou formules souhaités : ${note || "à définir avec vous"}\n\nPouvez-vous me conseiller sur les quantités, confirmer les disponibilités et m’indiquer le montant, le délai et les possibilités de remise de la commande (retrait ou livraison, selon disponibilité) ?\n\nCette demande ne vaut pas confirmation : j’attends votre réponse WhatsApp avant de valider.\n\nMerci.`;

  return (
    <section id="commandes-groupees" className="bg-kish-paper px-5 py-24 md:px-10 md:py-32">
      <div className="mx-auto max-w-[1400px]">
        <Reveal className="grid gap-8 lg:grid-cols-[1fr_.65fr] lg:items-end">
          <div><span className="text-[11px] font-bold uppercase tracking-[.22em] text-kish-orange">Famille · Fête · Équipe</span><h2 className="mt-5 font-display text-[clamp(3.8rem,7.2vw,7.4rem)] leading-[.9] text-kish-green">Plus nombreux ?<br /><span className="italic text-kish-orange">On voit ça ensemble.</span></h2></div>
          <p className="max-w-md text-sm leading-7 text-kish-green/60">Pour une commande en quantité, dites-nous combien vous serez et ce qui vous ferait plaisir. Nous échangeons directement avec vous sur WhatsApp, sans tarif de groupe inventé ni formule imposée.</p>
        </Reveal>

        <Reveal className="mt-12 rounded-[2rem] bg-kish-cream p-6 md:p-9">
          <div className="grid items-end gap-8 md:grid-cols-[1fr_220px]">
            <div>
              <div className="flex items-center justify-between"><label htmlFor="group-people" className="text-xs font-bold uppercase tracking-[.12em] text-kish-green">Nombre de personnes</label><output htmlFor="group-people" className="font-display text-4xl text-kish-orange">{people}</output></div>
              <input id="group-people" type="range" min="4" max="80" step="2" value={people} onChange={(event) => setPeople(Number(event.target.value))} className="mt-5 w-full accent-kish-orange" />
              <div className="mt-2 flex justify-between text-[10px] text-kish-green/45"><span>4 personnes</span><span>80 personnes</span></div>
            </div>
            <div><label htmlFor="group-date" className="text-xs font-bold uppercase tracking-[.12em] text-kish-green">Date souhaitée</label><input id="group-date" type="date" min={new Date().toISOString().split("T")[0]} value={date} onChange={(event) => setDate(event.target.value)} className="mt-3 w-full border-b border-kish-green/25 bg-transparent py-3 text-sm text-kish-green outline-none focus:border-kish-orange" /></div>
          </div>
          <div className="mt-7 grid gap-7 border-t border-kish-green/15 pt-7 md:grid-cols-2">
            <label className="text-[10px] font-bold uppercase tracking-[.12em] text-kish-green/60">Occasion<select value={occasion} onChange={(event) => setOccasion(event.target.value)} className="mt-3 w-full border-b border-kish-green/20 bg-transparent py-3 text-sm normal-case tracking-normal text-kish-green outline-none focus:border-kish-orange"><option>Repas de famille</option><option>Fête ou célébration</option><option>Équipe ou association</option><option>Autre commande groupée</option></select></label>
            <label className="text-[10px] font-bold uppercase tracking-[.12em] text-kish-green/60">Vos envies<textarea rows={2} value={note} onChange={(event) => setNote(event.target.value)} className="mt-3 w-full resize-none border-b border-kish-green/20 bg-transparent py-3 text-sm normal-case tracking-normal text-kish-green outline-none focus:border-kish-orange" placeholder="Plats préférés, allergies, accompagnements…" /></label>
          </div>
          <div className="mt-7 flex flex-col gap-4 border-t border-kish-green/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-lg text-[11px] leading-5 text-kish-green/50">Disponibilités, portions, tarif et modalités de retrait ou de livraison sont confirmés par l’équipe avant validation.</p>
            <button type="button" onClick={() => openWhatsApp(message, "Préparer une commande groupée")} className="flex shrink-0 items-center justify-center gap-3 rounded-full bg-kish-orange px-6 py-4 text-xs font-bold uppercase tracking-[.1em] text-kish-deep transition-transform hover:-translate-y-1">Choisir une ligne WhatsApp <ArrowUpRight size={17} /></button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function OrderGuide() {
  const openWhatsApp = useWhatsApp();
  const steps = [
    { number: "01", title: "Composez votre panier", text: "Choisissez vos plats et le tarif de chaque formule. Ajoutez les quantités et vos précisions." },
    { number: "02", title: "Choisissez une ligne", text: "Le bouton WhatsApp vous laisse sélectionner l’un des trois numéros de Kishrown Food." },
    { number: "03", title: "Confirmez ensemble", text: "L’équipe confirme disponibilité, montant final, délai et modalités de retrait ou de livraison." },
  ];
  return (
    <section id="comment-commander" className="relative overflow-hidden bg-kish-deep px-5 py-24 text-kish-cream md:px-10 md:py-32">
      <div className="absolute -right-32 -top-40 h-[34rem] w-[34rem] rounded-full border-[65px] border-kish-orange/10" />
      <div className="relative mx-auto max-w-[1400px]">
        <Reveal>
          <span className="text-[11px] font-bold uppercase tracking-[.22em] text-kish-orange">Tout se passe sur WhatsApp</span>
          <h2 className="mt-6 max-w-5xl font-display text-[clamp(3.8rem,7.5vw,7.8rem)] leading-[.9]">Votre envie. Votre panier. <span className="italic text-kish-orange">Votre WhatsApp.</span></h2>
          <p className="mt-6 max-w-xl text-sm leading-7 text-kish-cream/60">Kishrown Food n’a pas encore de local ouvert au public. Préparez votre commande en ligne ; l’équipe vous répond pour confirmer les disponibilités et les modalités de remise.</p>
        </Reveal>
        <div className="mt-16 grid gap-9 md:grid-cols-3 md:gap-8">
          {steps.map((step, index) => (
            <Reveal key={step.number} delay={index * 0.08}>
              <article className="border-t border-kish-cream/20 pt-5">
                <span className="text-xs font-bold text-kish-orange">{step.number}</span>
                <h3 className="mt-8 font-display text-3xl leading-tight md:text-4xl">{step.title}</h3>
                <p className="mt-4 max-w-sm text-sm leading-7 text-kish-cream/55">{step.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-12 flex flex-col gap-5 border-t border-kish-cream/15 pt-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-lg text-xs leading-6 text-kish-cream/45">Retrait ou livraison : indiquez votre préférence. La possibilité, la zone desservie, les frais et le délai sont à confirmer sur WhatsApp.</p>
          <button type="button" onClick={() => openWhatsApp(welcomeMessage, "Une question avant de commander")} className="flex shrink-0 items-center justify-center gap-3 rounded-full bg-kish-orange px-6 py-4 text-xs font-bold uppercase tracking-[.1em] text-kish-deep transition-transform hover:-translate-y-1"><MessageCircle size={17} />Choisir une ligne</button>
        </Reveal>
      </div>
    </section>
  );
}

function FAQ() {
  const openWhatsApp = useWhatsApp();
  const [open, setOpen] = useState(0);
  return (
    <section id="infos" className="bg-kish-cream px-5 py-24 md:px-10 md:py-32">
      <div className="mx-auto grid max-w-[1300px] gap-14 lg:grid-cols-[.65fr_1fr] lg:gap-24">
        <Reveal><span className="text-[11px] font-bold uppercase tracking-[.22em] text-kish-orange">Avant de commander</span><h2 className="mt-5 font-display text-6xl leading-[.9] text-kish-green md:text-8xl">On vous dit <span className="italic">tout.</span></h2><p className="mt-7 max-w-sm text-sm leading-7 text-kish-green/60">Une question sur un plat, un tarif ou les modalités de réception ? Écrivez-nous directement sur WhatsApp.</p><button type="button" onClick={() => openWhatsApp(`Bonjour ${BRAND},\n\nJ’ai consulté votre carte et j’aimerais un conseil avant de commander.\n\nPouvez-vous m’aider à choisir les plats ou les portions qui correspondent à mon envie ?\n\nMerci de me confirmer les disponibilités et les options de retrait ou livraison.`, "Un conseil sur la carte")} className="mt-7 inline-flex items-center gap-3 border-b border-kish-orange pb-2 text-xs font-bold uppercase tracking-[.1em] text-kish-green">Poser ma question <ArrowUpRight size={16} /></button></Reveal>
        <Reveal delay={0.1}>
          <div className="border-t border-kish-green/20">
            {faqs.map((item, index) => (
              <div key={item.question} className="border-b border-kish-green/20">
                <button onClick={() => setOpen(open === index ? -1 : index)} aria-expanded={open === index} className="flex w-full items-center justify-between gap-5 py-6 text-left"><span className="font-display text-2xl text-kish-green md:text-3xl">{item.question}</span><motion.span animate={{ rotate: open === index ? 180 : 0 }} className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${open === index ? "bg-kish-orange text-kish-deep" : "border border-kish-green/20 text-kish-green"}`}><ChevronDown size={17} /></motion.span></button>
                <AnimatePresence initial={false}>
                  {open === index && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35 }} className="overflow-hidden"><p className="max-w-2xl pb-7 pr-12 text-sm leading-7 text-kish-green/65">{item.answer}</p></motion.div>}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function FinalCTA() {
  return (
    <section className="relative min-h-[75svh] overflow-hidden bg-kish-green">
      <motion.img initial={{ scale: 1.15 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }} src="/images/table-partage.jpg" alt="Repas ivoirien partagé à la maison" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-kish-deep/65" />
      <Reveal className="relative z-10 mx-auto flex min-h-[75svh] max-w-[1400px] flex-col items-center justify-center px-5 py-24 text-center text-kish-cream">
        <span className="text-[11px] font-bold uppercase tracking-[.24em] text-kish-orange">Le goût d’ici, où vous voulez</span>
        <h2 className="mt-7 max-w-5xl text-balance font-display text-[clamp(4.5rem,10vw,10rem)] leading-[.82]">Vos saveurs préférées.<br /><span className="italic text-kish-orange">Un WhatsApp et c’est parti.</span></h2>
        <div className="mt-10 flex flex-wrap justify-center gap-3"><a href="#carte" className="rounded-full bg-kish-orange px-7 py-4 text-xs font-bold uppercase tracking-[.12em] text-kish-deep transition-transform hover:-translate-y-1">Composer ma commande</a><a href={`tel:${PHONE_1_LINK}`} className="flex items-center gap-3 rounded-full border border-kish-cream/40 px-7 py-4 text-xs font-bold uppercase tracking-[.12em] transition-colors hover:bg-kish-cream hover:text-kish-deep"><Phone size={16} />{PHONE_1}</a></div>
      </Reveal>
    </section>
  );
}

function Footer() {
  const openWhatsApp = useWhatsApp();
  return (
    <footer className="bg-kish-deep px-5 pb-8 pt-16 text-kish-cream md:px-10">
      <div className="mx-auto max-w-[1400px]">
        <div className="grid gap-12 border-b border-kish-cream/15 pb-14 md:grid-cols-2 lg:grid-cols-4">
          <div><Logo light /><p className="mt-6 max-w-xs text-sm leading-7 text-kish-cream/50">La cuisine ivoirienne, généreuse et authentique, à commander simplement par WhatsApp.</p></div>
          <div><h3 className="text-[10px] font-bold uppercase tracking-[.18em] text-kish-orange">Explorez</h3><div className="mt-5 flex flex-col gap-3 text-sm text-kish-cream/70"><a href="#signatures" className="hover:text-kish-orange">Nos signatures</a><a href="#carte" className="hover:text-kish-orange">La carte</a><a href="#commandes-groupees" className="hover:text-kish-orange">Commandes groupées</a><a href="#comment-commander" className="hover:text-kish-orange">Comment commander</a></div></div>
          <div><h3 className="text-[10px] font-bold uppercase tracking-[.18em] text-kish-orange">Parlons-nous</h3><div className="mt-5 flex flex-col gap-3 text-sm text-kish-cream/70"><a href={`tel:${PHONE_1_LINK}`} className="hover:text-kish-orange">{PHONE_1}</a><a href={`tel:${PHONE_2_LINK}`} className="hover:text-kish-orange">{PHONE_2}</a><a href={`tel:${PHONE_3_LINK}`} className="hover:text-kish-orange">{PHONE_3}</a><button type="button" onClick={() => openWhatsApp(welcomeMessage, "Écrire à Kishrown")} className="flex items-center gap-2 text-left hover:text-kish-orange"><MessageCircle size={15} />Choisir une ligne WhatsApp</button></div></div>
          <div><h3 className="text-[10px] font-bold uppercase tracking-[.18em] text-kish-orange">Commande & remise</h3><p className="mt-5 text-sm leading-7 text-kish-cream/60">Kishrown Food ne dispose pas encore de local ouvert au public. L’équipe vous confirme sur WhatsApp les modalités possibles de retrait ou livraison, la zone, les frais et le délai.</p><button type="button" onClick={() => openWhatsApp(`Bonjour ${BRAND},\n\nJe souhaite connaître les modalités pour recevoir une commande.\n\nPouvez-vous me confirmer si un retrait ou une livraison est possible dans ma zone, ainsi que les frais éventuels et le délai ?\n\nMerci.`, "Modalités de retrait ou de livraison")} className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-kish-orange">Vérifier les modalités <ArrowUpRight size={15} /></button></div>
        </div>
        <div className="flex flex-col gap-3 pt-7 text-[10px] uppercase tracking-[.12em] text-kish-cream/35 sm:flex-row sm:items-center sm:justify-between"><span>© {new Date().getFullYear()} Kishrown Food</span><span>Orange · Blanc · Vert — et beaucoup de goût</span></div>
      </div>
    </footer>
  );
}

function CartDrawer({
  open,
  onClose,
  cart,
  updateQuantity,
  clearCart,
}: {
  open: boolean;
  onClose: () => void;
  cart: Cart;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
}) {
  const openWhatsApp = useWhatsApp();
  const [mode, setMode] = useState("À convenir avec l’équipe");
  const [name, setName] = useState("");
  const [time, setTime] = useState("Dès que possible");
  const [deliveryArea, setDeliveryArea] = useState("");
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState(false);
  const lines = Object.entries(cart).reduce<CartLine[]>((result, [key, quantity]) => {
    const [itemId, rawOptionIndex] = key.split(":");
    const optionIndex = Number(rawOptionIndex);
    const item = menuItems.find((dish) => dish.id === itemId);
    const option = item?.options[optionIndex];
    if (item && option && Number.isFinite(quantity) && quantity > 0) {
      result.push({ key, item, option, quantity });
    }
    return result;
  }, []);
  const total = lines.reduce((sum, line) => sum + line.option.price * line.quantity, 0);
  const summary = `Bonjour ${BRAND},\n\nJe souhaite vérifier la disponibilité de la commande suivante avant de la valider.\n\nMA SÉLECTION\n${lines.map((line, index) => `${index + 1}. ${line.item.name}\n   Quantité : ${line.quantity}\n   Formule : ${line.option.label !== "Formule" ? `${line.option.label} · ` : ""}${formatPrice(line.option.price)} / unité\n   Sous-total : ${formatPrice(line.option.price * line.quantity)}`).join("\n\n")}\n\nORGANISATION\nTotal estimé sur le site : ${formatPrice(total)}\nRéception souhaitée : ${mode}\n${mode.includes("livraison") && deliveryArea ? `Zone ou adresse de livraison : ${deliveryArea}\n` : ""}Horaire souhaité : ${time}\nNom : ${name || "à préciser dans la conversation"}\nPrécisions : ${note || "aucune"}\n\nMerci de me confirmer la disponibilité des plats, le contenu des formules, le montant final et le délai. Merci de confirmer également si le retrait ou la livraison est possible${mode.includes("livraison") && deliveryArea ? ` à ${deliveryArea}` : " dans ma zone"}, ainsi que les frais éventuels.\n\nJ’attends votre confirmation avant de considérer cette commande comme validée.`;

  const copyOrder = async () => {
    try {
      await navigator.clipboard.writeText(summary);
    } catch {
      const area = document.createElement("textarea");
      area.value = summary;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60]">
          <motion.button aria-label="Fermer le panier" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 h-full w-full cursor-default bg-kish-deep/70 backdrop-blur-sm" />
          <motion.aside role="dialog" aria-modal="true" aria-label="Votre commande" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} className="absolute inset-y-0 right-0 flex w-full max-w-lg flex-col bg-kish-paper shadow-2xl">
            <div className="flex items-center justify-between border-b border-kish-green/15 px-6 py-5 md:px-8"><div><span className="text-[10px] font-bold uppercase tracking-[.18em] text-kish-orange">Votre commande</span><h2 className="mt-1 font-display text-4xl text-kish-green">Le panier a faim.</h2></div><button autoFocus onClick={onClose} className="grid h-11 w-11 place-items-center rounded-full border border-kish-green/20 text-kish-green hover:bg-kish-green hover:text-kish-cream" aria-label="Fermer"><X size={20} /></button></div>
            <div className="flex-1 overflow-y-auto px-6 py-6 md:px-8">
              {lines.length === 0 ? (
                <div className="flex h-full min-h-80 flex-col items-center justify-center text-center"><span className="grid h-20 w-20 place-items-center rounded-full bg-kish-cream text-kish-orange"><ShoppingBag size={30} /></span><h3 className="mt-6 font-display text-4xl text-kish-green">Encore un peu vide ici.</h3><p className="mt-3 max-w-xs text-sm leading-6 text-kish-green/55">Un garba, un kedjenou, peut-être un alloco ? La carte n’attend que vous.</p><button onClick={onClose} className="mt-6 rounded-full bg-kish-green px-6 py-3 text-xs font-bold uppercase tracking-[.1em] text-kish-cream">Découvrir la carte</button></div>
              ) : (
                <>
                  <div className="space-y-5">
                    {lines.map((line) => (
                      <motion.div layout key={line.key} className="flex gap-4 border-b border-kish-green/15 pb-5">
                        <div className="min-w-0 flex-1">
                          <h3 className="font-display text-2xl text-kish-green">{line.item.name}</h3>
                          <p className="mt-1 text-xs leading-5 text-kish-green/50">{line.option.label !== "Formule" ? `${line.option.label} · ` : ""}{formatPrice(line.option.price)} / formule</p>
                          <div className="mt-3 flex items-center gap-3"><button onClick={() => updateQuantity(line.key, line.quantity - 1)} className="grid h-8 w-8 place-items-center rounded-full border border-kish-green/20 text-kish-green" aria-label={`Retirer une portion de ${line.item.name}`}><Minus size={13} /></button><span className="min-w-4 text-center text-sm font-bold text-kish-green">{line.quantity}</span><button onClick={() => updateQuantity(line.key, line.quantity + 1)} className="grid h-8 w-8 place-items-center rounded-full bg-kish-green text-kish-cream" aria-label={`Ajouter une portion de ${line.item.name}`}><Plus size={13} /></button></div>
                        </div>
                        <div className="flex flex-col items-end justify-between gap-5"><span className="whitespace-nowrap text-xs font-bold text-kish-green">{formatPrice(line.option.price * line.quantity)}</span><button onClick={() => updateQuantity(line.key, 0)} className="text-kish-green/35 hover:text-kish-orange" aria-label={`Supprimer ${line.item.name}`}><Trash2 size={16} /></button></div>
                      </motion.div>
                    ))}
                  </div>
                  <label className="mt-7 block text-[10px] font-bold uppercase tracking-[.12em] text-kish-green/55">Réception souhaitée<select value={mode} onChange={(event) => setMode(event.target.value)} className="mt-2 w-full border-b border-kish-green/20 bg-transparent py-3 text-sm normal-case tracking-normal text-kish-green outline-none focus:border-kish-orange"><option>À convenir avec l’équipe</option><option>Je souhaite demander une livraison (à confirmer)</option><option>Je souhaite demander un retrait (à confirmer)</option></select></label>
                  {mode.includes("livraison") && <label className="mt-5 block text-[10px] font-bold uppercase tracking-[.12em] text-kish-green/55">Votre zone ou adresse de livraison<input value={deliveryArea} onChange={(event) => setDeliveryArea(event.target.value)} className="mt-2 w-full border-b border-kish-green/20 bg-transparent py-3 text-sm normal-case tracking-normal text-kish-green outline-none focus:border-kish-orange" placeholder="Commune ou quartier, à confirmer avec l’équipe" autoComplete="street-address" /></label>}
                  <div className="mt-6 grid gap-4 sm:grid-cols-2"><label className="text-[10px] font-bold uppercase tracking-[.12em] text-kish-green/55">Votre nom (facultatif)<input value={name} onChange={(e) => setName(e.target.value)} className="mt-2 w-full border-b border-kish-green/20 bg-transparent py-2 text-sm text-kish-green outline-none focus:border-kish-orange" placeholder="Votre nom" /></label><label className="text-[10px] font-bold uppercase tracking-[.12em] text-kish-green/55">Pour quand ?<select value={time} onChange={(e) => setTime(e.target.value)} className="mt-2 w-full border-b border-kish-green/20 bg-transparent py-2 text-sm text-kish-green outline-none focus:border-kish-orange"><option>Dès que possible</option><option>Dans 30 minutes</option><option>Dans 1 heure</option><option>À préciser sur WhatsApp</option></select></label></div>
                  <label className="mt-5 block text-[10px] font-bold uppercase tracking-[.12em] text-kish-green/55">Notes<textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} className="mt-2 w-full resize-none border-b border-kish-green/20 bg-transparent py-2 text-sm text-kish-green outline-none focus:border-kish-orange" placeholder="Piment à part, allergie, précision…" /></label>
                  <button onClick={clearCart} className="mt-5 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.1em] text-kish-green/40 hover:text-kish-orange"><Trash2 size={13} />Vider le panier</button>
                </>
              )}
            </div>
            {lines.length > 0 && <div className="border-t border-kish-green/15 bg-kish-cream px-6 py-5 md:px-8"><div className="flex items-end justify-between"><span className="text-xs text-kish-green/55">Total estimé</span><span className="font-display text-4xl text-kish-green">{formatPrice(total)}</span></div><button type="button" onClick={() => openWhatsApp(summary, "Votre récapitulatif de commande")} className="mt-4 flex w-full items-center justify-between rounded-full bg-kish-orange px-6 py-4 text-xs font-bold uppercase tracking-[.1em] text-kish-deep transition-transform hover:-translate-y-0.5">Choisir une ligne WhatsApp <ArrowUpRight size={18} /></button><button onClick={copyOrder} className="mt-3 flex w-full items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-[.1em] text-kish-green/60 hover:text-kish-orange">{copied ? <Check size={14} /> : <Copy size={14} />}{copied ? "Récapitulatif copié" : "Copier le récapitulatif"}</button><p className="mt-3 text-center text-[9px] leading-4 text-kish-green/45">Aucun paiement en ligne. Disponibilité, montant final et délai confirmés par l’équipe.</p></div>}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

function ContactChooser({ request, onClose }: { request: ContactRequest | null; onClose: () => void }) {
  return (
    <AnimatePresence>
      {request && (
        <div className="fixed inset-0 z-[90] grid place-items-center overflow-y-auto p-4 sm:p-6">
          <motion.button aria-label="Fermer le choix des numéros" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 h-full w-full cursor-default bg-kish-deep/80 backdrop-blur-md" />
          <motion.div role="dialog" aria-modal="true" aria-labelledby="contact-title" initial={{ opacity: 0, y: 40, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 30, scale: 0.97 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }} className="relative my-auto w-full max-w-xl overflow-hidden rounded-[2rem] bg-kish-paper shadow-2xl">
            <div className="flag-line h-1.5" />
            <div className="p-6 sm:p-9">
              <div className="flex items-start justify-between gap-5">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[.18em] text-kish-orange">{request.subject}</span>
                  <h2 id="contact-title" className="mt-3 font-display text-4xl leading-[.95] text-kish-green sm:text-5xl">Choisissez votre ligne WhatsApp.</h2>
                </div>
                <button autoFocus onClick={onClose} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-kish-green/20 text-kish-green transition-colors hover:bg-kish-green hover:text-kish-cream" aria-label="Fermer"><X size={19} /></button>
              </div>
              <p className="mt-5 text-sm leading-6 text-kish-green/60">Votre message est prêt. Sélectionnez un numéro : la conversation WhatsApp correspondante s’ouvrira directement.</p>
              <div className="mt-7 space-y-3">
                {whatsappContacts.map((contact, index) => (
                  <motion.a key={contact.whatsapp} href={whatsappUrl(request.message, contact.whatsapp)} target="_blank" rel="noreferrer" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.12 + index * 0.07 }} className="group flex items-center gap-4 rounded-2xl border border-kish-green/15 p-4 transition-all hover:border-kish-orange hover:bg-kish-orange/10">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-kish-green text-kish-cream transition-colors group-hover:bg-kish-orange group-hover:text-kish-deep"><MessageCircle size={20} /></span>
                    <span className="min-w-0 flex-1"><span className="block text-[9px] font-bold uppercase tracking-[.16em] text-kish-orange">{contact.label}</span><span className="mt-1 block text-base font-bold text-kish-green">{contact.display}</span></span>
                    <ArrowUpRight size={20} className="shrink-0 text-kish-green transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
                  </motion.a>
                ))}
              </div>
              <details className="group mt-6 rounded-2xl bg-kish-cream p-4">
                <summary className="cursor-pointer list-none text-[10px] font-bold uppercase tracking-[.12em] text-kish-green/65">Relire le message préparé</summary>
                <pre className="mt-4 max-h-44 overflow-y-auto whitespace-pre-wrap font-sans text-[11px] leading-5 text-kish-green/60">{request.message}</pre>
              </details>
              <p className="mt-5 text-center text-[10px] leading-5 text-kish-green/45">Vous pourrez encore relire et modifier le message dans WhatsApp avant de l’envoyer.</p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default function App() {
  const [cart, setCart] = useState<Cart>(() => {
    try {
      const saved = window.localStorage.getItem("kishrown-cart");
      if (!saved) return {};
      const parsed: unknown = JSON.parse(saved);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
      return Object.entries(parsed as Record<string, unknown>).reduce<Cart>((valid, [key, value]) => {
        if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) return valid;
        const [itemId, rawOptionIndex] = key.split(":");
        const optionIndex = rawOptionIndex === undefined ? 0 : Number(rawOptionIndex);
        const item = menuItems.find((dish) => dish.id === itemId);
        if (!item?.options[optionIndex]) return valid;
        valid[`${itemId}:${optionIndex}`] = Math.min(Math.floor(value), 99);
        return valid;
      }, {});
    } catch {
      return {};
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [contactRequest, setContactRequest] = useState<ContactRequest | null>(null);
  const { scrollYProgress } = useScroll();
  const chooseWhatsApp = (message: string, subject = "Parlons de votre envie") => {
    setContactRequest({ message, subject });
  };

  useEffect(() => {
    window.localStorage.setItem("kishrown-cart", JSON.stringify(cart));
  }, [cart]);
  useEffect(() => {
    document.body.classList.toggle("drawer-open", cartOpen || navOpen || Boolean(contactRequest));
    return () => document.body.classList.remove("drawer-open");
  }, [cartOpen, navOpen, contactRequest]);
  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timeout);
  }, [toast]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setCartOpen(false); setNavOpen(false); setContactRequest(null); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const addItem = (id: string, optionIndex = 0) => {
    const item = menuItems.find((dish) => dish.id === id);
    const option = item?.options[optionIndex];
    if (!item || !option) return;
    const lineKey = `${id}:${optionIndex}`;
    setCart((current) => ({ ...current, [lineKey]: (current[lineKey] || 0) + 1 }));
    setToast(`${item.name} · ${formatPrice(option.price)} ajouté au panier`);
  };
  const updateQuantity = (id: string, quantity: number) => {
    setCart((current) => {
      const next = { ...current };
      if (quantity <= 0) delete next[id];
      else next[id] = quantity;
      return next;
    });
  };
  const cartCount = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);

  return (
    <WhatsAppContext.Provider value={chooseWhatsApp}>
    <div className="min-h-screen bg-kish-cream">
      <a href="#contenu" className="fixed left-4 top-3 z-[100] -translate-y-24 rounded-full bg-kish-orange px-5 py-3 text-xs font-bold text-kish-deep transition-transform focus:translate-y-0">Aller au contenu</a>
      <motion.div className="fixed inset-x-0 top-0 z-[70] h-1 origin-left bg-kish-orange" style={{ scaleX: scrollYProgress }} />
      <Header cartCount={cartCount} onCartOpen={() => setCartOpen(true)} navOpen={navOpen} setNavOpen={setNavOpen} />
      <main id="contenu">
        <Hero />
        <Ticker />
        <Manifesto />
        <Signatures onAdd={addItem} />
        <ScrollStory />
        <MenuSection onAdd={addItem} />
        <TerroirGallery />
        <Story />
        <GroupOrders />
        <OrderGuide />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />

      <button type="button" onClick={() => chooseWhatsApp(welcomeMessage, "Commander ou se renseigner")} className="fixed bottom-5 left-5 z-30 flex items-center gap-2 rounded-full bg-kish-orange px-4 py-3 text-[10px] font-bold uppercase tracking-[.08em] text-kish-deep shadow-xl transition-transform hover:-translate-y-1 md:bottom-7 md:left-7"><MessageCircle size={18} /><span className="hidden sm:inline">WhatsApp</span></button>
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} cart={cart} updateQuantity={updateQuantity} clearCart={() => setCart({})} />
      <ContactChooser request={contactRequest} onClose={() => setContactRequest(null)} />
      <AnimatePresence>
        {toast && <motion.div initial={{ opacity: 0, y: 30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.95 }} className="fixed bottom-5 left-1/2 z-[80] flex w-[calc(100%-2.5rem)] max-w-md -translate-x-1/2 items-center gap-3 rounded-full bg-kish-green px-5 py-4 text-xs font-semibold text-kish-cream shadow-2xl md:bottom-7"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-kish-orange text-kish-deep"><Check size={15} /></span><span className="flex-1">{toast}</span><button onClick={() => { setToast(""); setCartOpen(true); }} className="shrink-0 text-[10px] font-bold uppercase tracking-[.1em] text-kish-orange">Voir</button></motion.div>}
      </AnimatePresence>
    </div>
    </WhatsAppContext.Provider>
  );
}
