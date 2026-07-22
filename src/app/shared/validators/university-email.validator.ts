import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Valide que l'email appartient au domaine universitaire attendu (ex. `etu.univ.fr`).
 * Ne gère pas le cas vide : `Validators.required` s'en charge séparément.
 */
export function universityEmailDomainValidator(domain: string): ValidatorFn {
  const normalizedDomain = domain.toLowerCase();

  return (control: AbstractControl): ValidationErrors | null => {
    const email = control.value as string;
    if (!email) {
      return null;
    }

    const emailDomain = email.split('@')[1]?.toLowerCase();
    return emailDomain === normalizedDomain ? null : { universityEmailDomain: { requiredDomain: domain } };
  };
}
