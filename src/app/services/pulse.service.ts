import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Happening {
  id: string;
  text: string;
  up: number;
  down: number;
  userVote: 'up' | 'down' | null;
}

export interface PulsesResponse {
  happenings: Happening[];
  voterToken: string;
}

const apiBase = environment.vercelApiBase || '';

@Injectable({ providedIn: 'root' })
export class PulseService {

  constructor(private http: HttpClient) {}

  getPulses(): Observable<PulsesResponse> {
    return this.http.get<PulsesResponse>(`${apiBase}/api/pulses`);
  }

  vote(happeningId: string, vote: 'up' | 'down', voterToken: string): Observable<{ happening: Happening }> {
    return this.http.post<{ happening: Happening }>(`${apiBase}/api/pulse-vote`, {
      happeningId, vote, voterToken
    });
  }
}
