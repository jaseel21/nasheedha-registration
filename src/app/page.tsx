import Link from "next/link";
import { ArrowDown, ExternalLink, MessageCircle } from "lucide-react";
import { CountdownBadge } from "@/components/CountdownBadge";
import { PaymentQrCard } from "@/components/PaymentQrCard";
import { PosterModal } from "@/components/PosterModal";
import { RegistrationForm } from "@/components/RegistrationForm";
import { WhatsappGroupCard } from "@/components/WhatsappGroupCard";
import { EVENT_CONFIG } from "@/lib/config";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-[#1A0B05] text-[#FAF5EC]">
      {/* Minimal Header */}
      <header className="border-b border-[#3D1E10] bg-[#1A0B05]">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#F6E595]/50 bg-[#261108] text-[11px] font-bold tracking-tight text-[#F6E595]">
              {EVENT_CONFIG.organizationShort}
            </div>
            <div>
              <p className="text-sm font-bold leading-tight text-[#F6E595]">
                {EVENT_CONFIG.organizer}
              </p>
              <p className="text-xs text-[#D6BFA9]">
                {EVENT_CONFIG.institution}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <PosterModal />
            <Link
              href="/admin"
              className="hidden text-xs font-medium text-[#D6BFA9] transition hover:text-[#FAF5EC] sm:inline-block"
            >
              Organizer
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Open Centered Landing Banner */}
        <section className="flex min-h-[calc(100svh-65px)] flex-col items-center justify-center border-b border-[#3D1E10] px-4 py-12 sm:px-6">
          <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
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

            {/* Two Primary Action Buttons Under PNG */}
            <div className="mt-8 flex w-full max-w-md flex-col gap-3 sm:flex-row sm:justify-center">
              <a
                href="#register"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#D95B16] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#C24F11]"
              >
                Register Now
                <ArrowDown className="h-4 w-4" />
              </a>
              <a
                href={EVENT_CONFIG.whatsappGroupLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#4A2515] bg-[#261108] px-6 py-3.5 text-sm font-semibold text-[#FAF5EC] transition hover:border-emerald-600/60 hover:bg-[#15803D]"
              >
                <MessageCircle className="h-4 w-4 text-emerald-400" />
                Join Group Link
                <ExternalLink className="h-3.5 w-3.5 opacity-75" />
              </a>
            </div>
          </div>
        </section>

        {/* Program Details & Registration Workspace */}
        <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 sm:py-12">
          {/* Program Details Section */}
          <section className="rounded-xl border border-[#4A2515] bg-[#261108] p-6 sm:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#3D1E10] pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#D97736]">
                  Program Details
                </p>
                <h2 className="mt-0.5 text-xl font-bold text-[#FAF5EC]">
                  Prizes, Fee &amp; Schedule
                </h2>
              </div>
              <PosterModal compact />
            </div>

            {/* Prizes Strip */}
            <div className="mt-5 grid divide-y divide-[#3D1E10] rounded-lg border border-[#4A2515] bg-[#1A0B05] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {EVENT_CONFIG.prizes.map((prize) => (
                <div key={prize.place} className="px-4 py-3.5">
                  <p className="text-xs font-medium uppercase tracking-wider text-[#D97736]">
                    {prize.place}
                  </p>
                  <p className="mt-1 text-xl font-bold tabular-nums text-[#FAF5EC]">
                    {prize.amount}
                  </p>
                </div>
              ))}
            </div>

            {/* Fee, Deadline, and Contacts */}
            <dl className="mt-6 grid gap-4 border-t border-[#3D1E10] pt-5 sm:grid-cols-3">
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

          {/* Registration & Payment Section */}
          <section
            id="register"
            className="grid scroll-mt-6 items-start gap-6 lg:grid-cols-12"
          >
            <div className="space-y-6 lg:col-span-5">
              <PaymentQrCard />
              <WhatsappGroupCard />
            </div>

            <div className="lg:col-span-7">
              <RegistrationForm />
            </div>
          </section>
        </div>
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-[#3D1E10] bg-[#160904] py-6">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 text-xs text-[#B89D86] sm:flex-row sm:px-6">
          <p>
            {EVENT_CONFIG.organizer} · {EVENT_CONFIG.institution}
          </p>
          <Link
            href="/admin"
            className="font-medium text-[#D6BFA9] hover:text-[#F6E595] hover:underline"
          >
            Organizer Portal
          </Link>
        </div>
      </footer>
    </div>
  );
}
