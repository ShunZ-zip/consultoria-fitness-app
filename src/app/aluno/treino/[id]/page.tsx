"use client";
import { useParams } from "next/navigation";
import WorkoutRunner from "../../../../components/WorkoutRunner";

export default function Registro() {
  const { id } = useParams<{ id: string }>();
  return <WorkoutRunner id={id} />;
}
