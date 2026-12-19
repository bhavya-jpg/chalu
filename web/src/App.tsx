import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { MotionConfig } from "motion/react";
import {
  ArrowLeft,
  RotateCcw,
  Volume2,
  VolumeX,
  Square,
  Mic,
  HardHat,
} from "lucide-react";
import type {
  Health,
  Answers,
  Field,
  Value,
  Candidate,
  Speech,
  Card,
} from "@shared/types";
import { fields } from "@shared/types";
import { answer, prompt, retry, warning } from "@shared/copy";
import { nextStep } from "@shared/validate";
import { change } from "./state/flow";
import { resolveCard, request, ApiError } from "./lib/api";
import { hindi, play } from "./audio/playback";
import { capture } from "./audio/capture";
import { Home } from "./views/Home";
import { Check, Summary } from "./views/Check";
import { Result, type Snapshot, type Undo } from "./views/Result";
import { MicButton, type Phase } from "./components/MicButton";

type Screen = "home" | "consent" | "check" | "result" | "menu";
export function App() {
  const [askCode, setAskCode] = useState(false);
  const [health, setHealth] = useState<Health>();
  const [mismatch, setMismatch] = useState(false);
  const [screen, setScreen] = useState<Screen>("home");
  const [a, setA] = useState<Answers>({});
  const [field, setField] = useState<Field>("delhi");
  const [candidate, setCandidate] = useState<Value>();
  const [follow, setFollow] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [voice, setVoice] = useState(false),
    [consent, setConsent] = useState(false);
  const [snapshot, setSnapshot] = useState<Snapshot>(),
    [previous, setPrevious] = useState<Undo>(),
    [editing, setEditing] = useState<Undo>();
  const [code, setCode] = useState(""),
    [message, setMessage] = useState("");
  const [level, setLevel] = useState(0),
    [muted, setMuted] = useState(false),
    [browser, setBrowser] = useState(!!hindi());
  const controller = useRef(new AbortController()),
    revision = useRef(0),
    stop = useRef(() => {}),
    busy = useRef(false);
  const main = useRef<HTMLElement>(null);
  const input = !!health?.speechInputAvailable,
    cloud = !!health?.speechOutputAvailable;
  const provider = health?.voiceProvider ?? "sarvam";
  const service = provider === "sarvam" ? "Sarvam AI" : "AWS";
  const codeInput = (
    <label>
      टीम का डेमो कोड
      <input
        type="password"
        autoComplete="off"
        value={code}
        maxLength={80}
        onChange={(e) => setCode(e.target.value)}
      />
    </label>
  );
  const speech: Speech =
    screen === "result"
      ? { kind: "result", answers: a }
      : screen === "home"
        ? { kind: "question", field: "intro" }
        : candidate
          ? { kind: "confirmation", field, value: candidate }
          : { kind: "question", field };
  function cancel() {
    revision.current++;
    controller.current.abort();
    controller.current = new AbortController();
    busy.current = false;
    setPhase("idle");
    setAskCode(false);
    setMessage("");
    setLevel(0);
    stop.current = () => {};
    return { signal: controller.current.signal, id: revision.current };
  }
  useEffect(() => {
    const ac = new AbortController();
    request<Health>("health", undefined, ac.signal, "", 3500)
      .then(setHealth)
      .catch(() => {});
    const voices = () => setBrowser(!!hindi());
    const hide = () => {
      if (document.hidden) cancel();
    };
    window.speechSynthesis?.addEventListener("voiceschanged", voices);
    document.addEventListener("visibilitychange", hide);
    return () => {
      ac.abort();
      controller.current.abort();
      window.speechSynthesis?.removeEventListener("voiceschanged", voices);
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    const title = main.current?.querySelector("h1,h2");
    if (title instanceof HTMLElement) {
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
    }
  }, [screen, field, candidate, follow]);
  function reset() {
    cancel();
    setA({});
    setScreen("home");
    setField("delhi");
    setVoice(false);
    setConsent(false);
    setCode("");
    setMuted(false);
    setSnapshot(undefined);
    setPrevious(undefined);
    setEditing(undefined);
    setCandidate(undefined);
    setFollow(false);
  }
  async function listenTo(s: Speech, card?: Card) {
    const { signal, id } = cancel();
    if (muted) return;
    if (cloud && health?.mode !== "local" && code.length < 16) {
      setAskCode(true);
      return;
    }
    if (!cloud && !browser) {
      setMessage("हिंदी आवाज़ उपलब्ध नहीं है। आप बटन से आगे बढ़ सकते हैं।");
      return;
    }
    setPhase("play");
    try {
      await play(s, prompt(s, card), cloud, signal, code, provider);
    } catch (e) {
      if (!signal.aborted && e instanceof ApiError && e.message === "403")
        setAskCode(true);
      if (!signal.aborted)
        setMessage(
          e instanceof ApiError && e.message === "403"
            ? "डेमो कोड जाँचें।"
            : "आवाज़ नहीं चल पाई। फिर सुनें या बटन दबाएँ।",
        );
    } finally {
      if (revision.current === id) setPhase("idle");
    }
  }
  const listen = (
    <button
      className="listen"
      disabled={
        muted || ["record", "request", "process", "evaluate"].includes(phase)
      }
      onClick={() =>
        phase === "play" ? cancel() : listenTo(speech, snapshot?.card)
      }
    >
      {phase === "play" ? (
        <>
          <Square size={18} />
          रोकें
        </>
      ) : (
        <>
          <Volume2 size={20} />
          {screen === "home" ? "परिचय सुनें" : "सुनें"}
          {browser && !cloud ? " · फ़ोन" : ""}
        </>
      )}
    </button>
  );
  function show(f: Field, narrate = voice) {
    setCandidate(undefined);
    setFollow(false);
    setField(f);
    setScreen("check");
    if (narrate && cloud && !muted)
      void listenTo({ kind: "question", field: f });
  }
  function back() {
    cancel();
    if (screen === "consent") {
      setScreen(a.delhi || editing || field !== "delhi" ? "check" : "home");
      return;
    }
    if (candidate || follow) {
      show(field);
      return;
    }
    if (editing || screen === "menu") {
      setEditing(undefined);
      setA(snapshot!.a);
      setScreen("result");
      return;
    }
    const prev = fields
      .slice(0, fields.indexOf(field))
      .reverse()
      .find((f) => answer(a, f));
    if (prev) show(prev);
    else reset();
  }
  async function pick(v: Value) {
    if (busy.current) return;
    if (mismatch) {
      setMessage("नियम बदल गए हैं। पेज फिर खोलें।");
      return;
    }
    const { id, signal } = cancel();
    const updated = change(a, field, v);
    const next = nextStep(updated);
    if (next) {
      setA(updated);
      show(next);
      return;
    }
    busy.current = true;
    setPhase("evaluate");
    try {
      const outcome = await resolveCard(updated, signal, health);
      if (revision.current !== id) return;
      if (outcome.local) {
        setVoice(false);
        setHealth(undefined);
      }
      setSnapshot({ ...outcome, a: updated });
      setPrevious(editing);
      setEditing(undefined);
      setA(updated);
      setCandidate(undefined);
      setScreen("result");
      if (
        !muted &&
        cloud &&
        !outcome.local &&
        (editing
          ? editing.card.nextActionHi !== outcome.card.nextActionHi
          : voice)
      )
        void listenTo({ kind: "result", answers: updated }, outcome.card);
    } catch (e) {
      if (!signal.aborted && e instanceof ApiError && e.message === "version")
        setMismatch(true);
      if (!signal.aborted)
        setMessage(
          e instanceof ApiError && e.message === "version"
            ? "नियमों का संस्करण अलग है। पेज फिर खोलें।"
            : "जाँच पूरी नहीं हुई। जवाब जाँचें और फिर कोशिश करें।",
        );
    } finally {
      if (id === revision.current) {
        setPhase("idle");
        busy.current = false;
      }
    }
  }
  async function record() {
    if (!consent) {
      setScreen("consent");
      return;
    }
    const { signal, id } = cancel();
    setPhase("request");
    let sent = false;
    try {
      const pcmBase64 = await capture(signal, setLevel, (end) => {
        stop.current = end;
        setPhase("record");
      });
      signal.throwIfAborted();
      setPhase("process");
      sent = true;
      const response = await request<Candidate>(
        "recognize",
        { field, pcmBase64, sampleRateHz: 16000, language: "hi-IN" },
        signal,
        code,
        12000,
        provider,
      );
      if (revision.current !== id) return;
      if (response.kind === "choice") {
        setCandidate(response.value);
        if (!muted && (cloud || browser))
          void listenTo({ kind: "confirmation", field, value: response.value });
      } else if (response.kind === "renewalFollowup") {
        setFollow(true);
        if (voice && !muted && cloud)
          void listenTo({ kind: "question", field: "lastAction" });
      } else setMessage(retry);
    } catch (e) {
      if (signal.aborted) return;
      if (e instanceof ApiError && e.message === "403") {
        setConsent(false);
        setMessage("डेमो कोड जाँचें। बटन से भी जवाब दे सकते हैं।");
      } else
        setMessage(
          sent
            ? "आवाज़ की सेवा नहीं चली। फिर बोलें या बटन दबाएँ।"
            : "माइक या आवाज़ नहीं मिली। अनुमति जाँचें या बटन दबाएँ।",
        );
    } finally {
      if (id === revision.current) setPhase("idle");
    }
  }
  const mic =
    voice && input ? (
      <>
        <MicButton
          phase={phase}
          level={level}
          start={record}
          stop={() => (phase === "record" ? stop.current() : cancel())}
        />
        <button
          className="text"
          onClick={() => {
            cancel();
            setVoice(false);
          }}
        >
          बटन से जवाब दें
        </button>
      </>
    ) : input ? (
      <button
        className="listen"
        onClick={() => {
          cancel();
          if (consent) setVoice(true);
          else setScreen("consent");
        }}
      >
        <Mic />
        बोलकर जवाब दें
      </button>
    ) : null;
  return (
    <MotionConfig reducedMotion="user">
      <div className={"shell page-" + screen}>
        <header>
          <div className="brand">
            <HardHat aria-hidden size={38} strokeWidth={2.1} />
            चालू
          </div>
          {screen === "home" ? (
            listen
          ) : (
            <div className="head-actions">
              {(cloud || browser) && (
                <button
                  className="mute"
                  aria-label={muted ? "आवाज़ चालू करें" : "आवाज़ बंद करें"}
                  onClick={() => {
                    cancel();
                    setMuted(!muted);
                  }}
                >
                  {muted ? <VolumeX /> : <Volume2 />}
                </button>
              )}
              <button onClick={reset}>
                <RotateCcw size={18} />
                नई जाँच
              </button>
            </div>
          )}
        </header>
        <main ref={main}>
          {screen !== "home" && screen !== "result" && (
            <button className="back" onClick={back}>
              <ArrowLeft />
              पीछे
            </button>
          )}
          <div
            role="status"
            className={message || phase === "evaluate" ? "notice" : ""}
          >
            {phase === "evaluate" ? "जाँच हो रही है…" : message}
          </div>
          {askCode && screen !== "consent" && (
            <section className="notice">
              <p>{service} की आवाज़ के लिए डेमो कोड डालें और फिर सुनें दबाएँ।</p>
              {codeInput}
              <button
                onClick={() => {
                  cancel();
                  setCode("");
                }}
              >
                रद्द करें
              </button>
            </section>
          )}
          {screen === "home" && (
            <Home
              start={(byVoice) => {
                cancel();
                setScreen(byVoice ? "consent" : "check");
              }}
              voice={input}
            />
          )}
          {screen === "consent" && (
            <section className="column consent">
              <Mic size={40} />
              <h1>{input ? "बोलकर जवाब दें" : "माइक अभी उपलब्ध नहीं है"}</h1>
              {input ? (
                <>
                  <p>
                    माइक दबाने पर हर बार अधिकतम 5 सेकंड की रिकॉर्डिंग आवाज़ समझने के लिए
                    {service} को भेजी जाएगी। अगला जवाब अपने आप रिकॉर्ड नहीं होगा।
                  </p>
                  <p>{warning}</p>
                  {health?.mode !== "local" && codeInput}
                  <button
                    className="primary"
                    onClick={() => {
                      if (health?.mode !== "local" && code.length < 16) {
                        setMessage("टीम का डेमो कोड भरें या बटन से जवाब दें।");
                        return;
                      }
                      cancel();
                      setVoice(true);
                      setConsent(true);
                      show(field, true);
                    }}
                  >
                    मुझे मंज़ूर है
                  </button>
                </>
              ) : (
                <p>
                  इस समय {service} की आवाज़ सेवा बंद है। सभी सवालों के जवाब बटन से दे
                  सकते हैं।
                </p>
              )}
              <button
                className="outline"
                onClick={() => {
                  cancel();
                  setVoice(false);
                  show(field, false);
                }}
              >
                बटन से जवाब दें
              </button>
            </section>
          )}
          {screen === "check" && (
            <Check
              {...{ a, field, candidate, follow, pick, mic, listen }}
              edit={!!editing}
              redo={() => {
                cancel();
                show(field);
              }}
              confirmText={
                candidate
                  ? prompt({ kind: "confirmation", field, value: candidate })
                  : ""
              }
            />
          )}
          {screen === "menu" && snapshot && (
            <Summary
              a={snapshot.a}
              edit={(f) => {
                setEditing({ ...snapshot, field: f });
                show(f);
              }}
            />
          )}
          {screen === "result" && snapshot && (
            <Result
              current={snapshot}
              previous={previous}
              listen={listen}
              undo={() => {
                if (previous) {
                  cancel();
                  setA(previous.a);
                  setSnapshot({
                    a: previous.a,
                    card: previous.card,
                    local: previous.local,
                  });
                  setPrevious(undefined);
                }
              }}
              edit={(f) => {
                cancel();
                if (f) {
                  setEditing({ ...snapshot, field: f });
                  show(f);
                } else setScreen("menu");
              }}
            />
          )}
          {cloud && <p className="small foot">आवाज़ की सेवा · {service}</p>}
          {screen !== "home" && !cloud && (
            <p className="small foot">
              {service} आवाज़ सेवा बंद है।{" "}
              {browser ? "सुनने के लिए फ़ोन की आवाज़ है।" : "हिंदी ऑडियो उपलब्ध नहीं है।"}{" "}
              बटन से जाँच कर सकते हैं।
            </p>
          )}
        </main>
      </div>
    </MotionConfig>
  );
}
