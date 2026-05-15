import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { Story } from '../shared/story';
import { newsroom } from '../shared/nr';
import { environment } from '../../environments/environment';

const trendsFeedUrl    = 'https://us-central1-storytellers-union.cloudfunctions.net/trends';
const newsroomFeedUrl  = 'https://us-central1-storytellers-union.cloudfunctions.net/newsroomFeed';
const searchFeedUrl    = 'https://us-central1-storytellers-union.cloudfunctions.net/BebLyjoJKxV9ftplsGW0apPaMvRNyfUQZBbLKC3Q';

const GAS_LIMIT        = 3;
const WOEID_URL        = 'assets/json/woeid.json';
const NEWSROOMS_URL    = 'assets/json/newsrooms.json';

// If a public Gist ID is set in environment, the newsrooms list is loaded from GitHub
const GIST_NEWSROOMS_URL = environment.gistNewsroomsId
  ? `https://api.github.com/gists/${environment.gistNewsroomsId}`
  : null;

@Injectable({ providedIn: 'root' })
export class ApiService {

  constructor(private http: HttpClient) {}

  // ── Newsrooms ─────────────────────────────────────────────────────────────

  getNRs(): Observable<newsroom[]> {
    if (GIST_NEWSROOMS_URL) {
      return this.http.get<any>(GIST_NEWSROOMS_URL).pipe(
        map(gist => {
          const file = Object.values(gist.files)[0] as any;
          return JSON.parse(file.content) as newsroom[];
        }),
        catchError(() => this.getLocalNewsrooms())
      );
    }
    return this.getLocalNewsrooms();
  }

  private getLocalNewsrooms(): Observable<newsroom[]> {
    return this.http.get<newsroom[]>(NEWSROOMS_URL);
  }

  // ── News feed (WP REST via Cloud Function proxy) ──────────────────────────

  getnrFeed(url: string, count: number): Observable<any> {
    return this.http.post<any>(newsroomFeedUrl, { baseUrl: url, storyCount: count });
  }

  // ── Story Finder search + gas counter (localStorage) ─────────────────────

  search(data: any): Observable<any> {
    if (!data || data.func === 'getGas') {
      return of({ message: this.getGasRemaining() });
    }
    if (this.getGasRemaining() <= 0) {
      return of({ message: 'Gas Limit Reached' });
    }
    return this.http.post<any>(searchFeedUrl, {
      ser: data.ser,
      zuban: data.zuban,
      uid: data.uid || 'anonymous',
      dipt: data.dipt,
      func: 'search'
    }).pipe(
      map(res => {
        if (res.message && res.message.totalResults !== 0) {
          this.decrementGas();
        }
        return res;
      })
    );
  }

  private todayKey(uid = 'anon'): string {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return `gas_${uid}_${d.getTime()}`;
  }

  getGasRemaining(uid = 'anon'): number {
    const val = localStorage.getItem(this.todayKey(uid));
    return val === null ? GAS_LIMIT : parseInt(val, 10);
  }

  private decrementGas(uid = 'anon'): void {
    const remaining = Math.max(0, this.getGasRemaining(uid) - 1);
    localStorage.setItem(this.todayKey(uid), String(remaining));
  }

  // ── Twitter trends ────────────────────────────────────────────────────────

  trendsfeedfeed(woeid: number | null): Observable<any> {
    if (woeid == null) {
      return this.http.get(trendsFeedUrl);
    }
    return this.http.post<any>(trendsFeedUrl, { woeid });
  }

  // ── Share link ────────────────────────────────────────────────────────────

  getSharelinkData(id: string, tag: string): Observable<any> {
    return this.http.get(`https://${tag}/wp-json/wp/v2/posts/${id}`);
  }

  // ── WOEID locations ───────────────────────────────────────────────────────

  getwoeidFeed(): Observable<any> {
    return this.http.get(WOEID_URL);
  }

  // ── IP / datetime ─────────────────────────────────────────────────────────

  getIPAddress(): Observable<any> {
    return this.http.get('https://api.ipify.org/?format=json');
  }
}
