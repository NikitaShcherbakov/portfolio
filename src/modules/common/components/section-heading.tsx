type SectionHeadingProps = {
  children: string;
  id?: string;
};

export function SectionHeading({ children, id }: SectionHeadingProps) {
  return (
    <h2 id={id} className="section-heading">
      {children}
    </h2>
  );
}
