import type { PlayerSex } from "./date-scenes";
import { b, p, v, type BVChapter, type BVIntimacyScene } from "./bellirith-valurn-intimacy-kit";

/**
 * Voie D · « La troisième chaise reste ». La seule voie où Bellirith, Valurn et vous
 * restez ensemble dans la même scène. Demi-frère et demi-sœur, ils jouent l’un contre
 * l’autre comme à la table, mais tous leurs gestes intimes vont vers vous, jamais
 * l’un vers l’autre. Cinq temps : la relance (au dénouement du « Je n’ai jamais »),
 * l’accord (ouverture), vous perdez le fil (séquences 1 à 3), vous imposez votre cadence
 * (choix, puis séquences 4 à 6, jouées au jeu de rythme), la retombée (7 et 8).
 * En fondu au noir : le revirement et l’accord restent, la suite reprend à la retombée.
 */

export type BVDBranch = "pareille" | "ralentir" | "seconde";
/** Interruption : « Arrêter ici », « Une seconde » puis en rester là, ou le bouton « Interrompre ». */
export type BVDStop = "arret" | "seconde" | "bouton";

export type BVDExtras = {
  /** Séquence après laquelle vous reprenez la main (choix de cadence). Absent en fondu au noir. */
  choiceAfter: number;
  /** Séquences jouées au jeu de rythme : prise en main, croisement, retombée. */
  rhythmChapters: readonly [number, number, number];
  branches: Record<BVDBranch, { label: string; detail: string; lines: BVChapter }>;
  /** Après « Une seconde » : vous décidez si et comment ça reprend. */
  seconde: { resume: { label: string; detail: string; lines: BVChapter }; stop: { label: string; detail: string; lines: BVChapter } };
  stop: { label: string; detail: string; lines: BVChapter };
  /** Retombée d’une nuit interrompue : rien ne continue derrière votre dos. */
  stopped: BVChapter;
  /** Humeurs de Valurn torse nu par séquence explicite ("" : habillé). */
  valurnMoods: readonly string[];
};

export type BVIntimacySceneD = BVIntimacyScene & { d: BVDExtras };

const OPENING_D: BVChapter = [
  "Le salon tient sa respiration. La cloche a fini de sonner l’heure ; dehors, le jasmin des jardins impériaux continue sans vous. Personne ne parle pendant un long moment, et ce silence-là n’a rien de gêné.",
  p("Ma mise, la voici. Personne ne reste par politesse, ni par défi, ni parce que le vin a parlé à sa place. Chacun le dit à voix haute, maintenant. Et au premier « une seconde », tout s’arrête."),
  b("Tu veux un serment ? Je reste. Je ne l’ai jamais dit à quelqu’un qui pouvait me prendre au mot.", "haughty"),
  "Elle ne détourne pas les yeux en le disant, et c’est plus troublant que tout ce qu’elle a affirmé à la table.",
  v("Je reste aussi. Sans clause, sans contrepartie, et sans compter jusqu’à douze. J’ai essayé ; je me suis arrêté à quatre.", "charming"),
  b("Quatre. Il progresse.", "smirk"),
  v("Elle triche, elle aussi. Elle avait décidé avant la dernière gorgée. Je l’ai vue retirer ses bagues.", "amused"),
  "C’est vrai : trois anneaux d’or attendent sur le guéridon, à côté des verres, comme des pions qu’on sort du jeu.",
  b("Et toi, {player} ? Nous avons parlé. À toi de dire oui ou non, et de le penser.", "seductive"),
  p("Oui. Avec vous deux, ici. Et je garde le droit d’arrêter à chaque instant."),
  v("Accordé. Nous le gardons aussi. Je doute que ma sœur s’en serve : elle n’a jamais quitté une table en tête.", "charming"),
  "Bellirith se lève la première, contourne le guéridon et s’arrête derrière votre fauteuil. Valurn ne se lève pas : il tend la main, paume ouverte, et attend que vous y posiez la vôtre. Entre eux deux, rien ne passe, pas même un regard qui s’attarde. Tout ce qui va suivre vous est adressé.",
];

const POSITIONS_D = [
  "au fauteuil : votre col défait, votre poignet sous des lèvres",
  "au fauteuil : vos bottes, votre nuque, deux regards sur vous",
  "debout entre eux : les fils coupés et tendus de nouveau",
  "sur le canapé : vos mains imposent la mesure",
  "sur le canapé : deux cadences croisées sur vous",
  "sur le canapé : la vague, puis le tempo qui retombe",
  "en travers du canapé : trois souffles",
  "en travers du canapé : la joute reprend",
];

function buildD(sex: PlayerSex): BVIntimacySceneD {
  const X = (femme: string, homme: string) => (sex === "femme" ? femme : homme);
  return {
    id: `bv-d-${sex}`, voie: "d", sex,
    title: "La troisième chaise reste",
    detail: "Salon de musique du palais · le fauteuil, le canapé, la carafe vide",
    background: "algratal-music-room",
    music: "intimate",
    revealChapter: 1,
    opening: OPENING_D,
    positions: POSITIONS_D,
    bellirithMoods: ["", "teasing", "haughty", "inviting", "hungry", "sultry", "smug", "teasing"],
    chapters: {
      tendre: [
        ["Bellirith défait votre col ; Valurn embrasse votre poignet. Vous ouvrez la bouche pour répondre à l’un, l’autre parle déjà."],
        ["Valurn ôte sa chemise, Bellirith sa robe. Ils vous déchaussent et vous embrassent la nuque sans jamais se regarder."],
        ["Vous tendez la main vers elle, elle recule en riant ; il pose votre paume sur son cœur. Vous perdez le fil."],
        ["Vous imposez votre cadence : un bras à caresser, une épaule à dessiner. Pour une fois, ce sont eux qui attendent."],
        ["Elle arrive toujours trop tôt, lui garde la mesure, puis la déplace. Vous passez de l’un à l’autre."],
        ["La vague vous prend tous les trois. Ils disent votre nom, chacun à sa façon, puis tout ralentit."],
        [`Vous restez ${X("allongée", "allongé")} entre eux, la tête sur ses genoux à elle, les jambes sur les siens. Silence.`],
        ["« C’est elle qui a perdu contenance la première. » « Menteur. » Vous riez ; la troisième chaise n’a pas bougé."],
      ],
      suggestif: [
        ["Bellirith défait votre col avec une lenteur de joueuse ; Valurn porte votre main à ses lèvres et embrasse l’intérieur du poignet. Vous voulez répondre à l’une, c’est l’autre qui reprend la parole. Leurs mains ne se cherchent jamais : elles vous trouvent."],
        ["La chemise de Valurn glisse sur le dossier, la robe de Bellirith tombe sans bruit. Elle vous embrasse la nuque par-dessus le fauteuil pendant qu’il défait vos bottes, une boucle après l’autre, sans quitter vos yeux. Vous rougissez ; il le remarque à voix haute."],
        ["Chaque fil que vous croyez tenir, l’un le coupe et l’autre vous en tend un neuf : une bouche sur l’épaule, une paume au creux du dos, un souffle contre la tempe. Vous ne savez plus qui commence."],
        ["Vous imposez votre cadence. Votre main ralentit Bellirith quand elle voudrait courir ; l’autre dessine l’épaule de Valurn, qui retient son souffle à chaque passage. Ils attendent votre prochain geste, et cela les trouble davantage que vous."],
        ["Les deux cadences se croisent : elle à contretemps, un baiser trop tôt, une caresse suspendue ; lui régulier, une main au bas de votre dos qui bat la mesure, puis qui déplace le temps fort. Le salon tangue au rythme de vos trois souffles."],
        ["Vous ne savez plus qui mène. Le souffle de Valurn se fait court, Bellirith cesse de compter les points. La vague vous emporte tous les trois, votre nom dans leurs deux voix, puis le tempo retombe de lui-même."],
        [`Trois respirations qui cherchent leur rythme. Vous êtes ${X("allongée", "allongé")} en travers du canapé, la tête contre Bellirith, les jambes sur les genoux de Valurn, qui a fermé les yeux. Une bougie s’éteint ; personne ne la rallume.`],
        ["Ils se disputent au-dessus de vous sur qui a perdu contenance le premier, sans vous lâcher et sans se toucher. Vous riez. La carafe est vide, et la troisième chaise est restée à sa place toute la nuit."],
      ],
      explicite: [
        [
          "Bellirith défait le premier bouton de votre col avec la lenteur d’une joueuse qui retourne sa dernière carte. Ses doigts ne vont pas plus loin : ils restent posés au creux de votre gorge, le temps de sentir votre pouls s’emballer, puis elle se penche et vous souffle à l’oreille une phrase que vous ne comprenez qu’à moitié. Au même instant, Valurn porte votre main à ses lèvres et embrasse l’intérieur de votre poignet, là où la peau est la plus fine. Vous ouvrez la bouche pour répondre à l’une. C’est l’autre qui reprend la parole.",
          b("Tu cherches tes mots. Je les ai pris. Viens les chercher.", "teasing"),
          v("Ne l’écoutez pas. Elle les rendra contre intérêts, et ses taux sont usuraires.", "amused"),
          "Ils ne se sont pas regardés. Ils n’en ont pas besoin : ils jouent ensemble depuis bien plus longtemps que cette nuit. Leurs mains, pourtant, ne se cherchent jamais. Elles vous trouvent.",
        ],
        [
          "Valurn se lève enfin. Il ôte sa veste, puis sa chemise, avec la tranquillité d’un homme qui range ses gants après un marché conclu, et la lumière du chandelier glisse sur ses épaules. Sur son flanc gauche, une ancienne brûlure suit la ligne des côtes ; il ne la cache pas, il ne l’explique pas, et vous ne demandez rien. Derrière vous, la robe de Bellirith tombe sans un bruit. Elle se penche par-dessus le dossier, son parfum de miel chaud vous enveloppe, et ses lèvres trouvent votre nuque au moment précis où Valurn s’agenouille devant le fauteuil pour défaire vos bottes, une boucle après l’autre, sans quitter vos yeux.",
          v("Vous rougissez. C’est la chose la plus honnête que j’aie vue depuis le début de la soirée.", "charming"),
          b("Il dit ça à tout le monde. Moi, je ne dis rien. Je regarde.", "seductive"),
        ],
        [
          "Vous essayez de reprendre l’avantage. Vous tendez la main vers Bellirith ; elle recule d’un demi-pas, juste assez pour que vos doigts ne rencontrent que l’air, et rit tout bas. Vous vous tournez vers Valurn ; il a déjà pris votre autre main et la pose à plat sur sa poitrine nue, où son cœur bat bien plus vite que sa voix ne l’avoue. Une bouche sur votre épaule, une paume le long de votre dos, un souffle contre votre tempe : vous ne savez plus qui commence et qui répond. Chaque fois que vous croyez tenir un fil, l’un d’eux le coupe, et l’autre vous en tend un neuf, avec un sourire de complice qui ne s’adresse qu’à vous.",
          p("Vous… vous faites ça exprès."),
          b("Depuis le premier tour de table.", "smug"),
          v("Depuis un peu avant, en ce qui me concerne. Je ne l’avouerai qu’à jeun.", "amused"),
        ],
        [
          "Vous imposez votre cadence, et ils la suivent. Votre main remonte le long du bras de Bellirith, s’attarde au pli du coude, redescend ; elle tente d’accélérer, vous ralentissez, et elle cède avec un petit rire étranglé qui vous fait l’effet d’une victoire. De l’autre main, vous dessinez la ligne de l’épaule de Valurn, la courbe de sa clavicule, la pente de ses côtes. Il retient son souffle à chaque passage et ne le relâche que lorsque vous le décidez. Pour la première fois de la nuit, ce sont eux qui attendent votre prochain geste, suspendus à vos doigts comme deux joueurs à un dé qui roule encore.",
          b("Tu tiens la mesure. Je déteste ça. Encore.", "sultry"),
          v("Elle a dit « encore ». Notez la date ; c’est historique.", "amused"),
        ],
        [
          "Puis les deux cadences se croisent. Bellirith frappe à contretemps : un baiser trop tôt au creux de votre cou, une caresse qui s’arrête juste avant d’arriver, un rire glissé au milieu d’un soupir. Valurn tient la pulsation, régulière, patiente, une main posée à plat au bas de votre dos qui bat la mesure pour trois ; puis, sans prévenir, il déplace le temps fort, et vous vous surprenez à le chercher. Vous passez de l’un à l’autre, une bouche, une paume, de nouveau la première, et le salon entier semble tanguer au rythme de vos trois souffles. Leurs regards ne se croisent pas une seule fois. Ils restent sur vous.",
          p("Vous trichez. Tous les deux. En même temps."),
          b("Nous avons eu des siècles pour répéter.", "hungry"),
          v("Chacun de son côté, et contre l’autre. Le résultat vous convient, il me semble.", "charming"),
        ],
        [
          "Vous ne savez plus qui mène. Peut-être personne ; peut-être vous. Le souffle de Valurn devient court, son sourire de marchand se défait en quelque chose de plus désarmé, et Bellirith cesse enfin de compter les points : ses doigts se crispent sur votre épaule comme sur le rebord d’une falaise. La vague monte d’un coup et vous emporte tous les trois. C’est votre nom qu’ils prononcent, chacun à sa façon, l’une dans un rire, l’autre comme une offre qu’il renonce à négocier. Puis le tempo ralentit de lui-même. Les mains se font lentes, les bouches se posent sans plus rien demander, et la nuit retombe autour de vous comme un drap.",
          b("Ne… ne dis rien. Pas encore.", "sultry"),
          v("Je n’en serais pas capable. Pour une fois.", "charming"),
        ],
        [
          `Le silence revient, épais et doux, ponctué par trois respirations qui ne retrouvent pas tout de suite leur rythme. Vous êtes ${X("allongée", "allongé")} en travers du canapé, la tête contre la hanche de Bellirith, les jambes sur les genoux de Valurn, et aucun de vous trois ne trouve la force de rien changer à cette géométrie absurde. Valurn a fermé les yeux. Bellirith fixe le plafond peint, où un dieu oublié brandit une coupe vide. Une bougie grésille et s’éteint ; personne ne la rallume. Sous votre joue, un cœur ralentit. Contre votre cheville, la paume immobile de Valurn reste posée là comme une signature au bas d’un contrat.`,
        ],
        [
          v("Pour mémoire, c’est elle qui a perdu contenance la première.", "amused"),
          b("Menteur. Tu as cessé de compter à quatre et tu n’as jamais repris.", "smug"),
          v("J’ai repris à sept. Elle, à trois. Et elle a fermé les yeux.", "charming"),
          b("Je réfléchissais.", "haughty"),
          "Ils se disputent au-dessus de vous, sans vous lâcher et sans se toucher, avec la même mauvaise foi qu’à la table, et vous comprenez que leur joute ne finira jamais tout à fait. Vous riez. Ils s’interrompent ensemble, vexés de la même façon, ce qui rend la chose plus drôle encore.",
          p("Vous me le raconterez demain. Chacun de son côté. Je veux entendre vos deux versions."),
          b("La mienne sera la vraie.", "teasing"),
          v("La sienne sera la plus jolie. Je vous laisse juge.", "amused"),
          "La carafe est vide. Près du guéridon, la troisième chaise est restée à sa place toute la nuit, et personne n’a eu besoin de la tirer.",
        ],
      ],
      ellipse: [
        ["Le chandelier baisse. La nuit vous appartient à tous les trois, et la suite ne regarde qu’elle."],
        ["Plus tard, trois souffles qui ralentissent, une bougie éteinte, et personne pour la rallumer."],
        ["« C’est elle qui a perdu contenance la première. » « Menteur. » La troisième chaise n’a pas bougé."],
      ],
    },
    d: {
      choiceAfter: 2,
      rhythmChapters: [3, 4, 5],
      branches: {
        pareille: {
          label: "Leur rendre la pareille", detail: "Vous menez, chacun son tour.",
          lines: [
            p("À mon tour. Vous deux, ne bougez plus."),
            "Ils obéissent, ce qui les surprend davantage que vous. Vous posez le poignet de Bellirith sur l’accoudoir et l’y laissez ; vous effleurez la mâchoire de Valurn du bout des doigts jusqu’à ce qu’il ferme les yeux.",
            b("Oh. La proie mord.", "hungry"),
            v("Je proteste pour la forme. Continuez.", "charming"),
          ],
        },
        ralentir: {
          label: "Ralentir, à votre mesure", detail: "Moins vite, et c’est vous qui comptez.",
          lines: [
            p("Plus lentement. Je veux sentir chaque seconde, et je veux la compter moi-même."),
            "Bellirith hausse un sourcil, puis ralentit, comme on retient un cheval qu’on aurait pu lancer au galop. Valurn sourit du sourire qu’il réserve aux clauses bien rédigées.",
            v("Enfin quelqu’un qui compte mieux que moi.", "amused"),
            b("Lentement. Soit. Tu vas le regretter : c’est tellement plus long.", "sultry"),
          ],
        },
        seconde: {
          label: "« Une seconde. »", detail: "Tout s’arrête, à l’instant.",
          lines: [
            p("Une seconde."),
            "Tout s’arrête. La main de Bellirith quitte votre épaule ; Valurn se redresse et recule d’un pas, les paumes ouvertes. Personne ne discute, personne ne soupire. Le piano craque dans le silence.",
            b("Prends-la. Prends-en dix.", "thoughtful"),
            v("Nous restons, ou nous partons. C’est vous qui le dites.", "neutral"),
          ],
        },
      },
      seconde: {
        resume: {
          label: "Reprendre, à votre façon", detail: "Ils attendent votre premier geste.",
          lines: [
            p("C’est bon. On reprend, mais à ma façon."),
            "Ils attendent votre premier geste avant d’oser le leur, et ce n’est qu’au vôtre que la nuit se remet en marche.",
          ],
        },
        stop: {
          label: "En rester là", detail: "La nuit s’arrête ici, sans reproche.",
          lines: [p("J’aimerais qu’on en reste là. Ici, tous les trois, et rien d’autre.")],
        },
      },
      stop: {
        label: "Arrêter ici", detail: "La nuit s’arrête là, sans reproche.",
        lines: [p("Arrêtons-nous. J’ai aimé chaque minute, et je n’en veux pas une de plus ce soir.")],
      },
      stopped: [
        "Bellirith renoue sa robe sans hâte et vous lance votre veste. Valurn récupère sa chemise sur le dossier du fauteuil, la boutonne de travers et ne corrige rien.",
        b("Tu as dit stop, nous avons arrêté. Retiens qu’on sait le faire, même nous.", "teasing"),
        v("La carafe est encore à moitié pleine. Je propose qu’on la finisse assis, habillés, à se disputer sur qui a perdu contenance le premier.", "amused"),
        "Vous restez jusqu’à ce que la carafe soit vide. La nuit s’arrête exactement là où vous l’avez arrêtée.",
      ],
      valurnMoods: ["", "taquin", "joute", "complice", "sourire-essouffle", "souffle-court", "yeux-fermes", "provocateur"],
    },
  };
}

export const BV_D_FEMME = buildD("femme");
export const BV_D_HOMME = buildD("homme");
export const BV_D_SCENES: readonly BVIntimacySceneD[] = [BV_D_FEMME, BV_D_HOMME];

export function isBVIntimacySceneD(scene: BVIntimacyScene): scene is BVIntimacySceneD {
  return scene.voie === "d" && "d" in scene;
}
