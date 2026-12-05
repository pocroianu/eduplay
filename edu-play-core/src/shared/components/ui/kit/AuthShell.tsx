"use client";

import { Paper } from "@mantine/core";
import { MantineBoundary } from "./MantineBoundary";
import Link from "next/link";

import type { ReactNode } from "react";

import { cn } from "@/shared/lib/utils/cn";

import { Vulpita } from "./Vulpita";

type AuthShellMode = "standard" | "kid";

interface CommonProps {
  mode?: AuthShellMode;

  /** Right-column heading for `standard` mode. Renders as <h2>. Optional in `kid` mode. */

  title?: string;

  /** Optional sub-copy under the title (`standard` mode only). */

  subtitle?: string;

  heroSlot?: ReactNode;

  footerSlot?: ReactNode;

  children: ReactNode;

  className?: string;
}

export interface AuthShellStandardProps extends CommonProps {
  mode?: "standard";

  title: string;

  subtitle?: string;
}

export interface AuthShellKidProps extends CommonProps {
  mode: "kid";

  /** Optional mascot slot — defaults to EduPlay mascot. */

  mascotSlot?: ReactNode;

  /** Optional top-left navigation link (e.g. "Sunt profesor"). */

  backLink?: { href: string; label: string };
}

export type AuthShellProps = AuthShellStandardProps | AuthShellKidProps;

/**

 * Shared auth chrome with two layouts:

 *

 *   • `mode="standard"` (default) — centered adult card on a pale EduPlay surface.
 *   • `mode="kid"` — single-column student shell with a calm card and large touch targets.

 *     Used exclusively for the student PIN flow.

 */

export function AuthShell(props: AuthShellProps) {
  if (props.mode === "kid") {
    return (
      <MantineBoundary>
        <KidAuthShell {...props} />
      </MantineBoundary>
    );
  }

  return (
    <MantineBoundary>
      <StandardAuthShell {...props} />
    </MantineBoundary>
  );
}

function StandardAuthShell({
  title,

  subtitle,

  heroSlot,

  footerSlot,

  children,

  className,
}: AuthShellStandardProps) {
  return (
    <div
      className={cn(
        "relative min-h-screen overflow-x-hidden bg-primary-wash px-4 py-8 md:px-8 md:py-10",

        className,
      )}
    >
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-[520px] flex-col justify-center lg:max-w-[1080px] lg:pb-17">
        <Link
          href="/"
          className="mb-6 inline-flex min-h-11 w-fit items-center gap-2 rounded-full focus-ring"
        >
          <span className="font-headline text-3xl font-semibold tracking-tight text-primary">
            EduPlay
          </span>
        </Link>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-12">
          {/* Action first on mobile; brand/value panel on the left from lg. */}
          <div className="order-2 lg:order-1">
            {heroSlot ?? <DefaultStandardHero />}
          </div>

          <div className="order-1 flex flex-col gap-6 lg:order-2">
            <Paper
              unstyled
              className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-6 shadow-soft-sm md:p-8"
            >
              <header className="mb-6">
                <h1 className="font-headline text-3xl font-semibold tracking-tight text-on-surface md:text-4xl">
                  {title}
                </h1>

                {subtitle && (
                  <p className="mt-2 leading-relaxed text-on-surface-variant">
                    {subtitle}
                  </p>
                )}
              </header>

              <div>{children}</div>
            </Paper>

            {footerSlot && <div>{footerSlot}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

function DefaultStandardHero() {
  return (
    <div className="rounded-xl bg-primary-soft p-5 text-primary-deep">
      <p className="font-headline text-2xl font-semibold leading-tight tracking-tight">
        Învățăm împreună, prin joacă.
      </p>

      <p className="mt-2 text-lg leading-relaxed">
        Jocuri sigure pentru copii și instrumente clare pentru adulții care îi
        susțin.
      </p>
    </div>
  );
}

function KidAuthShell({
  children,

  mascotSlot,

  backLink,

  footerSlot,

  className,
}: AuthShellKidProps) {
  return (
    <div
      className={cn(
        "relative min-h-screen overflow-x-hidden bg-primary-wash px-4 pt-14 pb-4 md:pt-16 md:pb-12",

        className,
      )}
    >
      {/*

       * Centered stacked layout: the mascot is the visual anchor at the top,

       * the form card sits below. Tight padding keeps the whole composition

       * inside one viewport on landscape laptops.

       */}

      <div className="mx-auto flex w-full max-w-[460px] flex-col items-center gap-2">
        <div>{mascotSlot ?? <DefaultKidMascot />}</div>

        <div className="w-full">
          <div className="rounded-2xl border border-outline-variant bg-surface-container-lowest px-5 py-4 shadow-soft-sm md:px-6 md:py-7">
            {children}
          </div>

          {footerSlot && <div className="mt-4">{footerSlot}</div>}

          {backLink && (
            <div className="mt-2 flex justify-center">
              <Link
                href={backLink.href}
                className="inline-flex min-h-16 items-center rounded-full px-4 text-[18px] font-semibold text-primary-deep underline underline-offset-4 hover:text-primary focus-ring"
              >
                {backLink.label}
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DefaultKidMascot() {
  return <Vulpita mood="happy" size={200} />;
}
