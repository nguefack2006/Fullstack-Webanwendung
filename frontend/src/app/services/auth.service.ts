import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

export interface Lagermitarbeiter {
    lagermitarbeiterId: number;
    lagermitarbeiterVorname: string;
    lagermitarbeiterNachname: string;
    lagermitarbeiterEmail: string;
    lagermitarbeiterRolle: 'LAGERVERWALTER' | 'LAGERASSISTENT';
}

interface LoginResponse {
    message: string;
    lagermitarbeiter: Lagermitarbeiter;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
    private readonly http = inject(HttpClient);

    login(lagermitarbeiterEmail: string, lagermitarbeiterPasswort: string) {
        return this.http.post<LoginResponse>('/api/auth/login', {
            lagermitarbeiterEmail,
            lagermitarbeiterPasswort
        });
    }

    logout() {
        return this.http.post<{ message: string }>('/api/auth/logout', {});
    }

    register(
        lagermitarbeiterVorname: string,
        lagermitarbeiterNachname: string,
        lagermitarbeiterEmail: string,
        lagermitarbeiterPasswort: string
    ) {
        return this.http.post<{
            message: string;
            lagermitarbeiterId: number;
        }>('/api/auth/register', {
            lagermitarbeiterVorname,
            lagermitarbeiterNachname,
            lagermitarbeiterEmail,
            lagermitarbeiterPasswort
        });
    }
}