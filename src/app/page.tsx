import Image from "next/image";
import { ArrowDown } from "lucide-react";
import { CountdownBadge } from "@/components/CountdownBadge";
import { PaymentQrCard } from "@/components/PaymentQrCard";
import { PosterModal } from "@/components/PosterModal";
import { PrizeShowcase } from "@/components/PrizeShowcase";
import { RegistrationForm } from "@/components/RegistrationForm";
import { ScrollReveal } from "@/components/ScrollReveal";
import { WhatsappGroupCard } from "@/components/WhatsappGroupCard";
import { EVENT_CONFIG } from "@/lib/config";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-[#1A0B05] text-[#FAF5EC]">
      <main className="flex-1">
        {/* Open Centered Landing Banner */}
        <section className="relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden border-b border-[#3D1E10] px-4 py-12 sm:px-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[min(90vw,760px)] w-[min(90vw,760px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(217,119,54,0.11)_0%,rgba(217,119,54,0.045)_38%,transparent_72%)] blur-2xl"
          />
          <ScrollReveal className="mx-auto flex max-w-3xl flex-col items-center text-center">
            <Image
              src="/nusa-logo.png"
              alt={`${EVENT_CONFIG.organizationShort} logo`}
              width={64}
              height={64}
              className="mb-4 h-16 w-16 rounded-full border border-[#F6E595]/50 object-cover"
            />
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D97736]">
              {EVENT_CONFIG.organizer} · {EVENT_CONFIG.institution}
            </p>

            {/* Centered PNG Title */}
            <div className="mt-6 w-full max-w-[540px] px-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/title-banner.png"
                alt={EVENT_CONFIG.titleMalayalam}
                className="mx-auto h-auto w-full object-contain"
              />
            </div>

            <h1 className="mt-5 text-base font-medium tracking-wide text-[#D6BFA9] sm:text-lg">
              {EVENT_CONFIG.titleEnglish}
            </h1>

            {/* Hero Actions */}
            <div className="mt-8 flex w-full max-w-3xl flex-col gap-3 sm:flex-row sm:justify-center">
              <a
                href="#register"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#D95B16] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#C24F11]"
              >
                Register Now
                <ArrowDown className="h-4 w-4" />
              </a>
              <PosterModal />
            </div>
          </ScrollReveal>
        </section>

        {/* Program Details & Registration Workspace */}
        <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 sm:py-12">
          {/* Prize Cards */}
          <PrizeShowcase />

          {/* Program Details Section */}
          <ScrollReveal>
            <section className="rounded-xl border border-[#4A2515] bg-[#261108] p-6 sm:p-8">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#3D1E10] pb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#D97736]">
                      Program Details
                    </p>
                    <h2 className="mt-0.5 text-xl font-bold text-[#FAF5EC]">
                      Fee, Deadline &amp; Contacts
                    </h2>
                  </div>
                  <PosterModal compact image="/Details%20Poster.jpeg" />
                </div>

                {/* Fee, Deadline, and Contacts */}
                <dl className="mt-5 grid gap-4 sm:grid-cols-3">
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wider text-[#B89D86]">
                      Registration Fee
                    </dt>
                    <dd className="mt-1 text-base font-bold tabular-nums text-[#F6E595]">
                      {EVENT_CONFIG.feeDisplay}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wider text-[#B89D86]">
                      Dead Line
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-[#FAF5EC]">
                      {EVENT_CONFIG.deadlineDisplay}
                    </dd>
                    <dd className="mt-0.5">
                      <CountdownBadge />
                    </dd>
                  </div>

                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wider text-[#B89D86]">
                      For More Details
                    </dt>
                    <dd className="mt-1 flex flex-col gap-0.5 font-mono text-sm font-medium text-[#FAF5EC]">
                      {EVENT_CONFIG.contacts.map((contact) => (
                        <a
                          key={contact.raw}
                          href={`tel:+${contact.raw}`}
                          className="hover:text-[#F6E595] hover:underline"
                        >
                          {contact.phone}
                        </a>
                      ))}
                    </dd>
                  </div>
                </dl>
            </section>
          </ScrollReveal>

          {/* Registration & Payment Section */}
          <section
            id="register"
            className="grid scroll-mt-6 items-start gap-6 lg:grid-cols-12"
          >
            <div className="contents lg:col-span-5 lg:block lg:space-y-6">
              <ScrollReveal className="order-1 lg:order-none">
                <PaymentQrCard />
              </ScrollReveal>
              <ScrollReveal className="order-3 lg:order-none" delay={120}>
                <WhatsappGroupCard />
              </ScrollReveal>
            </div>

            <ScrollReveal className="order-2 lg:order-none lg:col-span-7" delay={160}>
              <RegistrationForm />
            </ScrollReveal>
          </section>
        </div>
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-[#3D1E10] bg-[#160904] py-6">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 text-xs text-[#B89D86] sm:flex-row sm:px-6">
          <p>
            {EVENT_CONFIG.organizer} · {EVENT_CONFIG.institution}
          </p>
        </div>
      </footer>
    </div>
  );
}
