"use client";

import { motion, useReducedMotion } from "motion/react";
import { Icon } from '@/shared/components/ui/Icon';
import NextLink from "next/link";
import { ROUTES } from '@/shared/lib/constants/routes';
import { fadeInUp, cardHover, cardTap, thumbnailZoom } from "@/config/animations";
import {
  getCategoryConfig,
  type GameWithProgress,
  type GameStatus,
} from "../types";

interface GameCardProps {
  game: GameWithProgress;
  index?: number;
}

function getStatusBadge(status: GameStatus | undefined) {
  switch (status) {
    case "completed":
      return { label: "Terminat", className: "bg-primary-soft text-primary-deep", icon: "Check" as const };
    case "in_progress":
      return { label: "În progres", className: "bg-blue-soft text-blue-deep", icon: undefined };
    default:
      return { label: "Nou", className: "bg-gold-soft text-gold-deep", icon: undefined };
  }
}

export function GameCard({ game, index = 0 }: GameCardProps) {
  const reduceMotion = useReducedMotion();
  const categoryConfig = getCategoryConfig(game.category);
  const statusBadge = getStatusBadge(game.progress?.status);
  const href = game.launchHref || game.game_url || ROUTES.PLAY.ACTIVITY(game.id);

  return (
    <motion.div
      variants={reduceMotion ? undefined : fadeInUp}
      initial={reduceMotion ? false : "initial"}
      animate="animate"
      whileHover={reduceMotion ? undefined : "hover"}
      whileTap={reduceMotion ? undefined : "tap"}
      custom={index}
      style={{ originX: 0.5, originY: 0.5 }}
      transition={{
        duration: 0.24,
        delay: index * 0.05,
        ease: [0.4, 0, 0.2, 1],
      }}
    >
      <motion.div
        className="clay clay-press relative min-h-[240px] cursor-pointer overflow-hidden bg-surface-container-lowest focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary"
        variants={reduceMotion ? undefined : { ...cardHover, ...cardTap }}
      >
        {/* Single status badge */}
        <span
          className={`absolute right-3 top-3 z-[1] inline-flex items-center gap-1 rounded-full px-3 py-1 text-base font-bold ${statusBadge.className}`}
        >
          {statusBadge.icon && <Icon name={statusBadge.icon} size={16} weight="bold" aria-hidden />}
          {statusBadge.label}
        </span>

        {/* Subject tile */}
        <div
          className="relative flex h-[132px] items-center justify-center overflow-hidden"
          style={{ backgroundColor: categoryConfig.bgColor }}
        >
          <div
            aria-hidden="true"
            className="absolute -left-4 -top-6 h-24 w-24 rounded-full opacity-60"
            style={{ backgroundColor: categoryConfig.hoverColor }}
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-8 right-6 h-20 w-20 rounded-full opacity-40"
            style={{ backgroundColor: categoryConfig.hoverColor }}
          />
          <motion.span
            variants={reduceMotion ? undefined : thumbnailZoom}
            className={`clay relative flex h-20 w-20 items-center justify-center rounded-full ${categoryConfig.badgeClass}`}
          >
            <Icon name={categoryConfig.icon} size={44} weight="fill" aria-hidden />
          </motion.span>
        </div>

        {/* Game Info */}
        <div className="p-5">
          {/* Title with Link */}
          <NextLink href={href} className="after:absolute after:inset-0 focus-visible:outline-none">
            <p className="font-headline font-bold text-[22px] line-clamp-2 leading-snug mb-2 text-on-surface">
              {game.title}
            </p>
          </NextLink>

          {/* Difficulty Stars & Progress */}
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Icon
                  key={i}
                  name="Star"
                  weight={i < (game.difficulty_level || 1) ? 'fill' : 'regular'}
                  size={16}
                  className={i < (game.difficulty_level || 1) ? "text-gold" : "text-outline-variant"}
                />
              ))}
            </div>

            {/* Score if completed */}
            {game.progress?.score !== null &&
              game.progress?.score !== undefined && (
                <span className="text-base font-semibold text-on-surface">
                  {game.progress.score}%
                </span>
              )}
          </div>

          {/* Duration */}
          {game.estimated_duration && (
            <span className="text-base text-on-surface-variant mt-2 block">
              {game.estimated_duration} min
            </span>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
