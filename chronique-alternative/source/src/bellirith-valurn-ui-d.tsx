import { useMemo, useRef, useState, type CSSProperties } from "react";
import type { DialogueLine } from "./game-data";
import type { IntimacyMode, PlayerSex } from "./date-scenes";
import { spritePath } from "./sprite-system";
import { INTIMATE_SPRITE_MOODS, intimateSpritePath } from "./intimate-sprite-system";
import { bvLine, bvRenderChapters, bvRenderOpening } from "./bellirith-valurn-intimacy-kit";
import { BV_D_APPROACH, BV_D_DECLINE, bvDApproachLabel, bvDIntimacyScene, bvDValurnMoods, type BVDBranch, type BVDStop, type BVDVariant } from "./bellirith-valurn-intimacy-d";
import { BV_D_RHYTHM_VALURN, bvDValurnSpritePath, isBVDValurnMood } from "./bellirith-valurn-sprites-d";
import { storeRhythmSave } from "./rhythm-intimacy-engine";
import { RhythmIntimacyGame, type RhythmResult } from "./rhythm-intimacy-ui";
import { buildRhythmKit, rhythmAnchorFor, BV_D_RHYTHM_ROUTE, type RhythmKit } from "./rhythm-anchors";
import { bvDActLabel, type BVDActor } from "./bellirith-valurn-rhythm-d";
import { ROMAINS } from "./ui/v2/common";
import { SceneBacklog, SceneControls, useRollback, useSceneBacklog, useSceneShortcuts } from "./scene-controls";
import { actingCharacterIds } from "./narrative-system";

type Format = (text: string) => string;
type Step = "approach" | "variant" | "declined" | "opening" | "chapters" | "choice" | "branch" | "seconde-wait" | "seconde" | "rhythm" | "stopped" | "done" | "stopped-done";
type Snapshot = { step: Step; chapter: number; lineIndex: number; branch?: BVDBranch; stop?: BVDStop };

const MODE_LABELS: Record<IntimacyMode, string> = { tendre: "Tendre", suggestif: "Suggestif", explicite: "Explicite", ellipse: "Fondu au noir" };
const BELLIRITH_INTIMATE = INTIMATE_SPRITE_MOODS.bellirith as readonly string[];

/**
 * Voie D « La troisième chaise reste ». Seule scène où Bellirith et Valurn restent tous deux présents. En
 * Explicite, ils ont aussi des rapports entre eux (consigne de Valentin, 7 décembre 2026), et pendant le jeu
 * de rythme leurs sprites jouent l’acte en cours (qui fait quoi à qui). Le joueur reprend la main par un choix
 * (leur rendre la pareille, ralentir, « Une seconde », arrêter), puis le jeu de rythme couvre les séquences
 * où vous imposez votre cadence. Valurn reste habillé à l’approche puis passe torse nu au dévoilement ;
 * les deux personnages restent visibles ensemble tout au long de la voie D.
 */
export function BVDIntimacyModal({ mode, sex, replay = false, background, format, music = true, volume = 0.7, resume, savedVariant, onVariant, onProgress, onLater, onStop, onFinish }: {
  mode: IntimacyMode; sex: PlayerSex; replay?: boolean; background: string; format: Format;
  music?: boolean; volume?: number;
  /** Reprise d’une nuit en attente : la cadence déjà choisie, et si le jeu a déjà eu lieu. */
  resume?: { branch: BVDBranch; rhythmDone?: boolean; rhythmSkipped?: boolean };
  savedVariant?: BVDVariant;
  onVariant?: (variant: BVDVariant) => void;
  /** Chronique seulement : enregistre la cadence choisie, puis la fin du jeu (reprise sans double lancement). */
  onProgress?: (branch: BVDBranch, rhythmDone: boolean, rhythmSkipped?: boolean) => void;
  /** « Reprendre plus tard » depuis le jeu : la nuit reste en attente. */
  onLater: () => void;
  /** Interruption : par le bouton (« bouton »), par « Arrêter ici » ou après « Une seconde ». Rien ne continue ensuite. */
  onStop: (chapter: number, reason: BVDStop) => void;
  onFinish: () => void;
}) {
  const [variant, setVariant] = useState(savedVariant);
  // Le modèle par défaut n’est pas montré avant le choix.
  const scene = bvDIntimacyScene(sex, variant ?? "hetero");
  const d = scene.d;
  const opening = useMemo(() => bvRenderOpening(scene), [scene]);
  const chapters = useMemo(() => bvRenderChapters(scene, mode), [scene, mode]);
  // Le fondu garde le choix de rapprochement et l’accord, mais aucun choix de cadence ni jeu.
  const hasChoice = mode !== "ellipse";
  const rhythmAnchor = mode === "explicite" || mode === "suggestif" ? rhythmAnchorFor("bellirith-valurn", BV_D_RHYTHM_ROUTE, sex) : undefined;
  const rhythmKit: RhythmKit | undefined = useMemo(() => (rhythmAnchor ? buildRhythmKit(rhythmAnchor, chapters, scene.title, mode, variant) : undefined), [rhythmAnchor, chapters, scene.title, mode, variant]);
  // Reprise d’une nuit en attente : directement au jeu, ou à la retombée si le jeu a déjà eu lieu.
  const initial: Snapshot = !savedVariant || !resume || !hasChoice ? { step: "approach", chapter: 0, lineIndex: 0 }
    : resume.rhythmDone || !rhythmKit ? { step: "chapters", chapter: rhythmKit ? (resume.rhythmSkipped ? rhythmKit.start : rhythmKit.returnChapter) : d.choiceAfter + 1, lineIndex: 0, branch: resume.branch }
      : { step: "rhythm", chapter: rhythmKit.start, lineIndex: 0, branch: resume.branch };
  const [step, setStep] = useState<Step>(initial.step);
  const [chapter, setChapter] = useState(initial.chapter);
  const [lineIndex, setLineIndex] = useState(0);
  const [branch, setBranch] = useState<BVDBranch | undefined>(initial.branch);
  const [stop, setStop] = useState<BVDStop | undefined>();
  const [rhythmBubble, setRhythmBubble] = useState<DialogueLine[]>([]);
  const [rhythmSection, setRhythmSection] = useState(0);
  const [rhythmMood, setRhythmMood] = useState<string>("inviting");
  const [rhythmActors, setRhythmActors] = useState<string[]>([]);
  /** Le jeu ne se lance qu’une fois par ouverture : ni Retour ni rechargement ne le relancent. */
  const rhythmLaunched = useRef(initial.step === "rhythm" || Boolean(savedVariant && resume?.rhythmDone));
  const keepRhythmCheckpoint = useRef(true);
  const rhythmSaveKey = rhythmKit ? `${rhythmKit.scene.id}:${replay ? "souvenir" : "chronique"}` : undefined;
  function clearRhythmCheckpoint() {
    keepRhythmCheckpoint.current = false;
    if (rhythmSaveKey) storeRhythmSave(undefined, rhythmSaveKey);
  }
  function stopScene(at: number, reason: BVDStop) {
    clearRhythmCheckpoint();
    onStop(at, reason);
  }
  const lines: DialogueLine[] = step === "approach" ? BV_D_APPROACH.map(bvLine)
    : step === "declined" ? BV_D_DECLINE.map(bvLine)
    : step === "opening" ? opening
    : step === "chapters" ? [...rhythmBubble, ...(chapters[chapter] || [])]
      : step === "branch" ? (branch ? d.branches[branch].lines.map(bvLine) : [])
        : step === "seconde" ? d.seconde.resume.lines.map(bvLine)
          : step === "stopped" ? [...(stop === "seconde" ? d.seconde.stop.lines : d.stop.lines), ...d.stopped].map(bvLine)
            : [];
  const line = lines[lineIndex];
  const lastMoods = useRef<{ bellirith?: string; valurn?: string }>({});
  if (line?.speaker === "Bellirith" && line.mood) lastMoods.current.bellirith = line.mood;
  if (line?.speaker === "Valurn" && line.mood) lastMoods.current.valurn = line.mood;
  const sectionRef = useRef<HTMLElement>(null);
  const rollback = useRollback<Snapshot>();
  const lineKey = `${step}|${chapter}|${lineIndex}|${line?.speaker}|${line?.text}`;
  const { backlog, backlogOpen, setBacklogOpen, backlogRef, rewind } = useSceneBacklog(`bv-d:${mode}:${replay ? "r" : "l"}`, lineKey, line, step !== "done" && step !== "stopped-done", format, ["bellirith", "valurn"]);
  function back() {
    const previous = rollback.pop();
    if (!previous) return;
    rewind(lineKey);
    setStep(previous.step); setChapter(previous.chapter); setLineIndex(previous.lineIndex); setBranch(previous.branch); setStop(previous.stop);
  }
  useSceneShortcuts(sectionRef, { backlogOpen, openBacklog: () => setBacklogOpen(true), canBack: rollback.canBack, onBack: back });

  function enterRhythmOrText(from: number) {
    if (rhythmKit && from === rhythmKit.start && !rhythmLaunched.current) {
      rhythmLaunched.current = true;
      rollback.clear();
      setStep("rhythm"); setChapter(rhythmKit.start); setLineIndex(0);
      return;
    }
    setStep("chapters"); setChapter(from); setLineIndex(0);
  }
  function advance() {
    if (step === "done" || step === "stopped-done" || step === "rhythm" || step === "choice" || step === "variant" || step === "seconde-wait") return;
    rollback.record({ step, chapter, lineIndex, branch, stop });
    if (lineIndex < lines.length - 1) { setLineIndex(lineIndex + 1); return; }
    setLineIndex(0);
    if (step === "approach") { setStep(variant ? "opening" : "variant"); return; }
    if (step === "declined") { setStep("stopped-done"); return; }
    if (step === "opening") { setStep("chapters"); setChapter(0); return; }
    if (step === "stopped") { setStep("stopped-done"); return; }
    if (step === "branch") {
      if (branch === "seconde") { setStep("seconde-wait"); return; }
      enterRhythmOrText(d.choiceAfter + 1);
      return;
    }
    if (step === "seconde") { enterRhythmOrText(d.choiceAfter + 1); return; }
    if (rhythmBubble.length) setRhythmBubble([]);
    if (hasChoice && chapter === d.choiceAfter && !branch) { setStep("choice"); return; }
    if (chapter < chapters.length - 1) { setChapter(chapter + 1); return; }
    setStep("done");
  }
  function chooseVariant(next?: BVDVariant) {
    rollback.clear();
    setLineIndex(0);
    if (!next) { setStop("arret"); setStep("declined"); return; }
    setVariant(next);
    if (!replay) onVariant?.(next);
    setStep("opening");
  }
  function choose(next: BVDBranch | "arret") {
    rollback.clear();
    setLineIndex(0);
    if (next === "arret") { setStop("arret"); setStep("stopped"); return; }
    setBranch(next);
    if (!replay && next !== "seconde") onProgress?.(next, false);
    setStep("branch");
  }
  function chooseSeconde(resumeIt: boolean) {
    rollback.clear();
    setLineIndex(0);
    if (!resumeIt) { setStop("seconde"); setStep("stopped"); return; }
    if (!replay) onProgress?.("seconde", false);
    setStep("seconde");
  }
  /** Sortie du jeu : « Passer » continue en narration à la première séquence jouée ; une fin rend la main à la retombée. */
  function leaveRhythm(kit: RhythmKit, result?: RhythmResult) {
    rollback.clear();
    setLineIndex(0);
    clearRhythmCheckpoint();
    if (!replay && branch) onProgress?.(branch, true, !result);
    if (!result) { setRhythmBubble([]); setStep("chapters"); setChapter(kit.start); return; }
    setRhythmBubble(kit.scene.conclusions[result.quality].lines);
    setStep("chapters");
    setChapter(Math.min(kit.returnChapter, chapters.length - 1));
  }
  const onRhythmMood = (mood: string) => { if (BELLIRITH_INTIMATE.includes(mood)) setRhythmMood(mood); };

  // Sprites : toujours tous les deux. Bellirith passe à ses sprites intimes en explicite après le dévoilement ;
  // Valurn passe torse nu (explicite et suggestif) au même moment, avec le même cadrage que ses sprites habillés.
  const shown = step === "rhythm" || step === "chapters" || step === "done" || step === "branch" || step === "seconde" || step === "seconde-wait" || step === "choice";
  const visualChapter = step === "done" ? chapters.length - 1 : chapter;
  const revealed = shown && visualChapter >= scene.revealChapter && mode !== "ellipse";
  const bellirithNude = revealed && mode === "explicite";
  const valurnTorse = revealed && (mode === "explicite" || mode === "suggestif");
  // Explicite : l’acte de la phase en cours (qui fait quoi à qui) règle la mise en scène des deux sprites.
  const act = step === "rhythm" ? rhythmKit?.bvActs?.[Math.min(rhythmKit.bvActs.length - 1, rhythmSection)] : undefined;
  const valurnMood = act ? act.valurnMood : step === "rhythm" ? BV_D_RHYTHM_VALURN[Math.min(BV_D_RHYTHM_VALURN.length - 1, rhythmSection)] : bvDValurnMoods(scene, mode)[visualChapter];
  const roleOf = (who: BVDActor) => !act ? undefined : act.agent === who ? "agent" : act.cible === who ? "cible" : act.second && (act.second.agent === who || act.second.cible === who) ? "second" : "attente";
  const staging = act ? (act.agent !== "joueur" && act.cible !== "joueur" ? "entre-eux" : act.agent !== "joueur" ? "vers-vous" : "par-vous") : undefined;
  const sprite = (who: "bellirith" | "valurn", index: number) => {
    const role = roleOf(who);
    const speaking = role ? role !== "attente" : step === "rhythm" ? rhythmActors.includes(who) : Boolean(line && actingCharacterIds(line, ["bellirith", "valurn"]).includes(who));
    let src: string; let channel: string;
    if (who === "bellirith" && bellirithNude) { src = intimateSpritePath("bellirith", act ? act.bellirithMood : step === "rhythm" ? rhythmMood : scene.bellirithMoods[visualChapter]); channel = "intimate"; }
    else if (who === "valurn" && valurnTorse && isBVDValurnMood(valurnMood)) { src = bvDValurnSpritePath(valurnMood); channel = "torse-nu"; }
    else { src = spritePath(who, lastMoods.current[who] || (who === "bellirith" ? "seductive" : "charming"), who === "bellirith" ? "seductive" : "charming"); channel = "standard"; }
    return <div key={who} className={`group-intimacy-sprite ${index === 0 ? "first" : "second"} ${speaking ? "active" : "quiet"}`} data-character={who} {...(role ? { "data-bv-role": role } : {})}>
      <img data-sprite-channel={channel} data-bv-sprite={who} {...(who === "valurn" && channel === "torse-nu" ? { "data-valurn-mood": valurnMood } : {})} src={src} alt="" />
    </div>;
  };
  const sequenceLabel = step === "approach" ? "Après la dernière gorgée · " : step === "chapters" ? `Séquence ${chapter + 1} / ${chapters.length} · ` : step === "opening" ? "L’accord · " : step === "branch" || step === "seconde" ? "Votre cadence · " : step === "stopped" ? "La nuit s’arrête · " : "";
  const card = (key: string, index: number, label: string, detail: string, onClick: () => void) =>
    <button key={key} type="button" className="v2-choix-carte" data-bv-d-choice={key} style={{ "--i": index } as CSSProperties} onClick={onClick}><i className="choix-num">{ROMAINS[index + 1]}</i><div><strong>{format(label)}</strong><small>{format(detail)}</small></div></button>;
  const ended = step === "done" || step === "stopped-done";
  return <section ref={sectionRef} className={`interactive-intimacy group-interactive-intimacy bn-intimacy bv-intimacy bv-voie-d v2-scene v2-scene-intime ${step === "rhythm" ? "rythme-en-cours" : ""} ${step === "rhythm" && rhythmKit?.scene.suggestive ? "rythme-suggestif" : ""}`} data-bv-intimacy={scene.id} data-bv-d-step={step} data-bv-d-variant={variant} style={{ backgroundImage: `linear-gradient(180deg, rgba(5,6,12,.16), rgba(5,6,12,.84)), url(${background})` }}>
    <div className="scene-top intimacy-top">
      <div className="scene-titre"><p className="eyebrow">{replay ? "Souvenir intime · aucun gain" : `Bellirith & Valurn · ${MODE_LABELS[mode]}`}</p><h2>{scene.title}</h2></div>
      <div className="scene-outils"><SceneControls canBack={rollback.canBack} onBack={back} historyCount={backlog.length} onHistory={() => setBacklogOpen(true)} /><button type="button" className="scene-outil passer" onClick={() => step === "done" ? onFinish() : step === "stopped-done" ? stopScene(chapter, stop || "bouton") : stopScene(step === "opening" || step === "approach" || step === "variant" ? -1 : chapter, "bouton")}>{replay ? "Quitter le souvenir" : "Interrompre ici"}</button></div>
    </div>
    <div className="group-intimacy-sprites" aria-hidden="true" {...(act ? { "data-bv-scene": staging, "data-bv-geste": act.geste, "data-bv-agent": act.agent, "data-bv-cible": act.cible, "data-bv-tempo": act.tempo, ...(act.second ? { "data-bv-second": act.second.geste } : {}) } : {})}>
      {sprite("bellirith", 0)}{sprite("valurn", 1)}
      {act && <p className="bv-d-acte" key={act.chapter}><span>{bvDActLabel(act)}</span>{act.second && <small>{format(`et ${bvDActLabel(act.second).replace(/^Vous/u, "vous")}`)}</small>}</p>}
    </div>
    <div className="dialogue-gradient" />
    {step === "rhythm" && rhythmKit && <RhythmIntimacyGame kit={rhythmKit} scene={rhythmKit.scene} saveKey={rhythmSaveKey} persistOnUnmount={() => keepRhythmCheckpoint.current} music={music} volume={volume} format={format}
      onMood={onRhythmMood} onVoice={setRhythmActors} onSection={setRhythmSection}
      onFinish={(result) => leaveRhythm(rhythmKit, result)} onSkip={() => leaveRhythm(rhythmKit)} onLeave={onLater} />}
    {!ended && step !== "rhythm" && step !== "choice" && step !== "seconde-wait" && line && <button className={`dialogue-box intimacy-dialogue ${line.speaker === "Narration" ? "narration" : ""}`} style={{ "--c": line.speaker === "Bellirith" ? "#d9475f" : line.speaker === "Valurn" ? "#c9a46b" : "var(--or)" } as CSSProperties} onClick={advance}>
      <span className="speaker">{format(line.speaker)}</span>
      <p key={`${step}-${chapter}-${lineIndex}`}>{format(line.text)}</p>
      <small>{sequenceLabel}{lineIndex + 1} / {lines.length}<span className="suite-txt"> · Cliquer pour continuer</span></small><i className="dialogue-suite" aria-hidden="true">▼</i>
    </button>}
    {step === "variant" && <div className="choice-box bv-d-cadence" role="group" aria-label="Choisir le rapprochement">
      <p className="choice-question">De qui voulez-vous vous rapprocher ?</p>
      {card("hetero", 0, bvDApproachLabel(sex, "hetero"), "Vous restez tous les trois, sans rapprochement supplémentaire.", () => chooseVariant("hetero"))}
      {card("bi", 1, bvDApproachLabel(sex, "bi"), "Vous souhaitez un rapprochement avec les deux.", () => chooseVariant("bi"))}
      {card("decline", 2, "En rester là", "Vous arrêtez la soirée ici.", () => chooseVariant())}
    </div>}
    {step === "choice" && <div className="choice-box bv-d-cadence" role="group" aria-label="Reprendre la main">
      <p className="choice-question">Ils vous font perdre le fil. Vous reprenez la main ?</p>
      {card("pareille", 0, d.branches.pareille.label, d.branches.pareille.detail, () => choose("pareille"))}
      {card("ralentir", 1, d.branches.ralentir.label, d.branches.ralentir.detail, () => choose("ralentir"))}
      {card("seconde", 2, d.branches.seconde.label, d.branches.seconde.detail, () => choose("seconde"))}
      {card("arret", 3, d.stop.label, d.stop.detail, () => choose("arret"))}
    </div>}
    {step === "seconde-wait" && <div className="choice-box bv-d-seconde" role="group" aria-label="Après « Une seconde »">
      <p className="choice-question">Tout s’est arrêté. C’est vous qui décidez de la suite.</p>
      {card("reprendre", 0, d.seconde.resume.label, d.seconde.resume.detail, () => chooseSeconde(true))}
      {card("en-rester-la", 1, d.seconde.stop.label, d.seconde.stop.detail, () => chooseSeconde(false))}
    </div>}
    {step === "done" && <div className="intimacy-complete"><p className="eyebrow">{replay ? "Fin du souvenir" : "La nuit s’achève"}</p><h3>{scene.title}</h3><p>{replay ? "Ce souvenir peut être quitté sans modifier la chronique." : scene.detail}</p><button type="button" className="btn principal primary-action" onClick={onFinish}>{replay ? "Quitter le souvenir" : "Continuer la chronique"}</button></div>}
    {step === "stopped-done" && <div className="intimacy-complete"><p className="eyebrow">{replay ? "Fin du souvenir" : "La nuit s’arrête ici"}</p><h3>{scene.title}</h3><p>{replay ? "Ce souvenir peut être quitté sans modifier la chronique." : "Vous avez arrêté la nuit. Elle reste arrêtée, sans reproche ni perte."}</p><button type="button" className="btn principal primary-action" onClick={() => stopScene(chapter, stop || "bouton")}>{replay ? "Quitter le souvenir" : "Continuer la chronique"}</button></div>}
    {backlogOpen && <SceneBacklog title={`Bellirith & Valurn · ${scene.title}`} backlog={backlog} backlogRef={backlogRef} onClose={() => setBacklogOpen(false)} />}
  </section>;
}
