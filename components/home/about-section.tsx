'use client';

import { Award, Globe, Users, Zap } from "lucide-react"

const stats = [
  { icon: Award, label: "Years Experience", value: "35+" },
  { icon: Globe, label: "Countries Served", value: "50+" },
  { icon: Users, label: "Expert Engineers", value: "100+" },
  { icon: Zap, label: "Products Delivered", value: "10K+" },
]

export function AboutSection() {
  return (
    <section className="py-16 sm:py-20 lg:py-24">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <div>
            <p className="text-primary text-sm font-semibold tracking-wider uppercase mb-3">About UBS</p>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4 text-balance">Unique Broadband Systems</h2>
            <p className="text-accent text-base sm:text-lg mb-6">a DOL Technologies Inc. Company</p>

            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p>
                Unique Broadband Systems is a privately owned company headquartered in Toronto, Ontario, Canada. Our
                team has been providing companies and governments around the globe with unique, state of the art
                solutions since 1990.
              </p>
              <p>
                UBS continues its tradition of unwavering commitment to research and development of wireless, SATCOM and
                defence technologies that enables reliable communication on earth, in the air and in space.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="text-center p-3 sm:p-4 rounded-xl bg-secondary/30 border border-border/50"
                >
                  <stat.icon className="h-5 w-5 text-primary mx-auto mb-2" />
                  <p className="text-xl sm:text-2xl font-bold text-foreground">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative aspect-[4/3] lg:aspect-square rounded-2xl overflow-hidden border border-border/50 bg-secondary/20">
            <img
              src="/rf-microwave-equipment-manufacturing-laboratory.jpg"
              alt="UBS Manufacturing Facility"
              className="absolute inset-0 w-full h-full object-cover"
              onError={(e) => {
                console.warn('Failed to load about section image');
                e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23e5e7eb' width='100' height='100'/%3E%3C/svg%3E";
              }}
            />
            <div className="absolute bottom-4 left-4 right-4 p-4 rounded-xl bg-background/90 backdrop-blur-sm border border-border/50">
              <p className="text-lg sm:text-xl font-bold">
                Driving Innovation <span className="text-accent">since 1990</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
