import { ReflectionsIndex } from "@/components/reflections/ReflectionsIndex";
import { SaveNudge } from "@/components/SaveNudge";

export const metadata = { title: "Reflections" };

export default function Reflections() {
  return (
    <div className="wrap">
      <div className="page-head refl-head">
        <h1 className="serif refl-h1">Reflections</h1>
        <p className="muted">
          Every graded assignment, project and ROE question in one place. Open one, remember what it was about, and write down what it taught you.
        </p>
        <SaveNudge what="reflections" />
      </div>
      <ReflectionsIndex />
    </div>
  );
}
