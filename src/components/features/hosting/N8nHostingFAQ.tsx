import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'

const faqs = [
  {
    question: "What is n8n hosting?",
    answer: "n8n hosting is a dedicated hosting solution for the n8n workflow automation platform. We provide managed infrastructure, security, and support so you can focus on building and running your automation workflows without worrying about server management."
  },
  {
    question: "How many workflows can I create?",
    answer: "All our n8n hosting plans include unlimited workflows. You can create as many automation workflows as you need without any restrictions."
  },
  {
    question: "What integrations are available?",
    answer: "n8n supports 150+ integrations including popular services like Slack, Google Workspace, Salesforce, GitHub, and many more. You can connect virtually any service with an API."
  },
  {
    question: "Can I use custom domains?",
    answer: "Yes, Professional and Business plans include support for custom domains. You can use your own domain name for your n8n instance."
  },
  {
    question: "What happens if I exceed my execution limit?",
    answer: "If you exceed your monthly execution limit, you can upgrade your plan or purchase additional execution credits. We'll notify you before you reach your limit."
  },
  {
    question: "Is there a money-back guarantee?",
    answer: "Yes, we offer a 30-day money-back guarantee on all our n8n hosting plans. If you're not satisfied, you can cancel within 30 days for a full refund."
  },
  {
    question: "Do you provide migration assistance?",
    answer: "Yes, our support team can help you migrate your existing n8n workflows from other hosting providers or self-hosted installations."
  },
  {
    question: "What kind of support do you provide?",
    answer: "We provide support based on your plan level. Starter includes community support, Professional includes priority support, and Business includes 24/7 priority support with dedicated assistance."
  }
]

export function N8nHostingFAQ() {
  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold">
            n8n Hosting FAQ
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Get answers to common questions about our n8n hosting services.
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`} className="border rounded-lg px-6">
                <AccordionTrigger className="text-left hover:no-underline">
                  <span className="font-semibold">{faq.question}</span>
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-4">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  )
}

