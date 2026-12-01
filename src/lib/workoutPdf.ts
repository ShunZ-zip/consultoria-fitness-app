import { jsPDF } from "jspdf";
import { prescribedText, SET_TYPE_LABEL, type PrescribedSetView } from "./format";

export function downloadWorkoutPdf(name: string, exercises: { name: string; sets: (PrescribedSetView & { position: number })[] }[]) {
  const doc = new jsPDF();
  let y = 18;
  const write = (value: string, size = 11, bold = false) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    for (const line of doc.splitTextToSize(value, 176) as string[]) {
      if (y > 277) { doc.addPage(); y = 18; }
      doc.text(line, 17, y);
      y += size > 13 ? 8 : 5.5;
    }
  };
  write("FisIQ | Ficha de treino", 11, true);
  write(name, 18, true);
  for (const [index, exercise] of exercises.entries()) {
    y += 6;
    write(`${index + 1}. ${exercise.name}`, 14, true);
    for (const set of exercise.sets) {
      write([`Série ${set.position}`, SET_TYPE_LABEL[set.setType ?? "work"], prescribedText(set),
        set.restS != null ? `Descanso ${set.restS}s` : "", set.tempo ? `Cadência ${set.tempo}` : "", set.note ?? ""].filter(Boolean).join(" · "));
    }
  }
  const file = name.replace(/[\\/:*?"<>|]/g, "-").trim() || "Treino";
  doc.save(`${file}.pdf`);
}
