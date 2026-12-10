import type { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { AuthService, type Lagermitarbeiter } from '../services/auth.service';
import { Abmelden } from '../abmelden/abmelden';
import { ProduktAnlegen } from '../produkt-anlegen/produkt-anlegen';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-anmelden',
    imports: [ReactiveFormsModule, RouterLink, Abmelden, ProduktAnlegen],
    templateUrl: './anmelden.html',
    styleUrl: './anmelden.css'
})
export class AnmeldenComponent {
    private readonly authService = inject(AuthService);
    private readonly formBuilder = inject(FormBuilder);

    readonly formular = this.formBuilder.nonNullable.group({
        lagermitarbeiterEmail: ['', [Validators.required, Validators.email]],
        lagermitarbeiterPasswort: ['', Validators.required]
    });

    readonly lagermitarbeiter = signal<Lagermitarbeiter | null>(null);
    readonly laedt = signal(false);
    readonly fehler = signal('');

    anmelden(): void {
        if (this.formular.invalid || this.laedt()) {
            return;
        }

        const { lagermitarbeiterEmail, lagermitarbeiterPasswort } = this.formular.getRawValue();

        this.laedt.set(true);
        this.fehler.set('');

        this.authService.login(lagermitarbeiterEmail, lagermitarbeiterPasswort)
            .pipe(finalize(() => this.laedt.set(false)))
            .subscribe({
                next: ({ lagermitarbeiter }) => {
                    this.lagermitarbeiter.set(lagermitarbeiter);
                    this.formular.controls.lagermitarbeiterPasswort.reset();
                },
                error: (error: HttpErrorResponse) => {
                    this.fehler.set(
                        error.status === 401
                            ? 'E-Mail-Adresse oder Passwort ist falsch.'
                            : 'Anmeldung fehlgeschlagen. Bitte erneut versuchen.'
                    );
                }
            });
    }

}
