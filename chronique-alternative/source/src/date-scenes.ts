import type { ChoiceData, DialogueLine, Effects, PeriodKey, StatKey } from "./game-data";
import { HYLEE_DATES } from "./hylee-dates.ts";
import { REMERII_DATES } from "./remerii-dates";
import { NAIAH_DATES } from "./naiah-dates";
import { VALURN_DATES } from "./valurn-dates";

export type DateOutcome = "great" | "good" | "awkward";
export type PlayerSex = "femme" | "homme";
export type IntimacyMode = "tendre" | "suggestif" | "explicite" | "ellipse";

export type DateScene = {
  id: string;
  character: string;
  title: string;
  type: string;
  description: string;
  location: string;
  spot: string;
  period: PeriodKey;
  unlockStage: number;
  minAffection: number;
  minTrust: number;
  /** Seuil vérifié uniquement après le rendez-vous pour proposer l’intimité. */
  minDesire?: number;
  mood: string;
  intro: DialogueLine[];
  choices: ChoiceData[];
  intimacySetting: {
    background?: string;
    opening: string[];
    closing: string[];
    /** Le rendez-vous possède une continuité intime complète et ne reçoit pas le prologue générique du personnage. */
    replaceProfile?: boolean;
  };
};

const line = (speaker: string, text: string, mood?: string): DialogueLine => ({ speaker, text, mood });
const dateChoice = (
  id: string,
  text: string,
  stat: StatKey,
  response: DialogueLine[],
  outcome: DateOutcome,
  effects: Effects,
): ChoiceData => ({
  id,
  text,
  stat,
  response,
  dateOutcome: outcome,
  effects: { ...effects, stats: { ...(effects.stats || {}), [stat]: 1 } },
});

export const DATE_SCENES: DateScene[] = [
  ...HYLEE_DATES,
  ...REMERII_DATES,
  ...NAIAH_DATES,
  {
    id: "date-iriana-market", character: "iriana", title: "Une pièce qui n’appartient pas à l’Empire", type: "Promenade incognito", description: "Au Grand Marché, Iriana veut acheter un petit oiseau mécanique. Encore faut-il lui en trouver un qui chante.", location: "algratal", spot: "algratal-market", period: "matin", unlockStage: 5, minAffection: 26, minTrust: 26, minDesire: 22, mood: "smirk",
    intro: [
      line("Iriana", "Ne vous retournez pas. Celui qui tient le tissu jaune, c’est mon garde."),
      line("{player}", "Il l’a pris à l’envers."),
      line("Iriana", "Je lui ai demandé de faire semblant. Le reste est de son initiative.", "smirk"),
      line("Narration", "Elle remonte sa capuche. Sous l’auvent d’en face, une marchande remonte des oiseaux de cuivre. Le premier siffle trois notes. Le second ouvre le bec sans un bruit."),
      line("Iriana", "Celui-là. Vous pouvez me le faire essayer ?"),
      line("La marchande", "Il est cassé. Prenez l’autre."),
      line("Iriana", "L’autre siffle. Celui-ci, il essaie."),
      line("Narration", "La marchande la laisse prendre l’oiseau. Iriana tourne la clé. La patte saute ; le bec cogne deux fois sur son pouce."),
      line("{player}", "Il a de la suite dans les idées."),
      line("Iriana", "Il vous plaît aussi, alors.", "smirk"),
      line("La marchande", "Si vous cherchez le ressort, j’ai un bol de pièces. Une pièce l’oiseau, deux si je fouille le bol pour vous."),
      line("Narration", "Iriana vous pousse le bol du bout des doigts. Une dizaine de ressorts en dépassent."),
      line("Iriana", "Pour une pièce, on peut bien y passer la matinée."),
    ],
    choices: [
      dateChoice("dim-l", "Trier les ressorts avec elle, un par un.", "lucidite", [
        line("Narration", "Vous trouvez un ressort de la bonne taille. Iriana le tient pendant que vous remettez la vis. Au troisième essai, l’oiseau pousse un cri assez aigu pour faire lever la tête au garde."),
        line("Iriana", "Il va revenir. Faites-le chanter encore."),
        line("Narration", "Vous tournez la clé. Le garde fait mine de comparer deux étoffes. Iriana se mord l’intérieur de la joue, puis éclate de rire."),
        line("Iriana", "Je le mets dans mon bureau. Pas sur l’étagère. Là où on sera obligé de le déplacer pour me présenter un dossier."),
        line("{player}", "Et si quelqu’un le remonte ?"),
        line("Iriana", "Qu’il apprenne à présenter des dossiers plus courts."),
      ], "great", { affection: 8, trust: 8 }),
      dateChoice("dim-a", "[Flirt] Lui proposer deux parts de tarte à partager à l’écart.", "audace", [
        line("{player}", "On se laisse dix minutes sans témoin ? Je prends les tartes, vous gardez l’oiseau."),
        line("Iriana", "Dix ? C’est tout ce que vous me proposez ?", "smirk"),
        line("Narration", "Iriana achète l’oiseau cassé. Vous vous installez sur la marche d’une maison de thé. Elle choisit le côté où vous serez à l’abri du va-et-vient."),
        line("Iriana", "La part du haut. Vous avez écrasé l’autre."),
        line("{player}", "Il fallait bien trouver une raison pour que vous goûtiez la mienne."),
        line("Narration", "Elle vous regarde et prend une bouchée sans se presser. Le sucre colle à son gant ; elle l’ôte, puis vous tend la main."),
        line("Iriana", "Vous pouvez la prendre. La tarte, en revanche, je la garde.", "smirk"),
      ], "great", { affection: 8, trust: 6, desire: 5 }),
      dateChoice("dim-s", "Lui demander si elle préfère l’oiseau tel qu’il est.", "sangFroid", [
        line("Iriana", "Oui. En revanche, j’aimerais que vous cessiez de lui trouver des excuses. Il a essayé de me mordre."),
        line("Narration", "Elle paie l’oiseau et le glisse dans sa poche. Au bout de l’allée, une petite tête de cuivre dépasse de sa cape."),
        line("{player}", "Vous auriez pu en prendre un qui marche."),
        line("Iriana", "J’en ai déjà trois. On me les a offerts avant de me demander quelque chose."),
        line("Narration", "Iriana vous montre le sien. La clé a laissé une petite marque sur son pouce."),
        line("Iriana", "Celui-là, personne ne saura à qui il faut écrire pour me remercier."),
      ], "good", { affection: 6, trust: 8 }),
    ],
    intimacySetting: { opening: [
      "La maison de thé a ouvert son petit salon à l’étage. Iriana y monte avec vous après avoir dit à son garde où l’attendre. Elle dépose l’oiseau sur le rebord de la fenêtre, à côté de la soucoupe.",
      "Vous lui demandez si elle veut que vous restiez. Elle dit oui et vient vous embrasser. Au premier bruit dans l’escalier, vous vous retournez tous les deux. Ce n’est que le garçon avec l’eau chaude.",
    ], closing: ["En repartant, Iriana vous glisse l’oiseau dans la main le temps de remettre son gant. En bas, le garde a enfin pris le tissu jaune dans le bon sens. Elle ne lui dit rien."] },
  },
  {
    id: "date-iriana-ballroom", character: "iriana", title: "Une danse sans spectateurs", type: "Bal privé", description: "Après le départ de la cour, Iriana vous ouvre la salle de bal pour essayer une danse qu’on ne joue jamais en public.", location: "algratal", spot: "algratal-ballroom", period: "soirée", unlockStage: 5, minAffection: 34, minTrust: 30, minDesire: 22, mood: "calm",
    intro: [
      line("Narration", "La salle de bal est vide. En traversant le parquet, Iriana accroche du talon un ruban oublié par les musiciens. Elle le dépose avec son diadème sur une chaise."),
      line("Iriana", "Vous entendez ?"),
      line("{player}", "Rien."),
      line("Iriana", "Attendez."),
      line("Narration", "Elle ouvre un petit coffret près de l’estrade et tourne la manivelle. Une mesure de valse part, s’interrompt, puis reprend en plein milieu."),
      line("{player}", "C’était prévu ?"),
      line("Iriana", "Non. Ne le dites pas à la personne qui me l’a prêté."),
      line("Narration", "Elle compte à mi-voix le temps qui manque. Vous rentrez un pas trop tôt et elle se décale de justesse."),
      line("Iriana", "Vous vouliez déjà me faire tourner ?"),
      line("{player}", "J’espérais que vous me rattraperiez."),
      line("Iriana", "J’aurais pu. J’ai préféré sauver mon pied.", "smirk"),
      line("Narration", "Au bout du parquet, le coffret saute à nouveau. Iriana vous offre sa main, mais attend de voir si vous la prenez."),
    ],
    choices: [
      dateChoice("dib-s", "Reprendre les pas côte à côte, le temps de trouver la mesure.", "sangFroid", [
        line("Narration", "Vous comptez chacun de votre côté. À la troisième tentative, vous passez le temps manquant ensemble. Iriana vous désigne du doigt comme si vous veniez de réussir quelque chose de suspect."),
        line("Iriana", "Encore. Pour voir si c’était par accident."),
        line("Narration", "Vous recommencez. Cette fois, c’est elle qui part trop tôt. Elle s’appuie à la chaise sans arrêter de rire."),
        line("{player}", "On efface celle-là du registre ?"),
        line("Iriana", "Non. Mais la prochaine fois, c’est vous qui remontez le coffret."),
        line("Narration", "Vous l’aidez à ramasser le ruban. Elle le noue autour de la manivelle pour qu’on ne l’oublie pas en rapportant le coffret."),
      ], "great", { affection: 9, trust: 9 }),
      dateChoice("dib-a", "[Flirt] Lui demander de vous faire tourner, puis de rester près de vous.", "audace", [
        line("Iriana", "Vous avez changé d’avis sur qui devait rattraper qui ?"),
        line("{player}", "Sur les deux, si vous voulez bien."),
        line("Narration", "Elle vous entraîne à travers la salle et ralentit seulement quand le coffret se tait. Sa main reste dans la vôtre."),
        line("Iriana", "Vous trichez. Il n’y a plus de musique."),
        line("{player}", "On peut s’arrêter."),
        line("Narration", "Iriana regarde votre bouche, puis relève les yeux."),
        line("Iriana", "Pas encore. Je peux vous embrasser ?"),
        line("Narration", "Vous acquiescez. Elle vous embrasse, puis rit contre votre joue quand le coffret lâche, tout seul, sa dernière note."),
      ], "great", { affection: 8, trust: 7, desire: 6 }),
      dateChoice("dib-l", "Lui proposer de poser le coffret et de danser sans musique.", "lucidite", [
        line("Iriana", "Vous comptez quand même ?"),
        line("{player}", "Si vous dites le premier temps."),
        line("Narration", "Elle frappe deux coups du talon. Vous traversez la salle lentement, en entendant les semelles glisser. Quand une chaise crisse derrière vous, vous vous retournez en même temps."),
        line("Iriana", "C’est le ruban. Il est retombé."),
        line("Narration", "Elle le ramasse et le laisse pendre entre vos mains. Vous vous saluez avec une révérence exagérée de part et d’autre."),
        line("Iriana", "Nous pouvons enfin dire qu’on sait danser. À condition de ne jamais inviter personne."),
      ], "great", { affection: 8, trust: 10 }),
    ],
    intimacySetting: { opening: [
      "Iriana arrête la manivelle d’une pression du pouce. Elle vous propose de garder la salle quelques minutes de plus. Vous lui demandez si elle veut qu’on rallume les lampes. Elle vous entraîne vers celle qui brûle encore, près des rideaux.",
      "Elle pose sa main dans la vôtre, comme au premier pas. Cette fois, personne ne compte. Vous l’embrassez après qu’elle vous a attiré à elle.",
    ], closing: ["Elle ramasse son diadème et le tient à la main. Avant d’ouvrir, elle vous montre le coffret : il reste à le rendre demain. Vous décidez de le rapporter ensemble."] },
  },
  // Valurn · refonte Acte I (valurn-dates.ts).
  ...VALURN_DATES,
  {
    id: "date-lineva-ramparts", character: "lineva", title: "Forthaven à elle", type: "Quais, ragoût et vieux fanal", description: "Suivre Lineva dans les endroits du port qu’elle choisit lorsqu’aucune ronde ne fixe le trajet.", location: "forthaven", spot: "forthaven-harbor", period: "soirée", unlockStage: 5, minAffection: 34, minTrust: 36, minDesire: 22, mood: "smirk",
    intro: [
      line("Narration", "Lineva vous attend au marché du quai dans un pantalon de toile, des bottes usées et un lourd manteau sans insigne. Elle tient deux bols de ragoût de poisson dont la vapeur lui brouille le visage."),
      line("Lineva", "Règle de la soirée : si quelqu’un m’appelle Commandante, nous ne l’entendons pas. S’il crie au feu, nous vérifions quand même. J’aime cette ville, pas au point de la laisser brûler pour une règle."),
      line("Narration", "Elle vous donne le bol le plus rempli et entraîne la marche entre les étals. Trois vendeuses la saluent par son prénom ; une quatrième lui réclame l’argent perdu aux dés la semaine précédente."),
      line("Lineva", "Dette contestée. Elle a lancé les dés avant la fin de la chanson."),
      line("La vendeuse", "Tu chantais faux pour distraire la table."),
      line("Lineva", "Technique navale reconnue."),
      line("Narration", "Plus loin, Lineva vous montre les marques de marée gravées dans les pilotis, un atelier où elle a appris à calfater une coque et la proue d’un bateau qu’elle a réparée à quinze ans."),
      line("Lineva", "Il a coulé deux mois plus tard. Pas ma partie. Je précise parce que Draven raconte très mal cette histoire."),
      line("Narration", "Votre promenade se termine devant le vieux fanal du bassin ouest. Sa roue d’orientation est bloquée ; Lineva pose déjà son bol vide et retrousse ses manches."),
      line("Lineva", "Cette saleté grince depuis mon enfance et j’ai envie de gagner. Vous mettez les mains avec moi ou vous fournissez des commentaires inutiles ?"),
    ],
    choices: [
      dateChoice("dlr-l", "Démonter la roue avec elle et repérer la dent faussée plutôt que forcer le mécanisme.", "lucidite", [line("Narration", "Vous retirez la plaque, alignez les pièces sur le manteau de Lineva et découvrez une dent de bronze tordue par le sel."), line("Lineva", "Voilà la coupable. Trente ans à faire croire que toute la tour était mal conçue."), line("{player}", "Vous semblez déçue. Vous vouliez frapper quelque chose."), line("Lineva", "Je peux encore frapper la dent."), line("Narration", "Elle la redresse sur une enclume de quai, vous la fait tenir pendant qu’elle ajuste l’axe, puis tourne la roue d’un seul mouvement fluide."), line("Lineva", "Vous venez de réparer le bruit de mon enfance. J’ignore si je dois vous embrasser ou demander des dommages pour altération du patrimoine."), line("{player}", "Commencez par la solution la moins administrative."), line("Narration", "Elle choisit votre bouche, les doigts encore noirs de graisse.")], "great", { affection: 8, trust: 10, desire: 6 }),
      dateChoice("dlr-a", "Parier une bouteille que vous pouvez décoincer la roue avant la fin du prochain refrain de marins.", "audace", [line("Lineva", "Marché conclu. Si vous perdez, vous chantez le couplet du tonneau devant tout le quai."), line("Narration", "Le refrain commence au cabaret voisin. Vous poussez ensemble ; la roue résiste, puis cède brutalement et vous précipite contre Lineva."), line("Lineva", "Encore deux vers. Techniquement, vous avez gagné."), line("{player}", "Vous avez amorti ma victoire."), line("Lineva", "Je facture ce service une bouteille et un baiser."), line("Narration", "Vous payez d’abord la seconde dette. Les marins ajoutent aussitôt un couplet obscène que Lineva accompagne en frappant le rythme du talon."), line("Lineva", "Ne prenez pas cet air. La culture de Forthaven est un désastre collectif, pas ma responsabilité personnelle."), line("Narration", "Elle ne s’écarte pas lorsque le refrain recommence.")], "great", { affection: 11, trust: 5, desire: 8 }),
      dateChoice("dlr-s", "Laisser la roue tranquille et rejoindre la partie de dés que la vendeuse vient d’ouvrir sur une caisse.", "sangFroid", [line("{player}", "Le fanal grinçait avant nous. La table de dés, elle, réclame une revanche."), line("Lineva", "Enfin une décision stratégique digne de ce nom."), line("Narration", "Vous jouez sur une caisse renversée avec deux dockeuses, un pêcheur et la vendeuse. Lineva triche une fois, se fait prendre immédiatement et accuse le poisson du ragoût d’avoir compromis son jugement."), line("La vendeuse", "Même excuse que ta mère."), line("Narration", "Lineva secoue la tête, sourit et relance sans quitter la partie."), line("Lineva", "Elle cachait mieux les dés. Moi, je mise mieux."), line("Narration", "Elle pose la clé du fanal, gagne votre dernière pièce, puis vous la rend contre un baiser derrière sa main comme deux adolescent·es trop visibles."), line("Lineva", "Le fanal attendra demain. La revanche aussi, si vous avez le courage de revenir avec de vraies mises.")], "great", { affection: 9, trust: 8, desire: 6 }),
    ],
    intimacySetting: {
      replaceProfile: true,
      opening: ["Après le dernier jeu, Lineva vous conduit dans la chambre du vieux fanal, au-dessus du bassin ouest. Son bol, la clé gagnée aux dés et le manteau taché de graisse restent sur l’établi du rez-de-chaussée ; elle monte en chemise retroussée, pantalon de toile et bottes.", "Elle ferme la trappe, pose son couteau et les clés du port sur une étagère, puis vient reprendre le baiser interrompu sous les rires du quai. La roue réparée tourne derrière elle avec un petit grondement régulier."],
      closing: ["Le vieux fanal poursuit sa rotation au-dessus du bassin. Lineva reste étendue contre vous sur les couvertures de veille, trace du doigt une marque de graisse sur votre hanche et décide que la réparation pourra attendre avant d’être officiellement déclarée."],
    },
  },
  {
    id: "date-lineva-quarters", character: "lineva", title: "Une soirée qui ne sert à rien", type: "Repas, cartes et danse de quai", description: "Partager dans les quartiers de Lineva un repas du port, une partie de cartes et la musique qu’elle garde pour elle.", location: "forthaven", spot: "forthaven-quarters", period: "soirée", unlockStage: 5, minAffection: 36, minTrust: 34, minDesire: 22, mood: "smirk",
    intro: [
      line("Narration", "Lineva ouvre la porte de ses quartiers avec une bouteille sous un bras et un paquet encore chaud de la taverne du quai sous l’autre."),
      line("Lineva", "J’ai acheté le repas à des professionnels. Cela protège la soirée et probablement le bâtiment."),
      line("Narration", "Sur la table, deux portions de poisson épicé, du pain noir et une bouteille de vin tiennent compagnie à un paquet de cartes fermé."),
      line("{player}", "Quel était le plan ?"),
      line("Lineva", "Manger. Boire. Vous battre aux cartes. Danser si le vin détruit suffisamment notre jugement."),
      line("Narration", "Elle ouvre le paquet, vous laisse le morceau de pain le moins brûlé par le four de la taverne et remplit les deux verres."),
      line("Lineva", "Vous pouvez encore fuir avant la première donne. Après, votre dignité reste en garantie."),
      line("Narration", "Un vieux phonographe de marine attend près de la fenêtre avec trois cylindres : une chanson de rame, une danse de quai et un enregistrement où Draven, plus jeune, essaie manifestement de chanter."),
      line("Lineva", "Le troisième est une arme. On ne l’utilise qu’en cas de défaite majeure."),
      line("Narration", "Elle pose les cartes, vous regarde et ajoute avec beaucoup moins d’assurance :"),
      line("Lineva", "Le programme peut rater. Vous restez quand même assez longtemps pour savoir où ?"),
    ],
    choices: [
      dateChoice("dlq-a", "Choisir un cylindre au hasard et porter un toast à la première conséquence.", "audace", [line("Narration", "Vous fermez les yeux et prenez le cylindre que Lineva gardait derrière les deux autres."), line("Lineva", "Vous venez de sortir l’arme. Je décline toute responsabilité diplomatique."), line("Narration", "La voix plus jeune de Draven attaque une chanson de rame et perd la mesure dès le second vers."), line("{player}", "À son courage."), line("Lineva", "À notre silence absolu sur ce qui va suivre."), line("Narration", "Vous trinquez. Lineva tente de couvrir le refrain, chante volontairement plus faux encore, puis s’interrompt contre votre rire."), line("Lineva", "Vous trouvez cela séduisant ? Votre jugement est déjà détruit."), line("Narration", "Elle vérifie ce diagnostic en vous embrassant, un doigt encore posé sur le phonographe.")], "great", { affection: 10, trust: 6, desire: 8 }),
      dateChoice("dlq-l", "Ouvrir les cartes et miser des anecdotes ordinaires plutôt que de l’argent.", "lucidite", [line("Lineva", "Dangereux. J’ai davantage d’argent que d’anecdotes convenables."), line("Narration", "La première manche vous coûte l’histoire d’une chute ridicule. La seconde oblige Lineva à raconter le jour où sa mère a fait peindre des yeux sur la proue de Draven pendant son sommeil."), line("{player}", "Il les a gardés ?"), line("Lineva", "Trois ans. Il prétendait que c’était pour la visibilité dans le brouillard."), line("Narration", "Lineva perd la troisième manche et doit révéler son cylindre préféré. Elle choisit la danse de quai, pas l’enregistrement compromettant."), line("Lineva", "Je conserve une réserve stratégique pour notre prochaine partie."), line("{player}", "Vous supposez déjà une revanche."), line("Lineva", "Je viens de vous laisser gagner chez moi. Évidemment qu’il y aura une revanche."), line("Narration", "Son pied vient emprisonner le vôtre sous la table, sans rapport avec les cartes.")], "great", { affection: 8, trust: 10, desire: 6 }),
      dateChoice("dlq-s", "Lancer la danse de quai et apprendre ses pas avant que le repas refroidisse davantage.", "sangFroid", [line("Narration", "Le cylindre craque, puis un violon rapide remplit la pièce. Lineva repousse la table d’une hanche et vous montre le premier pas."), line("Lineva", "Le talon ici, la main là. Si vous comptez à voix haute, je vous mets dehors."), line("{player}", "Vous comptez dans votre tête."), line("Lineva", "C’est mon logement. J’y ai des privilèges."), line("Narration", "La danse est faite pour un quai bondé : peu d’espace, beaucoup d’épaules, un tour brusque qui vous ramène poitrine contre poitrine. Vous ratez le second et Lineva vous rattrape par la taille."), line("Lineva", "La tradition exige maintenant que je me moque."), line("{player}", "La tradition peut attendre."), line("Narration", "Vous reprenez le pas plus lentement. Au troisième tour, elle cesse de compter et laisse la musique décider du temps du baiser."), line("Lineva", "Le repas refroidit. La soirée, moins.")], "great", { affection: 9, trust: 8, desire: 7 }),
    ],
    intimacySetting: {
      replaceProfile: true,
      opening: ["Le cylindre achève sa dernière mesure pendant que Lineva verrouille la porte. La table reste repoussée, les cartes ouvertes et les assiettes oubliées ; ses bottes sont déjà près du phonographe, son ceinturon sur le dossier d’une chaise et les manches de sa chemise roulées au-dessus des coudes.", "Elle revient pieds nus, prend votre main et la pose contre sa taille sans discours. Le premier baiser est encore joueur ; le suivant dure jusqu’à faire tomber l’as resté dans sa manche."],
      closing: ["La chanson de rame tourne à très faible volume tandis que Lineva demeure près de vous dans les draps tombés au pied de la table. Elle récupère une carte collée à votre épaule, constate qu’il s’agit d’un as et l’accuse d’avoir triché à votre place."],
    },
  },
  {
    id: "date-saidin-observatory", character: "saidin", title: "L’étoile qu’il n’avait pas regardée", type: "Nuit imprévisible", description: "Choisir avec Saidin une direction du ciel qu’il s’interdit d’avoir consultée.", location: "miraldas", spot: "miraldas-observatory", period: "soirée", unlockStage: 5, minAffection: 26, minTrust: 28, mood: "mysterious",
    intro: [line("Narration", "Saidin a couvert la moitié des lentilles de l’observatoire et tourné les horloges contre le mur."), line("Saidin", "J’ai vu cent versions de cette nuit. J’ai ensuite choisi l’angle mort commun à toutes : ce petit morceau de ciel derrière la coupole."), line("Narration", "Il vous laisse actionner le mécanisme. Une étoile rouge apparaît, inconnue non parce qu’elle est nouvelle, mais parce qu’il avait décidé de ne pas la prévoir."), line("Saidin", "Que faisons-nous d’une découverte dont je ne connais pas encore la conséquence ?")],
    choices: [
      dateChoice("dso-a", "Lui donner immédiatement un nom absurde et porter un toast à l’erreur.", "audace", [line("Saidin", "« L’Étoile de la Chaussette Perdue » survivra donc dans au moins un catalogue. Le futur est enfin puni."), line("Narration", "Son rire devient un baiser spontané qu’aucune vision ne lui avait permis de répéter.")], "great", { affection: 10, trust: 5, desire: 5 }),
      dateChoice("dso-s", "Observer sans nommer, mesurer ni décider ce que l’étoile signifie.", "sangFroid", [line("Saidin", "Nous la laissons exister avant de l’utiliser. J’aimerais que davantage de personnes m’aient offert cette patience."), line("Narration", "Il pose sa tête contre la vôtre et regarde longtemps sans chercher le lendemain.")], "great", { affection: 7, trust: 10, desire: 3 }),
      dateChoice("dso-l", "Lui demander ce qu’il espère ressentir plutôt que ce qui va arriver.", "lucidite", [line("Saidin", "De la surprise. Puis l’envie de la partager avec vous. La première est déjà là."), line("Narration", "La réponse l’ancre, quoique son regard tente encore parfois de suivre les futurs possibles.")], "good", { affection: 7, trust: 8, desire: 3 }),
    ],
    intimacySetting: { opening: ["Saidin ferme entièrement l’observatoire aux visions mais laisse le toit ouvert sur l’étoile inconnue. Privées d’avenir, ses mains hésitent une seconde avant que la curiosité ne l’emporte.", "Les coussins de la coupole deviennent votre lit. Le ciel poursuit sa course sans ralentir, accélérer ni répéter le moindre mouvement pour vous faciliter la nuit."], closing: ["À l’aube, l’étoile disparaît derrière le dôme. Saidin refuse de calculer quand elle reviendra : il préfère vous demander, au présent, si vous accepterez une autre nuit."] },
  },
  {
    id: "date-saidin-workshop", character: "saidin", title: "La machine aux futurs inutiles", type: "Expérience tzekarii", description: "Construire à Tzekarun une machine qui prédit seulement des détails sans importance.", location: "tzekarun", spot: "tzekarun-workshop", period: "apres-midi", unlockStage: 5, minAffection: 28, minTrust: 28, mood: "thinking",
    intro: [line("Narration", "L’atelier vous a confié des engrenages déclassés. Saidin propose une machine capable de prédire le prochain éternuement, la chute d’une vis ou le goût d’une poire."), line("Saidin", "Une prophétie qui ne peut sauver ni condamner personne. J’ignore si c’est une plaisanterie ou un idéal politique."), line("Narration", "Le mécanisme grésille et imprime : « Dans neuf minutes, deux personnes oublieront pourquoi elles voulaient terminer cette machine. »"), line("Saidin", "Nous pourrions vérifier la prédiction. Ou la saboter ensemble.")],
    choices: [
      dateChoice("dsw-r", "Dérégler la Résonance pour que le résultat demeure réellement imprévisible.", "resonance", [line("Saidin", "Vous venez de fabriquer un angle mort volontaire. Il est petit, bruyant et merveilleusement nôtre."), line("Narration", "La machine imprime une ligne vide. Saidin vous embrasse comme s’il venait de recevoir la plus belle réponse.")], "great", { affection: 9, trust: 9, desire: 4, confluence: 2 }),
      dateChoice("dsw-a", "Abandonner l’atelier exactement neuf minutes plus tard pour aller boire.", "audace", [line("Saidin", "Nous accomplissons donc la prophétie par pure insolence. J’approuve cette causalité."), line("Narration", "Vous partez en riant, couverts de graisse, et transformez la sortie en rendez-vous improvisé.")], "great", { affection: 10, trust: 5, desire: 4 }),
      dateChoice("dsw-l", "Chercher pourquoi il désire parfois des futurs sans responsabilité.", "lucidite", [line("Saidin", "Parce qu’un éternuement ne me demandera jamais pourquoi je ne l’ai pas empêché. Merci de comprendre sans glorifier ma fatigue."), line("Narration", "La confidence rapproche vos mains, mais Saidin conserve le besoin de terminer proprement l’expérience.")], "good", { affection: 6, trust: 9, desire: 2 }),
    ],
    intimacySetting: { opening: ["Vous fermez l’atelier et laissez la machine imprimer ses prophéties inutiles derrière un paravent. Saidin refuse de lire les bandelettes qui tombent au sol.", "Sur la grande table débarrassée de ses outils, chaque geste arrive sans répétition possible. Le métal encore tiède sous vos corps contraste avec la lenteur attentive par laquelle vous vous découvrez."], closing: ["La machine a prédit douze vis perdues, deux éternuements et « une excellente décision impossible à reproduire ». Saidin déchire la dernière bandelette sans la lire jusqu’au bout."] },
  },
  {
    id: "date-bellirith-music", character: "bellirith", title: "Le salon des mauvaises intentions", type: "Joute de salon", description: "Bellirith a invité la moitié de la cour dans le salon de musique du palais. Les règles : chacun à son tour fait désirer quelque chose à la salle. Elle n’a jamais perdu.", location: "algratal", spot: "algratal-music-room", period: "soirée", unlockStage: 5, minAffection: 3, minTrust: 1, mood: "teasing",
    intro: [
      line("Narration", "Le salon de musique d’Al’Gratal n’a jamais été aussi plein à une heure aussi indécente. Des courtisans en habit de soirée, deux magistrats qui font semblant d’être là par hasard, une poétesse ivre et, au centre, perchée sur le couvercle du piano comme sur un trône, Bellirith."),
      line("Bellirith", "Mesdames, messieurs, et toi. Le jeu est simple. Chacun son tour, on fait désirer quelque chose à la salle. Une chanson, un scandale, un dessert, un baiser. La salle vote en applaudissant.", "teasing"),
      line("Bellirith", "Je joue la première, parce que c’est ma soirée, et je joue contre toi, parce que c’est la seule raison pour laquelle j’ai organisé cette soirée.", "seductive"),
      line("Narration", "Elle claque des doigts. Un serviteur apporte un plateau de fraises qui n’ont rien de spécial. Elle en prend une, la regarde, la porte à ses lèvres sans la mordre, et toute la salle, d’un seul mouvement, a faim. Une marquise se met à pleurer de convoitise. Les applaudissements sont immédiats."),
      line("Bellirith", "Une fraise. Une seule. Sans même l’aura. Enfin, presque sans. À toi.", "smirk"),
    ],
    choices: [
      dateChoice("dbm-a", "Lui rendre la pareille : faire désirer à la salle… qu’elle perde", "audace", [
        line("{player}", "Mesdames, messieurs. Combien d’entre vous ont déjà vu Bellirith perdre ?"),
        line("Narration", "Silence. Puis un murmure. Personne. Jamais. Vous laissez le murmure grandir, se changer en envie, en curiosité gourmande, en espoir indécent."),
        line("{player}", "Moi non plus. Mais je crois que vous en avez très envie."),
        line("Narration", "La salle explose. On applaudit, on tape du pied, la poétesse hurle quelque chose sur la chute des empires. Bellirith, sur son piano, ne bouge pas. Elle vous regarde comme on regarde un adversaire qui vient de jouer une carte qu’on n’avait pas vue."),
        line("Bellirith", "Tu viens de faire désirer ma défaite à mes propres invités. Dans mon propre jeu. Je suis furieuse. Je n’ai jamais été aussi contente de ma vie.", "seductive"),
      ], "great", { affection: 6, trust: 3, desire: 7, flags: ["bellirith-salon:audace"] }),
      dateChoice("dbm-l", "Oublier la salle et lui demander ce qu’elle désire, elle, ce soir", "lucidite", [
        line("{player}", "Je passe mon tour. Mais j’ai une question pour l’hôtesse : toi, qu’est-ce que tu désires ce soir ?"),
        line("Narration", "Les rires s’éteignent, un par un. Personne ne pose de question à Bellirith. On lui répond, on lui cède, on lui résiste ; on ne lui demande pas."),
        line("Bellirith", "Moi ? Mais je désire tout, mon cœur. C’est mon métier.", "smirk"),
        line("{player}", "Tu me tends une enseigne en guise de réponse."),
        line("Narration", "Bellirith descend du piano. Elle s’approche de vous à travers la foule qui s’écarte, et elle vous dit, très bas, pour vous seul·e : « Que tu restes après les autres. » Puis elle se retourne vers la salle, et sa voix redevient une voix de scène."),
        line("Bellirith", "Le jeu est terminé ! Tout le monde dehors ! J’ai gagné, évidemment.", "teasing"),
      ], "great", { affection: 5, trust: 5, desire: 4, flags: ["bellirith-salon:lucidite"] }),
      dateChoice("dbm-s", "Jouer franchement : faire désirer une chanson triste à une salle venue s’amuser", "resonance", [
        line("Narration", "Vous vous asseyez au piano, à côté d’elle, et jouez la seule chanson que vous connaissez vraiment, une mélodie simple, un peu triste, dont vous ne sauriez même pas dire où vous l’avez apprise."),
        line("Narration", "La salle, d’abord, ne comprend pas. Puis quelqu’un se tait. Puis un autre. À la fin, il n’y a plus de rires ; seulement une envie étrange et collective de rentrer chez soi et de tenir quelqu’un contre soi."),
        line("Bellirith", "Tu viens de faire désirer de la tendresse à une salle de courtisans. C’est obscène. C’est la chose la plus obscène que j’aie vue dans ce palais.", "thoughtful"),
        line("Narration", "Les applaudissements sont maigres. Elle ne vous donne pas la victoire. Mais elle reste assise à côté de vous sur le banc du piano bien après que la salle s’est vidée."),
      ], "good", { affection: 6, trust: 4, desire: 1, flags: ["bellirith-salon:resonance"] }),
    ],
    intimacySetting: { replaceProfile: true, opening: ["Le salon s’est vidé. Il ne reste que des fraises écrasées, des coupes à moitié pleines, et Bellirith, debout près de la porte qu’elle vient de verrouiller."], closing: ["Quand vous quittez le salon de musique, il fait jour. Un serviteur balaye les restes de la fête sans lever les yeux, avec la discrétion de quelqu’un qui a déjà servi Bellirith."] },
  },
  {
    id: "date-bellirith-market", character: "bellirith", title: "Le prix d’une envie", type: "Pari au marché", description: "Bellirith parie qu’elle peut obtenir de n’importe quel marchand l’objet qu’il refuse de vendre, rien qu’en nommant ce qu’il désire. Vous choisissez les cibles.", location: "algratal", spot: "algratal-market", period: "matin", unlockStage: 5, minAffection: 3, minTrust: 1, mood: "smirk",
    intro: [
      line("Narration", "Le Grand Marché d’Al’Gratal s’éveille à peine. Bellirith porte une robe de jour d’un rose parfaitement inapproprié pour l’heure, et un panier vide qu’elle balance au bout de son bras comme une provocation."),
      line("Bellirith", "Un pari. Tu choisis un marchand. Je nomme ce qu’il désire vraiment, et il me donne l’objet qu’il refuse de vendre. Pas d’aura. Juste la phrase.", "teasing"),
      line("Narration", "Vous désignez un vieil horloger qui garde sous verre une montre qu’il refuse de céder depuis trente ans. Bellirith s’approche, se penche, et lui murmure quelque chose. Le vieil homme pâlit, puis rougit, puis ouvre la vitrine et lui tend la montre, les mains tremblantes."),
      line("Bellirith", "Il voulait qu’on lui dise que sa femme ne lui en veut plus. Elle est morte il y a trente ans. La montre était à elle. Je lui ai dit la phrase. Elle était vraie, d’ailleurs : les morts ont autre chose à faire que de nous en vouloir.", "thoughtful"),
      line("Narration", "Elle pose la montre dans son panier, sans triomphe particulier. Puis elle se retourne vers vous."),
      line("Bellirith", "À ton tour d’être ma cible. Je vais nommer ce que tu désires vraiment. Et tu vas me donner ce que tu refuses de me vendre.", "seductive"),
    ],
    choices: [
      dateChoice("dbk-l", "La laisser deviner, et lui prouver qu’elle se trompe", "lucidite", [
        line("Bellirith", "Toi, tu désires… qu’on te dise qui tu étais avant d’arriver ici.", "seductive"),
        line("{player}", "Non."),
        line("Narration", "Elle hausse un sourcil. Elle réessaie, plus bas : « Tu désires qu’on te choisisse. » Vous secouez la tête. « Tu désires gagner. » Encore non."),
        line("{player}", "Tu cherches ce que je désire. Moi, je regarde ce que tu évites de me demander. C’est beaucoup plus intéressant."),
        line("Narration", "Bellirith se tait. Autour de vous, le marché continue de crier ses prix. Elle repose lentement la montre dans la vitrine du vieil horloger, sans un mot, et lui laisse une pièce pour le dérangement."),
        line("Bellirith", "Pari perdu. Je ne perds jamais de paris. Je vais devoir te garder près de moi jusqu’à comprendre comment tu as fait.", "thoughtful"),
      ], "great", { affection: 5, trust: 6, desire: 8, flags: ["bellirith-marche:lucidite"] }),
      dateChoice("dbk-a", "Lui retourner le pari : nommer ce qu’elle désire, elle", "audace", [
        line("{player}", "Inversons. Je nomme ce que tu désires. Si j’ai raison, c’est toi qui me donnes ce que tu refuses de vendre."),
        line("Bellirith", "Personne n’a jamais… Vas-y. Je t’en prie. Je meurs d’envie de te voir échouer.", "smirk"),
        line("{player}", "Tu désires qu’on te résiste. Pas toujours. Juste assez pour que tu doives t’y reprendre à deux fois."),
        line("Narration", "Bellirith éclate de rire, un rire trop fort, trop vite, qui fait se retourner trois marchandes de soie. Puis elle vous tend la montre de l’horloger."),
        line("Bellirith", "Tiens. Je refusais de te la donner. Je ne sais pas pourquoi. Maintenant, je sais : je voulais que tu la gagnes.", "seductive"),
      ], "great", { affection: 7, trust: 3, desire: 6, flags: ["bellirith-marche:audace"] }),
      dateChoice("dbk-s", "Refuser d’être une cible et lui offrir une brioche à la place", "sangFroid", [
        line("{player}", "Je ne joue pas. Mais je t’offre une brioche."),
        line("Bellirith", "Une brioche.", "cold"),
        line("{player}", "Sans enjeu. Sans pari. Une brioche."),
        line("Narration", "Elle la prend comme on prend un objet étranger, soupçonneux, peut-être piégé. Elle la mange en marchant à côté de vous, et pendant toute une allée du marché, elle ne dit rien d’intelligent, ce qui chez elle relève du prodige."),
        line("Bellirith", "C’est la chose la plus ennuyeuse qu’on m’ait faite depuis des années. Recommence demain.", "smirk"),
      ], "good", { affection: 6, trust: 5, desire: 3, flags: ["bellirith-marche:brioche"] }),
    ],
    intimacySetting: { replaceProfile: true, opening: ["Une auberge derrière le marché, une chambre louée pour une heure par une femme en robe rose qui a payé avec une montre ancienne."], closing: ["Vous rendez la montre à l’horloger en repartant. Il vous regarde passer avec Bellirith et sourit, comme quelqu’un qui sait exactement ce qu’on désire."] },
  },
  {
    id: "date-bellirith-final", character: "bellirith", title: "Coup pour coup", type: "Duel au salon nocturne", description: "La fin de l’Acte approche. Pour la première fois, c’est vous qui proposez la soirée, et vous qui choisirez le moment.", location: "akuhn", spot: "akuhn-music-room", period: "soirée", unlockStage: 5, minAffection: 5, minTrust: 2, mood: "seductive",
    intro: [
      line("Narration", "Cette fois, c’est vous qui avez envoyé le billet. Trois mots, sans formule : « Ce soir. Salon nocturne. » Vous avez attendu toute la journée une réponse moqueuse. Il n’y en a pas eu."),
      line("Narration", "Quand vous entrez dans le salon nocturne d’Akuhn’Nabad, elle est déjà là, assise au piano noir, entre les bougies et les feux verts. Elle ne joue pas. Elle a posé sur le couvercle un jeu de cartes, deux verres, et rien d’autre."),
      line("Bellirith", "Tu m’invites. Toi. Personne ne m’invite. On me subit, on me fuit, on me suit. On ne m’invite pas.", "thoughtful"),
      line("{player}", "Je t’invite à jouer."),
      line("Bellirith", "À quoi ?", "smirk"),
      line("{player}", "À voir qui de nous deux fera perdre ses moyens à l’autre en premier."),
      line("Narration", "Elle vous regarde longtemps. Puis elle sourit, lentement, d’un sourire que vous ne lui connaissez pas : pas un sourire de séductrice, un sourire d’adversaire."),
      line("Bellirith", "Assieds-toi. Je distribue. Et je triche, évidemment.", "seductive"),
    ],
    choices: [
      dateChoice("dbf-cards", "Jouer aux cartes, et la laisser tricher pour mieux la piéger", "lucidite", [
        line("Narration", "Elle triche dès la première main, avec une élégance remarquable. Vous la laissez faire. Deuxième main, troisième. Elle gagne tout. À la quatrième, vous posez votre jeu : la carte qu’elle a cachée dans sa manche est dans la vôtre."),
        line("Bellirith", "Quand… ?", "angry"),
        line("{player}", "À la deuxième main. Pendant que tu regardais si je regardais tes mains."),
        line("Narration", "Elle reste bouche bée, puis elle rit, la tête renversée, un rire qui fait trembler les flammes vertes."),
        line("Bellirith", "Tu m’as laissée gagner trois mains pour me voler la quatrième. C’est exactement ce que j’aurais fait. Exactement.", "seductive"),
      ], "great", { affection: 6, trust: 4, desire: 7 }),
      dateChoice("dbf-piano", "Lui disputer le piano : une valse à quatre mains, chacun voulant imposer son tempo", "audace", [
        line("Narration", "Vous vous asseyez à côté d’elle sur le banc et posez les mains sur les touches graves. Elle prend les aiguës. La valse commence, et la bataille aussi : elle accélère, vous ralentissez ; elle ralentit, vous relancez."),
        line("Bellirith", "Tu vas casser ma valse.", "teasing"),
        line("{player}", "Tu vas casser mon tempo."),
        line("Narration", "Au bout de trois minutes, la valse est devenue autre chose : une musique qui n’existait pas, faite de deux volontés qui refusent de céder et finissent par s’accorder sans que l’une ait gagné. La dernière note tombe en même temps sous vos deux mains."),
        line("Bellirith", "Égalité. Je déteste les égalités. Rejoue.", "smirk"),
      ], "great", { affection: 7, trust: 3, desire: 6 }),
      dateChoice("dbf-words", "Une joute de répliques : le premier qui rougit a perdu", "resonance", [
        line("Bellirith", "Je commence. Je connais l’endroit exact où ta respiration se coince.", "seductive"),
        line("{player}", "Je connais le mot que tu n’arrives jamais à dire en entier."),
        line("Bellirith", "Lequel ?", "smirk"),
        line("{player}", "« Reste. » Tu t’arrêtes toujours à la première syllabe, et tu enchaînes sur une insolence pour que personne ne remarque."),
        line("Narration", "Elle ouvre la bouche, la referme. Sous la lumière verte, il est difficile d’en être sûr. Mais elle a rougi."),
        line("Bellirith", "Point pour toi. Un seul. Ne t’habitue pas, je vais tout reprendre.", "thoughtful"),
      ], "great", { affection: 6, trust: 5, desire: 7 }),
    ],
    intimacySetting: { replaceProfile: true, opening: ["Le salon nocturne, le piano noir, les feux verts. La partie est finie ; la suivante attend votre mot."], closing: ["Akuhn’Nabad s’éveille sous un ciel encore sombre. Quelque chose a changé de forme entre vous deux, et ni l’un ni l’autre n’a l’intention de l’avouer le premier."] },
  },
  {
    id: "date-amanea-piano", character: "amanea", title: "Une chanson sans héritage", type: "Duo au piano", description: "Composer avec Amanea une musique qui n’appartient ni aux Farae, ni à l’Empire, ni aux Obscurcis.", location: "akuhn", spot: "akuhn-music-room", period: "soirée", unlockStage: 5, minAffection: 28, minTrust: 32, mood: "thinking",
    intro: [
      line("Narration", "Amanea a suspendu les audiences et confié la cour à Allenna pour la soirée. Dans le salon nocturne, le piano noir attend sous les flammes vertes."),
      line("Amanea", "Toutes les mélodies de ma famille ressemblent à des procès. Ce soir, nous allons en écrire une qui n’accuse, ne supplie et ne gouverne personne."),
      line("Narration", "Elle vous réserve la moitié du clavier. Ses doigts assurés ralentissent lorsqu’une mélodie rappelle Tia, puis retrouvent leur autorité sur un thème qui n’appartient qu’à elle."),
      line("Amanea", "Choisis la première note. Je refuse d’être la seule personne à décider de la direction — même dans quelque chose d’aussi dangereusement inutile."),
    ],
    choices: [
      dateChoice("dap-a", "Commencer par une dissonance et la défier d’en faire quelque chose de beau.", "audace", [line("Amanea", "Tu entres donc dans ma musique comme dans ma salle du trône : sans révérence correcte et avec une confiance excessive."), line("Narration", "Elle répond par un accord sombre, vous répliquez, et le duel se transforme en rire lorsqu’aucun de vous ne parvient à conclure."), line("Amanea", "Ne termine pas. J’aime que cette musique exige une prochaine soirée.")], "great", { affection: 10, trust: 6, desire: 5 }),
      dateChoice("dap-l", "Bâtir le thème autour des silences qu’elle choisit de laisser.", "lucidite", [line("Narration", "Vous ne remplissez pas les vides. Amanea comprend que vos notes ne cherchent pas à corriger ce qu’elle ne dit pas."), line("Amanea", "Tu laisses mes silences compter sans les traiter comme des secrets à arracher. Voilà une intimité que je ne connaissais pas."), line("Narration", "Sa main quitte le clavier pour venir, après une question du regard, se poser sur la vôtre.")], "great", { affection: 8, trust: 11, desire: 3 }),
      dateChoice("dap-r", "Accorder le piano à vos deux signatures sans les fusionner.", "resonance", [line("Narration", "Deux lignes lumineuses parcourent le bois : verte et sombre pour Amanea, claire et instable pour vous. Elles se répondent sans se confondre."), line("Amanea", "Proches sans devenir une seule chose. Conserve cet accord. Il vaut davantage que tous les pactes que ma famille a voulu transmettre."), line("Narration", "Le baiser qui suit est lent et précisément choisi.")], "great", { affection: 8, trust: 10, desire: 5, confluence: 3 }),
    ],
    intimacySetting: { opening: ["Amanea referme le piano et entraîne le dernier accord avec elle jusque dans l’alcôve du salon. D’un geste, elle abaisse les flammes vertes et renvoie au silence les enchantements de la cour.", "Sa franchise demeure celle d’une reine, mais sa bouche contre la vôtre ne donne aucun ordre ; elle exprime seulement l’impatience longtemps contenue derrière le morceau."], closing: ["Lorsque vous revenez au clavier, vos vêtements ne sont pas encore tous retrouvés. Vous ajoutez quatre mesures à votre morceau et laissez de nouveau la dernière en suspens."] },
  },
  {
    id: "date-amanea-terrace", character: "amanea", title: "La cité qu’elle prépare", type: "Souper sur la terrasse", description: "Regarder Akuhn’Nabad vivre pendant qu’Amanea apprend à laisser Allenna gouverner une soirée sans elle.", location: "akuhn", spot: "akuhn-terrace", period: "soirée", unlockStage: 5, minAffection: 34, minTrust: 36, mood: "smile",
    intro: [
      line("Narration", "Une table modeste a été dressée sur la terrasse. Amanea a choisi elle-même deux assiettes puis a interdit aux serviteurs de transformer le repas en audience."),
      line("Amanea", "En bas, Allenna organise la relève. Elle n’a pas demandé mon avis. Je découvre que cette absence de consultation peut ressembler à de la confiance plutôt qu’à une insulte."),
      line("Narration", "La cité bruisse sous le règne de la Reine Noire : marchés, gardes, enfants courant sous les lanternes vertes. Amanea observe le tout avec la fierté d’une souveraine qui prépare déjà la suivante."),
      line("Amanea", "Pose-moi une question qui ne concerne ni l’Empire, ni le pacte, ni mon royaume. J’aimerais vérifier si une reine possède encore des réponses ordinaires."),
    ],
    choices: [
      dateChoice("dat-l", "Lui demander quel endroit elle voudrait découvrir sans escorte ni objectif.", "lucidite", [line("Amanea", "La mer. Je l’ai vue depuis des cartes, des guerres et les souvenirs d’Allenna. Jamais depuis une plage où personne ne savait mon nom."), line("{player}", "Alors notre prochain voyage n’aura pas de mission."), line("Amanea", "Cette idée me terrifie suffisamment pour devenir séduisante.")], "great", { affection: 9, trust: 10, desire: 4 }),
      dateChoice("dat-a", "Lui demander quelle mauvaise habitude parfaitement banale elle souhaite adopter.", "audace", [line("Amanea", "Dormir tard. Manger trop de miel. Interrompre les conversations sérieuses pour t’embrasser."), line("Narration", "Elle met immédiatement la dernière proposition à l’épreuve et vous attire contre le parapet."), line("Amanea", "Je progresse vite lorsque le programme est bien conçu.")], "great", { affection: 11, trust: 6, desire: 7 }),
      dateChoice("dat-s", "Partager le repas en silence et laisser la ville fournir la conversation.", "sangFroid", [line("Narration", "Amanea mange lentement sans consulter les rapports qui s’accumulent derrière la porte."), line("Amanea", "Tu ne transformes pas mon silence en malaise ni mon repos en faiblesse. Je pourrais apprendre à aimer les soirées simples."), line("Narration", "Elle garde votre main sous la table pendant que les lanternes s’allument une à une.")], "great", { affection: 8, trust: 12, desire: 3 }),
    ],
    intimacySetting: { opening: ["Amanea vous conduit dans une chambre donnant sur la terrasse, loin de ses appartements officiels. Elle dépose sa couronne, laisse sa magie retomber avec les lourds pans de sa cape et soupire en comprenant que personne ne viendra la réclamer.", "La Reine Noire demeure près de la porte ; Amanea, elle, s’avance jusqu’à vous avec la franchise rare d’une femme qui n’a rien à gouverner pendant quelques heures."], closing: ["À l’aube, Akuhn’Nabad a été gouvernée une nuit entière par Allenna. Amanea reste près de vous, nue sous une cape simple, fière de son héritière et nullement pressée de transformer votre proximité en serment."] },
  },
  {
    id: "date-allenna-field", character: "allenna", title: "L’exercice qui n’évalue personne", type: "Jeu de rubans", description: "Disputer avec Allenna une série de manches rapides où la seule récompense est une revanche.", location: "akuhn", spot: "akuhn-war-room", period: "apres-midi", unlockStage: 5, minAffection: 34, minTrust: 34, minDesire: 22, mood: "smirk",
    intro: [
      line("Narration", "Allenna a vidé le terrain et remplacé les armes par des rubans noués aux poignets. Le premier qui saisit celui de l’autre gagne la manche."),
      line("Allenna", "Premier ruban pris : une victoire. Première plainte sur les règles : deux défaites."),
      line("Narration", "Elle adopte sa garde habituelle, le plaisir compétitif déjà visible dans son regard."),
      line("Allenna", "Vous pouvez commencer. Je préfère gagner sur une attaque honnête."),
    ],
    choices: [
      dateChoice("daf-s", "Attendre sa première feinte et retourner son propre mouvement.", "sangFroid", [line("Narration", "Vous cédez un pas, bloquez son poignet et prenez le ruban au moment où elle se croit déjà victorieuse."), line("Allenna", "Vous avez attendu uniquement pour devenir agaçant·e au meilleur moment."), line("Narration", "Elle conserve votre main dans la sienne après la fin de la manche."), line("Allenna", "Revanche. Immédiate.")], "great", { affection: 8, trust: 9, desire: 5 }),
      dateChoice("daf-a", "Feindre une chute, puis voler son ruban lorsqu’elle vient vous aider.", "audace", [line("Narration", "Allenna comprend la feinte une demi-seconde trop tard. Elle vous immobilise au sol, son visage à quelques centimètres du vôtre."), line("Allenna", "Déloyal."), line("{player}", "J’ai gagné."), line("Allenna", "Vous avez surtout choisi une position intéressante pour la revanche.")], "great", { affection: 10, trust: 6, desire: 7 }),
      dateChoice("daf-l", "Sacrifier votre ruban pour l’attirer dans une prise qu’elle n’a pas prévue.", "lucidite", [line("Narration", "Allenna saisit votre ruban et comprend trop tard que vous avez déjà refermé les doigts sur le sien."), line("Allenna", "Égalité."), line("{player}", "Double victoire."), line("Narration", "Elle conteste pendant trois manches et rit à la quatrième, sans jamais cesser d’essayer de gagner.")], "great", { affection: 8, trust: 8, desire: 5 }),
    ],
    intimacySetting: { opening: ["Allenna ferme la salle de guerre et déroule sur le sol les tapis d’exercice. Aucun soldat ne viendra interrompre la dernière manche.", "Les rubans froissés restent à vos poignets pendant que la rivalité change de terrain et que sa première assurance laisse apparaître une rougeur qu’elle refuse de commenter."], closing: ["Lorsque la salle rouvre, deux rubans froissés restent noués ensemble près de la carte. Allenna les range dans sa poche plutôt qu’avec le matériel d’entraînement."], replaceProfile: true },
  },
  {
    id: "date-allenna-terrace", character: "allenna", title: "Le chaudron à trois couleurs", type: "Cuisine de campagne", description: "Préparer avec Allenna un plat visuellement alarmant, parfaitement nourrissant et beaucoup trop bon pour son apparence.", location: "akuhn", spot: "akuhn-terrace", period: "soirée", unlockStage: 5, minAffection: 35, minTrust: 33, minDesire: 22, mood: "smirk",
    intro: [
      line("Narration", "Allenna pose sur le brasero un chaudron où trois couches refusent de partager la même couleur : vert sombre, orange vif et violet presque noir."),
      line("Allenna", "Chaque portion tient une marche entière, se conserve deux jours et n’a encore tué personne."),
      line("{player}", "Le dernier argument était nécessaire."),
      line("Allenna", "Oui. Je voulais une deuxième expertise."),
    ],
    choices: [
      dateChoice("datr-s", "Goûter sans demander la composition avant d’avoir rendu votre verdict.", "sangFroid", [line("Narration", "La première bouchée est épicée, fumée et franchement excellente."), line("{player}", "C’est bon."), line("Allenna", "Votre surprise manque de courtoisie."), line("Narration", "Elle vous ressert pourtant avec un sourire satisfait et rapproche son tabouret du vôtre.")], "great", { affection: 9, trust: 10, desire: 4 }),
      dateChoice("datr-a", "L’accuser d’avoir conçu le plat comme une arme psychologique.", "audace", [line("Allenna", "Une arme ne doit pas donner envie d’une seconde portion."), line("{player}", "Alors pourquoi cette couleur ?"), line("Allenna", "Pour éliminer les personnes qui jugent avant de goûter."), line("Narration", "Vous volez une bouchée dans sa cuillère. Allenna vous laisse faire, puis exige le même droit sur la vôtre.")], "great", { affection: 11, trust: 6, desire: 7 }),
      dateChoice("datr-l", "Identifier les trois ingrédients improbables et proposer une quatrième couleur.", "lucidite", [line("Narration", "Vous reconnaissez la racine noire, la courge épicée et l’herbe obscurcie. Allenna admet votre troisième réponse d’un signe de tête."), line("{player}", "On pourrait ajouter les baies rouges."), line("Allenna", "Le résultat deviendrait presque présentable. C’est suspect."), line("Narration", "Elle ajoute tout de même les baies et vous fait goûter directement au bout de la cuillère.")], "great", { affection: 8, trust: 9, desire: 5 }),
    ],
    intimacySetting: { opening: ["Allenna repousse le chaudron refroidi et vous conduit dans la petite réserve attenante à la terrasse, encore parfumée d’épices et chauffée par le brasero.", "Elle relève le menton lorsque vos vêtements rejoignent les tabliers, soutient votre regard une seconde de trop, rougit puis regarde ailleurs avec une irritation muette contre sa propre gêne."], closing: ["Plus tard, vous terminez la dernière portion assis·es sur le même tabouret. Allenna note seulement qu’une quatrième couleur exigerait une nouvelle soirée d’essai."], replaceProfile: true },
  },
  {
    id: "date-tia-ballroom", character: "tia", title: "Une danse sans ambassade", type: "Bal privé", description: "Occuper avec Tia une salle conçue pour représenter l’Empire, sans représenter personne.", location: "algratal", spot: "algratal-ballroom", period: "soirée", unlockStage: 5, minAffection: 27, minTrust: 32, mood: "troubled",
    intro: [
      line("Narration", "La Salle des Élus est vide. Tia a conservé une musicienne derrière un paravent et congédié tous les autres témoins."),
      line("Tia", "Chaque danse de cette salle possède normalement une fonction : alliance, rang, succession. Celle-ci n’en aura aucune que nous n’aurons pas choisie."),
      line("Narration", "Elle vous tend la main mais ne réduit pas la distance. La possibilité du refus demeure au centre du parquet."),
      line("Tia", "Je ne serai pas offensée par un non. Je serai peut-être contrariée. Vous avez le droit de me contrarier."),
    ],
    choices: [
      dateChoice("dtb-s", "Commencer à distance et laisser chaque mesure demander la suivante.", "sangFroid", [line("Narration", "Vos doigts se touchent à la première mesure, vos épaules à la quatrième. Tia attend toujours votre mouvement avant de refermer la distance."), line("Tia", "Une chorégraphie dont aucune étape ne devient acquise. Je comprends pourquoi elle reste vivante.")], "great", { affection: 8, trust: 11, desire: 4 }),
      dateChoice("dtb-a", "Transformer la valse en pas populaire appris sur la route.", "audace", [line("Tia", "Ce mouvement n’a aucune dignité."), line("Narration", "Elle l’exécute pourtant avec une précision parfaite, puis accepte de le rater volontairement lorsque vous l’entraînez."), line("Tia", "Toute mention de ceci sera traitée comme une déclaration de guerre privée.")], "great", { affection: 11, trust: 6, desire: 6 }),
      dateChoice("dtb-l", "Lui demander quel pas elle préfère avant de choisir le vôtre.", "lucidite", [line("Tia", "Celui où le partenaire recule sans être abandonné."), line("Narration", "Vous construisez la danse autour de cette distance, qui devient confiance plutôt que retrait.")], "great", { affection: 8, trust: 10, desire: 4 }),
    ],
    intimacySetting: { opening: ["Tia ouvre une porte latérale vers les appartements de réception et la referme elle-même, sans garde à l’intérieur. La musique demeure un battement étouffé derrière le mur.", "Elle conserve son autorité, mais aucun geste ne devient ordre : chaque rapprochement est formulé, attendu et choisi. Le contrôle qu’elle refuse d’imposer se transforme peu à peu en intensité."], closing: ["Vous regagnez le parquet avant le retour des gardes. Tia reprend sa couronne, puis laisse sa main dans la vôtre une mesure de plus que le protocole ne l’autoriserait."] },
  },
  {
    id: "date-tia-archives", character: "tia", title: "Le dossier sans conclusion", type: "Soirée aux archives", description: "Lire avec Tia des fragments de vies qui résistent à la version officielle et laisser un dossier inachevé.", location: "algratal", spot: "algratal-palace-council", period: "soirée", unlockStage: 5, minAffection: 34, minTrust: 37, mood: "thinking",
    intro: [
      line("Narration", "Tia a préparé deux dossiers : l’un porte le sceau impérial, l’autre seulement son prénom. Elle ouvre le second."),
      line("Tia", "Il contient des lettres familiales, des contradictions et des événements que les archives publiques rendent inutilement propres."),
      line("Narration", "Au lieu de vous demander une analyse, elle verse deux coupes et s’assied du même côté de la table."),
      line("Tia", "Nous n’achèverons pas ce dossier ce soir. Je souhaite vérifier si je peux laisser une histoire ouverte sans la traiter comme une menace."),
    ],
    choices: [
      dateChoice("dta-l", "Comparer deux versions incompatibles sans choisir immédiatement la vraie.", "lucidite", [line("Tia", "Une souveraine déteste les récits qui refusent le verdict."), line("{player}", "Et Tia ?"), line("Narration", "Elle ferme le document avant la réponse."), line("Tia", "Tia souhaite que vous restiez après la dernière page.")], "great", { affection: 9, trust: 11, desire: 4 }),
      dateChoice("dta-s", "Lire en silence et refermer le dossier lorsqu’elle en manifeste le besoin.", "sangFroid", [line("Narration", "Tia pose deux doigts sur la marge. Vous refermez sans lui demander pourquoi."), line("Tia", "Vous avez compris une limite avant qu’elle devienne défense. Approchez.")], "great", { affection: 8, trust: 12, desire: 4 }),
      dateChoice("dta-a", "Écrire sur une feuille séparée une conclusion volontairement provisoire.", "audace", [line("{player}", "Conclusion : l’Impératrice a tort de croire qu’une soirée inachevée est perdue."), line("Tia", "Argument insuffisamment étayé."), line("Narration", "Elle vous embrasse avant d’ajouter une note en marge."), line("Tia", "Nouvelle donnée. À réexaminer demain.")], "great", { affection: 11, trust: 7, desire: 7 }),
    ],
    intimacySetting: { opening: ["Tia verrouille le dossier et laisse la clef sur la table, geste de confiance qui n’exige aucune lecture supplémentaire. Les appartements privés sont à quelques pas.", "Elle ne devient ni docile ni soudainement accessible. Elle choisit pourtant de vous montrer chaque désir avant de le transformer en geste, et d’accueillir le vôtre sans en faire une concession impériale."], closing: ["Le dossier reste inachevé au matin. Tia ajoute seulement une feuille : « La suite nécessite deux présences et aucun secrétaire. » Votre prochaine soirée possède déjà une place."] },
  },
  {
    id: "date-draven-quays", character: "draven", title: "Le dernier verre avant la marée", type: "Soirée sur les quais", description: "Marcher avec Draven dans un port qui n’exige aucun rapport et découvrir l’homme derrière le commandement.", location: "forthaven", spot: "forthaven-harbor", period: "soirée", unlockStage: 5, minAffection: 26, minTrust: 28, mood: "gruff",
    intro: [
      line("Narration", "La relève a pris les remparts. Draven vous attend au bout du quai avec deux gobelets et une bouteille dont l’étiquette a manifestement perdu une bataille."),
      line("Draven", "C’est du rhum de marin. La marine prétend qu’il désinfecte, réchauffe et améliore les chants. Deux de ces affirmations sont des mensonges."),
      line("Narration", "Il vous tend un gobelet, puis retire de lui-même son manteau d’amiral. Sans les galons, sa carrure reste impressionnante ; son silence, beaucoup moins officiel."),
      line("Draven", "Nous avons deux heures avant la marée. Interdiction de parler stratégie pendant la première. Pour la seconde, nous improviserons comme des adultes irresponsables."),
    ],
    choices: [
      dateChoice("ddq-a", "Lui voler son gobelet et exiger la véritable histoire de sa pire chanson de bord.", "audace", [line("Draven", "Vol aggravé et atteinte à la dignité navale. J’ai fait pendre des gens pour moins que ça."), line("Narration", "Son sourire ruine entièrement la menace. L’histoire implique un gouverneur, trois tonneaux et Draven nu jusqu’aux bottes ; il jure que ce dernier détail est une calomnie.")], "great", { affection: 10, trust: 6, desire: 5 }),
      dateChoice("ddq-l", "Lui demander ce qu’il fait lorsqu’il n’a personne à protéger.", "lucidite", [line("Narration", "Draven regarde le port assez longtemps pour que la question cesse de sembler simple."), line("Draven", "J’apprends. Mal. Ce soir, par exemple, j’essaie de rester près de quelqu’un sans inventer un danger qui justifierait ma présence."), line("Narration", "Il rapproche son épaule de la vôtre, geste minuscule pour un homme habitué aux grandes manœuvres.")], "great", { affection: 8, trust: 10, desire: 4 }),
      dateChoice("ddq-s", "Admettre que son grade vous intimide encore et lui demander de ralentir.", "sangFroid", [line("Draven", "Alors le grade reste sur le manteau. Si je recommence à donner des ordres, vous avez permission de me jeter à l’eau."), line("Narration", "La tension s’allège. Il garde une distance rassurante, mais sa main reste ouverte entre vous sur le bois du quai.")], "good", { affection: 6, trust: 9, desire: 2 }),
    ],
    intimacySetting: { opening: ["La pluie arrive avant la marée. Draven vous entraîne dans une ancienne capitainerie désaffectée, pousse une table contre la porte et allume une lampe qui donne aux cartes murales une couleur d’ambre.", "Il pose le manteau, les armes et enfin son gobelet. Lorsqu’il s’approche, sa question est brève et parfaitement claire ; votre réponse l’est tout autant."], closing: ["La pluie s’achève avant vous. Draven remet ses galons dans le mauvais ordre, vous accuse d’avoir saboté l’uniforme et renonce à les corriger lorsqu’il comprend que votre sourire lui plaît davantage."] },
  },
  {
    id: "date-draven-watch", character: "draven", title: "Une nuit sans relève", type: "Veillée hors service", description: "Confier Forthaven à sa garde et offrir à Draven une nuit où rester n’est ni un ordre ni un sacrifice.", location: "forthaven", spot: "forthaven-quarters", period: "soirée", unlockStage: 5, minAffection: 34, minTrust: 34, mood: "approving",
    intro: [
      line("Narration", "Draven a fait préparer un repas dans une chambre d’officier donnant sur la mer. La porte reste ouverte jusqu’à ce qu’un messager confirme que Lineva commande la relève."),
      line("Draven", "La ville tient sans moi. J’éprouve une fierté immense et une envie très raisonnable d’aller vérifier quand même."),
      line("Narration", "Il ferme la porte avant que l’envie ne gagne, puis découvre sur la table une assiette trop délicate pour ses mains de marin."),
      line("Draven", "On m’a servi une fleur comestible. Si vous riez, je la mange avec une bravoure tactique et nous n’en parlons plus jamais."),
    ],
    choices: [
      dateChoice("ddw-a", "Manger la fleur avant lui et porter un toast à l’insubordination culinaire.", "audace", [line("Draven", "Enfin un commandement digne de confiance."), line("Narration", "Il trinque, goûte la seconde fleur et grimace avec une dignité si offensée que votre rire gagne le sien. Plus tard, il vous embrasse encore en souriant.")], "great", { affection: 10, trust: 6, desire: 7 }),
      dateChoice("ddw-l", "Lui dire que vous ne cherchez ni un héros ni un père de substitution.", "lucidite", [line("Narration", "Draven cesse de couper son pain. La franchise le heurte, puis lui rend visiblement de l’air."), line("Draven", "Bien. Parce que je vous regarde depuis des semaines d’une façon qu’aucun père digne de ce nom ne devrait employer."), line("Narration", "La rudesse de l’aveu n’en masque pas la prudence : il attend que vous réduisiez vous-même la distance.")], "great", { affection: 9, trust: 10, desire: 6 }),
      dateChoice("ddw-s", "Lui proposer de laisser la nuit ouverte, sans décider maintenant de sa conclusion.", "sangFroid", [line("Draven", "Une position défensive avec possibilité d’avancée consentie. Je comprends ce langage."), line("Narration", "Vous mangez lentement. La soirée demeure tendre ; lorsque sa main trouve la vôtre, elle n’en exige pas davantage.")], "good", { affection: 7, trust: 10, desire: 3 }),
    ],
    intimacySetting: { opening: ["Après le repas, aucun rapport n’arrive. Draven reste d’abord debout devant la fenêtre, puis se retourne et vous avoue d’une voix rauque qu’il a oublié comment demander quelque chose uniquement pour lui.", "Vous lui répondez sans détour. Il vient à vous avec la force d’un homme qui sait se retenir et le soulagement d’un homme auquel on ne demande plus de le faire seul."], closing: ["Au matin, Lineva fait glisser sous la porte un billet : « La ville a survécu. Essaie encore demain. » Draven jure, rit, puis replie le mot avec un soin qu’il ne cherche pas à cacher."] },
  },
];
