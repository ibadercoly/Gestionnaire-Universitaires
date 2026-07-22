import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Validateur de groupe : compare deux champs de mot de passe par leur nom de contrôle. */
export function passwordsMatchValidator(passwordControlName: string, confirmControlName: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const password = group.get(passwordControlName)?.value;
    const confirmPassword = group.get(confirmControlName)?.value;

    if (!password || !confirmPassword || password === confirmPassword) {
      return null;
    }

    return { passwordsMismatch: true };
  };
}
