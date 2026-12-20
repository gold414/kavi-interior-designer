type FAQItem = {
  question: string;
  answer: string;
};

type FAQStructuredDataProps = {
  items: FAQItem[];
};

/**
 * FAQPage Schema.org JSON-LD component.
 * Injects Google rich-result compatible structured data for FAQ accordions.
 */
export function FAQStructuredData({ items }: FAQStructuredDataProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(schema),
      }}
    />
  );
}
