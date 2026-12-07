import { b, p, v, type BVChapter } from "./bellirith-valurn-intimacy-kit";

/**
 * Voie D « La troisième chaise reste » · texte dédié au réglage Explicite (Sésha, 7 décembre 2026).
 *
 * Douze temps par variante (homme ou femme, rapprochement hétéro ou bi), tous inédits : rien n’est repris
 * du Suggestif ni des voies A, B et C. Règle canonique absolue : Bellirith et Valurn sont demi-frère et
 * demi-sœur ; leurs gestes intimes vont toujours vers vous, jamais l’un vers l’autre, et leurs corps ne se
 * touchent pas. Le désir de Bellirith naît de vos refus et de vos reprises en main, jamais de votre docilité.
 * La brûlure de Valurn n’est mentionnée qu’une fois, au dévoilement (VALURN_REVEAL, ajouté par
 * bellirith-valurn-intimacy-d.ts au deuxième temps).
 *
 * Points d’accroche pour le jeu de rythme (raccord de Sillage) : BV_D_EXPLICIT_TEMPS donne l’identifiant,
 * l’ordre et le rôle de chaque temps. Le choix « Reprendre la main » tombe après x03 (index 2) ; les temps
 * x04 à x06 (index 3 à 5) portent les trois phases actuelles du jeu (prise, croisement, retombée) ;
 * le texte reprend à x07 (index 6) après une partie finie.
 */

export type BVDTempsPhase = "fil" | "cadence" | "sommet" | "retombee";
export type BVDRhythmPhase = "prise" | "croisement" | "retombee";
export type BVDTemps = { id: string; index: number; phase: BVDTempsPhase; label: string; rhythm?: BVDRhythmPhase; choiceAfter?: true };

export const BV_D_EXPLICIT_TEMPS: readonly BVDTemps[] = [
  { id: "x01-approche", index: 0, phase: "fil", label: "Approche" },
  { id: "x02-devoilement", index: 1, phase: "fil", label: "Dévoilement" },
  { id: "x03-vertige", index: 2, phase: "fil", label: "Vous perdez le fil", choiceAfter: true },
  { id: "x04-prise", index: 3, phase: "cadence", label: "Vous reprenez la main", rhythm: "prise" },
  { id: "x05-croisement", index: 4, phase: "cadence", label: "Croisement des cadences", rhythm: "croisement" },
  { id: "x06-premiere-vague", index: 5, phase: "cadence", label: "Première vague", rhythm: "retombee" },
  { id: "x07-relance", index: 6, phase: "cadence", label: "Relance" },
  { id: "x08-montee", index: 7, phase: "cadence", label: "Montée" },
  { id: "x09-sommet", index: 8, phase: "sommet", label: "Sommet" },
  { id: "x10-souffles", index: 9, phase: "retombee", label: "Les souffles" },
  { id: "x11-repartie", index: 10, phase: "retombee", label: "La répartie revient" },
  { id: "x12-carafe", index: 11, phase: "retombee", label: "La dernière gorgée" },
];

export type Twelve = readonly [BVChapter, BVChapter, BVChapter, BVChapter, BVChapter, BVChapter, BVChapter, BVChapter, BVChapter, BVChapter, BVChapter, BVChapter];
export type BVDExplicitVariant = { chapters: Twelve; positions: readonly string[]; bellirithMoods: readonly string[]; valurnMoods: readonly string[] };

/* ------------------------------------------------------------------ Homme, hétéro : Bellirith, Valurn au métronome */
const X_HOMME_HETERO: Twelve = [
  [
    "Bellirith ne se lève pas. Elle ouvre les genoux juste assez pour que vous puissiez vous tenir entre eux, debout devant son fauteuil, et elle vous regarde d’en bas comme on regarde un trône qu’on a décidé de prendre. Le feu est dans votre dos ; son visage reçoit toute la lumière, ses yeux rouges aussi.",
    "Elle vous attrape par la ceinture et tire. Vous résistez d’un pouce. Ses griffes se referment sur le cuir, tirent encore, et vous ne bougez toujours pas. Quelque chose s’allume au fond de son regard, une étincelle de joueuse qui vient de voir l’autre relancer.",
    b("Tu comptes me faire attendre dans mon propre salon ?", "haughty"),
    p("Dans le salon du palais. Et oui."),
    "Vous vous penchez seulement quand elle a cessé de tirer. Le baiser a le goût du vin épicé de la carafe ; elle mord votre lèvre inférieure, la relâche, recommence plus doucement. De l’autre côté du feu, Valurn a pris le métronome de laiton sur le manteau de la cheminée et le remonte avec un soin d’horloger.",
    v("Je ne regarde pas. Je règle la mesure. Vous me remercierez.", "amused"),
  ],
  [
    v("Il fait une chaleur de forge, ici. Je n’y suis pour rien. Presque rien.", "amused"),
    "Bellirith se lève enfin, et c’est pour se placer face à vous, dos à la cheminée. Elle porte vos deux mains jusqu’aux agrafes de sa robe, au creux de sa nuque, sous la chevelure noire striée de rouge, puis elle les lâche et attend. Vous défaites la première. Elle soupire. La deuxième. Elle cesse de sourire.",
    "La soie sombre glisse de ses épaules, s’accroche un instant à la pointe de ses seins, puis cède et tombe en flaque à ses pieds nus. Elle ne cache rien. Elle a la peau pâle comme une cendre fraîche, des hanches pleines, un ventre plat que la lueur des flammes caresse à votre place, et plus bas une ombre soignée qu’elle ne vous laisse contempler qu’une seconde avant de prendre votre menton entre deux doigts.",
    b("Ta chemise. Maintenant.", "haughty"),
    p("Tout à l’heure."),
    "Elle plisse les yeux. Puis elle rit, bas, et s’assoit sur l’accoudoir pour mieux vous regarder ne pas obéir.",
  ],
  [
    "Elle ne vous laisse pas le temps de savourer votre refus. D’une paume posée à plat sur votre torse, elle vous fait reculer de trois pas, jusqu’à ce que vos mollets heurtent la troisième chaise, et vous y assoit d’une poussée. Puis elle vous enjambe, nue, un genou de chaque côté de vos cuisses, et votre chemise s’ouvre sous ses griffes, bouton après bouton, sans qu’un seul ne saute.",
    "Elle se laisse descendre sur vos genoux et ondule, lentement, assise sur l’étoffe tendue de votre pantalon, là où votre envie d’elle ne se cache plus. Chaque roulement de hanches vous coupe une phrase en deux. Sa bouche court sur votre cou, votre oreille, votre clavicule ; elle vous parle entre deux baisers et vous ne comprenez qu’un mot sur trois.",
    v("Elle triche. Elle a toujours triché à ce jeu-là. Vous perdez le fil, {player}, et mon métronome aussi.", "amused"),
    b("Tais-toi et compte, toi.", "sultry"),
    "Le balancier de laiton cogne, régulier. Elle s’applique à onduler à contretemps, exprès, et vous sentez votre souffle se ranger de son côté à elle.",
  ],
  [
    "Vous refermez les mains sur ses hanches et l’arrêtez net. Elle proteste d’un grognement ; vous vous levez avec elle dans les bras, faites deux pas et la déposez assise sur la longue table des partitions. Les feuillets s’envolent et glissent sur le tapis. Elle ouvre la bouche pour commander. Vous posez un doigt dessus.",
    "Votre main descend le long de son ventre, s’attarde sur le duvet sombre, et vos doigts trouvent la chaleur glissante qui les attend plus bas. Vous l’ouvrez lentement, deux doigts qui écartent, un troisième qui effleure à peine le petit nœud tendu tout en haut, sans appuyer. Elle se cambre pour le chercher. Vous retirez la main d’un rien.",
    b("Tu me fais languir. Moi.", "hungry"),
    p("Je règle la mesure. Pas Valurn. Pas toi."),
    "Vous reprenez, au rythme du balancier cette fois : des cercles lents, puis un doigt qui s’enfonce en elle, recourbé, patient, et qui revient à chaque coup de laiton. Bellirith agrippe le bord de la table, les ongles plantés dans le bois verni, et elle vous regarde avec une stupeur affamée, comme si personne ne lui avait jamais pris le tempo des mains.",
  ],
  [
    "Vous la faites glisser de la table jusqu’au tapis et vous vous agenouillez devant elle, ses cuisses largement ouvertes. Elle s’appuie sur les coudes pour ne rien manquer. Vous embrassez le creux de son genou, la peau fine de l’aine, puis votre bouche se pose sur elle, chaude, et remonte d’un seul trait le long de son sillon jusqu’au point qui la fait tressaillir.",
    "Valurn remonte le métronome d’un cran. Le balancier accélère. Bellirith, elle, frappe le pied de la table de ses griffes, long, court, plein, à contretemps, pour vous imposer sa propre mesure. Les deux cadences se croisent au-dessus de vous ; c’est votre langue qui choisit, une fois l’une, une fois l’autre, et jamais celle qu’elle attend.",
    v("Vous voyez ? Il n’écoute aucun de nous deux. Le seul homme raisonnable de la pièce.", "amused"),
    b("Le seul que tu n’aies pas encore réussi à agacer, plutôt.", "sultry"),
    "Ses cuisses se referment sur vos tempes. Vous les rouvrez des deux mains, fermement, et vous continuez, la langue tantôt pointue sur sa perle gonflée, tantôt large et lente, les lèvres qui l’aspirent avec douceur, jusqu’à ce que ses griffes lâchent le bois et viennent s’emmêler à vos cheveux.",
  ],
  [
    "Elle vient sous votre bouche sans prévenir, ou plutôt en prévenant trop tard, un juron d’une langue que vous ne connaissez pas étranglé au fond de la gorge. Ses hanches se soulèvent du tapis, retombent, se soulèvent encore. Vous ne la lâchez pas ; vous ralentissez seulement, une caresse par vague, jusqu’à ce que les vagues s’espacent.",
    "Elle frissonne longtemps. Ses talons glissent sur la laine, ses doigts se desserrent dans vos cheveux, et quand vous relevez enfin la tête, elle vous regarde d’en dessous de ses cils avec une expression que vous ne lui avez jamais vue : le désarroi ravi de quelqu’un qui a perdu une manche et réclame aussitôt la suivante.",
    v("Le balancier s’est arrêté tout seul. Je le note pour la postérité.", "away"),
    b("Note aussi que je n’ai rien demandé.", "smug"),
    p("Tu as demandé trois fois. Je n’en ai écouté aucune."),
    "Elle rit, le souffle encore cassé, et cache ses yeux sous son avant-bras.",
  ],
  [
    "Elle se relève la première et vous attire contre la haute colonne de marbre, près des rideaux, assez loin du feu pour que la pierre soit froide sous votre paume. Votre pantalon tombe enfin. Elle vous prend dans sa main, vous jauge du poignet comme on soupèse une lame, et ses yeux rouges remontent jusqu’aux vôtres avec un défi tout neuf.",
    "Vous la soulevez contre la colonne. Elle noue une jambe à votre taille, garde l’autre pied sur le tapis, et vous la guidez sur vous en une seule coulée lente. Elle est brûlante, serrée, encore frémissante de sa première vague, et la façon dont elle vous accueille lui arrache un son qui n’a rien de théâtral. Vous restez immobile, au plus profond, le front contre le sien.",
    b("Bouge.", "haughty"),
    p("Non. Pas encore."),
    "Vous comptez jusqu’à cinq contre sa bouche. Elle vous insulte à chaque chiffre, de plus en plus tendrement. Au cinquième, vous reculez presque entièrement et revenez d’un coup de reins qui fait vibrer la colonne, et elle vous plante ses griffes dans les épaules en riant comme une perdante qui vient de gagner.",
  ],
  [
    "Vous la ramenez à la troisième chaise. Cette fois, c’est vous qui vous y asseyez, et elle qui s’y installe en vous tournant le dos, collée à votre torse, les pieds posés de part et d’autre sur les barreaux. Elle s’abaisse sur votre vigueur avec une lenteur cruelle, pouce après pouce, la tête renversée sur votre épaule pour vous regarder la subir.",
    "Vous ne la laissez pas mener longtemps. Une main sur sa gorge, sans serrer, juste posée là où son pouls cogne ; l’autre à plat sur son bas-ventre, deux doigts qui encadrent l’endroit où vous vous rejoignez et pressent au rythme de vos poussées. Elle monte et descend sur vous, d’abord à son allure, puis à la vôtre, parce que vous la retenez par les hanches chaque fois qu’elle veut aller trop vite.",
    v("Je tourne le dos au feu. Non, à vous. Enfin, je tourne le dos.", "neutral"),
    "Valurn s’est installé de l’autre côté de la cheminée, face aux flammes, et il les fait baisser d’un geste, si bas que la pièce devient d’ambre et d’ombre. Bellirith ne lui accorde pas un regard. Renversée contre vous, elle n’a d’yeux que pour l’homme qui lui refuse sa cadence.",
    b("Plus vite. S’il te plaît. Voilà, je l’ai dit. Ne t’y habitue pas.", "hungry"),
  ],
  [
    "Vous la portez jusqu’au tapis devant les braises et la couchez sur le dos. Elle lève elle-même les jambes et pose ses chevilles sur vos épaules, les orteils recourbés, avec un sourire de duelliste qui sait que la passe suivante sera la dernière. Vous revenez en elle d’une poussée profonde, jusqu’au bout, et l’angle lui coupe la respiration.",
    "Vous la prenez longuement, à coups amples et lourds, en la regardant dans les yeux. Ses seins tressautent à chaque assaut, ses griffes labourent la laine, et ses cornes accrochent un coussin qu’elle envoie promener d’un coup de tête. Vous accélérez quand elle cesse de parler. Vous ralentissez quand elle recommence à ordonner. Elle comprend le marché à la troisième fois, et elle se tait.",
    "Le plaisir la prend la première, en une longue crispation qui vous serre au plus profond d’elle et vous entraîne aussitôt. Vous vous répandez en elle avec un grondement que vous ne vous connaissiez pas, le front tombé contre son genou, pendant qu’elle vous tient par la nuque et vous garde là jusqu’au dernier soubresaut.",
    b("Là. Enfin. Ne bouge plus.", "sultry"),
  ],
  [
    "Vous basculez sur le côté, puis sur le dos. Elle se glisse en travers de vous, la joue posée sur votre ventre qui monte et descend encore trop vite, les cheveux répandus sur vos cuisses comme de l’encre renversée. Personne ne parle. Les braises claquent. Quelque part derrière vous, le métronome qu’on a oublié d’arrêter finit par s’immobiliser sur un dernier tic sec.",
    "Valurn le cueille dans sa main pour l’empêcher de repartir. Il a les yeux fermés, la tête appuyée contre le marbre de la cheminée, et l’air d’un homme qui écoute une musique que personne d’autre n’entend.",
    v("Pour la déposition de demain : j’ai fermé les yeux à partir de la colonne.", "away"),
    b("Menteur. À partir de la table.", "smug"),
  ],
  [
    "Elle finit par se redresser, s’adosse à la troisième chaise renversée sur le flanc et vous tire contre elle, votre dos contre sa poitrine, ses bras croisés sur votre torse comme une ceinture de garde. Ses griffes dessinent des lettres sur votre peau. Vous devinez un B, puis un mot entier que vous ne parvenez pas à lire, et qu’elle efface aussitôt de la paume.",
    b("Tu m’as dit non quatre fois, ce soir. J’ai compté.", "teasing"),
    p("Cinq."),
    b("Cinq. Je retire ce que j’ai dit sur ta mémoire.", "teasing"),
    v("Six, si l’on compte le tapis. Il ne voulait pas que vous le déplaciez.", "amused"),
    "Bellirith lui lance un coussin sans le regarder. Il l’attrape sans ouvrir les yeux. Pour la première fois de la nuit, leurs deux rires partent ensemble, et s’arrêtent ensemble, un peu trop vite.",
  ],
  [
    "Il reste une gorgée au fond de la carafe. Valurn la pose sur le tapis, à égale distance de vous deux, et retourne s’asseoir près du feu sans y toucher. Bellirith tend la main. Vous tendez la vôtre. Vos doigts se rencontrent sur le col de cristal, et ni l’un ni l’autre ne lâche.",
    b("Elle est à moi. J’ai perdu le plus de verres.", "haughty"),
    p("Justement. Tu as assez bu."),
    "Vous la buvez. Elle vous regarde faire, outrée, ravie, puis vous embrasse pour reprendre ce qui reste sur vos lèvres. Le feu n’est plus qu’un lit de braises. Personne ne propose d’aller se coucher, et la troisième chaise reste couchée sur le flanc jusqu’au matin.",
  ],
];

/* ------------------------------------------------------------------ Homme, bi : vous au milieu, Bellirith et Valurn */
const X_HOMME_BI: Twelve = [
  [
    "Vous restez debout entre les deux fauteuils. Bellirith vous prend la main gauche, Valurn la droite, et pendant un instant ridicule vous ressemblez à un accusé qu’on présente à deux juges. Bellirith tire la première. Vous vous penchez vers elle, et son baiser vous attend, appuyé, avec cette manie qu’elle a de reculer d’un rien pour vous obliger à la suivre.",
    "Vous ne la suivez pas. Vous restez où vous êtes, et c’est elle qui revient, sourcils froncés, plus affamée. Dans votre main droite, les doigts de Valurn se resserrent ; quand vous vous tournez vers lui, il a perdu son sourire de salon.",
    v("Je peux attendre mon tour. J’ai l’habitude des antichambres.", "charming"),
    p("Vous n’attendrez pas."),
    "Vous l’embrassez aussi. Sa barbe vous râpe le menton, sa bouche est plus douce que sa voix, et il soupire contre vos lèvres comme un homme qui pose un fardeau. Bellirith, derrière vous, vous mord l’épaule à travers la chemise pour vous rappeler qu’elle existe.",
  ],
  [
    "Il se tourne ensuite vers vous et ouvre votre chemise à son tour, sans hâte, en commentant chaque bouton comme une clause qu’il relirait. Bellirith, elle, ne demande l’aide de personne. Elle dégrafe sa robe d’une main, dans votre dos, et la laisse tomber avec un bruit de soie qui vous fait tourner la tête plus vite que n’importe quel ordre.",
    "Elle se tient nue devant le feu, les cornes ourlées de lumière, la chevelure noire et rouge tombant jusqu’aux reins. Ses seins lourds se soulèvent au rythme d’une respiration qu’elle ne gouverne plus tout à fait. Elle s’avance jusqu’à frôler votre torse du sien, et sa main glisse sur votre estomac, s’arrête sur votre ceinture, la déboucle.",
    b("Il te déshabille comme on lit un contrat. Moi, je signe.", "inviting"),
    v("Signez. J’ai toujours aimé les témoins.", "amused"),
    "Votre pantalon tombe. Vous voilà nu entre eux, et plus personne ne rit.",
  ],
  [
    "Ils vous font asseoir dans la troisième chaise. Bellirith vous enjambe aussitôt, un genou de chaque côté de vos cuisses, et se frotte contre votre membre tendu sans le prendre, en longs glissements mouillés qui vous font serrer les accoudoirs. Valurn s’agenouille à votre droite, et sa bouche trouve votre cou, sous l’oreille, là où la peau est la plus fine.",
    "Vous ne savez plus où regarder. Une bouche sur votre gorge, un ventre contre le vôtre, deux mains qui ne se rencontrent jamais et se partagent pourtant votre corps comme deux joueurs se partagent un plateau. Bellirith fait courir ses griffes sur votre poitrine, à gauche. Valurn suit le même chemin du bout des doigts, à droite, avec une seconde de retard, pour le plaisir de vous voir attendre la caresse suivante.",
    b("Il perd pied. Regarde-le.", "sultry"),
    v("Je le regarde. Mais c’est lui que j’écoute, ma sœur.", "charming"),
    "Vous ouvrez la bouche pour dire quelque chose. Le mot se perd entre deux baisers.",
  ],
  [
    "Vous les arrêtez tous les deux d’une main levée. Le salon se fige. Bellirith a l’air offensée ; Valurn, intéressé. Vous vous levez, soulevez Bellirith par la taille et la posez au bord de la méridienne, assise, les jambes ouvertes de part et d’autre de vos hanches.",
    p("Valurn. Derrière moi. Les mains sur moi, rien d’autre. Et toi, tu ne bouges pas."),
    b("Tu me donnes des ordres ? À moi ?", "hungry"),
    "Vous répondez en entrant en elle, debout, d’une seule poussée lente qui lui coupe sa réplique en deux. Dans votre dos, Valurn se colle à vous, le torse contre vos omoplates, et ses paumes chaudes se posent sur vos hanches, épousent votre mouvement, l’accompagnent sans jamais le précipiter.",
    "Il apprend votre rythme. Elle le subit, et elle en redemande, ses mollets noués autour de vos cuisses pour vous empêcher de reculer. Chaque fois qu’elle tente d’imposer son allure, vous vous figez, et c’est elle qui finit par gémir pour que vous repreniez.",
  ],
  [
    "Vous la quittez au moment où elle commence à aimer ça, et vous vous retournez vers Valurn. Il recule d’un pas, surpris, et se retrouve assis sur le tabouret du piano. Vous vous agenouillez devant lui, défaites ses lacets d’une main sûre, et libérez son désir tendu, lourd, chaud contre votre paume.",
    "Votre bouche se referme sur lui. Il lâche un juron des Calciterres, puis un autre, plus doux. Derrière vous, Bellirith claque la langue, vexée d’avoir été quittée, et vient s’agenouiller dans votre dos pour réclamer sa part : ses bras vous enlacent, sa main se referme sur votre hampe et la caresse à contretemps, long, court, plein, pendant que vous imposez à Valurn votre propre cadence.",
    v("Vous allez me… Non, continuez. Ne m’écoutez pas.", "away"),
    b("Il dit ça à tout le monde. Ne t’arrête pas pour lui ; arrête-toi pour moi.", "hungry"),
    p("Ni pour l’un ni pour l’autre."),
    "Deux cadences vous traversent, celle de sa main et celle de votre bouche, et vous les tenez toutes les deux, l’une contre l’autre, sans en lâcher aucune.",
  ],
  [
    "Valurn tient moins longtemps qu’il ne l’aurait voulu. Ses mains cherchent le rebord du piano, ses talons raclent le parquet, et il vous prévient d’une voix cassée, poliment, absurdement. Vous ne reculez pas. Il se laisse aller dans votre bouche en longs frissons, la tête renversée contre le bois laqué, et le tabouret grince sous lui comme une protestation.",
    "Vous le relâchez avec lenteur. Il vous regarde d’en haut, les yeux encore troubles, et passe un pouce sur votre lèvre avec une gratitude si nue qu’elle en devient gênante. Dans votre dos, la main de Bellirith ralentit, s’arrête juste au bord, vous laisse suspendu, exprès.",
    b("Un de moins. Il te reste du travail.", "smug"),
    v("Elle tient le compte. Elle tient toujours le compte.", "away"),
    "Vous attrapez son poignet et l’écartez de vous. Elle rit, surprise d’être privée de ce qu’elle vous refusait.",
  ],
  [
    "Vous poussez Bellirith à plat ventre sur la pile de coussins devant le feu. Elle se cambre d’elle-même, les hanches hautes, et vous défie par-dessus son épaule d’oser. Vous osez. Vous entrez en elle par derrière, lentement, une main posée entre ses omoplates pour la garder basse quand elle veut se redresser.",
    "Elle grogne de plaisir et de dépit à la fois. Vous la prenez à coups longs, appuyés, en regardant ses reins se creuser et ses cornes frotter le velours. Valurn, revenu de son vertige, s’agenouille à votre côté, glisse un bras autour de votre taille et vous embrasse la mâchoire, l’oreille, la bouche quand vous la lui tendez, sans jamais vous détourner d’elle.",
    b("Laisse-moi me retourner.", "hungry"),
    p("Non."),
    b("Encore ce mot. Redis-le.", "sultry"),
  ],
  [
    "Elle se dégage d’un coup de hanches, vous fait rouler, vous traîne presque jusqu’à la troisième chaise et vous y assoit. Puis elle s’empale sur vous, face à vous, d’une seule descente qui vous arrache un cri. Elle ne bouge plus. Elle attend que vous la suppliiez.",
    "Vous ne la suppliez pas. Vous restez immobile, les mains sur les accoudoirs, et c’est elle qui craque la première, qui se met à monter et descendre sur votre longueur avec des roulements de bassin de plus en plus courts. Derrière le dossier, Valurn se penche sur vous, ses mains brûlantes à plat sur votre torse, et il souffle contre votre tempe des encouragements absurdes, des cotes de pari, des chiffres qui grimpent.",
    v("Trois contre un qu’elle cède avant vous.", "amused"),
    b("Je n’ai jamais cédé de ma vie.", "haughty"),
    p("Il y a un début à tout."),
    "Elle vous mord la lèvre pour vous punir, puis l’embrasse pour s’excuser, et ses hanches accélèrent malgré elle.",
  ],
  [
    "Vous la renversez sur le tapis sans la quitter. Elle s’agrippe à vos avant-bras. Valurn s’agenouille dans votre dos, le torse collé à vos reins, ses mains posées sur vos hanches, et il bouge avec vous, il pousse avec vous, si bien que chacun de vos coups de reins porte aussi le poids de son corps.",
    "Bellirith ouvre de grands yeux. Vous la prenez plus fort, plus loin, à la cadence lente et lourde que Valurn a apprise dans votre dos, et elle s’accroche à vos bras, vos épaules, vos cheveux, sans plus rien ordonner du tout. Les lèvres de Valurn sur votre nuque. Ses mains de pyromancien qui chauffent votre peau d’un degré à chaque poussée. Et elle, sous vous, qui se défait.",
    "Elle jouit en criant votre prénom, et le serrement de son corps autour du vôtre vous emporte à votre tour. Vous vous videz en elle longuement, tremblant, soutenu par les bras de Valurn qui vous tiennent droit sur vos genoux jusqu’à ce que la dernière secousse passe.",
    b("Ne dis rien. Rien du tout.", "sultry"),
  ],
  [
    "Vous vous effondrez entre eux deux sur le tapis. Bellirith à votre gauche, Valurn à votre droite, chacun une main sur votre poitrine et pas une seule sur l’autre : vous êtes le seul pont de la pièce, et vous le sentez à la façon dont leurs doigts s’arrêtent, de part et d’autre de votre sternum, à un pouce l’un de l’autre.",
    "Les souffles redescendent. Le feu aussi, docile, parce que Valurn l’apaise sans y penser. Bellirith ferme les yeux la première. Valurn regarde le plafond peint. Vous écoutez leurs deux respirations se caler sur la vôtre, chacune de son côté.",
    v("Je ne sens plus mes genoux. C’est une première dans un salon de musique.", "away"),
    b("Tu dis ça dans tous les salons.", "smug"),
  ],
  [
    "Bellirith se redresse sur un coude et vous pique la joue d’une griffe, pour vérifier que vous êtes encore réveillé.",
    b("Note bien, {player}. Il a cédé le premier.", "teasing"),
    v("J’ai cédé avec élégance. Elle a cédé en jurant.", "amused"),
    p("Vous avez cédé tous les deux. Moi, j’ai compté."),
    "Il y a un silence. Bellirith vous dévisage, outrée. Valurn se met à rire, doucement, d’un rire sans masque. Elle finit par rire aussi, sans le regarder, et vous tire une mèche de cheveux pour la forme. Puis elle reprend votre main, la pose sur sa hanche, et l’y garde. De l’autre côté, Valurn fait de même avec votre autre main, à plat sur son torse, à hauteur du cœur.",
  ],
  [
    "La carafe a roulé sous la méridienne. C’est Valurn qui la retrouve, à quatre pattes, en se cognant la tête au bois, et il revient avec, triomphant, une gorgée qui tremble au fond.",
    v("Une gorgée, trois bouches. Je propose qu’on la partage selon les mérites.", "charming"),
    b("Alors elle est à lui. Il a travaillé pour deux.", "teasing"),
    "Vous buvez la moitié de la gorgée et tendez la carafe à Bellirith, qui y trempe les lèvres et la pose sur le tapis, du côté de Valurn, sans le regarder. Il la vide. Puis il la plante debout entre vous trois, comme une borne, et personne ne la déplace avant l’aube.",
  ],
];

/* ------------------------------------------------------------------ Femme, hétéro : Valurn, Bellirith qui dicte */
const X_FEMME_HETERO: Twelve = [
  [
    "Valurn s’agenouille devant votre fauteuil. Même à genoux, il est presque à votre hauteur, et il lui suffit d’incliner la tête pour que sa bouche frôle la vôtre. Il ne vous embrasse pas. Il attend, les mains posées sur les accoudoirs, de part et d’autre de vos bras, sans vous toucher.",
    "Vous le faites attendre. Il sourit, compte à mi-voix jusqu’à trois, recommence. Au deuxième trois, vous attrapez sa nuque et l’embrassez, et son sourire fond sous votre bouche. Il embrasse comme il parle quand il oublie de plaisanter : simplement, entièrement.",
    b("Tu vas le laisser mener ? Lui ?", "haughty"),
    "Bellirith s’est renversée dans son fauteuil, une jambe passée par-dessus l’accoudoir, et elle vous observe par-dessus son verre vide avec une attention de juge.",
    p("Je le laisse faire. Nuance."),
    b("Ça me déplaît. Et elle a raison. Les deux à la fois, c’est insupportable.", "teasing"),
  ],
  [
    "Vous vous levez et défaites votre robe vous-même, lacet après lacet, face à lui, sans hâte. Il veut aider. Vous écartez ses mains. Il les garde suspendues, docile, et vous regarde laisser tomber le tissu sur le tapis avec la mine d’un homme qui découvre qu’il ignorait tout de la patience.",
    "Dans votre dos, la soie froisse. Bellirith a quitté sa robe à son tour, sans un mot, et se rassoit nue dans son fauteuil, jambes croisées, cornes inclinées, comme si elle avait toujours siégé ainsi.",
    b("Je refuse d’être la seule habillée dans un salon. Ce serait mal élevé.", "teasing"),
    "Ses yeux rouges ne quittent pas votre corps. Elle ne regarde pas Valurn, pas une fois ; quand leurs regards se croisent par hasard, elle détourne le sien la première, avec un petit claquement de langue.",
    v("Elle ne regarde jamais le spectacle. Seulement le public.", "neutral"),
  ],
  [
    "Valurn vous allonge sur la méridienne, votre dos contre son torse, et se glisse derrière vous. Ses mains immenses vous couvrent presque entièrement : l’une sur votre sein, le pouce qui en roule la pointe, l’autre qui descend lentement le long de votre ventre, contourne votre toison, revient, contourne encore, jusqu’à ce que vos hanches se soulèvent pour l’arrêter au bon endroit.",
    "Bellirith se met à parler. Elle décrit ce qu’il fait une demi-seconde avant qu’il le fasse, de sa voix la plus basse, et vous ne savez plus si c’est la main de Valurn ou la voix de Bellirith qui vous ouvre. Ses doigts à lui trouvent votre fleur trempée et glissent entre les pétales. Ses mots à elle trouvent tout le reste.",
    b("Maintenant, il va entrer. Un doigt. Tu le sens venir, n’est-ce pas ?", "sultry"),
    "Il entre. Vous perdez le fil d’un coup, quelque part entre la voix et la main, la tête renversée contre l’épaule de Valurn qui murmure votre prénom pour vous retenir.",
  ],
  [
    "Vous vous redressez, échappez à ses mains et le repoussez dans la troisième chaise. Il tombe assis, interdit. Vous vous agenouillez entre ses genoux, défaites sa ceinture, et la dernière barrière de tissu cède sous vos doigts.",
    "Il est grand partout, et vous prenez le temps de le constater. Votre main l’enveloppe, monte, descend ; votre langue suit la même route, de la racine au sommet, puis vous le prenez entre vos lèvres, lentement, en le regardant perdre son sourire morceau par morceau.",
    b("Plus vite. Il aime quand c’est plus vite.", "haughty"),
    p("Je ne te demande pas ce qu’il aime."),
    "Vous ralentissez, au contraire, exprès. Bellirith se mord la lèvre, furieuse et ravie, et sa main glisse sur son propre ventre, puis plus bas, sans vous quitter des yeux une seconde. Valurn, lui, empoigne les accoudoirs et laisse votre bouche lui dicter chaque souffle.",
  ],
  [
    "Il vous relève, vous fait asseoir sur le bras rembourré de la méridienne et s’agenouille à son tour. Sa barbe frôle le haut de vos cuisses, chatouille, pique ; vous riez, et le rire se casse quand sa bouche se pose sur vous, chaude, gourmande, sans retenue.",
    "Il vous goûte avec une application de faussaire, en longs traits lents qui remontent jusqu’à votre bouton et s’y attardent en petits cercles serrés. Bellirith tape le contretemps sur son accoudoir, long, court, plein, en vous regardant ; Valurn garde sa pulsation régulière, têtu, et vos hanches hésitent entre les deux comme une barque entre deux courants.",
    b("Écoute-moi, pas lui. Ma mesure est meilleure.", "hungry"),
    p("Je n’écoute personne. Continuez, Valurn. Exactement comme ça."),
    "Il continue exactement comme ça. Bellirith cesse de taper. Sa main a trouvé mieux à faire, entre ses propres cuisses, et c’est votre visage qu’elle regarde pendant qu’elle se caresse, aucun autre.",
  ],
  [
    "La vague vous prend au bord de la méridienne. Vous vous agrippez à ses cheveux, à l’accoudoir, à rien ; vos cuisses se referment sur ses oreilles et il ne recule pas, il vous accompagne au contraire, la langue plus douce à chaque secousse, jusqu’à ce que vous le repoussiez du talon, à bout de souffle.",
    "Dans son fauteuil, Bellirith a suivi votre plaisir sur votre visage et l’a rejoint presque en même temps, d’un frisson bref qu’elle étouffe dans son poing. Elle ne le commente pas. Elle vous regarde seulement, les joues sombres, la poitrine haletante, avec une franchise qu’elle n’a pas eue de toute la soirée.",
    v("Une seconde.", "away"),
    "Tout s’arrête. Il essuie sa barbe d’un revers de main, se relève, remplit un verre d’eau et vous le tend.",
    v("Voilà. On peut reprendre. Je voulais seulement vous voir boire autre chose que du vin.", "charming"),
  ],
  [
    "Vous buvez, posez le verre, et le poussez une seconde fois dans la troisième chaise. Cette fois, vous l’enjambez. Vous le prenez dans votre main, le placez contre vous et vous laissez descendre sur lui, lentement, si lentement qu’il ferme les yeux et oublie de respirer.",
    "Il vous emplit entièrement. Vous restez assise sur lui, immobile, à savourer, et c’est vous qui donnez le signal, d’un premier roulement de hanches qui le fait gémir. Vous montez, redescendez, à votre allure, les mains appuyées sur ses épaules immenses. Il veut accélérer en vous tenant les hanches. Vous lui prenez les poignets et les posez sur les accoudoirs.",
    p("Ils restent là."),
    v("Bien. Je suis votre prisonnier, et j’adore la prison.", "amused"),
    b("Ne le lâche pas. Il s’échappe toujours, quand on le lâche.", "sultry"),
    "Valurn ne répond pas. Pour une fois, il ne trouve rien à dire, et c’est contre votre cou qu’il cache son visage.",
  ],
  [
    "Vous changez de place sans vous séparer longtemps : à genoux sur le tapis, les mains posées sur le pare-feu de cuivre tiède, les reins offerts. Valurn s’agenouille derrière vous, embrasse le creux de vos reins, et revient en vous d’une poussée profonde qui vous jette presque vers les braises.",
    "Il vous prend à coups longs, puis plus serrés, une main sur votre hanche, l’autre passée sous vous, qui descend jusqu’au petit cœur gonflé de votre plaisir et le cajole au rythme de ses reins. Les flammes se penchent vers vous à chaque poussée. Vous comprenez qu’il ne les tient plus du tout.",
    b("Regarde le feu, {player}. Lui ne sait pas mentir.", "teasing"),
    p("Taisez-vous tous les deux."),
    "Bellirith se tait. Valurn aussi. Il n’y a plus que le cuivre sous vos paumes, la chaleur devant et la chaleur derrière.",
  ],
  [
    "Vous voulez son visage. Vous vous retournez, l’attirez sur vous dans les coussins et nouez les jambes à sa taille. Il revient en vous, face à face, et cette fois ni l’un ni l’autre ne joue plus. Il bouge lentement, profondément, le front contre le vôtre, ses cheveux bruns tombant autour de vos deux visages comme une tenture.",
    "Vous sentez la montée venir de loin. Vous serrez les talons pour lui dire de ne pas changer de cadence ; il ne change rien. Le plaisir vous casse en deux, longuement, et le serrement de votre corps l’emporte avec vous ; il se libère en vous avec un gémissement rauque, sans un mot d’esprit, le visage enfoui dans vos cheveux.",
    "De l’autre côté du feu, Bellirith a fermé les yeux au moment exact où vous avez crié. Quand elle les rouvre, elle vous sourit, à vous seule, d’un sourire fatigué et presque timide qu’elle efface aussitôt.",
    v("{player}.", "away"),
  ],
  [
    "Il reste sur vous, lourd et chaud, puis roule sur le côté pour ne pas vous écraser et vous garde contre lui, votre dos contre son flanc. Votre cœur redescend marche après marche. Le sien aussi, que vous sentez cogner sous votre omoplate.",
    "Bellirith a tiré un plaid du dossier de son fauteuil. Elle vient le jeter sur vous deux, sans un regard pour lui, et se rassoit aussitôt, à distance, les genoux ramenés contre la poitrine.",
    b("Ne prends pas froid. Lui, il ne sait pas soigner. Il sait seulement brûler.", "smug"),
    v("C’est vrai.", "away"),
  ],
  [
    "Vous finissez par vous redresser, le plaid sur les épaules. Valurn a les yeux à demi ouverts et un sourire idiot. Bellirith a retrouvé son verre, vide, et le fait tourner entre ses griffes.",
    b("Je retiens une chose. Tu lui as dit non trois fois, et à moi cinq.", "teasing"),
    p("Six."),
    b("Six. Je commence à te trouver dangereuse, {player}.", "inviting"),
    v("Elle dit ça pour me faire enrager.", "amused"),
    b("Je le dis parce que c’est vrai. Que ça t’enrage, c’est un cadeau en plus.", "smug"),
    "Valurn rit. Elle aussi, en regardant ailleurs. Vous restez entre les deux rires, la seule chose qu’ils partagent ce soir.",
  ],
  [
    "Il reste une gorgée au fond de la carafe. Bellirith la soulève, la regarde contre les braises, puis vous la tend au lieu de la boire.",
    b("Pour la gagnante. Ne t’y habitue pas.", "teasing"),
    "Vous en buvez la moitié et tendez le reste à Valurn, qui le boit et repose la carafe vide sur le tapis avec une révérence d’ivrogne. Bellirith la redresse du bout d’un ongle, au centre, entre vos trois places. La troisième chaise est toujours là, de travers, la chemise de Valurn sur le dossier. Personne ne la remet en place.",
  ],
];

/* ------------------------------------------------------------------ Femme, bi : vous au milieu, Valurn et Bellirith */
const X_FEMME_BI: Twelve = [
  [
    "Valurn ramène son fauteuil contre le vôtre et vous embrasse, une main sur votre joue, l’autre posée sur votre genou. Il prend son temps. Par-dessus son épaule, vous voyez Bellirith se lever, faire le tour de la table et venir s’asseoir sur votre accoudoir, de l’autre côté, si près que sa hanche touche votre bras.",
    "Elle attend que Valurn vous rende votre bouche. Puis elle prend votre menton entre deux doigts et le tourne vers elle, sans brusquerie, avec une lenteur de propriétaire.",
    b("À moi. Il en a eu assez pour ce soir.", "haughty"),
    p("C’est moi qui décide qui en a eu assez."),
    "Ses yeux s’allument. Elle vous lâche le menton et attend, la bouche à un pouce de la vôtre, que vous fassiez le dernier pas. Vous le faites quand vous en avez envie, pas avant. Son baiser a le goût de l’épice et d’une victoire différée.",
  ],
  [
    "Bellirith se met à délacer votre robe dans votre dos, un lacet à la fois, en vous mordillant l’épaule à chaque nœud défait. Valurn, devant vous, retient le tissu sur votre poitrine du bout des doigts, comme s’il hésitait à lever le rideau d’un théâtre.",
    p("Lâchez-le."),
    "Il lâche. La robe glisse, et vous voilà nue entre eux, la peau éclairée par le feu. Bellirith recule pour vous regarder, puis fait tomber sa propre robe d’un haussement d’épaules. Elle est nue, pâle, cornue, magnifique, et elle se plante à votre gauche pendant que Valurn reste à votre droite. Le partage de la pièce s’est fait sans un mot : vous êtes au milieu.",
    b("Tu nous as. Qu’est-ce que tu en fais ?", "inviting"),
  ],
  [
    "Ils vous allongent sur la méridienne. Bellirith s’assoit à votre tête, votre nuque calée sur ses cuisses nues, et ses mains descendent sur vos seins qu’elle pétrit lentement, les pointes roulées entre ses doigts griffus avec une délicatesse inattendue. Valurn s’agenouille à vos pieds et remonte le long de vos jambes à coups de baisers : la cheville, le genou, le haut de la cuisse.",
    "Vous perdez le compte de leurs mains. Bellirith vous murmure à l’oreille des choses qu’elle n’a jamais dites à personne, ou qu’elle dit à tout le monde, vous ne savez plus. La barbe de Valurn vous effleure, puis sa bouche se pose sur votre intimité, et tout le reste disparaît.",
    b("Elle tremble déjà. Tu vois ce que tu me fais rater, à m’obliger à me taire ?", "sultry"),
    v("Je ne vous oblige à rien. Je suis occupé.", "amused"),
  ],
  [
    "Vous vous redressez d’un coup, échappant à quatre mains à la fois. Vous poussez Bellirith à la renverse sur la méridienne, à votre place, et vous vous installez à genoux devant elle, ses jambes ouvertes de part et d’autre de vous.",
    p("Valurn. Asseyez-vous là. Vous regardez, et vous attendez que je vous appelle."),
    "Valurn obéit avec un sourire ravi et s’assoit dans la troisième chaise, à deux pas. Bellirith se cabre, prête à protester. Vos doigts glissent sur ses replis trempés et elle oublie sa phrase. Vous entrez en elle de deux doigts recourbés, et votre pouce s’installe tout en haut, sur l’endroit le plus sensible, en petits cercles lents.",
    b("Tu le congédies et tu me prends, moi ? Toi ?", "hungry"),
    "Vous ne répondez pas. Vous imposez votre mesure, lente, têtue, et chaque fois qu’elle veut accélérer en ondulant contre votre main, vous ralentissez encore. Elle vous maudit. Elle trempe votre paume. Elle vous supplie à moitié, ce qui chez elle vaut une capitulation entière.",
  ],
  [
    "Vous appelez Valurn. Il vient s’asseoir sur l’accoudoir de la méridienne, du côté opposé à Bellirith, et vous restez agenouillée entre eux deux, une main pour chacun. La gauche toujours en elle. La droite qui se referme sur lui, sur sa chair tendue et lourde, et commence à le caresser du poignet.",
    "Deux cadences sous vos mains. Bellirith ondule à contretemps, long, court, plein, et vous la suivez d’une main ; Valurn bat une pulsation régulière contre votre paume, et vous la tenez de l’autre. Puis vous croisez : la mesure de l’un dans la main de l’autre, juste pour voir leurs deux visages se défaire en même temps, sans qu’ils se regardent jamais.",
    v("C’est de la sorcellerie. Je porte plainte demain.", "away"),
    b("Tais-toi. Elle est en train de gagner, et je veux voir comment.", "sultry"),
    p("Vous regarderez plus tard. Pour l’instant, vous sentez."),
  ],
  [
    "Bellirith cède la première, et elle cède mal, en se battant contre, les dents serrées, les reins arqués, avant que la vague ne la renverse pour de bon. Elle jouit sous vos doigts avec un long cri rauque qu’elle n’essaie même plus d’étouffer, et ses talons martèlent le velours.",
    "Vous lâchez Valurn pour la garder, elle, jusqu’au bout, en ralentissant à chaque secousse. Il ne proteste pas. Il ferme les yeux, la mâchoire crispée, et serre son propre genou pour tenir, en homme qui a promis d’attendre.",
    b("Ne… Non, continue. Doucement. Voilà.", "sultry"),
    "Quand elle rouvre les yeux, elle vous dévisage longtemps, et quelque chose de très jeune passe sur son visage, une seconde, puis s’en va.",
    v("Mon tour, j’espère. J’ai été exemplaire.", "charming"),
  ],
  [
    "Vous rejoignez Valurn sur les coussins devant le feu. Il s’allonge sur le dos ; vous l’enjambez, vous le guidez en vous et vous laissez descendre sur lui d’une seule coulée lente qui le fait jurer tout bas. Il vous emplit si bien que vous restez un instant immobile, la paume à plat sur son torse, à respirer.",
    "Puis vous bougez. Vous montez, redescendez, roulez des hanches, à votre allure. Bellirith vient s’agenouiller à votre côté, nue et encore frémissante, et elle prend votre bouche pendant que vous le chevauchez, ses mains sur votre visage, sur vos seins, nulle part ailleurs. Elle ne le touche pas. Elle ne le regarde pas. Elle n’a d’yeux que pour vous.",
    b("Plus vite. Fais-le souffrir un peu.", "hungry"),
    p("Non. Lentement. Je veux qu’il s’en souvienne."),
    v("Je m’en souviendrai. Croyez-moi.", "away"),
  ],
  [
    "Bellirith s’assoit au bord de la méridienne et ouvre les jambes devant vous : un ordre silencieux. Vous vous mettez à genoux sur le tapis, et Valurn s’agenouille derrière vous. Il entre en vous par derrière au moment exact où votre bouche se pose sur elle.",
    "Le monde se réduit à deux rythmes. Derrière vous, les poussées longues de Valurn, sa main posée sur votre nuque sans peser, la chaleur de son corps contre vos reins. Devant vous, le goût de Bellirith, sa toison sombre contre vos lèvres, ses cuisses qui se serrent et se desserrent autour de vos joues. Chaque coup de reins de l’un vous pousse un peu plus vers l’autre, et vous transmettez la poussée du bout de la langue, sans rien en perdre.",
    b("Ne t’arrête pas. Ne t’arrête surtout pas pour lui.", "hungry"),
    "Vous vous arrêtez une seconde, exprès, pour lui apprendre. Elle gémit d’indignation. Vous reprenez, et elle vous remercie dans une langue infernale que vous ne comprenez pas.",
  ],
  [
    "Vous basculez tous les trois sur le flanc, sur le tapis, sans vous défaire. Valurn reste en vous, collé à votre dos, son bras passé sous votre tête. Bellirith s’allonge face à vous, son souffle sur le vôtre, et c’est votre main qui retourne entre ses jambes pendant que les doigts de Valurn trouvent votre petit bouton au même instant.",
    "Vous êtes au milieu, et tout passe par vous. Les poussées de Valurn, de plus en plus courtes, de plus en plus profondes. Les hanches de Bellirith qui cherchent votre paume. Vos deux plaisirs à vous, devant et derrière, qui montent l’un vers l’autre.",
    "Vous jouissez la première, et le serrement de votre corps fait basculer Valurn dans votre dos ; il se répand en vous avec un grondement étouffé contre votre nuque. Bellirith vous suit d’un souffle, les yeux plantés dans les vôtres, votre prénom aux lèvres.",
    b("Ne ferme pas les yeux. Je veux que tu me voies.", "sultry"),
  ],
  [
    "Personne ne bouge. Valurn vous tient toujours par la taille, Bellirith par la main, et vous sentez leurs deux respirations ralentir de part et d’autre, chacune à sa vitesse, sans jamais se rejoindre. Le feu s’est réduit à une rougeur douce. Une braise roule hors de l’âtre ; Valurn la renvoie d’un doigt sans ouvrir les yeux.",
    "Bellirith vous embrasse le front, se recule juste assez pour ne pas sentir le bras de Valurn contre le sien, et ferme les yeux. Valurn enfouit le nez dans vos cheveux.",
    v("Je ne sens plus mon bras. Je ne le réclame pas.", "away"),
    b("Garde-le. Il est mieux là où il est.", "smug"),
  ],
  [
    b("Pour demain, que les choses soient claires : il a craqué avant moi.", "teasing"),
    v("J’ai attendu sur ordre. Elle a craqué sans ordre du tout.", "amused"),
    p("J’étais là. Vous avez craqué tous les deux, et c’est moi qui ai gagné."),
    "Bellirith se redresse sur un coude, prête à mordre. Puis elle rit, et Valurn rit avec elle, chacun tourné vers vous, jamais l’un vers l’autre. Leurs deux rires montent jusqu’au plafond peint du salon et retombent sur vous comme une pluie tiède.",
    b("Gagné. Tu entends ça ? On m’a battue sous ce toit, et devant lui.", "smug"),
  ],
  [
    "Il reste une gorgée au fond de la carafe. Valurn la trouve à tâtons sans lâcher votre taille, Bellirith l’attrape au vol avant qu’il ne la renverse, et pendant une seconde leurs deux mains tiennent le même cristal, chacune par un bout.",
    "Elle lâche la première. Il vous la tend. Vous la buvez, toute la gorgée, sous leurs deux regards scandalisés, et vous reposez la carafe vide entre vous trois, debout sur le tapis, à côté de la troisième chaise qui n’a toujours pas retrouvé sa place.",
    p("La gagnante boit. C’est la règle."),
    b("Il n’y a jamais eu de règle.", "teasing"),
    v("Il y en a une, maintenant.", "charming"),
  ],
];

export const BV_D_EXPLICIT: Record<"homme-hetero" | "homme-bi" | "femme-hetero" | "femme-bi", BVDExplicitVariant> = {
  "homme-hetero": {
    chapters: X_HOMME_HETERO,
    positions: [
      "debout entre ses genoux, devant son fauteuil",
      "dévoilement dos à la cheminée, agrafes défaites par vous",
      "la troisième chaise, elle à califourchon sur vous habillé",
      "assise sur la table des partitions, vos doigts en elle",
      "à genoux sur le tapis, votre bouche sur elle, au métronome",
      "sa première vague sous votre bouche",
      "debout contre la colonne de marbre, une jambe à votre taille",
      "la troisième chaise, elle sur vous, de dos",
      "sommet sur le tapis, ses chevilles sur vos épaules",
      "allongés, sa joue sur votre ventre",
      "adossés à la chaise renversée, vous contre sa poitrine",
      "la dernière gorgée, assis devant les braises",
    ],
    bellirithMoods: ["", "teasing", "haughty", "inviting", "hungry", "sultry", "haughty", "hungry", "sultry", "smug", "teasing", "smug"],
    valurnMoods: ["", "taquin", "joute", "complice", "provocateur", "sourire-essouffle", "joute", "taquin", "yeux-fermes", "yeux-fermes", "sourire-essouffle", "provocateur"],
  },
  "homme-bi": {
    chapters: X_HOMME_BI,
    positions: [
      "debout entre les deux fauteuils, une main dans chacune",
      "dévoilement : votre chemise ouverte par Valurn, sa robe tombée",
      "la troisième chaise, Bellirith à califourchon, Valurn à votre cou",
      "debout, Bellirith au bord de la méridienne, Valurn dans votre dos",
      "à genoux devant Valurn sur le tabouret, Bellirith derrière vous",
      "la première vague de Valurn",
      "Bellirith à plat ventre sur les coussins, vous derrière elle",
      "la troisième chaise, Bellirith sur vous, Valurn derrière le dossier",
      "sommet sur le tapis, Valurn qui pousse avec vous",
      "étendu entre eux deux, une main de chacun sur vous",
      "au tapis, une main sur chacun",
      "la carafe plantée comme une borne",
    ],
    bellirithMoods: ["", "inviting", "sultry", "hungry", "hungry", "smug", "haughty", "hungry", "sultry", "smug", "teasing", "teasing"],
    valurnMoods: ["", "taquin", "joute", "complice", "souffle-court", "yeux-fermes", "complice", "provocateur", "souffle-court", "yeux-fermes", "sourire-essouffle", "provocateur"],
  },
  "femme-hetero": {
    chapters: X_FEMME_HETERO,
    positions: [
      "assise dans votre fauteuil, Valurn à genoux devant vous",
      "dévoilement debout face à lui, Bellirith nue dans son fauteuil",
      "allongée sur la méridienne, lui derrière vous, Bellirith qui dicte",
      "à genoux devant lui dans la troisième chaise, votre bouche sur lui",
      "assise sur le bras de la méridienne, sa bouche sur vous",
      "votre première vague, puis « une seconde »",
      "à califourchon sur lui dans la troisième chaise, ses poignets aux accoudoirs",
      "à genoux, mains au pare-feu, lui derrière vous",
      "sommet dans les coussins, jambes nouées à sa taille",
      "sous le plaid, votre dos contre son flanc",
      "assise, le plaid aux épaules, entre les deux rires",
      "la carafe redressée au centre du tapis",
    ],
    bellirithMoods: ["", "teasing", "sultry", "haughty", "hungry", "sultry", "sultry", "teasing", "inviting", "smug", "inviting", "teasing"],
    valurnMoods: ["", "taquin", "joute", "complice", "sourire-essouffle", "provocateur", "joute", "souffle-court", "souffle-court", "yeux-fermes", "sourire-essouffle", "provocateur"],
  },
  "femme-bi": {
    chapters: X_FEMME_BI,
    positions: [
      "dans votre fauteuil, Valurn contre vous, Bellirith sur l’accoudoir",
      "dévoilement : robe délacée par Bellirith, vous au milieu",
      "allongée sur la méridienne, Bellirith à votre tête, Valurn à vos pieds",
      "à genoux devant Bellirith renversée, vos doigts en elle",
      "agenouillée entre eux, une main pour chacun",
      "la première vague de Bellirith sous vos doigts",
      "sur Valurn dans les coussins, la bouche de Bellirith sur la vôtre",
      "à genoux, Valurn derrière vous, votre bouche sur Bellirith",
      "sommet sur le flanc, Valurn dans votre dos, Bellirith face à vous",
      "allongée entre eux, une main de chacun",
      "au tapis, la répartie revient",
      "la dernière gorgée, bue tout entière",
    ],
    bellirithMoods: ["", "inviting", "sultry", "hungry", "sultry", "sultry", "hungry", "hungry", "sultry", "smug", "smug", "teasing"],
    valurnMoods: ["", "taquin", "joute", "complice", "sourire-essouffle", "souffle-court", "souffle-court", "joute", "souffle-court", "yeux-fermes", "sourire-essouffle", "provocateur"],
  },
};
