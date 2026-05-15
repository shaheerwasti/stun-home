import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SideheadComponent } from './sidehead.component';

describe('SideheadComponent', () => {
  let component: SideheadComponent;
  let fixture: ComponentFixture<SideheadComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SideheadComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SideheadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
