export function LegalPage({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-10 text-white/80 [&_a]:text-pink-400 [&_a]:underline [&_h2]:font-display [&_h2]:mb-2 [&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:uppercase [&_h2]:text-white [&_li]:mt-1.5 [&_p]:mt-3 [&_strong]:text-white [&_table]:mt-3 [&_table]:w-full [&_table]:text-sm [&_td]:border-b [&_td]:border-white/10 [&_td]:py-2 [&_td]:pr-3 [&_td]:align-top [&_th]:border-b [&_th]:border-white/20 [&_th]:py-2 [&_th]:pr-3 [&_th]:text-left [&_th]:text-white [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
      {children}
    </div>
  );
}
