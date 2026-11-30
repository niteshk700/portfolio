import {
  STARTUP,
  VENTURE_PRODUCTS,
  type VentureProduct,
} from "@/data/portfolio";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, ExternalLink, Globe, Package } from "lucide-react";

export function VentureSection() {
  return (
    <section id="venture" className="py-16 sm:py-20">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary">
            <Building2 className="h-4 w-4" />
            <span>Startup &amp; Products</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {STARTUP.name}
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-foreground/80">
            {STARTUP.summary}
          </p>
        </div>

        <a
          href={STARTUP.url}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({ variant: "outline", className: "w-fit shrink-0" })}
        >
          <Globe className="mr-2 h-4 w-4" />
          {STARTUP.urlDisplay}
          <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
        </a>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {VENTURE_PRODUCTS.map((item: VentureProduct) => (
          <Card
            key={item.name}
            className="flex flex-col justify-between border border-border bg-card transition-colors hover:border-primary"
          >
            <CardHeader className="pb-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <Badge className="font-mono text-xs">
                  <Package className="mr-1.5 h-3 w-3" />
                  {item.category}
                </Badge>

                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-xs font-medium text-primary hover:underline"
                >
                  <span>Visit</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <CardTitle className="text-lg text-foreground">
                {item.name}
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-3 pt-0">
              <p className="text-sm leading-relaxed text-foreground/85">
                {item.description}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {item.tech.map((t) => (
                  <Badge
                    key={t}
                    variant="secondary"
                    className="font-mono text-xs"
                  >
                    {t}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
