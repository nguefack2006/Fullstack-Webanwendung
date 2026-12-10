import type { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import {
    FormBuilder,
    ReactiveFormsModule,
    Validators
} from '@angular/forms';
import { finalize } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-registrierung',
    imports: [ReactiveFormsModule, RouterLink],
    templateUrl: './registrierung.html',
    styleUrl: './registrierung.css'
})
export class Registrierung {
    private readonly authService = inject(AuthService);
    private readonly formBuilder = inject(FormBuilder);

    readonly formular = this.formBuilder.nonNullable.group({
        lagermitarbeiterVorname: [
            '',
            [Validators.required, Validators.maxLength(255)]
        ],
        lagermitarbeiterNachname: [
            '',
            [Validators.required, Validators.maxLength(255)]
        ],
        lagermitarbeiterEmail: [
            '',
            [
                Validators.required,
                Validators.email,
                Validators.maxLength(255)
            ]
        ],
        lagermitarbeiterPasswort: ['', Validators.required]
    });

    readonly laedt = signal(false);
    readonly fehler = signal('');
    readonly erfolg = signal('');

    registrieren(): void {
        if (this.formular.invalid || this.laedt()) {
            return;
        }

        const daten = this.formular.getRawValue();

        this.laedt.set(true);
        this.fehler.set('');
        this.erfolg.set('');

        this.authService.register(
            daten.lagermitarbeiterVorname.trim(),
            daten.lagermitarbeiterNachname.trim(),
            daten.lagermitarbeiterEmail.trim(),
            daten.lagermitarbeiterPasswort
        )
            .pipe(finalize(() => this.laedt.set(false)))
            .subscribe({
                next: ({ message }) => {
                    this.erfolg.set(message);
                    this.formular.reset();
                },
                error: (error: HttpErrorResponse) => {
                    this.fehler.set(
                        typeof error.error?.message === 'string'
                            ? error.error.message
                            : 'Registrierung fehlgeschlagen. Bitte erneut versuchen.'
                    );
                }
            });
    }
}