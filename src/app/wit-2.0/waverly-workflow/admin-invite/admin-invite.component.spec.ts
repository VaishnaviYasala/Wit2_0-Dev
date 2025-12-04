import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminInviteComponent } from './admin-invite.component';

describe('AdminInviteComponent', () => {
  let component: AdminInviteComponent;
  let fixture: ComponentFixture<AdminInviteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminInviteComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminInviteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
