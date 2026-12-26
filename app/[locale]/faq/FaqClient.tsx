"use client"

import { LocaleLink as Link } from "@/components/ui/locale-link"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLocale } from "@/contexts/locale-context"
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion"

const QUESTION_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8] as const

export default function FaqClient() {
  const { t } = useLocale() as any

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-24">
        <div className="max-w-4xl mx-auto">
          <Link href="/">
            <Button variant="ghost" className="text-foreground hover:bg-muted mb-6">
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t?.nav?.home}
            </Button>
          </Link>

          <h1 className="text-4xl font-bold text-foreground mb-2">{t.faq.title}</h1>
          <p className="text-muted-foreground mb-10">{t.faq.subtitle}</p>

          <Accordion type="single" collapsible>
            {QUESTION_NUMBERS.map((n) => {
              const item = t.faq[`question${n}`]
              return (
                <AccordionItem key={n} value={`faq-${n}`} className="border-b border-border">
                  <AccordionTrigger className="text-left">{item.q}</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">{item.a}</AccordionContent>
                </AccordionItem>
              )
            })}
          </Accordion>
        </div>
      </div>
    </div>
  )
}
