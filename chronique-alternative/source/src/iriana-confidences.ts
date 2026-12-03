import type { ChoiceData, DialogueLine, Effects, StatKey } from "./game-data";
import type { KnowledgeEntry, SecretConversation, SecretTier } from "./heritages-data";

const N = (text: string): DialogueLine => ({ speaker: "Narration", text });
const I = (text: string): DialogueLine => ({ speaker: "Iriana", text });
const P = (text: string): DialogueLine => ({ speaker: "{player}", text });
const Q = (id: string, text: string, stat: StatKey, response: DialogueLine[], effects: Effects): ChoiceData => ({ id, text, stat, response, effects });
const S = (id: string, tier: SecretTier, title: string, intro: DialogueLine[], choices: ChoiceData[], reveals: string[]): SecretConversation =>
  ({ id, character: "iriana", tier, title, intro, choices, reveals, locations: ["algratal"] });

export const IRIANA_KNOWLEDGE: KnowledgeEntry[] = [
  { id: "knows_iriana_mother_tenderness", title: "Les visites volées", summary: "Iriana garde un ruban noué par sa mère. Elle se souvient du temps qu'elles passaient ensemble, loin des leçons de la cour.", people: ["iriana"] },
  { id: "knows_iriana_tia_control", title: "La protection devenue cage", summary: "Tia a préparé Iriana à tenir son rang. Certains réflexes de leur apprentissage lui restent, même sans public.", people: ["iriana", "tia"] },
  { id: "knows_iriana_alamma_abuse", title: "La chambre entre deux visites", summary: "Alamma décidait quand Iriana pouvait voir sa mère et trouvait à lui faire des reproches qu'elle insiste ou non.", people: ["iriana"] },
  { id: "knows_iriana_valurn_unasked", title: "Quand il ne me demande rien", summary: "Le lien entre Valurn et Iriana compte pour eux au-delà des services qu'ils se rendent. Ni l'un ni l'autre n'exige l'exclusivité.", people: ["iriana", "valurn"] },
  { id: "knows_iriana_soul_sealed", title: "Le secret d’Iriana", summary: "Alamma a scellé l’âme d’Iriana dans son pacte. Valurn et Iriana le savaient ; Iriana vous l’a dit en privé.", people: ["iriana", "valurn"] },
];

export const IRIANA_CONFIDENCES: SecretConversation[] = [
  S("secret-iriana-mother", 20, "Les rubans défaits", [
    N("Iriana s'applique à refaire le nœud d'un ruban usé. La boucle lui échappe. Elle recommence contre la poignée de sa tasse."),
    I("Ma mère y arrivait sans regarder. Quand je repartais, j'avais toujours quelque chose de travers dans les cheveux."),
    N("Le ruban glisse dans la soucoupe. Iriana l'en retire avant qu'il touche le thé."),
    I("Elle disait que j'avais le temps de me recoiffer à la porte. Je ne le faisais jamais."),
  ], [
    Q("iri-ruban-garder", "Lui tendre votre tasse sèche pour qu'elle puisse recommencer.", "sangFroid", [
      N("Vous échangez les tasses. Le nœud tient cette fois, les deux boucles de taille différente."),
      I("Voilà. Celui-là lui aurait plu."),
      N("Elle le laisse à la poignée le temps que vous finissiez de boire."),
    ], { trust: 5, affection: 3 }),
    Q("iri-ruban-demander", "Lui demander si quelqu'un remarquait le ruban en rentrant.", "lucidite", [
      I("Ma femme de chambre. Elle remettait tout en place et ne posait pas de question."),
      N("Iriana range le ruban dans sa manche. Une des boucles dépasse."),
    ], { trust: 6 }),
    Q("iri-ruban-flirt", "Lui dire que le ruban lui irait encore très bien.", "audace", [
      I("Vous ne l'avez jamais vu dans mes cheveux."),
      P("C'est vrai. J'aimerais bien."),
      N("Elle finit le nœud avant de vous répondre."),
      I("Une autre fois. Sans miroir, je serais obligée de me fier à votre avis."),
    ], { affection: 4, desire: 2 }),
  ], ["knows_iriana_mother_tenderness"]),
  S("secret-iriana-cage", 40, "La leçon qui ne finissait jamais", [
    N("Le tapis remonte sous le pied d'Iriana. Elle retrouve son équilibre, ramène les épaules en arrière et continue jusqu'à la porte."),
    P("Vous allez bien ?"),
    I("Oui. J'allais vous dire que c'était prévu."),
    N("Elle revient aplatir le coin du tapis du bout de sa chaussure."),
    I("Tia me faisait traverser les galeries quand elles étaient pleines. Elle regardait si je ralentissais quand quelqu'un me dévisageait."),
    P("Et si vous ralentissiez ?"),
    I("Je recommençais. Elle restait jusqu'à la fin, même quand elle avait une séance."),
  ], [
    Q("iri-lecon-tapis", "Coincer le coin du tapis sous le pied d'une chaise.", "sangFroid", [
      N("La chaise racle les dalles. Iriana essaie le tapis du bout du pied."),
      I("Nous aurions gagné des années avec ce meuble."),
      N("Elle refait le trajet avec vous, sans se presser."),
    ], { affection: 4, trust: 3 }),
    Q("iri-lecon-tia", "Lui demander si elle parle encore de ces leçons avec Tia.", "lucidite", [
      I("Pas souvent. Elle se souvient surtout du jour où je l'ai obligée à me suivre dans les escaliers parce qu'elle ne pouvait plus me voir de la galerie."),
      N("Iriana sourit et remet la chaise tout à fait droite."),
    ], { trust: 6 }),
    Q("iri-lecon-flirt", "Lui proposer un bras, si elle n'a pas envie de traverser seule.", "audace", [
      N("Elle regarde votre bras, puis l'autre bout du couloir."),
      I("Juste jusqu'au tournant. Après, je ne réponds plus des témoins."),
      N("Elle prend votre bras. Au tournant, elle ne le lâche pas immédiatement."),
    ], { affection: 4, desire: 2 }),
  ], ["knows_iriana_tia_control"]),
  S("secret-iriana-alamma", 60, "La chambre entre deux visites", [
    N("Une clé est restée dans la serrure d'une chambre vide. Iriana la fait tourner, referme la porte et l'ouvre de nouveau."),
    I("Il fallait passer par mon père pour voir ma mère. Il me disait parfois qu'elle dormait. Je repartais. Ensuite il me demandait pourquoi je n'avais pas attendu."),
    N("Une femme de chambre arrive avec des draps pliés. Iriana lui tient la porte. Elles laissent le chariot passer avant de reprendre."),
    I("Une fois, j'ai attendu devant sa porte jusqu'au dîner. J'avais pris un livre. Je ne me souviens pas de ce que je lisais."),
  ], [
    Q("iri-chambre-partir", "Lui proposer de quitter le couloir avec vous.", "sangFroid", [
      N("Iriana rend la clé à la femme de chambre, qui l'accroche au côté de son chariot."),
      I("Prenons l'autre escalier."),
      N("Elle vous attend au premier palier. On n'entend déjà plus rouler les roues."),
    ], { trust: 6, affection: 2 }),
    Q("iri-chambre-attendre", "Rester sans lui demander ce qui s'est passé ensuite.", "lucidite", [
      N("La femme de chambre ressort pour reprendre les draps. Iriana retient la porte, un pied contre le bois."),
      I("Vous pouvez laisser ouvert quand vous aurez terminé ?"),
      N("Elle vous rejoint du côté du couloir où tombe la lumière."),
    ], { trust: 7 }),
    Q("iri-chambre-ecouter", "Lui demander si la chambre sert toujours.", "resonance", [
      I("Oui. C'est pour le personnel de nuit, maintenant."),
      N("La femme de chambre ressort avec un oreiller sous le bras. Elle salue Iriana, qui lui répond avant de s'écarter du seuil."),
    ], { trust: 5, affection: 2 }),
  ], ["knows_iriana_alamma_abuse"]),
  S("secret-iriana-valurn-trust", 80, "Quand il ne me demande rien", [
    N("Iriana débarrasse deux tasses. À côté de celle de Valurn, un sucre est resté au fond de la soucoupe. Elle le remet dans le sucrier."),
    I("Il est attendu ailleurs ce soir. Il n'avait pas besoin de passer."),
    P("Il vous devait quelque chose ?"),
    I("Il m'a demandé la clé de la petite galerie. Je l'avais déjà donnée au portier. Il s'est assis quand même."),
    N("Elle pose la seconde tasse sur la première, puis les sépare de peur d'ébrécher le bord."),
    I("Je ne lui demande pas où il va après. Il ne me le demande pas non plus. Quand il veut me voir, il vient."),
  ], [
    Q("iri-valurn-attendre", "Prendre l'une des deux tasses pour l'aider.", "sangFroid", [
      N("Iriana vous tend la sienne. En passant devant la porte, elle ralentit pour vous attendre."),
      I("Il y en a une troisième dans l'armoire, si vous avez le temps."),
    ], { trust: 6, affection: 3 }),
    Q("iri-valurn-pour-vous", "Lui dire que vous aviez envie de la voir, vous aussi.", "audace", [
      P("Je suis venu pour vous. Je peux emprunter une clé si vous préférez."),
      N("Le coin de sa bouche remonte."),
      I("Ne touchez pas aux clés. Vous me trouveriez une excuse pour repartir."),
      N("Elle prend la tasse que vous tenez et la pose à côté de la sienne."),
    ], { affection: 5, desire: 3 }),
    Q("iri-valurn-discret", "Demander si elle préfère que cela reste entre vous.", "lucidite", [
      I("Oui. Pas parce qu'il y a de quoi avoir honte. Je n'ai simplement pas envie de le raconter deux fois."),
      N("Elle vous confie le sucrier, prend les tasses et pousse la porte du coude."),
    ], { trust: 7 }),
  ], ["knows_iriana_valurn_unasked"]),
];
