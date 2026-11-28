"use client";
export function PrintButton() {
  return <button onClick={() => window.print()} className="btn-primary">🖨 Drucken / als PDF speichern</button>;
}
