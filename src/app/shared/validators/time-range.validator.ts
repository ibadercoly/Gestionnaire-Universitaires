import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Validateur de groupe : vérifie que l'heure de fin est après l'heure de début (format "HH:mm"). */
export function timeRangeValidator(startControlName: string, endControlName: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const start = group.get(startControlName)?.value;
    const end = group.get(endControlName)?.value;

    if (!start || !end || start < end) {
      return null;
    }

    return { timeRange: true };
  };
}
