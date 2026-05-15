import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TrendsSnackbarComponent } from './trends-snackbar.component';

describe('TrendsSnackbarComponent', () => {
  let component: TrendsSnackbarComponent;
  let fixture: ComponentFixture<TrendsSnackbarComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TrendsSnackbarComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TrendsSnackbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
