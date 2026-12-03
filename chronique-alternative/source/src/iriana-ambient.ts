import type { AmbientDialogue } from "./ambient-dialogues";
import type { ChoiceData, DialogueLine, Effects, StatKey } from "./game-data";

const N = (text: string): DialogueLine => ({ speaker: "Narration", text });
const I = (text: string): DialogueLine => ({ speaker: "Iriana", text });
const P = (text: string): DialogueLine => ({ speaker: "{player}", text });
const Q = (id: string, text: string, stat: StatKey, response: DialogueLine[], effects: Effects): ChoiceData => ({ id, text, stat, response, effects });
const S = (id: string, title: string, prompt: string, choices: ChoiceData[]): AmbientDialogue =>
  ({ id, title, prompt, choices, locations: ["algratal"], mood: "calm" });

export const IRIANA_AMBIENT_LINES: AmbientDialogue[] = [
  S("iriana-page-tournee", "La page tournée trop tôt",
    "Au salon de musique, Iriana reprend le même passage. Au moment où elle lève une main, la première page se referme sur la deuxième. Elle la coince sous la bougie, l'air de regretter de n'avoir plus de main pour jouer.",
    [
      Q("iri-page-aider", "Tourner les pages quand elle vous le demande.", "sangFroid", [
        N("Au deuxième passage elle hoche la tête trop tôt. Vous attendez la dernière note avant de tourner."),
        I("C'était la première fois que quelqu'un me désobéissait en rythme."),
        N("Elle reprend depuis le début et vous laisse trouver le moment sans compter."),
      ], { affection: 3, trust: 3 }),
      Q("iri-page-erreur", "Lui demander de jouer ce qu'il y avait sur la mauvaise page.", "lucidite", [
        I("Rien. Ce sont les indications de l'accordeur."),
        N("Vous lui lisez tout de même la première ligne. Elle improvise trois notes solennelles sur le mot « humidité » et s'arrête pour rire."),
      ], { affection: 5, trust: 1 }),
      Q("iri-page-flirt", "Lui dire que vous regardiez ses mains plutôt que la partition.", "audace", [
        I("Je m'en suis aperçue à la deuxième mesure."),
        N("Elle rapproche le tabouret sans vous regarder. À la page suivante, elle vous effleure le poignet pour vous donner le signal."),
      ], { affection: 4, trust: 1, desire: 2 }),
    ]),
  S("iriana-gobelet", "Le gobelet ébréché",
    "Iriana a posé son courrier à côté d'un gobelet épais, fendu près de l'anse. Un domestique lui en apporte un autre. Elle fait glisser le sien juste assez loin pour qu'il ne puisse pas le prendre avec le plateau.",
    [
      Q("iri-gobelet-regarder", "Lui demander pourquoi elle tient à ce gobelet.", "lucidite", [
        I("Parce qu'il tient dans ma main et que le thé y reste chaud. La porcelaine donne l'impression de boire dans une soucoupe."),
        N("Elle vous le tend pour comparaison. Il est beaucoup plus lourd qu'il n'en a l'air."),
        I("Rendez-le-moi avant de vous y habituer."),
      ], { trust: 4, affection: 2 }),
      Q("iri-gobelet-resservir", "Lui resservir du thé dans le même.", "sangFroid", [
        N("Vous tournez l'ébréchure vers vous pour ne pas y verser. Iriana prend le gobelet des deux mains."),
        I("Profitez-en pour vous servir. Ça évitera qu'on reprenne la théière dans trois minutes."),
        N("Elle retourne son courrier face contre la table."),
      ], { affection: 4, trust: 2 }),
      Q("iri-gobelet-flirt", "Lui demander si elle garde aussi ses compagnies préférées.", "audace", [
        I("Certaines. Si elles ne se déclarent pas indispensables après une tasse."),
        N("Elle éloigne le courrier d'un demi-bras et pousse vers vous la chaise qu'il bloquait."),
      ], { affection: 4, desire: 2 }),
    ]),
  S("iriana-gazette", "La devinette du matin",
    "Iriana a plié la gazette de façon à ne voir que son dernier carré. La devinette demande ce qui a deux aiguilles sans pouvoir repriser un bouton. Quelqu'un a arraché le coin où figurait la solution.",
    [
      Q("iri-gazette-indice", "Lui donner l'heure, sans autre commentaire.", "lucidite", [
        N("Elle regarde l'horloge de la galerie. Le balancier bat trois fois avant qu'elle replie entièrement le journal."),
        I("Si l'on vous demande, je l'avais avant que vous arriviez."),
        N("Elle vous tend la gazette par-dessus son épaule."),
      ], { affection: 3, trust: 3 }),
      Q("iri-gazette-autre", "Proposer deux aiguilles à tricoter.", "sangFroid", [
        I("C'est aussi valable. Vous faites du tort à l'auteur."),
        N("Elle inscrit votre réponse sur le bord de la page. Sous l'inscription, elle laisse de la place pour la sienne."),
      ], { affection: 4, trust: 2 }),
      Q("iri-gazette-flirt", "Lui proposer un indice en échange de cinq minutes de sa compagnie.", "audace", [
        I("Vous avez pris deux minutes pour me faire votre proposition."),
        N("Elle décale la gazette pour que vous puissiez voir la page."),
        I("Très bien. On ne comptera pas les deux premières."),
      ], { affection: 4, desire: 2 }),
    ]),
  S("iriana-manche", "Le bouton dépareillé",
    "Un bouton de la manche d'Iriana est tombé sous le banc. Elle en retrouve un autre, presque identique, dans la petite boîte du vestiaire. Le doré n'est pas le même. Elle tient les deux contre le tissu pour comparer.",
    [
      Q("iri-manche-bis", "Retrouver l'autre bouton sous le banc.", "lucidite", [
        N("Le bouton a roulé jusqu'au pied du banc. Vous le lui rendez couvert de poussière."),
        I("Gardez vos mains comme ça."),
        N("Elle vous passe sa brosse à vêtements, manche en avant."),
      ], { affection: 3, trust: 3 }),
      Q("iri-manche-aiguille", "Enfiler l'aiguille pendant qu'elle maintient le tissu.", "sangFroid", [
        N("Elle lève le coude pour trouver un angle sous la lumière. Vous enfilez le fil au troisième essai."),
        I("Deux de mieux que moi."),
        N("Elle coud elle-même et vous tend la manche quand il ne reste plus qu'à couper le fil."),
      ], { trust: 4, affection: 2 }),
      Q("iri-manche-flirt", "Soutenir que vous ne regardiez pas les boutons.", "audace", [
        I("Ah. Et j'avais passé cinq bonnes minutes à les choisir."),
        N("Elle relève les yeux. Le bouton lui échappe ; cette fois vous le ramassez avant qu'il roule."),
        I("Ne me déconcentrez pas pendant le dernier point."),
      ], { affection: 4, desire: 2 }),
    ]),
];
