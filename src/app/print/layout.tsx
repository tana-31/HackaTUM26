import { requireTeacher } from "@/lib/auth";
import { PrintButton } from "./PrintButton";

export default async function PrintLayout({ children }: { children: React.ReactNode }) {
  await requireTeacher();
  return (
    <div className="min-h-screen bg-slate-100 py-8 print:bg-white print:py-0">
      <div className="no-print mx-auto mb-4 flex max-w-[210mm] justify-end"><PrintButton /></div>
      <div className="print-page mx-auto w-[210mm] min-h-[297mm] bg-white p-[16mm] text-[11pt] leading-relaxed text-slate-900 shadow-lg">{children}</div>
    </div>
  );
}
