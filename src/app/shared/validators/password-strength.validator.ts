import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const PASSWORD_MIN_LENGTH = 12;

const UPPERCASE_PATTERN = /[A-Z]/;
const DIGIT_PATTERN = /[0-9]/;
const SPECIAL_CHAR_PATTERN = /[^A-Za-z0-9]/;

/**
 * Exige un mot de passe d'au moins 12 caractères avec majuscule, chiffre et
 * caractère spécial. Ne gère pas le cas vide : `Validators.required` s'en charge séparément.
 */
export const passwordStrengthValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value = control.value as string;
  if (!value) {
    return null;
  }

  const errors: ValidationErrors = {};
  if (value.length < PASSWORD_MIN_LENGTH) {
    errors['minLength'] = { requiredLength: PASSWORD_MIN_LENGTH, actualLength: value.length };
  }
  if (!UPPERCASE_PATTERN.test(value)) {
    errors['uppercase'] = true;
  }
  if (!DIGIT_PATTERN.test(value)) {
    errors['digit'] = true;
  }
  if (!SPECIAL_CHAR_PATTERN.test(value)) {
    errors['specialChar'] = true;
  }

  return Object.keys(errors).length > 0 ? { passwordStrength: errors } : null;
};
