import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { passwordStrengthValidator } from '../../../shared/validators/password-strength.validator';
import { passwordsMatchValidator } from '../../../shared/validators/passwords-match.validator';
import { universityEmailDomainValidator } from '../../../shared/validators/university-email.validator';

/** Domaine email imposé aux étudiants pour l'inscription. */
const UNIVERSITY_EMAIL_DOMAIN = 'etu.univ.fr';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RegisterComponent {
  readonly universityEmailDomain = UNIVERSITY_EMAIL_DOMAIN;

  private readonly formBuilder = inject(FormBuilder);

  readonly form = this.formBuilder.group(
    {
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email, universityEmailDomainValidator(UNIVERSITY_EMAIL_DOMAIN)]],
      password: ['', [Validators.required, passwordStrengthValidator]],
      confirmPassword: ['', [Validators.required]]
    },
    { validators: passwordsMatchValidator('password', 'confirmPassword') }
  );

  submitted = false;

  onSubmit(): void {
    this.submitted = true;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    // TODO: brancher sur l'endpoint d'inscription étudiant une fois disponible côté backend.
    console.log('Inscription étudiant', this.form.getRawValue());
  }
}
