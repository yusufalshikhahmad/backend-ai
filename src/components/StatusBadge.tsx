import React from 'react';
import { CheckCircle2, CircleDot, Lock, Sparkles, BookOpen, Circle } from 'lucide-react';
import { CourseStatus, Language } from '../types/academy';

interface StatusBadgeProps {
  status: CourseStatus;
  lang: Language;
}

/**
 * Zero-Pill clean typographic status indicator (icon + crisp semantic label).
 */
export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, lang }) => {
  const map: Record<
    CourseStatus,
    { labelAr: string; labelEn: string; icon: React.ComponentType<{ className?: string }>; color: string }
  > = {
    mastered: {
      labelAr: 'مُتقن',
      labelEn: 'Mastered',
      icon: CheckCircle2,
      color: 'var(--color-success)',
    },
    practiced: {
      labelAr: 'تم التمرّن',
      labelEn: 'Practiced',
      icon: Sparkles,
      color: 'var(--color-accent-text)',
    },
    in_progress: {
      labelAr: 'قيد التعلّم',
      labelEn: 'In progress',
      icon: CircleDot,
      color: 'var(--color-info)',
    },
    available: {
      labelAr: 'متاح الآن',
      labelEn: 'Available',
      icon: BookOpen,
      color: 'var(--color-accent-text)',
    },
    not_started: {
      labelAr: 'لم يبدأ',
      labelEn: 'Not started',
      icon: Circle,
      color: 'var(--color-text-muted)',
    },
    locked: {
      labelAr: 'يتطلب متطلباً سابقاً',
      labelEn: 'Prerequisite required',
      icon: Lock,
      color: 'var(--color-warning)',
    },
  };

  const cfg = map[status];
  const Icon = cfg.icon;

  return (
    <span
      className="inline-flex items-center gap-1.5 text-xs font-semibold"
      style={{ color: cfg.color }}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{lang === 'ar' ? cfg.labelAr : cfg.labelEn}</span>
    </span>
  );
};
