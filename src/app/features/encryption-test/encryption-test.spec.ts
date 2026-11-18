import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EncryptionTest } from './encryption-test';

describe('EncryptionTest', () => {
  let component: EncryptionTest;
  let fixture: ComponentFixture<EncryptionTest>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EncryptionTest],
    }).compileComponents();

    fixture = TestBed.createComponent(EncryptionTest);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
