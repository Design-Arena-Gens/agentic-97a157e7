"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type ToneModule = typeof import("tone");

type Leaf = {
  x: number;
  y: number;
  size: number;
  speed: number;
  sway: number;
  swayPhase: number;
  hue: number;
  rotation: number;
  rotationSpeed: number;
};

const createLeaf = (width: number, height: number): Leaf => ({
  x: Math.random() * width,
  y: Math.random() * -height,
  size: 20 + Math.random() * 26,
  speed: 0.3 + Math.random() * 0.8,
  sway: 40 + Math.random() * 60,
  swayPhase: Math.random() * Math.PI * 2,
  hue: 20 + Math.random() * 35,
  rotation: Math.random() * Math.PI * 2,
  rotationSpeed: (Math.random() - 0.5) * 0.01
});

const useAutumnTone = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const toneReadyRef = useRef(false);
  const toneModuleRef = useRef<ToneModule | null>(null);
  const partsRef = useRef<Record<string, any>>({});
  const instrumentsRef = useRef<Record<string, any>>({});

  const ensureTone = useCallback(async () => {
    if (!toneModuleRef.current) {
      toneModuleRef.current = await import("tone");
    }
    return toneModuleRef.current;
  }, []);

  const setupTone = useCallback(async () => {
    if (toneReadyRef.current) return;
    const Tone = await ensureTone();
    await Tone.start();
    Tone.Transport.cancel();
    Tone.Transport.bpm.value = 78;
    Tone.Transport.timeSignature = [6, 8];
    Tone.Transport.loop = true;
    Tone.Transport.loopStart = "0m";
    Tone.Transport.loopEnd = "4m";

    const master = new Tone.Gain(0.7).toDestination();
    const reverb = new Tone.Reverb({
      decay: 6,
      wet: 0.35
    }).connect(master);
    const delay = new Tone.FeedbackDelay("8n", 0.3).connect(master);

    const lead = new Tone.Synth({
      oscillator: { type: "triangle" },
      envelope: { attack: 0.08, decay: 0.3, sustain: 0.6, release: 1.8 }
    }).connect(delay);
    lead.connect(reverb);

    const harmony = new Tone.PolySynth(Tone.Synth, {
      oscillator: { partials: [0, 2, 3, 4] },
      envelope: { attack: 1.2, decay: 0.6, sustain: 0.8, release: 3 }
    }).connect(reverb);

    const bass = new Tone.Synth({
      oscillator: { type: "sawtooth" },
      envelope: { attack: 0.05, decay: 0.2, sustain: 0.3, release: 1.2 }
    }).connect(master);

    const percussion = new Tone.MembraneSynth({
      pitchDecay: 0.05,
      octaves: 4,
      envelope: { attack: 0.001, decay: 0.4, sustain: 0.01, release: 0.2 }
    }).connect(master);

    const hat = new Tone.NoiseSynth({
      noise: { type: "pink" },
      envelope: { attack: 0.001, decay: 0.2, sustain: 0 }
    }).connect(master);

    const shimmer = new Tone.Synth({
      oscillator: { type: "sine" },
      envelope: { attack: 2, decay: 0.4, sustain: 0.5, release: 4 }
    }).connect(reverb);

    instrumentsRef.current = {
      lead,
      harmony,
      bass,
      percussion,
      hat,
      shimmer,
      reverb,
      delay,
      master
    };

    const leadMotif = [
      { time: "0:0:0", note: "A4", duration: "4n", velocity: 0.8 },
      { time: "0:1:0", note: "C5", duration: "4n", velocity: 0.9 },
      { time: "0:2:0", note: "B4", duration: "4n", velocity: 0.7 },
      { time: "1:0:0", note: "E5", duration: "2n", velocity: 0.85 },
      { time: "1:2:0", note: "D5", duration: "4n", velocity: 0.8 },
      { time: "2:0:0", note: "C5", duration: "4n", velocity: 0.75 },
      { time: "2:1:0", note: "A4", duration: "4n", velocity: 0.8 },
      { time: "2:2:0", note: "G4", duration: "4n", velocity: 0.75 },
      { time: "3:0:0", note: "F4", duration: "2n", velocity: 0.7 },
      { time: "3:2:0", note: "E4", duration: "4n", velocity: 0.7 }
    ];

    const harmonyChords = [
      { time: "0:0:0", chord: ["A3", "C4", "E4"], duration: "2n" },
      { time: "1:0:0", chord: ["F3", "A3", "C4"], duration: "2n" },
      { time: "2:0:0", chord: ["G3", "B3", "D4"], duration: "2n" },
      { time: "3:0:0", chord: ["E3", "G3", "B3"], duration: "2n" }
    ];

    const bassLine = [
      { time: "0:0:0", note: "A2", duration: "2n" },
      { time: "1:0:0", note: "F2", duration: "2n" },
      { time: "2:0:0", note: "G2", duration: "2n" },
      { time: "3:0:0", note: "E2", duration: "2n" }
    ];

    const leadPart = new Tone.Part((time, value) => {
      instrumentsRef.current.lead?.triggerAttackRelease(
        value.note,
        value.duration,
        time,
        value.velocity
      );
    }, leadMotif).start(0);
    leadPart.loop = true;
    leadPart.loopEnd = "4m";

    const harmonyPart = new Tone.Part((time, value) => {
      instrumentsRef.current.harmony?.triggerAttackRelease(
        value.chord,
        value.duration,
        time,
        0.6
      );
    }, harmonyChords).start(0);
    harmonyPart.loop = true;
    harmonyPart.loopEnd = "4m";

    const bassPart = new Tone.Part((time, value) => {
      instrumentsRef.current.bass?.triggerAttackRelease(
        value.note,
        value.duration,
        time,
        0.5
      );
    }, bassLine).start(0);
    bassPart.loop = true;
    bassPart.loopEnd = "4m";

    const percussionLoop = new Tone.Loop((time) => {
      instrumentsRef.current.percussion?.triggerAttackRelease("C2", "8n", time, 0.6);
    }, "2n").start(0);

    const hatLoop = new Tone.Loop((time) => {
      instrumentsRef.current.hat?.triggerAttackRelease("16n", time, 0.18);
    }, "8n").start(0);

    const shimmerLoop = new Tone.Loop((time) => {
      instrumentsRef.current.shimmer?.triggerAttackRelease("E5", "1m", time, 0.2);
    }, "2m").start("0:1:0");

    partsRef.current = {
      lead: leadPart,
      harmony: harmonyPart,
      bass: bassPart,
      percussion: percussionLoop,
      hatLoop,
      shimmer: shimmerLoop
    };

    toneReadyRef.current = true;
  }, []);

  const togglePlayback = useCallback(async () => {
    const Tone = await ensureTone();
    if (!toneReadyRef.current) {
      await setupTone();
    }

    if (!isPlaying) {
      Tone.Transport.start("+0.1");
      setIsPlaying(true);
    } else {
      Tone.Transport.stop();
      Tone.Transport.position = 0;
      setIsPlaying(false);
    }
  }, [isPlaying, setupTone]);

  useEffect(() => {
    return () => {
      const Tone = toneModuleRef.current;
      if (!Tone) return;
      Tone.Transport.stop();
      Tone.Transport.position = 0;
      Tone.Transport.cancel();
      Object.values(partsRef.current).forEach((part) => part?.dispose?.());
      Object.values(instrumentsRef.current).forEach((instrument) =>
        instrument?.dispose?.()
      );
    };
  }, []);

  return { isPlaying, togglePlayback };
};

const LeafCanvas = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number>();
  const leavesRef = useRef<Leaf[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const resize = () => {
      canvas.width = canvas.clientWidth * window.devicePixelRatio;
      canvas.height = canvas.clientHeight * window.devicePixelRatio;
    };

    resize();
    window.addEventListener("resize", resize);

    leavesRef.current = new Array(42)
      .fill(null)
      .map(() => createLeaf(canvas.width, canvas.height));

    const render = () => {
      if (!context) return;

      context.clearRect(0, 0, canvas.width, canvas.height);

      leavesRef.current.forEach((leaf, index) => {
        const swayOffset =
          Math.sin(Date.now() * 0.0006 + leaf.swayPhase + index) * leaf.sway;
        leaf.x += swayOffset * 0.0015;
        leaf.y += leaf.speed * 2;
        leaf.rotation += leaf.rotationSpeed;

        if (leaf.y - leaf.size > canvas.height) {
          Object.assign(leaf, createLeaf(canvas.width, canvas.height));
        }

        context.save();
        context.translate(leaf.x, leaf.y);
        context.rotate(leaf.rotation);
        context.scale(window.devicePixelRatio, window.devicePixelRatio);

        const gradient = context.createLinearGradient(
          -leaf.size / 2,
          -leaf.size / 2,
          leaf.size / 2,
          leaf.size / 2
        );
        gradient.addColorStop(0, `hsl(${leaf.hue}, 68%, 65%)`);
        gradient.addColorStop(1, `hsl(${leaf.hue + 20}, 80%, 45%)`);

        context.fillStyle = gradient;
        context.beginPath();
        context.moveTo(0, -leaf.size / 2);
        context.quadraticCurveTo(
          leaf.size / 2,
          0,
          0,
          leaf.size / 2
        );
        context.quadraticCurveTo(
          -leaf.size / 2,
          0,
          0,
          -leaf.size / 2
        );
        context.closePath();
        context.fill();
        context.restore();
      });

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", resize);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        width: "100%",
        height: "100%",
        position: "absolute",
        inset: 0,
        zIndex: 0
      }}
    />
  );
};

const verses = [
  "Gjethet flasin me erën në gjuhë të artë,",
  "Rryma të buta mbajnë aromën e mjaltit nga vreshta.",
  "Dridhjet e pyllit matin hapat e ditëve të shkurtra,",
  "Ndërsa dielli i vjeshtës lë ngrohtësinë e tij në lëkurë."
];

const refrain =
  "Era vallëzon mes degëve të heshtura, dhe zemra këndon për vjeshtën.";

const AutumnExperience = () => {
  const { isPlaying, togglePlayback } = useAutumnTone();

  const buttonLabel = useMemo(
    () => (isPlaying ? "Ndalo Simfoninë" : "Luaj Simfoninë"),
    [isPlaying]
  );

  return (
    <section
      style={{
        position: "relative",
        overflow: "hidden",
        borderRadius: "28px",
        padding: "3.5rem",
        minHeight: "75vh",
        background:
          "linear-gradient(145deg, rgba(255, 190, 92, 0.12), rgba(129, 71, 52, 0.15))",
        boxShadow: "0 20px 60px rgba(5, 5, 15, 0.45)",
        display: "flex",
        flexDirection: "column",
        gap: "2.5rem"
      }}
    >
      <LeafCanvas />
      <div style={{ position: "relative", zIndex: 1 }}>
        <p
          style={{
            fontSize: "0.9rem",
            letterSpacing: "0.5rem",
            textTransform: "uppercase",
            color: "var(--muted)",
            marginBottom: "1rem"
          }}
        >
          Baladë Vizuale & Audio
        </p>
        <h1
          style={{
            fontSize: "clamp(2.8rem, 5vw, 4.6rem)",
            lineHeight: 1.1,
            margin: "0 0 1rem",
            textShadow: "0 20px 35px rgba(0, 0, 0, 0.45)"
          }}
        >
          Pjetër letërsia e erës së artë të vjeshtës
        </h1>
        <p
          style={{
            maxWidth: "680px",
            fontSize: "1.1rem",
            color: "var(--muted)",
            lineHeight: 1.8
          }}
        >
          Një përjetim i ri muzikor ku tingujt e butë të një valle vjeshte
          përzihen me vizualizime imersive të gjetheve që bien. Ndieni ritmin e
          tokës dhe frymën e stinës teksa melodia ju udhëheq në një shëtitje të
          ngrohtë nën qiellin e mbrëmjes.
        </p>
      </div>

      <div
        style={{
          position: "relative",
          zIndex: 1,
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: "1.5rem",
          alignItems: "start"
        }}
      >
        <div
          style={{
            backdropFilter: "blur(12px)",
            background: "rgba(7, 12, 21, 0.65)",
            border: "1px solid rgba(255, 255, 255, 0.07)",
            borderRadius: "22px",
            padding: "2rem",
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.3)"
          }}
        >
          <h2
            style={{
              marginTop: 0,
              marginBottom: "1rem",
              fontSize: "1.4rem",
              color: "var(--primary)"
            }}
          >
            Kënga
          </h2>
          <p style={{ lineHeight: 1.6 }}>
            Simfoni e ndërtuar mbi ritme 6/8, e frymëzuar nga këngët tradicionale
            shqiptare, me një melodi të butë dhe shoqërim të ngrohtë që evokon
            perëndimet e ngadalshme të vjeshtës.
          </p>
          <button
            onClick={togglePlayback}
            style={{
              marginTop: "1.8rem",
              padding: "0.95rem 1.8rem",
              borderRadius: "999px",
              border: "none",
              color: "#101820",
              background:
                "linear-gradient(135deg, rgba(255, 228, 150, 1), rgba(255, 170, 105, 1))",
              cursor: "pointer",
              boxShadow: "0 10px 25px rgba(255, 185, 110, 0.35)",
              fontWeight: 600,
              transition: "transform 0.2s ease, box-shadow 0.2s ease"
            }}
            onMouseDown={(event) => {
              (event.currentTarget as HTMLButtonElement).style.transform =
                "scale(0.98)";
            }}
            onMouseUp={(event) => {
              (event.currentTarget as HTMLButtonElement).style.transform =
                "scale(1)";
            }}
            aria-pressed={isPlaying}
            aria-label={buttonLabel}
          >
            {buttonLabel}
          </button>
        </div>

        <div
          style={{
            backdropFilter: "blur(12px)",
            background: "rgba(7, 12, 21, 0.55)",
            border: "1px solid rgba(255, 255, 255, 0.04)",
            borderRadius: "22px",
            padding: "2rem",
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.25)"
          }}
        >
          <h2
            style={{
              marginTop: 0,
              marginBottom: "1rem",
              fontSize: "1.4rem",
              color: "var(--primary)"
            }}
          >
            Teksti poetik
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {verses.map((line) => (
              <p
                key={line}
                style={{ margin: 0, lineHeight: 1.7, fontSize: "1rem" }}
              >
                {line}
              </p>
            ))}
            <div
              style={{
                padding: "1.2rem",
                borderLeft: "3px solid rgba(255, 189, 89, 0.8)",
                background: "rgba(255, 189, 89, 0.06)",
                borderRadius: "0 16px 16px 0"
              }}
            >
              <p
                style={{
                  margin: 0,
                  lineHeight: 1.6,
                  fontWeight: 600,
                  color: "rgba(255, 189, 89, 0.9)"
                }}
              >
                {refrain}
              </p>
            </div>
          </div>
        </div>

        <div
          style={{
            backdropFilter: "blur(12px)",
            background: "rgba(7, 12, 21, 0.55)",
            border: "1px solid rgba(255, 255, 255, 0.06)",
            borderRadius: "22px",
            padding: "2rem",
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.3)"
          }}
        >
          <h2
            style={{
              marginTop: 0,
              marginBottom: "1rem",
              fontSize: "1.4rem",
              color: "var(--primary)"
            }}
          >
            Videoja imersive
          </h2>
          <p style={{ lineHeight: 1.6 }}>
            Vizualizimi përdor lëvizjen e gjetheve të animuara për të krijuar
            atmosferën filmike të një pasditeje vjeshte. Ndriçimi i butë dhe
            dritat volumetrike ndërthuren me ritmin e këngës për të sjellë
            ngrohtësinë e stinës në ekranin tuaj.
          </p>
        </div>
      </div>
    </section>
  );
};

export default AutumnExperience;
