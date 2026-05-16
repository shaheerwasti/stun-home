import { Component, OnInit } from '@angular/core';
import { PulseService, Happening } from '../../services/pulse.service';

const LOCAL_VOTES_KEY = 'pulse_local_votes';

@Component({
  selector: 'app-pulse',
  templateUrl: './pulse.component.html',
  styleUrls: ['./pulse.component.css']
})
export class PulseComponent implements OnInit {

  happenings: Happening[] = [];
  loading = true;
  error = false;
  private voterToken = '';
  private persistenceEnabled = false;

  // Local fallback votes when gist storage not configured
  private localVotes: Record<string, 'up' | 'down'> = {};

  constructor(private pulse: PulseService) {}

  ngOnInit(): void {
    const raw = localStorage.getItem(LOCAL_VOTES_KEY);
    try { this.localVotes = raw ? JSON.parse(raw) : {}; } catch { this.localVotes = {}; }

    this.pulse.getPulses().subscribe({
      next: (res) => {
        this.voterToken = res.voterToken || '';
        // If any happening has a non-zero count, storage is live
        this.persistenceEnabled = res.happenings.some(h => h.up > 0 || h.down > 0 || h.userVote !== null);

        this.happenings = res.happenings.map(h => ({
          ...h,
          // Merge server userVote with local fallback
          userVote: h.userVote ?? (this.localVotes[h.id] || null)
        }));
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = true;
      }
    });
  }

  castVote(h: Happening, vote: 'up' | 'down'): void {
    if (h.userVote) return; // immutable once cast

    const optimistic = { ...h, userVote: vote, [vote]: h[vote] + 1 };
    const idx = this.happenings.indexOf(h);
    this.happenings = [
      ...this.happenings.slice(0, idx),
      optimistic,
      ...this.happenings.slice(idx + 1)
    ];

    // Persist locally as fallback
    this.localVotes[h.id] = vote;
    localStorage.setItem(LOCAL_VOTES_KEY, JSON.stringify(this.localVotes));

    if (!this.voterToken) return;

    this.pulse.vote(h.id, vote, this.voterToken).subscribe({
      next: ({ happening }) => {
        const i = this.happenings.findIndex(x => x.id === h.id);
        if (i !== -1) {
          this.happenings = [
            ...this.happenings.slice(0, i),
            { ...happening, userVote: vote },
            ...this.happenings.slice(i + 1)
          ];
          this.persistenceEnabled = true;
        }
      },
      error: () => { /* optimistic update stands; local vote already saved */ }
    });
  }
}
