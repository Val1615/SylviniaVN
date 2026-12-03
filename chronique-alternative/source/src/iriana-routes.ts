import type { ChoiceData, DialogueLine, Effects, RouteScene, StatKey } from "./game-data";

const N = (text: string): DialogueLine => ({ speaker: "Narration", text });
const I = (text: string): DialogueLine => ({ speaker: "Iriana", text });
const P = (text: string): DialogueLine => ({ speaker: "{player}", text });
const L = (speaker: string, text: string): DialogueLine => ({ speaker, text });
const Q = (id: string, text: string, stat: StatKey, response: DialogueLine[], effects: Effects): ChoiceData => ({ id, text, stat, response, effects: { ...effects, stats: { [stat]: 1 } } });
const R = (stage: number, dayMin: number, title: string, background: string, mood: string, intro: DialogueLine[], choices: ChoiceData[]): RouteScene =>
  ({ id: `iriana-alamma-${stage}`, character: "iriana", stage, dayMin, title, location: "algratal", background, mood, intro, choices });
export function irianaRouteStage(history: readonly string[]) {
  return IRIANA_ROUTES.find((scene) => !history.includes(scene.id))?.stage ?? IRIANA_ROUTES.length;
}
const SECRET = "knows_iriana_soul_sealed";
const disclosure = [
  N("Iriana attend que les pas dans la galerie aient passé la seconde porte."),
  I("Vous vous souvenez de ce que Valurn a reconnu dans votre fragment ?"),
  P("Une ressemblance avec le pacte de votre père."),
  I("Oui. Il y a quelque chose que je ne vous ai pas dit ce jour-là."),
  N("Elle pose les deux mains sur la table. Le bois est encore tiède à l'endroit où reposait la lampe."),
  I("Mon père a scellé mon âme dans son pacte."),
  N("Dans la galerie, quelqu'un ouvre un volet."),
  I("Valurn le sait. Personne d’autre, jusqu’à maintenant."),
];
const endingChoices: ChoiceData[] = [
    Q("iri-end-stay", "Rester un moment avec elle.", "sangFroid", [
      P("Vous voulez qu'on reste ici ?"),
      I("Pas ici. On entend tout dans cette salle."),
      N("Elle prend la lampe. Dans le couloir, elle attend que vous soyez à sa hauteur avant de repartir."),
      I("Il doit rester du thé au salon. À moins que Valurn ait encore trouvé la boîte."),
    ], { trust: 5, affection: 4, knowledge: [SECRET] }),
    Q("iri-end-question", "Lui demander ce que change la ressemblance avec le fragment.", "lucidite", [
      P("Est-ce que cela change ce que vous m'avez dit sur mon arrivée ?"),
      I("Non. Je ne sais toujours pas qui vous a fait venir."),
      N("Elle reprend la lampe, puis la repose."),
      I("Je voulais que vous l'appreniez de moi. Pas au milieu d'une autre affaire."),
      P("Je ne le répéterai pas."),
      N("Iriana hoche une fois la tête."),
    ], { trust: 6, knowledge: [SECRET] }),
    Q("iri-end-space", "Garder la confidence et prendre congé.", "sangFroid", [
      P("Il me faut un peu de temps. Ça restera entre nous."),
      I("Oui. Naturellement."),
      N("Elle se lève pour vous raccompagner, s'arrête à mi-chemin et vous laisse gagner la porte."),
      I("Les familles qui n'ont pas pu venir seront reçues demain. Si vous voulez savoir comment ça se passe, vous pourrez me demander."),
    ], { trust: 4, knowledge: [SECRET] }),
 ];

export const IRIANA_ROUTES: RouteScene[] = [
  R(0, 2, "Les biens sous scellés", "alcove", "stern", [
    N("Une greffière a étalé des pochettes de toile sur la table de l'antichambre. Deux gardes attendent derrière la porte. Iriana ne s'assoit qu'une fois le dernier sceau vérifié."),
    I("Vous vous souvenez du relevé de Valurn ? Nous allons voir si quelque chose, ici, présente les mêmes marques. Ça ne nous dispense pas d'aller vérifier les deux pistes."),
    N("La greffière ouvre une première caisse. Elle en sort un étui à compas, une tabatière cabossée et une navette de tisserand dont un bout a été réparé avec du cuivre."),
    L("Greffière", "Effets trouvés dans les pièces réservées à Alamma. Tout est déjà numéroté."),
    N("Un homme qui attendait le long du mur fait un pas. Le garde passe aussitôt la main devant lui."),
    L("Tisserand", "La navette. Retournez-la. Il manque un coin sous le cuivre."),
    N("La greffière la retourne. Le coin manque."),
    I("Qu'est-ce que vous faites ici ?"),
    L("Tisserand", "On m'a fait venir pour reconnaître les outils. Je ne pensais pas qu'il y aurait les miens."),
    N("Iriana tend la main vers la navette. L'homme fait le même geste. Elle retire la sienne."),
  ], [
    Q("i0-a", "Laisser le tisserand montrer comment il reconnaît son outil.", "audace", [
      P("Il peut nous montrer ? On n'est pas obligés de le lui reprendre tout de suite."),
      N("Iriana fait signe au garde de reculer. Le tisserand passe son pouce dans le creux du bois."),
      L("Tisserand", "Mon père avait mis le cuivre à l'envers. On peut travailler comme ça. On se coupe juste les premiers jours."),
      I("Notez la réparation. Et son nom, s'il veut bien vous le donner."),
      N("Cette fois, c'est lui qui remet la navette sur la table."),
    ], { affection: 4, trust: 4, flags: ["story-iriana-contact", "iriana-inventory-owner-first"] }),
    Q("i0-l", "Vérifier si l'objet était déjà attribué à quelqu'un.", "lucidite", [
      N("Vous comparez l'étiquette au registre. Elle indique une pièce du palais, pas un propriétaire."),
      P("Ça dit où on l'a trouvée. Pas à qui elle est."),
      N("Iriana reprend la page. Deux autres étiquettes sont rédigées de la même façon."),
      I("Il faudra reprendre le reste. Madame, demandez-lui comment il s'appelle avant de lui demander où il habite."),
    ], { trust: 6, flags: ["story-iriana-contact", "iriana-inventory-check-first"] }),
    Q("i0-s", "Lui demander s'il souhaite parler devant les gardes.", "sangFroid", [
      N("L'homme regarde les deux uniformes, puis la porte. Iriana congédie les gardes avant qu'il ait à répondre."),
      L("Tisserand", "Je peux revenir ? Il faut que je ferme mon atelier."),
      I("Revenez demain. Demandez-moi, pas le bureau des saisies."),
      N("Elle fait passer la navette dans une pochette à part. La greffière n'y met pas de cire."),
    ], { trust: 5, affection: 2, flags: ["story-iriana-contact", "iriana-inventory-private-first"] }),
  ]),
  R(1, 6, "Les voix de l'atelier", "market", "thinking", [
    I("Rien, dans les caisses, ne présente les marques que Valurn a vues sur votre fragment."),
    N("Il faut se pencher pour entrer dans l'atelier. Iriana se cogne au linteau, refuse d'un geste qu'on avance le tabouret et recommence, plus bas."),
    N("Le tisserand a fermé les volets du côté de la rue. Une femme en tablier attend près du métier, avec une main posée sur une boîte en fer."),
    L("Tisserand", "On a compté cinq objets qu'on pourrait reconnaître. Mais vous n'aurez pas cinq personnes au palais."),
    I("Pourquoi ?"),
    L("La femme", "Vous comptez afficher nos noms ?"),
    N("Iriana allait répondre. La femme ouvre sa boîte. Elle en sort un dé à coudre qui ne correspond pas à celui du registre."),
    L("La femme", "L'autre était à ma sœur. Je veux le rapporter chez elle. Pas qu'un voisin aille lui demander ce qu'elle faisait avec votre père."),
    I("Avez-vous été là quand on l'a emporté ?"),
    L("La femme", "Non."),
    N("Le métier s'arrête. Le tisserand a lâché la pédale."),
    I("Alors on notera ce que vous savez. Pour le reste, je ne vous ferai pas signer."),
  ], [
    Q("i1-r", "Proposer que la femme apporte un détail que seule sa sœur pourrait reconnaître.", "resonance", [
      P("Le dé a-t-il une marque, à l'intérieur ? Quelque chose qu'on ne peut pas voir sur le dessin ?"),
      L("La femme", "Une bavure, là où elle avait agrandi le bord. Je peux vous la dessiner."),
      N("Iriana tourne le registre vers elle. La femme tire la feuille à part pour écrire."),
      I("Vous pouvez garder le dessin jusqu'à ce qu'on vous le demande."),
    ], { trust: 5, flags: ["iriana-hearing-mark"] }),
    Q("i1-l", "Proposer une vérification à huis clos.", "lucidite", [
      P("Elle pourrait reconnaître l'objet devant vous, sans se présenter devant la salle entière."),
      N("Iriana se tourne vers la femme et attend, au lieu de prendre sa réponse à sa place."),
      L("La femme", "S'il n'y a pas de gardes dans la pièce."),
      I("La greffière et moi. Vous pourrez venir à deux si vous préférez."),
      N("La femme range le dé qu'elle tenait en main. Elle reste pour demander l'heure."),
    ], { trust: 5, affection: 2, flags: ["iriana-hearing-closed"] }),
    Q("i1-a", "Demander aux deux personnes ce qu'elles veulent voir rendu publiquement.", "audace", [
      L("Tisserand", "Le mien. J'en ai acheté deux depuis. C'est pour mon fils que je veux celui-là, pas pour l'atelier."),
      N("La femme remet le couvercle sur sa boîte."),
      P("Et vous, rien en public. C'est possible de traiter les deux demandes autrement."),
      I("Oui. Je vais prévenir la greffière qu'elle aura besoin d'une seconde heure."),
    ], { trust: 4, affection: 4, flags: ["iriana-hearing-separate"] }),
  ]),
  R(2, 10, "Le tiroir du bas", "algratal_music_room", "troubled", [
    N("Près de la fenêtre du salon, deux coupes attendent près d'une lampe. Iriana prend celle qui était devant vous. Il n'y a rien dedans."),
    I("Vous avez vu la greffière ?"),
    P("Deux fois. Elle vous cherche depuis midi."),
    N("Iriana écarte trois fiches. Toutes renvoient au même tiroir, déclaré vide."),
    I("Dans ses appartements, mon père gardait les doubles en bas. Les billets qu'il n'avait pas encore fait porter aussi."),
    P("Vous cherchez autre chose que des marques sur les objets."),
    N("Elle reprend la coupe. Elle la repose avant de parler."),
    I("J'ai pensé qu'il y aurait quelque chose à mon nom. Une lettre, peut-être. Je ne sais pas à qui elle aurait été destinée."),
    N("La greffière apparaît à la porte du salon. Elle tient le manteau de voyage sur son bras. Iriana l'aperçoit, puis retourne la fiche du tiroir."),
    I("Demain, madame. On reçoit les gens demain. Faites préparer les deux salles."),
  ], [
    Q("i2-s", "Lui tenir compagnie pendant qu'elle ferme les boîtes.", "sangFroid", [
      N("Vous ramassez le couvercle que le vent pousse contre le pied de la table. Iriana rabat la toile à l'intérieur."),
      I("La petite aussi, s'il vous plaît."),
      N("Elle ne touche plus aux fiches. Quand la dernière boîte est fermée, elle accepte enfin la coupe que vous remplissez."),
    ], { trust: 5, affection: 4 }),
    Q("i2-l", "Demander ce qu'elle veut faire du tiroir après l'audience.", "lucidite", [
      I("Je ne sais pas."),
      N("Elle rassemble les fiches et les remet à la greffière avec le reste."),
      I("Gardez-les. Si je veux revoir l'inventaire, je vous le demanderai après."),
      N("La greffière, qui tenait déjà son manteau d'une main, le replie sur le bras et emporte les papiers."),
    ], { trust: 6 }),
    Q("i2-a", "Lui dire que vous aimeriez la revoir, même sans les caisses.", "audace", [
      P("Quand tout ça sera fini, j'aimerais vous revoir. Vous, pas les caisses."),
      N("Iriana vous regarde un peu plus longtemps qu'elle ne le faisait à l'audience."),
      I("Il vous faudra trouver un meilleur vin."),
      N("Elle vous rend la coupe, puis appelle la greffière pour lui donner l'heure exacte du lendemain."),
    ], { affection: 4, trust: 2, desire: 3 }),
  ]),
  R(3, 15, "L'audience des vivants", "algratal_council", "stern", [
    N("La greffière a fait apporter des sièges supplémentaires. Un domestique en retire un pour dégager le passage. Iriana le lui fait remettre : le tisserand est arrivé avec son fils."),
    L("Greffière", "L'atelier du quai réclame une navette de bois. La demande suivante sera entendue dans la petite salle, comme convenu."),
    N("Le tisserand pose sa main fermée sur la table. Le garçon, à côté de lui, a déjà reconnu le cuivre."),
    L("Tisserand", "Pourquoi c'était chez lui ?"),
    N("Iriana ouvre le registre. Il y a la date où quelqu'un a fermé la caisse. Sur la ligne au-dessus, il n'y a rien."),
    I("Je ne sais pas pourquoi. Je peux vous dire où elle était et depuis quand on a sa trace. Pour avant, on n'a pas de page."),
    L("Tisserand", "Vous allez mettre que c'était un prêt ?"),
    N("La greffière suspend sa plume. Un conseiller se penche pour lui souffler quelque chose."),
    I("Non. Et nous n'allons pas vous demander d'attester le contraire pour la récupérer."),
    N("Elle se lève, prend la navette des mains de la greffière et la dépose devant le tisserand. Il ne la prend pas tout de suite."),
  ], [
    Q("i3-l", "Demander une copie exacte de ce qui sera inscrit.", "lucidite", [
      P("Il pourrait partir avec le reçu et la phrase que vous venez de dire, pas seulement avec un numéro."),
      N("La greffière retourne le registre et montre la ligne. Le tisserand lit par-dessus son bras."),
      I("Faites-en deux. Une pour monsieur, une ici. Je signerai les deux."),
      N("Sur le second exemplaire, le conseiller n'a plus la place d'ajouter quoi que ce soit."),
    ], { trust: 6, affection: 2, flags: ["iriana-hearing-receipt"] }),
    Q("i3-s", "Proposer d'accompagner la prochaine personne jusqu'à la petite salle.", "sangFroid", [
      N("Dans la galerie, une femme s'écarte pour laisser passer ceux qui viennent écouter. Vous lui montrez la petite porte plutôt que le banc des témoins."),
      N("Iriana vous rejoint avec la greffière. Elle demande au conseiller de continuer sans elles."),
      I("Votre sœur a-t-elle pu venir ?"),
      L("La femme", "Elle est dehors. Elle attend que je lui dise si elle peut entrer."),
      I("Allez la chercher. On n'a pas commencé."),
    ], { trust: 5, affection: 4, flags: ["iriana-hearing-private-visit"] }),
    Q("i3-a", "Laisser le tisserand décider s'il veut raconter la suite.", "audace", [
      P("Faut-il lire la demande suivante tout de suite ?"),
      N("Iriana regarde le tisserand. Il tient maintenant l'outil, le bout de cuivre tourné vers son fils."),
      L("Tisserand", "Non. J'ai encore une chose à dire."),
      N("Le conseiller ouvre la bouche. Iriana écarte doucement la fiche suivante et se rassoit. L'homme ne hausse pas la voix. Dans le fond de la salle, on se penche pour l'entendre."),
    ], { trust: 5, affection: 4, flags: ["iriana-hearing-floor"] }),
  ]),
  R(4, 21, "La salle vide", "algratal_council", "calm", [
    N("On a emporté les sièges supplémentaires. Sur une table, le registre reste ouvert à la dernière restitution. Iriana souffle sur une goutte d'encre que la greffière n'a pas eu le temps d'éponger."),
    N("Valurn entre avec la clé que le domestique cherchait depuis une heure. Il la dépose près du registre, puis avance la main vers la lampe."),
    I("Laissez-la."),
    N("Il regarde Iriana, puis vous. Il rapproche plutôt la lampe de la table."),
    L("Valurn", "La galerie du bas est encore ouverte."),
    I("Je sais. Vous êtes attendu."),
    L("Valurn", "J'ai le temps."),
    N("Il repart quand elle lui fait signe. Iriana referme le registre. Le bruit porte plus loin qu'elle ne s'y attendait."),
    I("Restez un instant. J'ai quelque chose à vous dire."),
    ...disclosure,
  ], endingChoices),
];

export function irianaRouteVariant(scene: RouteScene, flags: readonly string[]): RouteScene {
  if (scene.id === "iriana-alamma-1") {
    const opening = flags.includes("iriana-inventory-owner-first")
      ? N("Le tisserand était déjà revenu au palais pour donner son nom. Cette fois, c'est lui qui a dit où venir.")
      : flags.includes("iriana-inventory-private-first")
        ? N("Le tisserand a ramassé ses outils avant de vous faire signe d'entrer. Il vérifie qu'aucun garde ne vous accompagne.")
        : N("Iriana a laissé le registre au palais. Elle porte les dessins des objets dans une pochette sans sceau.");
    return { ...scene, intro: [opening, ...scene.intro] };
  }
  if (scene.id === "iriana-alamma-3") {
    const advance = flags.includes("iriana-hearing-mark")
      ? N("La greffière a vérifié la bavure sur le dé à coudre. Elle rend son dessin à la femme sans l'agrafer au registre public.")
      : flags.includes("iriana-hearing-closed")
        ? N("Dans la petite salle, on a prévu deux sièges pour les visiteuses. Quand un garde en pousse la porte, la greffière l'envoie tenir la galerie.")
        : N("Le tisserand a rendez-vous avant les demandes anonymes. On a laissé assez de temps entre les deux pour que la galerie se vide.");
    return { ...scene, intro: [advance, ...scene.intro] };
  }
  if (scene.id === "iriana-alamma-4") {
    const outcome = flags.includes("iriana-hearing-receipt")
      ? N("Le tisserand est reparti avec l'outil et son exemplaire. Son fils avait déjà plié le reçu pour le glisser dans sa poche.")
      : flags.includes("iriana-hearing-private-visit")
        ? N("Les deux sœurs sont sorties par la petite porte. L'une a repris le dé ; l'autre tenait déjà ouvert le sac où le ranger.")
        : N("Le tisserand a parlé jusqu'à ce qu'on ne lui demande plus s'il se souvenait bien. En sortant, il a laissé son fils porter la navette.");
    return { ...scene, cast: ["iriana", "valurn"], intro: [outcome, ...scene.intro] };
  }
  return scene;
}
