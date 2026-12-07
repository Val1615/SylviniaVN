import { b, p, v, type BVChapter } from "./bellirith-valurn-intimacy-kit";

/**
 * Voie D « La troisième chaise reste » · texte dédié au réglage Explicite (Sésha, 7 décembre 2026,
 * réécrit le même jour sur consigne directe de Valentin).
 *
 * Douze temps par variante (homme ou femme, rapprochement hétéro ou bi), tous inédits : rien n’est repris
 * du Suggestif ni des voies A, B et C.
 *
 * Règle locale à la voie D (consigne de Valentin, 7 décembre 2026) : Bellirith et Valurn sont des démons,
 * demi-frère et demi-sœur par leur père seulement, et n’ont pas la conception humaine de la famille. Dans
 * les quatre variantes, quelle que soit l’orientation du joueur, ils ont des rapports entre eux (bouche,
 * langue, mains, pénétration), intégrés au trio à côté de ceux qu’ils ont avec vous. L’orientation choisie
 * ne règle que vos propres rapports : en hétéro, vous ne touchez intimement que la personne du sexe opposé.
 * Le désir de Bellirith naît toujours de vos refus et de vos reprises en main, jamais de votre docilité.
 * En jeu, personne ne justifie leur relation : la complicité se lit dans les gestes, sans commentaire
 * (consigne de Valentin, 7 décembre 2026).
 * La brûlure de Valurn n’est mentionnée qu’une fois, au dévoilement (VALURN_REVEAL, ajouté par
 * bellirith-valurn-intimacy-d.ts au deuxième temps).
 *
 * Jeu de rythme : les temps x04 à x09 (index 3 à 8) sont joués ; chacun porte un acte précis (qui fait quoi
 * à qui), décrit dans bellirith-valurn-rhythm-d.ts, et la cadence des notes suit ce geste. Le choix
 * « Reprendre la main » tombe après x03 (index 2) ; le texte reprend à x10 (index 9) après une partie finie.
 */

export type BVDTempsPhase = "fil" | "acte" | "sommet" | "retombee";
export type BVDTemps = { id: string; index: number; phase: BVDTempsPhase; label: string; rhythm?: true; choiceAfter?: true };

export const BV_D_EXPLICIT_TEMPS: readonly BVDTemps[] = [
  { id: "x01-approche", index: 0, phase: "fil", label: "Approche" },
  { id: "x02-devoilement", index: 1, phase: "fil", label: "Dévoilement" },
  { id: "x03-vertige", index: 2, phase: "fil", label: "Vous perdez le fil", choiceAfter: true },
  { id: "x04-premier-acte", index: 3, phase: "acte", label: "Premier acte", rhythm: true },
  { id: "x05-deuxieme-acte", index: 4, phase: "acte", label: "Deuxième acte", rhythm: true },
  { id: "x06-premiere-vague", index: 5, phase: "acte", label: "Première vague", rhythm: true },
  { id: "x07-relance", index: 6, phase: "acte", label: "Relance", rhythm: true },
  { id: "x08-au-bord", index: 7, phase: "acte", label: "Au bord", rhythm: true },
  { id: "x09-sommet", index: 8, phase: "sommet", label: "Sommet", rhythm: true },
  { id: "x10-souffles", index: 9, phase: "retombee", label: "Les souffles" },
  { id: "x11-repartie", index: 10, phase: "retombee", label: "La répartie revient" },
  { id: "x12-carafe", index: 11, phase: "retombee", label: "La dernière gorgée" },
];

export type Twelve = readonly [BVChapter, BVChapter, BVChapter, BVChapter, BVChapter, BVChapter, BVChapter, BVChapter, BVChapter, BVChapter, BVChapter, BVChapter];
export type BVDExplicitVariant = { chapters: Twelve; positions: readonly string[]; bellirithMoods: readonly string[]; valurnMoods: readonly string[] };

/* Homme, hétéro : vos rapports sont avec Bellirith ; Valurn et Bellirith ont les leurs. */
const X_HOMME_HETERO: Twelve = [
  [
    "Bellirith reste assise et vous attire par la ceinture jusqu’entre ses genoux. Vous plantez les talons dans le tapis. Elle tire encore, vous ne bougez pas, et son sourire se fend sur une dent pointue. Derrière le fauteuil, Valurn s’est accoudé au dossier ; il penche la tête et pose la bouche dans le cou de sa sœur, juste sous l’oreille, sans la quitter des yeux ni vous non plus.",
    b("Lui me fait attendre. Toi, au moins, tu sais où mettre ta bouche.", "haughty"),
    v("Je sais surtout où elle aime qu’on la mette.", "amused"),
    p("Non. Ce soir, elle attend la mienne."),
    "Bellirith renverse la nuque contre l’épaule de Valurn et offre sa gorge à l’un, ses lèvres à l’autre. Vous prenez les lèvres. Elle mord, vous ne reculez pas, et sous vos doigts son pouls s’emballe pendant que la barbe de son frère lui râpe la clavicule.",
  ],
  [
    "Les mains de Valurn trouvent les agrafes au creux du dos de Bellirith et les défont une à une, lentement, comme on ouvre une lettre déjà lue. Elle se lève pour lui faciliter la tâche et reste face à vous. La soie noire glisse, s’attarde à la pointe de ses seins, cède enfin.",
    "Elle ne cache rien : peau pâle comme une cendre fraîche, hanches pleines, mèches rouges collées à la nuque par la chaleur du feu. Valurn referme les paumes sur sa poitrine, par-derrière, et la soupèse avec une familiarité qui vous coupe le souffle.",
    b("Tu regardes ses mains. Elles connaissent le chemin. Toi, tu n’as encore rien ôté.", "teasing"),
    b("Ta chemise. Maintenant.", "haughty"),
    p("Non. Tout à l’heure."),
    "Elle plisse les yeux, puis rit, bas, et se laisse aller contre le torse nu de Valurn pour mieux vous regarder ne pas obéir.",
  ],
  [
    "Puisque vous refusez de vous dévêtir sur commande, elle décide de vous punir. Elle se retourne, s’agenouille sur le tapis devant Valurn et défait sa ceinture d’une seule main, sans vous quitter des yeux.",
    "Valurn lâche un souffle amusé, puis plus amusé du tout quand elle le libère et l’enveloppe de ses doigts griffus. Elle le caresse sur toute sa longueur, lentement, comme on accorde un instrument, et c’est vous qu’elle regarde par-dessous ses cils.",
    b("Tu vois ce que tu rates, à jouer les fiers ?", "sultry"),
    v("Moi, je ne me plains pas.", "amused"),
    "Le salon tangue. Le feu craque, la carafe tremble sur la table, et le monde se réduit à cette main pâle qui monte et descend, et à ce regard rouge qui vous défie de rester debout.",
  ],
  [
    "Vous ne cédez pas : vous venez vous placer derrière elle et rassemblez sa chevelure dans votre poing, mèches noires et rouges mêlées. Elle frissonne. C’est vous, désormais, qui tenez la mesure de sa tête.",
    "Elle penche le visage et prend Valurn entre ses lèvres. La première descente est lente, une glissade qui le fait s’agripper au manteau de la cheminée ; elle remonte, tourne la langue autour de la pointe, redescend. Votre poing accompagne chaque mouvement et ralentit dès qu’elle voudrait se presser.",
    v("Elle ne m’a jamais pris aussi lentement. C’est vous qui la freinez ?", "amused"),
    p("Oui. Elle ira à mon rythme."),
    "Bellirith gronde contre lui, une vibration qui remonte jusque dans votre main. Ses yeux rouges glissent de côté vers vous, mouillés, furieux et ravis à la fois.",
  ],
  [
    "Vous la relevez par les cheveux et la renversez sur la méridienne. Valurn passe derrière le dossier, lui saisit les poignets et les ramène au-dessus de sa tête ; elle se débat pour la forme, cornes contre le velours, puis ouvre les genoux en vous fixant.",
    "Vous vous agenouillez entre ses cuisses. Votre langue la trouve d’abord à plat, une longue caresse de bas en haut ; puis vous resserrez le jeu : deux petits coups vifs sur le bourgeon tendu tout en haut, un troisième appuyé, et vous recommencez. Elle a le goût du vin épicé et de l’orage.",
    b("Plus vite. Je t’ordonne d’aller plus vite.", "hungry"),
    p("Non."),
    "Au-dessus d’elle, Valurn se penche et l’embrasse à l’envers, bouche contre bouche, avalant les sons que votre langue lui arrache. À chaque coup que vous donnez, ses hanches se soulèvent du velours et ses griffes se referment sur les doigts de son frère.",
  ],
  [
    "Valurn la retourne sans lui demander son avis. Elle se retrouve à quatre pattes sur le tapis, la croupe offerte à son frère, le visage à hauteur de vos hanches. Il s’agenouille derrière elle, la saisit aux hanches de ses grandes mains et entre en elle d’une seule poussée longue qui lui arrache un cri rauque.",
    "Elle défait votre pantalon à l’aveugle, vous libère et vous prend dans sa bouche sans attendre de permission. Chaque coup de rein de Valurn la pousse vers vous ; chaque retrait la ramène. Vous n’avez qu’à tenir ses cornes et sentir la cadence de son frère vous traverser par elle.",
    v("Tenez-la bien. Elle va essayer de mener.", "amused"),
    "Elle essaie, en effet : elle accélère, vous retenez ses cornes, et Valurn finit par imposer sa mesure, ample, profonde, implacable. Un frisson part de ses reins, remonte son dos pâle et la secoue tout entière ; sa première vague se brise entre vous deux, et votre nom se perd dans sa gorge.",
  ],
  [
    "Elle n’a pas fini de trembler que vous la relevez et l’adossez à Valurn, debout près de la table des partitions. Il l’enlace par-derrière, une main sur sa gorge, l’autre qui descend sur son ventre puis plus bas, là où ses doigts écartent pour vous ouvrir le chemin.",
    "Vous soulevez sa cuisse, la calez à votre hanche et la prenez lentement, pouce après pouce, en la regardant. Elle est brûlante, serrée, encore parcourue de petites secousses. Les doigts de Valurn tournent sur elle juste au-dessus de l’endroit où vous vous rejoignez.",
    b("Bouge. Bouge, ou je te jure que…", "hungry"),
    p("Tu jures quoi ? Je t’écoute."),
    "Vous donnez le premier coup de rein, long et appuyé, puis un autre, et vous trouvez le tempo : trois mouvements profonds, une pause au fond où vous la laissez vous sentir tout entier, et vous recommencez. Les feuillets de musique glissent de la table et s’envolent.",
  ],
  [
    "Elle vous repousse d’une paume griffue jusqu’à la troisième chaise et vous y assoit. Puis elle vous enjambe face à vous, descend sur vous d’un seul mouvement de bassin et s’arrête, comblée, les yeux mi-clos, pour savourer.",
    "Elle reprend en roulant des hanches, une ondulation lourde qui descend, s’enroule, remonte. Sa main gauche a retrouvé Valurn, debout à côté de la chaise, et le caresse au même rythme que sa croupe sur vous, comme si elle jouait de deux instruments à la fois.",
    v("Elle triche. Elle compte pour deux.", "amused"),
    "Au bord, elle s’immobilise. Plus rien ne bouge, que son souffle et ses yeux rouges plantés dans les vôtres.",
    b("Supplie. Un mot, et je reprends.", "haughty"),
    p("Non. Reprends quand tu n’en pourras plus."),
    "Elle tient trois battements de cœur. Puis un juron lui échappe et elle repart d’elle-même, plus vite, vaincue et ravie de l’être.",
  ],
  [
    "Valurn passe derrière la chaise, puis derrière elle. Il la courbe sur vous d’une main entre les omoplates, s’aide de ce que ses caresses ont laissé luisant et la rejoint par l’autre chemin, très lentement, pendant qu’elle vous mord l’épaule pour étouffer le bruit qu’elle fait.",
    "Vous êtes deux en elle, et elle se tient immobile entre vous, cornes contre votre tempe, à respirer comme on se noie. Puis Valurn donne le premier coup, vous le second, et vous trouvez sans vous concerter l’alternance : lui qui avance quand vous reculez, vous qui remontez quand il se retire.",
    b("Ne vous arrêtez pas. Surtout pas.", "sultry"),
    "La cadence s’emballe. Le feu rugit d’un coup dans l’âtre, une gerbe d’étincelles que Valurn n’a pas voulue. Bellirith se tend comme un arc et son sommet l’emporte dans un cri qui fait vibrer les cordes du piano ; il vous emporte à sa suite, puis Valurn, le front contre sa nuque, dans un grondement sourd.",
  ],
  [
    "Personne ne parle pendant un long moment. Vous avez glissé de la chaise sur le tapis, Bellirith en travers de vous, la joue sur votre poitrine. Valurn s’est allongé de l’autre côté d’elle, les yeux fermés, une main restée sur sa hanche comme on garde la main sur un pommeau d’épée.",
    "Elle respire contre votre peau, lente, chaude. Ses griffes dessinent des cercles distraits sur votre bras, puis sur celui de son frère, sans choisir.",
    b("Je ne bouge plus. Le premier qui me demande de bouger, je le mords.", "smug"),
    v("Personne n’a rien demandé.", "amused"),
  ],
  [
    "C’est elle qui rompt la trêve, évidemment. Elle se redresse sur un coude, une mèche rouge collée au front, et vous toise tous les deux avec la satisfaction d’une reine qui vient de gagner une guerre sans quitter son trône.",
    b("Tu as dit non, {player}. Deux fois.", "teasing"),
    p("Trois."),
    b("Trois. Je m’en souviendrai. Et toi, mon frère, tu as perdu la mesure à la fin.", "smug"),
    v("J’ai mis le feu à l’âtre, oui. Personne ne s’en est plaint.", "amused"),
    "Elle lui jette un coussin. Il l’attrape sans ouvrir les yeux.",
  ],
  [
    "Vous rampez jusqu’à la table pour récupérer la carafe. Il reste une gorgée au fond, ambrée, tiède d’avoir passé la soirée près du feu.",
    p("Une gorgée. Trois bouches."),
    b("Donne. Je l’ai méritée.", "haughty"),
    v("Elle dit ça de tout."),
    "Vous la buvez vous-même sous leurs deux protestations, puis vous reposez la carafe vide au milieu du tapis comme un trophée. Bellirith rit la première.",
  ],
];

/* Homme, bi : vos rapports sont avec Bellirith et avec Valurn ; eux deux ont aussi les leurs. */
const X_HOMME_BI: Twelve = [
  [
    "Vous vous tenez entre les deux fauteuils et chacun d’eux vous a pris une main. Bellirith tire la sienne, Valurn retient l’autre, et pendant une seconde vous êtes la corde d’un jeu dont ils connaissent les règles depuis longtemps.",
    b("Lâche-le. Il est à moi.", "haughty"),
    v("Il est à lui-même. Mais je veux bien partager.", "charming"),
    "Bellirith se lève, attrape son frère par la barbe et l’embrasse par-dessus votre épaule, longuement, avec une précision de vieille habitude, en vous guettant du coin de l’œil pour voir ce que ça vous fait. Puis elle se tourne vers vous, la bouche encore humide de lui.",
    b("À genoux, {player}. Montre-nous ce que tu sais faire.", "inviting"),
    p("Non. Toi d’abord."),
  ],
  [
    "Elle hausse un sourcil, mais Valurn répond pour elle : il ouvre votre chemise bouton après bouton, sans hâte, ses longs doigts tièdes comme une pierre restée au soleil. Pendant ce temps, Bellirith fait glisser sa robe d’un seul geste et l’enjambe, nue, la peau pâle dorée par le feu.",
    "Elle s’attaque à la ceinture de Valurn, vous à la vôtre. Les vêtements tombent en tas sur le tapis, et il ne reste plus que trois corps devant la cheminée. Valurn vous détaille avec un intérêt franc, sans se cacher, la tête un peu penchée.",
    v("Elle avait raison. Ça valait la soirée.", "charming"),
    b("J’ai toujours raison. Il faudra vous y faire, l’un comme l’autre.", "smug"),
  ],
  [
    "Valurn vous attire par la nuque et vous embrasse. Sa barbe vous râpe le menton, sa bouche a le goût du vin et de la fumée, et il prend son temps comme s’il avait toute la nuit pour apprendre la forme de vos lèvres.",
    "Bellirith ne supporte pas d’être spectatrice plus de trois secondes. Elle se glisse entre vous, colle sa bouche au coin de la vôtre, puis à celle de son frère, puis aux deux à la fois, et le baiser devient une chose à trois langues dont personne ne sait plus qui la mène.",
    b("Moi. Je mène.", "haughty"),
    p("Non."),
    v("Non plus.", "amused"),
    "Elle rit dans vos deux bouches. Le salon bascule doucement ; le feu, le piano, la carafe, tout tourne autour de ce nœud de souffles et de mains.",
  ],
  [
    "Vous prenez Bellirith au mot de sa propre audace : vous poussez Valurn jusqu’au tabouret du piano, l’y asseyez et vous agenouillez entre ses longues jambes. Bellirith s’agenouille à côté de vous sans qu’on l’y invite, épaule contre épaule.",
    "Vous commencez. Vos lèvres l’enveloppent, descendent lentement, remontent ; Bellirith attend son tour en léchant la peau tendue à la base, puis vous vous relayez, une descente chacun, avec une émulation qui le fait s’agripper au couvercle du piano.",
    v("Si c’est un concours, je déclare forfait tout de suite.", "amused"),
    b("Tais-toi. On compte les points.", "sultry"),
    "Vous gardez la main : c’est vous qui décidez quand elle peut descendre, une paume sur sa nuque. Elle le reprend dans sa bouche chaque fois que vous le lâchez, et ses yeux rouges vous jurent qu’elle fera mieux.",
  ],
  [
    "Valurn se lève et rend la politesse à sa sœur. Il la soulève comme une plume, la dépose sur la méridienne et s’agenouille entre ses cuisses avec la solennité d’un homme qui va prier.",
    "Sa langue la parcourt en longues traînées lentes, puis s’attarde, tourne, presse. Bellirith s’arc-boute, une main enfoncée dans les cheveux bruns de son frère. Son autre main cherche à l’aveugle, vous trouve debout près d’elle et se referme sur vous, ses doigts griffus serrant au rythme de la bouche qui la dévore.",
    b("Embrasse-moi, toi. Il me rend folle et je veux que tu le voies.", "hungry"),
    "Vous vous penchez et l’embrassez. Elle gémit dans votre bouche à chaque coup de langue de Valurn, et votre baiser épouse sa cadence : léger quand il effleure, profond quand il appuie, suspendu quand il s’arrête au bord pour la faire attendre.",
  ],
  [
    "Quand Valurn se redresse, la barbe luisante, Bellirith roule sur le ventre parmi les coussins et vous jette un regard par-dessus son épaule, croupe haute, cornes basses.",
    "Vous vous placez derrière elle et la prenez d’un long mouvement, jusqu’au fond, en la tenant aux hanches. Elle gronde. Devant elle, Valurn s’est assis au bord de la méridienne ; elle le reprend dans sa bouche, et vous comprenez que chacun de vos coups de rein la pousse sur lui.",
    p("C’est moi qui décide du tempo. Ne bouge pas."),
    "Elle obéit, pour une fois, et vous trouvez la cadence : deux poussées lentes, une plus sèche, une pause au fond. Valurn suit le mouvement de sa tête en lui caressant la nuque. Au quatrième tour, elle se resserre autour de vous, tremble de la nuque aux talons, et sa première vague la prend la bouche pleine de son frère.",
  ],
  [
    "Elle se dégage, vous repousse d’une main et s’installe sur Valurn, assis dans la troisième chaise, dos à lui et face à vous. Elle descend sur lui avec une lenteur cruelle, en vous regardant, pour que vous ne manquiez rien de la manière dont elle l’accueille.",
    "Puis elle ondule. Ses hanches roulent, montent, retombent, et Valurn renverse la tête contre le dossier, les mains sur ses cuisses pâles, un son grave au fond de la gorge.",
    b("Approche. Embrasse-le pendant que je le monte.", "haughty"),
    "Vous vous penchez par-dessus son épaule et prenez la bouche de Valurn. Il vous embrasse avec une faim nouvelle, et Bellirith, prise entre vous, s’arrête net, plus un mouvement, pour vous entendre respirer tous les deux.",
    v("Elle va nous faire mourir.", "amused"),
    "Elle compte jusqu’à trois dans un souffle, puis repart plus fort, plus vite, comme si l’attente l’avait affamée.",
  ],
  [
    "Valurn vous attrape par le poignet et vous attire contre lui quand elle se laisse glisser au sol. Torse contre torse, vous sentez son cœur cogner contre le vôtre, et sa main grande et chaude se referme sur vous en même temps que la vôtre se referme sur lui.",
    "Vous vous caressez l’un l’autre au même rythme, front contre front, souffle contre souffle. Ses doigts connaissent leur affaire : une longue traction, un tour du poignet, une pression au sommet. Vous lui rendez exactement ce qu’il vous donne, et il rit dans votre cou, d’un rire cassé.",
    v("Vous apprenez vite, {player}.", "charming"),
    "Bellirith s’est agenouillée derrière vous. Elle vous mord la nuque, descend le long de votre dos à coups de langue, ses griffes sur vos hanches pour vous presser contre son frère, et sa voix rauque vous dicte la cadence à l’oreille : plus lent, plus fort, maintenant plus vite.",
  ],
  [
    "C’est elle qui réclame la fin, à sa manière : elle s’allonge sur le dos au milieu du tapis, ouvre les jambes pour son frère et tend la main vers vous.",
    "Valurn la prend d’une seule poussée, longue et profonde, et commence à la marteler d’un rythme ample qui fait glisser son dos sur la laine. Vous vous agenouillez près de son visage ; elle tourne la tête et vous accueille entre ses lèvres, et chaque coup de rein de Valurn se répercute jusqu’à vous à travers elle.",
    b("Ensemble. Je veux vous sentir ensemble.", "sultry"),
    "Par-dessus elle, Valurn vous attrape par la nuque et vous embrasse, et la cadence s’emballe. Des flammes jaillissent dans l’âtre. Bellirith se cambre, son cri vous traverse, et vous basculez tous les trois presque en même temps : elle d’abord, Valurn ensuite dans un grondement, vous enfin, la tête renversée, ses ongles plantés dans votre cuisse.",
  ],
  [
    "Vous restez étendu entre eux, sur le tapis tiède. Bellirith a posé la tête sur votre épaule, Valurn sur l’autre, et deux mains se sont rejointes sur votre poitrine : une pâle aux griffes noires, une large et hâlée.",
    "Le feu redescend. Quelqu’un respire fort, puis plus doucement. Valurn a fermé les yeux.",
    v("Je ne dors pas. Je réfléchis les yeux fermés.", "amused"),
    b("Il ronfle quand il réfléchit, tu verras.", "smug"),
  ],
  [
    "Bellirith se redresse la première pour vous examiner tour à tour avec un air de commissaire-priseur.",
    b("Tu as embrassé mon frère comme si tu voulais me le voler.", "teasing"),
    p("Et toi, tu l’as monté comme si tu voulais me rendre jaloux."),
    b("Ça a marché ?", "smug"),
    p("Non."),
    v("Si. Un peu. Je l’ai senti.", "amused"),
    "Elle éclate de rire et vous mord l’épaule pour la forme.",
  ],
  [
    "La carafe a roulé jusqu’au pied du piano. Valurn tend un bras démesuré et la ramène sans se lever. Il reste une gorgée au fond.",
    v("Une gorgée. Qui l’a méritée ?"),
    b("Moi.", "haughty"),
    p("Moi."),
    "Valurn la boit lui-même, pour vous mettre d’accord, puis la plante debout au milieu du tapis comme une borne entre vos trois territoires. Personne ne la respecte.",
  ],
];

/* Femme, hétéro : vos rapports sont avec Valurn ; Valurn et Bellirith ont les leurs. */
const X_FEMME_HETERO: Twelve = [
  [
    "Valurn s’agenouille devant votre fauteuil, et même à genoux il vous arrive presque aux yeux. Il pose les mains sur vos genoux, attend votre signe, et c’est Bellirith qui le lui donne à votre place : elle passe derrière lui, glisse les griffes dans ses cheveux bruns et lui pousse la tête vers le haut de vos cuisses.",
    b("Plus haut, mon frère. Tu sais très bien où.", "teasing"),
    p("Non. C’est moi qui décide où il va."),
    "Vous prenez Valurn par la barbe et relevez son visage vers le vôtre. Il sourit, ravi d’être disputé, et vous embrasse longuement pendant que derrière lui sa sœur, vexée et amusée, lui mordille l’oreille pour reprendre sa part.",
    v("Je crois que je vais adorer être le terrain de vos querelles.", "amused"),
  ],
  [
    "Bellirith défait la ceinture de son frère d’une main experte, sans regarder ce qu’elle fait, les yeux fixés sur vous. Vous vous levez face à lui et délacez vous-même votre robe, un lacet après l’autre, en prenant tout votre temps.",
    "Le tissu tombe. Valurn vous regarde comme on regarde un incendie qu’on n’a pas allumé, avec respect et un peu d’envie. Derrière lui, Bellirith a laissé glisser sa propre robe ; nue dans le contre-jour du feu, elle enlace son frère par la taille et pose le menton sur son épaule.",
    b("Ne fais pas ces yeux-là, {player}. Regarde-nous encore. Je veux voir ce que ça te fait.", "sultry"),
    p("Je n’ai rien dit."),
    b("Tes yeux l’ont dit pour toi.", "teasing"),
  ],
  [
    "Bellirith tourne le visage de Valurn vers elle et l’embrasse, voracement, comme pour vous montrer qu’elle était là avant vous. Il se laisse faire, mais ses yeux restent ouverts, et ce sont les vôtres qu’ils cherchent.",
    "Vous ne protestez pas. Vous tendez la main et le caressez, lui, par-dessous le baiser qu’elle lui vole, le long de sa hampe déjà lourde, et vous sentez le souffle de Valurn se briser contre la bouche de sa sœur.",
    b("Tricheuse.", "haughty"),
    p("Tu as commencé."),
    "Le salon se met à tourner lentement : le feu, le piano, les deux visages si proches qu’ils se partagent votre regard. Plus personne ne sait très bien à qui appartient la prochaine respiration.",
  ],
  [
    "Valurn vous rassoit dans le fauteuil, vous écarte les genoux de ses grandes mains et s’agenouille. Sa bouche commence par l’intérieur de votre cuisse, remonte, s’attarde exprès, et quand enfin elle vous trouve, c’est d’une longue caresse plate qui vous arrache un son que vous ne vous connaissiez pas.",
    "Puis il affine : deux petits coups vifs, une pression tournante, une pause, et il recommence, attentif au moindre tressaillement de vos hanches comme un musicien à la corde qui sonne juste.",
    "Derrière lui, Bellirith s’est agenouillée aussi. Elle a passé la main autour de lui et le caresse en mesure, au rythme exact de sa langue, pour le faire trembler quand il voudrait rester appliqué.",
    b("Plus vite, Valurn. Elle en a envie, regarde-la.", "sultry"),
    p("Non. Il reste lent. Je veux qu’il reste lent."),
  ],
  [
    "Vous le relevez par la barbe, le poussez à son tour dans la troisième chaise et tombez à genoux devant lui. Bellirith vous rejoint de l’autre côté de ses jambes, et vous échangez au-dessus de lui un regard de duellistes.",
    "Vous le prenez la première entre vos lèvres, une descente lente qui le fait jurer à mi-voix. Quand vous remontez, Bellirith prend la suite, plus vorace, et vous vous relayez ainsi sans un mot, chacune sa manière : l’une qui savoure, l’autre qui dévore.",
    v("Je vais mourir dans cette chaise. Je voulais que vous le sachiez.", "amused"),
    b("Pas avant qu’elle ait perdu, mon frère.", "hungry"),
    "Vous ne perdez pas. Vous reprenez la main en le gardant longtemps, très profond, jusqu’à ce que ses doigts s’enfoncent dans les accoudoirs et qu’une chaleur sèche monte du bois verni sous ses paumes.",
  ],
  [
    "Bellirith se redresse, vexée de ne pas avoir gagné, et se met à quatre pattes sur la méridienne, la croupe tendue vers son frère.",
    b("Prouve-lui que tu sais finir ce qu’on commence.", "haughty"),
    "Valurn se lève, se place derrière elle et entre en elle d’un long coup de rein qui lui coupe le souffle. Mais c’est vers vous qu’il tend la main : il vous attire debout contre son flanc, glisse les doigts entre vos jambes et les enfonce en vous au même rythme qu’il prend sa sœur.",
    "Chaque poussée vers elle est une poussée de ses doigts en vous. Vous vous agrippez à son épaule ; Bellirith gémit en mesure, griffes plantées dans le velours, et c’est elle qui cède la première, une vague violente qui la fait crier contre les coussins pendant que Valurn ralentit pour la laisser déferler.",
  ],
  [
    "Il se retire d’elle, vous soulève sans effort et vous allonge sur la méridienne encore tiède du corps de sa sœur. Vos chevilles trouvent ses épaules. Il vous regarde un long moment, comme pour vous le demander une dernière fois, et vous l’attirez à vous avec les talons.",
    "Il vous prend lentement, profondément, jusqu’à ce que vous le sentiez partout. Puis il bouge : de longs coups de rein appuyés, une pause au fond, un retrait presque complet, et le retour.",
    "Bellirith s’est assise sur le dossier de la méridienne. Elle a posé une main à plat au creux des reins de son frère et pousse à chaque mouvement, comme pour le régler sur une mesure qu’elle seule entend.",
    b("Plus fort. Elle peut le prendre plus fort.", "teasing"),
    p("Je décide. Garde ta main où elle est, et tais-toi."),
  ],
  [
    "Vous le renversez à votre tour. Il se retrouve dans la troisième chaise, vous à califourchon sur lui, et vous lui plaquez les poignets sur les accoudoirs. Il pourrait se libérer d’un geste ; il ne le fait pas.",
    "Vous descendez sur lui, vous l’accueillez tout entier et vous commencez à onduler, lentement, en cercles lourds. Bellirith, debout derrière le dossier, se penche, lui renverse la tête et l’embrasse à l’envers pendant que vous le chevauchez.",
    "Au bord, vous vous arrêtez. Plus un mouvement. Valurn gronde dans la bouche de sa sœur ; ses hanches se soulèvent pour vous chercher et vous les repoussez.",
    v("Cruelles. Vous êtes cruelles toutes les deux.", "amused"),
    "Vous comptez ses souffles, trois, quatre, puis vous repartez d’un coup, plus vite, et l’accoudoir sous son poing se met à fumer doucement.",
  ],
  [
    "Il vous soulève, vous retourne et vous pose à genoux devant la cheminée, les mains sur le pare-feu de cuivre tiède. Il s’agenouille derrière vous et vous reprend d’une seule poussée qui vous fait voir les flammes de plus près.",
    "Bellirith s’agenouille à côté de vous, épaule contre la vôtre, et guide la main libre de son frère entre ses propres cuisses. Il vous prend toutes les deux au même rythme, l’une par ses coups de rein, l’autre par ses doigts, et vos deux souffles se mettent à se répondre.",
    b("Plus vite, maintenant. Valurn, c’est un ordre.", "sultry"),
    p("Plus vite, Valurn."),
    "Il obéit à la seule voix qui compte. La cadence monte, s’emballe, les flammes se couchent et se relèvent avec elle ; votre sommet vous plie en deux contre le cuivre, celui de Bellirith éclate à côté de vous, et Valurn vous suit, le front entre vos omoplates, dans un long grondement qui fait trembler le pare-feu.",
  ],
  [
    "Vous vous effondrez sous le plaid que quelqu’un a tiré du divan, le dos contre le flanc de Valurn, sa respiration lente dans vos cheveux. Bellirith s’est roulée en boule de l’autre côté de lui, une jambe pâle jetée en travers des siennes.",
    "Le feu s’est calmé. Valurn a les yeux fermés et un sourire qui ne veut pas partir.",
    v("Je ne bougerai plus jamais. Faites suivre mon courrier ici.", "amused"),
    b("Tu n’as jamais reçu une lettre de ta vie.", "smug"),
  ],
  [
    "Bellirith se redresse sur un coude, les cheveux en bataille, et vous désigne d’une griffe accusatrice.",
    b("Toi. Tu m’as volé mon frère.", "inviting"),
    p("Je l’ai emprunté. Je te le rends."),
    b("Il est abîmé.", "teasing"),
    v("Je suis très bien. Je suis même mieux que bien.", "amused"),
    "Vous riez tous les trois sous le plaid, trop las pour faire semblant de vous disputer, et pour une fois personne n’a le dernier mot.",
  ],
  [
    "La carafe s’est couchée sur le tapis sans se vider tout à fait. Vous la redressez au centre, entre vos trois corps, avec la solennité d’un arbitre.",
    p("Il reste une gorgée. Je la mets en jeu."),
    b("Je la gagne.", "teasing"),
    v("Elle triche."),
    "Vous la buvez pendant qu’ils se disputent et vous leur montrez le fond vide. Valurn proteste pour la forme ; Bellirith vous regarde avec une admiration qu’elle ne vous avouera jamais.",
  ],
];

/* Femme, bi : vos rapports sont avec Valurn et avec Bellirith ; eux deux ont aussi les leurs. */
const X_FEMME_BI: Twelve = [
  [
    "Valurn s’est glissé contre vous dans le grand fauteuil, si grand qu’il en déborde, un bras derrière vos épaules. Bellirith s’est perchée sur l’accoudoir, jambes croisées, et vous regarde tous les deux comme on regarde un plat qu’on hésite à entamer.",
    b("Vous faites un joli tableau. Il manque quelque chose.", "inviting"),
    "Elle se penche par-dessus vous, attrape la barbe de son frère et l’embrasse lentement, à pleine bouche, juste au-dessus de votre visage. Puis elle redescend et vous offre le même baiser, avec le même goût de vin et de lui.",
    p("Non. Pas comme ça. Recommence, et cette fois, regarde-moi la première."),
    b("Elle commande. J’adore quand elles commandent.", "teasing"),
  ],
  [
    "Bellirith délace votre robe dans votre dos, ses griffes effleurant chaque vertèbre comme les touches d’un clavier. Valurn embrasse votre épaule à mesure qu’elle la dénude, puis votre gorge, puis l’arrondi d’un sein, avec une patience qui vous met au supplice.",
    "Le tissu glisse jusqu’à vos hanches, puis plus bas. Bellirith se dévêt d’un mouvement d’épaule, nue d’un coup, et défait la ceinture de son frère sans quitter vos yeux.",
    b("Regarde. Ou viens. Je te laisse choisir par où tu entres dans le jeu.", "sultry"),
    p("Je vais d’abord regarder."),
    v("Elle va d’abord regarder. Applique-toi, ma sœur.", "amused"),
  ],
  [
    "Vous les poussez l’un vers l’autre, une main sur chaque torse, et vous reculez d’un pas pour les voir.",
    p("Montrez-moi."),
    "Bellirith ne se fait pas prier. Elle enlace son frère, l’embrasse, descend le long de son torse à coups de dents, et Valurn la soulève contre lui avec l’aisance d’une vieille habitude, ses grandes mains sous ses cuisses. Ils se connaissent, ça se voit : il sait exactement où elle aime être mordue.",
    "Vous ne tenez pas longtemps à distance. Vous revenez vous coller dans le dos de Bellirith, vos seins contre ses omoplates, vos mains sur ses hanches, et le salon se met à tanguer autour de ce nœud de trois corps qui ne sait plus lequel retient l’autre.",
    b("Ne t’arrête pas. Toi, surtout, ne t’arrête pas.", "hungry"),
  ],
  [
    "Valurn allonge Bellirith sur la méridienne et s’agenouille entre ses cuisses ouvertes. Vous vous installez à sa tête, ses cornes contre votre ventre, et vous vous penchez pour prendre sa bouche à l’envers.",
    "La langue de Valurn la parcourt longuement, puis resserre le jeu : trois petits coups vifs, une longue caresse appuyée, un tourbillon. Chaque coup se répercute dans le baiser que vous lui donnez ; elle gémit contre vos lèvres en mesure, comme si vous lui teniez le souffle pendant qu’il lui tient le reste.",
    b("Il a toujours eu la langue trop habile. Toi, ne lâche pas ma bouche.", "sultry"),
    "Vous ne la lâchez pas. Vos mains descendent sur ses seins, pincent, roulent, et vous sentez la vague monter en elle sous vos paumes sans la laisser venir encore. Valurn ralentit dès qu’elle approche, sur un signe de vous.",
  ],
  [
    "Vous changez de place avec lui. Vous vous agenouillez à votre tour près de Bellirith, glissez la main entre ses cuisses et la trouvez trempée, frémissante. Deux doigts s’enfoncent en elle, recourbés, pendant que votre pouce cherche le petit nœud tendu au sommet.",
    "Valurn s’est relevé près de la tête de sa sœur. Elle tourne le visage et le prend dans sa bouche, et ses va-et-vient sur lui épousent ceux de vos doigts en elle : quand vous plongez, elle l’avale ; quand vous ressortez, elle remonte en le léchant.",
    v("Elle obéit à votre main, {player}. Je ne l’ai jamais vue obéir à personne.", "amused"),
    "Bellirith grogne une protestation qui n’arrive jamais à destination. Elle s’arrête au bord, tremblante, et vous retirez vos doigts au dernier moment, pour la faire attendre.",
  ],
  [
    "Vous ne la faites pas attendre longtemps. Vous vous mettez à genoux devant elle, assise au bord de la méridienne, et Valurn vient s’agenouiller derrière vous, ses grandes mains sur vos hanches.",
    "Il entre en vous lentement, et chacune de ses poussées vous penche vers Bellirith. Votre bouche la trouve, vos lèvres l’enveloppent, et c’est la cadence de Valurn qui règle votre langue : un coup de rein, un coup de langue, une pause au fond, une caresse lente.",
    b("Ne vous arrêtez pas, tous les deux. Je vous l’interdis.", "hungry"),
    "Elle se cambre au-dessus de vous, une main dans vos cheveux, l’autre dans ceux de son frère par-dessus votre épaule, et sa première vague la prend d’un coup, violente, sous votre bouche, pendant que Valurn ralentit pour que vous la sentiez trembler jusqu’au bout.",
  ],
  [
    "Bellirith vous repousse sur les coussins avec un regard de revanche et s’allonge entre vos jambes. Elle se met à genoux, la croupe haute, et c’est Valurn qui vient la prendre par-derrière, d’un long coup de rein qui la jette en avant, la bouche sur vous.",
    "Alors la mesure se transmet. Chaque poussée de Valurn enfonce la langue de sa sœur en vous ; chaque retrait la fait remonter en traînée lente. Vous n’avez qu’à vous laisser porter par cette double cadence qui passe par elle pour arriver jusqu’à vous.",
    v("Je mène la danse, pour une fois. Profitez-en.", "amused"),
    b("Plus lent, toi. Elle doit tenir.", "haughty"),
    p("Non. Plus fort, Valurn. Je tiendrai."),
  ],
  [
    "Vous renversez Valurn sur le dos parmi les coussins et vous l’enjambez. Vous descendez sur lui, très lentement, pendant que Bellirith s’installe à califourchon sur son visage, face à vous.",
    "Vous ondulez sur lui ; elle ondule sur sa bouche. Vos deux bassins trouvent la même houle, et vous vous retrouvez nez à nez avec Bellirith, ses mains sur vos seins, les vôtres sur ses hanches, à vous embrasser par-dessus le corps de son frère.",
    b("Arrête. Au bord. Tiens-le là.", "sultry"),
    "Vous vous figez ensemble, elle et vous. Sous vous, Valurn gronde, cherche, supplie des hanches. Vous comptez trois souffles sur la bouche de Bellirith, puis vous repartez toutes les deux d’un même élan, plus vite, et un coussin se met à roussir sous la main de Valurn.",
    v("Pardon pour le coussin.", "amused"),
  ],
  [
    "Vous finissez couchés sur le flanc, emboîtés tous les trois : Valurn dans votre dos, en vous, une main sur votre hanche ; Bellirith face à vous, si près que vos souffles se mélangent.",
    "Valurn reprend, de longs coups de rein qui vous poussent contre elle. Vos doigts trouvent Bellirith, les siens vous trouvent, et le bras de Valurn passe par-dessus votre taille pour la rejoindre elle aussi, si bien que plus personne ne sait quelle main est à qui.",
    b("Maintenant. Tous les trois, maintenant.", "sultry"),
    "La cadence monte, s’emballe, et le feu gronde avec elle dans l’âtre ; votre sommet vous arrache un cri contre la bouche de Bellirith, le sien lui répond, et Valurn vous rejoint le dernier, le visage enfoui dans vos cheveux, son grondement grave roulant dans votre dos.",
  ],
  [
    "Vous restez allongée entre eux, enroulée dans leurs bras et leurs jambes. Une main de chacun est restée posée sur vous, l’une sur votre hanche, l’autre sur votre poitrine, et ni l’un ni l’autre ne semble pressé de la reprendre.",
    "Valurn a fermé les yeux. Bellirith joue avec une mèche de vos cheveux, l’enroule autour d’une griffe, la déroule.",
    b("Ne parle pas. Si tu parles, ce sera fini.", "smug"),
    v("Je ne parlais pas.", "amused"),
  ],
  [
    "Ça ne dure pas, bien sûr. Bellirith s’étire comme un fauve repu et vous lance un regard en coin.",
    b("Tu as dit non à une succube, ce soir. Plusieurs fois.", "smug"),
    p("Et tu as adoré ça."),
    b("Je n’ai rien dit de tel.", "teasing"),
    v("Elle l’a crié, je crois. Assez fort pour le piano.", "amused"),
    "Elle vous jette à tous les deux le même regard assassin, puis éclate de rire contre votre épaule.",
  ],
  [
    "La carafe vous attend au bord du tapis. Il reste une gorgée au fond, une seule, dorée dans la lumière basse.",
    p("On la partage ?"),
    b("Une gorgée en trois, c’est une insulte.", "teasing"),
    v("Alors buvez-la, {player}. Toute."),
    "Vous la buvez tout entière sous leurs deux regards et reposez la carafe vide entre vous trois. Bellirith la fait rouler du bout d’un doigt jusqu’à Valurn, qui la renvoie, et le jeu dure bien plus longtemps qu’il ne le devrait.",
  ],
];

export const BV_D_EXPLICIT: Record<"homme-hetero" | "homme-bi" | "femme-hetero" | "femme-bi", BVDExplicitVariant> = {
  "homme-hetero": {
    chapters: X_HOMME_HETERO,
    positions: [
      "debout entre ses genoux, Valurn à son cou derrière le fauteuil",
      "dévoilement contre le torse de Valurn, ses mains sur elle",
      "Bellirith à genoux devant Valurn, sa main sur lui",
      "Bellirith, bouche sur Valurn, vous tenez sa chevelure",
      "sur la méridienne, votre bouche sur elle, Valurn tient ses poignets",
      "à quatre pattes, Valurn en elle, sa bouche sur vous",
      "debout contre Valurn, vous en elle, ses doigts sur elle",
      "la troisième chaise, elle sur vous, sa main sur Valurn",
      "vous deux en elle, sur la chaise",
      "allongés, sa joue sur votre poitrine",
      "sur un coude, la répartie",
      "la dernière gorgée, bue par vous",
    ],
    bellirithMoods: ["", "teasing", "sultry", "hungry", "hungry", "sultry", "hungry", "haughty", "sultry", "smug", "teasing", "smug"],
    valurnMoods: ["", "taquin", "provocateur", "souffle-court", "complice", "sourire-essouffle", "joute", "souffle-court", "souffle-court", "yeux-fermes", "sourire-essouffle", "provocateur"],
  },
  "homme-bi": {
    chapters: X_HOMME_BI,
    positions: [
      "entre les deux fauteuils, une main dans chacune",
      "dévoilement : votre chemise ouverte par Valurn",
      "baiser à trois, debout devant le feu",
      "à genoux devant Valurn sur le tabouret, Bellirith à côté de vous",
      "Valurn, bouche sur Bellirith, sa main sur vous",
      "Bellirith à plat ventre, vous en elle, sa bouche sur Valurn",
      "la troisième chaise, Bellirith sur Valurn, vous à sa bouche",
      "torse contre torse avec Valurn, Bellirith dans votre dos",
      "Bellirith sur le dos, Valurn en elle, vous à ses lèvres",
      "étendu entre eux deux, une main de chacun sur vous",
      "au tapis, la répartie",
      "la carafe plantée comme une borne",
    ],
    bellirithMoods: ["", "haughty", "smug", "haughty", "sultry", "hungry", "hungry", "haughty", "inviting", "sultry", "smug", "teasing"],
    valurnMoods: ["", "taquin", "joute", "complice", "souffle-court", "provocateur", "complice", "souffle-court", "sourire-essouffle", "yeux-fermes", "sourire-essouffle", "provocateur"],
  },
  "femme-hetero": {
    chapters: X_FEMME_HETERO,
    positions: [
      "assise dans votre fauteuil, Valurn à genoux, Bellirith derrière lui",
      "dévoilement debout face à lui, Bellirith nue contre son dos",
      "Bellirith l’embrasse, votre main sur lui",
      "dans le fauteuil, sa bouche sur vous, la main de Bellirith sur lui",
      "à genoux devant lui avec Bellirith, vos bouches en relais",
      "Bellirith à quatre pattes, Valurn en elle, ses doigts en vous",
      "sur la méridienne, chevilles à ses épaules, Bellirith pousse ses reins",
      "à califourchon sur lui dans la troisième chaise, Bellirith à sa bouche",
      "à genoux au pare-feu, lui derrière vous, sa main en Bellirith",
      "sous le plaid, votre dos contre son flanc",
      "assise, le plaid aux épaules, entre les deux rires",
      "la carafe redressée au centre du tapis",
    ],
    bellirithMoods: ["", "teasing", "sultry", "haughty", "sultry", "hungry", "haughty", "teasing", "sultry", "smug", "inviting", "teasing"],
    valurnMoods: ["", "taquin", "joute", "provocateur", "complice", "souffle-court", "sourire-essouffle", "joute", "souffle-court", "yeux-fermes", "sourire-essouffle", "provocateur"],
  },
  "femme-bi": {
    chapters: X_FEMME_BI,
    positions: [
      "dans votre fauteuil, Valurn contre vous, Bellirith sur l’accoudoir",
      "dévoilement : robe délacée par Bellirith, Valurn à votre épaule",
      "eux deux enlacés, vous dans le dos de Bellirith",
      "Valurn, bouche sur Bellirith, vous à sa bouche",
      "vos doigts en Bellirith, sa bouche sur Valurn",
      "à genoux devant Bellirith, Valurn en vous",
      "sur les coussins, Bellirith sur vous, Valurn en elle",
      "sur Valurn, Bellirith sur sa bouche, face à vous",
      "sur le flanc, Valurn dans votre dos, Bellirith face à vous",
      "allongée entre eux, une main de chacun",
      "au tapis, la répartie revient",
      "la dernière gorgée, bue tout entière",
    ],
    bellirithMoods: ["", "inviting", "sultry", "hungry", "sultry", "hungry", "hungry", "haughty", "sultry", "smug", "smug", "teasing"],
    valurnMoods: ["", "taquin", "joute", "complice", "complice", "provocateur", "souffle-court", "joute", "souffle-court", "yeux-fermes", "sourire-essouffle", "provocateur"],
  },
};
