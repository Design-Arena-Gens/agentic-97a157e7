import dynamic from "next/dynamic";

const AutumnExperience = dynamic(
  () => import("./components/AutumnExperience"),
  {
    ssr: false,
    loading: () => (
      <section
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "80vh",
          color: "rgba(255, 255, 255, 0.8)",
          fontSize: "1.2rem"
        }}
      >
        Duke përgatitur skenën e vjeshtës…
      </section>
    )
  }
);

export default function Home() {
  return (
    <main
      style={{
        maxWidth: "1100px",
        margin: "0 auto",
        padding: "4rem 1.5rem"
      }}
    >
      <AutumnExperience />
    </main>
  );
}
