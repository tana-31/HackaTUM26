import { redirect } from "next/navigation";
import { currentTeacherId } from "@/lib/auth";

export default async function Home() {
  redirect((await currentTeacherId()) ? "/dashboard" : "/login");
}
