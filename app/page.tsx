
"use client";

import { useRef, useState } from "react";

import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
} from "framer-motion";

import {
  Play,
  Pause,
  Music2,
  AudioLines,
} from "lucide-react";

import SunflowerScene from "@/components/sunflower-scene";

export default function Home() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const containerRef = useRef<HTMLElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);

  // SCROLL PROGRESS
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // BACKGROUND BLUR
  const backgroundBlur = useTransform(
    scrollYProgress,
    [0, 0.25, 0.5, 0.75],
    ["blur(0px)", "blur(0px)", "blur(7px)", "blur(10px)"]
  );

  // DARKEN BACKGROUND
  const backgroundDarkness = useTransform(
    scrollYProgress,
    [0, 0.35, 0.65],
    [0, 0.2, 0.48]
  );

  const backgroundOverlay = useTransform(
    backgroundDarkness,
    (value) => `rgba(3, 6, 15, ${value})`
  );

  // MESSAGE ANIMATION
  const messageOpacity = useTransform(
    scrollYProgress,
    [0.28, 0.43, 0.58],
    [0, 0.65, 1]
  );

  const messageY = useTransform(
    scrollYProgress,
    [0.28, 0.58],
    [45, 0]
  );

  const messageScale = useTransform(
    scrollYProgress,
    [0.28, 0.58],
    [0.97, 1]
  );

  // MUSIC
  const toggleMusic = async () => {
    const audio = audioRef.current;

    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    try {
      await audio.play();
      setIsPlaying(true);
    } catch (error) {
      console.error("No se pudo reproducir el audio:", error);
      setIsPlaying(false);
    }
  };

  return (
    <main
      ref={containerRef}
      className="relative min-h-[340svh] w-full overflow-x-hidden bg-[#050711]"
    >
      {/* FIXED SUNFLOWER BACKGROUND */}
      <div className="pointer-events-auto fixed inset-0 z-0">
        <SunflowerScene />
      </div>

      {/* BACKGROUND BLUR */}
      <motion.div
        style={{
          backdropFilter: backgroundBlur,
          WebkitBackdropFilter: backgroundBlur,
          backgroundColor: backgroundOverlay,
        }}
        className="pointer-events-none fixed inset-0 z-10"
      />

      {/* CINEMATIC VIGNETTE */}
      <div className="pointer-events-none fixed inset-0 z-[11]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(3,7,20,0.4)_100%)]" />

        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#050711]/50 to-transparent" />

        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#050711]/45 to-transparent" />
      </div>

      {/* FIRST SCREEN */}
      <section className="pointer-events-none relative z-20 h-[100svh] w-full">

        {/* HEADER */}
        <motion.header
          initial={{ opacity: 0, y: -18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 1.5,
            delay: 0.8,
            ease: "easeOut",
          }}
          className="absolute inset-x-0 top-0 flex flex-col items-center pt-10 text-center sm:pt-14"
        >
          <p className="mb-3 text-[9px] font-medium uppercase tracking-[0.48em] text-[#B9C5D8]/75 sm:text-[10px]">
            Un regalo especial
          </p>

          <h1 className="font-serif text-3xl font-light tracking-[0.18em] text-[#F1EBDD] sm:text-4xl md:text-5xl">
            PARA MAU
          </h1>

          <div className="mt-5 h-px w-12 bg-gradient-to-r from-transparent via-[#D6BD91]/80 to-transparent" />
        </motion.header>

        {/* MUSIC PLAYER */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 1.2,
            delay: 1.4,
            ease: "easeOut",
          }}
          className="pointer-events-auto absolute bottom-9 left-1/2 -translate-x-1/2 sm:bottom-12"
        >
          <button
            type="button"
            onClick={toggleMusic}
            aria-label={
              isPlaying ? "Pausar canción" : "Reproducir canción"
            }
            className="group flex min-w-[205px] items-center justify-center gap-3 rounded-full border border-[#B7C5DC]/30 bg-[#0B1120]/55 px-6 py-3.5 text-[#E8E1D3] shadow-[0_0_35px_rgba(112,137,180,0.08)] backdrop-blur-xl transition-all duration-500 hover:border-[#D6BD91]/65 hover:bg-[#121B2D]/80"
          >
            <AnimatePresence mode="wait" initial={false}>
              {isPlaying ? (
                <motion.span
                  key="pause"
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.7 }}
                >
                  <Pause size={15} strokeWidth={1.5} />
                </motion.span>
              ) : (
                <motion.span
                  key="play"
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.7 }}
                >
                  <Play size={15} strokeWidth={1.5} />
                </motion.span>
              )}
            </AnimatePresence>

            <span className="text-[9px] font-medium uppercase tracking-[0.24em]">
              {isPlaying ? "Pausar canción" : "Escuchar canción"}
            </span>

            {isPlaying ? (
              <AudioLines
                size={16}
                strokeWidth={1.4}
                className="animate-pulse text-[#D6BD91]"
              />
            ) : (
              <Music2
                size={15}
                strokeWidth={1.4}
                className="text-[#B9C5D8]/75 transition-colors group-hover:text-[#D6BD91]"
              />
            )}
          </button>

          <p className="mt-3 text-center text-[8px] uppercase tracking-[0.28em] text-[#AAB7CB]/50">
            {isPlaying ? "Reproduciendo" : "Una canción para ti"}
          </p>
        </motion.div>

        {/* SCROLL INDICATOR */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.7 }}
          transition={{ delay: 2.5, duration: 1.5 }}
          className="absolute bottom-5 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 sm:bottom-4"
        >
          <span className="text-[8px] uppercase tracking-[0.35em] text-[#C5D0E2]/65">
            Desliza
          </span>

          <motion.div
            animate={{ y: [0, 7, 0] }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="h-7 w-px bg-gradient-to-b from-[#D6BD91] to-transparent"
          />
        </motion.div>
      </section>

      {/* BIRTHDAY MESSAGE */}
      <section className="pointer-events-none relative z-20 flex min-h-[240svh] w-full justify-center px-6 pb-32 pt-[12svh] sm:px-8 sm:pt-[16svh]">

        <motion.div
          style={{
            opacity: messageOpacity,
            y: messageY,
            scale: messageScale,
          }}
          className="flex w-full max-w-2xl flex-col items-center text-center"
        >
          {/* DECORATIVE LINE */}
          <motion.div
            initial={{ scaleX: 0 }}
            style={{ scaleX: messageOpacity }}
            className="mb-10 h-px w-14 origin-center bg-gradient-to-r from-transparent via-[#D6BD91] to-transparent"
          />

          <p className="mb-7 text-[9px] font-medium uppercase tracking-[0.42em] text-[#D6BD91]/80 sm:text-[10px]">
            Para alguien especial
          </p>

          {/* BIRTHDAY GREETING */}
          <h2 className="mb-8 font-serif text-3xl font-light leading-relaxed tracking-wide text-[#F0E9DB] sm:text-4xl md:text-5xl">
            Feliz cumple,
            <br />
            <span className="italic text-[#D9C6A5]">
              amor.
            </span>
          </h2>

          <div className="max-w-xl space-y-6 text-sm font-light leading-[2.2] tracking-wide text-[#D4DCEB]/85 sm:text-base">
            <p>
              Hoy, en el día en que florece un año más de tu vida,
              quiero regalarte algo más que flores y palabras bonitas.
            </p>

            <p>
              Quiero desearte una vida llena de luz,
              de sueños que se cumplan
              y de caminos que siempre te lleven hacia aquello
              que te haga feliz.
            </p>
          </div>

          {/* POEM INTRODUCTION */}
          <div className="mb-10 mt-24 flex flex-col items-center">
            <span className="mb-5 text-xs text-[#D6BD91]">✧</span>

            <p className="text-[9px] font-medium uppercase tracking-[0.4em] text-[#D6BD91]/75">
              Y para ti, un pequeño poema
            </p>

            <h3 className="mt-7 font-serif text-2xl font-light italic tracking-wide text-[#F0E9DB] sm:text-3xl">
              Un girasol para tu vida
            </h3>

            <div className="mt-6 h-px w-12 bg-gradient-to-r from-transparent via-[#D6BD91]/70 to-transparent" />
          </div>

          {/* POEM */}
          <div className="max-w-xl space-y-9 text-sm font-light leading-[2.25] tracking-wide text-[#D4DCEB]/85 sm:text-base">

            <p>
              Si la vida fuera un jardín, desearía que el tuyo
              siempre estuviera lleno de flores, de mañanas tibias,
              de tardes lluviosas, de cielos infinitos y noches
              estrelladas, de miles de motivos para crecer y de
              infinitas oportunidades para florecer.
            </p>

            <p>
              Hoy, que el calendario celebra tu llegada al mundo,
              quisiera regalarte algo más que una flor. Para ti,
              mi más grande y dulce amor, he elegido un girasol,
              el más grande y el más bonito, para que guarde entre
              sus pétalos un poquito de todo lo que siento.
            </p>

            <p>
              No solo por su belleza ni por el amor con el que te
              lo entrego, sino por lo que vive dentro de su
              significado: la fuerza de crecer después de caer,
              la valentía de florecer después de la tormenta
              y esa hermosa manera de encontrar la luz incluso
              cuando el cielo parece olvidarse del sol.
            </p>

            <p>
              Y no te lo regalo porque quiera que me ames ni para
              que sus pétalos te recuerden una promesa. Te lo regalo
              para que, cuando lo mires, sepas que en algún rincón
              de este mundo hay un corazón que te ama profundamente,
              que desea verte crecer, cumplir tus sueños y que
              florezcas en todas las versiones de tu vida.
            </p>

            <p>
              Porque si algo deseo para ti es que nunca te falte
              ese sol en el alma, que jamás pierdas las ganas de
              soñar y que, aun en los días en los que olvides cómo
              florecer, recuerdes que después de cada tormenta
              siempre hay una oportunidad para florecer.
            </p>
          </div>

          {/* FINAL DEDICATION */}
          <div className="mt-24 flex flex-col items-center">
            <span className="mb-8 text-xs text-[#D6BD91]">✧</span>

            <h3 className="mb-8 font-serif text-2xl font-light italic text-[#F0E9DB] sm:text-3xl">
              Feliz cumpleaños, mi amor.
            </h3>

            <p className="max-w-xl text-sm font-light leading-[2.25] tracking-wide text-[#D4DCEB]/85 sm:text-base">
              Qué bonito es que el mundo tenga un día para celebrar
              tu nacimiento, pero qué afortunada me siento yo
              de tener tantos días para celebrar que existes.
            </p>

            <div className="my-12 h-px w-16 bg-gradient-to-r from-transparent via-[#D6BD91]/70 to-transparent" />

            <p className="font-serif text-xl italic leading-relaxed text-[#D9C6A5] sm:text-2xl">
              Que la vida siempre te encuentre floreciendo.
            </p>

            <p className="mt-10 text-[9px] font-medium uppercase tracking-[0.38em] text-[#D6BD91]/65">
              Para ti, con todo mi amor
            </p>

            <span className="mt-8 text-lg text-[#D6BD91]">✧</span>
          </div>
        </motion.div>
      </section>

      {/* AUDIO */}
      <audio
        ref={audioRef}
        src="/audio/cancion.mp3"
        preload="none"
        onEnded={() => setIsPlaying(false)}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
      />

      {/* INTRO FADE */}
      <motion.div
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{
          duration: 2.2,
          ease: "easeOut",
        }}
        className="pointer-events-none fixed inset-0 z-50 bg-[#050711]"
      />
    </main>
  );
}
