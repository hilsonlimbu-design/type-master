import Container from "../layout/Container";
import FeatureCard from "./FeatureCard";

const features = [
  {
    title: "Structured lessons",
    description: "Progressive exercises from home row keys to full sentences.",
  },
  {
    title: "Timed typing tests",
    description: "Choose 30-second, 1-minute, or 3-minute tests with live WPM.",
  },
  {
    title: "Mistake analysis",
    description: "Track your most frequently mistyped keys and target weak spots.",
  },
  {
    title: "Progress & goals",
    description: "Save every session, monitor charts, and earn achievements.",
  },
];

export default function Features() {
  return (
    <section id="features" className="scroll-mt-16 py-16 sm:py-20">
      <Container>
        <h2 className="text-center text-3xl font-bold text-slate-900 sm:text-4xl">
          Everything you need to type faster
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-slate-600">
          Built to help learners build accuracy, consistency, and speed over
          time.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => (
            <FeatureCard
              key={feature.title}
              number={index + 1}
              title={feature.title}
              description={feature.description}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
