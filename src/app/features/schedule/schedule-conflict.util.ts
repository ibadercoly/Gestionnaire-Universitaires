import { ScheduleSlot, ScheduleSlotPayload } from './schedule-slot.model';

function toMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function timeRangesOverlap(startA: string, endA: string, startB: string, endB: string): boolean {
  return toMinutes(startA) < toMinutes(endB) && toMinutes(startB) < toMinutes(endA);
}

/**
 * Détecte un conflit de créneau : même jour, horaires qui se chevauchent, et même salle ou
 * même enseignant. `excludeSlotId` permet d'ignorer le créneau en cours de modification.
 */
export function findScheduleConflict(
  existingSlots: ScheduleSlot[],
  candidate: ScheduleSlotPayload,
  excludeSlotId?: string
): ScheduleSlot | null {
  return (
    existingSlots.find((slot) => {
      if (slot.id === excludeSlotId || slot.dayOfWeek !== candidate.dayOfWeek) {
        return false;
      }
      if (!timeRangesOverlap(slot.startTime, slot.endTime, candidate.startTime, candidate.endTime)) {
        return false;
      }
      return slot.room === candidate.room || slot.teacherId === candidate.teacherId;
    }) ?? null
  );
}
