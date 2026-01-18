import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-primary/5 py-20 md:py-32">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto text-center space-y-8">
            <Badge className="mb-4" variant="secondary">
              Trusted by 500+ Airbnb hosts
            </Badge>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Stop Answering The Same Guest Questions
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              AI responds to 80% of Airbnb messages automatically. In your voice. 24/7.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Button asChild size="lg" className="text-lg px-8 py-6">
                <Link href="/onboarding">Start Free Trial</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="text-lg px-8 py-6">
                <Link href="/dashboard">View Dashboard</Link>
              </Button>
            </div>
            <p className="text-sm text-muted-foreground pt-2">
              No credit card required • 14-day free trial
            </p>
          </div>

          {/* Mockup/Dashboard Preview */}
          <div className="mt-16 max-w-4xl mx-auto">
            <div className="bg-card border rounded-lg shadow-2xl p-2">
              <div className="bg-muted/50 rounded p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                </div>
                <div className="space-y-3">
                  <div className="h-4 bg-primary/20 rounded w-3/4"></div>
                  <div className="h-4 bg-muted rounded w-1/2"></div>
                  <div className="h-20 bg-primary/10 rounded p-4 space-y-2">
                    <div className="h-3 bg-primary/30 rounded w-full"></div>
                    <div className="h-3 bg-primary/30 rounded w-5/6"></div>
                  </div>
                  <div className="flex gap-2">
                    <div className="h-8 bg-green-600 rounded w-24"></div>
                    <div className="h-8 bg-muted rounded w-20"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof Stats */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto text-center">
            <div>
              <div className="text-4xl font-bold text-primary mb-2">12min</div>
              <div className="text-muted-foreground">avg response time</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">82%</div>
              <div className="text-muted-foreground">messages auto-handled</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">15hrs</div>
              <div className="text-muted-foreground">saved per week</div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
              How It Works
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              <Card className="border-2">
                <CardHeader>
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-2xl font-bold text-primary mb-4">
                    1
                  </div>
                  <CardTitle>Tell us about your property</CardTitle>
                  <CardDescription>
                    5 minute setup. Add your property details, FAQs, and communication style.
                  </CardDescription>
                </CardHeader>
              </Card>
              <Card className="border-2">
                <CardHeader>
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-2xl font-bold text-primary mb-4">
                    2
                  </div>
                  <CardTitle>Forward guest messages</CardTitle>
                  <CardDescription>
                    Get a unique email address. Forward Airbnb messages and we'll handle them automatically.
                  </CardDescription>
                </CardHeader>
              </Card>
              <Card className="border-2">
                <CardHeader>
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-2xl font-bold text-primary mb-4">
                    3
                  </div>
                  <CardTitle>AI handles routine questions</CardTitle>
                  <CardDescription>
                    You approve complex ones. Simple questions get answered instantly in your voice.
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 bg-gradient-to-br from-primary/5 to-background">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Simple, Transparent Pricing</h2>
              <p className="text-muted-foreground text-lg">
                One plan. Everything included.
              </p>
            </div>
            <Card className="border-2 border-primary/20 shadow-xl">
              <CardHeader className="text-center pb-8">
                <CardTitle className="text-4xl mb-2">
                  $97<span className="text-xl text-muted-foreground">/month</span>
                </CardTitle>
                <CardDescription className="text-lg">Per property</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-primary flex-shrink-0"></div>
                    <span>Unlimited messages</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-primary flex-shrink-0"></div>
                    <span>24/7 automated responses</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-primary flex-shrink-0"></div>
                    <span>Approval dashboard</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-primary flex-shrink-0"></div>
                    <span>Custom AI voice training</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-primary flex-shrink-0"></div>
                    <span>Analytics & insights</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-primary flex-shrink-0"></div>
                    <span>Email forwarding setup</span>
                  </div>
                </div>
                <div className="pt-6">
                  <Button asChild size="lg" className="w-full text-lg py-6">
                    <Link href="/onboarding">Start 14-Day Free Trial</Link>
                  </Button>
                  <p className="text-center text-sm text-muted-foreground mt-4">
                    No credit card required • Cancel anytime
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to save 15 hours per week?
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join hundreds of hosts who never miss a guest message again.
          </p>
          <Button asChild size="lg" className="text-lg px-8 py-6">
            <Link href="/onboarding">Get Started Free</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
