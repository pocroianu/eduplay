'use client';

import { useTransition } from 'react';
import { ActionIcon } from '@mantine/core';
import { Button, Card, EmptyState, PageHeader } from '@/shared/components/ui/kit';
import { motion, useReducedMotion } from 'motion/react';
import { Icon } from '@/shared/components/ui/Icon';
import type { IconName } from '@/shared/components/ui/Icon.registry';
import {
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from '../actions/mark-notification-read';
import type { NotificationWithStudent, NotificationType } from '../types';
import { formatRelativeTime } from '@/lib/i18n/formatters';

const NOTIFICATION_ICONS: Record<NotificationType, IconName> = {
  assignment_due: 'Warning',
  assignment_completed: 'CheckCircle',
  game_completed: 'GameController',
  milestone: 'Flag',
  achievement: 'Trophy',
  weekly_summary: 'ClipboardText',
  artifact_published: 'Palette',
};

const TYPE_COLORS: Record<NotificationType, { bg: string; text: string }> = {
  assignment_due: {
    bg: 'bg-error-container/40',
    text: 'text-error',
  },
  assignment_completed: {
    bg: 'bg-primary-soft',
    text: 'text-primary',
  },
  game_completed: {
    bg: 'bg-primary-container/40',
    text: 'text-primary',
  },
  milestone: {
    bg: 'bg-gold-container/40',
    text: 'text-gold',
  },
  achievement: {
    bg: 'bg-primary-soft',
    text: 'text-primary',
  },
  weekly_summary: {
    bg: 'bg-surface-container',
    text: 'text-on-surface-variant',
  },
  artifact_published: {
    bg: 'bg-primary-container/40',
    text: 'text-primary',
  },
};

interface NotificationListProps {
  notifications: NotificationWithStudent[];
  total: number;
}

export function NotificationList({
  notifications,
  total,
}: NotificationListProps) {
  const [isPending, startTransition] = useTransition();
  const reduceMotion = useReducedMotion();
  const unreadCount = notifications.filter((n) => !n.read_at).length;

  function handleMarkRead(id: string) {
    startTransition(async () => {
      await markNotificationAsRead(id);
    });
  }

  function handleMarkAllRead() {
    startTransition(async () => {
      await markAllNotificationsAsRead();
    });
  }

  return (
    <div>
      <PageHeader
        title="Notificări"
        description={
          total === 0
            ? 'Nicio notificare'
            : unreadCount > 0
              ? `${unreadCount} necitit${unreadCount === 1 ? 'ă' : 'e'} din ${total}`
              : `${total} notificăr${total === 1 ? 'e' : 'i'}`
        }
        actions={
          unreadCount > 0 ? (
            <Button
              onClick={handleMarkAllRead}
              isPending={isPending}
              variant="secondary"
              size="sm"
              className="gap-2"
            >
              <Icon name="Checks" size={16} aria-hidden />
              Marchează toate ca citite
            </Button>
          ) : null
        }
      />
      <div className="mt-6">
      {notifications.length === 0 ? (
        <Card>
          <EmptyState
            icon="BellSlash"
            title="Nu ai notificări încă"
            description="Vei primi notificări aici când copilul tău va primi teme noi sau va atinge realizări importante."
            className="py-10"
          />
        </Card>
      ) : (
        <div className="bg-surface-container-lowest border border-outline shadow-soft-sm rounded-xl overflow-hidden divide-y divide-outline-variant">
          {notifications.map((notification, index) => {
            const isUnread = !notification.read_at;
            const type = notification.type as NotificationType;
            const icon = NOTIFICATION_ICONS[type] ?? 'notifications';
            const colors = TYPE_COLORS[type] ?? TYPE_COLORS.weekly_summary;

            return (
              <motion.div
                key={notification.id}
                data-testid="parent-notification-row"
                initial={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                className={`flex gap-4 px-6 py-5 transition-colors ${
                  isUnread ? 'bg-primary-wash' : ''
                }`}
              >
                <div
                  className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${colors.bg} ${colors.text}`}
                >
                  <Icon name={icon} size={22} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p
                        className={`text-sm leading-snug ${
                          isUnread
                            ? 'font-bold text-on-surface'
                            : 'font-medium text-on-surface-variant'
                        }`}
                      >
                        {notification.title}
                      </p>
                      <p className="text-sm text-on-surface-variant mt-1 leading-relaxed">
                        {notification.message}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        {notification.student?.username && (
                          <span className="text-xs font-bold text-on-surface-variant bg-surface-container rounded-full px-2 py-0.5">
                            {notification.student.username}
                          </span>
                        )}
                        <span className="text-xs text-on-surface-variant">
                          {notification.created_at
                            ? formatRelativeTime(
                                new Date(notification.created_at),
                              )
                            : ''}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {isUnread && (
                        <>
                          <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                          <ActionIcon
                            onClick={() => handleMarkRead(notification.id)}
                            disabled={isPending}
                            color="gray"
                            radius="xl"
                            size={44}
                            variant="subtle"
                            classNames={{
                              root: 'text-on-surface-variant hover:bg-surface-container',
                            }}
                            aria-label="Marchează ca citită"
                          >
                            <Icon name="Check" size={16} />
                          </ActionIcon>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
      </div>
    </div>
  );
}
