type ProjectSectionProps = {
  label: string;
  children: React.ReactNode;
};

export function ProjectSection({ label, children }: ProjectSectionProps) {
  return (
    <section
      className="mt-10 grid gap-4 border-t border-fuselage/25 pt-8 lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-10"
    >
      <h2 className="font-display text-4xl font-bold uppercase leading-[1.1]">{label}</h2>
      <div className="max-w-[68ch]">{children}</div>
    </section>
  );
}
