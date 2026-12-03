import type { ChoiceData, DialogueLine, Effects, RouteScene, StatKey } from "./game-data";

const N = (text: string, cast?: string[]): DialogueLine => ({ speaker: "Narration", text, ...(cast && { cast }) });
const I = (text: string, mood?: string): DialogueLine => ({ speaker: "Iriana", text, ...(mood && { mood }) });
const P = (text: string): DialogueLine => ({ speaker: "{player}", text });
const L = (speaker: string, text: string): DialogueLine => ({ speaker, text });
const Q = (id: string, text: string, stat: StatKey, response: DialogueLine[], effects: Effects): ChoiceData =>
  ({ id, text, stat, response, effects: { ...effects, stats: { [stat]: 1 } } });
const R = (stage: number, dayMin: number, title: string, background: string, mood: string, intro: DialogueLine[], choices: ChoiceData[]): RouteScene =>
  ({ id: `iriana-alamma-${stage}`, character: "iriana", stage, dayMin, title, location: "algratal", background, mood, intro, choices });
const SECRET = "knows_iriana_soul_sealed";
const V2 = (stage: number) => `iriana-seal-v2-${stage}`;
const PROOF = "iriana-seal-proof";
const WITNESS = "iriana-seal-witness";
const DATE = "iriana-seal-date";
const REGISTER = "iriana-seal-register";
const WORKSHOP = "iriana-seal-workshop";
const EXAMINE = "iriana-seal-examine";

export function irianaRouteStage(history: readonly string[]) {
  return IRIANA_ROUTES.find((scene) => !history.includes(scene.id))?.stage ?? IRIANA_ROUTES.length;
}

const inventory: DialogueLine[] = [
  N("L’antichambre est ouverte sur la galerie. Un garde compte les caisses à voix haute. Au sixième « une », Iriana l’interrompt."),
  I("Comptez-les dehors, s’il vous plaît.", "stern"),
  N("La greffière attend que le garde ait reculé pour couper la ficelle de la dernière caisse."),
  L("La greffière", "Les objets viennent du cabinet d’Alamma. Celui attenant à ses appartements. Rien ne porte les marques dont monsieur Valurn nous a donné le relevé."),
  I("Bien. On continue de vérifier les deux pistes déjà ouvertes."),
  N("Vous soulevez le linge au fond de la caisse. Un étui à compas, une tabatière aplatie sur un coin et une navette de bois à laquelle quelqu’un a riveté une languette de cuivre."),
  P("Vous cherchiez la tabatière ?"),
  N("Iriana l’a prise avant même que la greffière ait fini de noter le numéro."),
  I("J’espérais qu’il avait fini par la jeter. Il la refermait toujours au moment où j’allais lui poser une question."),
  N("Elle essaie le couvercle. Le clic est sec. À l’intérieur, une miette de cire rouge adhère à la charnière. Iriana la détache avec l’ongle."),
  L("La greffière", "Votre Altesse ?"),
  N("Iriana a retourné la miette sur le linge. Un minuscule croissant se dessine dans la cire."),
  I("Apportez-moi le billet par lequel j’ai fait ouvrir les caisses."),
  N("La greffière tire un feuillet de sa poche. Iriana compare les deux empreintes et vous passe le feuillet. Au bord du sceau, une des pointes du motif est ébréchée de la même façon."),
  P("C’est le vôtre."),
  I("Le mien est dans mon bureau depuis trois jours. Et cette cassure date de la semaine dernière."),
  L("La greffière", "Il a pu conserver un billet de vous."),
  I("Il y aurait du papier au dos. Regardez : on a laissé refroidir la cire dans le couvercle, entre les deux charnières. C’est un essai."),
  N("La greffière rapproche sa chandelle. Vous rouvrez l’étui. L’intérieur porte les initiales d’un atelier du quai. Les branches du compas sont encore bloquées à un écartement très court."),
  P("Vous comptiez me demander de compter des caisses toute la matinée ?"),
  I("Jusqu’à midi. Vous avez gagné un peu de temps."),
  N("Elle étend la main vers le feuillet. Vous ne le lui rendez pas tout de suite."),
  P("Si c’est le vôtre, pourquoi m’avoir demandé de rester ?"),
  N("Elle regarde la greffière, puis la porte restée ouverte sur la galerie. Cette fois, c’est elle qui va la fermer."),
];

const workshop: DialogueLine[] = [
  N("On ne s’entend pas parler dans l’atelier du quai tant que l’artisane n’a pas fini sa coupe. Iriana attend. Quand le bruit s’arrête, elle tire le tabouret vers elle et se prend une pointe de sa manche dans une vis."),
  P("Ne tirez pas."),
  I("J’avais compris."),
  N("Elle a déjà tiré. Vous dégagez le tissu en soulevant la vis. Elle regarde le fil qui dépasse, le rompt d’un coup d’ongle et s’assoit sur le tabouret."),
  L("L’artisane", "Votre père avait dit que vous ne viendriez pas. Que je pouvais livrer directement chez lui."),
  N("Elle ouvre un registre taché d’huile. À côté du prix d’une réparation ordinaire, Alamma a écrit son propre nom et ajouté le montant du travail en argent comptant."),
  I("Vous l’avez vu passer commande, de vos yeux ?"),
  L("L’artisane", "Trois fois. La première, il m’a emprunté le petit compas pour prendre les mesures chez lui. J’ai dit que je préférais voir la pièce. Il a fait doubler l’acompte et j’ai cessé de préférer."),
  N("Elle prend la navette. Sous la languette de cuivre, le bois est aplati et noirci."),
  L("L’artisane", "Celle-là, c’était un rebut du tisserand d’à côté. Je la lui ai rachetée pour lui faire un manche. La pièce à graver se fixait dessous, là où le cuivre s’ouvre. Dans la navette, je pouvais l’essayer dans la cire sans me brûler les doigts. Il a voulu emporter aussi le manche avec le dernier essai. Il n’avait pas envie que j’en refasse un pour quelqu’un d’autre."),
  P("Il vous a demandé de lui graver le sceau de la princesse ?"),
  L("L’artisane", "Il m’a donné un dessin, par morceaux. Le cercle d’abord. Les pointes à la seconde visite. La cassure, à la fin. Ce jour-là, j’ai reconnu le motif. Il m’a montré une lettre disant que madame avait besoin d’un sceau de voyage."),
  N("Iriana tend la main. L’artisane lui donne le feuillet. En bas se trouve le nom d’Iriana. L’écriture est régulière, presque la sienne."),
  P("Vous reconnaissez la phrase ?"),
  I("« Si la chose vous est commode. » Il l’ajoutait quand il ne voulait pas qu’on puisse lui dire non."),
  N("Elle plie le feuillet. Le pli est de travers. Elle le refait."),
  N("L’artisane vous montre comment faire jouer la charnière de la tabatière à vide. Le fond se soulève. Sous la doublure, il manque une pièce ronde : elle avait elle-même placé le dernier essai dans ce logement avant de remettre les trois objets au cabinet d’Alamma. Le sceau utilisable n’est plus là."),
  L("L’artisane", "Je peux tirer un dessin du fond si vous voulez. En revanche, je ne peux pas vous dire quand il l’a sorti."),
  I("Combien de fois l’avez-vous vu presser ce sceau ?"),
  L("L’artisane", "Une seule. Sur une feuille qu’il avait apportée pliée. Il a appuyé avec la paume et il a soufflé dessus. Comme vous, tout à l’heure."),
  N("Iriana cesse de souffler sur la poussière de la tabatière."),
];

const drawer: DialogueLine[] = [
  N("Le salon de musique est le seul endroit où Iriana a pu faire apporter les registres sans devoir expliquer sa recherche à trois personnes. Vous arrivez avant la greffière. Iriana est accroupie devant le tiroir du bas, une épingle entre les dents."),
  P("Vous avez perdu la clé ?"),
  N("Elle recrache l’épingle dans sa paume."),
  I("Je l’ai sous le coude."),
  N("Elle se relève ; la clé tombe sur le tapis. Cette fois, vous ne vous pressez pas de la ramasser. Elle vous adresse un bref regard avant de se baisser elle-même."),
  N("La greffière arrive avec deux ordres attachés ensemble. Le premier a été signé par Iriana : mettre par écrit ce qui se trouvait encore dans le cabinet. Le second, délivré le lendemain avec son sceau, demande de soustraire la correspondance privée au relevé et de la remettre à un porteur muni du billet. Le registre de sortie atteste qu’un porteur a emporté la liasse."),
  N("Iriana lit l’ordre jusqu’en bas, le remet sur la table et va écarter un tabouret du piano. Elle ne s’assoit pas."),
  I("J’avais refusé de lui rendre ses lettres."),
  P("Il vous les avait demandées ?"),
  I("Il est venu ici pour que je signe. Il a dit que ça prendrait deux minutes. Quand j’ai refusé, il est resté. Il m’a regardée jouer le reste du morceau."),
  N("{{Marque}}"),
  P("Alors il avait déjà ce qu’il lui fallait quand il vous a demandé de signer."),
  I("Oui. La garde avait ordre de ne rien laisser sortir de son cabinet sans mon accord. Une lettre signée de lui n’aurait même pas franchi l’antichambre.", "troubled"),
  N("Elle rouvre la bouche et se ravise. Vous retournez la lettre de commande devant elle pour qu’elle ne voie plus son nom. Iriana la remet à l’endroit."),
  I("Laissez-la. Je veux encore la lire."),
  N("La greffière propose de faire bloquer les requêtes à venir portant le sceau. Iriana lui demande ce qui se passera si un ordre est déjà en circulation."),
  L("La greffière", "Si vous déclarez votre sceau perdu, les ordres du jour seront vérifiés. Les autres resteront au registre tels qu’ils sont. Ces lettres seront sorties sur votre ordre."),
  N("Iriana prend déjà une plume. Elle écrit deux lignes, tire le buvard vers elle et vous laisse voir le brouillon : « Toutes les requêtes demeureront suspendues jusqu’à nouvel ordre. » Le vôtre figure dans la pile des requêtes à recevoir, tout en haut."),
  P("La mienne aussi ?"),
  N("Iriana relève les yeux. Elle regarde ensuite ce qu’elle vient d’écrire, raye toute la ligne et tend la plume à la greffière."),
  I("Demain, je présente les deux ordres au Conseil. Faites prévenir le garde qui a remis la liasse. Qu’il vienne raconter ce qu’il a vu, pas ce qu’on lui dit de se rappeler."),
];

const hearing: DialogueLine[] = [
  N("Le conseiller lit déjà l’ordre qui doit déclarer le sceau perdu quand Iriana entre. La greffière lève la plume. L’artisane est là, au deuxième rang, et le garde qui a remis les lettres a gardé son manteau sur le dos."),
  I("Qui a rédigé ça ?"),
  L("Le conseiller", "Il me semblait plus simple de vous épargner la séance."),
  N("Iriana pose sa tabatière sur le papier. Le conseiller s’interrompt à la troisième ligne."),
  I("Cet ordre-ci porte mon nom. Ouvrez-le."),
  N("La greffière ouvre le faux ordre. Le garde commence à se lever ; Iriana lui fait signe de rester assis."),
  I("Est-ce que le porteur vous a dit pour qui il venait ?"),
  L("Le garde", "Pour vous. Il a dit que vous ne vouliez pas attendre le lendemain."),
  L("Le conseiller", "Le capitaine aurait dû vérifier."),
  L("Le garde", "J’ai vérifié le sceau. Je l’ai même porté à la fenêtre parce qu’il y avait une fente dans la cire."),
  N("Iriana fait passer les deux feuilles au garde. Il les tient par les coins. Le conseiller tente de reprendre la première. Vous y posez deux doigts. Pour une fois, Iriana ne remplit pas le silence à votre place."),
];

const ending: DialogueLine[] = [
  N("Le jour baisse. Les deux fenêtres du Conseil sont encore ouvertes. Iriana retire les cailloux qui tenaient les feuilles sur la table. Vous trouvez la tabatière dans votre poche et la posez entre les deux chandeliers."),
  N("Valurn entre avec la clé que la greffière avait laissée de l’autre côté de la porte. Il voit la boîte.", ["iriana", "valurn"]),
  L("Valurn", "Vous lui avez trouvé une autre utilité ?"),
  I("J’y mets les choses qu’on ne devrait pas me laisser à portée de main."),
  N("Il retire un des cailloux du bord de la table et le pose dans la boîte. Elle se ferme mal. Iriana rouvre le couvercle, tourne le caillou sur le côté et referme. Valurn lui laisse la clé. Au seuil, il attend qu’elle lui fasse signe avant de continuer."),
  N("Quand la porte se referme, Iriana va vérifier elle-même que le verrou est tiré.", ["iriana"]),
  I("Vous rappelez-vous ce que Valurn avait remarqué dans votre fragment ?"),
  P("Une ressemblance avec le pacte de votre père."),
  I("Oui. Les lettres ne nous apprennent pas ce qui vous est arrivé. Ce que je vais vous dire non plus."),
  N("Elle revient à la table. Elle se tient debout derrière sa chaise, les doigts à plat sur le dossier."),
  I("Mon père a scellé mon âme dans son pacte.", "sad"),
  N("Dehors, un veilleur appelle quelqu’un par son prénom. Vous n’avez pas entendu la réponse."),
  I("Valurn le sait. Jusqu’ici, c’était le seul."),
  N("Elle contourne sa chaise et s’assoit. La table est assez longue pour que vous puissiez prendre n’importe quelle place. Celle qu’elle a laissée sortie est juste à côté d’elle."),
];

const after0: DialogueLine[] = [
  N("Avant de sortir, Iriana remet le billet original dans sa poche. La cire, elle, reste sur la table, sous votre main."),
  N("La greffière enveloppe les trois objets dans le linge et Iriana vous les remet."),
  I("Demain, au quai. N’entrez pas à l’atelier sans moi."),
];

const after1: DialogueLine[] = [
  N("Dehors, Iriana n’emprunte pas les marches qui remontent directement au palais. Elle s’arrête devant une marchande et achète deux gâteaux trop chauds pour être tenus en main. Vous attendez ensemble qu’ils refroidissent, adossés à l’atelier fermé."),
  I("J’ai commandé le premier sans sucre. Normalement, c’est le vôtre."),
  N("Vous lui montrez les grains sur le coin qu’elle vient de mordre. Elle examine son gâteau, puis le vôtre."),
  I("Tant pis pour vous.", "smirk"),
  N("Elle continue de manger le vôtre. Vous ne repartez que quand elle a fini."),
];

const after3: DialogueLine[] = [
  L("Le conseiller", "Une fois que cela sera écrit, quelqu’un voudra savoir s’il y a d’autres ordres."),
  N("Iriana reprend le faux billet. Elle lit son propre nom à voix haute, puis celui de son père dans le registre de commande."),
  I("Oui. Je veux le savoir aussi. Faites revenir les ordres de ce cabinet depuis la livraison de la pièce. C’est moi qui répondrai de ce qui était réellement de moi."),
  N("La greffière lui donne le brouillon qui déclare le sceau perdu. Iriana le plie en deux, le rend au conseiller et ouvre le registre à une page vierge. Elle fait inscrire le faux et contresigne l’annulation de son propre sceau d’audience. Le double ne peut plus servir à faire retirer une autre liasse sous son nom. Quant aux lettres déjà sorties, personne dans la salle ne prétend savoir où elles sont."),
  N("À la porte, le garde s’arrête."),
  L("Le garde", "Madame, j’ai remis le paquet sans l’ouvrir. Vous nous aviez appris à le faire comme ça."),
  N("Iriana hoche la tête. Elle attend qu’il soit parti pour se retourner vers vous."),
  I("Vous avez toujours la tabatière ?"),
  N("Vous la lui tendez. Elle ne la reprend pas."),
  I("Gardez-la encore un peu. Si je la prends maintenant, je vais la lancer."),
];


export const IRIANA_ROUTES: RouteScene[] = [
  R(0, 2, "Les biens sous scellés", "alcove", "stern", inventory, [
    Q("i0-a", "Ouvrir la tabatière jusqu’au fond.", "audace", [
      P("Vous avez un coupe-papier ? Le fond bouge quand on appuie ici."),
      N("Iriana vous en passe un. Le fond résiste. La lame bute sur une rayure fraîche."),
      P("Quelqu’un a déjà essayé."),
      I("Moi, ce matin. Donnez-moi la lame avant qu’on y laisse tous les deux un doigt."),
      N("Vous lui tendez le manche. Elle le range sans refermer la boîte."),
      ...after0,
    ], { affection: 4, trust: 4, flags: ["story-iriana-contact", V2(0), EXAMINE] }),
    Q("i0-l", "Remonter jusqu’à l’atelier du compas.", "lucidite", [
      P("L’adresse est encore lisible. Quelqu’un là-bas a dû voir passer ces outils."),
      L("La greffière", "Je peux faire venir l’artisane."),
      I("Demandez-lui si elle préfère qu’on se déplace. Dites-lui qu’on vient voir son travail."),
      N("Elle dit « on » sans regarder dans votre direction."),
      ...after0,
    ], { trust: 6, flags: ["story-iriana-contact", V2(0), WORKSHOP] }),
    Q("i0-s", "Chercher les ordres sortis sous ce sceau.", "sangFroid", [
      P("Vous pouvez faire sortir quelque chose du palais avec ça ?"),
      I("Oui. Si la personne qui le remet croit avoir affaire à mon bureau."),
      N("Iriana fait copier les numéros des ordres récents. La greffière commence à les tendre au garde. Iriana prend elle-même la feuille."),
      I("Cette copie reste avec nous."),
      N("Elle vous la laisse."),
      ...after0,
    ], { trust: 5, affection: 2, flags: ["story-iriana-contact", V2(0), REGISTER] }),
  ]),
  R(1, 6, "Les voix de l’atelier", "market", "neutral", workshop, [
    Q("i1-r", "Comparer les empreintes des essais.", "resonance", [
      P("Vous avez gardé un essai du dernier jour ? Quelque chose qu’il n’a pas emporté ?"),
      N("L’artisane soulève une planchette et montre une tache de cire. Sous la lampe, une des pointes paraît légèrement tordue."),
      L("L’artisane", "La pointe est partie en dedans quand j’ai repris la pièce. Lui, il a dit de laisser."),
      I("Est-ce que vous nous laisseriez emporter l’essai ?"),
      N("L’artisane sort un marteau pour libérer la planchette. Iriana dégage la table avec elle."),
      ...after1,
    ], { trust: 5, flags: [V2(1), PROOF] }),
    Q("i1-a", "Demander ce qu’Alamma est venu chercher la troisième fois.", "audace", [
      P("La troisième fois, il est venu chercher le sceau ou vous faire reprendre quelque chose ?"),
      L("L’artisane", "Il voulait qu’on puisse passer de l’un à l’autre sans s’en apercevoir. Il a posé les deux essais côte à côte."),
      I("À quel moment vous êtes-vous dit que ce n’était plus une commande normale ?"),
      L("L’artisane", "Au moment où j’ai décidé de ne pas perdre l’acompte."),
      N("Iriana laisse la lettre ouverte sur la table."),
      I("Si je vous fais demander, dites exactement ça."),
      ...after1,
    ], { trust: 4, affection: 4, flags: [V2(1), WITNESS] }),
    Q("i1-l", "Retrouver la date de livraison.", "lucidite", [
      P("On sait qui a payé. Il reste à savoir quel jour la pièce est sortie d’ici."),
      N("L’artisane remonte jusqu’à la dernière ligne. Elle a noté la remise du colis au dos, à côté du montant restant."),
      I("Vous avez attendu pour le solde ?"),
      L("L’artisane", "Non. Il me l’a fait compter deux fois devant lui."),
      N("Iriana note la date et vous montre le chiffre avant de refermer le registre."),
      ...after1,
    ], { trust: 5, affection: 2, flags: [V2(1), DATE] }),
  ]),
  R(2, 10, "Le tiroir du bas", "algratal_music_room", "troubled", drawer, [
    Q("i2-s", "Rester pour lire les pièces avec elle.", "sangFroid", [
      N("Vous prenez le second ordre et trébuchez sur une formule. Iriana lit la fin par-dessus votre épaule."),
      I("C’est une façon assez longue d’écrire « ne pas ouvrir ». Mon père l’aimait beaucoup."),
      N("Elle reste là pour la page suivante. Au bout d’un moment, elle tire un deuxième siège près de la table."),
      I("Vous pouvez le rapprocher. Je ne vois plus rien d’ici."),
    ], { trust: 5, affection: 4, flags: [V2(2)] }),
    Q("i2-l", "Lui dire qu’elle allait prendre la décision à votre place.", "lucidite", [
      P("Vous alliez suspendre ma demande sans même me regarder."),
      N("Elle pose le dossier devant vous."),
      I("Oui. Je l’aurais fait hier. Mettez votre demande de côté si vous voulez."),
      N("Vous détachez votre feuillet de la pile. Iriana a déjà pris un autre dossier quand vous décidez de le lui rendre."),
      I("Je le lirai avant la séance. Si je ne peux pas vous répondre, je vous le dirai."),
    ], { trust: 6, flags: [V2(2)] }),
    Q("i2-a", "Flirter : lui demander si elle vous aurait invité sans prétexte.", "audace", [
      P("Vous m’auriez invité un jour ici, sans les registres ?"),
      I("J’aurais pu. Vous seriez venu ?", "smirk"),
      P("Il aurait suffi de demander."),
      N("Elle pousse sa propre coupe contre la vôtre."),
      I("J’en avais sorti deux avant que la greffière ne sache que vous viendriez."),
      N("Elle boit avant que vous puissiez lui répondre."),
    ], { affection: 4, trust: 2, desire: 3, flags: [V2(2)] }),
  ]),
  R(3, 15, "L’audience des vivants", "algratal_council", "stern", hearing, [
    Q("i3-l", "Montrer les empreintes côte à côte.", "lucidite", [
      P("Mettez les deux lettres à plat. Vous pouvez regarder d’ici, monsieur."),
      N("{{Preuve}}"),
      L("Le conseiller", "Il me faudra une copie."),
      I("Vous aurez la vôtre quand vous aurez signé celle du registre."),
      N("La greffière tourne le registre vers lui. Il met ses lunettes avant de prendre la plume."),
      ...after3,
    ], { trust: 6, affection: 2, flags: [V2(3), "iriana-seal-hearing-print"] }),
    Q("i3-a", "Laisser l’artisane raconter sa commande.", "audace", [
      P("Madame peut nous dire ce qu’elle a vu. Elle était là quand on lui a remis le dessin."),
      N("{{Témoin}}"),
      L("Le conseiller", "Enfin, vous pensiez travailler sur un ordre de la princesse."),
      L("L’artisane", "C’est ce que je me suis dit pour finir le travail. Ce n’est pas la réponse à votre question."),
      I("Qui vous a payée ?"),
      L("L’artisane", "Alamma. Il a posé l’argent sur mon établi."),
      N("Iriana attend que la greffière ait fini d’écrire le nom."),
      ...after3,
    ], { trust: 5, affection: 4, flags: [V2(3), "iriana-seal-hearing-witness"] }),
    Q("i3-s", "Refaire le trajet de la liasse avec le garde.", "sangFroid", [
      P("Vous avez remis la liasse avant ou après avoir inscrit l’ordre ?"),
      L("Le garde", "Après. Le porteur a attendu devant la grille pendant qu’on écrivait."),
      N("{{Trajet}}"),
      L("Le conseiller", "Rayez ce que je viens de dire sur le capitaine."),
      L("La greffière", "Je le laisse. Je note en dessous que vous le retirez."),
      ...after3,
    ], { trust: 5, affection: 4, flags: [V2(3), "iriana-seal-hearing-guard"] }),
  ]),
  R(4, 21, "La salle vide", "algratal_council", "calm", ending, [
    Q("iri-end-stay", "Rester un moment avec elle.", "sangFroid", [
      P("Je peux rester."),
      N("Elle ne répond pas tout de suite. Vous vous asseyez. Elle vide le petit caillou dans sa paume, referme la boîte, puis la fait jouer une fois seulement."),
      I("Il avait donc vraiment le don de m’agacer."),
      N("Vous restez un moment sans reparler de lui."),
    ], { trust: 5, affection: 4, knowledge: [SECRET] }),
    Q("iri-end-question", "Lui demander si elle veut en reparler.", "lucidite", [
      P("Est-ce que vous voulez qu’on en reparle ?"),
      I("Pas ce soir. Si j’ai quelque chose de plus sûr à vous dire, je viendrai vous chercher."),
      P("Je ne le répéterai pas."),
      N("Iriana pousse la clé dans votre direction."),
      I("Rouvrez la porte quand vous voudrez partir. Personne n’a besoin de venir vous raccompagner."),
    ], { trust: 6, knowledge: [SECRET] }),
    Q("iri-end-space", "Garder la confidence et prendre congé.", "sangFroid", [
      P("Ça restera entre nous. Je vais vous laisser."),
      N("Iriana se lève et ouvre elle-même. Vous avez déjà fait quelques pas quand elle vous rappelle."),
      I("Demain, si vous avez le temps, repassez par le salon. Je joue très mal la fin de ce morceau depuis le dernier entretien avec mon père."),
      N("En arrivant à l’angle, vous entendez la clé tourner."),
    ], { trust: 4, knowledge: [SECRET] }),
  ]),
];

const replaceLine = (lines: DialogueLine[], marker: string, replacement: DialogueLine[]) =>
  lines.flatMap(line => line.text === marker ? replacement : [line]);

// Les identifiants historiques restent acquis. Un rattrapage court permet de reprendre
// au prochain épisode sans attribuer au joueur des choix de la nouvelle version.
export function irianaRouteVariant(scene: RouteScene, flags: readonly string[]): RouteScene {
  if (scene.id === "iriana-alamma-1") {
    const opening = !flags.includes(V2(0))
      ? [
        N("Avant votre départ, la greffière vous montre trois objets rapportés du cabinet d’Alamma : un compas, une navette de bois et sa vieille tabatière."),
        I("Il y avait un essai de cire dans le couvercle. C’est exactement mon sceau, jusqu’à la dernière pointe, qui est cassée."),
      ]
      : flags.includes(WORKSHOP)
        ? [N("L’artisane a apporté son registre avant même qu’Iriana ait à le demander. Elle le laisse ouvert, près de sa lampe.")]
        : flags.includes(EXAMINE)
          ? [N("Iriana vous laisse poser vous-même la boîte sur l’établi. L’artisane la reconnaît avant que vous ne l’ayez ouverte.")]
          : [];
    return { ...scene, intro: [...opening, ...scene.intro] };
  }
  if (scene.id === "iriana-alamma-2") {
    const opening = flags.includes(V2(1)) ? [] : [
      N("Iriana a terminé les vérifications au quai. Elle vous apporte la commande signée d’Alamma : compas emprunté pour les mesures, navette transformée en manche d’essai, double du sceau caché dans sa tabatière. Le logement est vide."),
      I("L’artisane croyait fabriquer un sceau de voyage pour moi. Je n’en ai jamais commandé."),
    ];
    const narrowed = flags.includes(DATE) ? N("La date de livraison a réduit la recherche à deux jours.") : flags.includes(REGISTER) ? N("Votre relevé des numéros a permis à la greffière de retrouver les deux ordres sans ouvrir le reste des liasses.") : null;
    const evidence = flags.includes(PROOF)
      ? N("Vous sortez l’essai de cire. La greffière l’approche du billet : les deux pointes rentrent au même endroit.")
      : flags.includes(WITNESS)
        ? N("Vous répétez ce qu’Alamma exigeait de la pièce : qu’on la confonde avec l’original. La greffière tourne le faux billet sous la lampe. Ici, la pointe rentre dans le motif. Sur le sceau d’Iriana, elle sort.")
        : N("Vous rapprochez le vrai cachet du billet. Sous la lampe, une pointe rentre dans le motif sur l’un et sort sur l’autre.");
    return { ...scene, intro: [...opening, ...replaceLine(scene.intro, "{{Marque}}", [
      N("Vous approchez la chandelle de la marge."),
      ...(narrowed ? [narrowed] : []),
      evidence,
      L("La greffière", "Et cet ordre n’est jamais passé par le bureau de Madame. Je l’aurais enregistré avant qu’il arrive au garde."),
    ])] };
  }
  if (scene.id === "iriana-alamma-3") {
    const opening = flags.includes(V2(2)) ? [] : [
      N("Avant d’entrer, Iriana vous donne deux ordres. Son père a fait copier son sceau d’audience. Sous son nom, un porteur a retiré ses lettres du cabinet après qu’elle a refusé de les lui rendre."),
      I("Le conseiller veut écrire que j’ai perdu mon sceau. Regardez la pointe sur le second billet. Vous verrez pourquoi je ne peux pas le laisser faire."),
    ];
    const evidence = [
      N(flags.includes(PROOF)
        ? "Vous posez l’essai de l’atelier près du faux cachet. Le conseiller rapproche lui-même sa lampe. Les deux pointes rentrent du même côté."
        : "L’artisane indique la pointe qui rentre dans le motif. Le conseiller prend le vrai billet dans son autre main. La différence se voit à la même lumière."),
      L("Le conseiller", "Madame, il faut joindre les deux ordres à la séance."),
    ];
    const witness = [
      N(flags.includes(WITNESS)
        ? "L’artisane lit la date, le prix et la troisième visite. Quand le conseiller bouge sur son siège, elle garde le doigt sur sa ligne."
        : "L’artisane cherche la page de commande. Le conseiller tend la main pour l’aider. Elle tourne elle-même les trois dernières feuilles."),
      L("L’artisane", "Il a demandé de refaire la pointe qui manquait. C’est là que j’ai reconnu le sceau."),
    ];
    const journey = [
      N(flags.includes(DATE) || flags.includes(REGISTER)
        ? "Vous avez déjà le numéro du véritable ordre et la date de sortie. La greffière les lit d’un trait. Le garde n’avait reçu que le faux billet, après la fermeture du bureau d’Iriana."
        : "La greffière sort chercher le registre de sortie. Le garde ne se rassoit pas. Elle revient avec deux heures notées au bas de la même page : la grille s’est ouverte après la fermeture du bureau d’Iriana."),
    ];
    return { ...scene, intro: [...opening, ...scene.intro], choices: scene.choices.map(choice => ({
      ...choice,
      response: replaceLine(replaceLine(replaceLine(choice.response, "{{Preuve}}", evidence), "{{Témoin}}", witness), "{{Trajet}}", journey),
    })) };
  }
  if (scene.id === "iriana-alamma-4") {
    const legacy = !flags.includes(V2(3));
    const opening = legacy ? [
      N("Depuis votre dernière audience, Iriana a fait vérifier les objets encore sous scellés. Alamma avait commandé un double de son sceau, puis fait sortir ses lettres sous son nom. Elle a fait annuler le sceau au Conseil."),
      N("La greffière vous laisse la tabatière de son père sur le seuil. Iriana vous attend à l’intérieur."),
    ] : flags.includes("iriana-seal-hearing-print")
      ? [N("Les deux empreintes et le reçu signé sont restés au registre. Le conseiller est venu chercher son exemplaire sans demander à parler à Iriana.")]
      : flags.includes("iriana-seal-hearing-witness")
        ? [N("L’artisane est repassée reprendre sa planchette. Iriana l’a aidée à remettre la toile autour avant de la raccompagner à la porte.")]
        : [N("Le capitaine a lu le compte rendu devant le garde. Tous deux sont repartis avec les heures de passage inscrites à la marge.")];
    const intro = scene.intro.map(line => legacy && line.text.includes("Vous trouvez la tabatière dans votre poche")
      ? N("Le jour baisse. Vous posez la tabatière entre les deux chandeliers. Iriana retire les cailloux qui tenaient les feuilles sur la table.")
      : line);
    return { ...scene, cast: ["iriana"], intro: [...opening, ...intro] };
  }
  return scene;
}
