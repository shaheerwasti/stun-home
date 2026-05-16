import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BodyComponent } from './body.component';
import { DataService } from '../../services/data.service';
import { BehaviorSubject } from 'rxjs';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('BodyComponent', () => {
  let component: BodyComponent;
  let fixture: ComponentFixture<BodyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BodyComponent],
      providers: [{
        provide: DataService,
        useValue: { currentMessage: new BehaviorSubject<any>([[], {}, '']) }
      }],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(BodyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shareBase is set to window origin (not empty)', () => {
    expect(component.shareBase).toBeTruthy();
    expect(component.shareBase).toBe(window.location.origin);
  });

  it('share buttons use plain anchor links, no shareButton directive', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelectorAll('[shareButton]').length).toBe(0);
  });
});
